// What a card of hers does, as the step is told: a number stands as it was until what changes it is told, the mana falls
// as the card is paid for, and what a card threw lands and goes however fast the next one is played. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/works.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { relicId } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { HAND_MOVES } from "../../../../packages/shell/src/ui/hand/way.ts";
import { game } from "../../content/index.ts";
import { cardOf, faceAt, idOf, keepsakeOf } from "../../mechanics/fall/data.ts";
import { Water } from "../../test/helpers/water.ts";
import { cues, readComes } from "../beats.tsx";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { boxesOf } from "../board/pins.ts";
import { Scene, inInk } from "../board/scene.ts";
import { restOf } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import type { FallView, Model, PgState, Shape } from "../shape.tsx";
import { FIG, ZONE, keptZone, mechOf } from "../shape.tsx";
import { inkKey } from "../play.ts";
import { poured, sourcesAt } from "../pool.tsx";
import { layoutFor } from "../table.tsx";
import { purseOf } from "../told.ts";
import { NO_DRAFT } from "../turn.tsx";
import { COMES, GIVEN, readDoing } from "../works.ts";
import type { Told } from "./told.ts";
import { DESK, modelOf, tell } from "./told.ts";

type Setting = ConstructorParameters<typeof Water>[0];
const MANA = { glow: 3, drift: 3, heat: 3, any: 0 };
/** `card` of the hand played, at a foe where it takes one. */
function played(g: Setting, card: number | ActionKey = 1, at: "hunter" | "kin" | null = null): Told {
  const water = new Water({ hunt: "a1-first-stragglers", kin: ["kin-squid-1", "kin-squid-1"], ...g });
  Object.assign(water.s.mana, MANA);
  return playedOn({ inner: water.state, draft: NO_DRAFT, spending: false }, card, at);
}
function playedOn(before: PgState, card: number | ActionKey, at: "hunter" | "kin" | null): Told {
  const { fall } = mechOf(engine.observe(before))!;
  const key = typeof card === "string" ? card : (`play:${card}${at === null ? "" : `:e${at === "kin" ? fall.kin[0]!.uid : fall.hunter!.uid}`}` as ActionKey);
  const r = engine.step(before, key);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return { key, before, after: r.state };
}

type Stood = { readonly event: GameEvent | null; readonly at: number; readonly board: Board; readonly purse: FallView };
const laidOf = (t: Told) => {
  const r = engine.step(t.before, t.key);
  if (!r.ok) throw new Error(t.key);
  const [before, obs] = [engine.observe(t.before), engine.observe(r.state)];
  // The shell's own time for a card played out of the hand (ui/hand/way.ts `HAND_MOVES`).
  const { cues: laid, total } = layoutReplay<Shape>(engine.present(t.before), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues, obs, before, timing: { level: "lively", reach: () => 0, plays: () => HAND_MOVES.plays } }, "normal");
  return { before, obs, laid, total };
};
/** The page's numbers as each cue of the step starts, the first before any. */
function stood(t: Told): readonly Stood[] {
  const m = modelOf(t.before);
  const { before, obs, laid } = laidOf(t);
  const now = (view: Model["view"], event: GameEvent | null, at: number): Stood => {
    const at_ = { ...m, obs, shown: before, view, shell: { ...m.shell, replayKind: "own" as const } };
    return { event, at, board: boardOf(at_)!, purse: purseOf(at_, mechOf(before)!.fall) };
  };
  return [now(engine.present(t.before), null, 0), ...laid.map((c) => now(c.view, c.cue.t === "event" ? c.cue.event : null, c.at))];
}
const mech = (x: Stood, ev: string): boolean => x.event?.e === "mech" && x.event.ev === ev;

