// What a page shows of a card is what she has or gets (LN446): one level and one number in the hand, on the blocks, on an offer, on
// the forge's tile and on the raised face; the card that lands in the pack; the ore a raise takes. Regression (2026-12-23):
// in Act 3 a look at the Drystone Wall for sale said 10, and the one bought was of roots-metal and said 48.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardFaceView, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { cloneState, observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, CardFace, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { EVENTS, betOf, givesOf } from "../../content/events.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { RISE } from "../../content/statuses.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { swingPayload } from "../../mechanics/course/digsite.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { laidWords, rowFace } from "../course.tsx";
import { engine } from "../engine.tsx";
import type { Sign } from "../event.ts";
import { nextListed } from "../fight.tsx";
import { heldPlaces } from "../held-places.tsx";
import { heldBy, namedIn } from "../named.tsx";
import { nextFace } from "../peek.tsx";
import { tierPinned } from "../pins.ts";
import type { DelveObs, DelveState, Model } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { inMetal, stallOf } from "../stall.tsx";
import { faceOf, fireMarks } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { choiceLine, forgeOffers, forgeRaises } from "../views.tsx";
import { controlAt } from "./control-of.ts";
import { FORMS, boxOf, draw, frame, pageOf, storeAt, words } from "./drawn.tsx";
import { choiceKey, eventAt } from "./event-at.ts";

const plain = (s: string): string => s.replace(/[*_[\]{}]/g, "").replace(/\s+/g, " ");
const store = storeAt(null);
const drawn = (node: ReactNode): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as import("../../../../packages/shell/src/app/store.ts").Store<GameShape> }, createElement(BoxContext.Provider, { value: boxOf("desk") }, node)));

/** The cards a sentence shows when pointed at, each with its metal and all that is said of it. */
function shows(text: string, o: DelveObs) {
  const page = drawn(namedIn(text, heldBy(o)).extra?.node ?? null);
  return page.split("<div data-shows-card=").slice(1).map((row) => {
    const [, card, tier] = /^"([^"]+)" data-shows-tier="(\d+)"/.exec(row)!;
    return { card: card!, tier: Number(tier), says: words(row.slice(row.indexOf(">") + 1)) };
  });
}

