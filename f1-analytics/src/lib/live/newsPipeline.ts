// ============================================================
// SPEEDRISER — Live News Normalization & Verification Pipeline
// Transplanted from SpeedersLane's 7-stage RSS pipeline.
// Labels classify feed origin & headline overlap honestly.
// ============================================================

import { rewriteHeadlineWithGuardrails } from "./headlineGuardrails";

export type SourceKind = "official_body" | "series_official" | "reputable_publisher";

export type PipelineVerificationLabel =
  | "Official statement"
  | "Multiple feeds"
  | "Publisher report"
  | "Developing story";

export type NewsDesk =
  | "Formula 1"
  | "Race Weekend"
  | "Tech & Aero"
  | "Strategy"
  | "Drivers & Market"
  | "FIA & Stewards";

export interface RawNewsCandidate {
  id: string;
  title: string;
  summary: string;
  link: string;
  sourceId: string;
  sourceName: string;
  sourceCategory: "F1 / FIA Official" | "Motorsport Publisher" | "Broadcast Wire";
  sourceHome: string;
  publishedAt: string | null;
  fetchedAt: string;
  desk: NewsDesk;
  imageUrl?: string;
}

export interface VerifiedNewsItem extends RawNewsCandidate {
  slug: string;
  displayTitle: string;
  originalTitle: string;
  guardrailNotes: string[];
  sourceKind: SourceKind;
  verificationLabel: PipelineVerificationLabel;
  corroboratingSources: string[];
  isStale: boolean;
  isIncomplete: boolean;
}

export interface PipelineHealthSummary {
  status: "healthy" | "degraded" | "fallback";
  totalSources: number;
  activeSources: number;
  failedSources: string[];
  duplicatesRemoved: number;
  staleCount: number;
  incompleteCount: number;
  lastCheckedAt: string;
}

const STALE_THRESHOLD_MS = 72 * 60 * 60 * 1000; // 72 hours

function normalizeHeadlineKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 3 && !["formula", "grand", "prix", "with", "from", "that", "this", "after"].includes(w))
    .slice(0, 6)
    .sort()
    .join("|");
}

export function toStorySlug(title: string, sourceId: string): string {
  const base = title
    .toLowerCase()
    .replace(/['’"“”]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "");
  return `${base || "f1-story"}-${sourceId}`;
}

function resolveSourceKind(sourceId: string): SourceKind {
  if (sourceId === "fia") return "official_body";
  if (sourceId === "formula1") return "series_official";
  return "reputable_publisher";
}

export function normalizeAndVerifyNews(
  candidates: RawNewsCandidate[],
  sourceHealth: { id: string; name: string; ok: boolean }[],
  retrievedAt: string,
): { articles: VerifiedNewsItem[]; health: PipelineHealthSummary } {
  const nowMs = Date.parse(retrievedAt) || Date.now();

  const sorted = [...candidates].sort((a, b) => {
    const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return tb - ta;
  });

  const seenKeys = new Map<string, VerifiedNewsItem>();
  const deduped: VerifiedNewsItem[] = [];
  let duplicatesRemoved = 0;
  let staleCount = 0;
  let incompleteCount = 0;

  for (const item of sorted) {
    const key = normalizeHeadlineKey(item.title);
    const existing = key.length >= 8 ? seenKeys.get(key) : undefined;

    if (existing) {
      duplicatesRemoved += 1;
      if (!existing.corroboratingSources.includes(item.sourceName) && existing.sourceName !== item.sourceName) {
        existing.corroboratingSources.push(item.sourceName);
        if (existing.sourceKind === "reputable_publisher") {
          existing.verificationLabel = "Multiple feeds";
        }
      }
      continue;
    }

    const pubMs = item.publishedAt ? Date.parse(item.publishedAt) : NaN;
    const isStale = Number.isNaN(pubMs) || nowMs - pubMs > STALE_THRESHOLD_MS;
    const isIncomplete = !item.publishedAt || item.summary.startsWith("RSS excerpt from");
    if (isStale) staleCount += 1;
    if (isIncomplete) incompleteCount += 1;

    const sourceKind = resolveSourceKind(item.sourceId);
    let verificationLabel: PipelineVerificationLabel = "Publisher report";
    if (sourceKind === "official_body" || sourceKind === "series_official") {
      verificationLabel = "Official statement";
    } else if (/breaking|live|developing|update/i.test(item.title) && isIncomplete) {
      verificationLabel = "Developing story";
    }

    const guarded = rewriteHeadlineWithGuardrails(item.title, item.desk);
    const verified: VerifiedNewsItem = {
      ...item,
      slug: toStorySlug(item.title, item.sourceId),
      displayTitle: guarded.displayTitle,
      originalTitle: guarded.originalTitle,
      guardrailNotes: guarded.notes,
      sourceKind,
      verificationLabel,
      corroboratingSources: [],
      isStale,
      isIncomplete,
    };

    if (key.length >= 8) {
      seenKeys.set(key, verified);
    }
    deduped.push(verified);
  }

  const failedSources = sourceHealth.filter(s => !s.ok).map(s => s.name);
  const activeSources = sourceHealth.filter(s => s.ok).length;
  const status: PipelineHealthSummary["status"] =
    activeSources === 0 ? "fallback" : failedSources.length > 0 ? "degraded" : "healthy";

  return {
    articles: deduped,
    health: {
      status,
      totalSources: sourceHealth.length,
      activeSources,
      failedSources,
      duplicatesRemoved,
      staleCount,
      incompleteCount,
      lastCheckedAt: retrievedAt,
    },
  };
}

