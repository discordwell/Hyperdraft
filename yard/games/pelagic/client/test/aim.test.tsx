// A card played on what it is for, by both gestures (LN2061c; the contract's 3.2 and 3.3): every card of the pack that
// names something, or that may come young, is played by a drag onto it and by a press on the card and then one on it, by
// the shared hand's own rule (packages/shell ui/hand/plays.ts) over what client/play.ts and hand.tsx give it; and while it
// is up, all it can name is a place and nothing else is. Each card is put in the hand of a turn with fish, kin, sources
// and a spent pile, with mana to pay it. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/aim.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { HandNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard, Then } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { dropCard, oneKey, pressSpot, spotsOf } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { boardOf } from "../board/board.ts";
import { headOfFace } from "../cards.tsx";
import { engine } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import { cardsOf, heldOver } from "../hand.tsx";
import client from "../index.tsx";
import { giveInk, givePlace, inkKey, inkOf, keyNow, namesOf, placesAsked, placesTo, playKey, playsOf } from "../play.ts";
import type { PgState, Shape } from "../shape.tsx";
import { DROP } from "../shape.tsx";
import { wholeCost } from "../../mechanics/fall/data.ts";
import { Water } from "../../test/helpers/water.ts";
import { NO_DRAFT, ahead } from "../turn.tsx";
import { ASKING, GUESTS, afterInks, busyTurn, fallView, holding, playsToTry } from "./held.ts";

const start = busyTurn(engine);

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

afterEach(() => handNow.set(null));

/** The page as it stands, or with the card picked up by a press. */
const drawn = (s: PgState): string => drawnHeld(s, null);
function drawnHeld(s: PgState, uid: number | null): string {
  const store = storeOf(s);
  if (uid !== null) store.send({ kind: "local", msg: { t: "hand", card: uid } });
  handNow.set(uid === null ? null : { uid, by: "up", over: null, key: null, marked: [] });
  const m = store.getSnapshot().model;
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box: b.box })));
}

const viewIn = (s: PgState, uid: number) => fallView(engine, s).hand.find((x) => x.card === uid)!;

/** The card as the page gives it to the hand: at rest, or held as `now` says. */
function given(s: PgState, uid: number, now: HandNow | null): { readonly card: HandCard; /** The play the page shows. */ readonly shown: string | null } {
  const o = engine.observe(s);
  const [t, view] = [o.turn!, viewIn(s, uid)];
  const plays = playsOf(view, (key) => ahead(t, { t: "key", key }) !== null, now?.marked);
  const held = now === null ? null : { now, view, plays, key: keyNow(plays, now), seat: null, waits: [] };
  const row = (o.screen.view === "encounter" ? o.screen.hand : []).filter((x) => (x.uid as number) === uid).map((x) => ({ ...x, uid }));
  return { card: cardsOf({ terms: null, dawns: null, row, viewOf: (uid) => fallView(engine, s).hand.find((x) => x.card === uid) ?? null, fall: fallView(engine, s), t, given: 0, held, after: null, legal: engine.legal(o), answer: null })[0]!, shown: held?.key ?? null };
}

