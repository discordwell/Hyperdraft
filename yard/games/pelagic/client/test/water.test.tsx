// The water of a fight (board/): where a fish let go goes, who stands where, what covers what, and which turn's numbers are
// on the page. The owner, 2026-12-21: "all the kin should be below the hunter, unless they are defending it ... I simply see
// a single box, I place my guys in the box, and the defenders move to block them ... Move the attacker around in the attack
// zone and the interception line stays." The numbers themselves are held to the engine by after.test.tsx. The states are
// the sim's own fights, and crowds made from them. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/water.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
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
import { Water } from "../../test/helpers/water.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { placeAt, refusedAt } from "../board/hold.ts";
import { REFUSED, live } from "../board/live.ts";
import type { Measure, Pt } from "../board/measure.ts";
import { along, letter, lifeBox, lifeLeft, measureOf, stagesAt } from "../board/measure.ts";
import { plateH, restPins } from "../board/pins.ts";
import { Scene } from "../board/scene.ts";
import { markAt, markSize, platesAt, ruleAt, stingCorners } from "../board/stings.ts";
import { atTheTop, attackers, fishScale, fishSize, folds, ghostsAt, guardSpot, hangs, hunterTag, kinSize, lies, restOf } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import { Fight, fightKeys } from "../fight.tsx";
import client from "../index.tsx";
import type { Model, Msg, OrderChoice, PgState, Shape } from "../shape.tsx";
import { DROP, FIG, KEY, VALUE, mechOf } from "../shape.tsx";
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
const modelOf = (s: PgState): Model => storeOf(s).getSnapshot().model;
const htmlOf = (m: Model, store: Store<Shape>, box = DESK): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { model: m, send: () => null, box }))));

/** The board as the page draws it at a box, with its measures. */
function at(m: Model, box = DESK): { readonly b: Board; readonly u: Measure } {
  return { b: boardOf(m)!, u: measureOf(layoutFor(m, box)!.stage, box.form === "phone") };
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

/** Turns against a hunter whose strike is dark: its next move hidden, and the turn read by the engine as such. Few of the sim's fights meet one, so each such hunter is set out too, alone and with a kin that strikes, over a floor with no light of its own (a Glow follower shows the strike). */
const lampless = ["a2-first-lamp", "a2-red", "a2-giant"].flatMap((hunt) => [[], ["kin-squid-2"]].map((kin): PgState => ({ inner: new Water({ hunt, floor: ["grouper", "rockfish", "sea-cucumber"], hand: ["nip"], kin, food: 3 }).state, draft: NO_DRAFT, spending: false })));
const dark = [...turns, ...lampless].filter((s) => (engine.observe(s).screen as { readonly enemies?: readonly { readonly intentHidden?: boolean }[] }).enemies?.some((e) => e.intentHidden === true) === true && mechOf(engine.observe(s))!.fall.followers.length > 0);

/** A kin of the sim's, for a board that has none. */
const spare = boardOf(modelOf(withKin[0]!))!.kin[0]!;

/** Every fish given an order, by turns among those it may take. */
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
          [{ kind: "s" }, { x: u.zone.cx, y: u.zone.cy }],
          [{ kind: "w" }, u.wait],
          [{ kind: "e" }, { x: u.food.x - 80, y: u.food.y }],
          [{ kind: "e" }, { x: u.food.x + 80, y: u.food.y }],
          ...[...scene.lanes.values()].filter((l) => !l.way.lane.hidden && l.way.lane.comes).map((l): readonly [OrderChoice, Pt] => [{ kind: "g", guards: l.way.lane.ref }, guardSpot(l.way, 0, 1, u)]),
        ];
        for (const [order, p] of places) {
          const got = placeAt(scene, p, f, f.order);
          const may = sameOrder(f.order, order) || scene.may(f.id, order);
          if (may) {
            expect(got?.order, `${f.name} at ${DROP.place(order)}`).toEqual(order);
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
          // One that may strike or eat and still guard keeps what it does as a guard is put to it.
          const ways = t.choices[f.id]!.filter((c) => c.key !== null && (c.order.kind === kind || (kind === "g" && c.order.guards !== undefined)));
          const got = press(letter_, picked);
          if (ways.length === 0) expect(got).toBeNull();
          else {
            expect(ways.map((c) => c.key)).toContain((got as unknown as { key: string }).key);
            given++;
          }
        }
        // G again and again meets every strike it may guard.
        const guards = t.choices[f.id]!.filter((c) => c.order.kind === "g" && c.key !== null).map((c) => c.key as string);
        const seen = new Set<string>();
        let q = s;
        for (let n = 0; n < guards.length; n++) {
          const key = (press("g", { ...modelOf(q), local: { ...m.local, pick: f.id } }) as unknown as { key: string }).key;
          seen.add(key);
          const r = engine.step(q, key as never);
          if (r.ok) q = r.state;
        }
        const strikeOf = (key: string): string => key.split(">")[1]!;
        expect([...seen].map(strikeOf).sort()).toEqual(guards.map(strikeOf).sort());
      });
    }
    expect(given).toBeGreaterThan(40);
  });
});

