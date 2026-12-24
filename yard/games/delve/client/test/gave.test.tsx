// What an event, a trade or a night at the forge gives (gave.tsx; 2026-12-23): the event's page shows it with its name and
// its words, and every step that gives something to keep says what, so that it is seen on its way to where it is kept.
// Regression (a fresh player at Tansy's Cups, 2026-12-23): a bet won "her best piece", and the page never said what it was.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/gave.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { EVENTS, betOf } from "../../content/events.ts";
import { freeOf } from "../../mechanics/course/forge.ts";
import { numberWord } from "../../mechanics/course/words.ts";
import { COURSE } from "../../mechanics/types.ts";
import { cues } from "../beats.tsx";
import type { Gave } from "../event.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { givenBy, nightOf, paidBy } from "../slice.tsx";
import { choiceKey, eventAt } from "./event-at.ts";
import { script } from "./scripted.ts";

/** The page a run stands at, and the page after each press. */
function pages(s: DelveState, press: readonly string[], phone: boolean): readonly string[] {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  const b = phone ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  const draw = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  return [draw(), ...press.map((k) => {
    expect(store.press(k as Parameters<typeof store.press>[0])).toBeNull();
    store.settleNow();
    return draw();
  })];
}

/** The words of a page, with no tag between them. */
const said = (page: string): string => page.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
const plain = (s: string): string => s.replace(/[*_[\]{}]/g, "");

const oreIn = (o: DelveObs) => Object.values(o.ore).reduce((n, x) => n + x, 0);
const freeIn = (s: DelveState) => freeOf(s.inner.run.mech?.[COURSE] ?? null);

