// Her hand: a card is played on what it is for by a drag and by presses, she says which where there is more than one way, and
// one that no play takes says why. The gestures go through the shell's own rules for a hand (ui/hand/plays.ts). From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/hand.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { CardId } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Rect } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { firstControl } from "../../../../packages/shell/src/page.ts";
import { SortLayer } from "../../../../packages/shell/src/ui/Sort.tsx";
import { drags, reachOf } from "../../../../packages/shell/src/ui/drag.ts";
import type { HandNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard, Then } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE, dropCard, oneKey, pressSpot, spotUnder, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { tagsWith } from "../../../../packages/shell/test/helpers.ts";
import { game } from "../../content/index.ts";
import type { HandView } from "../../mechanics/fall/observe.ts";
import { cardOf, wholeCost } from "../../mechanics/fall/data.ts";
import { Water } from "../../test/helpers/water.ts";
import { boardOf } from "../board/board.ts";
import { measureOf } from "../board/measure.ts";
import { berth, ghostsAt, giveSeat, openPlaces, placesOfSix, restOf, tallOf } from "../board/stand.ts";
import { headOfFace } from "../cards.tsx";
import { engine } from "../engine.tsx";
import { GangDrawer } from "../gang.tsx";
import { gestures } from "../gestures.tsx";
import { boxesAt, cardsOf, heldNow, hollowRect, placesOf, seatOf } from "../hand.tsx";
import client from "../index.tsx";
import { pilesOf } from "../piles.tsx";
import { giveInk, givePlace, inkKey, inkOf, inkSoFar, keyNow, namesOf, placesAsked, placesTo, playKey, playsOf } from "../play.ts";
import type { OrderChoice, PgState, Shape } from "../shape.tsx";
import { DROP, KEY, mechOf, orderText } from "../shape.tsx";
import { layoutFor, slotsOf } from "../table.tsx";
import { ahead, orderOf, putAt } from "../turn.tsx";
import { BOTH, DESK, PHONE, afterInks, busy, drawn, esc, go, keysOf, modelOf, overLimit, pressed, stateOf, storeOf, withStones } from "./page.ts";

afterEach(() => (handNow.set(null), drags.set(null)));

const fallIn = (s: PgState) => mechOf(engine.observe(s))!.fall;
const viewIn = (s: PgState, uid: number) => fallIn(s).hand.find((x) => x.card === uid)!;
const firstOf = (s: PgState): number => fallIn(s).hand[0]!.card;
const key = (id: string): string => id.replaceAll("_", "-");

/** The hand as the page gives it to the shell: at rest, or with a card held as `now` says; and the play the page shows for that. */
function handAt(s: PgState, now: HandNow | null): { readonly cards: readonly HandCard[]; readonly shown: string | null } {
  const o = engine.observe(s), t = o.turn!, fall = fallIn(s), viewOf = (uid: number) => fall.hand.find((x) => x.card === uid) ?? null;
  const view = now === null ? null : viewOf(now.uid)!, plays = view === null ? null : playsOf(view, (k) => ahead(t, { t: "key", key: k }) !== null, now!.marked);
  const held = plays === null ? null : { now: now!, view: view!, plays, key: keyNow(plays, now!), seat: null, strikes: [], guards: null, waits: [] };
  const row = o.screen.view === "encounter" ? o.screen.hand.map((x) => ({ ...x, uid: x.uid as number })) : [];
  const after = held?.key == null ? null : ahead(t, { t: "key", key: held.key as ActionKey })!.now;
  return { cards: cardsOf({ terms: null, dawns: null, row, viewOf, fall, t, given: 0, held, after, legal: engine.legal(o), answer: null }), shown: held?.key ?? null };
}
const upAt = (uid: number, over: string | null, marked: readonly string[] = [], by: "up" | "drag" = "up"): HandNow => ({ uid, by, over, key: null, marked });

/** What one drop, or one press with the card up, comes to at a place. */
function put(s: PgState, uid: number, drop: string, by: "drag" | "up", marked: readonly string[] = []): Then & { readonly shown: string | null } {
  const { cards, shown } = handAt(s, upAt(uid, drop, marked, by)), card = cards.find((c) => c.uid === uid)!, f = fallIn(s), view = viewIn(s, uid);
  const names = new Set([DROP.stage, DROP.pool, DROP.way("whole"), DROP.way("young"), DROP.done, DROP.rule, DROP.hollow(6), ...namesOf(view), ...f.followers.map((x) => DROP.follower(x.id)), ...f.sources.map((x) => DROP.source(x.card))]);
  const shut = new Set(view.full.map(DROP.follower));
  const spots = spotsOf(card, [...names].map((name) => ({ name, says: name, rect: { x: 0, y: 0, w: 1, h: 1 }, ...(shut.has(name) ? { shut: "Full" } : {}) })), marked);
  const then = by === "drag" ? dropCard(card, spots, drop === DROP.stage || spots.some((x) => x.id === drop) ? drop : null, { up: false, marked }) : pressSpot(card, spots.find((x) => x.id === drop)!, marked);
  return { ...then, shown };
}
/** The key a card is played by at these places in turn, the first by a drop or, with the card up, by a press; and what the page showed of it at the last. */
function played(s: PgState, uid: number, drops: readonly string[], by: "drag" | "up"): { readonly key: string | null; readonly shown: string | null } {
  let marked: readonly string[] = [];
  for (const [i, drop] of drops.entries()) {
    const then = put(s, uid, drop, i === 0 ? by : "up", marked);
    if (then.t === "play") return { key: then.key, shown: then.shown };
    if (then.t === "up") marked = then.marked;
  }
  return { key: null, shown: null };
}
/** The page with this card held. */
function held(s: PgState, now: HandNow, box = DESK): string {
  const store = storeOf(s);
  store.send({ kind: "local", msg: { t: "hand", card: now.uid } });
  handNow.set(now);
  return drawn(store, box);
}

