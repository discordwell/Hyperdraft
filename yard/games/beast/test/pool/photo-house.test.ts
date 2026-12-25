// Two cards of 2026-12-24 with a rule nobody else in the game has. Group Photo lets everything he has shut in in this fight
// into the cage again, so three doors on one become one door on three; You Won a House! has a thing leave the fight and
// wait for him in the next. The Hall Monitor and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { cannotPlay, cloneState, createLog, enemyDef, gameForRun, legalActions, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { stepView } from "../../mechanics/cage/steps.ts";
import { cellPay } from "../../mechanics/cage/value.ts";
import { REFUSED } from "../../mechanics/cage/words.ts";
import type { CageRun, Housed } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, deckOf, edit, inHand, play, putIn, read, toHand, won } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, thingId, viewOf } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const push = (key: string): number => (enemyDef(game.content, thingId(key)).mech![CAGE] as { push: number }).push;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const enemies = (f: FoeFight) => read(f.s, f.game).enc.enemies;

/** The fight with a card of his deck in his hand, whatever the deal gave him. */
const holding = (f: FoeFight, k: KindKey): FoeFight => ({ ...f, s: edit(f.s, (es) => void (inHand(f.s, k, f.game).length === 0 && toHand(es, deckOf(f.s, k)[0]!)), f.game) });
/** The fight after a card of his hand by its kind, on a thing by its uid where it is aimed. */
const cast = (f: FoeFight, k: KindKey, on: number | null = null): FoeFight => ({ ...f, s: play(f.s, inHand(f.s, k, f.game)[0]!, on as never, f.game).state });
/** Whether, and why not, he may play it. */
const refused = (f: FoeFight, k: KindKey): string | null => cannotPlay(read(f.s, f.game), inHand(f.s, k, f.game)[0]!);
const ways = (f: FoeFight, k: KindKey): readonly unknown[] => legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" && l.action.card === inHand(f.s, k, f.game)[0] ? [l.action.target] : []));

/** One door on each of these alone, in order, while the others stand loose; then his turn, the cage empty and `bars` up. */
function doors(row: readonly ThingPut[], shut: readonly number[], hand: readonly Entry[], bars: number, opts: Pick<FoeFightOpts, "game" | "trophies"> = {}): FoeFight {
  const on = opts.game ?? game;
  let f = foeFight(row, [], { pile: [...hand, ...Array.from({ length: 10 }, (): Entry => "duck")], ...opts });
  for (const i of shut) f = asShown({ ...f, s: edit(f.s, (es, c) => { putIn(es, c, f.things[i] as never); c.bars = 90; }, on) }).after;
  return { ...f, s: edit(f.s, (_es, c) => void (c.bars = bars), on) };
}

describe("Group Photo", () => {
  it.each(TIERS)("three doors on one, which would pay 3, become one door on three, which pays 9 (tier %i)", (tier) => {
    const f = holding(doors(["eyes", "monitor", "monitor", "monitor"], [0, 1], [["group_photo", tier]], 0), "group_photo");
    expect([viewOf(f).pays.shut, cage(f).inCage]).toEqual([[1, 1], []]);
    const g = cast(f, "group_photo");
    const c = cage(g);
    // Both are in the cage, the first shut in first, with nothing on them; nothing they were in pays any more.
    expect([c.cells, c.inCage.length, c.panic, c.cornered, viewOf(g).pays.shut]).toEqual([[], 2, {}, {}, []]);
    expect(viewOf(g).things.filter((x) => x.inCage).map((x) => [x.fright, x.panic])).toEqual([[nerve("eyes"), 0], [nerve("monitor"), 0]]);
    const whole = [push("eyes"), push("monitor")];
    expect(viewOf(g).things.filter((x) => x.inCage).map((x) => x.push)).toEqual(tier === 0 ? whole : whole.map((n) => Math.floor(n / 2)));
    // The two still loose go in with them, and one door has all four.
    const full = { ...g, s: edit(g.s, (es, st) => { for (const uid of [f.things[2]!, f.things[3]!]) putIn(es, st, uid as never); st.bars = 200; }) };
    const { after } = asShown(full);
    expect(won(after.s)).toBe(true);
    expect((after.s.run.mech![CAGE] as unknown as CageRun).cells.map((x) => [x.heads, cellPay(x)])).toEqual([[4, 16]]);
  });
});