describe("an event's page shows what the choice taken gave", () => {
  const CHOICES = EVENTS.filter((e) => e.dig === undefined).flatMap((e) => e.choices.map((c, i) => ({ e, c, i, ways: betOf(c)?.length ?? 1 })));

  it("every choice of every event, each way it may fall, as the run holds it after", () => {
    const seen = new Set<Gave["k"]>();
    for (const { e, c, i, ways } of CHOICES) {
      const fell = new Set<string>();
      for (let seed = 1; seed <= 40 && fell.size < ways; seed++) {
        const s = eventAt(e.id, { act: e.acts[0]!, gold: 300, hp: 20, seed });
        const before = engine.observe(s);
        expect(before.event?.id).toBe(e.id);
        expect(before.event?.gave, "nothing is given before a choice").toEqual([]);
        const key = choiceKey(before, i);
        if (key === undefined) throw new Error(`${e.id}: ${c.label} cannot be taken`);
        const r = engine.step(s, key);
        if (!r.ok) throw new Error(`${e.id}: ${c.label}`);
        const after = engine.observe(r.state);
        // Walk on leaves the page.
        if (after.event === undefined) {
          fell.add("on");
          continue;
        }
        const way = JSON.stringify([after.event.said, after.event.gave.map((g) => g.k), after.inner.run.hp]);
        if (fell.has(way)) continue;
        fell.add(way);
        const paid = (k: "gold" | "ore") => c.pays.reduce((n, x) => n + (x.k === k ? -x.n : 0), 0);
        const had = before.inner.run;
        const has = after.inner.run;
        const want: Gave[] = [
          ...has.relics.filter((x) => had.relics.every((y) => y.relic !== x.relic)).map((x): Gave => ({ k: "keepsake", relic: x.relic })),
          ...has.deck.filter((x) => had.deck.every((y) => y.uid !== x.uid)).map((x): Gave => ({ k: "card", uid: x.uid as unknown as number })),
          ...[["gold", has.gold - had.gold + paid("gold")], ["raise", freeIn(r.state) - freeIn(s)]].flatMap(([k, n]) => ((n as number) > 0 ? [{ k, n } as Gave] : [])),
        ];
        expect(after.event.gave.filter((g) => g.k !== "ore"), `${e.id}: ${c.label}`).toEqual(want);
        expect(after.event.gave.reduce((n, g) => n + (g.k === "ore" ? g.n : 0), 0)).toBe(Math.max(0, oreIn(after) - oreIn(before) + paid("ore")));
        const healed = has.hp - had.hp;
        if (healed > 0) seen.add("hp");
        for (const g of want) seen.add(g.k);
        for (const phone of [false, true]) {
          const page = pages(s, [key], phone)[1]!;
          const at = `${e.id}: ${c.label}${phone ? " on a phone" : ""}`;
          expect(page.includes("data-gave="), at).toBe(want.length > 0 || healed > 0);
          // 2026-12-23, as asked for fewer words: what came of it is said only where the page has nothing to show.
          expect(page.includes("data-event-said"), at).toBe(want.length === 0 && healed <= 0);
          if (healed > 0) expect(page, at).toContain(`You got back ${healed} health.`);
          for (const g of want) {
            if (g.k === "keepsake") {
              const relic = has.relics.find((x) => x.relic === g.relic)!;
              const row = page.slice(page.indexOf(`data-gave-relic="${g.relic}"`));
              expect(row, at).toContain(`data-art="relic/${g.relic}"`);
              expect(said(row), at).toContain(relic.name);
              expect(said(row), at).toContain(plain(relic.text).split(" ").slice(0, 3).join(" "));
            } else if (g.k === "card") expect(page, at).toMatch(new RegExp(`data-card-uid="${g.uid}" data-card-zone="gave"`));
            else expect(page.slice(page.indexOf(`data-gave-much="${g.k}"`)), at).toContain(`+${"n" in g ? g.n : 0}`);
          }
        }
      }
      expect(fell.size, `${e.id}: ${c.label}, the ways it fell`).toBe(ways);
    }
    expect([...seen].sort()).toEqual(["card", "gold", "hp", "keepsake", "raise"]);
  });

  // Regression (a run filmed, 2026-12-23): the 6 health the cottage's anvil costs went off the run bar without a sound.
  it("what a choice costs her in health is heard once, and a choice that costs none is not", () => {
    let paid = 0;
    for (const { e, c, i } of CHOICES) for (let seed = 1; seed <= 8; seed++) {
      const s = eventAt(e.id, { act: e.acts[0]!, gold: 300, hp: 20, seed }), before = engine.observe(s), r = engine.step(s, choiceKey(before, i)!);
      if (!r.ok) throw new Error(`${e.id}: ${c.label}`);
      const after = engine.observe(r.state), costs = after.inner.run.hp < before.inner.run.hp;
      if (costs) paid++;
      for (const level of ["light", "off"] as const) {
        const laid = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level, reach: () => 0 } } as never, "normal").cues;
        expect(laid.flatMap((x) => x.beats).filter((b) => b.beat === "sound" && b.sound === "hit.wren").length, `${e.id}: ${c.label}, seed ${seed}, motion ${level}`).toBe(costs ? 1 : 0);
      }
    }
    expect(paid).toBeGreaterThan(8);
  });

  it("sets out as many of the tinker's cups as the odds of finding the stone", () => {
    const cups = EVENTS.find((e) => e.id === "cups")!;
    for (const c of cups.choices) {
      const bet = betOf(c);
      if (bet === null) continue;
      const total = bet.reduce((n, o) => n + o.weight, 0);
      expect(cups.opening!.toLowerCase()).toContain(`${numberWord(total / bet[0]!.weight)} cups`);
    }
  });
});