const ROOM = (s: string): PgState => busy(s);
/** The same turn with no place free: six of hers. */
const FULL = (hand: string): PgState => stateOf(new Water({ hunt: "a1-tiger", floor: ["grouper", "wreckfish", "krill", "krill", "moray", "goatfish"], kin: ["kin-squid-1", "kin-isopod-1"], hand: [hand, "nip"], sources: ["source-glow"], spent: ["wreckfish"], food: 6 }));

const has = (id: string, kw: string): boolean => cardOf(game, id as CardId)?.faces.some((f) => f.keywords.some((k) => k.kw === kw)) === true;
/** Every card of the pack that is let go on something, or in more ways than one: it asks for something to name, may come young, or is a guest. */
const ASKING: readonly string[] = Object.keys(game.content.cards).filter((id) => cardOf(game, id as CardId)?.faces.some((f) => f.ask !== undefined) === true || has(id, "young") || has(id, "guest"));

/** The plays to try of a card, by client/play.ts: at one of what it can name, at two where it takes any number, at two foes, aboard two of hers, with none where it need not name one, and young. */
function playsToTry(s: PgState, h: HandView): string[] {
  const [foes, things] = [namesOf(h).slice(0, h.aims.foes.length), namesOf(h).slice(h.aims.foes.length)];
  const all = [
    ...things.slice(0, 1).map((x) => playKey(h.card, [x])),
    ...((h.asks?.most === "any" || h.asks?.least === 2) && things.length > 1 ? [playKey(h.card, things.slice(0, 2))] : []),
    ...foes.slice(-2).map((foe) => playKey(h.card, [foe])),
    ...h.aboard.slice(0, 2).map((host) => playKey(h.card, [], { way: "guest", host })),
    ...((h.asks?.least ?? 0) > 0 ? [] : [playKey(h.card)]),
    ...(h.young === null ? [] : [playKey(h.card, [], { way: "young" })]),
  ];
  return [...new Set(all)].filter((k) => engine.step(s, k as never).ok);
}

describe("a card that names something, comes young or goes aboard", () => {
  it("is played on it by a drag and by presses, and shows that play before it is made: every such card of the pack, practised too", () => {
    for (const id of ASKING) for (const tier of ["", "+"]) {
      const s = ROOM(`${key(id)}${tier}`), uid = firstOf(s), t = engine.observe(s).turn!, view = viewIn(s, uid), keys = playsToTry(s, view);
      expect(keys.length, `${id} has a play`).toBeGreaterThan(0);
      for (const k of keys) {
        const drops = placesTo(view, (x) => ahead(t, { t: "key", key: x }) !== null, k);
        expect(played(s, uid, drops, "up"), `${id} by presses: ${drops.join(", ")}`).toEqual({ key: k, shown: k });
        // Its first drop on open water leaves a card that may name something up, to say what.
        expect(played(s, uid, drops[0] === DROP.stage && namesOf(view).length > 0 ? [DROP.stage, ...drops] : drops, "drag"), `${id} by a drag: ${drops.join(", ")}`).toEqual({ key: k, shown: k });
        // Regression (2026-12-22): One Body's second follower was drawn on the first one's back, and was gone from under the press.
        const figs = boardOf(modelOf(s), { t: "key", key: k as never })!.fish.flatMap((f) => [f.fig, ...f.riders.map((g) => g.fig)]);
        expect(figs.length, `${id}: ${k}`).toBe(new Set(figs).size);
      }
      if (tier !== "") continue;
      const html = held(s, upAt(uid, null)), takes = new Set([...namesOf(view), ...view.aboard.map(DROP.follower)]), f = fallIn(s);
      for (const drop of [...f.followers.map((x) => DROP.follower(x.id)), ...f.kin.map((x) => DROP.foe(x.uid)), ...f.sources.map((x) => DROP.source(x.card)), ...view.aims.cards.map(DROP.card)])
        expect(html.includes(`data-spot="${drop}"`), `${id}: ${drop} is a place of it`).toBe(takes.has(drop));
    }
  });

  // Regression (2026-12-23): let go on the open water a Sixgill Shark that could be paid for whole came young, and nobody had asked.
  it("stays up there till she says which: whom it names, whole or young, and with it the place she let it go on", () => {
    const shark = ROOM("sixgill-shark"), uid = firstOf(shark), kin = namesOf(viewIn(shark, uid))[0]!;
    expect(put(shark, uid, DROP.stage, "drag")).toEqual({ t: "up", marked: [], shown: null });
    expect([put(shark, uid, kin, "up"), put(shark, uid, DROP.way("young"), "up")]).toMatchObject([{ t: "play", key: playKey(uid, [kin]) }, { t: "play", key: `play:${uid}>young` }]);
    expect(held(shark, upAt(uid, null))).toContain('data-control="wait-back"');
    const wreck = ROOM("wreckfish"), it = firstOf(wreck), place = DROP.hollow(6);
    expect(put(wreck, it, place, "drag")).toEqual({ t: "up", marked: [place], shown: null });
    expect((["whole", "young"] as const).map((way) => played(wreck, it, [place, DROP.way(way)], "drag").key)).toEqual([`play:${it}`, `play:${it}>young`]);
  });

  // Regression (2026-12-24): two places closed by No Vacancy showed one card to draw, and the first of them showed none.
  it("that takes several goes with those it has, is not done before it can go, and shows all it has marked", () => {
    const s = ROOM("no-vacancy"), uid = firstOf(s), [one, two] = viewIn(s, uid).aims.places.map(DROP.hollow) as [string, string], k = playKey(uid, [one, two]);
    expect(handAt(s, upAt(uid, null)).cards[0]!.ways.map((way) => way.at)).not.toContain(DROP.done);
    for (const last of [DROP.done, DROP.stage]) for (const by of ["drag", "up"] as const) expect(played(s, uid, [one, two, last], by), `${last} by ${by}`).toEqual({ key: k, shown: k });
    const shown = (over: string | null, marked: readonly string[]) => handAt(s, upAt(uid, over, marked)).shown;
    expect([shown(one, []), shown(one, [one]), shown(two, [one, two])]).toEqual([shown(null, [one]), playKey(uid, [one]), k]);
  });
});

