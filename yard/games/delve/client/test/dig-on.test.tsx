// Dig on's control on the page after a fight (2026-12-22; digon.tsx), on a desk and on a phone: before each press it shows
// the ore it gives, how often it may still be pressed and who waits for it with the boss; the map then shows him.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { rngKeys } from "../../../../packages/core/src/index.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { fightHeard } from "../../mechanics/noise/index.ts";
import { DIG_ON_KEY, digOnWords } from "../digon.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

const FORMS = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
const frames = script(null).frames;
const frame = (id: string): DelveState => structuredClone(frames.find((f) => f.id === id)!.save) as DelveState;

function storeOf(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  return store;
}

function drawn(store: Store<Shape>, form: "desk" | "phone", size: { readonly w: number; readonly h: number }): string {
  const b = boxFor(size, form);
  if (!b.ok) throw new Error(`no ${form} box`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

const page = (s: DelveState, form: "desk" | "phone", size: { readonly w: number; readonly h: number }): string => drawn(storeOf(s), form, size);

/** What the control shows, or null where it is not drawn. */
function shown(markup: string) {
  const control = /<button[^>]*data-dig-on="(\d)"[^>]*>.*?<\/button>/s.exec(markup);
  if (control === null) return null;
  const m = control[0];
  return {
    left: Number(control[1]),
    open: !/^<button[^>]* disabled/.test(m),
    dug: [...m.matchAll(/data-face-block="dug"/g)].length,
    ore: m.includes(">+1<") || m.includes("+1</span>"),
    // How loud it was here, with this dig: what the price goes by.
    loud: Number(/data-dig-loud="(\d+)"/.exec(m)?.[1] ?? 0),
    // The health the boss has gained so far, and what this dig adds; his own head beside them.
    gained: Number(/data-wait-gained="(\d+)"/.exec(m)![1]),
    adds: Number(/data-dig-adds="(\d+)"/.exec(m)?.[1] ?? 0),
    // The health he would have after each press left, on his plate.
    steps: [...m.matchAll(/data-dig-step="(\d+)"/g)].map((x) => Number(x[1])),
    boss: /data-foe-head="(\w+)"/.exec(m)![1],
  };
}

const controlOf = (markup: string): string => /<button[^>]*data-dig-on="\d"[^>]*>.*?<\/button>/s.exec(markup)![0];

/** What each dig on the reward's frame adds: the act's step for each noise of its fight and of the digs there, and for the wolf it wakes no less than its own 16. */
const HEARD = fightHeard(game, frame("reward").inner.run);
const OWN = 16;
const [A, B, C] = [1, 2, 3].map((n) => Math.max(n === 1 ? OWN : 0, COURSE_TUNING.digOnHealth[0]! * (HEARD + n))) as [number, number, number];

const press = (s: DelveState): DelveState => {
  const r = engine.step(s, DIG_ON_KEY as ActionKey);
  if (!r.ok) throw new Error("dig on was refused");
  return r.state;
};

describe("dig on's control", () => {
  // The steps: a fresh player on Hard (2026-12-23), "each dig raises a wolf that waits with the act boss: 16 -> 36 -> 66. First tip
  // shows 16 only; the step is not told before the first press."
  it.each(FORMS)("on a %s, shows its ore, who waits for it and how often is left, before each press", (form, size) => {
    let s = frame("reward");
    const seen = [shown(page(s, form, size))];
    for (let i = 0; i < 3; i++) seen.push(shown(page((s = press(s)), form, size)));
    expect(seen).toEqual([
      { left: 3, open: true, dug: 0, ore: true, loud: HEARD + 1, gained: 0, adds: A, steps: [A, A + B, A + B + C], boss: "delve_tor" },
      { left: 2, open: true, dug: 1, ore: true, loud: HEARD + 2, gained: A, adds: B, steps: [A + B, A + B + C], boss: "delve_tor" },
      { left: 1, open: true, dug: 2, ore: true, loud: HEARD + 3, gained: A + B, adds: C, steps: [A + B + C], boss: "delve_tor" },
      { left: 0, open: false, dug: 3, ore: false, loud: 0, gained: A + B + C, adds: 0, steps: [], boss: "delve_tor" },
    ]);
  });

  // Regression (a fresh player, 2026-12-22): "+1 [wolf] heart +16" read as health for Wren. The heart is hers; a foe about to
  // come wears his health beside another sign: on the control a heart of his own, on his own plate, on the map the sign he
  // wears for it in the fight.
  it.each(FORMS)("on a %s, the health of him who comes never wears her heart", (form, size) => {
    const glyphs = (m: string) => [...m.matchAll(/data-glyph="([\w-]+)"/g)].map((x) => x[1]);
    const first = frame("reward"), run = frame("run"), dug = press(first);
    for (const s of [first, dug]) {
      const control = controlOf(page(s, form, size));
      expect(glyphs(control)).toContain("foe-health");
      expect(glyphs(control)).not.toContain("health");
    }
    const s = { ...run, inner: { ...run.inner, run: { ...run.inner.run, act: 1 as const, mech: { ...run.inner.run.mech, noise: dug.inner.run.mech!["noise"]! } } } };
    expect(glyphs(/data-boss-wait="".*?data-wait-hp="\d+".*?<\/svg>.*?<\/span>/s.exec(page(s, form, size))![0])).toContain("arrive");
  });

  // Regression (a fresh player, 2026-12-23): "The face alone (16 28 42, a squiggle 5) I'd not have understood; numbers = wolf
  // health; 'noise 5' says nothing it is used for." The numbers stood over the blocks, away from him.
  it.each(FORMS)("on a %s, says without a hover that the numbers are his health, and which noise it counts", (form, size) => {
    const control = controlOf(page(frame("reward"), form, size));
    const [blocks, his] = [control.indexOf("data-face-block"), control.indexOf("data-wait-gained")];
    expect(his).toBeGreaterThan(blocks);
    // Every number is after his plate opens, none among the blocks, and his heart stands before the first of them.
    const steps = [...control.matchAll(/data-dig-step="/g)].map((x) => x.index);
    expect(steps).toHaveLength(3);
    expect(Math.min(...steps)).toBeGreaterThan(his);
    expect(control.slice(his, steps[0])).toContain('data-glyph="foe-health"');
    expect(control.slice(his).replace(/<[^>]*>/g, " ")).toMatch(new RegExp(`${A}\\D+${A + B}\\D+${A + B + C}`));
    expect(/data-dig-loud-of=""[^>]*>([^<]*)</.exec(control)?.[1]).toBe("this fight");
  });

  // Regression (a fresh player, 2026-12-22): the tooltip of "Take Bag of Wedges" lay over the ore won and half of Dig on.
  // 2026-12-23, asked for: Dig on is the hole in the floor of the won fight's room, what the fight paid lies by it.
  it("stands in the floor, and every tooltip keeps clear of it and of what the fight paid", () => {
    const markup = page(frame("reward-keepsake"), "desk", FORMS[0][1]);
    const pit = /<div [^>]*data-pit=""[^>]*>/.exec(markup)!;
    expect(pit[0]).toContain("data-tip-clear");
    const kept = markup.slice(pit.index, markup.indexOf("</button>", pit.index));
    expect(kept).toContain("data-dig-on");
    expect(kept).not.toContain('aria-label="Take ');
    expect(/<div [^>]*data-won=""[^>]*>/.exec(markup)![0]).toContain("data-tip-clear");
  });

  it.each(FORMS)("on a %s, the act's map shows the same sum by the boss's stop", (form, size) => {
    const run = frame("run");
    const dug = press(press(frame("reward")));
    const noise = dug.inner.run.mech!["noise"]!;
    const s = { ...run, inner: { ...run.inner, run: { ...run.inner.run, act: 1 as const, mech: { ...run.inner.run.mech, noise } } } };
    expect(/data-boss-wait="".*?data-wait-hp="(\d+)"/s.exec(page(s, form, size))![1]).toBe(String(A + B));
  });

  it("says the same in words, and names itself to a reader of the page", () => {
    const s = frame("reward");
    expect(digOnWords(engine.observe(s).face!)).toBe(`Take 1 bluesilver ore at ${HEARD + 1} noise. Its noise wakes a Starving Wolf with ${A} health, which waits with the Great Tor and steps in front of him on turn 2, or as soon as he has lost half his health. You can do this 3 times here, to ${A}, ${A + B} and ${A + B + C} health. Once you take or skip what's offered, you leave the face.`);
    expect(digOnWords(engine.observe(press(s)).face!)).toBe(`Take 1 bluesilver ore at ${HEARD + 2} noise. The Starving Wolf waiting with the Great Tor comes with ${A + B} health, not ${A}. You can do this twice more here, to ${A + B} and ${A + B + C} health. Once you take or skip what's offered, you leave the face.`);
    expect(page(s, "desk", FORMS[0][1])).toContain(`aria-label="Dig on: 1 bluesilver ore. A Starving Wolf (${A} health) goes to wait with the Great Tor"`);
  });

  // Regression (a first-time player, 2026-12-23): he took his card, and dig on was gone with the page. Nothing had said so.
  it.each(FORMS)("on a %s, says at Skip that it leaves the face, where it does and there is more to dig", (form, size) => {
    const SAYS = "You leave the face, so you can&#x27;t dig on.";
    const skipped = (s: DelveState): DelveState => {
      const key = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")!.key;
      const r = engine.step(s, key);
      if (!r.ok) throw new Error("skip was refused");
      return r.state;
    };
    const s = frame("reward"), screen = s.inner.screen;
    if (screen.screen !== "reward") throw new Error("no reward");
    expect([page(s, form, size).includes(SAYS), engine.observe(skipped(s)).face]).toEqual([true, undefined]);
    // As after a hard fight, where the keepsakes follow the card.
    const more: DelveState = { ...s, inner: { ...s.inner, screen: { ...screen, later: [{ choice: "prizeRelic", key: rngKeys.prize(1, "x", "relics"), count: 2 }] } } };
    expect([page(more, form, size).includes(SAYS), engine.observe(skipped(more)).face?.left]).toEqual([false, 3]);
    expect(page(press(press(press(s))), form, size)).not.toContain(SAYS);
  });

  // A first player's wolf: 56 health as he left it, 60 on the page after the next win, and nothing had said why.
  const WOLF = "delve_wolf";
  const grown = (was: number | null): DelveState => {
    const s = frame("reward"), run = s.inner.run;
    const noise = { act: run.act, count: 9, waits: { kind: WOLF, level: (was ?? 0) + 1 }, grew: { by: WOLF, was: was === null ? null : { kind: WOLF, level: was } } };
    return { ...s, inner: { ...s.inner, run: { ...run, mech: { ...run.mech, noise } } } };
  };

  it.each(FORMS)("on a %s, shows what the fight's last Work made of him who waits, until she digs on", (form, size) => {
    const s = grown(4), now = engine.observe(s).face!;
    const was = now.grew!.was!, is = now.more.was!;
    const [hp, rise] = [is.hp - was.hp, is.rise - was.rise];
    expect(Math.min(hp, rise)).toBeGreaterThan(0);
    const m = page(s, form, size);
    expect(shown(m)).toMatchObject({ gained: is.hp });
    expect(m).toContain(`data-wait-gains="${hp}/${rise}"`);
    expect(m).toContain(`data-wait-rise="${is.rise}"`);
    expect(digOnWords(now)).toContain(`What your last Work woke made the Starving Wolf waiting with the Great Tor heavier: ${is.hp} health, not ${was.hp}, and each hit ${is.rise} harder, not ${was.rise}.`);
    expect(page(press(s), form, size)).not.toContain("data-wait-gains");
    // The first of all has nothing to add to: he is there, with the health he comes with.
    const first = page(grown(null), form, size);
    expect(shown(first)).toMatchObject({ gained: OWN });
    expect(first).not.toContain("data-wait-gains");
  });

  // Regression (a walk through Act 1, 2026-12-23): the card raised left the forge's row as she dug on, and every tile after
  // it moved one place, under a hand that raises, digs and raises again.
  it.each(FORMS)("on a %s, leaves every tile of the forge in its place, the raised card's too", (form, size) => {
    const s = frame("reward"), run = s.inner.run;
    const store = storeOf({ ...s, inner: { ...s.inner, run: { ...run, mech: { ...run.mech, course: { ore: { "2": 9 } } } } } } as unknown as DelveState);
    const row = () => [...drawn(store, form, size).matchAll(/data-(?:action-key="[^"]*raise:|raise-short="|raised=")(\d+)"/g)].map((m) => m[1]);
    const press = (key: ActionKey) => {
      expect(store.send({ kind: "act", key }), key).toBeNull();
      store.settleNow();
    };
    const raise = () => press(store.obs()!.legal.find((l) => l.key.includes(":raise:"))!.key);
    raise();
    const before = row();
    expect(before.length).toBeGreaterThan(2);
    press(DIG_ON_KEY as ActionKey);
    expect(row()).toEqual(before);
    raise();
    expect(row().slice(0, before.length)).toEqual(before);
  });

  it("is on no page but one after a fight won", () => {
    for (const id of ["opening", "run", FRAME.bossWaits]) expect(shown(page(frame(id), "desk", FORMS[0][1])), id).toBeNull();
  });
});
