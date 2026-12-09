// Photographs every page a question applies to through the reader stage's camera and reports each refusal; prints the
// look distance between each fact file and its photograph.  node camera-check.ts <yard> <game> [question]
import { join } from "node:path";
const [yard, game] = process.argv.slice(2);
const { openFacts } = await import(join(yard!, "harness/checks/screen/facts.ts"));
const { openCamera } = await import(join(yard!, "harness/readers/pictures.ts"));
const { QUESTIONS } = await import(join(yard!, "harness/readers/questions.ts"));
const { lookIn, lookDistance } = await import(join(yard!, "harness/readers/look.ts"));
const q = QUESTIONS[process.argv[4] ?? "first-look"];
const got = await openFacts({ root: yard!, gameId: game! });
if (!("set" in got)) throw new Error(got.why);
const cam = await openCamera({ root: yard!, gameId: game!, set: got.set });
let ok = 0, bad = 0, most = 0;
try {
  for (const p of got.set.pages()) {
    if (!q.applies(p.facts)) continue;
    const s = await cam.page(p);
    if ("why" in s) { bad++; console.log(`refused ${s.why}`); }
    else { ok++; most = Math.max(most, lookDistance(lookIn(p.facts), s.look)); }
  }
} finally { await cam.close(); }
console.log(`${game}: ${ok} pages photographed as their facts say, ${bad} refused; the largest look distance ${most}`);