type Held = DelveObs["inner"]["run"]["deck"][number];
const step = (s: DelveState, key: ActionKey): DelveState => {
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} cannot be taken`);
  return r.state;
};
/** The cards of `a` that `b` has not. */
const only = (a: DelveObs, b: DelveObs): readonly Held[] => a.inner.run.deck.filter((x) => b.inner.run.deck.every((y) => y.uid !== x.uid));

describe("the card a page shows is the one that lands in the pack", () => {
  const SEEDS = Array.from({ length: 5 }, (_, i) => i + 1);

  it("at every event: what a choice sells and what it takes", () => {
    const metals = new Set<string>();
    for (const e of EVENTS) for (const [i, c] of e.choices.entries()) {
      const gets = betOf(c)?.flatMap((o) => o.gets) ?? givesOf(c);
      if (![...c.pays, ...gets].some((x) => x.k === "card" || x.k === "picked")) continue;
      for (const act of e.acts) for (const seed of SEEDS) {
        const s = eventAt(e.id, { act, gold: 300, seed }), before = engine.observe(s), key = choiceKey(before, i);
        if (key === undefined) throw new Error(`${e.id}: ${c.label} cannot be taken`);
        const line = choiceLine(before.event!.choices[i]!), shown = shows(line, before), after = engine.observe(step(s, key));
        const moved = [...only(before, after), ...only(after, before)], where = `${e.id} in act ${act}, seed ${seed}: ${line}`;
        expect(shown.map(({ card, tier }) => ({ card, tier })), where).toEqual(moved.map(({ card, tier }) => ({ card, tier })));
        moved.forEach((x, k) => expect(shown[k]!.says, where).toContain(plain(x.text)));
        for (const x of only(after, before)) metals.add(`${act}:${x.tier}`);
      }
    }
    expect([...metals].sort(), "each act's own metal, and the one below it").toEqual(["1:1", "2:2", "2:3", "3:3", "3:4"]);
  });

  // Regression (found as an event's choices became signs, 2026-12-24): the camp said "16 health back" to one who lacked 5.
  it("at every event: how much a choice's signs and its sentence say it takes and gives", () => {
    const has = (s: DelveState) => {
      const o = engine.observe(s), { run } = o.inner;
      return { hp: run.hp, gold: run.gold, raise: (s.inner.run.mech?.[COURSE] as { free?: number } | undefined)?.free ?? 0, ore: Object.values(o.ore).reduce((a, n) => a + n, 0), noise: 0, card: run.deck.length, keepsake: run.relics.length };
    };
    type Has = ReturnType<typeof has>;
    const after = (b: Has, xs: readonly Sign[]): Has =>
      xs.reduce((a, x) => (x.k === "card" ? { ...a, card: a.card + 1 } : x.k === "goes" ? { ...a, card: a.card - 1 } : x.k === "keepsake" ? { ...a, keepsake: a.keepsake + 1 } : { ...a, [x.k]: a[x.k] + x.n }), b);
    let healed = 0;
    for (const e of EVENTS) for (const i of e.choices.keys()) for (const act of e.acts) for (const [seed, lacks] of [[1, 0], [2, 5], [3, 40]] as const) {
      const full = eventAt(e.id, { act, gold: 300, seed }), s = eventAt(e.id, { act, gold: 300, seed, hp: full.inner.run.maxHp - lacks });
      const before = engine.observe(s), c = before.event!.choices[i]!, key = choiceKey(before, i), where = `${e.id} in act ${act}, seed ${seed}, ${lacks} health short: ${choiceLine(c)}`;
      if (c.walk || key === undefined) continue;
      const ways = c.ways.map((w) => after(has(s), [...c.pays, ...w.gets]));
      expect(ways, where).toContainEqual(has(step(s, key)));
      for (const x of c.ways.flatMap((w) => w.gets)) if (x.k === "hp") {
        expect(choiceLine(c), where).toContain(x.n < 0 ? `lose ${-x.n} health` : `${x.n} health back`);
        if (x.n > 0) healed++;
      }
    }
    expect(healed).toBeGreaterThan(0);
  });

  it("at every place one digs: a card in the rock", () => {
    let dug = 0;
    for (const e of EVENTS.filter((x) => x.dig !== undefined)) for (const act of e.acts) for (const seed of SEEDS.slice(0, 2)) {
      let s = eventAt(e.id, { act, hp: 60, seed });
      for (let n = 0; n < 40; n++) {
        const before = engine.observe(s), v = before.event?.dig;
        if (v === undefined) break;
        const near = v.blocks.flatMap((b, i) => (b.swing === null ? [] : [{ b, i }]));
        const next = near.find(({ b }) => b.is === "lamp") ?? near[0];
        const key = next && before.legal.find((l) => l.key.endsWith(swingPayload(e.id, next.i)))?.key;
        if (key === undefined) break;
        s = step(s, key);
        const after = engine.observe(s), got = only(after, before);
        if (got.length === 0) continue;
        const shown = shows(next!.b.words ?? "", before);
        expect(shown.map(({ card, tier }) => ({ card, tier })), `${e.id}, seed ${seed}`).toEqual(got.map(({ card, tier }) => ({ card, tier })));
        got.forEach((x, k) => expect(shown[k]!.says).toContain(plain(x.text)));
        dug += got.length;
      }
    }
    expect(dug).toBeGreaterThan(0);
  });

  it("after a fight and as a run begins: every card and pair on offer", () => {
    let taken = 0;
    for (const id of [FRAME.opening, FRAME.rewardPaid, FRAME.rewardWaits, FRAME.rewardActEnd]) {
      const s = frame(id), before = engine.observe(s), screen = before.inner.screen;
      if (screen.view !== "reward" || screen.choice.choice !== "card") continue;
      for (const f of screen.choice.options) {
        const key = before.legal.find((l) => l.action.t === "inner" && l.action.action.t === "takeCard" && l.action.action.card === f.card)?.key;
        if (key === undefined) throw new Error(`${id}: ${f.name} cannot be taken`);
        const got = only(engine.observe(step(s, key)), before), offered = f.partner === undefined ? [f] : [f, f.partner];
        expect(got.map(({ card, tier, text }) => ({ card, tier, text })), `${id}: ${f.name}`).toEqual(offered.map(({ card, tier, text }) => ({ card, tier, text })));
        taken += got.length;
      }
    }
    expect(taken).toBeGreaterThan(6);
  });

  it("at the stall: what a trade brings, in the metal of the card given, and what gold buys", () => {
    const s = frame(FRAME.trader);
    let traded = 0, bought = 0;
    for (const act of [1, 2, 3]) {
      const there = { ...s, inner: { ...s.inner, run: { ...s.inner.run, act, gold: 500, deck: Object.fromEntries(Object.entries(s.inner.run.deck).map(([uid, c], i) => [uid, { ...c, tier: 1 + ((i + act) % 4) }])) } } } as DelveState;
      const before = engine.observe(there), stall = stallOf(before, before.legal)!;
      for (const p of stall.pack) for (const c of stall.first) {
        const key = stall.trade(p.uid, c.slot.card.card);
        if (key === null) continue;
        const [got] = only(engine.observe(step(there, key)), before), shown = inMetal(c.slot.card, p.card.tier, before.inner);
        expect({ card: got!.card, tier: got!.tier, text: got!.text }, `${p.card.name} for ${shown.name}`).toEqual({ card: shown.card, tier: shown.tier, text: shown.text });
        traded++;
      }
      for (const c of stall.own) {
        const key = stall.buy(c.slot.card.card);
        if (key === null) continue;
        const [got] = only(engine.observe(step(there, key)), before);
        expect({ card: got!.card, tier: got!.tier, text: got!.text }, c.slot.card.name).toEqual({ card: c.slot.card.card, tier: c.slot.card.tier, text: c.slot.card.text });
        bought++;
      }
    }
    expect(traded).toBeGreaterThan(20);
    expect(bought).toBeGreaterThan(0);
  });
});

/** All a face says. */
const says = (f: CardFace): string => `${f.first ?? ""} ${f.text}`.trim();
/** The meadow's first fight with one card in the hand, the course bare and the foes standing through every Work. */
function holding(k: KindKey, tier: number, relics: readonly string[], change: (s: GameState, uid: number) => void = () => {}): { readonly s: GameState; readonly o: ReturnType<typeof observe>; readonly c: CardFaceView & { readonly uid: number } } {
  const s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: [{ card: kindId(k), upgraded: true, tier }], relics: relics as RelicId[], flags: [], hp: 70 }, 7));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = s.screen;
  for (const e of enc.enemies) Object.assign(e, { hp: 999, statuses: {} });
  (enc.mech![COURSE] as unknown as CourseState).built = [];
  change(s, enc.piles.hand[0]!.uid as unknown as number);
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return { s, o, c: o.screen.hand.find((h) => h.card === kindId(k)) as unknown as CardFaceView & { readonly uid: number } };
}
/** A card's face in the hand, and laid alone on the second block; `fires`: how often the Work fires it there. */
function both({ s, o, c }: ReturnType<typeof holding>) {
  const row = [{ uid: c.uid, at: 1 }], turn = turnOf(game, s, row)!, hand = faceOf(c, c.uid, o), laid = rowFace({ inner: o, row, turn } as unknown as DelveObs, c.uid)!;
  const read = (f: typeof hand) => [says(f.face), f.said.line, tierPinned(f.face.pinned)];
  return { hand: read(hand), laid: read(laid), fires: fireMarks(turn.fires).get(c.uid)?.times ?? 0 };
}
const SOME: readonly KindKey[] = ["hammer", "adze", "wall", "cairn", "pick", "mattock", "heirloom"];
const withOre = (s: DelveState, ore: Readonly<Record<string, number>>, run: object = {}): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, ...run, mech: { ...s.inner.run.mech, course: { ore } } } } }) as DelveState;

describe("a card says one level and one number wherever it stands", () => {
  // Regression (a fresh player, 2026-12-22): with Night's Bargain every card in the hand still said its old level and numbers,
  // Heirloom 3 and 12 where it was 4 and 24 once laid; and the Rise she has was on a laid card alone. LN449, LN450:
  // nor could one see the level a Hone or the Heirloom gives for the fight.
  it("in the hand as laid on an empty course: under every keepsake, with a level kept for the fight, and with her Rise", () => {
    const same = SOME.flatMap((k, i) => ((tier, f) => (JSON.stringify(f.hand) === JSON.stringify(f.laid) ? [[k, tier, f.hand[0]] as const] : []))(1 + (i % 2), both(holding(k, 1 + (i % 2), []))));
    expect(new Set(same.map(([k]) => k)).size, "most cards say one thing").toBeGreaterThanOrEqual(5);
    const again = new Set<string>(), lifted = new Set<string>();
    const ways: readonly (readonly [string, readonly string[], (s: GameState, uid: number) => void])[] = [
      ...Object.keys(game.content.relics).map((r) => [r, [r], () => {}] as const),
      ["a level kept", [], (s, uid) => void (s.screen.screen === "encounter" && Object.assign(s.screen.enc.mech![COURSE] as object, { kept: { [uid]: 2 } }))],
      ["her Rise", [], (s) => void (s.screen.screen === "encounter" && Object.assign(s.screen.enc.player.statuses, { [RISE]: 2 }))],
    ];
    for (const [name, relics, change] of ways) for (const [k, tier, bare] of same) {
      const f = both(holding(k, tier, relics, change));
      // The hand cannot know which card of a Work a keepsake fires once more: laid, its hit counts both fires.
      if (f.fires > 1) again.add(name);
      else expect(f.hand, `${k} at level ${tier}, ${name}`).toEqual(f.laid);
      if (f.hand[2] !== tier || f.hand[0] !== bare) lifted.add(name);
    }
    expect([...again]).toEqual([keepsakeId("bellows")]);
    expect([...lifted]).toEqual(expect.arrayContaining([keepsakeId("bargain"), keepsakeId("masongloves"), "a level kept", "her Rise"]));
  });

  // Regression (a player, 2026-12-28): behind a Double Shift, Rubble had the sign "+NaN" and said "This Work raises it to level 2".
  it("behind a card that raises the next one, each card of the hand has the levels it gains there, and Rubble, which has no level, has no sign and no word of one", () => {
    const rubble = Object.values(game.content.cards).find((c) => c.type === "junk")!.id, cards = [kindId("doubleshift"), kindId("pick"), kindId("brace"), rubble];
    const s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: cards.map((card) => ({ card, upgraded: true, tier: 2 })), relics: [], flags: [], hp: 70 }, 7));
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const course = s.screen.enc.mech![COURSE] as unknown as CourseState, at = course.len - 3;
    course.built = [];
    const uid = (card: string): number => Number(Object.entries(s.run.deck).find(([, c]) => c.card === card)![0]), [shift, pick, brace, junk] = cards.map(uid) as [number, number, number, number];
    const signs = (page: string) => [pick, brace, junk].map((x) => /data-would-gain="([^"]*)"/.exec(page.split(`data-hand-card="${x}"`)[1]!.split("data-hand-card=")[0]!)?.[1]);
    for (const form of FORMS) expect(signs(draw({ inner: s, row: [{ uid: shift, at }] }, form)), form).toEqual(["1", "1", undefined]);
    const row = [{ uid: shift, at }, { uid: junk, at: at + 2 }], laid = { inner: observe(game, s), row, turn: turnOf(game, s, row) } as unknown as DelveObs;
    expect(laid.turn!.lifts, "a level given to Rubble").toEqual([]);
    expect(rowFace(laid, junk)!.said.line).not.toMatch(/level/i);
  });

  // Regression (a player by hand, 2026-12-28): the forge says a Double Shift of level 4 gives the next card 3 levels; a Chisel
  // raised hers from 3 to 4, it gave 2, and its note said "The level changes none of its numbers." Its block had a "+1".
  it("a Double Shift a Chisel raised gives what its own level gives, says so, and has no sign of a level that changes nothing", () => {
    const cards = [kindId("chisel"), kindId("doubleshift"), kindId("pick")];
    const s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: cards.map((card) => ({ card, upgraded: true, tier: 3 })), relics: [], flags: [], hp: 70 }, 7));
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const course = s.screen.enc.mech![COURSE] as unknown as CourseState, at = course.len - 4;
    course.built = [];
    const [chisel, shift, pick] = cards.map((card) => Number(Object.entries(s.run.deck).find(([, c]) => c.card === card)![0])) as [number, number, number];
    const paged = (row: DelveState["row"]) => engine.observe({ inner: s, row } as DelveState);
    const o = paged([{ uid: chisel, at }, { uid: shift, at: at + 1 }, { uid: pick, at: at + 3 }]), gives = o.turn!.lifts.find((l) => l.by === shift && l.to === pick)!.n;
    expect(o.turn!.lifts.filter((l) => l.to === shift).map((l) => l.n)).toEqual([1]);
    const note = laidWords(o, shift, rowFace(o, shift)!.said).line;
    expect(note).toContain(`gains ${gives} level`);
    expect(note).toContain("go by its own level");
    expect(laidWords(o, pick, rowFace(o, pick)!.said).line, "all of a Pick rises").not.toContain("own level");
    const held = paged([{ uid: chisel, at }]), gainsOf = (uid: number) => heldPlaces({ obs: held, shown: held, view: { ...engine.present({ inner: s, row: held.row } as DelveState), fired: 0 } } as unknown as Model, uid).gains.filter((g) => g.at === at + 1);
    expect([gainsOf(shift), gainsOf(pick).length]).toEqual([[], 1]);
  });

  // Regression (a player by hand, 2026-12-28): with two loud cards laid her Loud Hammer gave 20 Guard, her box went from "64 → 50"
  // to "64 → 64" while his sign still said 14, and nothing on the page said what stops it.
  it("Guard a keepsake gives in the Work is named beside what the foes' hits take", () => {
    const relic = keepsakeId("loudhammer"), cards = [kindId("featherplug"), kindId("featherplug")];
    const s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: cards.map((card) => ({ card, upgraded: true, tier: 1 })), relics: [relic as RelicId], flags: [], hp: 70 }, 7));
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    // Strong enough that the Cracks of the two cards do not fell him before he hits.
    for (const e of s.screen.enc.enemies) Object.assign(e, { hp: 900, maxHp: 900 });
    const [a, b] = Object.keys(s.run.deck).map(Number) as [number, number];
    const line = (row: DelveState["row"]) => ((o) => ({ said: nextListed(o.turn!.after.hero, 0, false).line, block: o.turn!.after.hero.block, hits: o.turn!.after.hero.hits }))(engine.observe({ inner: s, row } as DelveState));
    const quiet = line([]), loud = line([{ uid: a, at: 0 }, { uid: b, at: 2 }]);
    expect([quiet.block, quiet.hits > 0, loud.block > 0]).toEqual([0, true, true]);
    expect(quiet.said).not.toContain("Guard");
    expect(loud.said).toContain(`${game.content.relics[relic as RelicId]!.name} gives you ${loud.block} Guard.`);
  });

  // Regression (a player by hand, 2026-12-28): the sign at the hole said a woken foe with 216 health, and a Stone Hound that bites for 16 bit for 36.
  it("one the Work wakes shows how much harder each of its hits is, beside its health", () => {
    const s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: [0, 1].map(() => ({ card: kindId("featherplug"), upgraded: true, tier: 1 })), relics: [], flags: [], hp: 70 }, 7));
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    Object.assign(s.screen.enc.mech![NOISE] as object, { level0: 6 });
    // The fight goes on after this Work, and so does the noise.
    for (const e of s.screen.enc.enemies) Object.assign(e, { hp: 900, maxHp: 900 });
    const at = { inner: s, row: Object.keys(s.run.deck).map((uid, i) => ({ uid: Number(uid), at: 2 * i })) } as DelveState, woke = engine.observe(at).turn!.after.noise!.woke!;
    expect(woke.rise).toBeGreaterThan(0);
    for (const form of FORMS) {
      const den = draw(at, form).split("data-den=")[1]!.split("data-block=")[0]!;
      expect(den, form).toContain(`data-wait-rise="${woke.rise}"`);
      expect(den, form).toContain(`${woke.hp} health, each hit ${woke.rise} harder`);
    }
  });

  it("on an offer, on the forge's tile and on its raised face, under a keepsake too", () => {
    for (const k of SOME) {
      const { o, c } = holding(k, 1, [keepsakeId("bargain")]), up = nextFace(c, c.uid, o);
      expect(says(faceOf(c, 9999, o).face), `${k}, one that is not hers yet`).toBe(says(faceOf(c, c.uid, o).face));
      if (up !== null) expect([tierPinned(up.face.pinned), says(up.face)], `${k} raised`).toEqual(((f) => [f.hand[2], f.hand[0]])(both(holding(k, up.tier, [keepsakeId("bargain")]))));
    }
    const s = withOre(frame("run"), { "2": 99 }, { relics: [keepsakeId("bargain")] }), o = engine.observe(s), page = draw(s), offers = forgeOffers(o, o.legal);
    expect(offers.length).toBeGreaterThan(3);
    for (const f of offers) {
      const up = nextFace(f.card!, f.card!.uid as unknown as number, o.inner)!, tile = page.slice(controlAt(page, f.key)).split("</button>")[0]!;
      expect(/data-tile-tier="\d-(\d)"/.exec(tile)?.[1], f.hub.name).toBe(`${tierPinned(up.face.pinned)}`);
    }
  });
});

describe("the forge", () => {
  // 2026-12-12: a raise's price stood in a metal the act does not give; 2026-12-22: with File the Pick's tile said 3
  // ore while the pack held them and 4 while it was short; 2026-12-23: another number once she held the red ore.
  it("a raise costs what its tile says, in every act, whatever keepsakes she holds, and with one ore less there is no raise", () => {
    let raises = 0;
    for (const act of [1, 2, 3]) for (const held of [[], ["file"], ["heavyhammer"], ["file", "heavyhammer"], ["oldapron"]] as const) {
      const with_ = (ore: Readonly<Record<string, number>>): DelveState => withOre(frame("run"), ore, { act, relics: held.map((k) => keepsakeId(k)) });
      for (const r of forgeRaises(engine.observe(with_({}))).filter((x) => x.ore !== null)) {
        const { metal, n } = r.ore!, where = `act ${act}, ${held}: ${r.card.name} at level ${r.card.tier}`;
        const offer = (s: DelveState) => ((o) => forgeOffers(o, o.legal).find((f) => f.card?.uid === r.card.uid))(engine.observe(s));
        const has = with_({ [metal]: n }), f = offer(has);
        expect([offer(with_({ [metal]: n - 1 })), f?.ore], where).toEqual([undefined, r.ore]);
        const done = engine.step(has, f!.key);
        if (!done.ok) throw new Error(`${where}: ${done.reason}`);
        const after = engine.observe(done.state), is = after.inner.run.deck.find((c) => c.uid === r.card.uid)!;
        expect([is.tier, Object.values(after.ore).reduce((a, x) => a + x, 0)], where).toEqual([r.card.tier + 1, 0]);
        raises++;
      }
    }
    expect(raises).toBeGreaterThan(30);
  });
});

// L118, L143, 2026-12-19: "when I right-click on a card, I should be able to see the upgraded version", and it "shouldn't move cards that I've placed".
it("every card with a next level opens its raised face, over a row that is laid, and no laid card moves", () => {
  const s = frame("fight"), lay = engine.observe(s).legal.find((l) => l.action.t === "lay")!.key, laid = storeAt(s);
  expect(laid.press(lay)).toBeNull();
  laid.settleNow();
  const was = laid.getSnapshot(), hand = was.obs!.inner.screen.view === "encounter" ? was.obs!.inner.screen.hand : [];
  let opened = 0;
  for (const c of hand) {
    const uid = c.uid as unknown as number, up = nextFace(c as unknown as CardFaceView, uid, was.obs!.inner);
    laid.send({ kind: "local", msg: { t: "peek", card: uid } });
    expect([laid.getSnapshot().obs!.row, laid.getSnapshot().legal.map((l) => l.key)]).toEqual([was.obs!.row, was.legal.map((l) => l.key)]);
    expect(pageOf(laid).includes(`data-peek-of="${uid}"`), c.name).toBe(up !== null);
    if (up !== null) opened++;
  }
  laid.send({ kind: "cancel" });
  expect([laid.getSnapshot().model.peek, laid.getSnapshot().obs!.row]).toEqual([null, was.obs!.row]);
  expect(opened).toBeGreaterThan(2);
  // 2026-12-12: the Lampstone and the Cairn said they could be raised, and nothing but the level's number differed.
  const top = game.content.tuning.topTier ?? 1;
  for (const k of (Object.keys(KINDS) as KindKey[]).filter((x) => game.content.cards[kindId(x)] !== undefined)) for (const tier of [1, top]) {
    const { c, o } = holding(k, tier, []), up = nextFace(c, c.uid, o);
    expect(up === null || (tier < top && says(up.face) !== says(faceOf(c, c.uid, o).face)), `${k} at level ${tier}`).toBe(true);
  }
});
