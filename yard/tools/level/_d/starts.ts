// starts.ts OUT : start states of my rooms for the page.
import { readFileSync, writeFileSync } from "node:fs";
const Y = process.cwd(); const R: any = await import(Y + "/tools/level/_d/rooms.ts"); const C: any = await import(Y + "/packages/core/src/index.ts");
const { gameForRun }: any = await import(Y + "/packages/core/src/tunings.ts"); const { noir }: any = await import(Y + "/packages/content-noir/src/index.ts");
const out = process.argv[2]!; const decks = readFileSync(Y + "/tools/level/_d/decks.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l)); const D = (n: string): any => decks.find((d: any) => d.name === n);
const put = (name: string, s: any): void => { writeFileSync(`${out}/${name}.json`, JSON.stringify(s)); const e = s.screen.enc; const es = C.encSim({ game: noir, state: s, log: C.createLog(false) }); console.log(name, e.caseId, "hp", s.run.hp, "limit", C.spendLimit(es), e.enemies.map((x: any) => `${x.enemy} ${x.hp}/${x.maxHp} ${x.intent?.action}`).join(" | "), "hand", e.piles.hand.map((h: any) => s.run.deck[h.uid].card).join(",")); };
put("ma", R.begun(D("s1-hand"), "ma_mulcahys_table")); put("visit", R.begun(D("s1-hand"), "visiting_hours"));
for (const [n, d, c] of [["dot-ma", "dot1-royce", "ma_mulcahys_table"], ["dot-royce", "dot1-royce", "captain_royce"], ["dot-sluice", "dot2-hale", "sluice_gate_nine"], ["dot-visit", "dot1-royce", "visiting_hours"], ["dot-first", "dot1-royce", "visiting_hours"]] as const) {
  const b = D(d); const game = gameForRun(noir, b.run); const run = structuredClone(b.run); run.seed = C.seed((b.s * 7919 + 77) >>> 0); run.lastEncounter = null; run.difficulty = "hard"; run.hp = run.maxHp; if (n === "dot-first") { run.act = 1; run.day = 1; }
  const state = { schema: C.SCHEMA, contentHash: C.contentHash(noir.content), run, screen: { screen: "board" } }; const sim = { game, state, log: C.createLog(false) }; const def = C.caseDef(noir.content, c);
  C.startEncounter(sim, { caseId: def.id, soured: false, street: def.street ? { act: run.act, day: run.day } : null }); C.finishEndedEncounters(sim); put(n, state);
}
{ const run = structuredClone(D("s3-wilds").run); run.difficulty = "hard"; run.day = 12; run.lastEncounter = null; writeFileSync(`${out}/won.json`, JSON.stringify({ schema: C.SCHEMA, contentHash: C.contentHash(noir.content), run, screen: { screen: "over", result: "won" } })); }
