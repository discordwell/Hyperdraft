// The water of a fight (board/): where a fish let go goes, who stands where, what covers what, and which turn's numbers are
// on the page. The owner, 2026-12-21: "all the kin should be below the hunter, unless they are defending it ... I simply see
// a single box, I place my guys in the box, and the defenders move to block them ... Move the attacker around in the attack
// zone and the interception line stays." The numbers themselves are held to the engine by after.test.tsx. The states are
// the sim's own fights, and crowds made from them. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/water.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { DesignBox, GameShape, Input } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { fallOf } from "../../mechanics/state.ts";
import { edit } from "../../test/helpers/fight.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { placeAt, refusedAt } from "../board/hold.ts";
import { REFUSED, live } from "../board/live.ts";
import type { Measure, Pt } from "../board/measure.ts";
import { along, measureOf, nearWay } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import { guardSpot, tallOf } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import { Fight, fightKeys } from "../fight.tsx";
import client from "../index.tsx";
import type { Model, Msg, OrderChoice, PgState, Shape } from "../shape.tsx";
import { DROP, KEY, mechOf } from "../shape.tsx";
import { isHunter, layoutFor } from "../table.tsx";
import { NO_DRAFT, orderOf, putAt, sameOrder } from "../turn.tsx";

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

/** A kin of the sim's, for a board that has none. */
const spare = boardOf(modelOf(withKin[0]!))!.kin[0]!;

/** Every fish given an order, by turns among those it may take. */
/** Auntie Glim with her light about to go out by a strike: hers are five in that turn, with two of her kin's. */
const inDark = ((): PgState => {
  const w = new Water({ hunt: "boss-2", floor: ["grouper^9", ...FISH.slice(1)], health: 90, food: 4 });
  return { inner: w.state, draft: { ...NO_DRAFT, orders: [{ follower: w.follower("grouper").id, kind: "s" }] }, spending: false };
})();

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
