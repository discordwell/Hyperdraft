// Dig on's control on the page after a fight (2026-12-22; digon.tsx), on a desk and on a phone: before each press it shows
// the ore it gives and him who waits for it with the boss; the map then shows him.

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
import { caseNoise, fightHeard } from "../../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../../mechanics/noise/tuning.ts";
import { DIG_ON_KEY, digOnWords, fedOn } from "../digon.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { figure } from "../skin/cast.ts";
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
    // Every word and number on it, in the order they stand.
    says: said(m),
    // He whom it feeds: whether he is there yet, the health he stands for, how tall he stands and how far his teeth have grown.
    hp: Number(/data-fed="(\d+)"/.exec(m)![1]),
    there: !m.includes("data-fed-shade"),
    tall: Number(/data-fed=.*?height:(\d+)px/s.exec(m)![1]),
    teeth: Number(/data-fed-teeth="(\d+)"/.exec(m)![1]),
  };
}
const said = (markup: string): string[] => markup.replace(/<style>.*?<\/style>|<svg.*?<\/svg>/gs, " ").replace(/<[^>]*>/g, "|").split("|").map((x) => x.trim()).filter((x) => x !== "");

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
  // Regression (a stranger, 2026-12-23): "'+1, 4 this fight, 16, 24, 34, 46' on one yellow board. I had to point at it to
  // understand it." And another, the same day: "Only the hover says the wolf at the boss grows from 34 to 50 to 68 health. I
  // pressed twice first." In the hole what a press gives now, and on him who waits his health and what the press makes of it.
  it.each(FORMS)("on a %s, says what a press gives and whom it feeds, and nothing else", (form, size) => {
    let s = frame("reward");
    const seen = [shown(page(s, form, size))!], blow = engine.observe(s).face!.more.who.hit;
    for (let i = 0; i < 3; i++) seen.push(shown(page((s = press(s)), form, size))!);
    const hit = (n: number) => blow + Math.floor((n - OWN) / NOISE_TUNING.moreAHit);
    // His blow is there only where the press changes it.
    const grows = (a: number, b: number) => [String(a), `→ ${b}`, ...(hit(a) === hit(b) ? [] : [String(hit(a)), `→ ${hit(b)}`])];
    expect(seen.map(({ left, open, says, there, hp }) => ({ left, open, says, there, hp }))).toEqual([
      { left: 3, open: true, says: ["Dig on", "+1", `→ ${A}`], there: false, hp: A },
      { left: 2, open: true, says: ["Dig on", "+1", ...grows(A, A + B)], there: true, hp: A },
      { left: 1, open: true, says: ["Dig on", "+1", ...grows(A + B, A + B + C)], there: true, hp: A + B },
      { left: 0, open: false, says: [String(A + B + C)], there: true, hp: A + B + C },
    ]);
    expect(hit(A + B + C)).not.toBe(hit(A));
    // Each press after the one that woke him makes him larger, and his teeth longer.
    expect([seen[1]!.tall, seen[1]!.teeth]).toEqual([seen[0]!.tall, seen[0]!.teeth]);
    for (const n of [2, 3]) {
      expect(seen[n]!.tall).toBeGreaterThan(seen[n - 1]!.tall * 1.05);
      expect(seen[n]!.teeth).toBeGreaterThan(seen[n - 1]!.teeth);
    }
  });

  it("feeds him to twice his height at eight times his own health, and no further", () => {
    for (const form of ["desk", "phone"] as const) {
      const at = [1, 1.25, 2, 4, 8, 20].map((n) => fedOn(OWN * n, OWN, form));
      expect(at.map((x) => x.teeth)).toEqual([0, 1, 2, 4, 6, 6]);
      expect(at.map((x) => x.h)).toEqual([...at.map((x) => x.h)].sort((a, b) => a - b));
      expect(at[5]).toEqual(at[4]);
      expect(at[4]!.h / at[0]!.h).toBeGreaterThan(1.8);
    }
  });

  // Each kind that a noise sends has teeth of its own to grow (skin/cast.ts).
  it("draws every kind that may wait with longer teeth", () => {
    const kinds = new Set(Object.values(game.content.cases).flatMap((c) => { const n = caseNoise(c); return "fault" in n ? [] : [n.sends]; }));
    expect(kinds.size).toBeGreaterThan(2);
    for (const kind of kinds) {
      const drawn = [0, 1, 2, 3, 4, 5, 6].map((n) => figure(`enemy/${kind}${n === 0 ? "" : `+fed${n}`}`).pixels.join());
      expect(new Set(drawn).size, kind).toBe(7);
    }
  });

  // Regression (a fresh player, 2026-12-22): "+1 [wolf] heart +16" read as health for Wren. So the control gives her
  // ore alone, and as asked (2026-12-23) the heart stands on him, with his health and what the press makes of it, never as a
  // gain; on the map his health wears it at his feet too, as everybody's does.
  it.each(FORMS)("on a %s, the heart at the hole is on him who comes, with no gain beside it, and on the map as well", (form, size) => {
    const glyphs = (m: string) => [...m.matchAll(/data-glyph="([\w-]+)"/g)].map((x) => x[1]);
    const first = frame("reward"), run = frame("run"), dug = press(first);
    for (const s of [first, dug]) expect(glyphs(controlOf(page(s, form, size))).slice(0, 2)).toEqual(["ore", "health"]);
    for (const s of [first, dug]) expect(/data-grows="health".*?<\/svg>(.*?<\/span>.*?<\/span>)/s.exec(controlOf(page(s, form, size)))![1]!.replace(/<[^>]*>/g, "")).toMatch(s === first ? /^→ \d+$/ : /^\d+→ \d+$/);
    const s = { ...run, inner: { ...run.inner, run: { ...run.inner.run, act: 1 as const, mech: { ...run.inner.run.mech, noise: dug.inner.run.mech!["noise"]! } } } };
    expect(glyphs(/data-boss-wait="".*?data-wait-hp="\d+".*?<\/svg>.*?<\/span>/s.exec(page(s, form, size))![0])).toContain("health");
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
    expect(digOnWords(engine.observe(s).face!)).toBe(`Take 1 bluesilver ore at ${HEARD + 1} noise. Its noise wakes a Starving Wolf with ${A} health, which joins the boss of this act and steps in front of him on turn 2, or as soon as he has lost half his health. You can do this 3 times here, to ${A}, ${A + B} and ${A + B + C} health. Once you take or skip what's offered, you leave the seam.`);
    expect(digOnWords(engine.observe(press(s)).face!)).toBe(`Take 1 bluesilver ore at ${HEARD + 2} noise. The Starving Wolf waiting with the boss of this act comes with ${A + B} health, not ${A}. You can do this twice more here, to ${A + B} and ${A + B + C} health. Once you take or skip what's offered, you leave the seam.`);
    expect(page(s, "desk", FORMS[0][1])).toContain(`aria-label="Dig on: 1 bluesilver ore. A Starving Wolf (${A} health) joins the boss of this act"`);
  });

  // Regression (a first-time player, 2026-12-23): he took his card, and dig on was gone with the page. Nothing had said so.
  it.each(FORMS)("on a %s, says at Skip that it leaves the seam, where it does and there is more to dig", (form, size) => {
    const SAYS = "You leave the seam, so you can&#x27;t dig on.";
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
    expect(Math.min(is.hp - was.hp, is.rise - was.rise)).toBeGreaterThan(0);
    const m = page(s, form, size);
    expect(controlOf(m)).toContain('data-wait-grows="grown"');
    expect(shown(m)).toMatchObject({ there: true, hp: is.hp, says: ["Dig on", "+1", String(is.hp), `→ ${now.more.who.hp}`, ...(now.more.who.hit === is.hit ? [] : [String(is.hit), `→ ${now.more.who.hit}`])] });
    expect(is.hit).toBe(was.hit + is.rise - was.rise);
    expect(digOnWords(now)).toContain(`What your last Work woke made the Starving Wolf waiting with the boss of this act heavier: ${is.hp} health, not ${was.hp}, and each hit ${is.rise} harder, not ${was.rise}.`);
    // His hits are nowhere on his figure, so his words have them after each press.
    expect(digOnWords(now)).toContain(`comes with ${now.more.who.hp} health, not ${is.hp}, each hit ${now.more.who.rise} harder.`);
    expect(page(press(s), form, size)).not.toContain("data-wait-grows");
    // The first of all has nothing to add to: he is there, with the health he comes with.
    const first = page(grown(null), form, size);
    expect(shown(first)).toMatchObject({ there: true, teeth: 0, hp: OWN });
    expect(first).not.toContain("data-wait-grows");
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
