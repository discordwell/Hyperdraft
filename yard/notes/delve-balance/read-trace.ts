// One run of the strong player (drive.ts: T2 at a beam, ore priced at a share, a stated draft and forge), narrated for
// the Works of one fight: the row it laid and the engine's own lines. For READ.md's question "is a spike a trap, or
// does this player play it badly?". Changes no game file.
//
//   node notes/delve-balance/read-trace.ts SEED FIGHT_ORDINAL [--take temper:1] [--forge LIST] [--ore-share 3] [--beam 60]
//
// FIGHT_ORDINAL counts the fights of the run from 1 (the run's 8th fight, whatever its name).

import { legalAction, newRun, observe, seed, step } from "../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../packages/sim/src/index.ts";
import { narrate } from "../../packages/protocol/src/narrate.ts";
import { game } from "../../games/delve/content/index.ts";
import { courseValue } from "../../games/delve/mechanics/course/value.ts";

const [s0, n0, ...rest] = process.argv.slice(2);
const flag = (k: string, d: string) => {
  const i = rest.indexOf(k);
  return i === -1 ? d : rest[i + 1]!;
};
const runSeed = Number(s0);
const want = Number(n0);
const take = flag("--take", "none").split(",").filter((x) => x !== "none" && x !== "").map((x) => ({ kind: x.split(":")[0]!, cap: Number(x.split(":")[1] ?? 99) }));
const forge = flag("--forge", "drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace").split(",");
const oreShare = Number(flag("--ore-share", "3"));
const beam = Number(flag("--beam", "60"));
const course = game.rules.mechanics.defining;
const botGame = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...course, value: (es: never, st: never) => courseValue(es, st, oreShare) } } } };
const bot = makeBot(botGame as never, { bot: "t2", t2: { beam } } as never);
bot.reset();
const kindOf = (c: string) => c.replace(/^delve_/, "");
let state = newRun(game, { seed: seed(runSeed), difficulty: "hard" } as never);
let fightN = state.screen.screen === "encounter" ? 1 : 0;
for (let i = 0; i < 20000 && state.screen.screen !== "over"; i++) {
  const obs = observe(game, state);
  const keys = obs.legal.map((l) => l.key);
  let key: string;
  if (state.screen.screen === "encounter") key = bot.decide(obs, publicModel(game, state)).key;
  else {
    const fk = keys.filter((k) => k.startsWith("mech:course:raise:"));
    // drive.ts forgeChoice: the named order, the lowest tier of a kind first, then the uid; unnamed kinds in the module's order.
    const rank = (k: string): [number, number, number] => {
      const uid = Number(k.split(":").pop());
      const inst = state.run.deck[uid as never] as { card: string; tier: number };
      const r = forge.indexOf(kindOf(inst.card));
      return [r === -1 ? 1000 + fk.indexOf(k) : r, inst.tier, uid];
    };
    const offered = keys.filter((k) => k.startsWith("takeCard:"));
    if (fk.length > 0) key = [...fk].sort((a, b) => { const x = rank(a); const y = rank(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; })[0]!;
    else if (obs.screen.view === "reward") {
      const have = new Map<string, number>();
      for (const c of Object.values(state.run.deck)) if (c.lifetime === "run") have.set(kindOf(c.card), (have.get(kindOf(c.card)) ?? 0) + 1);
      key = "skipCard";
      for (const w of take) {
        const k = offered.find((o) => kindOf(o.slice("takeCard:".length)) === w.kind);
        if (k !== undefined && (have.get(w.kind) ?? 0) < w.cap) {
          key = k;
          break;
        }
      }
    } else key = bot.decide(obs, publicModel(game, state)).key;
  }
  const legal = legalAction(game, state, key);
  if (legal === null) throw new Error(`${key} not legal`);
  const r = step(game, state, legal.action, { events: true });
  if (!r.ok) throw new Error(`${key} refused`);
  const inWanted = fightN === want && state.screen.screen === "encounter";
  if (inWanted && legal.action.t === "endTurn") {
    const course0 = (obs.screen as { mech?: { course?: { blocks?: { at: number; stands: { name: string; n?: number } | null }[] } } }).mech?.course;
    const standing = (course0?.blocks ?? []).filter((b) => b.stands !== null).map((b) => `${b.stands!.name}${b.stands!.n ? ` n${b.stands!.n}` : ""}@${b.at + 1}`);
    console.log(`-- Work (HP ${state.run.hp}) standing: ${standing.join(", ") || "-"}`);
    for (const l of narrate(r.events as never, obs, observe(game, r.state))) console.log(`   ${l}`);
  }
  const was = state.screen.screen;
  state = r.state;
  if (was !== "encounter" && state.screen.screen === "encounter") {
    fightN++;
    if (fightN === want) console.log(`== fight ${fightN}: ${(state.screen as { enc: { caseId: string } }).enc.caseId}, HP ${state.run.hp}, deck ${Object.values(state.run.deck).filter((c) => c.lifetime === "run").map((c) => `${kindOf(c.card)}@${c.tier}`).sort().join(" ")}`);
  }
  if (fightN > want) break;
}