describe("a number", () => {
  it("of the mana falls as the card is let go, before anything it does", () => {
    const [first] = stood(played({ hand: ["nip"] }, 1, "hunter"));
    expect(first!.purse.manaNow).toBe(MANA.glow + MANA.drift + MANA.heat - 1);
    expect(first!.board.hunter!.hp).toBe(modelOf(played({ hand: ["nip"] }, 1, "hunter").before).view!.encounter!.enemies[0]!.hp);
  });

  // Regression (the film of 2026-12-23): the cup had a source's mana while its card still lay over it.
  it("of the mana a source gives rises as the source is there, and a drop of its colour is all that falls for it", () => {
    const all = stood(played({ hand: ["source-glow"], sources: ["source-heat"] }));
    const i = all.findIndex((x) => mech(x, "lay"));
    expect(all[i]!.at).toBeGreaterThan(all[0]!.at + 200);
    for (const x of all.slice(0, i)) expect([x.purse.sources.length, x.purse.manaNow]).toEqual([1, all[0]!.purse.manaNow]);
    expect([all[i]!.purse.sources.length, all[i]!.purse.manaNow]).toEqual([2, all[0]!.purse.manaNow + 1]);
    const places = sourcesAt({ x: 0, y: 0, w: 200, h: 200 }, 2, 28, false);
    expect(poured(all[0]!.purse, all[i]!.purse, false, places).map((b) => b.colour)).toEqual(["glow"]);
    // Her next turn has one of each she has.
    expect(poured({ ...all[i]!.purse, manaNow: 0, mana: { glow: 0, drift: 0, heat: 0, any: 0 } }, all[i]!.purse, true, places).map((b) => b.colour)).toEqual(["heat", "glow"]);
  });

  // Regression (the film of 2026-12-23): the mark that a kin is Dazzled stood 1.1 s before the flash.
  it("and a mark on a foe come with what brings them", () => {
    const all = stood(played({ hand: ["nip"] }, inkKey([{ card: 1, colour: "glow" }])));
    const i = all.findIndex((x) => mech(x, "dazzle") || (x.event?.e === "status" && x.event.delta > 0));
    const marked = (x: Stood): boolean => x.board.kin[0]!.dazzled || Object.entries(x.board.kin[0]!.foe.statuses).some(([k, n]) => k === "dazzled" && n > 0);
    expect(i).toBeGreaterThan(0);
    for (const x of all.slice(0, i)) expect(marked(x)).toBe(false);
    expect(all.at(-1)!.board.kin[0]!.dazzled).toBe(true);
  });

  // Regression (the film of 2026-12-23): Bosun's power rose before the card that feeds him was played.
  it("of a follower that a card pumps rises as the follower does", () => {
    const all = stood(played({ hand: ["nip"], floor: ["grouper"] }, 1, "hunter"));
    const i = all.findIndex((x) => mech(x, "pump"));
    const was = all[0]!.board.fish[0]!.plate.power;
    expect(i).toBeGreaterThan(0);
    for (const x of all.slice(0, i)) expect(x.board.fish[0]!.plate.power).toBe(was);
    expect(all[i]!.board.fish[0]!.plate.power).toBe(was + 1);
  });

  // Regression (the film of 2026-12-23): a Wreckfish that ate its last food at the turn's start said 1/1 for five seconds.
  // Regression (the film of 2026-12-23): it stood at its full 2/2 again while it sank.
  it("of a guard that sinks is what it died with for as long as it is seen", () => {
    const water = new Water({ hunt: "a1-first-stragglers", floor: ["rockfish"] });
    let before: PgState = { inner: water.state, draft: NO_DRAFT, spending: false };
    const pick = (start: string, has = ""): ActionKey => engine.legal(engine.observe(before)).find((l) => (l.key as string).startsWith(start) && (l.key as string).includes(has))!.key as ActionKey;
    const guards = engine.step(before, pick("order:", ":g>"));
    if (!guards.ok) throw new Error(guards.reason);
    before = guards.state;
    const plates = stood(playedOn(before, pick("endTurn"), null)).flatMap((x) => x.board.fish.map((f) => f.plate.toughness));
    const died = plates.indexOf(0);
    expect(died).toBeGreaterThan(0);
    expect(new Set(plates.slice(died))).toEqual(new Set([0]));
  });

  it("of a follower that eats as the turn ends is its new one while the hunt still strikes", () => {
    const water = new Water({ hunt: "a1-first-stragglers", kin: ["kin-squid-1"], floor: ["grouper"], food: 6 });
    const id = water.s.followers[0]!.id;
    const before: PgState = { inner: water.state, draft: { orders: [{ follower: id, kind: "e" }], spend: [] }, spending: false };
    const key = engine.observe(before).turn!.end.key!;
    const all = stood({ key, before, after: before });
    const ate = all.findIndex((x) => mech(x, "eat"));
    const was = all[0]!.board.fish[0]!.plate;
    expect(ate).toBeGreaterThan(0);
    expect(all[ate - 1]!.board.fish[0]!.plate).toEqual(was);
    const hunts = all.find((x) => mech(x, "reaches"))!;
    expect(hunts.board.fish[0]!.plate.power).toBeGreaterThan(was.power);
    expect(hunts.board.food.now).toBeLessThan(all[0]!.board.food.now);
  });
});