describe("a guest", () => {
  /** One of hers carries so many already. */
  const aboard = (n: number) => {
    const w = new Water({ hunt: "a1-tiger", floor: ["grouper", "wreckfish"], hand: ["tongue-louse", "remora", "pilotfish"] });
    for (const guest of ["remora", "pilotfish"].slice(0, n)) w.board("grouper", guest);
    const s = stateOf(w);
    return { s, uid: firstOf(s), host: w.follower("grouper").id };
  };

  // Regression (2026-12-22): a press on a full host went through to the water, and the guest swam off by itself.
  it("goes aboard one with room or swims by where it is let go, Enter never says which, and a host with two says it is full", () => {
    const room = aboard(1), full = aboard(2);
    expect([put(room.s, room.uid, DROP.follower(room.host), "drag"), put(room.s, room.uid, DROP.stage, "drag")]).toMatchObject([{ t: "play", key: `play:${room.uid}>on=f${room.host}` }, { t: "play", key: `play:${room.uid}` }]);
    expect(oneKey(handAt(room.s, null).cards[0]!)).toBeNull();
    expect(put(full.s, full.uid, DROP.follower(full.host), "drag")).toEqual({ t: "back", why: "Full", shown: null });
    expect(held(full.s, upAt(full.uid, null))).toContain(`<div data-refuses="${DROP.follower(full.host)}"`);
  });
});

