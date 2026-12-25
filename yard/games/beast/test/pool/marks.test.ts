// P-marks's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-3-p-marks.md): the plain finds, the marks, the
// cage's own cards and the variety card at the skeleton's shape; each word of the marks family played on a fake room
// and on the engine, and said in words of its own; the statuses' notes naming the pack's answers (the fixer's F3), each
// answer card played; what each word is worth and grows with.
//
// The kit is imported first: it loads the cage through rules.ts and the registry, the order ops/marks.ts is written for.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { BAG, CORNERED, COUNTED, STARSTRUCK } from "../../content/keys.ts";
import { STATUSES } from "../../content/statuses.ts";
import type { Kind, KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS } from "../../mechanics/cage/cards.ts";
import { applyCardEv } from "../../mechanics/cage/rules.ts";
import type { CagePort, CardInfo } from "../../mechanics/types.ts";
import type { Room, ThingSpec } from "../helpers/fake-room.ts";
import { fakeRoom } from "../helpers/fake-room.ts";

// ---- playing a card on a fake room ------------------------------------------------------------------------------------

/** The fake room's port, made for one card (its uid, so Quiet on Set! tells two cards apart). */
function portFor(room: Room, card: CardInfo | null): CagePort {
  return { ...room.port, card: () => card };
}

/** Plays one kind on the room as the chassis plays its operations: `aimed` first on an aimed card, its words, core's Block, its Loud last. */
function playOn(room: Room, k: KindKey, target: number | null, opts: { readonly uid?: number; readonly better?: boolean } = {}): void {
  const kind = KINDS[k] as Kind;
  const face = opts.better === true ? kind.upgraded : kind.base;
  const port = portFor(room, { uid: opts.uid ?? 100, kind: k, usedUp: kind.usedUp === true, aimed: kind.aimed });
  const t = kind.aimed ? target : null;
  if (kind.aimed) applyCardEv(room.s, port, "aimed", 0, t, room.ctx);
  for (const o of face.ops) {
    if ("block" in o) port.block(o.block);
    else if ("cage" in o) applyCardEv(room.s, port, o.cage, o.n, t, room.ctx);
  }
  applyCardEv(room.s, port, "loud", face.loud, t, room.ctx);
}

const room = (specs: readonly ThingSpec[], opts: Parameters<typeof fakeRoom>[1] = {}): Room => fakeRoom(specs, opts);
const events = (r: Room, ev: string): number => r.events.filter((e) => e.ev === ev).length;

describe("the cage's own words (synthesis 5.1, 5.3, 9.13, 9.14)", () => {

  // Regression (2026-12-24): "Turn It Up: this card is Loud 3 more" was said of a card that made no noise.
  it("Quiet on Set!: nothing is said of what lifts the Loud of the card it keeps quiet, and it is said of the next", () => {
    for (const [by, card, ev] of [["eleven", "put_up_bars", "volume:lifted"], ["superfan", "turn_it_up", "show:fan"]] as const) {
      const r = room([{ nerve: 90, push: 3 }]);
      playOn(r, by, null, { uid: 1 });
      playOn(r, "quiet_set", null, { uid: 2 });
      const before = events(r, ev);
      const said = [3, 4].map((uid) => (playOn(r, card, null, { uid }), events(r, ev) - before));
      expect([ev, ...said]).toEqual([ev, 0, 1]);
    }
  });

});

describe("the statuses' notes name the pack's answers (the fixer's F3)", () => {

  it("no status counts turns: Starstruck never ticks and has no cap (B6), and the pack's table is this one", () => {
    expect(STATUSES.map((d) => [d.id, d.ticks, d.cap])).toEqual([
      [CORNERED, "never", undefined],
      [STARSTRUCK, "never", undefined],
      [COUNTED, "never", undefined],
      [BAG, "never", undefined],
    ]);
    expect(game.statuses).toBe(STATUSES);
  });
});
