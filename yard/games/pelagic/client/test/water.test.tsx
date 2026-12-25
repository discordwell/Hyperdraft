// The water of a fight (board/): where a fish let go goes, who stands where, what covers what, and which turn's numbers are
// on the page. The owner, 2026-12-21: "all the kin should be below the hunter, unless they are defending it ... I simply see
// a single box, I place my guys in the box, and the defenders move to block them ... Move the attacker around in the attack
// zone and the interception line stays." The numbers themselves are held to the engine by after.test.tsx. The states are
// the sim's own fights, and crowds made from them. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/water.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ActionKey, DesignBox, GameShape, Input } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { strikesOn } from "../../mechanics/fall/block.ts";
import { fallOf } from "../../mechanics/state.ts";
import type { Given } from "../../test/helpers/water.ts";
import { edit } from "../../test/helpers/fight.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { clearOf } from "../board/clear.ts";
import { placeAt, refusedAt } from "../board/hold.ts";
import { REFUSED, live } from "../board/live.ts";
import type { Measure, Pt } from "../board/measure.ts";
import { cornerRoom } from "../frame.ts";
import { along, letter, lifeBox, lifeLeft, measureOf, plateH, plateWide, stagesAt, nearWay } from "../board/measure.ts";
import { nextTags, overHer, restPins, seenAt } from "../board/pins.ts";
import { COLOURS, orbsAt, signsAt } from "../board/ink/painter.ts";
import { slotsAt, slotsBox } from "../board/ink/skin-arms.ts";
import { Scene } from "../board/scene.ts";
import { markAt, markSize, platesAt, ruleAt, stingCorners } from "../board/stings.ts";
import { INKED, atTheTop, attackers, berth, fishScale, fishSize, folds, ghostsAt, giveSeat, guardSpot, hangs, homes, hunterTag, inkedAt, kinSize, nextWays, openPlaces, pastAt, placesOfSix, restOf, roomIn, tallOf, tires } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import { Fight, fightKeys } from "../fight.tsx";
import client from "../index.tsx";
import type { Model, Msg, OrderChoice, PgObs, PgState, Shape } from "../shape.tsx";
import { DROP, FIG, KEY, VALUE, mechOf } from "../shape.tsx";
import { colourInk, givePlace, giveInk, inkKey, inkOf, inkSoFar, placesAsked } from "../play.ts";
import { isHunter, layoutFor } from "../table.tsx";
import { NO_DRAFT, idleInk, orderOf, putAt, sameOrder } from "../turn.tsx";

const start = (seed: number): PgState => engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);

/** The states of runs the sim's players play, and each END TURN with the state it leads to. */
function playOf(seed: number, bot: BotKind, cap: number): { readonly s: PgState; readonly key: string; readonly next: PgState }[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  const out: { s: PgState; key: string; next: PgState }[] = [];
  let s = start(seed);
  while (out.length < cap) {
    const keys = player.next(s);
    if (keys.length === 0) return out;
    for (const key of keys) {
      const r = engine.step(s, key);
      if (!r.ok) return out;
      out.push({ s, key, next: r.state });
      s = r.state;
      if (engine.ended(r.log) !== null) return out;
    }
  }
  return out;
}

const steps = [playOf(1, "greedy", 400), playOf(2, "greedy", 400), playOf(5, "random", 300)].flat();
const turns = steps.map((x) => x.s).filter((s) => !s.spending && engine.observe(s).turn !== null);

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
};
const DESK = boxOf(1728, 934, "desk");

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}
/** What a thing makes of another, made once: the same water is read here at nine sizes and more. */
const once = <K extends object, V>(make: (k: K) => V): ((k: K) => V) => {
  const made = new WeakMap<K, V>();
  return (k) => { if (!made.has(k)) made.set(k, make(k)); return made.get(k)!; };
};
const modelOf = once((s: PgState): Model => storeOf(s).getSnapshot().model);
const htmlOf = (m: Model, store: Store<Shape>, box = DESK): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { model: m, send: () => null, box }))));

const boardOnce = once((m: Model): Board => boardOf(m)!);
/** The board as the page draws it at a box, with its measures. */
function at(m: Model, box = DESK): { readonly b: Board; readonly u: Measure } {
  const b = boardOnce(m);
  return { b, u: measureOf(layoutFor(m, box)!.stage, box.form === "phone", tallOf(b.hunter)) };
}

const FISH = ["grouper", "rockfish", "moray", "krill", "sea-cucumber", "goatfish"];
const withKin = turns.filter((s) => (engine.observe(s).screen as { readonly enemies?: readonly { readonly enemy: string }[] }).enemies?.some((e) => !isHunter(e as never)) === true);
/** Six kin beside whom the hunter opens with. Carmine opens with two of a pack of six, and no more come to him: he has six in all. */
const kinBeside = (hunt: string, act: number): string[] => Array.from({ length: hunt === "boss-3" ? 4 : 6 }, (_, i) => `kin-${["squid", "thread", "isopod", "light"][i % 4]}-${act}`);
/** Full water: her six fish and six kin beside a hunter of each act. */
const crowds = ([["a1-long", 1], ["a1-shark", 1], ["boss-1", 1], ["a2-fangtooth", 2], ["boss-2", 2], ["a3-spider", 3], ["boss-3", 3]] as const).map(([hunt, act]): PgState =>
  ({ inner: new Water({ hunt, floor: FISH, hand: ["nip", "krill"], kin: kinBeside(hunt, act), food: 4 }).state, draft: NO_DRAFT, spending: false }));

/** The same water with two guests on each of three of hers, the biggest and the smallest among them. */
const laden = crowds.map((_, i): PgState => {
  const [hunt, act] = ([["a1-long", 1], ["a1-shark", 1], ["boss-1", 1], ["a2-fangtooth", 2], ["boss-2", 2], ["a3-spider", 3], ["boss-3", 3]] as const)[i]!;
  const guests = ["remora", "tongue-louse", "pilotfish", "fire-urchin", "pearlfish", "cloak-anemone"];
  const w = new Water({ hunt, floor: FISH, hand: guests, kin: kinBeside(hunt, act), food: 4 });
  for (const [k, g] of guests.entries()) w.board([FISH[0]!, FISH[2]!, FISH[3]!][k % 3]!, g);
  return { inner: w.state, draft: NO_DRAFT, spending: false };
});

/** A kin of the sim's, for a board that has none. */
const spare = boardOf(modelOf(withKin[0]!))!.kin[0]!;

/** Every fish given an order, by turns among those it may take. */
/** Auntie Glim with her light about to go out by a strike: hers are five in that turn, with two of her kin's. */
const inDark = ((): PgState => {
  const w = new Water({ hunt: "boss-2", floor: ["grouper^9", ...FISH.slice(1)], health: 90, food: 4 });
  return { inner: w.state, draft: { ...NO_DRAFT, orders: [{ follower: w.follower("grouper").id, kind: "s" }] }, spending: false };
})();

function spread(s: PgState, by: number): PgState {
  let q = s;
  for (const [i, f] of mechOf(engine.observe(s))!.fall.followers.entries()) {
    const ways = (engine.observe(q).turn!.choices[f.id] ?? []).filter((c) => c.key !== null);
    const r = engine.step(q, ways[(i * by) % ways.length]!.key!);
    if (r.ok) q = r.state;
  }
  return q;
}

const doing = (b: Board, fig: string): string => b.fish.find((f) => f.fig === fig)?.order.kind ?? b.kin.find((k) => k.fig === fig)?.does ?? "";

describe("the food a strike will drop", () => {
  it("stands on every strike that reaches Maren, a kin's as the hunter's", () => {
    // Regression (the lead, 2026-12-24): with Chum kept the hunter's strike showed its food and the squid's none, though END TURN counted both.
    const w = new Water({ hunt: "a1-tiger", floor: ["wreckfish"], hand: ["chum"], kin: ["kin-squid-1", "kin-isopod-1"] }).cast("chum");
    const s: PgState = { inner: w.state, draft: NO_DRAFT, spending: false };
    const { b } = at(modelOf(s));
    const each = b.lanes.filter((l) => l.comes && !l.hidden && l.reaches > 0);
    expect(each.some((l) => l.foe !== b.hunter!.uid)).toBe(true);
    const html = htmlOf(modelOf(s), storeOf(s));
    for (const l of each) expect(html, String(l.ref)).toContain(`data-bait="${b.bait.each * l.reaches}" data-bait-of="${l.ref}"`);
  });
});

describe("a keepsake that heals her as her turn ends", () => {
  it("shows by how much on her line, less for each mana she spends", () => {
    // Regression (a stranger, 2026-12-24): strikes of 6 and 11 were told as 13, then as 14, and what made the difference was nowhere.
    const w = new Water({ hunt: "a1-tiger", hand: ["krill"], keepsakes: ["sailors-ledger"], mana: { any: 5 } });
    w.state.run.hp -= 30;
    const heals = (): number | undefined => boardOf(modelOf({ inner: w.state, draft: NO_DRAFT, spending: false }))!.heals.get("sailors_ledger");
    const was = heals()!;
    expect(was).toBe(5);
    expect(htmlOf(modelOf({ inner: w.state, draft: NO_DRAFT, spending: false }), storeOf({ inner: w.state, draft: NO_DRAFT, spending: false }))).toContain(`data-heals="${was}"`);
    w.cast("krill");
    expect(heals()).toBe(4);
  });
});