describe("her ink", () => {
  const ink = (colour: "glow" | "drift" | "heat", hand = ["nip"]): Told => played({ hand, health: 60 } as Setting, inkKey(hand.map((_, i) => ({ card: i + 1, colour }))));
  type Own = { readonly beat: "own"; readonly move: string; readonly who: string; readonly to?: string; readonly n?: number };

  // Regression (the film of 2026-12-23): what an ink was made of flew to the spent pile out of the hand, where it was no more.
  it("is told the cards that go into it, and none of them leaves the hand by itself", () => {
    const beats = laidOf(ink("heat")).laid.flatMap((c) => c.beats);
    expect(beats.flatMap((b) => (b.beat === "own" && b.move === "ink" ? [b.to] : []))).toEqual(["1:heat"]);
    expect(beats.filter((b) => b.beat === "card" || b.beat === "pose")).toEqual([]);
  });

  // Regression (the film of 2026-12-23): the kin that died of it fell first, one after another, and the hunter's number stood 500 ms before its health fell.
  it("burns all at once, and what dies of it dies together", () => {
    const t = ink("heat");
    const all = stood(t);
    const { laid } = laidOf(t);
    const at = (is: (b: Own) => boolean): readonly number[] => laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && is(b as Own) ? [c.at] : [])));
    const [burnt, died] = [at((b) => b.move === "scald"), at((b) => b.move === "die")];
    // The hunter, and each of its kin, which all die of it.
    expect(burnt.length).toBeGreaterThan(2);
    expect([new Set(burnt).size, died.length, new Set(died).size]).toEqual([1, burnt.length - 1, 1]);
    const was = all[0]!.board.hunter!.hp;
    expect(all.find((x) => x.board.hunter!.hp < was)!.at).toBe(burnt[0]);
  });

  // Regression (the film of 2026-12-23): the ghost stood in its place from the moment the card was given to Maren.
  it("draws together into its ghost, which is not there before", () => {
    const t = ink("drift");
    const ghost = FIG.follower(mechOf(engine.observe(t.after))!.fall.followers.at(-1)!.id);
    const seen: boolean[] = [];
    const { s } = tell(t, 1, (x) => {
      const a = x.actor(ghost);
      seen.push(a !== undefined && !a.out);
    }, undefined, { x: 380, y: 190 })!;
    expect([seen[0], seen.at(-1)]).toEqual([false, true]);
    expect(s.actor(ghost)!.gone).toBe(false);
  });
  // Regression (a stranger's run, 2026-12-24): "Two cards into the ink for two ghosts. One came."
  it("of Drift on a full floor is there to stay, and the one whose place it takes is seen to sink", () => {
    const t = played({ hand: ["source-drift"], floor: ["rockfish", "grouper", "grouper", "grouper", "grouper", "grouper"] }, inkKey([{ card: 1 }], [100]));
    let sinks = 0;
    const { s } = tell(t, 1, (x) => {
      const a = x.actor(FIG.follower(100));
      if (a !== undefined && !a.gone && a.fade > 0.6 && a.dead > 0.4) sinks += 16;
    })!;
    expect(sinks).toBeGreaterThan(150);
    const ghosts = [...s.actors.values()].filter(inInk);
    expect(ghosts.map((a) => [a.gone, a.dead > 0.4])).toEqual([[false, false]]);
  });
});

