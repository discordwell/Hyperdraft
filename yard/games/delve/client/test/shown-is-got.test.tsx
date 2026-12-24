// The card a page shows is the card that lands in the pack, wherever a run is offered one outside a fight: its metal, its
// numbers and its words. Regression (found on the bench's own page, 2026-12-23): in Act 3 a look at the Drystone Wall for
// sale said 10, and the one bought was of roots-metal and said 48; and the card the tinker asked for was shown as stone
// whatever its metal. LN446: a preview is exactly what happens.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/shown-is-got.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { EVENTS, betOf, givesOf } from "../../content/events.ts";
import { swingPayload } from "../../mechanics/course/digsite.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import type { Sign } from "../event.ts";
import client from "../index.tsx";
import { heldBy, namedIn } from "../named.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { inMetal, stallOf } from "../stall.tsx";
import { choiceLine } from "../views.tsx";
import { choiceKey, eventAt } from "./event-at.ts";
import { script } from "./scripted.ts";

const said = (page: string): string => page.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const plain = (s: string): string => s.replace(/[*_[\]{}]/g, "");

const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const desk = boxFor({ w: 1440, h: 900 });
if (!desk.ok) throw new Error("no box");
const drawn = (node: ReactNode): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: desk.box }, node)));

/** The cards a sentence shows when pointed at, each with its metal and all that is said of it. */
function shows(text: string, o: DelveObs) {
  const page = drawn(namedIn(text, heldBy(o)).extra?.node ?? null);
  return page.split("<div data-shows-card=").slice(1).map((row) => {
    const [, card, tier] = /^"([^"]+)" data-shows-tier="(\d+)"/.exec(row)!;
    return { card: card!, tier: Number(tier), says: said(row.slice(row.indexOf(">") + 1)) };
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

const at = (id: string): DelveState => {
  const f = script(null).frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};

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
    for (const e of EVENTS) for (const i of e.choices.keys()) for (const act of e.acts) for (const seed of SEEDS) for (const lacks of [0, 5, 40]) {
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
    for (const e of EVENTS.filter((x) => x.dig !== undefined)) for (const act of e.acts) for (const seed of SEEDS.slice(0, 4)) {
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
      const s = at(id), before = engine.observe(s), screen = before.inner.screen;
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
    const s = at(FRAME.trader);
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