// Regression (a stranger, 2026-12-23): "the game chooses WHICH: my Wreckfish that would become a 6/6 this turn."
describe("a follower on a full floor", () => {
  it("takes the place of the one it is let go on, the open water takes it nowhere, and with room it takes nobody's", () => {
    const s = FULL("rockfish"), uid = firstOf(s), hers = fallIn(s).followers.map((f) => f.id);
    for (const by of ["drag", "up"] as const) for (const id of hers) expect(put(s, uid, DROP.follower(id), by), `${id} by ${by}`).toMatchObject({ t: "play", key: `play:${uid}>in=f${id}`, shown: `play:${uid}>in=f${id}` });
    expect(put(s, uid, DROP.stage, "drag")).toEqual({ t: "up", marked: [], shown: null });
    expect(fallIn(go(s, `play:${uid}>in=f${hers[1]}`)).followers.map((f) => f.id)).not.toContain(hers[1]);
    const free = ROOM("rockfish");
    expect(viewIn(free, firstOf(free)).places).toEqual([]);
  });

  // Regression (a run played in a browser, 2026-12-25): the rules offer one of two ghosts that are alike, and with the other one first in the row no card for the floor could be taken up at all.
  it("can be taken up and takes any of her places where two of hers are alike", () => {
    const s = stateOf(new Water({ hunt: "a1-tiger", floor: ["ghost", "ghost", "grouper", "moray", "sea-cucumber", "goatfish"], hand: ["rockfish"] })), uid = firstOf(s);
    expect(handAt(s, null).cards[0]!.ways.length).toBeGreaterThan(0);
    for (const { id } of fallIn(s).followers) expect(put(s, uid, DROP.follower(id), "drag"), `${id}`).toMatchObject({ t: "play", key: `play:${uid}>in=f${id}` });
  });

  it("that names somebody too is told the two, in any order; one that may come young is made small first; a guest goes aboard", () => {
    const swallows = FULL("black-swallower"), uid = firstOf(swallows), [kin, hers] = [viewIn(swallows, uid).aims.foes[0]!, viewIn(swallows, uid).places[0]!], both = `play:${uid}:e${kin}>in=f${hers}`;
    for (const by of ["drag", "up"] as const) for (const drops of [[DROP.foe(kin), DROP.follower(hers)], [DROP.follower(hers), DROP.foe(kin)]]) expect(played(swallows, uid, drops, by)).toEqual({ key: both, shown: both });
    // One of hers it names is told first, and is not the one that goes for that.
    const cleans = FULL("cleaner-shrimp"), c = firstOf(cleans), [named, place] = viewIn(cleans, c).places as [number, number];
    expect(played(cleans, c, [DROP.follower(named), DROP.follower(place)], "drag").key).toBe(`play:${c}>in=f${place};f${named}`);
    const young = FULL("wreckfish"), y = firstOf(young), at = viewIn(young, y).places[0]!;
    expect([[DROP.way("young"), DROP.follower(at)], [DROP.follower(at)]].map((drops) => played(young, y, drops, "drag").key)).toEqual([`play:${y}>young;in=f${at}`, `play:${y}>in=f${at}`]);
    const guest = FULL("remora"), g = firstOf(guest), [host] = viewIn(guest, g).aboard;
    expect(put(guest, g, DROP.follower(host!), "drag")).toMatchObject({ t: "play", key: `play:${g}>on=f${host}` });
  });

  it("is a ghost of her ink too: she is asked whose place it takes before the ink is given, and not where there is room", () => {
    const s = afterInks(FULL("source-drift"), 0), uid = firstOf(s), fall = fallIn(s), arms = giveInk(fall, viewIn(s, uid), [], null), { id } = fall.followers[2]!;
    expect([inkOf(fall, arms), placesAsked(fall, arms)]).toEqual([null, { given: [], more: 1 }]);
    const made = inkOf(fall, givePlace(arms, id))!;
    expect(made).toBe(inkKey([{ card: uid }], [id]));
    expect(fallIn(go(s, made)).followers.map((f) => f.id)).not.toContain(id);
    const free = afterInks(ROOM("source-drift"), 0), it = firstOf(free);
    expect(inkOf(fallIn(free), giveInk(fallIn(free), viewIn(free, it), [], null))).toBe(inkKey([{ card: it }]));
  });

  // Regression (a player on a phone, 2026-12-28): Shape in the Ink's copy came with three ghosts. While she was asked for three places the copy was shown
  // in a fourth of hers, who did not sink for it; and named after that, it cost her a ghost.
  it("with a fourth that the ink sets off: who is seen to sink sinks, and those who wait are those who come", () => {
    const drifts = ["source-drift", "source-drift", "source-drift"];
    for (const [floor, more] of [
      [["grouper", "wreckfish", "krill", "krill", "moray", "goatfish"], { keepsakes: ["squid-pen"], hand: [...drifts, "krill"] }],
      [["grouper", "ghost", "krill", "krill", "moray", "goatfish"], { keepsakes: ["squid-pen"], hand: [...drifts, "krill"] }],
      [["grouper", "fry", "krill", "krill", "moray", "goatfish"], { keepsakes: ["squid-pen"], hand: [...drifts, "krill"] }],
    ] as const) {
      const s = afterInks(stateOf(new Water({ hunt: "a1-tiger", floor, ...more })), 2), fall = fallIn(s), t = engine.observe(s).turn!;
      const arms = fall.hand.slice(0, 3).reduce<ReturnType<typeof giveInk>>((given, h) => giveInk(fall, h, given, null), []);
      const old = fall.followers.map((f) => f.id);
      const comeTo = (of: readonly { readonly id: number; readonly kind: string }[]): readonly string[] => of.filter((f) => !old.includes(f.id)).map((f) => f.kind);
      for (const named of [[], [old[0]!], [old[0]!, old[4]!]]) {
        const so = named.reduce(givePlace, arms), now = ahead(t, { t: "key", key: inkSoFar(fall, so)!, soFar: true })!.now!;
        const { more: asked } = placesAsked(fall, so), sinks = old.filter((id) => now.hers[id]!.fate === "sinks");
        expect(now.waits, `${floor[1]}, ${named.length} named`).toHaveLength(asked);
        const rest = old.filter((id) => !sinks.includes(id)).slice(0, asked), after = fallIn(go(s, inkOf(fall, rest.reduce(givePlace, so))!)).followers;
        expect(old.filter((id) => !after.some((f) => f.id === id)), `${floor[1]}, ${named.length} named`).toEqual(old.filter((id) => sinks.includes(id) || rest.includes(id)));
        expect([...comeTo(now.fall.followers), ...now.waits].sort(), `${floor[1]}, ${named.length} named`).toEqual([...comeTo(after)].sort());
      }
    }
  });
});