describe("what a card of hers throws", () => {
  const SHARK: Setting = { hand: ["nip", "jet", "scald-them", "nip"], health: 60 } as Setting;

  it("is gone from the water once it has landed, at its own pace and hurried", () => {
    for (const [card, at] of [[1, "hunter"], [2, "hunter"], [3, null]] as const) for (const speed of [1, 4]) {
      let most = 0;
      const { s } = tell(played(SHARK, card, at), speed, (x) => (most = Math.max(most, x.works.all.length)))!;
      expect(most, `card ${card} at ${speed}`).toBeGreaterThan(0);
      for (let i = 0; i < 90; i++) s.step(0.016);
      expect(s.works.all, `card ${card} at ${speed}`).toEqual([]);
    }
  });

  // Regression (the lead's film of 2026-12-23): Nip bit the empty water under the plate of a Snake Mackerel that had dived.
  it("goes to where a body is drawn, however far that is from its place", () => {
    const t = played(SHARK, 1, "hunter");
    const m = modelOf(t.before);
    const s = new Scene(boardOf(m)!, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
    s.settle();
    const hunter = FIG.foe(mechOf(engine.observe(t.before))!.fall.hunter!.uid);
    s.slice = () => ({ x: 1440, y: 660, foot: 684 });
    for (const [how, y] of [["bites", 660], ["jet", 660], ["boils", 684]] as const) {
      s.play({ beat: "own", move: "works", who: FIG.hero, to: `${how}>${hunter}`, ms: 0 }, 0);
      for (let i = 0; i < 25; i++) s.step(0.016);
      s.play({ beat: "own", move: "meets", who: hunter, to: `${how}>`, n: 2, ms: 200 }, 0.2);
      const [hit, number] = [s.blows.contacts.at(-1)!, s.drops.at(-1)!];
      expect(Math.hypot(hit.x - 1440, hit.y - y), how).toBeLessThan(20);
      expect(Math.hypot(number.x - 1440, number.y - y), how).toBeLessThan(60);
      for (let i = 0; i < 140; i++) s.step(0.016);
    }
  });

  // Regression (the lead's film of 2026-12-23): the ring that marks what a held card may be let go on lay round the empty water 110 px over it.
  it("is let go on what is seen of one that has dived", () => {
    const m = modelOf(played(SHARK, 1, "hunter").before);
    const b = boardOf(m)!;
    const u = measureOf(layoutFor(m, DESK)!.stage, false);
    const lit = (rests: boolean) => {
      const under = { ...b, hunter: { ...b.hunter!, art: "snake_mackerel", rests } };
      const { y, h } = boxesOf(under, u, restOf(under, u, new Map())).get(b.hunter!.fig)!;
      return { top: y / u.k, foot: (y + h) / u.k };
    };
    expect(lit(true).foot).toBeCloseTo(u.H);
    expect(lit(true).top).toBeGreaterThan(lit(false).foot);
  });

  const FISH: Setting = { hand: ["punch", "grab", "cannonball", "nip"], floor: ["grouper", "krill"], health: 60 } as Setting;
  const id = (t: Told): number => mechOf(engine.observe(t.before))!.fall.followers[0]!.id;
  const fish = (card: number): Told => {
    const before = played(FISH, 4, "hunter").before;
    return playedOn(before, `play:${card}>f${mechOf(engine.observe(before))!.fall.followers[0]!.id}` as ActionKey, null);
  };

  it("sends one of hers on its way by the fist in its back, holds whom one strikes, and hurls one", () => {
    const [punch, grab, ball] = [fish(1), played(FISH, 2, "kin"), fish(3)];
    const beats = (t: Told): readonly (readonly [string, number])[] => laidOf(t).laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" ? [[`${b.move}${b.move === "works" ? ` ${b.to!.split(">")[0]}` : ""}`, c.at] as const] : [])));
    const when = (t: Told, move: string): number => beats(t).find(([m]) => m === move)![1];
    expect(when(punch, "works knocks")).toBe(0);
    expect(when(punch, "meets")).toBeLessThan(when(punch, "lunge"));
    // It sets out while her arm is on its way, and is there when that has hold.
    expect(when(grab, "works holds")).toBe(0);
    expect([when(grab, "lunge") < COMES.holds, when(grab, "land") > COMES.holds]).toEqual([true, true]);
    expect([when(ball, "works hurls"), when(ball, "meets")]).toEqual([0, COMES.hurls]);
    expect(beats(ball).filter(([m]) => m === "join").length).toBe(2);
  });

  it("leaves neither her arm nor the one it hurled in the water, at its own pace and hurried", () => {
    for (const t of [fish(1), played(FISH, 2, "hunter"), played(FISH, 2, "kin"), fish(3)]) for (const speed of [1, 4]) {
      let most = 0;
      const { s } = tell(t, speed, (x) => (most = Math.max(most, x.works.all.length)))!;
      expect(most, `${t.key} at ${speed}`).toBeGreaterThan(0);
      for (let i = 0; i < 160; i++) s.step(0.016);
      expect(s.works.all, `${t.key} at ${speed}`).toEqual([]);
      const gone = s.actor(FIG.follower(id(t)));
      expect(gone === undefined || gone.gone, `${t.key} at ${speed}`).toBe(t.key.startsWith("play:3"));
    }
  });

  it("goes on beside the next card, which waits for nothing", () => {
    const t = played(SHARK, 1, "hunter");
    const m = modelOf(t.before);
    const s = new Scene(boardOf(m)!, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
    s.settle();
    const hunter = FIG.foe(mechOf(engine.observe(t.before))!.fall.hunter!.uid);
    const meets = { beat: "own", move: "meets", who: hunter, to: "bites>", n: 2, ms: 200 } as const;
    s.play({ beat: "own", move: "works", who: FIG.hero, to: `bites>${hunter}`, ms: 0 }, 0);
    for (let i = 0; i < 6; i++) s.step(0.016);
    // The next card is played 100 ms after it: all that is left of the first is told at once.
    s.play(meets, 0);
    s.settle();
    s.play({ beat: "own", move: "works", who: FIG.hero, to: `bites>${hunter}`, ms: 0 }, 0);
    expect(s.works.all.map((w) => w.landed)).toEqual([null, null]);
    for (let i = 0; i < 22; i++) s.step(0.016);
    expect(s.works.all[0]!.landed).not.toBeNull();
    expect(s.works.all[1]!.landed).toBeNull();
    s.play(meets, 0.2);
    for (let i = 0; i < 140; i++) s.step(0.016);
    expect(s.works.all).toEqual([]);
  });
});

describe("what is Vented", () => {
  const vents = (hand: string, food = 6) => played({ hand: [hand], food }, 1);
  const landed = (t: Told): readonly number[] => laidOf(t).laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && b.move === "meets" ? [c.at] : [])));

  // Regression (the film of 2026-12-23): Boil Up took 1.8 seconds and Scald Them 2.6, each Vent waiting for the one before to be over.
  it("is at the hunter soon after the card is let go, and the next sets out as that lands", () => {
    const [first, second] = landed(vents("boil-up"));
    expect(first).toBeLessThanOrEqual(COMES.vents + 140);
    expect(second! - first!).toBeLessThanOrEqual(300);
    const scald = stood(played({ hand: ["scald-them"], food: 6, kin: ["kin-squid-1", "kin-squid-1", "kin-squid-1"] }, 1)).filter((x) => mech(x, "vent")).map((x) => x.at);
    expect(scald.length).toBeGreaterThan(2);
    expect((scald.at(-1)! - scald[0]!) / (scald.length - 1)).toBeLessThanOrEqual(300);
  });

  it("hurts the kin in the same moment as the hunter", () => {
    const all = landed(vents("hot-plume"));
    expect(all.length).toBeGreaterThan(1);
    expect(new Set(all).size).toBe(1);
  });

  it("takes as much food out of the fall as it burns, and leaves nothing in the water", () => {
    for (const card of ["boil-up", "spout", "hot-plume"]) for (const speed of [1, 4]) {
      let most = 0;
      const { s } = tell(vents(card), speed, (x) => (most = Math.max(most, x.works.all.length)))!;
      expect(most, `${card} at ${speed}`).toBeGreaterThan(0);
      for (let i = 0; i < 160; i++) s.step(0.016);
      expect(s.works.all, `${card} at ${speed}`).toEqual([]);
      expect(s.pearls.filter((p) => !p.gone).length, `${card} at ${speed}`).toBe(s.board.food.now);
    }
  });
});

