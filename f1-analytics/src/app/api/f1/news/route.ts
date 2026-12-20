import { NextResponse } from "next/server";
import {
  normalizeAndVerifyNews,
  toStorySlug,
  type NewsDesk,
  type RawNewsCandidate,
} from "@/lib/live/newsPipeline";
import { rewriteHeadlineWithGuardrails } from "@/lib/live/headlineGuardrails";
import { NEWS } from "@/lib/f1data";

interface OfficialNewsSource {
  id: string;
  name: string;
  category: "F1 / FIA Official" | "Motorsport Publisher" | "Broadcast Wire";
  feedUrl: string;
  siteUrl: string;
}

const OFFICIAL_NEWS_SOURCES: OfficialNewsSource[] = [
  { id: "formula1", name: "Formula1.com", category: "F1 / FIA Official", feedUrl: "https://www.formula1.com/en/latest/all.xml", siteUrl: "https://www.formula1.com/en/latest/all" },
  { id: "fia", name: "FIA.com", category: "F1 / FIA Official", feedUrl: "https://www.fia.com/rss/news", siteUrl: "https://www.fia.com/news" },
  { id: "autosport", name: "Autosport", category: "Motorsport Publisher", feedUrl: "https://www.autosport.com/rss/f1/news/", siteUrl: "https://www.autosport.com/f1/news/" },
  { id: "motorsport", name: "Motorsport.com", category: "Motorsport Publisher", feedUrl: "https://www.motorsport.com/rss/f1/news/", siteUrl: "https://www.motorsport.com/f1/news/" },
  { id: "the-race", name: "The Race", category: "Motorsport Publisher", feedUrl: "https://www.the-race.com/feed/", siteUrl: "https://www.the-race.com/formula-1/" },
  { id: "bbc-f1", name: "BBC Sport F1", category: "Broadcast Wire", feedUrl: "https://feeds.bbci.co.uk/sport/formula1/rss.xml", siteUrl: "https://www.bbc.com/sport/formula1" },
  { id: "espn-f1", name: "ESPN F1", category: "Broadcast Wire", feedUrl: "https://www.espn.com/espn/rss/f1/news", siteUrl: "https://www.espn.com/f1/" },
  { id: "racefans", name: "RaceFans", category: "Motorsport Publisher", feedUrl: "https://www.racefans.net/feed/", siteUrl: "https://www.racefans.net/" },
  { id: "crash-f1", name: "Crash.net F1", category: "Motorsport Publisher", feedUrl: "https://www.crash.net/rss/f1", siteUrl: "https://www.crash.net/f1/news" },
];

function decodeEntities(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? decodeEntities(m[1]) : "";
}

