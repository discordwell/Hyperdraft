// The answers the gate counts for each page a question applies to, as the facts stand now. node answers.ts <yard> <game> [question]
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const [Y, G, Q = "first-look"] = process.argv.slice(2) as [string, string, string?];
const imp = (p: string) => import(pathToFileURL(join(Y, p)).href);
const { openFacts } = await imp("harness/checks/screen/facts.ts");
const { openCache } = await imp("harness/readers/cache.ts");
const { frameKey } = await imp("harness/readers/frames.ts");
const { lookIn } = await imp("harness/readers/look.ts");
const { QUESTIONS } = await imp("harness/readers/questions.ts");
const q = QUESTIONS[Q];
const opened = await openFacts({ root: Y, gameId: G });
if (!("set" in opened)) { console.log("facts:", JSON.stringify(opened).slice(0, 200)); process.exit(1); }
const set = opened.set;
const cache = openCache(Y, G);
console.log(`cache: ${cache.size} counted, ${cache.unsigned} unsigned or another game's, ${cache.old} old`);
for (const page of set.pages()) {
  if (!q.applies(page.facts)) continue;
  const key = frameKey(page.frame.hash, page.size, page.facts);
  const got = [...cache.answers(q.id, key, lookIn(page.facts))].map(([who, a]: [string, Record<string, unknown>]) => `${who.split("@")[0]}: ${JSON.stringify(a.answer ?? a).slice(0, 90)}`);
  console.log(`${page.at}  ${got.length} answers\n    ${got.join("\n    ")}`);
}