describe("food", () => {
  const beats = (t: Told): readonly (readonly [string, number])[] => laidOf(t).laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" ? [[b.move, c.at] as const] : [])));
  /** Two young ones at the fall, one of which has enough with what it eats now, and her turn ended. */
  const fed = (): Told => {
    const water = new Water({ hunt: "a1-first-stragglers", floor: ["wreckfish", "wreckfish", "krill"], food: 3 });
    const [a, b, c] = water.s.followers;
    Object.assign(a!, { young: 1, power: 1, toughness: 1 });
    Object.assign(b!, { young: 3, power: 1, toughness: 1 });
    const before: PgState = { inner: water.state, draft: { orders: [a!, b!, c!].map((f) => ({ follower: f.id, kind: "e" as const })), spend: [] }, spending: false };
    const key = engine.legal(engine.observe(before)).find((l) => (l.key as string).startsWith("endTurn"))!.key as ActionKey;
    const r = engine.step(before, key);
    if (!r.ok) throw new Error(r.reason);
    return { key, before, after: r.state };
  };

  // Regression (the film of 2026-12-23): a young Wreckfish was as large as a grown one, and its growing up was not told at all.
  it("makes a young one grow up once it has eaten, and it is small until then", () => {
    const t = fed();
    const at = (move: string): number => beats(t).find(([m]) => m === move)![1];
    expect(at("grown")).toBeGreaterThan(at("eat"));
    const id = FIG.follower(mechOf(engine.observe(t.before))!.fall.followers[0]!.id);
    const sizes: number[] = [];
    const { s } = tell(t, 1, (x) => sizes.push(x.actor(id)?.s ?? 0))!;
    for (let i = 0; i < 200; i++) s.step(0.016);
    expect(sizes[0]! / s.actor(id)!.s).toBeLessThan(0.8);
    expect(s.actor(id)!.play).toBeNull();
  });

  // The lead, 2026-12-23: after a death the count stood half a second before any of its food was seen.
  it("of what dies is counted as it falls out of the body, and never before", () => {
    const t = played({ hand: ["nip"], food: 4 }, 1, "kin");
    const counts = new Set<number>();
    tell(t, 1, (s) => {
      const said = s.board.food.now - s.owed;
      counts.add(said);
      expect(said).toBeLessThanOrEqual(s.pearls.filter((p) => !p.gone).length);
    });
    expect(Math.min(...counts)).toBe(4);
    expect(boardOf(modelOf(t.after))!.food.now).toBeGreaterThan(5);
  });

  it("is on the heap as its number is told, however fast that goes, and what gulps it takes it from there", () => {
    for (const card of ["settle", "stir-the-silt", "gobble"]) for (const speed of [1, 4]) {
      const before = played({ hand: ["settle", "stir-the-silt", "gobble"], floor: ["grouper"], food: 5 }, 1).before;
      const uid = ["settle", "stir-the-silt", "gobble"].indexOf(card) + 1;
      const { fall } = mechOf(engine.observe(before))!;
      const t = playedOn(before, `play:${uid}${card === "gobble" ? `>f${fall.followers[0]!.id}` : ""}` as ActionKey, null);
      const { s } = tell(t, speed)!;
      for (let i = 0; i < 160; i++) s.step(0.016);
      const left = s.pearls.filter((p) => !p.gone);
      expect(left.length, `${card} at ${speed}`).toBe(mechOf(engine.observe(t.after))!.fall.fall);
      for (const p of left) expect([p.falls, Math.abs(p.y - s.m.food.y) < 80], `${card} at ${speed}`).toEqual([null, true]);
    }
  });
});