describe("where a card is let go", () => {
  // Regression (played, 2026-12-24): let go on one empty place a Sperm Whale stood on another; the player took hold of the empty one, and the guard was never sent.
  it("its follower and all it brings stand on the places they were seen on", () => {
    const w = new Water({ hunt: "a1-gannets", floor: ["rockfish"], hand: ["krill", "krill"] }).cast("krill"), m = modelOf(stateOf(w)), was = w.state;
    const uid = firstOf(stateOf(w)), b = boardOf(m, { t: "key", key: `play:${uid}` as ActionKey })!, u = measureOf(layoutFor(m, DESK)!.stage, false);
    for (const place of openPlaces(new Map(), b.fish)) {
      const spots = new Map();
      placesOfSix(spots, b.fish);
      giveSeat(spots, { card: uid, place });
      const shown = ghostsAt(b, spots, u);
      w.cast("krill");
      const six = placesOfSix(spots, boardOf(modelOf(stateOf(w)))!.fish);
      w.state = was;
      expect([shown.size, shown.get(b.ghosts.find((g) => g.card === uid)!.id)]).toEqual([2, berth(place, u)]);
      for (const [id, p] of shown) expect(berth(six.get(id), u), `${id} at ${place}`).toEqual(p);
    }
  });

  // Regression (the lead's play, 2026-12-24): a Nip over the gannet that held a strike showed it gone home, was over nothing then, and did nothing when let go.
  it("a foe that holds a strike stays under the card held over it", () => {
    const at = stateOf(new Water({ hunt: "a1-gannets", floor: ["rockfish", "grouper"], hand: ["nip", "sixgill-shark"], kin: ["kin-isopod-1", "kin-isopod-1"] }));
    const s = go(at, ...fallIn(at).followers.map((f) => KEY.order(f.id, { kind: "s" }))), m = modelOf(s), b = boardOf(m)!, u = measureOf(layoutFor(m, DESK)!.stage, false), of = (x: typeof b) => restOf(x, u, new Map()).figures;
    const over = fallIn(s).hand.flatMap((h) => b.kin.filter((k) => k.holds !== null && h.aims.foes.includes(k.uid)).map((k) => ({ k, now: of(boardOf(m, { t: "key", key: `play:${h.card}:e${k.uid}` as ActionKey })!) })));
    expect(over.length).toBeGreaterThan(1);
    for (const { k, now } of over) expect(now.get(k.fig), k.name).toEqual(of(b).get(k.fig));
  });
});

describe("a card let go where it was not meant", () => {
  it("a source is laid on the water, over the mana (regression, 2026-12-22: there it went home without a word) and by Enter; no other card is", () => {
    const s = ROOM("source-glow"), uid = firstOf(s);
    for (const drop of [DROP.stage, DROP.pool]) expect(put(s, uid, drop, "drag"), drop).toMatchObject({ t: "play", key: `play:${uid}` });
    expect(oneKey(handAt(s, null).cards[0]!)).toBe(`play:${uid}`);
    expect(put(s, fallIn(s).hand.find((x) => x.kind !== "source")!.card, DROP.pool, "drag")).toMatchObject({ t: "back" });
  });

  // Regression (a stranger and the lead, 2026-12-24): Maren took what was let go up to half a card beside her.
  it("one she can only ink with goes to Maren on her and to nobody on an empty place beside her", () => {
    const m = modelOf(stateOf(new Water({ hunt: "a1-shark", hand: ["rockfish"], mana: { any: 1 } }))), b = boardOf(m)!, { fall } = mechOf(m.obs)!;
    for (const box of BOTH) {
      const l = layoutFor(m, box)!, u = measureOf(l.stage, box.form === "phone", tallOf(b.hunter)), card = slotsOf(box, l, 1)[0]!;
      const spots = spotsOf({ ways: [], gives: [DROP.maren], why: "It costs 2 mana." }, placesOf({ board: b, u, stage: l.stage, fall, held: null, given: 0, planning: true, pool: l.sources, sources: [], spent: [] }));
      const over = (x: number, y: number) => spotUnder(spots, l.hand, l.stage, l.stage.x + x, l.stage.y + y, null, reachOf(card));
      const seats = [0, 1, 2, 3, 4, 5].map((seat) => hollowRect(u, seat));
      expect([over(u.maren.x * u.k, u.maren.y * u.k), ...seats.map((r) => over(r.x + r.w / 2, r.y + r.h / 2))], box.form).toEqual([DROP.maren, ...seats.map(() => TABLE)]);
    }
  });

  /** The first card of the hand, held at `over` of this turn: the drop under a point of the page, and where one of hers swims on it. */
  function carried(s: PgState, box: (typeof BOTH)[number], over: string) {
    const m = modelOf(s), b = boardOf(m)!, l = layoutFor(m, box)!, u = measureOf(l.stage, box.form === "phone", tallOf(b.hunter));
    const now = upAt(firstOf(s), over, [], "drag"), held = { ...heldNow(m, now)!, atHer: over === DROP.maren };
    const spots = spotsOf(handAt(s, now).cards[0]!, placesOf({ board: b, u, stage: l.stage, fall: fallIn(s), held, given: 0, planning: true, pool: l.sources, sources: [], spent: [] })), bodies = boxesAt(b, u, true);
    const under = (r: Rect): string | null => spotUnder(spots, l.hand, l.stage, l.stage.x + r.x + r.w / 2, l.stage.y + r.y + r.h / 2);
    return { onBody: (id: number) => under(bodies.get(b.fish.find((f) => f.id === id)!.fig)!), onPlace: (id: number) => under(seatOf(b, u, id)!) };
  }

  // Regression (2026-12-28): what a card of no colour may do as ink lay over the attack, unseen, and One Body let go on Bosun there was made ink.
  it("one of no colour goes to whom it names, wherever that one swims, on its way past Maren too", () => {
    const at = stateOf(new Water({ hunt: "a1-shark", floor: ["grouper", "rockfish", "moray", "krill"], hand: ["one-body"], mana: { any: 3 } }));
    const s = go(at, ...fallIn(at).followers.map((f) => KEY.order(f.id, { kind: "s" })));
    for (const box of BOTH) for (const id of viewIn(s, firstOf(s)).aims.followers) expect(carried(s, box, DROP.maren).onBody(id), `${id} on a ${box.form}`).toBe(DROP.follower(id));
  });

  // Regression (a player, 2026-12-28): six in the water, a Moray let go in the middle of it, and the 47/49 shark that guarded just there sank for it, with no question.
  it("one with no room left takes nobody's place for being let go in the open water over a guard or a strike, and takes theirs on their places in the floor", () => {
    const at = FULL("rockfish"), [guards, strikes, waits] = fallIn(at).followers.map((f) => f.id) as [number, number, number];
    const s = go(at, KEY.order(guards, { kind: "g", guards: engine.observe(at).turn!.outcome!.strikes[0]!.ref }), KEY.order(strikes, { kind: "s" }));
    for (const box of BOTH) {
      const { onBody, onPlace } = carried(s, box, DROP.stage);
      for (const id of [guards, strikes]) expect([DROP.follower(id), DROP.seat(id)], box.form).not.toContain(onBody(id));
      expect(onBody(waits), box.form).toBe(DROP.follower(waits));
      expect([onPlace(guards), onPlace(strikes), onPlace(waits)], box.form).toEqual([DROP.seat(guards), DROP.seat(strikes), DROP.follower(waits)]);
    }
  });

  // Regression (a stranger's whole run, 2026-12-23): "The game chose for me without a word." A card of no colour was taken for the first there is.
  it("one of no colour given to her ink does nothing until she picks one, and one that has its own needs no picking", () => {
    const give = (hand: string, colour: "glow" | null) => {
      const s = stateOf(new Water({ hunt: "a1-shark", hand: [hand] })), fall = fallIn(s);
      return [inkOf(fall, giveInk(fall, fall.hand[0]!, [], colour)), inkKey([{ card: firstOf(s), ...(colour === null ? {} : { colour }) }])] as const;
    };
    expect(give("nip", null)[0]).toBeNull();
    for (const [got, want] of [give("nip", "glow"), give("source-drift", null)]) expect(got).toBe(want);
  });
});