/** What one drop, or one press with the card up, comes to at a place. */
function put(s: PgState, uid: number, drop: string, by: "drag" | "up", marked: readonly string[] = []): Then & { readonly shown: string | null } {
  const { card, shown } = given(s, uid, { uid, by, over: drop, key: null, marked });
  const f = fallView(engine, s);
  const names = new Set([DROP.stage, DROP.pool, DROP.way("whole"), DROP.way("young"), DROP.done, DROP.rule, DROP.hollow(6), ...namesOf(viewIn(s, uid)), ...f.followers.map((x) => DROP.follower(x.id)), ...f.sources.map((x) => DROP.source(x.card))]);
  const shut = new Set(viewIn(s, uid).full.map(DROP.follower));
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

describe("a card that names something", () => {
  it("is in the pack, and the turn it is tried on has fish, a source and a spent pile", () => {
    const f = fallView(engine, start);
    expect(ASKING.length).toBeGreaterThan(10);
    expect([f.followers.length, f.sources.length, f.kin.length].every((n) => n > 0)).toBe(true);
  });

  for (const id of ASKING)
    for (const tier of [0, 1])
      it(`${id}${tier > 0 ? ", practised," : ""} is played on it by a drag and by presses, with the numbers of that play`, () => {
        const { s, uid } = holding(start, id, tier);
        const t = engine.observe(s).turn!;
        const view = viewIn(s, uid);
        const keys = playsToTry(engine, s, view, { namesOf, playKey });
        expect(keys.length, "it has a play").toBeGreaterThan(0);
        for (const key of keys) {
          const drops = placesTo(view, (k) => ahead(t, { t: "key", key: k }) !== null, key);
          expect(played(s, uid, drops, "up"), `${key} by presses: ${drops.join(", ")}`).toEqual({ key, shown: key });
          // Its first drop on open water leaves a card that may name something up, to say what.
          const stays = drops[0] === DROP.stage && namesOf(view).length > 0;
          expect(played(s, uid, stays ? [DROP.stage, ...drops] : drops, "drag"), `${key} by a drag: ${drops.join(", ")}`).toEqual({ key, shown: key });
        }
      });

  // One Body's second follower was drawn on the first one's back as the card came over it, and was gone from under the press (2026-12-22).
  it("leaves each of hers in its one place while it is held over what it names", () => {
    for (const id of ASKING)
      for (const tier of [0, 1]) {
        const { s, uid } = holding(start, id, tier);
        const view = fallView(engine, s).hand.find((x) => x.card === uid)!;
        for (const key of playsToTry(engine, s, view, { namesOf, playKey })) {
          const figs = boardOf(storeOf(s).getSnapshot().model, { t: "key", key: key as never })!.fish.flatMap((f) => [f.fig, ...f.riders.map((g) => g.fig)]);
          expect(figs.length, `${id}: ${key}`).toBe(new Set(figs).size);
        }
      }
  });

  it("has a place at all it can name while it is up, and at nothing else in the water or among the sources", () => {
    for (const id of ASKING) {
      const { s, uid } = holding(start, id);
      const view = viewIn(s, uid);
      const html = drawnHeld(s, uid);
      const names = new Set([...namesOf(view), ...view.aboard.map(DROP.follower)]);
      const f = fallView(engine, s);
      for (const drop of [...f.followers.map((x) => DROP.follower(x.id)), ...f.kin.map((k) => DROP.foe(k.uid)), ...f.sources.map((x) => DROP.source(x.card)), ...view.aims.cards.map(DROP.card)])
        expect(html.includes(`data-spot="${drop}"`), `${id}: ${drop} is a place of it`).toBe(names.has(drop));
    }
  });
});

describe("a follower that names one as it joins", () => {
  // Regression (2026-12-23): let go on the open water a Sixgill Shark that could be paid for whole came young, and nobody had asked.
  it("is not played by the open water, whole or young: it stays up there till one is pressed", () => {
    const { s, uid } = holding(start, "sixgill_shark");
    const view = viewIn(s, uid);
    const kin = namesOf(view)[0]!;
    expect(put(s, uid, DROP.stage, "drag")).toEqual({ t: "up", marked: [], shown: null });
    expect(put(s, uid, kin, "up")).toMatchObject({ t: "play", key: playKey(uid, [kin]) });
    expect(put(s, uid, DROP.way("young"), "up")).toMatchObject({ t: "play", key: `play:${uid}>young` });
  });

  it("stands pale in the water while it waits, a press on it takes it back, and a card that names nobody has no such thing", () => {
    for (const id of ["cleaner_shrimp", "sixgill_shark", "black_swallower"]) {
      const { s, uid } = holding(start, id);
      const html = drawnHeld(s, uid);
      expect(html, id).toContain("data-ghost=");
      expect(html, id).toContain('data-control="wait-back"');
    }
    const { s, uid } = holding(start, "nip");
    expect(drawnHeld(s, uid)).not.toContain('data-control="wait-back"');
  });
});

describe("a card that takes several things", () => {
  it("goes with those it has at the place that says it is done, as on the open water, and has no such place before it can go", () => {
    const { s, uid } = holding({ inner: new Water({ hunt: "a1-shark", floor: ["krill"], hand: ["nip"] }).state, draft: NO_DRAFT, spending: false }, "no_vacancy");
    const [one, two] = viewIn(s, uid).aims.places.map(DROP.hollow) as [string, string];
    expect(given(s, uid, { uid, by: "up", over: null, key: null, marked: [] }).card.ways.map((way) => way.at)).not.toContain(DROP.done);
    const key = playKey(uid, [one, two]);
    for (const last of [DROP.done, DROP.stage]) for (const by of ["drag", "up"] as const) expect(played(s, uid, [one, two, last], by), `${last} by ${by}`).toEqual({ key, shown: key });
  });
});

describe("one that may come whole or young", () => {
  it("let go on an empty place is up with that place told, and comes as she then says", () => {
    const { s, uid } = holding(start, "wreckfish");
    const place = DROP.hollow(6);
    const then = put(s, uid, place, "drag");
    expect(then).toEqual({ t: "up", marked: [place], shown: null });
    expect(played(s, uid, [place, DROP.way("whole")], "drag").key).toBe(`play:${uid}`);
    expect(played(s, uid, [place, DROP.way("young")], "drag").key).toBe(`play:${uid}>young`);
  });
});

describe("a trick that happens more than once", () => {
  // Played, 2026-12-24: Same Again, then No Vacancy: one mana for a second time that found the place shut, and nothing had said so.
  it("says how often on the card, and is struck through where only the first time does anything, held and played", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["wreckfish"], hand: ["same-again", "no-vacancy", "nip", "krill"] });
    w.s.mana = { glow: 3, drift: 3, heat: 3, any: 3 };
    const often = (s: PgState, held: boolean): Record<string, string> => {
      const o = engine.observe(s);
      const fall = fallView(engine, s);
      const row = o.screen.view === "encounter" ? o.screen.hand.map((x) => ({ ...x, uid: x.uid as number })) : [];
      const viewOf = (uid: number) => fall.hand.find((x) => x.card === uid) ?? null;
      const view = held ? viewOf(row.find((x) => (x.card as string) === "same_again")!.uid)! : null;
      const key = view === null ? null : playKey(view.card);
      const card = view === null ? null : { now: { uid: view.card, by: "drag", over: DROP.stage, key, marked: [] } as HandNow, view, plays: playsOf(view, () => true), key, seat: null, waits: [] };
      const after = key === null ? null : ahead(o.turn!, { t: "key", key })!.now;
      return Object.fromEntries(cardsOf({ terms: null, dawns: null, row, viewOf, fall, t: o.turn!, given: 0, held: card, after, legal: engine.legal(o), answer: null }).flatMap((c, i) => {
        const said = /data-happens="(\d+)"( data-idle)?/.exec(renderToStaticMarkup(createElement("i", null, c.over?.({} as never))));
        return said === null ? [] : [[row[i]!.card as string, `${said[1]}${said[2] === undefined ? "" : " for nothing"}`]];
      }));
    };
    const s: PgState = { inner: w.state, draft: NO_DRAFT, spending: false };
    expect(often(s, false)).toEqual({});
    expect(often(s, true)).toEqual({ no_vacancy: "2 for nothing", nip: "2" });
    const r = engine.step(s, playKey(fallView(engine, s).hand.find((x) => x.name === "Same Again")!.card));
    if (!r.ok) throw new Error(r.reason);
    expect(often(r.state, false)).toEqual({ no_vacancy: "2 for nothing", nip: "2" });
  });
});

