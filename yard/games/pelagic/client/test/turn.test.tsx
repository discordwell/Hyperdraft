// The turn as the page sets it (../turn.tsx): the outcome the page shows before END TURN is what the step then does
// (LN2061d, `page.says-true`); each order a fish is offered is one the module takes, and each it refuses carries the
// module's own words; the spend step opens at END TURN with the hand over its limit and no card raised, backs out with
// nothing spent, and DONE takes it once she has raised as many as must go, and spends those; her sources are said in words between fights.
//
// Every card, foe and number here is read from the pack: the probes tune and add cards beside this stage (LN381).

import { describe, expect, it } from "vitest";
import type { GameEvent, LogEntry } from "../../../../packages/core/src/index.ts";
import { payloadsOf, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Log } from "../../../../packages/shell/src/game.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { FALL, FALL_EV, payloadText } from "../../mechanics/types.ts";
import { FALL_TUNING } from "../../mechanics/fall/tuning.ts";
import { engine } from "../engine.tsx";
import type { FallPayload, OrderChoice, PgObs, PgState } from "../shape.tsx";
import { KEY, mechOf } from "../shape.tsx";
import { ahead, orderOf, ordered, outcomeOf, quiet, sameOrder, withOrder } from "../turn.tsx";
import { Water } from "../../test/helpers/water.ts";
import { loose } from "./loose.ts";
import { seedTaking } from "./runs.ts";

const start = (seed: number): PgState => engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);

function go(s: PgState, key: string): { readonly state: PgState; readonly log: Log<GameEvent> } {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return { state: r.state, log: r.log };
}

const keysOf = (s: PgState): string[] => engine.legal(engine.observe(s)).map((l) => l.key);

/** The states of a run the sim's `bot` plays through the bridge from a new run of `seed`. */
function statesOf(seed: number, bot: BotKind, cap: number): PgState[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  const out: PgState[] = [];
  let s = start(seed);
  while (out.length < cap) {
    for (const key of player.next(s)) {
      out.push(s);
      const r = engine.step(s, key);
      if (!r.ok) return out;
      s = r.state;
      if (engine.ended(r.log) !== null) return out;
    }
  }
  return out;
}

const states = [statesOf(1, "greedy", 300), statesOf(2, "greedy", 300), statesOf(1, "random", 200), statesOf(2, "random", 200), statesOf(3, "random", 200), statesOf(seedTaking("random", ["spendOpen"]), "random", 200)].flat();
/** States of random fights with any cards and orders, for what the sim's players seldom meet: a hunt that eats, a Rise, one that strikes and still guards. */
const wild = Array.from({ length: 30 }, (_, i) => [...loose(i + 1, 5)]).flat();
/** Turn states with no spend step: the page as a turn starts or between changes. */
const turns = [...states, ...wild].filter((s) => !s.spending && engine.observe(s).turn !== null);

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
/** The events inside a step's blocks of these names, in order: `endTurn`, Maren's end of the turn; `enemyTurn`, the hunt's. */
const within = (log: Log<GameEvent>, ...names: readonly string[]): GameEvent[] => (log as readonly LogEntry[]).flatMap((x) => ("block" in x && names.includes(x.block) ? flat(x.children) : []));

describe("a follower's orders", () => {
  it("are each taken where offered, and each refused one is refused by the engine in the module's own words", () => {
    let taken = 0;
    let refused = 0;
    for (const s of turns.slice(0, 150)) {
      const t = engine.observe(s).turn!;
      const es = quiet(s.inner);
      for (const [id, cs] of Object.entries(t.choices)) {
        for (const c of cs) {
          const key = KEY.order(Number(id), c.order);
          expect(c.why).toBe(payloadsOf(es.game).problem(es, payloadText(withOrder(t.draft, Number(id), c.order))));
          if (c.key === null) {
            expect(engine.step(s, key).ok).toBe(false);
            refused++;
            continue;
          }
          expect(c.key).toBe(key);
          // The order it has is no key of the page's; every other it may take is, with no menu before it.
          const has = sameOrder(c.order, orderOf(t.draft, Number(id)));
          expect(keysOf(s).includes(key)).toBe(!has);
          if (has) continue;
          const after = go(s, key).state;
          expect(sameOrder(orderOf(after.draft!, Number(id)), c.order)).toBe(true);
          expect(payloadsOf(es.game).problem(es, payloadText(after.draft!))).toBeNull();
          taken++;
        }
      }
    }
    expect(taken).toBeGreaterThan(100);
    expect(refused).toBeGreaterThan(20);
  });

  it("asked of a fish still in the hand are the turn as it would stand: the same answer as once it is given", () => {
    // The kin that will hold it and every number under it, before it is let go (the owner, 2026-12-21: "defenders draw
    // lines to show their interception intent!").
    let asked = 0;
    let held = 0;
    for (const s of turns.filter((_, i) => i % 4 === 0)) {
      const t = engine.observe(s).turn!;
      for (const [id, cs] of Object.entries(t.choices)) for (const c of cs) {
        const now = ahead(t, { t: "fish", follower: Number(id), order: c.order });
        if (c.key === null) {
          expect(now).toBeNull();
          continue;
        }
        if (sameOrder(c.order, orderOf(t.draft, Number(id)))) continue;
        const given = engine.observe(go(s, c.key).state).turn!;
        expect({ blocks: now!.blocks, outcome: now!.outcome }).toEqual({ blocks: given.blocks, outcome: given.outcome });
        asked++;
        held += now!.blocks.length;
      }
    }
    expect(asked).toBeGreaterThan(100);
    expect(held).toBeGreaterThan(10);
  });
});

