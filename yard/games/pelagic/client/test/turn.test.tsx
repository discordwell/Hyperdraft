// The turn as the page sets it (../turn.tsx): the outcome the page shows before END TURN is core's end-turn plan of the
// draft and what the step then does (LN2061d, `page.says-true`); each order a ring offers is one the module takes, and
// each it refuses carries the module's own words; a follower that joined this turn is offered a guard or a wait alone;
// the ink toggles as the module allows; the spend step opens at END TURN with the hand over its limit, marks
// the newest, takes a pick, backs out with nothing spent, and DONE spends what is marked; the basic sources and the
// button are offered between fights, each by its key, with what it stands at (the T7 engine unit, round 1, 2026-12-20).
//
// Every card, foe and number here is read from the pack: the probes tune and add cards beside this stage (LN381).

import { describe, expect, it } from "vitest";
import type { GameEvent, LogEntry, MechEvent } from "../../../../packages/core/src/index.ts";
import { endTurnPlan, payloadsOf } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Log } from "../../../../packages/shell/src/game.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { theHunter } from "../../mechanics/fall/floor.ts";
import { fallOf } from "../../mechanics/state.ts";
import { FALL, FALL_EV, payloadText } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import type { OrderChoice, PgObs, PgState } from "../shape.tsx";
import { KEY, mechOf } from "../shape.tsx";
import { BUTTON_KEY, ahead, orderOf, outcomeOf, played, quiet, sameOrder, withOrder } from "../turn.tsx";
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
/** Turn states with no spend step: the page as a turn starts or between changes. */
const turns = states.filter((s) => !s.spending && engine.observe(s).turn !== null);

/** The modules' events inside a step's `endTurn` block: Maren's end of the turn, before the hunt acts. */
function endTurnEvents(log: Log<GameEvent>): GameEvent[] {
  const block = (log as readonly LogEntry[]).find((x) => "block" in x && x.block === "endTurn");
  const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
  return block === undefined || !("block" in block) ? [] : flat(block.children);
}

const asMech = (e: GameEvent): MechEvent | null => (e.e === "mech" ? (e.about === undefined ? { by: e.by, ev: e.ev, n: e.n } : { by: e.by, ev: e.ev, n: e.n, about: e.about }) : null);