/** A run in its room of this key, his deck these cards, with whoever waits for him. */
function run(deck: readonly Entry[], housed?: readonly Housed[], room: CaseId = pieceCaseId({ key: "moths" }), from?: GameState): GameState {
  const state = cloneState(from ?? newRun(game, { seed: seed(1), difficulty: "regular" }));
  if (from === undefined) {
    const [first] = Object.values(state.run.deck);
    state.run.deck = Object.fromEntries(deck.map((e, i) => [i + 1, { ...first!, uid: i + 1, card: kindId(typeof e === "string" ? e : e[0]), tier: typeof e === "string" ? 0 : e[1] }])) as never;
    state.run.mech = { ...state.run.mech, [CAGE]: { cells: [], ...(housed === undefined ? {} : { housed }) } as never };
    delete (state.run as { map?: unknown }).map;
  }
  startEncounter({ game, state, log: createLog(false) }, { caseId: room, soured: false, street: null });
  return state;
}
const HOUSE = (tier: 0 | 1): Entry[] => [["house", tier], "duck", "duck", "duck", "duck"];
const asFight = (s: GameState): FoeFight => ({ game, s, things: read(s, game).enc.enemies.map((e) => e.uid as number), hand: [] });
const waiting = (s: GameState): readonly Housed[] | undefined => (s.run.mech![CAGE] as unknown as CageRun).housed;

