// A boss threatens the player on his own turns (ledger LN74; targets.ts `boss.threatens`). The owner, 2026-12-10: "if
// you have a super powerful deck and you're able to win first turn, awesome. It should be rare but awesome. It means that
// he should be doing something. Instead he basically pauses for two turns and then he doesn't do stuff. [...] It means
// that he has to do things to threaten you, the player." `pnpm discover:boss` reads the strongest player's fights with
// every boss and elite, turn by turn: what each foe turn took or threatened, a hit the player stopped included.
//
// It fails a boss or elite more than `boss.idle-line` of whose turns after its first `boss.setup` do nothing, naming
// what its turns did and how long it waits before its first threat. It never fails a boss felled on the player's first
// turn: that fight gave it no turn. How often each route fells it so is printed, and listed where it passes
// `boss.first-turn-line`: rare and welcome, a finding when common. `fights.boss-acts` (B5.24-boss-acts) reads the quiet
// a careless player meets beside it. A boss no run reached, the strongest player's or a person's recorded one, is
// fought in the lab from the starter with health enough to see its turns, and said so; one not read even there leaves
// the reading blind, never passed (the second game's last boss, the one the owner called idle, was the boss its
// players never reached).

import { LIMITS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { labCommand, labStamp, readOrMake, readOrMakeTrust, trustSaid, trustedState } from "./lab-result.ts";

const ROW = "LN74";

const check: Check = {
  id: "content.boss-threatens",
  rows: [ROW],
  level: "lab",
  cls: "band",
  stages: ["T5", "A4", "F1", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "boss.threatens",
  plants: ["content.boss-waits"],
  least: () => 1,
  needs: "The boss reading's result for the content, engine and players the gate reads (`pnpm discover:boss --game <game>`, the strongest player's fights with every boss and elite); the gate makes it when it is missing or stale.",
  async run(game, ctx): Promise<Verdict> {
    const { judgeBoss, kindsSaid } = await import("../../../packages/discover/src/boss.ts");
    type M = import("../../../packages/discover/src/boss.ts").BossMeasured;
    const r = await readOrMake<M>(game, ctx, "boss", ROW);
    const faults: Fault[] = [...r.faults];
    const m = r.result;
    const line = { setup: LIMITS["boss.setup"].value, idle: LIMITS["boss.idle-line"].value, firstTurn: LIMITS["boss.first-turn-line"].value };
    const reads = m === null ? [] : judgeBoss(m, line);
    const pct = (x: number | null): string => (x === null ? "not read" : `${Math.round(100 * x)}%`);
    for (const b of reads.filter((x) => x.fails))
      faults.push({
        code: "content.boss-idle",
        path: b.case,
        message: `${b.name} (act ${b.act}, ${b.tier}) does nothing on ${pct(b.share)} of its turns after its first ${line.setup} (${b.idle} of ${b.turns}, over ${b.fights} fights of the ${m!.players[0]!.name} player${b.lab ? ", read in the lab from the starter at ten times its health: no run reached it" : ""})${b.routes.filter((x) => x.share > line.idle && x.turns > 0).map((x) => `; against ${x.route}, ${pct(x.share)} of ${x.turns} turns`).join("")}, over the line of ${pct(line.idle)} (boss.idle-line, proposed: move it in targets.ts); it waits ${b.waits} turns before its first threat, and its turns did: ${kindsSaid(b.kinds)}`,
        row: ROW,
        fix: `give ${b.name} things to threaten the player with on its own turns: start at once, or after a short set-up ramp the damage, burn slowly, raise the danger, call someone in; cut the turns that only wait. Never forbid a strong deck felling it on the first turn (LN74). Then run ${labCommand(ctx, "boss")} again`,
      });
    const common = reads.flatMap((b) => b.firstTurn.filter((x) => x.common).map((x) => ({ b, x })));
    const lines = reads.map((b) => `${b.name} (${b.tier}${b.lab ? ", read in the lab: no run reached it" : ""}): ${pct(b.share)} of ${b.turns} turns after set-up do nothing; waits ${b.waits}; felled on the first turn ${b.firstTurn.map((x) => `${x.felled} of ${x.fights} (${x.route})`).join(", ")}`);
    const trust = await readOrMakeTrust(ctx, game);
    // A boss no run reached, the player's or a person's, cannot be passed: the reading is blind there.
    const unreadBosses = (m?.unread ?? []).filter((u) => u.tier === "boss");
    const state = trustedState(r.faults.length, faults.length, reads.length >= 1, trust);
    return {
      check: check.id,
      state: state === "pass" && unreadBosses.length > 0 ? "blind" : state,
      examined: reads.length,
      stamp: labStamp(ctx, m === null ? null : { ...m, players: m.players }),
      faults,
      entries: common.map((c) => ({ path: c.b.case })),
      evidence: [
        m === null ? `no result at ${r.shown}` : `the boss reading ${r.shown} (${m.spent.fights} fights)`,
        trustSaid(trust),
        `the line: after ${line.setup} turns of set-up (boss.setup†), at most ${pct(line.idle)} of a boss's turns do nothing (boss.idle-line†); felled on the first turn in over ${pct(line.firstTurn)} of a route's fights is listed as common (boss.first-turn-line†), never failed`,
        ...lines,
        ...(m?.unread ?? []).map((u) => `${u.name} (${u.tier}): not reached by any run, the player's or a person's${u.tier === "boss" ? ", so the reading is blind there" : ""}`),
        common.length === 0 ? "no route fells a boss on the first turn often" : `common first-turn kills, rare and welcome no longer: ${common.map((c) => `${c.b.name} by ${c.x.route} in ${pct(c.x.share)}`).join("; ")}`,
      ].join("; "),
    };
  },
};

export default check;
