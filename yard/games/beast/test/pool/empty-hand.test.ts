// The dare on an empty hand (Nothing Up My Sleeve, 2026-12-24; mechanics/dare/empty.ts), played in a fight of the pack's
// own. The hand is counted as the door shuts, after all that turn has done, and every card in it counts. The things are
// taken by their numbers and ask nothing, but where a thing's own rule is what is tried.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { observeMech } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { cageCardText } from "../../mechanics/cage/words.ts";
import type { DareSeen, DareView } from "../../mechanics/dare/index.ts";
import { DARE_TUNING } from "../../mechanics/dare/tuning.ts";
import type { DareState } from "../../mechanics/types.ts";
import { DARE } from "../../mechanics/types.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { act, cageIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { foeFight, keyBy, lineOf, plain, playIn } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const { emptyPays: PAYS, forfeit: FORFEIT } = DARE_TUNING;

/** One in the cage and one loose that no card here breaks, so a door never ends the fight. */
const SMALL = keyBy((nerve, push) => nerve <= 14 && push > 0), LARGE = keyBy((nerve) => nerve >= 25);
const ROW: readonly ThingPut[] = [{ key: SMALL, in: true }, LARGE];

const fight = (hand: readonly Entry[], opts: FoeFightOpts = {}, row: readonly ThingPut[] = ROW): FoeFight => {
  const f = foeFight(row, hand, { bars: 40, pile: ["duck", "duck", "duck", "duck", "duck", "duck"], ...opts });
  return { ...f, s: plain(f.s) };
};
const now = (f: FoeFight) => read(f.s, f.game);
const inHand = (f: FoeFight): readonly CardUid[] => now(f).enc.piles.hand.map((h) => h.uid);
const cardIn = (f: FoeFight, k: KindKey): CardUid => inHand(f).find((uid) => f.s.run.deck[uid]!.card === `beast_${k}`)!;
const lies = (f: FoeFight): DareSeen => (observeMech(now(f))![DARE] as unknown as DareView).open[0]!;
/** Plays the first card of a kind, on the thing at a place where it is aimed. */
const put = (f: FoeFight, k: KindKey, on: number | null = null): FoeFight => ({ ...f, s: act(f.s, `play:${cardIn(f, k)}${on === null ? "" : `:e${f.things[on]}`}`, f.game).state });
/** Plays every Duck he holds but the last `keep`. */
const playDucks = (f: FoeFight, keep = 0): FoeFight => {
  let g = f;
  while (inHand(g).filter((uid) => g.s.run.deck[uid]!.card === "beast_duck").length > keep) g = put(g, "duck");
  return g;
};
/** What the turn's end does to the dare: the prize money it pays, and the forfeits booked or landed. */
function ended(f: FoeFight, payload: "press" | "hold" = "press"): "won" | "lost" | "open" {
  const after = act(f.s, `endTurn:${payload}`, f.game).state, es = read(after, f.game);
  const dares = es.enc.mech![DARE] as unknown as DareState;
  if (after.run.gold - f.s.run.gold === PAYS) return "won";
  return dares.open.length > 0 ? "open" : "lost";
}