function extractImage(block: string): string | undefined {
  const media = block.match(/<(?:media:content|enclosure)[^>]+url=["']([^"']+)["']/i);
  if (media && /^https:\/\//i.test(media[1])) return media[1];
  const img = block.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (img && /^https:\/\//i.test(img[1])) return img[1];
  return undefined;
}

function classifyDesk(title: string, summary: string): NewsDesk {
  const text = `${title} ${summary}`.toLowerCase();
  if (/steward|penalty|fia|regulation|rule|protest|disqualif|investigation/.test(text)) return "FIA & Stewards";
  if (/aero|upgrade|floor|wing|power unit|engine|ers|brake|suspension|gearbox|chassis|tech/.test(text)) return "Tech & Aero";
  if (/tyre|tire|undercut|overcut|pit stop|strategy|stint|compound|degradation|safety car/.test(text)) return "Strategy";
  if (/contract|seat|move|sign|market|reserve|rookie|debut|team principal|sacked/.test(text)) return "Drivers & Market";
  if (/qualifying|sprint|fp1|fp2|fp3|practice|grand prix|pole|winner|podium|race/.test(text)) return "Race Weekend";
  return "Formula 1";
}

function safeHttps(url: string, fallback: string): string {
  return url.startsWith("https://") || url.startsWith("http://") ? url : fallback;
}

function isFormula1Relevant(title: string, summary: string, sourceId: string): boolean {
  // Official F1 feed is always relevant
  if (sourceId === "formula1") return true;
  const text = `${title} ${summary}`.toLowerCase();
  const nonF1Only = /\b(motogp|moto2|moto3|indycar|nascar|wrc|rally|supercars|wsbk|formula e|wec|le mans|dakar|btcc)\b/i;
  const mentionsF1 = /\b(f1|formula 1|formula one|grand prix|fia|mercedes|ferrari|red bull|mclaren|alpine|williams|haas|audi|aston martin|cadillac|verstappen|hamilton|antonelli|norris|leclerc|piastri|russell|alonso|sainz|bottas|perez)\b/i;
  if (nonF1Only.test(text) && !mentionsF1.test(text)) return false;
  return true;
}

function parseRssItems(xml: string, source: OfficialNewsSource, fetchedAt: string): RawNewsCandidate[] {
  const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
  return blocks.slice(0, 12).flatMap((block, idx) => {
    const title = extractTag(block, "title");
    const rawLink = extractTag(block, "link");
    const summaryRaw = extractTag(block, "description") || extractTag(block, "content:encoded");
    const pubRaw = extractTag(block, "pubDate") || extractTag(block, "dc:date");
    if (!title) return [];
    if (!isFormula1Relevant(title, summaryRaw, source.id)) return [];
    const parsedDate = pubRaw && !Number.isNaN(Date.parse(pubRaw)) ? new Date(pubRaw).toISOString() : null;
    const summary = summaryRaw
      ? summaryRaw.length > 220 ? `${summaryRaw.slice(0, 217).trimEnd()}…` : summaryRaw
      : `RSS excerpt from ${source.name}. Open the original article to read more.`;

    return [{
      id: `${source.id}-${idx}-${title.slice(0, 24).replace(/\W+/g, "").toLowerCase()}`,
      title,
      summary,
      link: safeHttps(rawLink, source.siteUrl),
      sourceId: source.id,
      sourceName: source.name,
      sourceCategory: source.category,
      sourceHome: source.siteUrl,
      publishedAt: parsedDate,
      fetchedAt,
      desk: classifyDesk(title, summary),
      imageUrl: extractImage(block),
    }];
  });
}

async function fetchFeed(source: OfficialNewsSource, fetchedAt: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5500);
  try {
    const res = await fetch(source.feedUrl, {
      signal: controller.signal,
      next: { revalidate: 300 },
      headers: { "User-Agent": "SPEEDRISER-Newsroom/1.0 (+https://formula1.com)" },
    });
    if (!res.ok) return { ok: false, source, items: [] as RawNewsCandidate[] };
    const xml = await res.text();
    const items = parseRssItems(xml, source, fetchedAt);
    return { ok: items.length > 0, source, items };
  } catch {
    return { ok: false, source, items: [] as RawNewsCandidate[] };
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET() {
  const fetchedAt = new Date().toISOString();
  const results = await Promise.all(OFFICIAL_NEWS_SOURCES.map(src => fetchFeed(src, fetchedAt)));
  const candidates = results.flatMap(r => r.items);
  const sourceHealth = results.map(r => ({ id: r.source.id, name: r.source.name, ok: r.ok }));

  if (candidates.length === 0) {
    // Graceful fallback to SPEEDRISER's verified archive so the Newsroom is never empty
    const fallbackArticles = NEWS.map((n, i) => {
      const desk = (i === 0 ? "Drivers & Market" : i === 1 ? "Tech & Aero" : "Race Weekend") as NewsDesk;
      const guarded = rewriteHeadlineWithGuardrails(n.title, desk);
      return {
        id: `archive-${n.id}`,
        slug: toStorySlug(n.title, "formula1"),
        displayTitle: guarded.displayTitle,
        originalTitle: guarded.originalTitle,
        guardrailNotes: guarded.notes,
        title: n.title,
        summary: n.dek,
        link: n.href,
        sourceId: "formula1",
        sourceName: n.source,
        sourceCategory: "F1 / FIA Official" as const,
        sourceHome: "https://www.formula1.com/en/latest/all",
        publishedAt: null,
        fetchedAt,
        desk,
        sourceKind: "series_official" as const,
        verificationLabel: "Official statement" as const,
        corroboratingSources: [] as string[],
        isStale: false,
        isIncomplete: false,
      };
    });
    return NextResponse.json({
      articles: fallbackArticles,
      health: {
        status: "fallback",
        totalSources: OFFICIAL_NEWS_SOURCES.length,
        activeSources: 0,
        failedSources: OFFICIAL_NEWS_SOURCES.map(s => s.name),
        duplicatesRemoved: 0,
        staleCount: 0,
        incompleteCount: 0,
        lastCheckedAt: fetchedAt,
      },
      sources: OFFICIAL_NEWS_SOURCES.map(s => ({ id: s.id, name: s.name, category: s.category, siteUrl: s.siteUrl })),
    });
  }

  const { articles, health } = normalizeAndVerifyNews(candidates, sourceHealth, fetchedAt);

  return NextResponse.json({
    articles: articles.slice(0, 60),
    health,
    sources: OFFICIAL_NEWS_SOURCES.map(s => ({ id: s.id, name: s.name, category: s.category, siteUrl: s.siteUrl })),
  });
}