describe("a fish let go", () => {
  it("takes the order of the place it is over, and no order the engine refuses it", () => {
    const met = new Map<string, number>();
    let refused = 0;
    for (const s of turns.filter((_, i) => i % 7 === 0)) {
      const m = modelOf(s);
      const { b, u } = at(m);
      const t = engine.observe(s).turn!;
      const scene = new Scene(b, u, new Map());
      scene.may = (fish, o) => (t.choices[fish] ?? []).some((c) => c.key !== null && sameOrder(c.order, o));
      scene.settle();
      for (const f of b.fish) {
        const places: (readonly [OrderChoice, Pt])[] = [
          // One that goes for a part of the hunter goes for that one still, where it is only moved about before them.
          [f.order.kind === "s" && f.order.at !== undefined ? { kind: "s", at: f.order.at } : { kind: "s" }, { x: u.zone.cx, y: u.zone.cy }],
          [{ kind: "w" }, u.wait],
          [{ kind: "e" }, { x: u.food.x - 80, y: u.food.y }],
          [{ kind: "e" }, { x: u.food.x + 80, y: u.food.y }],
          ...[...scene.lanes.values()].filter((l) => !l.way.lane.hidden && l.way.lane.comes).map((l): readonly [OrderChoice, Pt] => [{ kind: "g", guards: l.way.lane.ref }, guardSpot(l.way, 0, 1, u)]),
        ];
        for (const [order, p] of places) {
          // Where two strikes cross in the very place, one that is on the other holds it.
          if (order.kind === "g" && [...scene.lanes.values()].some((l) => l.way.lane.ref !== order.guards && sameOrder(f.order, { kind: "g", guards: l.way.lane.ref }) && nearWay(l.way.way, p) <= 6)) continue;
          const got = placeAt(scene, p, f, f.order);
          const may = sameOrder(f.order, order) || scene.may(f.id, order);
          if (may) {
            expect(got?.order, `${f.name} at ${DROP.place(order)}, ${b.hunter?.name} with ${b.kin.length} beside it, places ${places.map(([o, q]) => `${DROP.place(o)} ${Math.round(q.x)},${Math.round(q.y)}`).join(" ")}`).toEqual(order);
            met.set(order.kind, (met.get(order.kind) ?? 0) + 1);
          } else {
            refused++;
            // No order it may not take; over the seabed, the one thing it can do there.
            if (got !== null) expect(sameOrder(got.order, f.order) || scene.may(f.id, got.order), `${f.name} at ${DROP.place(order)}`).toBe(true);
          }
        }
      }
    }
    for (const k of ["s", "w", "e", "g"]) expect(met.get(k) ?? 0, k).toBeGreaterThan(20);
    expect(refused).toBeGreaterThan(20);
  });

  it("takes each strike's place at the middle of it, however close they lie and whichever it comes from", () => {
    // Regression (Auntie Glim's five strikes in the dark and two of her kin's, 2026-12-23): put on the fourth it guarded the third.
    for (const box of [DESK, boxOf(1024, 768, "desk"), boxOf(844, 390, "phone")]) {
      const { b, u } = at(modelOf(inDark), box);
      const scene = new Scene(b, u, new Map());
      scene.may = () => true;
      scene.settle();
      const ways = [...scene.lanes.values()].map((l) => l.way);
      expect(ways.length).toBeGreaterThan(6);
      const f = b.fish.find((x) => x.order.kind === "w")!;
      for (const from of ways) for (const to of ways)
        expect(placeAt(scene, guardSpot(to, 0, 1, u), f, { kind: "g", guards: from.lane.ref })?.order, `from ${from.lane.ref} to ${to.lane.ref}`).toEqual({ kind: "g", guards: to.lane.ref });
    }
  });

  it("is not lost by reaching for it: one that stirs on its own on a first turn stays under the pointer that meets it", () => {
    // Regression (2026-12-22): met on its way, a stirring fish swam home from under the pointer, and the press took up nothing.
    let met = 0;
    for (const s of turns.filter((_, i) => i % 9 === 0)) {
      const { b, u } = at(modelOf(s));
      const waits = b.fish.filter((f) => f.order.kind === "w");
      if (waits.length === 0 || waits.length !== b.fish.length || waits.some((f) => f.pulled !== null)) continue;
      const scene = new Scene({ ...b, turn: 1 }, u, new Map());
      scene.settle();
      for (let i = 0; i < 60 * 12; i++) {
        scene.step(1 / 60);
        if (scene.nudge.id !== null && scene.nudge.k > 0.35) break;
      }
      const f = waits.find((x) => x.id === scene.nudge.id);
      if (f === undefined) continue;
      const a = scene.actor(f.fig)!;
      const pointer = { x: a.x, y: a.y };
      scene.hover = f.id;
      for (let i = 0; i < 60; i++) {
        scene.step(1 / 60);
        expect(Math.abs(a.x - pointer.x), `${f.name} across`).toBeLessThan(a.w * 0.5);
        expect(Math.abs(a.y - pointer.y), `${f.name} down`).toBeLessThan(a.h * 0.5);
      }
      met++;
    }
    expect(met).toBeGreaterThan(3);
  });

  it("is given by a letter too: its number takes it up, and each place's letter puts it there, a guard round every strike in turn", () => {
    let given = 0;
    for (const s of turns.filter((_, i) => i % 9 === 0)) {
      const m = modelOf(s);
      const t = engine.observe(s).turn!;
      const fish = mechOf(m.obs)!.fall.followers;
      const press = (key: string, model: Model): Input<Msg> | null => {
        let sent: Input<Msg> | null = null;
        fightKeys!({ key, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, model, (x) => void (sent = x));
        return sent;
      };
      fish.forEach((f, i) => {
        expect(press(String(i + 1), m)).toEqual({ kind: "local", msg: { t: "pick", follower: f.id } });
        const picked: Model = { ...m, local: { ...m.local, pick: f.id } };
        for (const [letter_, kind] of [["a", "s"], ["w", "w"], ["e", "e"], ["g", "g"]] as const) {
          // One that may strike or eat and still guard keeps what it does as a guard is put to it; and doing both, the letter of the one again leaves the other, as W leaves the guard.
          const has = orderOf(t.draft, f.id), alone: OrderChoice | null = has.kind === "g" || has.guards === undefined ? null : kind === "g" ? { kind: has.kind } : has.kind === kind || kind === "w" ? { kind: "g", guards: has.guards } : null;
          const ways = t.choices[f.id]!.filter((c) => c.key !== null && (c.order.kind === kind || (kind === "g" && c.order.guards !== undefined) || (alone !== null && sameOrder(c.order, alone))));
          const got = press(letter_, picked);
          if (ways.length === 0) expect(got).toBeNull();
          else {
            expect(ways.map((c) => c.key)).toContain((got as unknown as { key: string }).key);
            given++;
          }
        }
        // G again and again meets every strike it may guard, and of one that does something besides, once round, no strike.
        const guards = t.choices[f.id]!.filter((c) => c.order.kind === "g" && c.key !== null).map((c) => c.key as string);
        if (guards.length === 0) return;
        const seen = new Set<string>();
        let q = s;
        for (let n = 0; n <= guards.length; n++) {
          const key = (press("g", { ...modelOf(q), local: { ...m.local, pick: f.id } }) as unknown as { key: string }).key;
          seen.add(key);
          const r = engine.step(q, key as never);
          if (r.ok) q = r.state;
        }
        const strikesOf = (keys: Iterable<string>): string[] => [...new Set([...keys].flatMap((key) => key.split(">").slice(1)))].sort();
        expect(strikesOf(seen)).toEqual(strikesOf(guards));
      });
    }
    expect(given).toBeGreaterThan(40);
  });
});

describe("a fish held where it may not act", () => {
  it("is told why: it is new, tired, eats nothing, or there is nothing to eat; and never where it may act", () => {
    // Regression (Pelagic's screen, 2026-12-22): a fish let go where it may not act swam home without a word. A tired one still did (2026-12-24), or was told of food it could not have eaten.
    const met = new Map<string, number>();
    // None of them may have a tired one.
    const tired: PgState = { inner: edit(game, new Water({ hunt: "a1-shark", floor: ["rockfish"], food: 2 }).state, (es) => void (fallOf(es)!.followers[0]!.tapped = true)), draft: NO_DRAFT, spending: false };
    for (const s of [tired, ...turns.filter((_, i) => i % 5 === 0)]) {
      const { b, u } = at(modelOf(s));
      const t = engine.observe(s).turn!;
      const scene = new Scene(b, u, new Map());
      scene.may = (fish, o) => (t.choices[fish] ?? []).some((c) => c.key !== null && sameOrder(c.order, o));
      scene.settle();
      for (const f of b.fish) {
        const say = (p: Pt): string | null => refusedAt(scene, p, f);
        const no = (why: string | null, want: string | null, where: string): void => {
          expect(why, `${f.name} ${where}`).toBe(want);
          if (want !== null) met.set(want, (met.get(want) ?? 0) + 1);
        };
        const idle = f.fresh ? "new" : f.tapped ? "tired" : null;
        no(say({ x: u.zone.cx, y: u.zone.cy }), idle, "over the attack");
        const feeds = f.order.kind === "e" || scene.may(f.id, { kind: "e" });
        no(say({ x: u.food.x - 80, y: u.food.y }), !f.view.eats ? "never" : (idle ?? (feeds ? null : "empty")), "over the seabed");
        no(say(u.wait), null, "behind Maren");
        for (const l of scene.lanes.values()) {
          const p = along(l.way.way, l.way.way.len * 0.6);
          if (!f.tapped) no(say(p), null, "before a strike");
        }
        // Regression (a stranger, 2026-12-24): on a hunt's first turn he led two fry into the strikes of the next, and nothing said a word.
        if (scene.lanes.size === 0) for (const l of scene.next.values()) no(say(along(l.way, l.way.len * 0.6)), "ahead", "before a strike of the next turn");
        if (scene.lanes.size === 0) for (const l of scene.next.values()) { const p = along(l.way, l.way.len * 0.6); no(say({ x: p.x, y: p.y + l.wide * 0.5 + 10 }), "ahead", "with its back on a strike of the next turn"); }
      }
    }
    for (const why of ["never", "new", "tired", "empty", "ahead"]) expect(met.get(why) ?? 0, why).toBeGreaterThan(0);
  });

  it("says it on the page as it is let go, and takes no other order on its way there", () => {
    // Regression (2026-12-22, the same day's play): carried over a kin's strike to a place that refuses it, it was told so,
    // and let go it stood guard against the kin's.
    const s = turns.find((q) => mechOf(engine.observe(q))!.fall.followers.some((f) => f.isNew && !f.ready))!;
    const { b: real, u } = at(modelOf(s));
    const kin = { ref: 77, foe: 77, fig: "e77", amount: 2, times: 1, flags: [], comes: true, lands: 2, reaches: 2, guards: [], hidden: false, tapped: false } as unknown as Board["lanes"][number];
    const b: Board = { ...real, kin: [{ ...(real.kin[0] ?? spare), uid: 77, fig: "e77", does: "strike", tapped: false, holds: null } as Board["kin"][number]], lanes: [kin] };
    const may = (_: number, o: OrderChoice): boolean => o.kind === "g" && o.guards === 77;
    live.show(b, u, may, (_, place) => place);
    live.scene!.settle();
    const way = live.scene!.lanes.get(77)!.way.way;
    const f = b.fish.find((x) => x.fresh)!;
    live.take(f.id, null, { touch: false, stuck: false });
    live.carry(along(way, way.len * 0.4));
    expect(live.held()).toEqual({ t: "fish", follower: f.id, order: { kind: "g", guards: 77 } });
    // The page draws the turn as it would stand with the fish there.
    live.show({ ...b, fish: b.fish.map((x) => (x.id === f.id ? { ...x, order: { kind: "g", guards: 77 } } : x)) }, u, may, (_, place) => place);
    live.carry({ x: u.zone.cx, y: u.zone.cy });
    expect(live.said()).toBeNull();
    expect(live.drop()?.order).toEqual(f.order);
    expect(live.said()?.text).toBe(REFUSED.new);
    live.leave();
  });

  it("goes home from clear water, whatever place it passed last", () => {
    // Regression (by finger, 2026-12-24): led over the food and on into clear water, it ate as it was let go there.
    const s = turns.find((q) => mechOf(engine.observe(q))!.fall.followers.some((f) => f.ready && f.eats))!;
    const { b: real, u } = at(modelOf(s), boxOf(844, 390, "phone"));
    const b: Board = { ...real, food: { ...real.food, now: 4 } };
    live.show(b, u, () => true, (_, place) => place);
    live.scene!.settle();
    const f = b.fish.find((x) => !x.fresh && x.view.eats && x.order.kind !== "e")!;
    live.take(f.id, null, { touch: true, stuck: false });
    live.carry({ x: u.food.x - 80, y: u.food.y });
    expect(live.held()).toEqual({ t: "fish", follower: f.id, order: { kind: "e" } });
    live.carry({ x: u.W - 60, y: u.food.y - 60 });
    expect(live.held()).toEqual({ t: "fish", follower: f.id, order: f.order });
    expect(live.drop()?.order).toEqual(f.order);
    live.leave();
  });

  it("says it of each place it is led over, a new one's Rise in the hand too", async () => {
    // Regression (a stranger, 2026-12-23): "I dragged a Moray that joined THIS turn down to my hand: she stays, no message." Over the seabed on her way it was refused already.
    const { b: real, u } = at(modelOf(turns.find((q) => mechOf(engine.observe(q))!.fall.followers.some((f) => f.isNew && !f.ready))!));
    const why = "it is new: it can rise from your next turn";
    const b: Board = { ...real, fish: real.fish.map((f) => (f.fresh ? { ...f, rise: { can: false, why, costs: 0, body: null } as unknown as NonNullable<typeof f.rise> } : f)) };
    live.show(b, u, () => false, (_, place) => place);
    live.scene!.settle();
    live.take(b.fish.find((x) => x.fresh)!.id, null, { touch: false, stuck: false });
    live.carry({ x: u.food.x - 80, y: u.food.y });
    live.carry({ x: u.food.x - 80, y: u.H + 70 });
    await new Promise((done) => setTimeout(done, 400));
    expect(live.said()?.text).toBe("It is new: it can rise from your next turn");
    live.drop(true);
    live.leave();
  });

  it("says it over the hand of one that has no Rise, of a tired one before a strike, and for a key as for a hand", () => {
    // Regression (2026-12-24, by mouse): a Rockfish dragged down into the hand swam back without a word, and so did a tired one led before a strike; no letter that was refused said why.
    const w = new Water({ hunt: "a1-first-stragglers", floor: ["moray", "rockfish"], food: 3 });
    w.follower("moray").tapped = true;
    const m = modelOf({ inner: w.state, draft: NO_DRAFT, spending: false });
    const { b, u } = at(m);
    const t = engine.observe({ inner: w.state, draft: NO_DRAFT, spending: false }).turn!;
    live.show(b, u, (fish, o) => (t.choices[fish] ?? []).some((c) => c.key !== null && sameOrder(c.order, o)), (_, place) => place);
    live.scene!.settle();
    const [moray, rockfish] = [w.follower("moray").id, w.follower("rockfish").id];
    const way = [...live.scene!.lanes.values()][0]!.way.way;
    const hand = { x: u.food.x - 80, y: u.H + 70 };
    const tired = "It is tired this turn";
    for (const [id, to, why] of [[rockfish, hand, REFUSED.stays], [moray, hand, tired], [moray, along(way, way.len * 0.4), REFUSED.tired], [moray, { x: u.zone.cx, y: u.zone.cy }, REFUSED.tired]] as const) {
      live.take(id, null, { touch: false, stuck: false });
      live.carry(to);
      expect(live.drop()?.order).toEqual({ kind: "w" });
      expect(live.said()?.text).toBe(why);
    }
    for (const [id, key, why] of [[rockfish, "r", REFUSED.stays], [moray, "r", tired], [moray, "a", REFUSED.tired], [moray, "e", REFUSED.tired], [moray, "g", REFUSED.tired], [rockfish, "a", undefined]] as const) {
      live.hush();
      const sent: Input<Msg>[] = [];
      fightKeys!({ key, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, { ...m, local: { ...m.local, pick: id } }, (x) => void sent.push(x));
      expect(live.said()?.text, `${key} for ${id}`).toBe(why);
      expect(sent.length > 0, `${key} for ${id}`).toBe(why === undefined);
    }
    live.leave();
  });

  it("goes as the fish is led away, however long it was held there, and with the next press once it is let go", async () => {
    // Regression (a stranger, 2026-12-23): "Nothing to eat yet: what dies leaves food" stood on through two more cards.
    const window = new EventTarget();
    vi.stubGlobal("window", window);
    const { b, u } = at(modelOf(turns.find((q) => mechOf(engine.observe(q))!.fall.followers.some((f) => f.ready && f.eats))!));
    const food = { x: u.food.x - 80, y: u.food.y };
    live.show({ ...b, food: { ...b.food, now: 0 } }, u, () => false, (_, place) => place);
    live.scene!.settle();
    live.take(b.fish.find((x) => !x.fresh && x.view.eats && x.order.kind !== "e")!.id, null, { touch: false, stuck: false });
    live.carry(food);
    await new Promise((done) => setTimeout(done, 400));
    expect(live.said()?.text).toBe(REFUSED.empty);
    for (let i = 0; i < 60; i++) live.scene!.step(1 / 60);
    live.carry(u.wait);
    expect(live.said()).toBeNull();
    live.carry(food);
    live.drop();
    expect(live.said()?.text).toBe(REFUSED.empty);
    window.dispatchEvent(new Event("pointerdown"));
    expect(live.said()).toBeNull();
    live.leave();
    vi.unstubAllGlobals();
  });

  it("is told so clear of everyone who rests or swims there, on a desk and a phone", () => {
    // Regression (the same stranger): it lay over a resting follower.
    for (const [w, h, form] of [[1728, 934, "desk"], [844, 390, "phone"]] as const)
      for (const s of turns.filter((_, i) => i % 5 === 0)) {
        const { b, u } = at(modelOf(s), boxOf(w, h, form));
        const taken = seenAt(b, u, restOf(b, u, new Map()));
        const size = form === "desk" ? { w: 390, h: 38 } : { w: 330, h: 30 };
        const p = clearOf({ x: (u.food.x - 80) * u.k - size.w / 2, y: (u.food.y - 58) * u.k - size.h, ...size }, taken, { x: 6, y: 2, w: u.W * u.k - 12, h: u.H * u.k - 4 });
        for (const t of taken) expect(p.x < t.x + t.w && t.x < p.x + size.w && p.y < t.y + t.h && t.y < p.y + size.h, `${form}, ${b.fish.map((f) => f.name).join(" ")}`).toBe(false);
      }
  });
});

describe("the page with a fish picked up", () => {
  it("offers every place it may go as a control that sends its order, and nothing it may not", () => {
    let offered = 0;
    for (const s of turns.filter((_, i) => i % 11 === 0)) {
      const store = storeOf(s);
      const t = engine.observe(s).turn!;
      for (const id of Object.keys(t.choices).map(Number)) {
        store.send({ kind: "local", msg: { t: "pick", follower: id } });
        const html = htmlOf(store.getSnapshot().model, store);
        const now = orderOf(t.draft, id);
        for (const c of t.choices[id]!) {
          // One that strikes or eats and guards besides is put at each in turn, and keeps the one it had (turn.tsx `putAt`).
          if (c.order.kind !== "g" && c.order.guards !== undefined) continue;
          const put = putAt(t, id, c.order);
          const drawn = html.includes(`data-action-key="${KEY.order(id, put).replace(">", "&gt;")}"`);
          expect(drawn, `${id} ${KEY.order(id, c.order)}`).toBe(c.key !== null && !sameOrder(put, now));
          if (drawn) offered++;
        }
        store.send({ kind: "local", msg: { t: "pick", follower: null } });
      }
    }
    expect(offered).toBeGreaterThan(50);
  });
});

describe("where everyone stands", () => {
  it("keeps every kin below its hunter's life, but one that defends, which stands before him in the attackers' water", () => {
    let defends = 0;
    for (const s of [...withKin.filter((_, i) => i % 5 === 0), ...crowds].flatMap((q) => [q, spread(q, 0), spread(q, 1), spread(q, 3)])) {
      const { b, u } = at(modelOf(s));
      const rest = restOf(b, u, new Map());
      for (const k of b.kin) {
        const p = rest.figures.get(k.fig)!;
        if (k.holds === null) expect(p.y - p.h / 2, `${k.name} waits below`).toBeGreaterThan(u.hunterBar.y - 30);
        else {
          defends++;
          expect(p.x, `${k.name} defends before him`).toBeLessThan(u.hunter.x - 120);
          expect(p.x).toBeGreaterThan(rest.figures.get(FIG.follower(k.holds.fish))!.x);
          expect(p.y).toBeLessThan(u.zone.b + 30);
        }
      }
    }
    expect(defends).toBeGreaterThan(10);
  });

  it("crosses no defender's line with another in a crowd, six attackers against five defenders among them", () => {
    // A line runs straight from the kin to its catch once everyone rests: two cross only where their ends change order.
    let lines = 0;
    let most = 0;
    for (const s of crowds) for (const by of [0, 1]) {
      let q = s;
      for (const f of mechOf(engine.observe(s))!.fall.followers) {
        const c = engine.observe(q).turn!.choices[f.id]!.find((x) => x.order.kind === "s" && x.key !== null);
        const r = c === undefined ? null : engine.step(q, c.key!);
        if (r !== null && r.ok) q = r.state;
      }
      const { b, u } = at(modelOf(q));
      const spots = new Map(b.fish.map((f, i) => [f.id, { x: ((i * 7 + by * 3) % 5) / 4, y: ((i * 3 + by) % 6) / 5, side: 1 as const, at: i }]));
      const rest = restOf(b, u, spots);
      const held = b.kin.filter((k) => k.holds !== null).map((k) => ({ a: rest.figures.get(FIG.follower(k.holds!.fish))!, z: rest.figures.get(k.fig)! }));
      if (b.fish.filter((f) => f.order.kind === "s").length < 4) continue;
      most = Math.max(most, held.length);
      for (let i = 0; i < held.length; i++) for (let j = i + 1; j < held.length; j++) {
        lines++;
        expect(Math.sign(held[i]!.a.y - held[j]!.a.y), "in the same order at both ends").toBe(Math.sign(held[i]!.z.y - held[j]!.z.y));
      }
    }
    expect(lines).toBeGreaterThan(3);
    expect(most).toBeGreaterThanOrEqual(2);
  });

  it("brings each defender right up to its catch in a crowd, and lays no attacker over another", () => {
    // Regression (Pelagic's screen, 2026-12-22): six attackers against four defenders were a knot of lines across half the
    // water, and three big fish let go in the middle of the area lay on one another with room all round.
    let pairs = 0;
    for (const s of crowds) {
      let q = s;
      for (const f of mechOf(engine.observe(s))!.fall.followers) {
        const c = engine.observe(q).turn!.choices[f.id]!.find((x) => x.order.kind === "s" && x.key !== null);
        const r = c === undefined ? null : engine.step(q, c.key!);
        if (r !== null && r.ok) q = r.state;
      }
      const { b, u } = at(modelOf(q));
      if (b.fish.filter((f) => f.order.kind === "s").length < 4) continue;
      const rest = restOf(b, u, new Map());
      for (const k of b.kin) if (k.holds !== null) {
        const f = b.fish.find((x) => x.id === k.holds!.fish)!;
        const a = rest.figures.get(f.fig)!;
        const z = rest.figures.get(k.fig)!;
        const gap = z.x - a.x - ((fishSize(f).w * fishScale(f) + kinSize(k).w) * rest.packed.get(f.id)!.s) / 2;
        expect(gap, `${k.name} beside ${f.name}`).toBeGreaterThan(8);
        // Further only by what a small one's numbers are wider than it is, with what is added to its strike.
        expect(gap, `${k.name} beside ${f.name}`).toBeLessThan(75);
        expect(Math.abs(z.y - a.y)).toBeLessThan(12);
        pairs++;
      }
      // Two or three let go at one point.
      for (const n of [2, 3]) {
        const some = b.fish.filter((f) => f.order.kind === "s").slice(0, n);
        const put = attackers(some, new Map(some.map((f, i) => [f.id, { x: 0.5, y: 0.5, side: 1 as const, at: i + 1 }])), u, null, { by: new Map(), arms: 0, end: Infinity });
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const [p, z] = [some[i]!, some[j]!];
          const wide = (fishSize(p).w * fishScale(p) + fishSize(z).w * fishScale(z)) / 2;
          const high = (fishSize(p).h * fishScale(p) + fishSize(z).h * fishScale(z)) / 2;
          const a = put.get(p.id)!;
          const c = put.get(z.id)!;
          expect(Math.abs(a.x - c.x) > wide * 0.85 || Math.abs(a.y - c.y) > high * 0.85, `${p.name} and ${z.name} apart`).toBe(true);
        }
      }
    }
    expect(pairs).toBeGreaterThan(4);
  });

  it("stands those that strike from the top in the order they were sent, wherever each was let go", () => {
    // The lead, 2026-12-23, after five wrong guesses of a stranger's at who strikes first: "so it is seen without MATH".
    const w = new Water({ hunt: "a1-shark", floor: ["grouper", "wreckfish", "krill", "moray", "rockfish"] });
    const ids = w.s.followers.map((f) => f.id);
    for (const order of [[0, 1], [1, 0], [2, 1, 0], [1, 2, 0], [3, 0, 4, 1], [4, 3, 2, 1, 0]]) for (const y of [0.05, 0.5, 0.95]) {
      const orders = order.map((i) => ({ follower: ids[i]!, kind: "s" as const }));
      const { b, u } = at(modelOf({ inner: w.state, draft: { orders, spend: [] }, spending: false }));
      const put = attackers(b.fish.filter((f) => f.order.kind === "s"), new Map(ids.map((id, i) => [id, { x: 0.2 + 0.15 * i, y: i % 2 === 0 ? y : 1 - y, side: 1 as const, at: i }])), u, null, { by: new Map(), arms: 2, end: Infinity });
      const at_ = order.map((i) => put.get(ids[i]!)!);
      // A few stand each under the one before it; a crowd is read as a page is.
      for (let i = 1; i < at_.length; i++) {
        const [p, q] = [at_[i - 1]!, at_[i]!];
        const down = q.y - p.y;
        expect(at_.length < 4 ? down > 20 : down > 60 || (q.x > p.x + 60 && down > 0), `${order.join()} let go at ${y}`).toBe(true);
      }
    }
  });

  // Regression (the lead's play, 2026-12-23): of four sent to strike one stood on Maren's head, one over the attack's sign, and
  // both on the places of her ink, whose third one nobody could see.
  it("stands four to six that strike past the ink's places and before the hunter, no body or number on her or on another, at every size", () => {
    type R = { readonly l: number; readonly t: number; readonly r: number; readonly b: number };
    const boxed = (x: number, y: number, w: number, h: number): R => ({ l: x - w / 2, r: x + w / 2, t: y - h / 2, b: y + h / 2 });
    const meet = (a: R, z: R): boolean => a.l < z.r - 3 && z.l < a.r - 3 && a.t < z.b - 3 && z.t < a.b - 3;
    const faults: string[] = [];
    let [stood, small] = [0, 1];
    for (const [form, sizes] of [["desk", SIZE_GRID], ["phone", PHONE_GRID]] as const) for (const [w, h] of sizes) for (const [c, s] of [...crowds, ...laden].entries()) {
      const { b, u } = at(modelOf(s), boxOf(w, h, form));
      const free = b.kin.map((k) => ({ ...k, holds: null }));
      // A phone has no room for six with a kin at each: those lie over the last of her ink's places.
      for (const n of [4, 5, 6]) for (const held of form === "phone" ? [0, 1, 2, 3] : [0, 1, 2, 3, 6]) {
        const fish = b.fish.map((f, i) => ({ ...f, nth: i, pulled: null, order: i < n ? { kind: "s" as const } : { kind: "w" as const } }));
        const kin = free.map((k, i) => (i < Math.min(held, n) ? { ...k, holds: { fish: fish[(i * 2) % n + (i * 2 >= n && n % 2 === 0 ? 1 : 0)]!.id } as never } : k));
        const some = { ...b, fish, kin } as Board;
        const rest = restOf(some, u, new Map());
        const pins = restPins(some, u, rest);
        const ink = slotsBox(3, u);
        const her = boxed(u.maren.x, u.maren.y - 50, 150, 130);
        const his = u.hunter.x - 160;
        const tags = [...rest.ways].filter(([ref]) => typeof ref === "string").map(([, l]) => along(l.way, hunterTag(some, u, l.lane))).map((p) => boxed(p.x, p.y, (letter(u, 20, 13) * (form === "phone" ? 2.4 : 1.16 * 2)) / u.k, (letter(u, 20, 13) * 1.6) / u.k));
        const bodies = [...fish.filter((f) => f.order.kind === "s").map((f) => ({ of: f.fig as string, name: f.name, size: { w: fishSize(f).w * fishScale(f), h: fishSize(f).h * fishScale(f) }, plate: plateWide(letter(u, 20, 13), f.plate, f.then), s: rest.packed.get(f.id)!.s })), ...kin.filter((k) => k.holds !== null).map((k) => ({ of: k.fig as string, name: k.name, size: kinSize(k), plate: plateWide(letter(u, 20, 13), k.plate, k.then), s: rest.packed.get((k.holds as unknown as { fish: number }).fish)!.s }))];
        const rects = bodies.flatMap((x) => {
          const p = rest.figures.get(x.of as never)!;
          const q = pins.get(`plate:${x.of}`)!;
          small = Math.min(small, x.s);
          // Of a body its middle: fins and tails end thin.
          return [{ of: x.of, what: x.name, ...boxed(p.x, p.y, x.size.w * x.s * 0.9, x.size.h * x.s * 0.8) }, { of: x.of, what: `the numbers of ${x.name}`, ...boxed(q.x, q.y, x.plate / u.k, plateH(u)) }];
        });
        for (const [i, a] of rects.entries()) {
          stood++;
          const where = `${form} ${w}x${h} crowd ${c}, ${n} strike, ${held} held: ${a.what}`;
          if (meet(a, ink)) faults.push(`${where} on the ink's places`);
          if (meet(a, her)) faults.push(`${where} on Maren`);
          if (tags.some((t) => meet(a, t))) faults.push(`${where} on the number of the hunter's strike`);
          if (a.r > his) faults.push(`${where} at the hunter by ${Math.round(a.r - his)}`);
          for (const z of rects.slice(i + 1)) if (a.of !== z.of && meet(a, z)) faults.push(`${where} and ${z.what}`);
        }
      }
    }
    expect(stood).toBeGreaterThan(1000);
    expect(small).toBeGreaterThanOrEqual(0.6);
    expect([...new Set(faults)]).toEqual([]);
  });

  // Regression (the lead's play on a phone, 2026-12-25): before Carmine's first strike the "−10" that gets past lay on half of a
  // guard's "4/4", and the "−4" on all of a "2/3".
  it("leaves a guard's own numbers to be read on a phone, beside what gets past it and what the strike is", () => {
    const faults: string[] = [];
    let stood = 0;
    for (const [w, h] of PHONE_GRID) for (const [c, s] of crowds.entries()) {
      const { b, u } = at(modelOf(s), boxOf(w, h, "phone"));
      const [px, tag] = [letter(u, 20, 13), markSize(u)];
      for (const { ref } of b.lanes) for (const f of b.fish) for (const then of [null, { ...f.plate, power: 11, toughness: 14 }]) {
        const some: Board = { ...b, fish: b.fish.map((x) => (x === f ? { ...x, then, order: { kind: "g", guards: ref } } : { ...x, order: { kind: "w" } })), kin: b.kin.map((k) => ({ ...k, holds: null })) };
        const rest = restOf(some, u, new Map());
        const way = rest.ways.get(ref);
        const plate = restPins(some, u, rest).get(`plate:${f.fig}`);
        if (way === undefined || plate === undefined || overHer(some, u, f, rest.figures.get(f.fig)!)) continue;
        stood++;
        const half = plateWide(px, f.plate, then) / 2 / u.k;
        const past = pastAt(way.way).x + (tag * 1.25) / u.k;
        const where = `${w}x${h} crowd ${c}, before ${ref}: ${f.name}${then === null ? "" : ", which grows"}`;
        if (plate.x - half < past) faults.push(`${where}, ${Math.round((past - plate.x + half) * u.k)} px under what gets past`);
      }
    }
    expect(stood).toBeGreaterThan(200);
    expect([...new Set(faults)]).toEqual([]);
  });

  it("leaves most of each of an ink's places to be seen beside a card, up to three of them", () => {
    for (const [form, sizes] of [["desk", SIZE_GRID], ["phone", PHONE_GRID]] as const) for (const [w, h] of sizes) {
      const u = at(modelOf(turns[0]!), boxOf(w, h, form)).u;
      for (const n of [2, 3]) {
        const all = slotsAt(n, u);
        for (const [i, q] of all.slice(1).entries()) expect(q.x - all[i]!.x, `${n} at ${w}x${h}`).toBeGreaterThan(q.w * 0.66);
      }
    }
  });

  // Regression (a stranger's run, 2026-12-23): over two cards lay five signs in a heap, "two overlap", and which card gave what could not be seen.
  it("keeps what each card in her arms gives off every other's, whichever of them is asked and gives nothing yet", () => {
    const met: string[] = [];
    for (const [form, sizes] of [["desk", SIZE_GRID], ["phone", PHONE_GRID]] as const) for (const [w, h] of sizes) {
      const u = at(modelOf(turns[0]!), boxOf(w, h, form)).u;
      for (const n of [2, 3]) for (const asked of [null, ...Array.from({ length: n }, (_, i) => i)]) {
        const all = Array.from({ length: n }, (_, i) => (i === asked ? [] : signsAt(n, u, i, ["heat"]))).flat();
        for (const a of all) if (a.y < a.r) met.push(`${n} at ${w}x${h}: over the top`);
        // A sign and its number are about four times as wide as half its height; a hair of its round ends may touch.
        for (const [i, a] of all.entries()) for (const b of all.slice(i + 1)) if (Math.abs(a.x - b.x) < 1.7 * (a.r + b.r) && Math.abs(a.y - b.y) < 0.75 * (a.r + b.r)) met.push(`${n} at ${w}x${h}, ${asked === null ? "none" : `card ${asked}`} asked`);
      }
    }
    expect([...new Set(met)]).toEqual([]);
  });

  // Regression (a stranger, 2026-12-24): the three things a card of no colour may do were three small signs on the card, "too small to hit".
  it("holds a card of no colour out three choices in the open water, each large enough for a finger", () => {
    for (const [form, sizes] of [["desk", SIZE_GRID], ["phone", PHONE_GRID]] as const) for (const [w, h] of sizes) {
      const u = at(modelOf(turns[0]!), boxOf(w, h, form)).u;
      for (const n of [1, 2, 3]) {
        const what = `${n} at ${w}x${h}`;
        const all = orbsAt(n, u);
        expect(all.map((o) => o.c), what).toEqual(COLOURS);
        expect(all[0]!.x - all[0]!.r, `${what}: clear of her arms`).toBeGreaterThan(slotsBox(n, u).r);
        expect(all[2]!.x + all[2]!.r, `${what}: clear of the hunter`).toBeLessThan(u.front);
        for (const [i, o] of all.entries()) {
          expect(2 * o.r * u.k, what).toBeGreaterThanOrEqual(form === "phone" ? 44 : 60);
          expect(o.y - o.r, `${what}: under the water's edge`).toBeGreaterThan(0);
          if (i > 0) expect(o.x - all[i - 1]!.x, `${what}: apart`).toBeGreaterThan(2 * o.r);
        }
      }
    }
  });

  // Regression (a stranger's play, 2026-12-23): "the ball's number plate lies over Maren's face", and one let go over her lay
  // on the places her ink's cards go to, or its numbers did.
  it("leaves the ink's places free of up to three that strike, and Maren's face of every guard's numbers", () => {
    let [struck, guarded] = [0, 0];
    for (const s of crowds) {
      const { b, u } = at(modelOf(s));
      const ink = slotsBox(3, u);
      const lies = (q: { readonly l: number; readonly t: number; readonly r: number; readonly b: number }, x: number, y: number, w: number, h: number): boolean => x + w / 2 > q.l + 1 && x - w / 2 < q.r - 1 && y + h / 2 > q.t + 1 && y - h / 2 < q.b - 1;
      for (let n = 1; n <= Math.min(3, b.fish.length); n++) {
        const some = b.fish.slice(0, n);
        const put = attackers(some, new Map(some.map((f, i) => [f.id, { x: 0.12, y: 0.6, side: 1 as const, at: i + 1 }])), u, null, { by: new Map(), arms: 3, end: Infinity });
        // Two abreast is what there is room for beside them; a third is only kept off as far as the others let it.
        for (const f of some.slice(-2)) {
          const c = put.get(f.id)!;
          expect(lies(ink, c.x, c.y, fishSize(f).w * fishScale(f), fishSize(f).h * fishScale(f)), `${f.name}, ${n} striking`).toBe(false);
          struck++;
        }
      }
      const ref = b.lanes.find((l) => l.comes)?.ref;
      if (ref === undefined || b.lanes.length < 2) continue;
      const face = { l: u.maren.x, t: u.maren.y - 82, r: u.maren.x + 78, b: u.maren.y - 34 };
      for (let n = 1; n <= b.fish.length; n++) {
        const some = { ...b, fish: b.fish.slice(0, n).map((f) => ({ ...f, order: { kind: "g" as const, guards: ref }, pulled: null })) };
        const plates = restPins(some, u, restOf(some, u, new Map()));
        for (const f of some.fish) {
          const q = plates.get(`plate:${f.fig}`)!;
          expect(lies(face, q.x, q.y, plateWide(letter(u, 20, 13), f.plate, f.then) / u.k, plateH(u)), `${f.name}, one of ${n} that guard`).toBe(false);
          guarded++;
        }
      }
    }
    expect(struck).toBeGreaterThan(10);
    expect(guarded).toBeGreaterThan(20);
  });

  it("keeps who waits out from under Maren, however many wait", () => {
    // Regression (Pelagic's screen, 2026-12-22): with two waiting, one had its head under her arm.
    for (const s of crowds) for (let n = 1; n <= 6; n++) {
      const { b, u } = at(modelOf(s));
      const some = { ...b, fish: b.fish.slice(0, n).map((f) => ({ ...f, order: { kind: "w" as const }, pulled: null })) };
      const rest = restOf(some, u, new Map());
      const her = rest.figures.get("hero")!;
      for (const f of some.fish) {
        const p = rest.figures.get(f.fig)!;
        // Its head: what is left of it under her outermost arm is a nose at most.
        expect(p.x + p.w * 0.44 * 0.88, `${f.name}, ${n} waiting`).toBeLessThan(her.x - her.w * 0.5 + 16);
      }
    }
  });

  it("shows a tired kin lower than it stands, and one that will strike all the same tense", () => {
    // Regression (Pelagic's screen, 2026-12-22): a dark squid read as out of the fight, and struck.
    let strikes = 0;
    for (const s of withKin.filter((_, i) => i % 3 === 0)) {
      const inner = structuredClone(s.inner) as unknown as { screen: { enc: { mech: { fall: { foes: Record<string, object> } }; enemies: { uid: number; enemy: string }[] } } };
      for (const e of inner.screen.enc.enemies) if (e.enemy.startsWith("kin")) inner.screen.enc.mech.fall.foes[e.uid] = { growth: 0, blocked: false, stung: 0, dazzled: 0, ...inner.screen.enc.mech.fall.foes[e.uid], tapped: true };
      const q = { ...s, inner: inner as unknown as PgState["inner"] };
      const { b, u } = at(modelOf(q));
      const scene = new Scene(b, u, new Map());
      scene.settle();
      const rested = homes(b, u);
      for (const k of b.kin) {
        // One that sinks by the plan is pale, tired or not.
        if (!tires(k) || k.dies !== null) continue;
        const a = scene.actor(k.fig)!;
        const hits = k.does === "strike" || k.does === "hidden";
        expect(a.tired, k.name).toBe(1);
        // One of a pack that will strike has its nose to whoever bleeds.
        if (!hits) expect(a.y, `${k.name} low`).toBeGreaterThan(rested.get(k.uid)!.y + 3);
        expect(a.tense, `${k.name} ${k.does}`).toBe(hits ? 1 : 0);
        if (hits) strikes++;
      }
    }
    expect(strikes).toBeGreaterThan(3);
  });

  it("lets nothing cover a number: every creature's, both lives, the food and each strike's stand clear of one another, six fish and six kin, at every size of both forms", () => {
    type R = { readonly what: string; readonly l: number; readonly t: number; readonly r: number; readonly b: number };
    const faults: string[] = [];
    let read = 0;
    const waters = [...[...crowds, ...laden].flatMap((q) => [q, spread(q, 1), spread(q, 2)]), inDark];
    for (const [form, sizes] of [["desk", SIZE_GRID], ["phone", PHONE_GRID]] as const) for (const [w, h] of sizes) {
      const box = boxOf(w, h, form);
      for (const [n, s] of waters.entries()) {
        const { b, u } = at(modelOf(s), box);
        const rest = restOf(b, u, new Map());
        const carry = b.fish.some((f) => f.riders.length > 0);
        // Everyone is in the water, whole or nearly.
        for (const [id, p] of rest.figures) if (p.x - p.w * 0.25 < 0 || p.x + p.w * 0.25 > u.W || p.y - p.h * 0.3 < 0 || p.y + p.h * 0.4 > u.H) faults.push(`${form} ${w}x${h} crowd ${n}: ${id} (${doing(b, id)}) stands out of the water`);
        const pins = restPins(b, u, rest);
        const px = letter(u, 20, 13);
        // The run's four signs stand over the water, at one place in every hunt (the owner, 2026-12-24).
        const signs = cornerRoom(form === "phone");
        const rects: R[] = [{ what: "the run's signs", l: box.size.w - signs.wide, r: box.size.w, t: 0, b: signs.foot }];
        // The hunter as his life is written widest: it falls this turn, and he holds a status.
        const marked = b.hunter === null ? b : { ...b, hunter: { ...b.hunter, after: b.hunter.hp - 1, foe: { ...b.hunter.foe, statuses: { grown: 1 } as never } } };
        const add = (what: string, p: Pt, wide: number, high: number): void => void rects.push({ what, l: p.x * u.k - wide / 2, r: p.x * u.k + wide / 2, t: p.y * u.k - high / 2, b: p.y * u.k + high / 2 });
        for (const f of b.fish) add(f.fig, pins.get(`plate:${f.fig}`)!, px * (`${f.plate.power}/${f.plate.toughness}`.length * 0.56 + 0.9), plateH(u) * u.k);
        for (const k of b.kin) add(k.fig, pins.get(`plate:${k.fig}`)!, px * (`${k.plate.power}/${k.plate.toughness}`.length * 0.56 + 0.9), plateH(u) * u.k);
        // With guests aboard, everybody Stung too: what each will lose hangs over a corner of its numbers.
        if (carry) {
          const plates = platesAt(b, u, pins);
          for (const [fig, c] of stingCorners(b, u, rest, pins, [...plates.keys()])) rects.push({ what: `the Sting of ${fig}`, ...markAt(plates.get(fig)!, c, markSize(u)) });
        }
        for (const [what, p] of [["hero", u.marenBar], ["hunter", u.hunterBar]] as const) {
          // With all a life may carry: a promise, what the dark hides, two statuses.
          const box_ = lifeBox(u, { moves: true, doubt: what === "hero", marks: what === "hero" ? 2 : 1 });
          const left = lifeLeft(u, p.x, box_, what === "hero");
          if (left < 0 || left + box_.w > u.W * u.k) faults.push(`${form} ${w}x${h}: the life of the ${what} stands past the page's edge`);
          add(what, { x: (left + box_.w / 2) / u.k, y: p.y }, box_.w, box_.h);
        }
        if (b.hunter !== null) rects.push({ what: "the hunter's stages", ...stagesAt(u, hangs(b.hunter)) });
        // The rule of the hunter's own under his life: his kin's numbers stood beneath it (the Hooded Seal, 2026-12-22).
        // Where his kin stand there on a phone it is up at the top of the water.
        const rule = ruleAt(b, u);
        if (rule !== null) rects.push({ what: "the hunter's rule", ...rule });
        else if (b.hunter?.own != null && b.kin.length > 0) expect(folds(b, u) || atTheTop(b.hunter)).toBe(true);
        // Each of the hunter's strikes: the second's number stood on its life (Pelagic's screen, 2026-12-22). With its marks a
        // strike's number is wider still, for which a small phone has no room beside a sixth kin that waits.
        for (const [ref, l] of rest.ways) if (typeof ref === "string") add(`the hunter's strike ${ref}`, along(l.way, hunterTag(marked, u, l.lane)), px * (form === "phone" ? 2.4 : 1.16 * (2 + l.lane.flags.length)), px * 1.6);
        read += rects.length;
        for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i]!;
          const z = rects[j]!;
          // A pixel or two of edge on edge hides no figure of either.
          if (a.l < z.r - 4 && z.l < a.r - 4 && a.t < z.b - 4 && z.t < a.b - 4) faults.push(`${form} ${w}x${h} crowd ${n}: ${a.what} (${doing(b, a.what)}) and ${z.what} (${doing(b, z.what)}) by ${Math.round(Math.min(a.r, z.r) - Math.max(a.l, z.l))} by ${Math.round(Math.min(a.b, z.b) - Math.max(a.t, z.t))}`);
        }
      }
    }
    expect(at(modelOf(inDark)).b.lanes.filter((l) => typeof l.ref === "string")).toHaveLength(5);
    expect(read).toBeGreaterThan(500);
    expect(faults).toEqual([]);
  });

  it("says of one that eats on a phone only what it comes to: both would lie over the food's own number", () => {
    // Regression (Act 3's hunts on the page, 2026-12-22): "2/2 → 4/4" covered the end of "20 → 21".
    const { state } = new Water({ hunt: "a3-phantom", floor: ["rockfish"], food: 20 });
    const { id } = mechOf(engine.observe({ inner: state, draft: NO_DRAFT, spending: false }))!.fall.followers[0]!;
    const store = storeOf({ inner: state, draft: { orders: [{ follower: id, kind: "e" }], spend: [] }, spending: false });
    const [phone, desk] = [boxOf(844, 390, "phone"), DESK].map((box) => htmlOf(store.getSnapshot().model, store, box)) as [string, string];
    for (const html of [phone, desk]) expect(html).toContain(`data-value-of="${VALUE.powerThen(id)}"`);
    expect(desk).toContain(`data-value-of="${VALUE.power(id)}"`);
    expect(phone).not.toContain(`data-value-of="${VALUE.power(id)}"`);
  });

  it("says with MATH on who leaves the food and who takes it, and the parts are the whole of the way it goes", () => {
    // A stranger's whole run, 2026-12-23: "food 0 -> 8 from one star and one ghost being hit. Where do 8 come from?"
    const w = new Water({ hunt: "a1-shark", floor: ["krill", "goatfish", "basket-star"], keepsakes: ["picked-bones", "glass-bottle"], food: 3 });
    const s: PgState = { inner: w.state, draft: NO_DRAFT, spending: false };
    const strike = engine.observe(s).turn!.outcome!.strikes[0]!.ref;
    const guards: PgState = { ...s, draft: { ...NO_DRAFT, orders: [{ follower: w.follower("krill").id, kind: "g", guards: strike }, { follower: w.follower("goatfish").id, kind: "e" }] } };
    const { food } = boardOf(modelOf(guards))!;
    expect([food.now, food.after]).toEqual([3, 6]);
    expect(food.parts).toEqual([{ art: "krill", n: 1 }, { art: "relic/picked_bones", n: 1 }, { art: "relic/glass_bottle", n: 3 }, { art: "goatfish", n: -2 }]);
    for (const q of turns.filter((_, i) => i % 5 === 0).flatMap((t) => [t, spread(t, 1), spread(t, 3)])) {
      const f = boardOf(modelOf(q))!.food;
      expect(f.parts.reduce((sum, x) => sum + x.n, 0)).toBe(f.after - f.now);
    }
  });

  it("writes the strikes of one that strikes twice one by one where the first is the harder, and they come to what the hunter loses", () => {
    // Regression (a stranger's play, 2026-12-23): "37 x2" was read as 74 and dealt 70, for the Sword Tip adds to the first alone.
    const said = (keepsakes: string[]): { readonly b: Board; readonly tag: string } => {
      const w = new Water({ hunt: "a1-shark", floor: ["grouper^5"], keepsakes: ["rent-book", ...keepsakes] });
      const store = storeOf({ inner: w.state, draft: { orders: [{ follower: w.follower("grouper").id, kind: "s" }], spend: [] }, spending: false });
      live.setMath(true);
      const m = store.getSnapshot().model;
      const html = htmlOf(m, store);
      live.setMath(false);
      return { b: boardOf(m)!, tag: (/data-value-of="f\d+:strikes".*?<\/div>/.exec(html)?.[0] ?? html.slice(0, 200)).replace(/<svg.*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/^[^>]*>/, "").replace(/\s+/g, " ").trim() };
    };
    const both = said(["bill-chip"]);
    const [f] = both.b.fish;
    expect(f!.blows).toHaveLength(2);
    expect(f!.blows[0]! - f!.blows[1]!).toBe(f!.parts.find((p) => p.by === "first")!.n);
    expect(both.b.hunter!.hp - both.b.hunter!.after!).toBe(f!.blows[0]! + f!.blows[1]!);
    expect(both.tag).toBe(`${f!.blows[0]} first + ${f!.blows[1]}`);
    // What it has beyond its power is on it with MATH off too: a 1/1 hit for 5 and said 1/1.
    expect(f!.adds).toBe(f!.blows[0]! - f!.blows[1]!);
    const even = said([]);
    expect(even.tag).toBe(`${even.b.fish[0]!.blows[0]} ×2`);
  });

  it("sends a guard home awake whose strike the light takes, while the light is held and once it is given, and keeps one whose strike still comes", () => {
    // Regression (a stranger's play, 2026-12-23): the light took the strike Bosun stood against, he hung on before nothing and her number stayed what it was: "I thought it was broken".
    const w = new Water({ hunt: "a1-shark", floor: ["grouper^2", "wreckfish"], hand: ["source-glow", "krill"], kin: ["kin-squid-1"] });
    const [bosun, wreckfish] = [w.follower("grouper").id, w.follower("wreckfish").id];
    const strikes = boardOf(modelOf({ inner: w.state, draft: { orders: [], spend: [] }, spending: false }))!.lanes;
    const orders = [{ follower: bosun, kind: "g" as const, guards: strikes.find((l) => typeof l.ref === "number")!.ref }, { follower: wreckfish, kind: "g" as const, guards: "h" as const }];
    const s: PgState = { inner: w.state, draft: { orders, spend: [] }, spending: false };
    const card = mechOf(engine.observe(s))!.fall.hand.find((h) => h.name === "Glow Source")!.card;
    const key = inkKey([{ card }]);
    const { b, u } = at(modelOf(s));
    const scene = new Scene(b, u, new Map());
    scene.settle();
    const [him, other] = [scene.actor(b.fish.find((f) => f.id === bosun)!.fig)!, scene.actor(b.fish.find((f) => f.id === wreckfish)!.fig)!];
    const [post, stays] = [{ x: him.x, y: him.y }, { x: other.x, y: other.y }];
    const home = (where: string): void => {
      for (let i = 0; i < 60 * 4; i++) scene.step(1 / 60);
      expect(him.x, `${where}: he is home`).toBeLessThan(u.maren.x - 60);
      expect(him.goal.doze, `${where}: he is awake`).toBe(0);
      expect(Math.hypot(other.x - stays.x, other.y - stays.y), `${where}: the other stands where he stood`).toBeLessThan(30);
    };
    scene.set(boardOf(modelOf(s), { t: "key", key })!);
    home("while it is held");
    scene.set(b);
    for (let i = 0; i < 60 * 4; i++) scene.step(1 / 60);
    expect(Math.hypot(him.x - post.x, him.y - post.y), "taken back, he is at his post again").toBeLessThan(30);
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    expect(r.state.draft!.orders.map((o) => o.follower), "and no order is kept on a strike that is gone").toEqual([wreckfish]);
    scene.set(boardOf(modelOf(r.state))!);
    home("once it is given");
  });

  it("counts the turns under the hunter's life: a bead for each up to its frenzy, and what its strikes have grown by beside them", () => {
    // Two strangers, 2026-12-23, read the three stages with their turns that stood here as its strengths.
    const w = new Water({ hunt: "a1-shark" });
    (w.state.run as { hp: number }).hp = 400;
    for (const turn of [2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      expect(w.es.enc.turn).toBe(turn);
      const store = storeOf({ inner: w.state, draft: NO_DRAFT, spending: false });
      const html = htmlOf(store.getSnapshot().model, store);
      const row = /<span[^>]*data-region="turns".*?data-frenzy=""/s.exec(html)![0];
      const last = Number(/data-last="(\d+)"/.exec(row)![1]);
      expect([row.match(/data-bead=/g)!.length, /data-bead="(\d+)"(?: data-does="\w+")? data-now/.exec(row)?.[1] ?? null, /data-region="grown".*?\+(\d+)/s.exec(html)![1]], `turn ${turn}`).toEqual([last - 1, turn < last ? String(turn) : null, String((w.es.enc.enemies[0]!.statuses as Record<string, number>)["grown"])]);
      w.end();
    }
  });

  // A stranger, 2026-12-24, had a first turn on which nothing struck and beads that were all alike, and did not see the hard second one coming.
  it.each(["a1-tiger", "a1-mackerel", "a1-gannets"])("%s: on a turn that has no strikes the next one's stand in the water, as hard as they come, and its bead is empty", (hunt) => {
    const w = new Water({ hunt, first: "dealt", health: 80 });
    const page = (): string => { const store = storeOf({ inner: w.state, draft: NO_DRAFT, spending: false }); return htmlOf(store.getSnapshot().model, store); };
    const said = (html: string): readonly string[] => [...html.matchAll(/data-next="[^"]*"[^>]*>(\d+)/g)].map((x) => x[1]!);
    const hard = (html: string, turn: number): string | undefined => new RegExp(`data-bead="${turn}"[^>]*data-hard="(\\d+)"`).exec(html)?.[1];
    const first = page();
    w.end();
    const comes = strikesOn(w.es, w.s, []).map((x) => x.amount);
    expect([said(first).map(Number).sort(), hard(first, 1), hard(first, 2)]).toEqual([[...comes].sort(), "0", String(comes.reduce((a, b) => a + b, 0))]);
    expect(said(page())).toEqual([]);
  });

  it.each([["desk", DESK], ["phone", boxOf(844, 390, "phone")]] as const)("a coming strike's number stands before the hunter's life and words, on a %s, also of one of the kin that is not here yet", (_, box) => {
    const w = new Water({ hunt: "boss-1b", first: "dealt", health: 80 });
    const { b, u } = at(modelOf({ inner: w.state, draft: NO_DRAFT, spending: false }), box);
    const here = homes(b, u);
    const tags = [...nextTags(b, new Set(here.keys()), u, [...nextWays(b, here, u).values()])];
    expect(tags.filter(([way]) => !here.has(way.lane.foe) && way.lane.foe !== b.hunter!.uid).length).toBeGreaterThan(0);
    for (const [way, pin] of tags) expect(pin.x * u.k + letter(u, 20, 13), String(way.lane.ref)).toBeLessThan(lifeLeft(u, u.hunterBar.x, lifeBox(u, { moves: false, doubt: false, marks: 1 }), false));
  });

  it("says of a kin that grows on a phone what it is, which is its strike: with what it comes to beside it the numbers lay over the whole of it", () => {
    const w = new Water({ hunt: "a3-wavers", health: 80 });
    w.end();
    const store = storeOf({ inner: w.state, draft: NO_DRAFT, spending: false });
    const grows = [boxOf(844, 390, "phone"), DESK].map((box) => (htmlOf(store.getSnapshot().model, store, box).match(/data-then="\d/g) ?? []).length);
    expect(grows).toEqual([0, w.kin.length]);
  });

  it("who strikes at Carmine in his ink stands before the cards that lie under it, on a desk and on a phone", () => {
    // Regression (2026-12-24): the last two of six stood behind them.
    const w = new Water({ hunt: "boss-3c", floor: ["grouper", "wreckfish", "krill", "moray", "rockfish", "goatfish"], deck: Array<string>(20).fill("krill") }).end();
    const orders = w.s.followers.map((f) => ({ follower: f.id, kind: "s" as const }));
    for (const [form, box] of [["desk", DESK], ["phone", boxOf(844, 390, "phone")]] as const) {
      const { b, u } = at(modelOf({ inner: w.state, draft: { orders, spend: [] }, spending: false }), box);
      const cards = inkedAt(b, u, 0).x - INKED[form].w / 2 / u.k;
      const put = attackers(b.fish, new Map(), u, null, roomIn(b, u));
      expect(put.size).toBe(6);
      for (const f of b.fish) expect(put.get(f.id)!.x + (fishSize(f).w * fishScale(f) * put.get(f.id)!.s) / 2, `${f.name} on a ${form}`).toBeLessThan(cards);
    }
  });
});

describe("a follower let go on an empty place", () => {
  // Regression (played, 2026-12-24): let go on the left place of the second row, a Sperm Whale and a Vampire Squid stood on
  // the right one; the player then took hold of the empty place, and the guard was never sent.
  it("is seen there before, and stands there with all it brings where they were seen", () => {
    const w = new Water({ hunt: "a1-gannets", floor: ["rockfish"], hand: ["krill", "krill"] });
    w.cast("krill");
    const now = () => modelOf({ inner: w.state, draft: NO_DRAFT, spending: false });
    const m = now();
    const key = m.legal.find((l) => l.action.t === "pack" && l.action.action.t === "play")!.key;
    const card = Number(/^play:(\d+)/.exec(key)![1]);
    const { u } = at(m);
    const b = boardOf(m, { t: "key", key })!;
    for (const place of openPlaces(new Map(), b.fish)) {
      const spots = new Map();
      placesOfSix(spots, b.fish);
      giveSeat(spots, { card, place });
      const shown = ghostsAt(b, spots, u);
      expect(shown.size, "the krill and its fry").toBe(2);
      const own = b.ghosts.find((g) => g.card === card)!;
      expect(shown.get(own.id)).toEqual(berth(place, u));
      const was = w.state;
      w.cast("krill");
      const six = placesOfSix(spots, boardOf(now(), null)!.fish);
      w.state = was;
      for (const [id, p] of shown) expect(berth(six.get(id), u), `${id} at ${place}`).toEqual(p);
      // The place was that card's alone.
      expect(placesOfSix(spots, b.fish).size).toBe(b.fish.length);
    }
  });
});

describe("an ink that is still being told", () => {
  const inking = (given: Given) => {
    const w = new Water(given);
    const m = modelOf({ inner: w.state, draft: NO_DRAFT, spending: false });
    const fall = mechOf(m.obs)!.fall;
    return { w, m, fall, t: (m.obs as PgObs).turn! };
  };
  // Regression (played, 2026-12-24): of Cuttlefish+ in all three arms "nothing on the board tells what a colour will do. Only
  // when the third arm is filled does it all come at once, and with it the cards are gone."
  it("shows what is chosen so far with the colour pointed at, and which colour would do nothing", () => {
    const { m, fall, t } = inking({ hunt: "a2-seal", hand: ["cuttlefish+"], fight: { inks: 2 } });
    const open = giveInk(fall, fall.hand[0]!, [], null);
    expect([open.length, inkSoFar(fall, open)]).toEqual([3, null]);
    const one = colourInk(fall, open, 0, "heat");
    expect(inkOf(fall, one)).toBeNull();
    const seen = boardOf(m, { t: "key", key: inkSoFar(fall, one)!, soFar: true })!;
    expect(seen.kin.map((k) => k.dies)).toEqual(seen.kin.map(() => "now"));
    expect(seen.kin.length).toBeGreaterThan(0);
    // With the small ones gone and the hunter asleep there is nothing for a light to stop.
    const idle = (arms: typeof open, i: number) => COLOURS.filter((c) => idleInk(t, inkSoFar(fall, colourInk(fall, arms, i, c))!));
    expect([idle(open, 0), idle(one, 1)]).toEqual([[], ["glow"]]);
    // The last choice is the ink itself.
    const last = colourInk(fall, colourInk(fall, one, 1, "drift"), 2, "heat");
    expect(boardOf(m, { t: "key", key: inkSoFar(fall, last)!, soFar: true })!.kin.map((k) => k.dies)).toEqual(boardOf(m, { t: "key", key: inkOf(fall, last)! })!.kin.map((k) => k.dies));
  });

  // Regression (played, 2026-12-24): Vampire Squid doubled two Drift on a full floor, and "all six get a ring and nothing else:
  // not that ghosts are coming, not how many of mine must sink".
  it("shows each place given with its ghost and who sinks for it, before every ghost has one", () => {
    const { w, m, fall } = inking({ hunt: "a2-seal", floor: ["krill", "rockfish", "grouper", "vampire-squid", "krill", "moray"], hand: ["source-drift", "source-drift"], fight: { inks: 1 } });
    let arms = fall.hand.reduce<ReturnType<typeof giveInk>>((all, h) => giveInk(fall, h, all, null), []);
    expect(placesAsked(fall, arms).more).toBe(4);
    const of = (name: string) => w.follower(name).id;
    for (const [i, id] of [of("rockfish"), of("grouper"), of("moray")].entries()) {
      arms = givePlace(arms, id);
      expect(inkOf(fall, arms)).toBeNull();
      const b = boardOf(m, { t: "key", key: inkSoFar(fall, arms)!, soFar: true })!;
      expect(b.fish.filter((f) => f.dies === "now").length).toBe(i + 1);
      expect([b.ghosts.length, placesAsked(fall, arms).more]).toEqual([i + 1, 3 - i]);
    }
    expect(placesAsked(fall, givePlace(arms, of("moray"))).more, "pressed again, it is taken back").toBe(2);
    expect(inkOf(fall, givePlace(arms, of("vampire-squid")))).not.toBeNull();
  });
});

describe("a small foe under a held card", () => {
  it("stays under it, whatever the card would have it do", () => {
    // Regression (the lead's play, 2026-12-24): over the gannet that held a strike, a Nip showed it gone home. The card was over nothing then, and over
    // it again: let go, it did nothing as often as not, and nothing said why.
    const strikes = (g: Given): PgState => {
      const s: PgState = { inner: new Water(g).state, draft: NO_DRAFT, spending: false };
      return mechOf(engine.observe(s))!.fall.followers.reduce((now, f) => { const r = engine.step(now, KEY.order(f.id, { kind: "s" })); return r.ok ? r.state : now; }, s);
    };
    const made = [["kin-isopod-1"], ["kin-isopod-1", "kin-isopod-1"]].map((kin) => strikes({ hunt: "a1-gannets", floor: ["rockfish", "grouper"], hand: ["nip", "sixgill-shark"], kin }));
    let blocking = 0;
    for (const s of [...made, ...withKin]) {
      const m = modelOf(s);
      const { b, u } = at(m);
      const rest = restOf(b, u, new Map());
      for (const card of mechOf(m.obs)!.fall.hand) for (const uid of card.aims.foes) {
        const kin = b.kin.find((k) => k.uid === uid);
        const held = boardOf(m, { t: "key", key: `play:${card.card}:e${uid}` as never });
        if (kin === undefined || held === null) continue;
        if (kin.holds !== null) blocking++;
        const [was, now] = [rest.figures.get(kin.fig)!, restOf(held, u, new Map()).figures];
        const it = now.get(kin.fig)!;
        expect(Math.hypot(it.x - was.x, it.y - was.y), `${card.name} over ${kin.name}`).toBeLessThan(2);
        if (kin.holds === null) continue;
        const scene = new Scene(b, u, new Map());
        const swims = (): Pt => { for (let i = 0; i < 90; i++) scene.step(0.016); return { ...scene.actor(kin.fig)! }; };
        scene.settle();
        const before = swims();
        scene.board = held;
        expect(Math.hypot(swims().x - before.x, scene.actor(kin.fig)!.y - before.y), `${card.name} over ${kin.name}, drawn`).toBeLessThan(24);
      }
    }
    expect(blocking).toBeGreaterThan(1);
  });
});

describe("a card held that has one of hers strike at once", () => {
  const held = (floor: readonly string[], hunt = "a1-gannets"): { readonly b: Board; readonly u: Measure } => {
    const w = new Water({ hunt, floor, hand: ["moray"] });
    const m = modelOf({ inner: w.state, draft: NO_DRAFT, spending: false });
    const key = m.legal.find((l) => l.action.t === "pack" && l.action.action.t === "play" && (floor.length < 6 ? !/=f\d/.test(l.key) : l.key.endsWith("in=f100")))!.key;
    return { b: boardOf(m, { t: "key", key })!, u: at(m).u };
  };

  it("shows whom it strikes, how hard and what comes back, and who dies of it", () => {
    // Regression (a stranger, 2026-12-23, twice): "my ghost vanished without a question"; "he struck a gannet, not the hunter, and died from it".
    const { b, u } = held(["krill", "ghost", "fry"]);
    const ghost = b.fish.find((f) => f.name === "Ghost")!;
    expect(b.swift).toEqual([{ who: ghost.id, foe: b.kin[0]!.fig, n: 0, back: b.kin[0]!.view.now.power }]);
    expect(ghost.dies).toBe("now");
    const pins = restPins(b, u, restOf(b, u, new Map()), ghostsAt(b, new Map(), u));
    expect(pins.has("swift:0") && pins.has("back:0")).toBe(true);
    // With no kin to block, the hunter.
    const open = held(["grouper", "krill"], "a1-shark").b;
    expect(open.swift).toEqual([{ who: open.fish[0]!.id, foe: open.hunter!.fig, n: open.fish[0]!.plate.power, back: 0 }]);
  });

  it("never stands who comes on top of who dies of it", () => {
    for (const floor of [["krill", "ghost", "fry"], ["krill", "fry", "fry", "ghost", "goatfish", "fry"]]) {
      const { b, u } = held(floor);
      const spots = new Map();
      const rest = restOf(b, u, spots);
      const dead = rest.figures.get(b.fish.find((f) => f.dies === "now")!.fig)!;
      const comes = [...ghostsAt(b, spots, u).values()];
      // On a full floor the one that dies as it joins leaves it a place, and the one whose place it was given stays.
      expect(comes.length).toBe(floor.length < 6 ? 1 : 0);
      for (const p of comes) expect(Math.hypot(p.x - dead.x, p.y - dead.y)).toBeGreaterThan(80);
    }
  });

  it("comes to the place it was shown in, also when who dies is gone before it is there", () => {
    // Regression (2026-12-24): a Cannonball's fry was shown on an empty place, and stood where the one it sank had stood.
    const { b, u } = held(["krill", "ghost", "fry"]);
    const spots = new Map();
    const [[id, shown]] = [...ghostsAt(b, spots, u)] as [[number, { x: number; y: number }]];
    const left = b.fish.filter((f) => f.dies !== "now");
    placesOfSix(spots, left);
    const place = placesOfSix(spots, [...left, { id }]).get(id);
    expect({ x: berth(place, u).x, y: berth(place, u).y }).toEqual({ x: shown.x, y: shown.y });
  });
});
