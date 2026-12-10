// Why does the searching player dig no ore in the Salt? Plays one whole run by a sim player and prints, for every Work
// in the acts asked, the hand (card, tier, digs), the course (blocks, what stands where, the seam's ore and metal, the
// face), the row laid and the ore it dug. A probe for notes/delve-balance/players.md; it changes no game file.
//
//   node notes/delve-balance/salt-probe.ts --seed N [--acts 2] [--fight N] [--forge-first k,k] <pnpm sim:runs flags>

import type { GameEvent } from "../../packages/core/src/index.ts";
import { applyOverrides, flat, loadGame, makeBot, newStats, parseFlags, playMeasuredRun } from "../../packages/sim/src/index.ts";
import type { StepSeen } from "../../packages/sim/src/index.ts";
import type { CourseState } from "../../games/delve/mechanics/types.ts";
import { courseTuning } from "../../games/delve/mechanics/course/tuning.ts";
import { forgeFirst } from "./players-run.ts";

const argv = process.argv.slice(2);
const take = (flag: string, d: string): string => {
  const i = argv.indexOf(flag);
  if (i < 0) return d;
  const v = argv[i + 1]!;
  argv.splice(i, 2);
  return v;
};
const seedN = Number(take("--seed", "1000003"));
const acts = new Set(take("--acts", "2").split(",").map(Number));
const order = take("--forge-first", "").split(",").filter((k) => k !== "").map((k) => `delve_${k}`);
/** Print only Works of this fight (its number), and of those the first 30 and every 1000th. */
const only = Number(take("--fight", "0"));
const flags = parseFlags([...argv, "--game", "delve"]);
const game = applyOverrides(await loadGame(flags.game), flags.overrides);
const t = courseTuning(game);
const bot = forgeFirst(makeBot(game, flags.spec), order);
const name = (card: string): string => card.replace("delve_", "");
const onStep = ({ before, action, events }: StepSeen): void => {
  if (before.screen.screen !== "encounter" || action.t !== "endTurn" || !acts.has(before.run.act)) return;
  const enc = before.screen.enc;
  if (only !== 0 && (enc.caseId !== `delve_fight_${only}` || (enc.turn > 30 && enc.turn % 1000 !== 0))) return;
  const c = enc.mech?.["course"] as CourseState | undefined;
  if (c === undefined) return;
  const hand = enc.piles.hand.map((h) => {
    const inst = before.run.deck[h.uid];
    const d = game.content.cards[inst!.card]?.mech?.["course"] as { digs?: number } | undefined;
    return `${name(inst!.card)}${inst!.tier}${d?.digs ? `d${d.digs}` : ""}#${h.uid}`;
  });
  const built = c.built.map((b) => `${name(b.card)}@${b.at + 1}${b.flat ? "(flat)" : ""}`);
  const row = action.payload === "" ? "(nothing)" : action.payload.split(",").map((p) => {
    const [uid, at] = p.split("@");
    return `${name(before.run.deck[Number(uid) as keyof typeof before.run.deck]!.card)}@${Number(at) + 1}`;
  });
  let dug = 0;
  for (const e of flat(events) as GameEvent[]) if (e.e === "mech" && e.by === "course" && (e.ev === "dug" || e.ev === "quiet")) dug += e.n;
  const lastFree = !c.built.some((b) => b.at >= 0 && b.at + b.width - 1 === c.len - 1 && !(b.flat && t.wallFlat === "open"));
  console.log(`${enc.caseId.replace("delve_fight_", "F")} t${enc.turn} hp${before.run.hp} len${c.len} seam ${c.seam.ore}/${c.seam.start} metal${c.seam.metal} face ${lastFree && c.seam.ore > 0 ? c.len : "-"} | foes ${enc.enemies.map((e) => `${name(e.enemy)}:${e.hp}+${e.block}`).join(" ")} | built ${built.join(" ") || "-"} | hand ${hand.join(" ")} | row ${Array.isArray(row) ? row.join(" ") : row} | dug ${dug}`);
};
const row = playMeasuredRun(game, seedN, bot, newStats(), { difficulty: flags.difficulty, cap: 20_000, tier0: "off", onStep });
console.log(`result ${row.result} act ${row.act}`);
