// Two cards of 2026-12-24 with a rule nobody else in the game has. Group Photo lets everything he has shut in in this fight
// into the cage again, so three doors on one become one door on three; You Won a House! has a thing leave the fight and
// wait for him in the next. The Hall Monitor and the Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import type { ActNo, CaseId, Game, GameState } from "../../../../packages/core/src/index.ts";
import { aheadOf, cannotPlay, cloneState, createLog, enemyDef, gameForRun, legalActions, makeMap, newRun, observe, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { ONE_HAND, pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { noHouse } from "../../mechanics/cage/house.ts";
import { oneHandOf } from "../../mechanics/cage/one-hand.ts";
import { caughtInRun } from "../../mechanics/cage/ops/build.ts";
import { pointOf } from "../../mechanics/cage/point.ts";
import { cagePush } from "../../mechanics/cage/rules.ts";
import { stepView } from "../../mechanics/cage/steps.ts";
import { BAR, FOE_HP, FOE_STANDS, cageValue, cellPay, prizeWorth } from "../../mechanics/cage/value.ts";
import { REFUSED, cageCardText } from "../../mechanics/cage/words.ts";
import type { CageRun, Housed } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, deckOf, edit, inHand, play, putIn, read, toHand, won } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, thingId, viewOf } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const text = (k: KindKey, tier: 0 | 1): string => cageCardText(game, game.content.cards[kindId(k)]!, tier)!;
const push = (key: string): number => (enemyDef(game.content, thingId(key)).mech![CAGE] as { push: number }).push;
const nerve = (key: string): number => enemyDef(game.content, thingId(key)).hp;
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const enemies = (f: FoeFight) => read(f.s, f.game).enc.enemies;
const progress = (f: FoeFight): number => f.game.rules.mechanics.defining.progress!(read(f.s, f.game), cage(f) as never);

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
  // As asked, 2026-12-24, in these words.
  it("says what was asked, on both faces", () => {
    expect(TIERS.map((t) => text("group_photo", t))).toEqual([
      "Everything you shut in this fight steps back into the cage, calm. Used up. Quiet.",
      "Everything you shut in this fight steps back into the cage, calm, and pushes half. Used up. Quiet.",
    ]);
  });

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

  it("is used up, and refused before anything is shut in", () => {
    const f = foeFight(["eyes"], ["group_photo"]);
    expect([ways(f, "group_photo"), refused(f, "group_photo")]).toEqual([[], "nobody has been shut in yet in this fight"]);
    const g = cast(holding(doors(["eyes", "monitor"], [0], ["group_photo"], 0), "group_photo"), "group_photo");
    expect(read(g.s, game).enc.piles.exhausted).toHaveLength(1);
  });

  it("the run counts each of them once, and the fight's progress never falls", () => {
    const f = holding(doors(["eyes", "monitor", "monitor"], [0, 1], ["group_photo"], 0), "group_photo");
    const g = cast(f, "group_photo");
    const { after } = asShown({ ...g, s: edit(g.s, (_es, c) => void (c.bars = 90)) });
    expect([f, g, after].map((x) => [caughtInRun(cage(x)), progress(x)])).toEqual([[2, 2 / 3], [2, 2 / 3], [2, 2 / 3]]);
  });

  it("the cage that can't hold them bursts, and they make their moves like anybody who breaks out", () => {
    const f = cast(holding(doors(["eyes", "monitor"], [0], ["group_photo"], 0), "group_photo"), "group_photo");
    const loose = asShown({ ...f, s: edit(f.s, (_es, c) => void (c.bars = 90)) }).lost;
    const { does, lost, after } = asShown(f);
    expect([does, lost > loose]).toEqual(["burst", true]);
    expect(enemies(after)).toHaveLength(2);
  });

  it("the better face's half is theirs as long as they are in there: over a turn, and not once they have got out", () => {
    const f = cast(holding(doors(["eyes", "monitor"], [0], [["group_photo", 1], "foot_in_the_door"], 90), "group_photo"), "group_photo");
    const half = Math.floor(push("eyes") / 2);
    const [uid] = cage(f).inCage as [number];
    const line = (g: FoeFight) => viewOf(g).things.find((x) => x.uid === uid)!;
    expect(line(f)).toMatchObject({ push: half, marks: [{ id: "halved", tip: "It pushes half as hard as long as it is in the cage." }] });
    const waits = asShown(cast(holding(f, "foot_in_the_door"), "foot_in_the_door")).after;
    expect(line(waits)).toMatchObject({ push: half, inCage: true });
    const out = asShown({ ...f, s: edit(f.s, (_es, c) => void (c.bars = 0)) }).after;
    const again = { ...out, s: edit(out.s, (es, c) => putIn(es, c, uid as never)) };
    expect(line(again).marks.map((m) => m.id)).not.toContain("halved");
    expect(line(again).push).toBeGreaterThan(half);
  });

  it("a push is halved once, whoever says so", () => {
    const f = cast(holding(doors(["eyes", "monitor"], [0], [["group_photo", 1], "hold_still"], 90), "group_photo"), "group_photo");
    const g = { ...f, s: edit(f.s, (_es, c) => void (c.fam!.clean!.halved = [...c.inCage])) };
    const { s, port, ctx } = pointOf(read(g.s, game), cage(g));
    expect(cagePush(s, port, ctx)).toBe(Math.floor(push("eyes") / 2));
  });

  it("a boss it has shut in stays in its cell, and everybody else comes", () => {
    const f = holding(doors([{ key: "scp_939" }, "eyes", "monitor", "monitor"], [], ["group_photo"], 0), "group_photo");
    const both = { ...f, s: edit(f.s, (es, c) => { putIn(es, c, f.things[0] as never); putIn(es, c, f.things[1] as never); c.bars = 200; }) };
    const g = holding(asShown(both).after, "group_photo");
    const after = cast(g, "group_photo");
    expect(cage(after).cells).toMatchObject([{ heads: 1, kinds: [thingId("scp_939")] }]);
    expect(viewOf(after).things.filter((x) => x.inCage).map((x) => x.fright)).toEqual([nerve("eyes")]);
    expect(viewOf(after).pays.shut).toEqual([1]);
    // With nobody shut in but the boss, it would do nothing.
    const alone = holding(asShown({ ...f, s: edit(f.s, (es, c) => { putIn(es, c, f.things[0] as never); c.bars = 200; }) }).after, "group_photo");
    expect(ways(alone, "group_photo")).toEqual([]);
  });

  it("Catch and Release pays 3 Hype for each of them that a burst lets out again", () => {
    const f = cast(holding(doors(["eyes", "monitor", "monitor"], [0, 1], ["group_photo"], 0, { trophies: ["catch_release"] }), "group_photo"), "group_photo");
    expect(cage(asShown(f).after).hype - cage(f).hype).toBe(6);
  });

  it("under A Cell for Two they pair off in the order they were shut in", () => {
    const { run } = newRun(game, { seed: seed(1), difficulty: "hard", tuning: "deal-a-cell-for-two" });
    const dealt = gameForRun(game, run);
    const f = cast(holding(doors(["eyes", "monitor", "monitor"], [0, 1], ["group_photo"], 0, { game: dealt }), "group_photo"), "group_photo");
    expect(viewOf(f).things.filter((x) => x.inCage).map((x) => x.marks.map((m) => m.id))).toEqual([["paired"], ["paired"]]);
    expect(viewOf(f).push).toBe(0);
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
  // As asked, 2026-12-24, in these words.
  it("says what was asked, on both faces", () => {
    expect(TIERS.map((t) => text("house", t))).toEqual([
      "A loose thing moves out. It waits for you in your next fight. Used up. Loud 4.",
      "A loose thing moves out. It waits in the cage in your next fight. Used up. Loud 4.",
    ]);
  });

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

    it("asks nobody but its own who was first, and none but them to stay in", () => {
      const f = at("chairs", [{ enemy: thingId("hands"), caged: true }]), [one, two, guard, along] = f.things as [number, number, number, number];
      expect(now(door(f, [along]))).toBe("open");
      expect([now(door(door(f, [along]), [one])), now(door(door(f, [along]), [guard]))]).toEqual(["kept", "lost"]);
      expect(now(cast(cast(f, "house", one), "duck"))).toBe("open");
      expect(two).toBeGreaterThan(one);
      const burst = asShown(at("tenant", [{ enemy: thingId("hands"), caged: true }])).after;
      expect([cageIn(burst.s, game).inCage, now(burst)]).toEqual([[], "open"]);
    });

    it("stays kept through Group Photo where it asks who was first, and can be had again where it asks for one door", () => {
      const photo = (f: FoeFight): FoeFight => cast({ ...f, s: edit(f.s, (es, c) => { c.bars = 0; toHand(es, deckOf(f.s, "group_photo")[0]!); }) }, "group_photo");
      const held = (room: string): FoeFight => asFight(run(["group_photo", "duck", "duck", "duck", "duck", "duck", "duck"], undefined, pieceCaseId({ key: room })));
      const chairs = held("chairs"), moths = held("moths");
      const [a, b] = [door(chairs, chairs.things.slice(0, 1)), door(moths, moths.things.slice(0, 1))];
      expect([now(a), now(photo(a)), now(b), now(photo(b))]).toEqual(["kept", "kept", "lost", "open"]);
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

  it.each(TIERS)("a searching player counts what one who moves out asks of him in the next fight (tier %i)", (tier) => {
    const worth = (f: FoeFight): number => cageValue(read(f.s, game), cage(f), 1);
    const f = holding(foeFight(["monitor"], [["house", tier]]), "house"), gone = edit(f.s, (es, c) => { es.enc.outcome = "victory"; c.movedOut = [{ enemy: thingId("monitor"), ...(tier > 0 ? { caged: true } : {}) }]; }, game);
    const none = edit(f.s, (es) => void (es.enc.outcome = "victory"), game);
    const asks = tier > 0 ? BAR * push("monitor") : FOE_HP * nerve("monitor") + FOE_STANDS;
    expect(worth({ ...f, s: none }) - worth({ ...f, s: gone })).toBeCloseTo(asks - 3 * prizeWorth(read(f.s, game)), 9);
  });

  it("one that waits in the cage bursts it on the first turn that has no bars for it, and is out at half its nerve", () => {
    const f = asFight(run(HOUSE(0), [{ enemy: thingId("eyes"), caged: true }]));
    const { does, after } = asShown(f);
    expect(does).toBe("burst");
    expect(viewOf(after).things.at(-1)).toMatchObject({ inCage: false, fright: Math.floor(nerve("eyes") / 2) });
    const { does: shut, heads } = asShown({ ...f, s: edit(f.s, (_es, c) => void (c.bars = push("eyes"))) });
    expect([shut, heads]).toEqual(["shut", 1]);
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

  it("the one loose thing moves out while somebody is still to come", () => {
    const f = foeFight(["monitor"], ["house"]);
    const more = { ...f, s: edit(f.s, (_es, c) => void (c.waiting = [thingId("eyes")]), game) };
    expect([ways(more, "house"), refused(more, "house")]).toEqual([f.things, null]);
  });

  it("two copies send two, and they wait together", () => {
    const f = foeFight(["monitor", "eyes", "monitor"], ["house", ["house", 1]]);
    const g = { ...f, s: play(play(f.s, f.hand[0]!, f.things[0] as never, game).state, f.hand[1]!, f.things[1] as never, game).state };
    expect(cage(g).movedOut).toEqual([{ enemy: thingId("monitor") }, { enemy: thingId("eyes"), caged: true }]);
  });

  it("a room one hand long is no fight, so whoever waits is passed on to the next, who moves out there too", () => {
    const room = ONE_HAND.flat().find((c) => oneHandOf(game, c) !== null)!;
    const s = run(HOUSE(0), [{ enemy: thingId("eyes") }], room);
    expect(cageIn(s, game).cameAlong).toBeUndefined();
    expect(game.rules.mechanics.defining.run!.close!(read(s, game), cageIn(s, game) as never, s.run.mech![CAGE]!)).toMatchObject({ housed: [{ enemy: thingId("eyes") }] });
  });

  it("a run of an earlier build, which says nothing of it, goes on", () => {
    const s = run(HOUSE(0));
    expect([cageIn(s, game).cameAlong, waiting(s)]).toEqual([undefined, undefined]);
  });

  it("a boss never moves out: it is no aim, and with nobody else loose the card says so", () => {
    const f = foeFight(["scp_939", "eyes"], ["house"]);
    expect(ways(f, "house")).toEqual([f.things[1]]);
    const alone = foeFight(["scp_939"], ["house"]);
    expect([ways(alone, "house"), refused(alone, "house")]).toEqual([[], "a boss never moves out"]);
  });

  it("is refused at an act's last fight before its boss and in the boss's room, and nowhere else on the plan", () => {
    const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
    for (const act of game.content.acts.map((a) => a.act) as readonly ActNo[])
      for (const n of SEEDS) {
        const base = newRun(game, { seed: seed(n), difficulty: "regular" }).run;
        const map = makeMap(game, { ...base, act }, act);
        for (const stop of map.stops) {
          const why = noHouse(game, { ...base, act, map: { ...map, at: stop.id } });
          const ahead = aheadOf(map, stop.id);
          // The guard post is met on every way (content/map.ts `through`), so before it a fight is always ahead.
          const want = stop.id === map.stops.at(-1)!.id ? (act === game.content.acts.at(-1)!.act ? "last" : "act") : map.stops.some((x) => x.kind === "post" && ahead.has(x.id)) ? null : "boss";
          expect([act, n, stop.kind, why]).toEqual([act, n, stop.kind, want]);
        }
      }
    expect(REFUSED.noHouse).toEqual({ boss: "your next fight is a boss's, and nobody can wait for you there", act: "your next fight is in the next act, and nobody can wait for you there", last: "this is your last fight, so nobody can wait for you in the next" });
  });
});
