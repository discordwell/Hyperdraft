// A stalled fight, traced: replays one seed under a drive.ts policy until the named fight, then prints every Nth Work:
// Wren's health, the foes' health, Guard and statuses, what stands on the course, and the row the player laid.
//
//   node notes/delve-balance/trace-stall.ts SEED FIGHT_N [drive.ts flags...]
import { legalAction, newRun, observe, seed, step } from "../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../packages/sim/src/index.ts";
import { game } from "../../games/delve/content/index.ts";

const [s0, n0, ...rest] = process.argv.slice(2);
const runSeed = Number(s0);
const fightN = Number(n0);
const flag = (k: string, d: string) => { const i = rest.indexOf(k); return i === -1 ? d : rest[i + 1]!; };
const forge = flag("--forge", "drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace").split(",");
const oreShare = Number(flag("--ore-share", "3"));
const every = Number(flag("--every", "10"));
const { courseValue } = await import("../../games/delve/mechanics/course/value.ts");
const course = game.rules.mechanics.defining;
const botGame = oreShare === 1 ? game : { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...course, value: (es: never, st: never) => courseValue(es, st, oreShare) } } } };
const bot = makeBot(botGame as never, { bot: "t2", t2: { beam: 60 } } as never);
let state = newRun(game, { seed: seed(runSeed), difficulty: "hard" } as never);
let works = 0;
for (let i = 0; i < 20000 && state.screen.screen !== "over"; i++) {
  const obs = observe(game, state);
  let key: string;
  if (state.screen.screen === "encounter") key = bot.decide(obs, publicModel(game, state)).key;
  else {
    const keys = obs.legal.map((l) => l.key);
    const fk = keys.filter((k) => k.startsWith("mech:course:raise:"));
    const rank = (k: string) => { const inst = state.run.deck[Number(k.split(":").pop()) as never] as { card: string; tier: number }; const j = forge.indexOf(inst.card.replace("delve_", "")); return (j === -1 ? 99 : j) * 10 + inst.tier; };
    key = fk.length > 0 ? fk.sort((a, b) => rank(a) - rank(b))[0]! : obs.screen.view === "reward" ? "skipCard" : bot.decide(obs, publicModel(game, state)).key;
  }
  const legal = legalAction(game, state, key)!;
  const inTarget = state.screen.screen === "encounter" && state.screen.enc.caseId === `delve_fight_${fightN}`;
  if (inTarget && legal.action.t === "endTurn") {
    works++;
    if (works % every === 1 || works <= 3) {
      const enc = (state.screen as { enc: any }).enc;
      const c = enc.mech.course;
      const foes = enc.enemies.map((e: any) => `${e.enemy.replace("delve_", "")} ${e.hp}hp ${e.block}g ${JSON.stringify(e.statuses)} intent:${e.intent?.action ?? "?"}`).join(" | ");
      const built = c.built.map((b: any) => `${state.run.deck[b.uid as never]?.card.replace("delve_", "")}@${b.at}${b.health ? `(${b.health})` : ""}`).join(" ");
      const row = (legal.action as { payload: string }).payload.split(",").filter(Boolean).map((p) => `${state.run.deck[Number(p.split("@")[0]) as never]?.card.replace("delve_", "")}@${p.split("@")[1]}`).join(" ");
      const hand = enc.piles.hand.map((h: any) => `${state.run.deck[h.uid as never]?.card.replace("delve_", "")}${state.run.deck[h.uid as never]?.tier}`).join(",");
      console.log(`Work ${works}: hand ${hand} free ${c.len - c.built.filter((b: any) => b.at >= 0).length} rime ${JSON.stringify(c.rime)} seam ${c.seam.ore} | Wren ${state.run.hp} guard ${enc.player.block} | ${foes} | stands: ${built} | row: ${row}`);
    }
    if (process.env["STALL_DEBUG"] !== undefined && works === Number(process.env["STALL_DEBUG"])) {
      const { evaluate, simOf, EVAL_WEIGHTS } = await import("../../packages/sim/src/index.ts");
      const { endTurnThroughEnemyTurn, payloadsOf, encSim, createLog } = await import("../../packages/core/src/index.ts");
      const model = publicModel(botGame as never, state);
      const sample = model.sample(0);
      const es = encSim({ game: botGame as never, state: sample, log: createLog(false) });
      const { seeds, grow } = payloadsOf(botGame as never).search;
      const val = (g: any, st: any, p: string) => { const leaf = simOf(g, st); endTurnThroughEnemyTurn(leaf, p); return { v: evaluate(leaf, EVAL_WEIGHTS), course: g.rules.mechanics.defining.value(leaf, leaf.enc.mech.course), noise: g.rules.mechanics.risk.value(leaf, leaf.enc.mech.noise), foes: leaf.enc.enemies.map((e: any) => e.hp).join("/"), hp: leaf.run.hp, out: leaf.enc.outcome }; };
      const rows = [...seeds(es, false)];
      for (const r of [...rows]) for (const g2 of grow!(es, r)) { rows.push(g2); for (const g3 of grow!(es, g2)) rows.push(g3); }
      const scored = [...new Set(rows)].map((p) => ({ p, ...val(botGame, sample, p), real: val(game, state, p) })).sort((a, b) => b.v - a.v);
      console.log("  rows", scored.length, "seeds", JSON.stringify(seeds(es, false)).slice(0, 300));
      for (const x of scored.filter((y, i) => i < 3 || y.p.split(",").length >= 3).slice(0, 8)) console.log("  sample", x.p, x.v.toFixed(1), "course", x.course.toFixed(1), "noise", x.noise.toFixed(1), x.foes, x.hp, x.out, "| real", x.real.v.toFixed(1), x.real.foes, x.real.out);
      const empty = scored.find((x) => x.p === "");
      console.log("  empty", empty?.v.toFixed(1), "course", empty?.course.toFixed(1), empty?.foes, "| real", empty?.real.v.toFixed(1));
      const d = bot.decide(observe(botGame as never, state), model);
      console.log("  bot chose", JSON.stringify(d.key), JSON.stringify(d.search));
      break;
    }
    if (works >= 62) break;
  }
  state = step(game, state, legal.action).state;
}
