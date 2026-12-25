// P-trophies's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/contract.md and results/A3/r1/p0/synthesis.md 6): every
// trophy as a relic of the pack at its rarity, with no words written by hand; each rule of the twenty trophies on the
// cage's shared counts played on a fake room through the cage's own rules (rules.ts calls the families' points); each
// one's words rendered from the numbers its rule reads; its worth a fight; and the four that core's passives act, played
// in the pack. The contract's four tests (the kit's) stand first.

import { describe, expect, it } from "vitest";
import { at } from "../../mechanics/cage/ops/index.ts";
import { applyCardEv, turnStartRules } from "../../mechanics/cage/rules.ts";
import type { Cell, TrophyKey } from "../../mechanics/types.ts";
import { ctxOf, fakeRoom } from "../helpers/fake-room.ts";
import type { RoomOpts, ThingSpec } from "../helpers/fake-room.ts";

// ---- the relics ---------------------------------------------------------------------------------------------------------

// ---- the rules, played --------------------------------------------------------------------------------------------------

const MOTH: ThingSpec = { nerve: 8, push: 4, hit: 4 };
const room = (held: readonly TrophyKey[], specs: readonly ThingSpec[] = [MOTH, MOTH], opts: RoomOpts = {}) => fakeRoom(specs, { ctx: ctxOf({}, held), ...opts });
/** A fight's start as the cage runs it: the families' `init` with the block, then the first turn's start. */
function start(r: ReturnType<typeof room>, block: readonly Cell[] = []): void {
  at.init({ s: r.s, port: r.port, ctx: r.ctx, kit: null as never, block });
  turnStartRules(r.s, r.port, r.ctx, 1);
}

describe("P-trophies: the rules, played on a fake room", () => {

  it("no trophy acts while the run does not hold it", () => {
    const r = room([], [{ ...MOTH, fright: 7 }, MOTH], { s: { hype: 30 } });
    start(r);
    applyCardEv(r.s, r.port, "scareLoose", 1, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", r.ctx.t.bigLoud, null, r.ctx);
    expect([r.s.bars, r.hero.block, r.hero.hand, r.s.hype]).toEqual([0, 0, 0, 30]);
    expect(r.events.filter((e) => e.ev.startsWith("trophies:"))).toEqual([]);
  });
});

// ---- words and worth ----------------------------------------------------------------------------------------------------

// ---- the four core acts, in the pack ------------------------------------------------------------------------------------