describe("who joins", () => {
  const letGo = { x: 900, y: 300, uid: 1 };
  const seen = (t: Told, id: number) => {
    const at: { readonly x: number; readonly y: number }[] = [];
    const flies: string[] = [];
    const { s } = tell(t, 1, (x) => { const a = x.actor(FIG.follower(id)); if (a !== undefined && !a.out) at.push({ x: a.x, y: a.y }); }, (b) => { if (b.beat === "card") flies.push(`${b.uid}>${b.to}`); }, letGo)!;
    for (let i = 0; i < 200; i++) s.step(0.016);
    return { s, at, flies };
  };
  const newest = (t: Told) => mechOf(engine.observe(t.after))!.fall.followers.filter((f) => !mechOf(engine.observe(t.before))!.fall.followers.some((x) => x.id === f.id));

  // Regression (the film of 2026-12-23): the card flew on to Maren and the spent pile, and the fry came one by one from beside her.
  it("by a card comes out of it where it was let go, and the card goes nowhere more", () => {
    for (const card of ["spawning-run", "grouper"]) {
      const t = played({ hand: [card] });
      const joined = newest(t);
      expect(joined.length, card).toBeGreaterThan(0);
      for (const f of joined) {
        const { s, at, flies } = seen(t, f.id);
        expect(Math.hypot(at[0]!.x - letGo.x, at[0]!.y - letGo.y), card).toBeLessThan(90);
        expect(flies, card).toEqual(["1>floor"]);
        expect([s.actor(FIG.follower(f.id))!.away, s.behind(s.actor(FIG.follower(f.id))!)], card).toEqual([false, 0]);
      }
    }
  });

  it("again out of the spent pile rises from the bed, once it is told", () => {
    const water = new Water({ hunt: "a1-first-stragglers", hand: ["the-bones-rise"], spent: ["grouper"] });
    Object.assign(water.s.mana, MANA);
    const before: PgState = { inner: water.state, draft: NO_DRAFT, spending: false };
    const key = engine.legal(engine.observe(before)).find((l) => (l.key as string).startsWith("play:1>"))!.key as ActionKey;
    const t = playedOn(before, key, null);
    const { s, at } = seen(t, newest(t)[0]!.id);
    expect(at[0]!.y).toBeGreaterThan(s.m.food.y - 60);
  });
});

describe("the food her Kettle will burn", () => {
  // The lead, 2026-12-23: nothing on the page said which food that was.
  it("is what fell this turn, simmers from then on, and is what goes up as the turn ends; what lay there stays cold", () => {
    const t = played({ hand: ["settle", "boil-up"], food: 4, keepsakes: ["kettle"] });
    const fell = mechOf(engine.observe(t.after))!.fall.simmers;
    expect(fell).toBeGreaterThan(0);
    const hot = (s: Scene): number => s.pearls.filter((p) => p.hot && !p.gone).length;
    const { s } = tell(t, 1)!;
    expect([hot(s), s.pearls.filter((p) => !p.gone).length]).toEqual([fell, 4 + fell]);
    // A card of hers burns what lay there first.
    const next = playedOn(t.after, 2, null);
    expect(hot(tell(next, 1)!.s)).toBe(mechOf(engine.observe(next.after))!.fall.simmers);
    const ends = playedOn(t.after, engine.legal(engine.observe(t.after)).find((l) => (l.key as string).startsWith("endTurn"))!.key as ActionKey, null);
    expect(hot(tell(ends, 1)!.s)).toBe(0);
  });
});

