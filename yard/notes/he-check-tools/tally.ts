// Each run's answers on a planted game, page by page: every trusted reader's answer graded as the gate grades it, and
// the page's verdict as readers-verdict.ts decides it (two agreeing, a side outnumbering the other).
//   node tally.ts <yard> <logs> <question> <game>...
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const [Y, LOGS, Q, ...games] = process.argv.slice(2) as [string, string, string, ...string[]];
const imp = (p: string) => import(pathToFileURL(join(Y, p)).href);
const { openFacts } = await imp("harness/checks/screen/facts.ts");
const { frameKey } = await imp("harness/readers/frames.ts");
const { FIRST_LOOK } = await imp("harness/readers/questions.ts");
const short = (r: string) => ({ "claude-opus": "opus", "claude-sonnet": "sonnet", codex: "codex", "claude-haiku": "haiku", "claude-opus-newcomer": "opusN", "claude-sonnet-newcomer": "sonnetN" })[r] ?? r;
for (const g of games) {
  const got = await openFacts({ root: Y, gameId: g });
  if (!("set" in got)) { console.log(g, "no facts:", got.why); continue; }
  let q = FIRST_LOOK;
  if (Q === "intro") {
    const { declaredIntro, introQuestion } = await imp("harness/readers/intro.ts");
    const { loadGame } = await imp("harness/cmd/check.ts");
    const page = [...got.set.pages()].find((p: { facts: unknown }) => declaredIntro(p.facts) !== null);
    q = introQuestion(await loadGame(g), declaredIntro(page.facts));
  }
  const pages = [...got.set.pages()].filter((p: { facts: unknown }) => q.applies(p.facts));
  const cal = JSON.parse(readFileSync(join(Y, "games", g, "readers", "calibration.json"), "utf8"));
  const cals = (Array.isArray(cal) ? cal : cal.calibrations ?? []).filter((c: { question: string; run: string; trusted: boolean }) => c.question === Q && c.run === got.set.index.build);
  const trusted = new Set(cals.filter((c: { trusted: boolean }) => c.trusted).map((c: { reader: string; version: string }) => `${c.reader}@${c.version}`));
  for (const n of [1, 2]) {
    const f = join(LOGS, `answers-${g}-${Q}-${n}.jsonl`);
    if (!existsSync(f)) { console.log(`${g} run ${n}: no answers`); continue; }
    const answers = readFileSync(f, "utf8").trim().split("\n").filter((l) => l).map((l) => JSON.parse(l)).filter((a) => a.question === Q);
    const line: string[] = [];
    for (const p of pages) {
      const key = frameKey(p.frame.hash, p.size, p.facts);
      const mine = answers.filter((a) => a.key === key && trusted.has(`${a.reader}@${a.version}`));
      const graded = mine.map((a) => ({ who: short(a.reader), ...q.grade(a.answer, p.facts), a: a.answer }));
      const yes = graded.filter((x) => x.reads).length;
      const no = graded.length - yes;
      const verdict = yes >= 2 && yes > no ? "READS" : no >= 2 && no > yes ? "fails" : "no verdict";
      const what = graded.map((x) => `${x.who}:${x.reads ? "r" : Q === "intro" ? `${x.a.who}/${x.a.doing}` : `${x.a.hand}/${x.a.glance}${x.a.turn !== "yours" ? "/" + x.a.turn : ""}${x.a.asked !== "exhaustFromHand" ? "/" + x.a.asked : ""}`}`).join(" ");
      line.push(`${p.size} ${verdict} (${what})`);
    }
    console.log(`${g} run ${n} [${[...trusted].map((t) => short(String(t).split("@")[0]!)).join(",")}]: ${line.join("; ")}`);
  }
}