describe("what a card says while it is up", () => {
  // Regression (the player of 2026-12-22): a Nip she could not pay for did nothing on a foe, and the press opened the foe's page of the rules.
  it("why no play takes it, and nothing under it takes the press; it can still be read, and is shaded, as no other card is", () => {
    const w = new Water({ hunt: "a1-shark", hand: ["nip", "source-glow"], mana: { glow: 0, drift: 0, heat: 0, any: 0 }, turn: { inked: 1 } }), s = stateOf(w), uid = firstOf(s);
    const html = held(s, upAt(uid, null)), rest = drawn(storeOf(s));
    expect(html).toContain(`<div data-refuses="${DROP.stage}"`);
    expect(html).toContain('[data-region="water"] * { pointer-events: none');
    expect(held(ROOM("nip"), upAt(firstOf(ROOM("nip")), null))).not.toContain(`<div data-refuses="${DROP.stage}"`);
    const [nip, source] = rest.split('data-hand-card="').slice(1);
    expect([nip!.includes("data-shade"), source!.includes("data-shade")]).toEqual([true, false]);
    const tag = tagsWith(rest, { "data-fan": "hand" }).find((x) => x.includes('aria-label="Nip"'))!;
    expect([tag.includes('aria-disabled="true"'), / disabled=/.test(tag)]).toEqual([true, false]);
    // Regression (2026-12-22): on a phone the picked card lay over a squid, and a tap on it struck the squid behind.
    expect(held(ROOM("nip"), upAt(firstOf(ROOM("nip")), null), PHONE)).toMatch(/data-peek=""[^>]*pointer-events:auto/);
  });

  // Regression (a stranger's whole run, 2026-12-23): a Wreckfish was played young for the food its words give, and gave none.
  it("what of it does not count yet where it would come young, and nothing of the kind where it comes whole", () => {
    // Lying in the hand too, where she can pay for the young one alone: two let it go in one pull (by hand, 2026-12-27).
    const lies = (mana: number) => drawn(storeOf(stateOf(new Water({ hunt: "a1-shark", hand: ["wreckfish"], mana: { glow: mana, drift: 0, heat: 0, any: 0 } }))));
    expect([lies(1), lies(6)].map((x) => x.includes("--not-yet"))).toEqual([true, false]);
    const page = (mana: number, over: string) => {
      const s = stateOf(new Water({ hunt: "a1-shark", hand: ["wreckfish"], mana: { glow: mana, drift: 0, heat: 0, any: 0 } })), uid = firstOf(s);
      drags.set({ uid, from: "hand", x: 900, y: 300, grab: { x: 60, y: 60 }, w: 190, h: 240, over });
      return held(s, upAt(uid, over, [], "drag"));
    };
    expect([page(1, "stage"), page(6, DROP.way("young")), page(6, DROP.way("whole"))].map((x) => x.includes("--not-yet"))).toEqual([true, true, false]);
  });

  /** What each other card says beside the held one: its price, whether no play takes it then, how often it would happen and whether for nothing. */
  const beside = (s: PgState, now: HandNow | null): Record<string, readonly (string | number)[]> => {
    const { cards } = handAt(s, now), row = fallIn(s).hand;
    return Object.fromEntries(cards.flatMap((c, i) => {
      if (c.uid === now?.uid) return [];
      const over = renderToStaticMarkup(createElement("i", null, c.over?.({} as never))), happens = /data-happens="(\d+)"( data-idle)?/.exec(over);
      return [[row[i]!.name, [wholeCost(headOfFace(c.face)!.cost!), over.includes("data-shade") ? "dark" : "lit", ...(happens === null ? [] : [`${happens[1]}${happens[2] === undefined ? "" : " for nothing"}`])] as const]];
    }));
  };

  // Regression (the first stranger's run, 2026-12-23): two tricks both said 0, and only the first of them was free. "A Moray took the Glow the next one needed."
  it("the price and the light each other card will have once it is played", () => {
    const s = (hand: readonly string[], keepsakes: readonly string[], heat = 0) => stateOf(new Water({ hunt: "a1-shark", hand, keepsakes, mana: { glow: 1, drift: 0, heat, any: 0 } }));
    const bottle = ["message-in-a-bottle"], tricks = s(["nip", "scraps", "krill"], bottle), foe = engine.observe(tricks).turn!.outcome!.strikes[0]!.foe;
    expect(beside(tricks, upAt(firstOf(tricks), DROP.foe(Number(foe)), [], "drag"))).toEqual({ Scraps: [1, "lit"], Krill: [1, "lit"] });
    const moray = s(["moray", "nip", "krill"], bottle, 2);
    expect(beside(moray, upAt(firstOf(moray), DROP.stage, [], "drag"))).toMatchObject({ Nip: [0, "lit", "2"], Krill: [1, "dark"] });
  });

  // Played, 2026-12-24: Same Again, then No Vacancy: one mana for a second time that found the place shut, and nothing had said so.
  it("how often a trick will happen, and that the second time does nothing, held and played", () => {
    const s = stateOf(new Water({ hunt: "a1-shark", floor: ["wreckfish"], hand: ["same-again", "no-vacancy", "nip", "krill"], mana: { glow: 3, drift: 3, heat: 3, any: 3 } })), uid = firstOf(s);
    const often = (at: PgState, now: HandNow | null) => Object.fromEntries(Object.entries(beside(at, now)).map(([name, said]) => [name, said[2]]));
    const twice = { "No Vacancy": "2 for nothing", Nip: "2", Krill: undefined };
    expect(often(s, null)).toEqual({ "Same Again": undefined, "No Vacancy": undefined, Nip: undefined, Krill: undefined });
    expect([often(s, upAt(uid, DROP.stage, [], "drag")), often(go(s, playKey(uid)), null)]).toEqual([twice, twice]);
  });

  // Regressions (2026-12-23): the first card carried to a foe took the whole page down, and so did a trick that takes a source, as it was told.
  it("and the page stands, whatever it is carried over and all the while a trick that takes a source is told", () => {
    const s = ROOM("rockfish"), uid = firstOf(s), page = storeOf(s);
    for (const over of [null, "foe:1", "maren"]) {
      drags.set({ uid, from: "hand", x: 900, y: 300, grab: { x: 60, y: 60 }, w: 190, h: 240, over });
      expect(drawn(page), String(over)).toContain(`data-drag-ghost="${uid}"`);
    }
    drags.set(null);
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer }), quake = ROOM("quake");
    store.loadFixture(quake);
    store.settleNow();
    expect(store.press(keysOf(quake).find((k) => k.startsWith(`play:${firstOf(quake)}>s`)) as ActionKey)).toBeNull();
    for (let ms = 0; ms < 4000; ms += 100) {
      clock.advance(100);
      expect(() => drawn(store), `${ms} ms in`).not.toThrow();
    }
  });
});