describe("what a keepsake does", () => {
  const laid = () => played({ hand: ["source-glow"], keepsakes: ["cracked-stone"] });
  const beatsOf = (t: Told) => laidOf(t).laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b })));
  /** What reaches whom out of `relic`, and when it is there. */
  const reaches = (t: Told, relic: string) => beatsOf(t).flatMap(({ at, b }) => (b.beat === "own" && b.move === "works" && readDoing(b.to).kept === relic ? readDoing(b.to).to.map((to) => ({ to, at: at + (b.n ?? COMES.gives) })) : []));
  const first = (s: PgState, key: string): ActionKey => engine.legal(engine.observe(s)).find((l) => (l.key as string).startsWith(key))!.key as ActionKey;
  const ends = (t: Told): Told => playedOn(t.after, first(t.after, "endTurn"), null);
  /** The last of `n` Krill cast in one turn. */
  const krill = (n: number, relic: string): Told => Array.from({ length: n - 1 }, (_, i) => i + 2).reduce((t, card) => playedOn(t.after, card, null), played({ hand: Array(n).fill("krill"), deck: ["nip"], keepsakes: [relic] }));

  const GROWN: Readonly<Record<string, () => Told>> = {
    barnacles: () => played({ hand: ["krill"], keepsakes: ["barnacles"] }),
    crab_claw: () => played({ hand: ["nip"], floor: ["grouper"], keepsakes: ["crab-claw"] }, 1, "kin"),
    iron_filings: () => ends(played({ deck: Array(8).fill("nip"), floor: ["grouper^2"], keepsakes: ["iron-filings"] }, "order:100:g>h" as ActionKey)),
    mermaids_purse: () => krill(2, "mermaids-purse"),
  };
  it.each(Object.keys(GROWN))("%s reaches the one it grows, whose numbers change as it is there", (relic) => {
    const t = GROWN[relic]!();
    const [one, ...more] = reaches(t, relic);
    expect(more).toEqual([]);
    const over = { at: laidOf(t).total, board: boardOf(modelOf(t.after))! };
    const said = [...stood(t), over].flatMap((x) => x.board.fish.filter((f) => f.fig === one!.to).map((f) => ({ at: x.at, n: f.plate.power, then: f.then })));
    const last = said.at(-1)!.n;
    const grown = said.find((x) => x.n === last)!;
    expect(said[0]!.n).toBeLessThan(last);
    expect(Math.abs(grown.at - one!.at)).toBeLessThanOrEqual(100);
    // Regression (the film of 2026-12-23): one that grew as her turn began said what the last turn was to make of it: "5/6 → 4/5".
    expect(said.filter((x) => x.n === last && x.then !== null)).toEqual([]);
  });

  // Regression (the lead, 2026-12-23): Sword Tip's part in a strike was taken off the striker's own body, and a Herring Ball of
  // 8/11 said "-8/0" from its blow until the turn was over.
  const FISH = Object.keys(game.content.cards).filter((id) => cardOf(game, id)?.kind === "follower").map((id) => id.replaceAll("_", "-"));
  /** One that is hit with Maren is less until the turn is over (her own arm). */
  const HIT_WITH_HER = FISH.filter((key) => faceAt(cardOf(game, idOf(key))!, 0).rule.some((l) => /^reached: hurt\(me/.test(l)));
  /** The Loneliest Whale is less for a moment as it joins: a second one takes a place beside it (9/9 to 7/7) before a keepsake grows both (8/8). */
  const BY_ROOM = FISH.filter((key) => faceAt(cardOf(game, idOf(key))!, 0).rule.some((l) => /^static size: .*\broom\b/.test(l)));
  const STANDING = Object.keys(game.content.relics).filter((id) => /\bstatic /.test(String(keepsakeOf(game, relicId(id))?.rule))).map((id) => id.replaceAll("_", "-"));
  it("that stands never says less of a follower than it was and will be, as it joins and as it strikes", () => {
    expect(STANDING).toContain("bill-chip");
    const less: string[] = [];
    let struck = 0;
    for (const key of FISH) {
      const g: Setting = { kin: [], deck: Array(8).fill("nip"), keepsakes: STANDING };
      const cast = new Water({ hunt: "a1-first-stragglers", ...g, hand: [key], floor: ["krill"] });
      Object.assign(cast.s.mana, MANA);
      const before: PgState = { inner: cast.state, draft: NO_DRAFT, spending: false };
      const joins = BY_ROOM.includes(key) ? [] : [playedOn(before, first(before, "play:1"), null)];
      for (const t of [ends(played({ ...g, floor: [key, "krill"] }, "order:100:s" as ActionKey)), ...joins]) {
        const over = boardOf(modelOf(t.after))!;
        const all = stood(t);
        if (all.some((x) => mech(x, "strike"))) struck++;
        for (const x of all) for (const f of x.board.fish) {
          // The Loneliest Whale is smaller by each place that fills, a Twin Pearl's copy of it among them, before White Glove grows it.
          if (key === "loneliest-whale" && t.key.startsWith("play")) continue;
          const ofIt = [all[0]!.board, over].flatMap((b) => b.fish.filter((o) => o.fig === f.fig).map((o) => o.plate));
          for (const n of HIT_WITH_HER.includes(key) ? (["power"] as const) : (["power", "toughness"] as const)) if (f.plate[n] < Math.min(...ofIt.map((o) => o[n]))) less.push(`${key}, ${t.key}: ${f.fig} says ${f.plate.power}/${f.plate.toughness} at ${x.at}, ${ofIt.map((o) => `${o.power}/${o.toughness}`).join(" and ")} before and after`);
        }
      }
    }
    expect(struck).toBeGreaterThan(FISH.length / 2);
    expect(less).toEqual([]);
  });

  it("in her hand comes out of the keepsake: the card it draws, and the card it takes back", () => {
    const cards = (t: Told) => beatsOf(t).flatMap(({ b }) => (b.beat === "card" && b.to === ZONE.hand ? [b.from] : []));
    const ink = inkKey([{ card: 1, colour: "glow" }]);
    expect(cards(played({ hand: ["nip"], spent: ["jet"], keepsakes: ["cuttlebone"] }, ink))).toEqual([keptZone("cuttlebone")]);
    expect(cards(krill(3, "cork"))).toEqual([keptZone("cork")]);
  });

  it("with mana lets it fall from where it hangs", () => {
    const t = played({ hand: ["source-glow"], keepsakes: ["driftwood"] }, inkKey([{ card: 1 }]));
    const springs = beatsOf(t).filter(({ b }) => b.beat === "own" && b.move === "springs");
    expect(springs.map(({ b }) => (b.beat === "own" ? b.to : ""))).toEqual(["driftwood"]);
    expect(springs[0]!.at).toBeLessThanOrEqual(stood(t).find((x) => mech(x, "mana"))!.at);
  });

  // Regression (the film of 2026-12-23, "a wrong card hangs over Maren"): the card of one that joins with nobody playing it
  // flew after its follower for as long as that swam, a second and more.
  it("to one it calls up is seen on the card in her hand, which that comes out of, and no card flies beside it", () => {
    const t = played({ hand: ["source-glow", "krill"], keepsakes: ["squid-pen"] }, inkKey([{ card: 1 }]));
    const joins = beatsOf(t).flatMap(({ at, b }) => (b.beat === "own" && b.move === "join" ? [{ at, from: readComes(b.to).from as string }] : []));
    expect(joins.map((x) => x.from)).toEqual([GIVEN.card(2)]);
    const [light] = reaches(t, "squid_pen");
    expect(light!.to).toBe(GIVEN.card(2));
    expect(light!.at).toBeLessThanOrEqual(joins[0]!.at);
    expect(beatsOf(t).filter(({ b }) => b.beat === "card" && b.to === ZONE.floor)).toEqual([]);
  });

  // Regression (the film of 2026-12-23): it threw at one foe after another, out of Maren, for a second in all.
  it("to each foe is there on all of them at once, out of where it hangs, soon after what set it off", () => {
    const t = laid();
    const beats = laidOf(t).laid.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" ? [{ at: c.at, b }] : [])));
    const lands = beats.filter((x) => x.b.move === "meets");
    expect(lands.length).toBe(1 + mechOf(engine.observe(t.before))!.fall.kin.length);
    expect(new Set(lands.map((x) => x.at)).size).toBe(1);
    expect(lands[0]!.at - beats.find((x) => x.b.move === "laid")!.at).toBeLessThanOrEqual(COMES.sends);
    expect(beats.filter((x) => x.b.move === "kept").map((x) => x.b.to)).toEqual(["cracked_stone"]);
  });

  it("leaves nothing in the water, at its own pace and hurried, whether the page shows it or not", () => {
    for (const t of [laid(), played({ hand: ["numb"] }, 1, "hunter"), played({ hand: ["jelly-bloom"], floor: ["krill", "grouper"] }), ...Object.values(GROWN).map((x) => x())]) for (const speed of [1, 4]) {
      let most = 0;
      const { s } = tell(t, speed, (x) => (most = Math.max(most, x.works.all.length)))!;
      if (speed === 1) expect(most, t.key).toBeGreaterThan(0);
      for (let i = 0; i < 160; i++) s.step(0.016);
      expect(s.works.all, `${t.key} at ${speed}`).toEqual([]);
    }
  });
});
