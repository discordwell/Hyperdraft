// The cards round's part 2c on the page (2026-12-22): a card that hits one thing more than once is seen to land each hit
// in its own beat, with what the hit sets off in it; a card's preview is the whole of what it does, equal to the fight;
// and a card that turns a hidden move into Fright tells nothing of that move before it is played.

import { describe, expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { foldEvents, legalActions, observe, playerEvents, playerView, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import type { Beat, Log } from "../../../../packages/shell/src/game.ts";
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
import { breakPreview, picksOn } from "../cage.tsx";
import type { BeastEvent, BeastObs, CageTurn, PlayPreview, Shape } from "../shape.tsx";
import { HERO, thingFigure } from "../shape.tsx";
import { cardNumbers, chipNumber, pickOf } from "../table.tsx";
import { stacksOn, turnOf } from "../turn.tsx";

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
const cageState = (s: GameState): CageState => (s.screen as unknown as { enc: { mech: Record<string, CageState> } }).enc.mech[CAGE]!;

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

/** The Fright pops on a thing, each with its number and when it lands. */
const popsOn = (laid: ReturnType<typeof cast>["laid"], uid: number) =>
  laid.flatMap((c) => c.beats.filter((b): b is Extract<Beat, { readonly beat: "hit" }> => b.beat === "hit" && b.who === thingFigure(uid)).map((b) => ({ n: b.amount, at: c.at })));

/** Each thing's numbers after a play; its next move's sign is engine.test.tsx's to hold. */
const numbersOf = (things: PlayPreview["things"]) => Object.fromEntries(Object.entries(things).map(([k, { move: _move, titles: _titles, ...x }]) => [k, x]));

describe("three hits are seen as three", () => {
  it("each lands in its own beat with its Jittery in it, then the card's Loud, inside a second and a half", () => {
    const s = room("boss", [["over_shoulder", 1], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st, c) => void ((c.fam ??= {}).marks = { ...((c.fam.marks ?? { jittery: {} }) as object), jittery: { [String(foes(st)[0]!.uid)]: 2 } } as never));
    const him = foes(s)[0]!.uid as number;
    const { laid } = cast(s, "over_shoulder", him);
    const pops = popsOn(laid, him);
    expect(pops.map((p) => p.n)).toEqual([4 + 2, 4 + 2, 4 + 2, 1]);
    expect(new Set(pops.map((p) => p.at)).size).toBe(4);
    const attack = laid.flatMap((c) => c.beats).find((b) => b.beat === "attack");
    expect(attack).toMatchObject({ who: HERO, at: [thingFigure(him)], hits: 3 });
    expect(pops.at(-1)!.at - pops[0]!.at).toBeLessThan(1500);
  });

  it("a card that hits once lands one number, whatever the hit sets off", () => {
    const s = room("boss", [["got_you", 0], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st, c) => void ((c.fam ??= {}).marks = { jittery: { [String(foes(st)[0]!.uid)]: 2 } } as never));
    const him = foes(s)[0]!.uid as number;
    expect(popsOn(cast(s, "got_you", him).laid, him).map((p) => p.n)).toEqual([4 + 2, 1]);
  });

  it("a narrow face says how many: 4×2, or 4×3 made better", () => {
    const said = (k: KindKey, tier: number) => cardNumbers(null, { card: kindId(k), tier } as never).map((x) => [x.glyph, chipNumber(x), x.per ?? null]);
    expect([said("over_shoulder", 0), said("over_shoulder", 1), said("peekaboo", 1)]).toEqual([[["scare", "4×2", null]], [["scare", "4×3", null]], [["scare", "10", null], ["jittery", "4", null]]]);
    expect(said("got_you", 0)).toEqual([["scare", "5", null], ["scare", "4×", "aimed"]]);
    expect(said("shout_out", 0)).toEqual([["scare", "6", null], ["hype", "1", null], ["hype", "2×", "mark"]]);
    expect(said("prize", 1)).toEqual([["gift", "", null], ["scare", "", "hit"]]);
  });

  // The nine cards rebuilt (2026-12-22): each sign on the face stands for a clause of it, the better one's own among them.
  it.each([
    ["take_cover", [["block", "7", null]], [["block", "11", null]]],
    ["wait_for_it", [["hype", "2×", "deck"], ["block", "3×", "deck"], ["box", "", null]], [["hype", "3×", "deck"], ["block", "4×", "deck"], ["box", "", null]]],
    ["lean_on_it", [["block", "1×", "played"], ["bars", "1×", "played"]], [["block", "1×", "played"], ["bars", "1×", "played"], ["played", "2×", "quiet"]]],
    ["cage_match", [["bars", "6", null], ["push", "", null]], [["bars", "9", null], ["push", "", null]]],
    ["check_locks", [["draw", "1×", "cell"], ["bars", "3×", "draw"]], [["draw", "1×", "cell"], ["bars", "5×", "draw"]]],
    ["tally_marks", [["bars", "6", null], ["bars", "1/5", "cell"]], [["bars", "6", null], ["bars", "1/5", "cell"], ["bars", "", "cell"]]],
    ["there_there", [["calm", "", null]], [["calm", "", null], ["push", "½×", null]]],
    ["not_you", [["bars", "4", null], ["bars", "1×", "push"]], [["bars", "4", null], ["bars", "1×", "push"]]],
    ["behind", [["block", "4", null], ["block", "1/2", "bars"]], [["block", "4", null], ["block", "1×", "bars"]]],
  ] as const)("%s wears what it does at both faces", (k, base, better) => {
    const said = (tier: number) => cardNumbers(null, { card: kindId(k), tier } as never).map((x) => [x.glyph, chipNumber(x), x.per ?? null]);
    expect([said(0), said(1)]).toEqual([base, better]);
  });
});

describe("the deck's list", () => {
  // Regression (2026-12-24): Tug of War and Switcheroo stood there with no sign but the struck speaker.
  it("has a sign for what every card does, but Scream in the Dark, which is its noise", () => {
    const bare = Object.values(game.content.cards).filter((c) => [0, 1].some((tier) => cardNumbers(null, { card: c.id, tier } as never).length === 0)).map((c) => c.id);
    expect(bare).toEqual([kindId("lights_out")]);
  });
});

const CARDS: readonly KindKey[] = ["over_shoulder", "peekaboo", "got_you", "shout_out", "creepy_mask", "never_seen", "prize", "house", "last_one", "lose_count", "selfie", "short_circuit", "boo", "peer_pressure", "louder"];

describe("what the page shows before a play is what the play does", () => {
  it.each(CARDS.flatMap((k) => ([0, 1] as const).map((t) => [(KINDS[k] as Kind).name + (t > 0 ? "+" : ""), k, t] as const)))("%s, on each thing, after two cards aimed at it, with marks on the room", (_name, k, tier) => {
    // Peer Pressure asks for somebody else in the room.
    const base = room(k === "peer_pressure" ? "pair" : "boss", [["over_shoulder", 0], ["surprise", 0], [k, tier], ["thumbnail", 0], ["megaphone", 0]], (st, c) => {
      c.hype = 3;
      foes(st).forEach((e, i) => {
        (e.statuses as unknown as Record<string, number>)[STARSTRUCK] = i;
        e.hp = Math.max(1, e.hp - Math.ceil(e.maxHp / 2));
      });
    });
    const him = foes(base)[0]!.uid as number;
    let s = base;
    if (k !== "over_shoulder") s = cast(s, "over_shoulder", him).after;
    for (const target of (KINDS[k] as Kind).aimed ? turn(s).cage.things.filter((x) => !x.inCage).map((x) => x.uid) : [null]) {
      const { after, key } = cast(s, k, target);
      const pv = turn(s).previews[key]!;
      const now = turn(after).cage;
      expect(numbersOf(pv.things)).toEqual(Object.fromEntries(now.things.map((t) => [String(t.uid), { fright: t.fright, panic: t.panic, push: t.push, inCage: t.inCage, marks: stacksOn(t) }])));
      expect([pv.push, pv.bars, pv.hype, pv.block]).toEqual([now.push, now.bars, cageState(after).hype, after.screen.screen === "encounter" ? after.screen.enc.player.block : null]);
    }
  });

  it("a hidden move thrown back shows the least it does and says why, and nothing on the page tells the rest", () => {
    for (const k of ["prize", "house"] as const) {
      const s = room("coat_rack", [[k, 1], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st) => foes(st).forEach(ownMoves));
      const rack = turn(s).cage.things.find((x) => x.marks.some((m) => m.id === "hiding"))!;
      const { after, key } = cast(s, k, k === "prize" ? rack.uid : null);
      const pv = turn(s).previews[key]!;
      const loud = (KINDS[k] as Kind).upgraded.loud;
      expect(pv.things[String(rack.uid)]).toEqual({ fright: rack.fright + loud, panic: 0, push: rack.push, inCage: false, marks: {}, atLeast: true });
      expect(breakPreview(rack, pv.things[String(rack.uid)]!)!.title).toBe(`${rack.fright + loud} Fright or more`);
      expect(turn(after).cage.things.find((x) => x.uid === rack.uid)!.fright).toBeGreaterThan(rack.fright + loud);
      // A move that hits for another number makes the same preview.
      const other = room("coat_rack", [[k, 1], ["duck", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st) => {
        foes(st).forEach(ownMoves);
        const e = foes(st).find((x) => x.uid === rack.uid)!;
        (e.statuses as unknown as Record<string, number>)[STARSTRUCK] = 1;
      });
      expect(turn(other).previews[key]!.things[String(rack.uid)]).toEqual(pv.things[String(rack.uid)]);
    }
  });

  it("Last One In made better marks the two it takes, and plain the one", () => {
    const s = room("room_173", [["last_one", 1], ["last_one", 0], ["duck", 0], ["duck", 0], ["duck", 0]], (st) => foes(st).forEach((e) => void (e.hp = Math.floor(e.maxHp / 2))));
    const t = turn(s);
    const o = observe(game, s);
    const marked = (tier: number): readonly number[] => picksOn(t.cage, pickOf(o, { card: kindId("last_one"), tier } as never));
    const better = legalActions(game, s).find((x) => x.action.t === "play" && s.run.deck[x.action.card]!.tier === 1 && s.run.deck[x.action.card]!.card === kindId("last_one"))!;
    const ran = step(game, s, better.action);
    // A D-Class flies in behind whatever runs in, by its own rule (mechanics/cage/foes/moth.ts), and no mark is the card's on it.
    expect(marked(1)).toEqual(ran.ok ? cageState(ran.state).inCage.slice(0, 2) : null);
    expect([marked(1).length, marked(0)]).toEqual([2, marked(1).slice(0, 1)]);
  });
});