describe("Nothing Up My Sleeve", () => {
  // In these words, as asked (2026-12-24).
  it("says its bet and its draw, and nothing else but that it is quiet, which its face shows by its mark", () => {
    expect(KINDS.nothing_up.name).toBe("Nothing Up My Sleeve");
    expect(TIERS.map((tier) => cageCardText(game, game.content.cards[kindId("nothing_up")]!, tier))).toEqual([2, 3].map((n) => `Dare ${FORFEIT} health for ${PAYS} prize money: your next door shuts with your hand empty. Draw ${n} cards. Quiet.`));
  });

  it("opens its dare, draws its cards, makes no noise and is used up", () => {
    for (const tier of TIERS) {
      const f = fight([["nothing_up", tier], "surprise"]), g = playIn(f, 0);
      expect(inHand(g)).toHaveLength(1 + [2, 3][tier]!);
      expect(lies(g)).toMatchObject({ now: "open", pays: PAYS, forfeit: FORFEIT, empty: 1 + [2, 3][tier]! });
      expect(g.things.map((_, i) => lineOf(g, i).fright)).toEqual(f.things.map((_, i) => lineOf(f, i).fright));
      expect(now(g).enc.piles.exhausted).toEqual([f.hand[0]]);
    }
  });

  it("is won once the door shuts with no card in his hand, and its sign says so before: a card fewer with each he plays", () => {
    for (const tier of TIERS) {
      let g: FoeFight = playIn(fight([["nothing_up", tier]]), 0);
      const seen: unknown[] = [];
      for (;;) {
        seen.push([lies(g).empty, lies(g).end, ended(g)]);
        if (inHand(g).length === 0) break;
        g = put(g, "duck");
      }
      const n = [2, 3][tier]!;
      expect(seen).toEqual([...Array.from({ length: n }, (_, k) => [n - k, "lost", "lost"]), [0, "won", "won"]]);
    }
  });

  it("counts every card in his hand: one he could play, one that can't be played, and one that stays there by its own rule", () => {
    for (const k of ["surprise", "buffering", "going_live", "hold_it_in"]) {
      const f = fight(["nothing_up", "surprise"]);
      Object.assign(f.s.run.deck[f.hand[1]!]!, { card: `beast_${k}` });
      const g = playDucks(playIn(f, 0));
      expect([k, inHand(g).length, lies(g).empty, lies(g).end, ended(g)]).toEqual([k, 1, 1, "lost", "lost"]);
    }
  });

  it("is won by a door he holds too, and lost by a burst whatever is in his hand", () => {
    const push = lineOf(fight([]), 0).push;
    const short = (keep: number, bars: number) => playDucks(playIn(fight(["nothing_up"], { bars }), 0), keep);
    expect([lies(short(0, push - 1)).end, ended(short(0, push - 1), "hold"), ended(short(0, push - 1))]).toEqual(["held", "won", "lost"]);
    expect([lies(short(1, push - 1)).end, ended(short(1, push - 1), "hold"), ended(short(1, push - 1))]).toEqual(["either", "lost", "lost"]);
  });

  it("stays open over a turn that shuts no door, and counts the hand of the turn whose door does", () => {
    const f = playIn(fight(["nothing_up"], {}, [LARGE]), 0);
    expect([lies(f).end, ended(f)]).toEqual([null, "open"]);
    const next: FoeFight = { ...f, s: act(f.s, "endTurn:press", f.game).state };
    expect(lies(next)).toMatchObject({ now: "open", empty: inHand(next).length });
  });

  it("is judged by Slam the Door as it shuts: won with that card his last, lost with one left that he plays after it", () => {
    const slam = (keep: number) => put(playDucks(playIn(fight(["nothing_up", "slam"]), 0), keep), "slam");
    expect([lies(slam(0)), ended(slam(0))]).toEqual([expect.objectContaining({ now: "won", empty: 0 }), "won"]);
    expect([lies(slam(1)), ended(playDucks(slam(1)))]).toEqual([expect.objectContaining({ now: "lost", empty: 1 }), "lost"]);
  });

  // Site Security shuts the door once the card is done, and a card that comes back is in the hand by then.
  it("counts the last card where it goes back to his hand as the door shuts behind it", () => {
    const nerve = lineOf(fight([]), 0).nerve;
    const guarded = (k: "got_your_nose" | "surprise", hits: number) => {
      const f = foeFight(["guard", { key: SMALL, fright: nerve - hits }, LARGE], ["nothing_up", k], { bars: 40, pile: ["duck", "duck", "duck"], room: "a2_lab" });
      const small = f.things[1]!;
      const s = structuredClone(f.s);
      cageIn(s, f.game).foes![String(small)] = { ask: "nothing" };
      return put(playDucks(playIn({ ...f, s }, 0)), k, 1);
    };
    const back = guarded("got_your_nose", 5), gone = guarded("surprise", 5);
    expect([inHand(back).length, cageIn(back.s).marks.map((m) => m.kind === "door" && m.hand), lies(back).now]).toEqual([1, [1], "lost"]);
    expect([inHand(gone).length, cageIn(gone.s).marks.map((m) => m.kind === "door" && m.hand), lies(gone).now]).toEqual([0, [0], "won"]);
  });

  // SCP-106 takes the card he stands behind before the door is judged.
  it("counts the hand after a thing has taken a card of it as the turn ends, and its sign the hand as it is now", () => {
    const f = foeFight([{ key: SMALL, in: true }, "scp_106"], ["duck", "nothing_up", "duck"], { bars: 40, pile: ["duck", "duck", "duck", "duck"] });
    const s = structuredClone(f.s);
    cageIn(s, f.game).foes![String(f.things[0]!)] = { ask: "nothing" };
    let g: FoeFight = playIn({ ...f, s }, 1);
    // He goes along the row as the others are played, never behind the one that is, and stands behind the last.
    while (inHand(g).length > 1) g = { ...g, s: act(g.s, `play:${inHand(g)[0]}`, g.game).state };
    expect([inHand(g).length, lies(g).empty, lies(g).end, ended(g)]).toEqual([1, 1, "won", "won"]);
  });
});
