// Ask the readers one question of one picture, n times each, through the stage's own call. node ask.ts <yard> <game-for-question> <question> <png> <n> [reader ids]
import { pathToFileURL } from "node:url";
import { join, dirname } from "node:path";
import { mkdtempSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
const [Y, game, qid, png, n, ...ids] = process.argv.slice(2) as [string, string, string, string, string, ...string[]];
const imp = (p: string) => import(pathToFileURL(join(Y, p)).href);
const { call, poolFor, promptOf } = await imp("harness/readers/models.ts");
let q;
if (qid === "intro") {
  const { openFacts } = await imp("harness/checks/screen/facts.ts");
  const { declaredIntro, introQuestion } = await imp("harness/readers/intro.ts");
  const { loadGame } = await imp("harness/cmd/check.ts");
  const got = await openFacts({ root: Y, gameId: game });
  const declared = "set" in got ? declaredIntro([...got.set.pages()].find((p: { facts: unknown }) => declaredIntro(p.facts) !== null).facts) : (await imp("harness/scaffold/client/intro.ts")).INTRO;
  q = introQuestion(await loadGame(game), { who: declared.who, doing: declared.doing });
} else if (qid === "staging") {
  const { openFacts } = await imp("harness/checks/screen/facts.ts");
  const { declaredCast, stagingQuestion } = await imp("harness/readers/staging.ts");
  const got = await openFacts({ root: Y, gameId: game });
  const casts = [...got.set.pages()].flatMap((p: { frame: { tags: string[] }; facts: unknown }) => (p.frame.tags.includes("staging") ? [declaredCast(p.facts)].filter((c) => c !== null) : []));
  q = stagingQuestion(casts);
} else q = (await imp("harness/readers/questions.ts")).QUESTIONS[qid];
const pool = poolFor(q).filter((r: { id: string }) => ids.length === 0 || ids.includes(r.id));
console.log(JSON.stringify(q.fields));
for (const r of pool)
  for (let i = 0; i < Number(n); i++) {
    const dir = mkdtempSync(join(tmpdir(), "he-ask-"));
    copyFileSync(png, join(dir, "page.png"));
    const got = await call(r, q, { file: join(dir, "page.png") });
    console.log(r.id, "answer" in got ? JSON.stringify(got.answer) : JSON.stringify(got).slice(0, 200));
    rmSync(dir, { recursive: true, force: true });
  }
