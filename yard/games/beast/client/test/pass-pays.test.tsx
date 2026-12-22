// Passing a card on a reward page pays a little health and prize money, and its control says exactly how much before it
// is pressed (core `passPay`; the owner, 2026-12-22, BRIEF 5.95), at a desk and on a phone. The heal is the control's
// own word: no page stands up after to say he healed.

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
import client from "../index.tsx";
import type { BeastState, Model, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { rewardParts, skipTip } from "../views.tsx";

const pays = game.content.economy.passPays!;
const engine = client.engine;
const frames = client.frames.scripted(null);

/** A fight's card reward, with `short` health missing. */
function reward(short: number): BeastState {
  const f = frames.find((x) => x.save !== null && x.tags.includes("page:reward") && engine.legal(engine.observe(x.save as never)).some((l) => l.action.t === "skipCard"));
  if (f === undefined) throw new Error("no frame stands at a card reward");
  const s = f.save as BeastState;
  return { ...s, run: { ...s.run, hp: s.run.maxHp - short } };
}

/** The page's skip control, tags and all, on a desk or a phone. */
function skipOn(state: BeastState, form: "desk" | "phone"): string {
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

describe("SKIP on a card reward", () => {
  it.each(["desk", "phone"] as const)("says what it pays by the signs for health and prize money, and pays that (%s)", (form) => {
    const s = reward(10);
    const skip = skipOn(s, form);
    expect(words(skip)).toBe(`SKIP FOR +${pays.health} +${pays.gold}`);
    expect(signs(skip)).toEqual(["health", "prize"]);
    const r = engine.step(s, engine.legal(engine.observe(s)).find((l) => l.action.t === "skipCard")!.key);
    if (!r.ok) throw new Error(r.reason);
    expect([r.state.run.hp - s.run.hp, r.state.run.gold - s.run.gold]).toEqual([pays.health, pays.gold]);
  });

  it.each(["desk", "phone"] as const)("says only the health there is room for, and none at full health (%s)", (form) => {
    expect(words(skipOn(reward(1), form))).toBe(`SKIP FOR +1 +${pays.gold}`);
    const whole = skipOn(reward(0), form);
    expect(words(whole)).toBe(`SKIP FOR +${pays.gold}`);
    expect(signs(whole)).toEqual(["prize"]);
  });

  it("says it in words behind its hover, and at full health that it heals a hurt man too", () => {
    expect(skipTip({ health: 2, gold: 1 })).toEqual({ title: "Skip", line: "Take no card, and get 2 health and 1 prize money." });
    expect(skipTip({ health: 0, gold: 1 }).line).toBe(`Take no card, and get 1 prize money. When you are hurt it heals you up to ${pays.health} too.`);
  });
});

/** The local state once `state`'s first legal action of a kind is pressed. */
function after(state: BeastState, t: string) {
  const before = engine.observe(state);
  const key = engine.legal(before).find((l) => l.action.t === t)!.key;
  const r = engine.step(state, key);
  if (!r.ok) throw new Error(r.reason);
  const step = { key, action: r.action, before, after: engine.observe(r.state), shown: r.log, lines: [], ended: null } as unknown as Committed<Shape>;
  return { local: slice.onStep!(step, slice.init()), healed: r.state.run.hp - state.run.hp, state: r.state };
}

describe("the heal of a card passed", () => {
  it("stands on the control alone: no page says he healed after it", () => {
    const s = after(reward(10), "skipCard");
    expect(s.healed).toBe(pays.health);
    expect(s.local.rest).toBeNull();
  });

  it("is not counted in the heal between acts", () => {
    // The act's boss beaten: his trophies left or taken, then the card, whose choice ends the act.
    let state = frames.find((f) => f.id === FRAME.bossTrophies)!.save as BeastState;
    for (let i = 0; i < 8 && !engine.legal(engine.observe(state)).some((l) => l.action.t === "skipCard"); i++) state = after(state, engine.legal(engine.observe(state))[0]!.action.t).state;
    const card = { ...state, run: { ...state.run, hp: state.run.maxHp - 30 } };
    const paid = rewardParts({ obs: engine.observe(card), shown: null, legal: engine.legal(engine.observe(card)) } as unknown as Model).pass!.health;
    const s = after(card, "skipCard");
    expect(s.local.rest).toEqual({ heal: s.healed - paid, by: "acts" });
  });
});