describe("You Won a House!", () => {
  it.each(TIERS)("a thing leaves this fight for nothing, and the next holds it from its first moment and pays for it (tier %i)", (tier) => {
    const s = run(HOUSE(tier));
    const f = asFight(s);
    const [mover, ...stay] = f.things as [number, ...number[]];
    const g = cast(f, "house", mover);
    // It is in no cell, and the fight writes one less, so what is left can still be all of it.
    expect([enemies(g).map((e) => e.uid), cage(g).cells, cage(g).written]).toEqual([stay, [], cage(f).written - 1]);
    const { after } = asShown({ ...g, s: edit(g.s, (es, c) => { for (const uid of stay) putIn(es, c, uid as never); c.bars = 200; }) });
    expect(won(after.s)).toBe(true);
    const kind = read(s, game).enc.enemies[0]!.enemy;
    expect(waiting(after.s)).toEqual([{ enemy: kind, ...(tier > 0 ? { caged: true } : {}) }]);
    // What pays is what was shut in.
    expect((after.s.run.mech![CAGE] as unknown as CageRun).cells.at(-1)!.heads).toBe(stay.length);

    // A save is plain JSON, and he may close the game between the two.
    const bare = run([], undefined, pieceCaseId({ key: "guards" }));
    const next = run([], undefined, pieceCaseId({ key: "guards" }), JSON.parse(JSON.stringify({ ...after.s })) as GameState);
    const along = read(next, game).enc.enemies.at(-1)!;
    expect(read(next, game).enc.enemies).toHaveLength(read(bare, game).enc.enemies.length + 1);
    expect([along.enemy, along.justIn, along.intent === null, cageIn(next, game).written]).toEqual([kind, false, false, cageIn(bare, game).written + 1]);
    const line = viewOf(asFight(next)).things.at(-1)!;
    expect(line.marks.map((m) => m.id)).toContain("moved");
    expect([line.inCage, line.panic]).toEqual([tier > 0, 0]);
    expect(viewOf(asFight(next)).push).toBe(tier > 0 ? line.push : 0);
    // It waits no longer once it is here.
    const ended = asShown({ ...asFight(next), s: edit(next, (es, c) => { for (const e of es.enc.enemies) if (!c.inCage.includes(e.uid)) putIn(es, c, e.uid); c.bars = 300; }) }).after;
    expect([won(ended.s), waiting(ended.s)]).toEqual([true, undefined]);
  });

  // Regression (played in text, 2026-12-24): "Shut all three in behind one door" was met by a door on two with the third moved
  // out, and with one more in the room a door on all three of its own did not meet it.
  describe("and the room's bonus, which asks for the room's own", () => {
    const now = (f: FoeFight): string => stepView(read(f.s, game), cageIn(f.s, game)).step!.now;
    const door = (f: FoeFight, who: readonly number[]): FoeFight => asShown({ ...f, s: edit(f.s, (es, c) => { for (const uid of who) putIn(es, c, uid as never); c.bars = 200; }) }).after;
    const at = (room: string, housed?: readonly Housed[]): FoeFight => asFight(run(HOUSE(0), housed, pieceCaseId({ key: room })));
    const paid = (f: FoeFight): boolean => ((f.s.run.mech![CAGE] as unknown as CageRun).extra ?? []).some((x) => x.from === "step");

    it("is lost with one of them gone, before the door and after it", () => {
      const f = at("moths"), [mover, ...stay] = f.things as [number, ...number[]], g = cast(f, "house", mover);
      expect([now(f), now(g), paid(door(g, stay)), paid(door(f, f.things))]).toEqual(["open", "lost", false, true]);
    });

    it("is met by a door on all of its own, whenever who came along is shut in", () => {
      const f = at("moths", [{ enemy: thingId("chair") }]), along = f.things.at(-1)!, own = f.things.slice(0, -1);
      expect(now(door(f, own))).toBe("kept");
      for (const [one, two] of [[own, [along]], [[along], own]] as const) expect(paid(door(door(f, one), two))).toBe(true);
      expect(paid(door(f, f.things))).toBe(true);
      expect(now(door(f, own.slice(1)))).toBe("lost");
      // Who came along moves on, and the room's own are all still here.
      expect(now(cast(f, "house", along))).toBe("open");
    });

    // Regression (found as another card was merged, 2026-12-24): Group Photo gave who came along a new number, and with it they were the room's own.
    it.each(["chair", "moth"])("still counts out who came along, after Group Photo brought them back: a %s", (kind) => {
      const photo = (f: FoeFight): FoeFight => cast({ ...f, s: edit(f.s, (es, c) => { c.bars = 0; toHand(es, deckOf(f.s, "group_photo")[0]!); }) }, "group_photo");
      const f = asFight(run(["group_photo", "duck", "duck", "duck", "duck", "duck", "duck"], [{ enemy: thingId(kind) }], pieceCaseId({ key: "moths" }))), along = f.things.at(-1)!, own = f.things.slice(0, -1);
      const back = photo(door(f, [along])), [came] = cage(back).inCage;
      expect([came === along, cage(back).cameAlong, viewOf(back).things.find((x) => x.uid === came)!.marks.map((m) => m.id)]).toEqual([false, [{ uid: came, enemy: thingId(kind) }], ["moved"]]);
      // They get out again: nobody of the room's own did.
      const out = asShown(back).after;
      expect([cage(out).inCage, cage(out).escaped ?? 0]).toEqual([[], 0]);
      // And one door on all of the room's own is that, with whoever came along loose.
      expect(now(door(out, own))).toBe("kept");
      // Of a cell with both in it, it is one of them who came along, not two and not none.
      const both = photo(door(f, [along, own[0]!]));
      expect([cage(both).inCage.length, cage(both).cameAlong!.filter((x) => cage(both).inCage.includes(x.uid)).length]).toEqual([2, 1]);
    });
  });

  // Regression (the paper on staying in a won fight, 2026-12-24): the last one left moved out too, so a deck with this card
  // did better to leave one for the next fight than to win with it.
  it("the last one left stays, with somebody in the cage too, and the card says so", () => {
    for (const row of [["monitor"], ["monitor", { key: "eyes", in: true }]] satisfies ThingPut[][]) {
      const f = foeFight(row, ["house"], { bars: 60 });
      expect([ways(f, "house"), refused(f, "house")]).toEqual([[], REFUSED.lastStays()]);
    }
    // Of two one may go, and the other is the last then.
    const two = foeFight(["monitor", "eyes"], ["house", "house"]), one = { ...two, s: play(two.s, two.hand[0]!, two.things[0] as never, game).state };
    expect([ways(two, "house"), refused(one, "house")]).toEqual([two.things, REFUSED.lastStays()]);
  });

  // Regression (found with the last one's rule, 2026-12-24): under One More Crisp the one card he holds is always played, and it
  // sent a boss out of his own fight, which was won with that.
  it("under One More Crisp it is played for nothing on a boss and on the last one left, and sends out anybody else", () => {
    const { run: crisp } = newRun(game, { seed: seed(1), difficulty: "hard", tuning: "deal-one-more-crisp" }), dealt = gameForRun(game, crisp);
    const sent = (row: readonly ThingPut[], at: number): readonly unknown[] => {
      const f = foeFight(row, ["house"], { game: dealt, bars: 60 }), g = cast(f, "house", f.things[at]!);
      return [won(g.s), enemies(g).length, (cage(g).movedOut ?? []).length];
    };
    expect([sent(["scp_939"], 0), sent(["monitor"], 0), sent(["scp_939", "eyes"], 0), sent(["scp_939", "eyes"], 1)]).toEqual([[false, 1, 0], [false, 1, 0], [false, 2, 0], [false, 1, 1]]);
  });

  it("a run of an earlier build, which says nothing of it, goes on", () => {
    const s = run(HOUSE(0));
    expect([cageIn(s, game).cameAlong, waiting(s)]).toEqual([undefined, undefined]);
  });
});