describe("a card no play takes", () => {
  // Regression (the player of 2026-12-22): picked up and pressed on a foe, a Nip she could not pay for did nothing; the
  // press opened the foe's page of the rules.
  it("says why where it is pressed on the water, and nothing under it takes the press", () => {
    const { s, uid } = holding(start, "nip");
    const at = structuredClone(s);
    (at.inner as unknown as { screen: { enc: { mech: { fall: { mana: Record<string, number> } } } } }).screen.enc.mech.fall.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
    const html = drawnHeld(at, uid);
    expect(html).toContain(`<div data-refuses="${DROP.stage}"`);
    expect(html).toContain('[data-region="water"] * { pointer-events: none');
    expect(drawnHeld(s, uid)).not.toContain(`<div data-refuses="${DROP.stage}"`);
  });
});

describe("a guest", () => {
  /** The start with `aboard` guests on the first of hers, by playing them there, and the last guest in the hand. */
  const withAboard = (aboard: number): { readonly s: PgState; readonly uid: number; readonly host: number } => {
    let s = start;
    const host = fallView(engine, s).followers.find((f) => f.young === null)!.id;
    for (let i = 0; i < aboard; i++) {
      const h = holding(s, "remora");
      const r = engine.step(h.s, `play:${h.uid}>on=f${host}` as never);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    const h = holding(s, "tongue_louse");
    return { s: h.s, uid: h.uid, host };
  };
  it("is one of the pack's seven, and each can be let go on any of hers with room", () => {
    expect(GUESTS).toHaveLength(7);
    const f = fallView(engine, start);
    for (const id of GUESTS) {
      const { s, uid } = holding(start, id);
      expect([...viewIn(s, uid).aboard].sort(), id).toEqual(f.followers.map((x) => x.id).sort());
    }
  });

  it("has a place at those with room, and none at one that carries two, which says it is full, by a drop and by a press", () => {
    const { s, uid, host } = withAboard(2);
    const view = viewIn(s, uid);
    expect([view.full, view.aboard.includes(host)]).toEqual([[host], false]);
    const html = drawnHeld(s, uid);
    for (const id of view.aboard) expect(html, `${id} takes it`).toContain(`data-spot="${DROP.follower(id)}"`);
    // A press on it went through to the water, and the guest swam off by itself (2026-12-22).
    expect(html).toContain(`<div data-refuses="${DROP.follower(host)}"`);
    expect(put(s, uid, DROP.follower(host), "drag"), "nothing is shown of a play that would not be made").toEqual({ t: "back", why: "Full", shown: null });
  });

  it("rides or swims by where it is let go, so Enter alone never says which", () => {
    const { s, uid, host } = withAboard(1);
    expect(put(s, uid, DROP.follower(host), "drag")).toMatchObject({ t: "play", key: `play:${uid}>on=f${host}` });
    expect(put(s, uid, DROP.stage, "drag")).toMatchObject({ t: "play", key: `play:${uid}` });
    expect(oneKey(given(s, uid, null).card)).toBeNull();
  });
});

describe("a follower on a full floor", () => {
  /** The start with copies of her first follower till no place is free, bodies with no card of their own: a card is one body. */
  const crowded = (): PgState => {
    const inner = structuredClone(start.inner) as unknown as { screen: { enc: { mech: { fall: { followers: { id: number; card: number | null; guests: unknown[] }[] } } } } };
    const { followers } = inner.screen.enc.mech.fall;
    const { floor } = fallView(engine, start);
    for (let id = 900; followers.length < floor; id++) followers.push({ ...structuredClone(followers[0]!), id, card: null, guests: [] });
    return { ...start, inner: inner as unknown as PgState["inner"] };
  };
  // Regression (a stranger, 2026-12-23): "the game chooses WHICH: my Wreckfish that would become a 6/6 this turn."
  it("takes the place of the one it is let go on, by a drop and by a press, and the open water takes it nowhere", () => {
    const { s, uid } = holding(crowded(), "rockfish");
    const hers = fallView(engine, s).followers.map((f) => f.id);
    for (const by of ["drag", "up"] as const) for (const id of hers) expect(put(s, uid, DROP.follower(id), by), `${id} by ${by}`).toMatchObject({ t: "play", key: `play:${uid}>in=f${id}`, shown: `play:${uid}>in=f${id}` });
    expect(put(s, uid, DROP.stage, "drag")).toEqual({ t: "up", marked: [], shown: null });
    const r = engine.step(s, `play:${uid}>in=f${hers[1]}` as never);
    expect(r.ok && fallView(engine, r.state).followers.map((f) => f.id).includes(hers[1]!)).toBe(false);
  });
  it("is held as small between them as over one, and as large as it was lifted where all the water is its one place", () => {
    // Regression (link 57, 2026-12-23): held in the middle of six at rest, the card hid four of those it might take the place of.
    const sizes = ({ s, uid }: ReturnType<typeof holding>) => {
      const view = viewIn(s, uid);
      const size = heldOver({ now: { uid, by: "drag", over: DROP.stage, key: null, marked: [] }, view, plays: playsOf(view, () => true), key: null, seat: null, waits: [] }, false, 100);
      return { water: size(DROP.stage), one: size(DROP.follower(fallView(engine, s).followers[0]!.id)) };
    };
    const full = sizes(holding(crowded(), "rockfish"));
    expect(full.water).toEqual(full.one);
    expect(full.water).not.toBeNull();
    for (const id of ["rockfish", "source_glow"]) expect(sizes(holding(start, id)).water, id).toBeNull();
  });
  it("takes nobody's where there is room, nor of one it goes aboard", () => {
    const free = holding(start, "rockfish");
    expect(viewIn(free.s, free.uid).places).toEqual([]);
    const { s, uid } = holding(crowded(), "remora");
    const { aboard } = viewIn(s, uid);
    expect(aboard.length).toBeGreaterThan(0);
    for (const id of aboard) expect(put(s, uid, DROP.follower(id), "drag")).toMatchObject({ t: "play", key: `play:${uid}>on=f${id}` });
  });
  it("that names somebody too is told the two, and one that may come young is made small first", () => {
    const swallows = holding(crowded(), "black_swallower");
    const [kin, hers] = [viewIn(swallows.s, swallows.uid).aims.foes[0]!, viewIn(swallows.s, swallows.uid).places[0]!];
    const both = { key: `play:${swallows.uid}:e${kin}>in=f${hers}`, shown: `play:${swallows.uid}:e${kin}>in=f${hers}` };
    for (const by of ["drag", "up"] as const) {
      expect(played(swallows.s, swallows.uid, [DROP.foe(kin), DROP.follower(hers)], by)).toEqual(both);
      expect(played(swallows.s, swallows.uid, [DROP.follower(hers), DROP.foe(kin)], by)).toEqual(both);
    }
    // One of hers it names is told first, and is not the one that goes for that.
    const cleans = holding(crowded(), "cleaner_shrimp");
    const [named, place] = viewIn(cleans.s, cleans.uid).places;
    expect(played(cleans.s, cleans.uid, [DROP.follower(named!), DROP.follower(place!)], "drag").key).toBe(`play:${cleans.uid}>in=f${place};f${named}`);
    const young = holding(crowded(), "wreckfish");
    const at = viewIn(young.s, young.uid).places[0]!;
    expect(played(young.s, young.uid, [DROP.way("young"), DROP.follower(at)], "drag").key).toBe(`play:${young.uid}>young;in=f${at}`);
    expect(played(young.s, young.uid, [DROP.follower(at)], "drag").key).toBe(`play:${young.uid}>in=f${at}`);
  });
  it("is asked for by each ghost of the ink that finds none free, before the ink is given", () => {
    const { s, uid } = holding(afterInks(crowded(), 0), "source_drift");
    const fall = fallView(engine, s);
    const arms = giveInk(fall, viewIn(s, uid), [], null);
    expect([inkOf(fall, arms), placesAsked(fall, arms)]).toEqual([null, { given: [], more: 1 }]);
    const id = fall.followers[2]!.id;
    const key = inkOf(fall, givePlace(arms, id))!;
    expect(key).toBe(inkKey([{ card: uid }], [id]));
    const r = engine.step(s, key);
    expect(r.ok && fallView(engine, r.state).followers.map((f) => f.id).includes(id)).toBe(false);
    // With room for it nobody is asked.
    const free = holding(afterInks(start, 0), "source_drift");
    expect(inkOf(fallView(engine, free.s), giveInk(fallView(engine, free.s), viewIn(free.s, free.uid), [], null))).toBe(inkKey([{ card: free.uid }]));
  });
});

describe("a source", () => {
  it("is laid by letting it go on the water, over the mana or on a source that lies there", () => {
    // Regression (2026-12-22): over the mana, where a player carries it first, it went back to the hand without a word.
    const { s, uid } = holding(start, "source_glow");
    for (const drop of [DROP.stage, DROP.pool]) expect(put(s, uid, drop, "drag"), drop).toMatchObject({ t: "play", key: `play:${uid}` });
    expect(oneKey(given(s, uid, null).card), "Enter lays it").toBe(`play:${uid}`);
    expect(put(s, fallView(engine, s).hand.find((x) => x.kind !== "source")!.card, DROP.pool, "drag")).toMatchObject({ t: "back" });
  });
});

describe("the hand beside a card that is held", () => {
  /** The other cards as the page draws them while `key` is held: what each costs, and whether it stands in the dark. */
  const beside = (w: Water, held: string, key: (uid: number) => string): Record<string, { readonly mana: number; readonly dark: boolean }> => {
    const s: PgState = { inner: w.state, draft: NO_DRAFT, spending: false };
    const o = engine.observe(s);
    const fall = fallView(engine, s);
    const viewOf = (uid: number) => fall.hand.find((x) => x.card === uid) ?? null;
    const hand = o.screen.view === "encounter" ? o.screen.hand.map((x) => ({ ...x, uid: x.uid as number })) : [];
    const of = hand.find((x) => (x.card as string) === held)!;
    const now: HandNow = { uid: of.uid, by: "drag", over: DROP.stage, key: null, marked: [] };
    const view = viewOf(of.uid)!;
    const at = key(of.uid) as ActionKey;
    const after = ahead(o.turn!, { t: "key", key: at })!.now;
    const cards = cardsOf({ terms: null, dawns: null, row: hand, viewOf, fall, t: o.turn!, given: 0, held: { now, view, plays: playsOf(view, () => true), key: at, seat: null, waits: [] }, after, legal: engine.legal(o), answer: null });
    return Object.fromEntries(cards.flatMap((c, i) => (c.uid === of.uid ? [] : [[hand[i]!.card as string, { mana: wholeCost(headOfFace(c.face)!.cost!), dark: renderToStaticMarkup(createElement("i", null, c.over?.({} as never))).includes("data-shade") }]])));
  };

  it("wears the price and the light it will have once that one is played", () => {
    // Regression (the first stranger's run, 2026-12-23): two tricks both said 0, and only the first of them was free.
    const w = new Water({ hunt: "a1-shark", hand: ["nip", "scraps", "krill"], keepsakes: ["message-in-a-bottle"] });
    const foe = Number(engine.observe({ inner: w.state, draft: NO_DRAFT, spending: false }).turn!.outcome!.strikes[0]!.foe);
    w.s.mana = { glow: 1, drift: 0, heat: 0, any: 0 };
    expect(beside(w, "nip", (uid) => `play:${uid}:e${foe}`)).toEqual({ scraps: { mana: 1, dark: false }, krill: { mana: 1, dark: false } });
    // "A Moray took the Glow the next one needed."
    expect(beside(w, "krill", (uid) => `play:${uid}`)).toEqual({ nip: { mana: 0, dark: false }, scraps: { mana: 0, dark: false } });
    const third = new Water({ hunt: "a1-shark", floor: ["wreckfish"], hand: ["nip", "scraps", "moray", "krill", "grouper"], keepsakes: ["message-in-a-bottle"] });
    third.s.mana = { glow: 1, drift: 0, heat: 2, any: 0 };
    expect(beside(third, "moray", (uid) => `play:${uid}`)).toEqual({ nip: { mana: 0, dark: false }, scraps: { mana: 0, dark: false }, krill: { mana: 1, dark: true }, grouper: { mana: 2, dark: true } });
    const plain = new Water({ hunt: "a1-shark", hand: ["scraps", "krill"] });
    plain.s.mana = { glow: 1, drift: 0, heat: 0, any: 0 };
    expect(beside(plain, "krill", (uid) => `play:${uid}`)).toEqual({ scraps: { mana: 1, dark: true } });
  });
});

describe("a card that names any number of things", () => {
  it("shows all it has marked while the mouse rests on the one it marked last", () => {
    // Regression (2026-12-24): two places closed by No Vacancy showed one card to draw, and the first of them showed none.
    const w = new Water({ hunt: "a1-shark", floor: ["krill"], hand: ["no-vacancy"] });
    w.s.mana = { glow: 1, drift: 1, heat: 0, any: 0 };
    const s: PgState = { inner: w.state, draft: NO_DRAFT, spending: false };
    const uid = fallView(engine, s).hand[0]!.card;
    const [one, two] = [DROP.hollow(2), DROP.hollow(4)];
    const shown = (over: string | null, marked: readonly string[]) => given(s, uid, { uid, by: "up", over, key: null, marked }).shown;
    expect(shown(one, [])).toBe(shown(null, [one]));
    expect(shown(one, [one])).toBe(shown(null, [one]));
    expect(shown(one, [one])).not.toBeNull();
    expect(shown(two, [one, two])).toBe(shown(null, [one, two]));
    expect(shown(two, [one, two])).not.toBe(shown(null, [one]));
  });
});

describe("the card that crosses out the hunter's own rule", () => {
  const cardIn = (w: Water, name: string) => fallView(engine, stateIn(w)).hand.find((x) => x.name === name)!;
  const stateIn = (w: Water): PgState => ({ inner: w.state, draft: NO_DRAFT, spending: false });
  /** What the rule on the plate says of itself, with the card held or with none. */
  const rule = (w: Water, held: boolean): string | null => {
    const html = held ? drawnHeld(stateIn(w), cardIn(w, "Says Who?").card) : drawn(stateIn(w));
    const tag = /<span[^>]*data-region="own-rule"[^>]*>/.exec(html)?.[0];
    return tag === undefined ? null : ["takes", "crossed"].filter((x) => tag.includes(`data-${x}=""`)).join(" ");
  };
  const says = (w: Water): string => given(stateIn(w), cardIn(w, "Says Who?").card, null).card.rule ?? "";
  // The ring's sign; a boss's sentence in words.
  for (const hunt of ["a1-humpback", "boss-2d"]) {
    it(`lights it while it is held, and it is crossed out for the round: ${hunt}`, () => {
      const w = new Water({ hunt, hand: ["says-who", "says-who"] }).end();
      expect([rule(w, false), rule(w, true)]).toEqual(["", "takes"]);
      w.cast("says-who");
      expect(cardIn(w, "Says Who?").hushes).toBe("already");
      expect([rule(w, false), rule(w, true)]).toEqual(["crossed", "crossed"]);
      expect(rule(w.end(), false)).toBe("");
    });
  }
  it("lights nothing where there is nothing to cross out, and says why in the hand", () => {
    const told = new Water({ hunt: "a1-gannets", hand: ["says-who"] });
    expect(rule(told, true)).toBe("");
    expect(says(told)).toContain("only tells of its turns");
    const awake = new Water({ hunt: "a2-seal", hand: ["says-who", "hot-plume"], food: 2 });
    expect([rule(awake, true), says(awake)]).toEqual(["takes", expect.not.stringContaining("cross out")]);
    awake.cast("hot-plume");
    expect(rule(awake, true)).toBeNull();
    expect(says(awake)).toContain("has come already");
  });
});
