// The calibration pictures of a question on a game, kept (YARD_READER_KEEP): node cal-shots.ts <yard> <game> <question> <keep dir>
import { join } from "node:path";
const [yard, game, question, keep] = process.argv.slice(2);
process.env["YARD_READER_KEEP"] = keep;
const { openFacts } = await import(join(yard!, "harness/checks/screen/facts.ts"));
const { openCamera } = await import(join(yard!, "harness/readers/pictures.ts"));
const { declaredCast, stagingQuestion } = await import(join(yard!, "harness/readers/staging.ts"));
const { QUESTIONS } = await import(join(yard!, "harness/readers/questions.ts"));
const got = await openFacts({ root: yard!, gameId: game! });
if (!("set" in got)) throw new Error(got.why);
const pages = [...got.set.pages()];
const q = question === "staging" ? stagingQuestion(pages.flatMap((p) => (p.frame.tags.includes("staging") ? [declaredCast(p.facts)].filter((c) => c !== null) : []))) : QUESTIONS[question!];
const on = pages.filter((p) => q.applies(p.facts)).find((p) => p.size === "1440x900")!;
console.log("planted on", on.at, "pages the question applies to:", pages.filter((p) => q.applies(p.facts)).map((p) => p.at).join(", "));
const cam = await openCamera({ root: yard!, gameId: game!, set: got.set });
try {
  for (const c of await cam.calibration(q, on)) console.log(c.expect, c.name, c.plant ? JSON.stringify(c.plant) : "");
  for (const p of pages.filter((p) => q.applies(p.facts))) { const s = await cam.page(p); console.log("page", p.at, "why" in s ? s.why : "photographed"); }
} finally { await cam.close(); }