describe("the spend step", () => {
  const s = states.find((x) => !x.spending && engine.observe(x).turn?.end.key === KEY.spendOpen && engine.observe(x).turn!.spend!.comes.length === 0)!;

  const handIn = (x: PgState) => (x.inner.screen.screen === "encounter" ? x.inner.screen.enc.piles.hand.map((h) => h.uid as number) : []);
  const spendIn = (x: PgState) => engine.observe(x).turn!.spend!;
  const extra = spendIn(s).extra;

  // Regression (the owner, 2026-12-23: "It's like the game is choosing for me instead of doing things to me"): it opened with
  // the newest cards raised and DONE lit.
  it("opens at END TURN with the hand over its limit, no card raised and DONE shut, and offers the hand's cards and the way back", () => {
    const t = engine.observe(s).turn!;
    expect(t.spend).toMatchObject({ open: false, marked: [] });
    const open = go(s, KEY.spendOpen).state;
    const o = engine.observe(open) as PgObs;
    const hand = handIn(open);
    expect(hand.length).toBe(mechOf(o)!.fall.handLimit + extra);
    expect(o.turn!.spend).toEqual({ open: true, extra, marked: [], short: extra, comes: [] });
    expect(o.turn!.end).toMatchObject({ key: KEY.endTurn(o.turn!.draft), name: "Done", why: expect.stringMatching(/^Pick/) });
    expect(engine.step(open, o.turn!.end.key).ok).toBe(false);
    expect(new Set(keysOf(open))).toEqual(new Set([...hand.map((u) => KEY.spend(u)), KEY.spendBack]));
  });

  it("raises a card a press and lets it back at a second, and DONE takes it once as many are raised as must go", () => {
    let q = go(s, KEY.spendOpen).state;
    const picks = handIn(q).slice(0, extra + 1);
    for (const [i, c] of picks.slice(0, extra).entries()) {
      expect(keysOf(q)).not.toContain(engine.observe(q).turn!.end.key);
      q = go(q, KEY.spend(c)).state;
      expect(spendIn(q)).toMatchObject({ marked: picks.slice(0, i + 1), short: extra - i - 1 });
    }
    expect(keysOf(q)).toContain(engine.observe(q).turn!.end.key);
    // One more than must go takes the place of the first she raised.
    expect(spendIn(go(q, KEY.spend(picks[extra]!)).state).marked).toEqual(picks.slice(1));
    const less = go(q, KEY.spend(picks[0]!)).state;
    expect(spendIn(less)).toMatchObject({ marked: picks.slice(1, extra), short: 1 });
    expect(engine.step(less, engine.observe(less).turn!.end.key).ok).toBe(false);
  });

  it("backs out with nothing spent, and raises what she had raised when it opens again this turn", () => {
    const pick = handIn(s)[1]!;
    const back = go(go(go(s, KEY.spendOpen).state, KEY.spend(pick)).state, KEY.spendBack).state;
    expect(back).toMatchObject({ spending: false, draft: { spend: [] } });
    expect(back.inner).toBe(s.inner);
    expect(engine.observe(back).turn).toMatchObject({ end: { key: KEY.spendOpen }, spend: { marked: [] } });
    expect(spendIn(go(back, KEY.spendOpen).state).marked).toEqual([pick]);
  });

  it("ends the turn on DONE, spending the cards raised and no other", () => {
    let q = go(s, KEY.spendOpen).state;
    const picks = handIn(q).slice(0, extra);
    for (const c of picks) q = go(q, KEY.spend(c)).state;
    const done = go(q, engine.observe(q).turn!.end.key);
    const spent = within(done.log, "endTurn").flatMap((e) => (e.e === "mech" && e.by === FALL && e.ev === FALL_EV.spend ? [e.n] : []));
    expect(spent).toEqual(picks);
    expect(done.state.named).toBeUndefined();
  });

  // Regression (three runs by hand, 2026-12-23): a card drawn as the turn played out sent itself or another away, and she was asked nothing.
  it("opens for a hand that only the turn's own draws fill: the new card goes, or the one she picks in its place", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["basket-star", "grouper"], hand: ["nip", "scraps", "krill", "moray", "settle", "goatfish", "rockfish", "grouper"], food: 6 });
    const before: PgState = { inner: w.state, draft: { orders: [], spend: [] }, spending: false };
    const grouper = w.follower("grouper").id;
    const nip = w.es.enc.piles.hand[0]!.uid as number;
    expect(engine.observe(before).turn!.spend).toBeNull();
    const eats = go(before, KEY.order(grouper, { kind: "e" })).state;
    const spendOf = (x: PgState) => engine.observe(x).turn!.spend;
    expect([spendOf(eats), engine.observe(eats).turn!.end.key]).toEqual([{ open: false, extra: 1, marked: [], short: 0, comes: [null] }, KEY.spendOpen]);
    const open = go(eats, KEY.spendOpen).state;
    const named = go(open, KEY.spend(nip)).state;
    expect([open, named, go(named, KEY.spend(nip)).state].map((x) => spendOf(x)!.marked)).toEqual([[], [nip], []]);
    // Eight kept, and the next turn's own.
    const next = 8 + FALL_TUNING.draw.perTurn;
    const holds = (x: PgState) => quiet(go(x, engine.observe(x).turn!.end.key).state.inner).enc.piles.hand.map((h) => h.uid as number);
    expect([holds(open).length, holds(open).includes(nip), holds(named).length, holds(named).includes(nip)]).toEqual([next, true, next, false]);
    // A turn of the pack's that names it is made by the same presses.
    const key = `endTurn:${payloadText({ orders: [{ follower: grouper, kind: "e" }], spend: [nip] })}`;
    expect(engine.pack!.route(before, [key])).toEqual([KEY.order(grouper, { kind: "e" }), KEY.spendOpen, KEY.spend(nip), key]);
  });
});

