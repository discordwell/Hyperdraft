// Passing a card on a reward page pays a little health and gold, and Skip says exactly how much before it is pressed
// (core `passPay`; the owner, 2026-12-22, BRIEF 5.95), at a desk and on a phone. The heals a reward tells of besides, a
// bunk's on the way and the one between the acts, stay true for a card taken and for a card passed.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Committed, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import { restedOf } from "../slice.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { nextTip, skipWords } from "../views.tsx";

const pays = game.content.economy.passPays!;
const FRAMES = script(null).frames;

/** A scripted reward, with `short` health missing. */
function reward(short: number, id = "reward"): DelveState {
  const f = FRAMES.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  const s = f.save as DelveState;
  return { ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: s.inner.run.maxHp - short } } };
}
const keyOf = (s: DelveState, t: string) => engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === t)!.key;
function press(s: DelveState, t: string): DelveState {
  const r = engine.step(s, keyOf(s, t));
  if (!r.ok) throw new Error(r.reason);
  return r.state;
}
const healedBy = (s: DelveState, t: string): number => press(s, t).inner.run.hp - s.inner.run.hp;

/** The page's skip control, tags and all, on a desk or a phone. */
function skipOn(state: DelveState, form: "desk" | "phone"): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = form === "phone" ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  const button = (markup.match(/<button[\s\S]*?<\/button>/g) ?? []).find((t) => t.includes('data-move-on="skip"'));
  if (button === undefined) throw new Error("no skip on the page");
  return button;
}
const words = (markup: string): string => markup.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const signs = (markup: string): string[] => [...markup.matchAll(/data-pass-pays="([^"]+)"/g)].map((m) => m[1]!);

describe("Skip on a card reward", () => {
  it.each(["desk", "phone"] as const)("says what it pays by the signs for health and gold, and pays that (%s)", (form) => {
    const s = reward(10);
    const skip = skipOn(s, form);
    expect(words(skip)).toBe(`Skip for +${pays.health} +${pays.gold}`);
    expect(signs(skip)).toEqual(["health", "gold"]);
    expect(engine.name(engine.observe(s), keyOf(s, "skipCard"))).toBe(`Skip the card for ${pays.health} health and ${pays.gold} gold`);
    const after = press(s, "skipCard").inner.run;
    expect([after.hp - s.inner.run.hp, after.gold - s.inner.run.gold]).toEqual([pays.health, pays.gold]);
  });

  it.each(["desk", "phone"] as const)("says only the health there is room for, and none at full health (%s)", (form) => {
    expect(words(skipOn(reward(1), form))).toBe(`Skip for +1 +${pays.gold}`);
    const whole = skipOn(reward(0), form);
    expect(words(whole)).toBe(`Skip for +${pays.gold}`);
    expect(signs(whole)).toEqual(["gold"]);
  });

  it("stays a plain Skip on the run's first choice, which pays nothing", () => {
    const skip = skipOn(reward(0, FRAME.opening), "desk");
    expect(words(skip)).toBe("Skip");
    expect(signs(skip)).toEqual([]);
  });

  it("says it in words behind its hover, and at full health that it heals when you are hurt too", () => {
    expect(skipWords(null).line).toBe("Take no card. Your deck stays as it is.");
    expect(skipWords({ health: 2, gold: 4 })).toEqual({ title: "Skip", line: "Take no card, and get 2 health and 4 gold. Your deck stays as it is." });
    expect(skipWords({ health: 0, gold: 4 }).line).toBe(`Take no card, and get 4 gold. Your deck stays as it is. When you are hurt it heals you up to ${pays.health} too.`);
  });
});

describe("the heal between the acts, beside a skip that heals", () => {
  it("is what a card taken gives back, and the tooltip says a skip's where it is another number", () => {
    let differs = 0;
    for (const short of [1, 2, 9, 30]) {
      const s = reward(short, FRAME.rewardActEnd);
      const o = engine.observe(s);
      const pass = o.inner.screen.view === "reward" && o.inner.screen.choice.choice === "card" ? o.inner.screen.choice.pass!.health : 0;
      const taken = healedBy(s, "takeCard");
      const skipped = healedBy(s, "skipCard") - pass;
      expect(o.next?.heal, `${short} short`).toBe(taken);
      expect(o.next?.skipHeal ?? taken, `${short} short`).toBe(skipped);
      expect(nextTip(o.next!).line.includes(`(${skipped} if you skip)`), `${short} short`).toBe(skipped !== taken && taken > 0);
      if (skipped !== taken) differs++;
    }
    expect(differs).toBeGreaterThan(0);
  });
});

describe("a rest a skip goes straight on through", () => {
  it("counts the rest's own heal, not what the skip paid", () => {
    // The step as the slice reads it: a rest stop taken between the two pages, with `gain` health over it.
    const s = reward(40);
    const before = engine.observe(s);
    const map = before.inner.run.map!;
    const rest = Object.entries(game.content.map!.kinds).find(([, k]) => k.does.does === "rest")![0];
    const at = (been: string, hp: number) => ({ ...before, inner: { ...before.inner, run: { ...before.inner.run, hp, map: { ...map, stops: [{ ...map.stops[0]!, id: "a-rest", kind: rest, been }] } } } });
    const step = (t: string) => ({ before: at("ahead", 20), after: at("taken", 32), action: { t: "inner", action: { t } } }) as unknown as Pick<Committed<Shape>, "before" | "action" | "after">;
    expect(restedOf(step("takeCard"))).toBe(12);
    expect(restedOf(step("skipCard"))).toBe(12 - pays.health);
  });
});
