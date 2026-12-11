// headless smoke test for the SPEEDRISE data engine
import { buildSampleFeed } from "/home/z/my-project/f1-analytics/src/lib/engine/sample";
import { runPipeline } from "/home/z/my-project/f1-analytics/src/lib/engine/pipeline";

const raw = buildSampleFeed();
console.log("sample feed:", {
  results: raw.results.length, quali: raw.quali?.length, pits: raw.pitStops?.length, laps: raw.laps?.length,
});

const res = runPipeline(raw);
console.log("\n== stages ==");
res.stages.forEach(s => console.log(` ${s.name}: ${s.headline}`));
console.log("\n== story ==");
res.intel.story.forEach(s => console.log(" •", s));
console.log("\n== insights ==", res.intel.insights.length);
res.intel.insights.slice(0, 5).forEach(i => console.log(` [${i.domain}] ${i.title} — evidence: ${i.evidence}`));
console.log("\n== metrics ==", res.intel.metrics.map(m => `${m.label}: ${m.value}`).join(" | "));
console.log("\ndrama:", res.intel.dramaIndex, "confidence:", res.intel.confidence, "dotd:", res.intel.driverOfTheDay);
console.log("\n== products dispatched ==", res.products.length);
const td = res.products.find(p => p.id === "tyre-decoder")!;
console.log("tyre-decoder steps:", td.steps.map(s => `${s.eyebrow.split(" · ")[0]}: ${s.chart.kind}`).join(" → "));
console.log("tyre-decoder verdict:", td.verdict.rating, td.verdict.verdictBadge, "|", td.verdict.headline);
const kinds = new Set(res.products.flatMap(p => p.steps.map(s => s.chart.kind)));
console.log("\ndistinct chart kinds across dispatch:", [...kinds].join(", "));
// sanity: every product has 6 steps with non-empty text
const bad = res.products.filter(p => p.steps.length !== 6 || p.steps.some(s => !s.headline || s.body.length === 0));
console.log("products with incomplete steps:", bad.length === 0 ? "none ✔" : bad.map(p => p.id).join(","));