describe("every legal action of a turn", () => {
  it("has a control where its gesture finds it: a turn's start, orders, a meal, a guest, an Act, and the cards to spend", () => {
    const turn = ROOM("cannonball"), over = overLimit(turn);
    for (const s of [turn, FULL("nip"), stateOf(new Water({ hunt: "a1-shark", floor: ["bomber-worm", "moray"], food: 3 })), over, go(over, KEY.spendOpen)]) for (const box of BOTH) {
      const html = drawn(storeOf(s), box), o = engine.observe(s);
      const at = (selector: string): string[] => { const [, name, value] = /^\[([a-z-]+)="(.*)"\]$/.exec(selector)!; return tagsWith(html, { [name!]: esc(value!) }); };
      for (const l of engine.legal(o)) {
        const g = gestures(l, o), first = g.kind === "steps" ? firstControl(g, () => true)! : g.kind === "drag" ? g.from : g.kind === "click" ? g.at : null;
        if (first !== null) expect(at(first).length, `${l.key} on a ${box.form} at ${first}`).toBeGreaterThan(0);
        if (g.kind === "drag") expect(at(g.to).length, `${l.key} on a ${box.form} to ${g.to}`).toBeGreaterThan(0);
      }
    }
  });

  // Regression (the lead's play, 2026-12-22): a press on the spent pile opened its rules, and no page said which cards lay in it or were still to come.
  it("and her piles have one, which opens on each card of them", () => {
    const s = ROOM("nip"), piles = pilesOf(engine.observe(s));
    for (const box of BOTH) {
      for (const pile of box.form === "phone" ? ["piles"] : ["pile-unseen", "pile-spent"]) expect(tagsWith(drawn(storeOf(s), box), { "data-control": pile })[0]).toMatch(/^<button/);
      const open = drawn(storeOf(s), box, GangDrawer as never);
      for (const c of [...piles.draw, ...piles.spent]) if (!/source/i.test(c.name)) expect(open, `${box.form} ${c.name}`).toContain(`data-deck-card="${c.uid}"`);
    }
  });
});