describe("a fish held where it may not act", () => {
  it("is told why: it is new, or there is nothing to eat; and never where it may act, a dark strike included", () => {
    // Regression (Pelagic's screen, 2026-12-22): a fish let go where it may not act swam home without a word; and one held
    // before a dark strike, which may be guarded since the new rules, was refused.
    const met = new Map<string, number>();
    for (const s of [...turns.filter((_, i) => i % 5 === 0), ...dark]) {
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
        no(say({ x: u.zone.cx, y: u.zone.cy }), f.fresh ? "new" : null, "over the attack");
        const feeds = f.order.kind === "e" || scene.may(f.id, { kind: "e" });
        no(say({ x: u.food.x - 80, y: u.food.y }), f.fresh ? "new" : feeds ? null : "empty", "over the seabed");
        no(say(u.wait), null, "behind Maren");
        for (const l of scene.lanes.values()) {
          const p = along(l.way.way, l.way.way.len * 0.6);
          no(say(p), null, "before a strike");
          if (l.way.lane.hidden && scene.may(f.id, { kind: "g", guards: l.way.lane.ref })) {
            expect(placeAt(scene, p, f, null)?.order, `${f.name} before a dark strike`).toEqual({ kind: "g", guards: l.way.lane.ref });
            met.set("guards the dark", (met.get("guards the dark") ?? 0) + 1);
          }
        }
      }
    }
    for (const why of ["new", "empty", "guards the dark"]) expect(met.get(why) ?? 0, why).toBeGreaterThan(0);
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
        const gap = z.x - a.x - (fishSize(f).w * fishScale(f) + kinSize(k).w) / 2;
        expect(gap, `${k.name} beside ${f.name}`).toBeGreaterThan(8);
        expect(gap, `${k.name} beside ${f.name}`).toBeLessThan(60);
        expect(Math.abs(z.y - a.y)).toBeLessThan(12);
        pairs++;
      }
      // Two or three let go at one point.
      for (const n of [2, 3]) {
        const some = b.fish.filter((f) => f.order.kind === "s").slice(0, n);
        const put = attackers(some, new Map(some.map((f, i) => [f.id, { x: 0.5, y: 0.5, side: 1 as const, at: i + 1 }])), u, null, new Map());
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

  it("shows a kin that lies turned and strikes all the same awake, and one that is done dark; and lights each as it lies", () => {
    // Regression (Pelagic's screen, 2026-12-22): a dark, upright squid read as out of the fight, and struck; and the ring
    // round it for a card in the hand lay flat across it.
    let strikes = 0;
    for (const s of withKin.filter((_, i) => i % 6 === 0)) {
      const inner = structuredClone(s.inner) as unknown as { screen: { enc: { mech: { fall: { foes: Record<string, object> } }; enemies: { uid: number; enemy: string }[] } } };
      for (const e of inner.screen.enc.enemies) if (e.enemy.startsWith("kin")) inner.screen.enc.mech.fall.foes[e.uid] = { growth: 0, blocked: false, stung: 0, dazzled: 0, ...inner.screen.enc.mech.fall.foes[e.uid], tapped: true };
      const q = { ...s, inner: inner as unknown as PgState["inner"] };
      const store = storeOf(q);
      const m = store.getSnapshot().model;
      const { b, u } = at(m);
      const scene = new Scene(b, u, new Map());
      scene.settle();
      const html = htmlOf(m, store);
      for (const k of b.kin) {
        // One that strikes from its home the next turn has woken by then: whoever lies is what is meant here.
        if (!lies(k)) continue;
        const a = scene.actor(k.fig)!;
        const hits = k.does === "strike" || k.does === "hidden";
        expect(a.lie, `${k.name} lies turned`).toBe(1);
        expect(a.sleep, `${k.name} ${k.does}`).toBe(hits ? 0 : 1);
        if (hits) strikes++;
        const tag = new RegExp(`data-figure-of="${k.fig}"[^>]*style="[^"]*`).exec(html)?.[0] ?? "";
        const [w, h] = ["width", "height"].map((x) => Number(new RegExp(`[;"]${x}:([\\d.]+)px`).exec(tag)?.[1]));
        if (kinSize(k).w > kinSize(k).h * 1.2) expect(h, `${k.name} upright`).toBeGreaterThan(w!);
      }
    }
    expect(strikes).toBeGreaterThan(3);
  });

  it("lets nothing cover a number: every creature's, both lives, the food and each strike's stand clear of one another, six fish and six kin, at every size of both forms", () => {
    type R = { readonly what: string; readonly l: number; readonly t: number; readonly r: number; readonly b: number };
    const faults: string[] = [];
    let read = 0;
    for (const [form, sizes] of [["desk", SIZE_GRID], ["phone", PHONE_GRID]] as const) for (const [w, h] of sizes) {
      const box = boxOf(w, h, form);
      for (const [n, s] of [...crowds, ...laden].flatMap((q) => [q, spread(q, 1), spread(q, 2)]).entries()) {
        const { b, u } = at(modelOf(s), box);
        const rest = restOf(b, u, new Map());
        const carry = b.fish.some((f) => f.riders.length > 0);
        // Everyone is in the water, whole or nearly.
        for (const [id, p] of rest.figures) if (p.x - p.w * 0.25 < 0 || p.x + p.w * 0.25 > u.W || p.y - p.h * 0.3 < 0 || p.y + p.h * 0.4 > u.H) faults.push(`${form} ${w}x${h} crowd ${n}: ${id} (${doing(b, id)}) stands out of the water`);
        const pins = restPins(b, u, rest);
        const px = letter(u, 20, 13);
        const rects: R[] = [];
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
});

describe("what a dark strike will take", () => {
  it("runs in the water, with a place for a guard, though the outcome cannot say that it comes", () => {
    // Regression (step 0, 2026-12-22): under the new rules only its "?" was drawn, and no lane.
    const { b } = at(modelOf(dark[0]!));
    const lanes = b.lanes.filter((l) => l.hidden);
    expect(lanes.length).toBeGreaterThan(0);
    for (const l of lanes) expect(l.comes).toBe(b.outcome?.after.foes[l.foe]?.dies !== "end");
    // Who guards it may die of it, and wears the sign that says so.
    let guards = 0;
    for (const s of dark) for (const [id, cs] of Object.entries(engine.observe(s).turn!.choices)) {
      const c = cs.find((x) => x.order.kind === "g" && x.key !== null && lanes.some((l) => l.ref === x.order.guards));
      const r = c === undefined ? null : engine.step(s, c.key!);
      if (r === null || !r.ok) continue;
      const o = engine.observe(r.state).turn!.outcome!;
      // A fight won before the hunt's turn has no dark strike left to fear.
      if (o.hunt === null) continue;
      expect(o.after.hidden, `follower ${id}: something is dark`).toBe(true);
      const f = o.after.followers[Number(id)]!;
      if (f.dies === null) expect(f.doubt, `follower ${id}`).toBe(true);
      guards++;
    }
    expect(guards).toBeGreaterThan(0);
  });

  const life = (html: string): string => /data-plate-of="hero"[\s\S]*?data-value-of="hero\.hp"[\s\S]*?<\/div>/.exec(html)?.[0] ?? "";

  it("is a question on Maren's life, never an arrow to the number it already is; and once it has landed her life is what it is", () => {
    // Regression (Pelagic's screen, 2026-12-22): the plate said 90 → 90 with a small mark, and the strike took 14; while the
    // turn played it said 76 → 90.
    expect(dark.length).toBeGreaterThan(0);
    let even = 0;
    for (const s of dark) {
      const store = storeOf(s);
      const m = store.getSnapshot().model;
      const { b } = at(m);
      if (!b.doubt) continue;
      const said = life(htmlOf(m, store));
      expect(said).toContain('data-doubt="−"');
      expect(said.includes('data-after="after"')).toBe(b.maren.after !== b.maren.hp);
      if (b.maren.after === b.maren.hp) even++;
      // The turn plays, and the dark strike has landed.
      const was = engine.observe(s);
      const view = { ...m.view!, hp: b.maren.after - 5 };
      const playing: Model = { ...m, view, obs: { ...was, screen: { ...was.screen, turn: 99 } } as never, shown: was, shell: { ...m.shell, busy: true, replayKind: "other" } };
      expect(boardOf(playing)!.playing).toBe(true);
      const then = life(htmlOf(playing, store));
      expect(then).toContain(`>${b.maren.after - 5}<`);
      expect(then).not.toContain("data-after=");
      expect(then).not.toContain("data-doubt");
    }
    expect(even).toBeGreaterThan(0);
  });
});

describe("while END TURN plays", () => {
  it("the page keeps the numbers that were promised, the lives falling toward them, and the next turn's come when it has ended", () => {
    // Regression (the undo check, 2026-12-21): on END TURN the marks switched at once to the next turn's forecast while this
    // turn still played for four seconds, so nobody could check a promise.
    let checked = 0;
    for (const { s, key, next } of steps) {
      if (!key.startsWith("endTurn:")) continue;
      const was = engine.observe(s);
      const now = engine.observe(next);
      if (now.screen.view !== "encounter") continue;
      const m = modelOf(s);
      const playing: Model = { ...m, obs: now, shown: was, shell: { ...m.shell, busy: true, replayKind: "other" } };
      const held = boardOf(playing)!;
      const before = boardOf(m)!;
      expect(held.playing).toBe(true);
      expect(held.planning).toBe(false);
      expect({ maren: held.maren, food: held.food, fish: held.fish, lanes: held.lanes }).toEqual({ maren: before.maren, food: before.food, fish: before.fish, lanes: before.lanes });
      // What was promised is what the next turn opens on, unless a dark strike did more.
      if (!before.doubt && was.plan?.outcome != null) expect(now.run.hp).toBe(before.maren.after);
      const after = boardOf({ ...playing, shown: null, shell: { ...m.shell, replayKind: null } })!;
      expect(after.turn).toBe(now.screen.turn);
      expect(after.maren.hp === held.maren.after || before.doubt || m.view !== null).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(20);
  });

  it("the scene plays every turn of the sim's fights to its end with nobody left between places, and nobody who died left standing", () => {
    let played = 0;
    for (const { s, key, next } of steps) {
      if (!key.startsWith("endTurn:") || engine.observe(next).screen.view !== "encounter") continue;
      const m = modelOf(s);
      const { b, u } = at(m);
      const scene = new Scene(b, u, new Map());
      scene.settle();
      const before = engine.observe(s);
      const r = engine.step(s, key as never);
      if (!r.ok) throw new Error(r.reason);
      const after = engine.observe(r.state);
      const promised = boardOf({ ...m, obs: after, shown: before, shell: { ...m.shell, replayKind: "other" } })!;
      scene.set(promised);
      const walk = (blocks: readonly unknown[], within: readonly unknown[]): void => {
        for (const x of blocks as readonly Record<string, unknown>[]) {
          const isBlock = "children" in x;
          const cue = isBlock ? { t: "block", block: x, edge: "start", within } : { t: "event", event: x, within };
          const say = (c: unknown): void => {
            for (const beat of client.cues.beats(c as never, { view: engine.present(s), obs: after, before, level: "light" })) {
              const ms = beat.beat === "own" ? beat.ms : 120;
              scene.play(beat, ms / 1000);
              for (let i = 0; i < ms; i += 20) scene.step(0.02);
            }
          };
          say(cue);
          // The page draws the turn again as each event folds in. Regression (2026-12-22): each time, the dead came back.
          scene.set({ ...promised });
          if (isBlock) {
            walk(x["children"] as readonly unknown[], [...within, x]);
            say({ t: "block", block: x, edge: "end", within });
          }
        }
      };
      walk(engine.shown(r.log, before, after) as unknown as readonly unknown[], []);
      for (let i = 0; i < 60; i++) scene.step(0.02);
      const here = new Set([...scene.actors.values()].filter((a) => !a.gone).map((a) => a.id));
      const f = mechOf(after)!.fall;
      for (const x of b.fish) expect(here.has(x.fig), `${key}: ${x.name}`).toBe(f.followers.some((q) => q.id === x.id));
      for (const x of b.kin) expect(here.has(x.fig), `${key}: ${x.name}`).toBe(f.kin.some((q) => q.uid === x.uid));
      scene.set(boardOf(modelOf(next))!);
      for (let i = 0; i < 150; i++) scene.step(0.02);
      expect(scene.placed(), `${key}: all in their places for the next turn`).toBe(true);
      for (const a of scene.actors.values()) expect(Number.isFinite(a.x + a.y + a.rot + a.s), a.id).toBe(true);
      played++;
      if (played >= 40) break;
    }
    expect(played).toBeGreaterThan(15);
  });
});

describe("the hunt's turn, before END TURN is pressed (the player of 2026-12-22)", () => {
  /** The board with one of hers sent before the hunter's strike. */
  const guarded = (given: ConstructorParameters<typeof Water>[0], name: string): { readonly s: PgState; readonly b: Board; readonly u: Measure } => {
    const s: PgState = { inner: new Water({ hunt: "a1-shark", ...given }).state, draft: NO_DRAFT, spending: false };
    const o = engine.observe(s);
    const f = mechOf(o)!.fall.followers.find((x) => x.name === name)!;
    const r = engine.step(s, KEY.order(f.id, { kind: "g", guards: mechOf(o)!.fall.strikes[0]!.ref }));
    if (!r.ok) throw new Error(r.reason);
    return { s: r.state, ...at(modelOf(r.state)) };
  };

  it("shows who will join in it, with its numbers, in a place of its own", () => {
    const { s, b, u } = guarded({ floor: ["fry", "krill"], hand: ["coelacanth"], fight: { mysunk: 3, allsunk: 3 }, food: 3 }, "Fry");
    expect(b.ghosts).toMatchObject([{ name: "Coelacanth", late: true, goes: false }]);
    const p = ghostsAt(b, new Map(), u).get(b.ghosts[0]!.id)!;
    for (const f of b.fish) if (f.order.kind === "w") expect(Math.hypot(p.x - restOf(b, u, new Map(), null).figures.get(f.fig)!.x, p.y - restOf(b, u, new Map(), null).figures.get(f.fig)!.y), f.name).toBeGreaterThan(60);
    const r = engine.step(s, engine.observe(s).turn!.end.key!);
    if (!r.ok) throw new Error(r.reason);
    expect(mechOf(engine.observe(r.state))!.fall.followers.find((f) => f.id === b.ghosts[0]!.id)?.plate).toMatchObject({ power: b.ghosts[0]!.plate.power, toughness: b.ghosts[0]!.plate.toughness });
  });

  // Regression (the lead, 2026-12-22): held over a guard's spot it was drawn awake; let go it slept, and the strike came through.
  it("draws who comes with the card in the hand asleep, as it will be, and one with Quick awake", () => {
    const water = new Water({ hunt: "a1-shark", floor: ["fry"], hand: ["moray", "elephant-seal+"] });
    water.s.mana = { glow: 9, drift: 9, heat: 9, any: 0 };
    const s: PgState = { inner: water.state, draft: NO_DRAFT, spending: false };
    for (const [card, sleeps] of [[1, true], [2, false]] as const) {
      const key = `play:${card}` as unknown as ActionKey;
      expect(boardOf(modelOf(s), { t: "key", key })!.ghosts, `card ${card}`).toMatchObject([{ sleeps }]);
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(r.reason);
      expect(boardOf(modelOf(r.state))!.fish.at(-1)!.fresh, `card ${card} let go`).toBe(sleeps);
    }
  });

  it("wait where she sent them while a card is held over one, so the card finds it there", () => {
    // Regression (2026-12-22): lifting the Argonaut sent the fish it is for home from its strike, and the card let go on it fell on open water.
    for (const kind of ["s", "e"] as const) {
      const w = new Water({ hunt: "a1-shark", floor: ["lanternfish"], hand: ["argonaut"], food: 3 });
      w.s.mana = { glow: 3, drift: 3, heat: 0, any: 0 };
      const id = w.s.followers[0]!.id;
      const s: PgState = { inner: w.state, draft: { ...NO_DRAFT, orders: [{ follower: id, kind }] }, spending: false };
      const key = `play:1>f${id}` as ActionKey;
      expect(engine.step(s, key).ok).toBe(true);
      expect(boardOf(modelOf(s), { t: "key", key })!.fish[0]).toMatchObject({ order: { kind }, leaves: true });
    }
  });

  it("draws the strike that sinks a guard, where that very death wins the fight", () => {
    const { s, b } = guarded({ floor: ["king-crab", "fry"], hand: ["nip"], health: 2, food: 0 }, "Fry");
    expect(b.verdict).toBe("wins");
    expect(b.lanes[0]!.comes).toBe(true);
    const store = storeOf(s);
    expect(htmlOf(store.getSnapshot().model, store)).toContain("data-strike-of");
  });
});

describe("what goes on through the fight (the player of 2026-12-22)", () => {
  it("shows a trick that stays with her, with its words as they stand, and what the deeds pay as things stand", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["krill"], hand: ["false-bottom"], food: 0 });
    const s: PgState = { inner: w.state, draft: NO_DRAFT, spending: false };
    const before = storeOf(s);
    expect(htmlOf(before.getSnapshot().model, before)).not.toContain("data-kept-trick");
    const card = mechOf(engine.observe(s))!.fall.hand[0]!.card;
    const r = engine.step(s, `play:${card}` as never);
    if (!r.ok) throw new Error(r.reason);
    const store = storeOf(r.state);
    for (const box of [DESK, boxOf(844, 390, "phone")]) {
      const html = htmlOf(store.getSnapshot().model, store, box);
      expect(html).toMatch(/aria-label="False Bottom" data-kept-trick="false_bottom"/);
      const pays = mechOf(engine.observe(r.state))!.fall.deeds.reduce((n, d) => n + (d.now ? d.pays : 0), 0);
      expect(html).toMatch(new RegExp(`data-region="deeds"[^>]*>\\+(?:<!-- -->)?${pays}<`));
    }
  });
});
