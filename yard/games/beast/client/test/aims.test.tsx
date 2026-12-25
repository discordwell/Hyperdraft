// The cards round's part 2c on the page (2026-12-22): a card that hits one thing more than once is seen to land each hit
// in its own beat, with what the hit sets off in it; a card's preview is the whole of what it does, equal to the fight;
// and a card that turns a hidden move into Fright tells nothing of that move before it is played.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { foldEvents, legalActions, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Log } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { STARSTRUCK, trophyId } from "../../content/keys.ts";
import type { Kind, KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import type { CageState, TrophyKey } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { ownMoves } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { breakPreview } from "../cage.tsx";
import type { BeastEvent, BeastObs, CageTurn, Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

type Card = readonly [KindKey, 0 | 1];

/** A room of the pack with these cards in the hand, its fight changed as `set` says. */
function room(key: string, hand: readonly Card[], set: (s: GameState, c: CageState) => void = () => undefined, trophies: readonly TrophyKey[] = []): GameState {
  const deck = hand.map(([k, tier]) => ({ card: kindId(k), upgraded: tier > 0, tier }));
  const s = encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck, relics: trophies.map(trophyId), flags: [], hp: 70 }, 1);
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  set(s, s.screen.enc.mech![CAGE] as unknown as CageState);
  return s;
}
const turn = (s: GameState): CageTurn => turnOf(game, s)!;
const foes = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []);

/** Plays the hand's card of a kind, on a thing where it is aimed: the state after it, its key, and its replay's beats at Normal. */
function cast(s: GameState, k: KindKey, target: number | null) {
  const l = legalActions(game, s).find((x) => x.action.t === "play" && s.run.deck[x.action.card]!.card === kindId(k) && (target === null || x.action.target === target))!;
  const o = observe(game, s);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${k} was refused`);
  const after = observe(game, r.state);
  const obs = (x: typeof o, t: CageTurn | null): BeastObs => ({ ...x, turn: t, block: [], inCells: 0, bosses: [], wonLast: null, owed: [], fallen: [] });
  const table = statusTableOf(game);
  const fold = (v: ReturnType<typeof playerView>, e: BeastEvent) => foldEvents(v, [{ block: "play", label: "", children: [e as GameEvent] }], table);
  const shown = playerEvents(r.events as readonly EventBlock[], o, after) as readonly EventBlock[] as Log<BeastEvent>;
  const laid = layoutReplay<Shape>(playerView(s), { shown, panels: [] }, { engine: { fold }, cues, obs: obs(after, turnOf(game, r.state)), before: obs(o, turn(s)), timing: { level: "light", reach: () => 0 } }, "normal").cues;
  return { after: r.state, key: l.key as string, laid };
}

describe("what the page shows before a play is what the play does", () => {
  it("a hidden move thrown back shows the least it does and says why, and nothing on the page tells the rest", () => {
    const s = room("crates", [["prize", 1], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st) => foes(st).forEach(ownMoves));
    const rack = turn(s).cage.things.find((x) => x.marks.some((m) => m.id === "hiding"))!;
    const { after, key } = cast(s, "prize", rack.uid);
    const pv = turn(s).previews[key]!;
    const loud = (KINDS.prize as Kind).upgraded.loud;
    expect(pv.things[String(rack.uid)]).toEqual({ fright: rack.fright + loud, panic: 0, push: rack.push, inCage: false, marks: {}, atLeast: true });
    expect(breakPreview(rack, pv.things[String(rack.uid)]!)!.title).toBe(`${rack.fright + loud} Fright or more`);
    expect(turn(after).cage.things.find((x) => x.uid === rack.uid)!.fright).toBeGreaterThan(rack.fright + loud);
    // A move that hits for another number makes the same preview.
    const other = room("crates", [["prize", 1], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st) => {
      foes(st).forEach(ownMoves);
      const e = foes(st).find((x) => x.uid === rack.uid)!;
      (e.statuses as unknown as Record<string, number>)[STARSTRUCK] = 1;
    });
    expect(turn(other).previews[key]!.things[String(rack.uid)]).toEqual(pv.things[String(rack.uid)]);
  });
});