describe("what a step gave to keep", () => {
  const frame = (id: string, run: Partial<DelveState["inner"]["run"]> = {}): DelveState => {
    const f = script(null).frames.find((x) => x.id === id);
    if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
    const s = f.save as DelveState;
    return { ...s, inner: { ...s.inner, run: { ...s.inner.run, ...run } } } as DelveState;
  };
  type Took = (a: { readonly t: string; readonly payload?: string }) => boolean;
  /** Each step of a kind that a state allows: what stood before it, and after. */
  const stepsFrom = (s: DelveState, is: Took) =>
    engine.observe(s).legal.flatMap((l) => {
      if (l.action.t !== "inner" || !is(l.action.action)) return [];
      const r = engine.step(s, l.key);
      if (!r.ok) throw new Error(`${l.key}: ${r.reason}`);
      return [{ key: l.key as string, before: engine.observe(s), after: engine.observe(r.state), action: l.action }];
    });
  /** The keepsakes and cards a run holds after a step and did not before. */
  const newIn = (before: DelveObs, after: DelveObs) => ({
    relics: after.inner.run.relics.filter((x) => before.inner.run.relics.every((y) => y.relic !== x.relic)).map((x) => x.relic as string),
    cards: after.inner.run.deck.filter((x) => before.inner.run.deck.every((y) => y.uid !== x.uid)).map((x) => x.uid as unknown as number),
  });

  // Each state is made for its step. Regression (the coordinator, 2026-12-23): two whole runs were walked for them, and
  // with the next rules no event or trader on either's road gave a thing.
  it("is each keepsake and card an event gave", () => {
    const steps = EVENTS.filter((e) => e.dig === undefined).flatMap((e) => stepsFrom(eventAt(e.id, { act: e.acts[0]!, gold: 300, hp: 20 }), (a) => a.t === "mech" && a.payload?.startsWith("event:") === true).filter((x) => x.after.event !== undefined));
    const gave = steps.filter(({ before, after }) => Object.values(newIn(before, after)).flat().length > 0);
    expect(gave.length).toBeGreaterThan(0);
    for (const { key, before, after } of steps) expect(givenBy({ before, after }, null), key).toEqual(gave.some((g) => g.after === after) ? newIn(before, after) : null);
  });

  it("is each keepsake and card bought or traded for at the trader's", () => {
    for (const t of ["buyRelic", "buyCard", "tradeCard"]) {
      const steps = stepsFrom(frame("trader", { gold: 999 }), (a) => a.t === t);
      expect(steps.length, t).toBeGreaterThan(0);
      for (const { key, before, after } of steps) {
        const got = newIn(before, after);
        expect(Object.values(got).flat().length, key).toBe(1);
        expect(givenBy({ before, after }, null), key).toEqual(got);
      }
    }
  });

  it("is paid for at the trader's with the card given, as the deck held it, and with gold, which go to the honesty box", () => {
    const paid = (t: string, id = "trader") => stepsFrom(frame(id, { gold: 999 }), (a) => a.t === t).map(({ key, before, after, action }) => ({ key, was: before.inner.run, is: after.inner.run, paid: paidBy({ before, after, action }) }));
    const trades = paid("tradeCard");
    expect(trades.length).toBeGreaterThan(0);
    const left = (was: DelveObs["inner"]["run"], is: DelveObs["inner"]["run"]) => was.deck.filter((c) => is.deck.every((x) => x.uid !== c.uid));
    for (const { key, was, is, paid } of trades) expect([paid?.card, paid?.crushed], key).toEqual([...left(was, is), false]);
    expect(new Set(trades.map((x) => x.paid?.gold))).toEqual(new Set([0, 75]));
    for (const { key, was, is, paid: p } of [...paid("buyCard"), ...paid("buyRelic")]) expect(p, key).toEqual({ card: null, crushed: false, gold: was.gold - is.gold });
    // The crusher's own goes into the crusher, and its gold into the box.
    for (const { key, was, is, paid: p } of paid("removeCard")) expect(p, key).toEqual({ card: left(was, is)[0], crushed: true, gold: was.gold - is.gold });
    // Leaving pays nothing, nor does a card taken anywhere else.
    for (const { key, paid: p } of [...paid("leaveFence"), ...paid("takeCard", "reward")]) expect(p, key).toBeNull();
  });

  it("is the card raised overnight, and nothing of a fight's reward", () => {
    const nights = stepsFrom(frame("rest"), (a) => a.t === "mech" && a.payload?.startsWith("sit:") === true);
    expect(nights.length).toBeGreaterThan(0);
    for (const step of nights) {
      const uid = Number(/sit:(\d+)/.exec(step.key)![1]);
      expect(givenBy(step, nightOf(step as unknown as Parameters<typeof nightOf>[0])), step.key).toEqual({ relics: [], cards: [uid] });
    }
    const picks = stepsFrom(frame("reward"), (a) => a.t === "takeCard");
    expect(picks.length).toBeGreaterThan(0);
    for (const { key, before, after } of picks) {
      expect(newIn(before, after).cards.length, key).toBe(1);
      expect(givenBy({ before, after }, null), key).toBeNull();
    }
  });
});