describe("the outcome before END TURN", () => {
  it("is core's end-turn plan of the draft: its events, the hits before and past the guards, and whether it can be known", () => {
    let n = 0;
    for (const s of turns) {
      const t = engine.observe(s).turn!;
      const drafts = [t.draft, ...(t.ink.key !== null ? [{ ...t.draft, ink: !t.draft.ink }] : [])];
      for (const d of drafts) {
        const plan = endTurnPlan(played(s.inner), s.inner, payloadText(d));
        const o = outcomeOf(s.inner, d);
        if (plan === null) throw new Error(`core refuses the draft ${payloadText(d)}`);
        expect(o!.events).toEqual(plan.mech ?? []);
        expect(o!.maren).toEqual({ total: plan.total, afterBlock: plan.afterBlock, unknown: plan.unknown.some((u) => u.why === "hiddenIntents") && !(d.ink && mechOf(engine.observe(s))!.ink.cut.stop) });
        n++;
      }
      expect(t.outcome).toEqual(outcomeOf(s.inner, t.draft));
    }
    expect(n).toBeGreaterThan(300);
  });

  it("says what END TURN's step does before the hunt acts: the same events, and what the hunter loses", () => {
    let n = 0;
    let hit = 0;
    for (const s of turns) {
      const t = engine.observe(s).turn!;
      if (t.end.key === KEY.spendOpen || t.outcome === null || t.outcome.maren.unknown) continue;
      const hunter = theHunter(quiet(s.inner));
      const r = go(s, t.end.key);
      const done = endTurnEvents(r.log);
      expect(t.outcome.events).toEqual(done.flatMap((e) => asMech(e) ?? []));
      const lost = done.reduce((m, e) => (e.e === "hp" && e.unit.unit === "enemy" && e.unit.uid === hunter && e.delta < 0 ? m - e.delta : m), 0);
      expect(t.outcome.hunter).toBe(lost);
      // What it says eats, blocks and sinks is read from those events.
      const fall = t.outcome.events.filter((e) => e.by === FALL);
      expect(t.outcome.eats.reduce((m, e) => m + e.bites, 0)).toBe(fall.filter((e) => e.ev === FALL_EV.eat || e.ev === FALL_EV.gulp).reduce((m, e) => m + e.n, 0));
      expect(t.outcome.blocks.length).toBe(fall.filter((e) => e.ev === FALL_EV.block).length);
      n++;
      if (lost > 0) hit++;
    }
    expect(n).toBeGreaterThan(100);
    expect(hit).toBeGreaterThan(10);
  });

  it("names what the hunt's turn after it does too, as END TURN's step does it: each follower that dies and what the hunt eats", () => {
    // Regression (the slice's p1 lookers, 2026-12-20): the outcome read only Maren's end of the turn, so a guard the
    // hunt's strike killed and the kin eating from the fall were never said before END TURN.
    const blocks = (log: Log<GameEvent>, names: readonly string[]): GameEvent[] => {
      const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
      return (log as readonly LogEntry[]).flatMap((x) => ("block" in x && names.includes(x.block) ? flat(x.children) : []));
    };
    let n = 0;
    let lateDeaths = 0;
    let eats = 0;
    for (const s of turns) {
      const t = engine.observe(s).turn!;
      if (t.end.key === KEY.spendOpen || t.outcome === null || t.outcome.maren.unknown) continue;
      const r = go(s, t.end.key);
      // The preview counts every strike of the hunt's turn; the fight stops at the one that fells her.
      if (engine.ended(r.log) === "lost") continue;
      const fall = blocks(r.log, ["endTurn", "enemyTurn"]).flatMap((e) => asMech(e) ?? []).filter((e) => e.by === FALL);
      const of = (ev: string) => fall.filter((e) => e.ev === ev);
      expect([...t.outcome.dies.followers].sort()).toEqual(of(FALL_EV.sink).flatMap((e) => (e.about?.block === undefined ? [] : [e.about.block])).sort());
      expect(t.outcome.huntEats).toBe(of(FALL_EV.huntEats).reduce((m, e) => m + e.n, 0));
      n++;
      const early = t.outcome.events.filter((e) => e.by === FALL && e.ev === FALL_EV.sink && e.about?.block !== undefined).length;
      if (t.outcome.dies.followers.length > early) lateDeaths++;
      if (t.outcome.huntEats > 0) eats++;
    }
    expect(n).toBeGreaterThan(100);
    expect(lateDeaths, "a follower the hunt's turn kills").toBeGreaterThan(0);
    expect(eats, "a turn the hunt eats").toBeGreaterThan(0);
  });
});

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

  it("of one that joined this turn are a guard and a wait alone", () => {
    let n = 0;
    for (const s of turns) {
      const t = engine.observe(s).turn!;
      for (const f of fallOf(quiet(s.inner))?.followers ?? []) {
        if (!f.isNew) continue;
        const kinds = (t.choices[f.id] ?? []).filter((c) => c.key !== null).map((c) => c.order.kind);
        expect(kinds.every((k) => k === "g" || k === "w")).toBe(true);
        expect(kinds).toContain("w");
        n++;
      }
    }
    expect(n).toBeGreaterThan(10);
  });

  it("asked of a fish still in the hand are the turn as it would stand: the same answer as once it is given", () => {
    // The kin that will hold it and every number under it, before it is let go (the owner, 2026-12-21: "defenders draw
    // lines to show their interception intent!").
    let asked = 0;
    let held = 0;
    for (const s of turns.filter((_, i) => i % 4 === 0)) {
      const t = engine.observe(s).turn!;
      for (const [id, cs] of Object.entries(t.choices)) for (const c of cs) {
        const now = ahead(t, Number(id), c.order);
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

describe("the ink", () => {
  it("toggle as the module allows, each refusal in its words; the fight's first ink is hers to toggle, never the game's", () => {
    let toggled = 0;
    let firstOffered = 0;
    for (const s of turns.slice(0, 200)) {
      const o = engine.observe(s);
      const t = o.turn!;
      const ink = mechOf(o)!.ink;
      // The game never inks for her (the owner, 2026-12-21): no ink is given, and the fight's first is a toggle.
      expect(ink.given).toBe(false);
      if (ink.inks === 0 && t.ink.key !== null) firstOffered++;
      if (t.ink.key !== null) {
        const after = go(s, t.ink.key).state;
        expect(after.draft!.ink).toBe(!t.draft.ink);
        expect(engine.observe(after).turn!.ink.key).toBe(KEY.ink(t.draft.ink));
        toggled++;
      }
    }
    expect(toggled).toBeGreaterThan(50);
    expect(firstOffered).toBeGreaterThan(0);
  });
});

describe("the spend step", () => {
  const s = states.find((x) => !x.spending && engine.observe(x).turn?.end.key === KEY.spendOpen)!;

  it("opens at END TURN with the hand over its limit, the newest marked, and offers the hand's cards, the way back and DONE", () => {
    const t = engine.observe(s).turn!;
    expect(t.spend).toMatchObject({ open: false, marked: [] });
    const open = go(s, KEY.spendOpen).state;
    const o = engine.observe(open) as PgObs;
    const hand = o.screen.view === "encounter" ? o.screen.hand.map((h) => h.uid as number) : [];
    expect(hand.length).toBe(mechOf(o)!.fall.handLimit + t.spend!.extra);
    expect(o.turn!.spend).toEqual({ open: true, extra: t.spend!.extra, marked: hand.slice(-t.spend!.extra) });
    expect(o.turn!.end).toEqual({ key: KEY.endTurn(o.turn!.draft), name: "Done" });
    expect(new Set(keysOf(open))).toEqual(new Set([...hand.map((u) => KEY.spend(u)), KEY.spendBack, o.turn!.end.key]));
  });

  it("takes a pick, keeps no more marked than the extra, and backs out with nothing spent", () => {
    const open = go(s, KEY.spendOpen).state;
    const t = engine.observe(open).turn!;
    const hand = open.inner.screen.screen === "encounter" ? open.inner.screen.enc.piles.hand.map((h) => h.uid as number) : [];
    const pick = hand.find((u) => !t.spend!.marked.includes(u))!;
    const picked = go(open, KEY.spend(pick)).state;
    expect(picked.draft!.spend).toContain(pick);
    expect(picked.draft!.spend.length).toBe(t.spend!.extra);
    const unpicked = go(picked, KEY.spend(pick)).state;
    expect(unpicked.draft!.spend).not.toContain(pick);
    const back = go(picked, KEY.spendBack).state;
    expect(back.spending).toBe(false);
    expect(back.draft!.spend).toEqual([]);
    expect(back.inner).toBe(s.inner);
    expect(engine.observe(back).turn!.end.key).toBe(KEY.spendOpen);
  });

  it("ends the turn on DONE, spending the cards marked and no other", () => {
    const open = go(s, KEY.spendOpen).state;
    const t = engine.observe(open).turn!;
    const hand = open.inner.screen.screen === "encounter" ? open.inner.screen.enc.piles.hand.map((h) => h.uid as number) : [];
    const pick = hand.find((u) => !t.spend!.marked.includes(u))!;
    const picked = go(open, KEY.spend(pick)).state;
    const marked = picked.draft!.spend;
    const done = go(picked, engine.observe(picked).turn!.end.key);
    const spent = endTurnEvents(done.log).flatMap((e) => (e.e === "mech" && e.by === FALL && e.ev === FALL_EV.spend ? [e.n] : []));
    expect([...spent].sort((a, b) => a - b)).toEqual([...marked].sort((a, b) => a - b));
  });
});

describe("the basic sources and the button between fights", () => {
  it("are offered on the board by their keys, with what each stands at, and a setting taken changes it", () => {
    const s = start(5);
    const o = engine.observe(s);
    expect(o.turn).toBeNull();
    const gang = o.gang!;
    expect(gang.settings.length).toBeGreaterThan(0);
    const legal = keysOf(s);
    for (const x of gang.settings) {
      expect(legal).toContain(x.key);
      expect(x.now).toBeTruthy();
      expect(engine.name(o, x.key as string as ActionKey)).toBe(x.name);
    }
    const add = gang.settings.find((x) => x.key.includes(":add:"))!;
    const after = engine.observe(go(s, add.key).state).gang!;
    const now = (g: typeof gang) => Number(/^([0-9]+)/.exec(g.settings.find((x) => x.key === add.key)!.now!)![1]);
    expect(now(after)).toBe(now(gang) + 1);
    if (gang.button !== null) {
      expect(gang.button.key).toBe(BUTTON_KEY);
      expect(legal).toContain(BUTTON_KEY);
      expect(gang.button.gives).toBeTruthy();
    }
  });

  it("are not offered in a fight", () => {
    for (const s of turns.slice(0, 20)) expect(engine.observe(s).gang).toBeNull();
  });
});

describe("a draft's order", () => {
  it("is written once a follower, as the payload writes it", () => {
    const d = { orders: [{ follower: 4, kind: "s" as const }], ink: false, spend: [] };
    const g: OrderChoice = { kind: "g", guards: "h" };
    expect(withOrder(withOrder(d, 2, g), 4, { kind: "e" })).toEqual({ ...d, orders: [{ follower: 2, kind: "g", guards: "h" }, { follower: 4, kind: "e" }] });
  });
});