// Regression (a stranger, 2026-12-24, in two hunts of one run): Bosun's practised card said he could strike and still guard,
// and by drag, by click and by key he only did the one or the other.
describe("one that can strike and still guard", () => {
  /** Whom a card that says it says it of, and the water in which it is so. A card that says it another way is to be added here. */
  const SAID: readonly (readonly [RegExp, (key: string) => { readonly w: Water; readonly who: readonly string[] }])[] = [
    [/^(?:He|She|It) can strike and still guard/, (k) => ({ w: new Water({ hunt: "a1-shark", floor: [k] }), who: [k] })],
    [/Its host .*can strike and still guard/, (k) => ({ w: new Water({ hunt: "a1-shark", floor: ["wreckfish"], hand: [k] }).board("wreckfish", k), who: ["wreckfish"] })],
    [/another follower .*can still guard/, (k) => ({ w: new Water({ hunt: "a1-shark", floor: ["wreckfish"], hand: [k] }).cast(k, { name: ["wreckfish"] }), who: ["wreckfish"] })],
    [/all followers can strike and still guard/, (k) => ({ w: new Water({ hunt: "a1-shark", floor: ["wreckfish", "rockfish"], hand: [k] }).cast(k), who: ["wreckfish", "rockfish"] })],
  ];
  const CARDS = Object.keys(game.content.cards).flatMap((id) => (cardOf(game, id as CardId)?.faces ?? []).flatMap((f, tier) => (/still guard/.test(f.text) ? [{ card: `${key(id)}${tier === 0 ? "" : "+"}`, text: f.text }] : [])));
  const told = (s: PgState, id: number): string => orderText(orderOf(s.draft!, id));
  const letGo = (s: PgState, id: number, place: OrderChoice): PgState => go(s, KEY.order(id, putAt(engine.observe(s).turn!, id, place)));
  const letter = (s: PgState, id: number, k: string): PgState => {
    const m = modelOf(s), sent = pressed(k, { ...m, local: { ...m.local, pick: id } });
    return sent?.kind === "act" ? go(s, sent.key) : s;
  };

  it("is given both by drag and by key, whichever first, and either is taken back alone: every card that says it", () => {
    const h: OrderChoice = { kind: "g", guards: "h" }, strike: OrderChoice = { kind: "s" }, home: OrderChoice = { kind: "w" };
    expect(CARDS.length).toBeGreaterThan(0);
    for (const { card, text } of CARDS) {
      const { w, who } = SAID.find(([says]) => says.test(text))![1](card), s = stateOf(w);
      for (const { id } of who.map((x) => w.follower(x))) {
        for (const both of [letGo(letGo(s, id, strike), id, h), letGo(letGo(s, id, h), id, strike), letter(letter(s, id, "a"), id, "g"), letter(letter(s, id, "g"), id, "a")]) {
          expect(told(both, id), card).toBe("s>h");
          expect([told(letGo(both, id, home), id), told(letter(both, id, "a"), id), told(letGo(letGo(both, id, home), id, home), id)], card).toEqual(["g>h", "g>h", "w"]);
        }
      }
    }
  });
});

// Regression (the undo check, 2026-12-21): two panels opened, one under the other, and the shell's DISCARD did not discard.
describe("what she is asked inside a hunt", () => {
  const page = (store: ReturnType<typeof storeOf>, box = DESK) => drawn(store, box) + drawn(store, box, SortLayer as never);
  const looked = (html: string) => [...html.matchAll(/<button[^>]*data-looked="\d+"[^>]*>/g)].map(([t]) => /data-action-key="([^"]*)"/.exec(t)?.[1]).sort();
  const looks = (s: PgState) => keysOf(s).filter((k) => k.startsWith("scryPlace:"));
  const asked = (card: string): PgState => { const s = ROOM(card); return go(s, playKey(firstOf(s))); };

  it("a look at her deck stands in the water once, each card a press that takes it, while the step that asked still plays too", () => {
    for (const card of ["goatfish", "feather-star"]) {
      const s = asked(card);
      expect(looks(s).length).toBeGreaterThan(1);
      for (const box of BOTH) {
        const html = page(storeOf(s), box);
        expect(looked(html), `${card} on a ${box.form}`).toEqual([...looks(s)].sort());
        expect(html).not.toMatch(/role="dialog"|data-region="(sort|choice)"/);
      }
    }
    const before = ROOM("feather-star"), store = storeOf(before), at = () => store.getSnapshot().model;
    store.setSettings({ speed: "normal" });
    store.press(playKey(firstOf(before)) as ActionKey);
    expect(at().shell.busy).toBe(true);
    store.press(engine.legal(at().obs!).find((l) => l.key.startsWith("scryPlace:"))!.key);
    expect(at().obs!.screen).toMatchObject({ view: "encounter", pending: null });
  });

  // Regression (2026-12-23): with Fishing Float in Act 2 the two questions lay over each other, and a stone pressed before the
  // card was lost: no stone to choose, no card to play, no turn to end.
  it("her stones' colours each take a press, and wait until no other question is open", () => {
    const store = storeOf(withStones(asked("feather-star"), 1)), stones = () => BOTH.map((box) => (page(store, box).match(/data-stone-offered=/g) ?? []).length);
    expect([stones(), looked(page(store)).length]).toEqual([[0, 0], 3]);
    expect(store.press(looked(page(store))[0] as ActionKey)).toBeNull();
    store.settleNow();
    expect(stones()).toEqual([3, 3]);
  });
});