describe("a draft's order", () => {
  it("puts a guard behind those already there, and one taken out and put back is the last of them", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["grouper", "rockfish"] });
    const [a, b] = w.s.followers.map((f) => f.id) as [number, number];
    const put = (d: FallPayload, id: number, o: OrderChoice) => ordered(w.state, d, id, o);
    const [h, away]: OrderChoice[] = [{ kind: "g", guards: "h" }, { kind: "w" }];
    const both = put(put({ orders: [], spend: [] }, b, h!), a, h!);
    const turned = put(put(both, b, away!), b, h!);
    expect([both, turned].map((d) => payloadText(d))).toEqual([`${b}:g>h,${a}:g>h`, `${a}:g>h,${b}:g>h`]);
    const key = `endTurn:${payloadText(turned)}`;
    expect(engine.pack!.route({ inner: w.state, draft: both, spending: false }, [key]).at(-1)).toBe(key);
  });

  it("sends strikers and eaters in the order they were told, and one called back and told again is the last of them", () => {
    // Regression (the first stranger's run, 2026-12-23): they went as they had joined, whichever she sent first.
    const w = new Water({ hunt: "a1-shark", floor: ["grouper", "rockfish", "moray"], food: 5 });
    const [a, b, c] = w.s.followers.map((f) => f.id) as [number, number, number];
    for (const kind of ["s", "e"] as const) {
      const all = [c, a, b].reduce<FallPayload>((d, id) => ordered(w.state, d, id, { kind }), { orders: [], spend: [] });
      const again = ordered(w.state, ordered(w.state, all, c, { kind: "w" }), c, { kind });
      expect([all, again].map((d) => payloadText(d))).toEqual([`${c}:${kind},${a}:${kind},${b}:${kind}`, `${a}:${kind},${b}:${kind},${c}:${kind}`]);
      const key = `endTurn:${payloadText(again)}`;
      expect(engine.pack!.route({ inner: w.state, draft: all, spending: false }, [key]).at(-1)).toBe(key);
    }
  });

  // A guard would else stand before a strike nobody makes, once the one whose blow wakes the Seal is called back.
  it("takes the guard back with the strike it stood before, where the hunter's strikes hang on her orders", () => {
    const w = new Water({ hunt: "a2-seal", floor: ["grouper^1", "rockfish"] });
    (w.es.enc as { enemies: unknown[] }).enemies = w.es.enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
    const [a, b] = w.s.followers.map((f) => f.id) as [number, number];
    const lanes = (d: FallPayload) => outcomeOf(w.state, d)!.strikes.map((x) => x.ref);
    const strikes = ordered(w.state, { orders: [], spend: [] }, a, { kind: "s" });
    const guarded = ordered(w.state, strikes, b, { kind: "g", guards: "h" });
    const back = ordered(w.state, guarded, a, { kind: "w" });
    expect([lanes(strikes)[0], orderOf(guarded, b), lanes(back), orderOf(back, b)]).toEqual(["h", { kind: "g", guards: "h" }, [], { kind: "w" }]);
  });

  // Regression (Carmine risen, played by mouse, 2026-12-23): of three strikes only the first, which would kill her, had its number; the two behind it lay there as if they did not come.
  it("every strike is told on a turn that kills her, those behind the one she dies of too", () => {
    const w = new Water({ hunt: "boss-3", floor: ["grouper^9"] });
    const lanes = (hp: number) => {
      w.state.run.hp = hp;
      const o = outcomeOf(w.state, { orders: [], spend: [] })!;
      return [o.after.hp, o.strikes.map((x) => [x.ref, x.comes, x.lands, x.reaches])];
    };
    const [left, whole] = lanes(60);
    expect(left).toBeGreaterThan(0);
    expect((whole as unknown[]).length).toBeGreaterThan(1);
    expect(lanes(1)).toEqual([0, whole]);
  });
});
