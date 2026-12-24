// The string of lights over every page of a run and Pip's boat under it (string.tsx, boat.tsx, line.ts): all that stood
// on the bar is there by the same name, a relic that goes off flares and a heavy blow stirs the line, and nothing hangs
// lower than the pages leave room for. How it moves is seen on film.

import { readFileSync, readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { fight } from "../../test/table.ts";
import type { Shape } from "../engine.tsx";
import { cornerKey } from "../corner.ts";
import client from "../index.tsx";
import { LAMP_H, hooksOf, lineOf } from "../line.ts";
import { HERO, topOf } from "../table.tsx";

const phone = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, client.forms ?? [], { top: 0, right: 0, bottom: 0, left: 0 }, true, client.bleeds);
  if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
  return r.box;
};
const desk = (w: number, h: number): DesignBox => {
  const r = boxFor({ w, h });
  if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
  return r.box;
};
const BOXES = { "a desk": desk(1728, 934), "a small desk": desk(1280, 720), "a phone": phone(844, 390), "a small phone": phone(667, 375) } as const;

/** The page of a run: of one that stands at `state`, or of a new one of its own. */
function table(state: GameState | null, storage: KeyValueStore = memoryStore()) {
  const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  if (state !== null) store.loadFixture(state as Shape["state"]);
  else {
    store.newRun("hard", { seed: 3, intro: false });
    store.press("takeRelic:moth_flint");
    clock.advance(4000);
  }
  store.settleNow();
  return { store, clock, draw: (box: DesignBox) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box }))) };
}
const frame = (id: string): GameState => client.frames.scripted().find((f) => f.id === id)!.save as GameState;

describe("the line", () => {
  it.each(Object.entries(BOXES))("on %s hangs up to 22 relics in their order, off Pip's lantern and the quay, over all a page has under it", (_, box) => {
    const line = lineOf(box), end = line.to.x;
    for (let n = 0; n <= 22; n++) {
      const { hooks, next } = hooksOf(line, n), all = [...hooks, next], xs = all.map((h) => h.x).sort((a, b) => a - b);
      expect(hooks).toHaveLength(n);
      for (const h of all) {
        expect.soft(h.y + h.thread + line.lamp * LAMP_H, `${n}: over the page`).toBeLessThanOrEqual(topOf(box) + 0.01);
        expect.soft(h.x - line.lamp / 2, `${n}: in the window`).toBeGreaterThanOrEqual(0);
        expect.soft(h.x + line.lamp / 2, `${n}: off the quay`).toBeLessThanOrEqual(end);
        expect.soft(Math.abs(h.x - line.low.x), `${n}: off the lantern`).toBeGreaterThanOrEqual((line.lamp + line.pip) / 2);
      }
      // Closer together when they are many, and half of each still in sight.
      for (const [i, x] of xs.entries()) if (i > 0) expect.soft(x - xs[i - 1]!, `${n}`).toBeGreaterThanOrEqual(line.lamp * (n <= 16 ? 0.95 : 0.5));
    }
    expect(line.low.y + line.pip).toBeLessThanOrEqual(topOf(box));
  });
  it("has a new relic at the hook that waited for it, and moves none of the others while there is room", () => {
    const line = lineOf(BOXES["a desk"]);
    for (let n = 0; n < 16; n++) {
      const was = hooksOf(line, n), now = hooksOf(line, n + 1);
      expect(now.hooks).toEqual([...was.hooks, was.next]);
    }
  });
});

describe("what stood on the bar", () => {
  it.each(Object.entries(BOXES))("is found by the same names on every page of a run on %s", (_, box) => {
    for (const name of ["run-map-1-2", "cove", "fence", "reward", "relic-taken", "fight-deal"]) {
      const html = table(frame(name)).draw(box);
      for (const region of ["run-bar", "boat"]) expect.soft(html, name).toContain(`data-region="${region}"`);
      // The same four things in the same order on every page (the owner's, 2026-12-24).
      expect.soft([...html.matchAll(/data-control="(deck|map|rules|settings)"/g)].map((m) => m[1]), name).toEqual(["deck", "map", "rules", "settings"]);
      for (const value of ["gold", "deck", "lantern", valueField.hp(HERO)]) expect.soft(html, `${name}: ${value}`).toContain(`data-value-of="${value}"`);
    }
    const state = fight(["fold", "fold", "beam", "beam", "wake", "red", "red", "red"], { relics: ["flint", "coat"], lit: 2 }), html = table(state).draw(box), told = client.facts.truth(client.engine.observe(state));
    for (const control of ["rules", "settings", "deck"]) expect.soft(html.split(`data-control="${control}"`), control).toHaveLength(2);
    expect(told).toMatchObject({ gold: 5, deck: 8, discard: 0 });
    for (const value of ["gold", "deck", "lantern", "draw", "discard"]) expect.soft(html, value).toContain(`data-value-of="${value}">${told[value]}</span>`);
    for (const relic of ["flint", "coat"]) expect.soft(html, relic).toContain(`data-held="relic/moth_${relic}"`);
  });
  it.each(["a desk", "a phone"] as const)("a run that cannot be saved is told so under the line on %s", (on) => {
    const full: KeyValueStore = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); }, removeItem: () => {} };
    expect(table(null).draw(BOXES[on])).not.toContain("Not saving");
    expect(table(null, full).draw(BOXES[on])).toContain("Not saving: this browser blocked storage.");
  });
  it.each(["a desk", "a phone"] as const)("a run played under a deal hangs its mark out on %s", (on) => {
    const line = (html: string) => html.slice(html.indexOf('data-region="run-bar"'), html.indexOf('data-region="boat"'));
    expect(line(table(frame("fight-deal")).draw(BOXES[on]))).toContain("deal");
    expect(line(table(fight(["fold"])).draw(BOXES[on]))).not.toContain("string-deal");
  });
});

// Regression (filmed, 2026-12-23): with a card up that is played on the whole sea, a click on the rules, a relic or a pile
// played the card: the hand's own ground, one above the live things, lay over the rope and the boat.
it("the rope and the boat take their own press while a card is up", () => {
  const above = (text: string, of: RegExp): number => Number(of.exec(text)![1]);
  const skin = readFileSync(new URL("../skin/string.ts", import.meta.url), "utf8"), hand = readFileSync(new URL("../../../../packages/shell/src/ui/hand/Hand.tsx", import.meta.url), "utf8");
  const ground = above(hand, /data-at-once="" style=\{\{[^}]*?--z-live\) \+ (\d)/);
  for (const thing of ["string", "boat"]) expect.soft(above(skin, new RegExp(`^\\.${thing} \\{[^}]*z-index: calc\\(var\\(--z-live\\) \\+ (\\d)\\)`, "m")), thing).toBeGreaterThan(ground);
});

// Regression (yardkit, 2026-12-23): a thumb's width round a lone relic lay under Pip's lantern, whose words opened instead.
it("a lone relic on a phone is pressed clear of Pip's lantern", () => {
  for (const box of [BOXES["a phone"], BOXES["a small phone"]]) {
    const html = table(fight(["fold"], { relics: ["flint"] })).draw(box);
    const at = (cls: string) => { const [, left, width] = new RegExp(`class="${cls}"[^>]*style="left:([\\d.-]+)px;(?:top:[\\d.-]+px;)?width:([\\d.]+)px`).exec(html)!; return { left: Number(left), right: Number(left) + Number(width) }; };
    expect(at("string-relics").right).toBeLessThanOrEqual(at("string-pip").left);
    expect(at("string-relics").right - at("string-relics").left).toBeGreaterThanOrEqual(44);
  }
});

// Regression (filmed, 2026-12-23): the chart's button in a fight on a desk opened a drawer the game does not have. The page
// lay dead under nothing until Escape was pressed.
it("opens no drawer that is not there, and the chart over a fight, with the way back on it", () => {
  const here = new URL("..", import.meta.url), files = readdirSync(here, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx") && !f.startsWith("test"));
  const opened = files.flatMap((f) => [...readFileSync(new URL(f, here), "utf8").matchAll(/kind: "drawer", open: "(\w+)"/g)].map((m) => m[1]!));
  expect(opened).toContain("deck");
  for (const name of opened) expect.soft(Object.keys(client.views.drawers), name).toContain(name);
  const { store } = table(frame("fight-deal")), over = () => client.views.over?.(store.getSnapshot().model)?.name;
  expect(over()).toBeUndefined();
  store.send({ kind: "local", msg: { t: "chart", open: true } });
  expect(over()).toBe("chart");
});

// Seen 2026-12-23: a press on a pile's number opened a page of the rules, and its cards could be looked at nowhere.
it("shows a pile's cards at a press on its number, and never the order they are drawn in", () => {
  const state = frame("fight-deal"), turned = structuredClone(state);
  if (state.screen.screen !== "encounter" || turned.screen.screen !== "encounter") throw new Error("no fight");
  const { unseen, window, discard, exhausted } = state.screen.enc.piles, desk = BOXES["a desk"];
  turned.screen.enc.piles.unseen.reverse();
  const sheet = (of: GameState, open: string, box: DesignBox): string => {
    const { store } = table(of), Sheet = client.views.drawers[open]!;
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Sheet, { model: store.getSnapshot().model, box, send: () => {} })));
  };
  const cards = (html: string): number => [...html.matchAll(/data-copies="(\d+)"/g)].reduce((n, m) => n + Number(m[1]), 0);
  expect(unseen.length).toBeGreaterThan(3);
  const page = table(state).draw(desk);
  for (const [open, n] of [["draw", unseen.length + window.length], ["discard", discard.length], ["burned", exhausted.length]] as const) {
    expect(page).toContain(`data-control="pile-${open}"`);
    expect(cards(sheet(state, open, desk)), open).toBe(n);
  }
  expect(cards(sheet(state, "piles", BOXES["a phone"]))).toBe(unseen.length + window.length + discard.length + exhausted.length);
  const names = (html: string): readonly string[] => [...html.matchAll(/data-title="[^"]*"|data-card="[^"]*"|<h3[^>]*>[^<]*/g)].map((m) => m[0]);
  expect(names(sheet(turned, "draw", desk))).toEqual(names(sheet(state, "draw", desk)));
  expect(sheet(state, "draw", desk)).toContain("Not in the order you draw them.");
});

describe("what a fight tells the line", () => {
  /** What the line has been told by the time an answer has played. */
  const after = (state: GameState, ...keys: string[]) => {
    const { store, clock } = table(state);
    for (const key of keys) { expect(store.press(key), key).toBeNull(); clock.advance(20000); }
    const { flares, gust } = store.getSnapshot().model;
    return { flares, gust };
  };
  it("a relic that goes off, once each time, and no other", () => {
    // The Moon Dial goes off as turn 2 starts, the Storm Glass never.
    const { flares } = after(fight(["fold", "fold", "beam", "beam", "wake", "red", "red", "red", "red", "red"], { relics: ["dial", "coat"] }), "endTurn:");
    expect(flares["moth_dial"]).toBe(1);
    expect(flares["moth_coat"]).toBeUndefined();
  });
  it("a heavy blow, and not a light one", () => {
    expect(after(fight(["beam", "fold", "fold", "fold", "fold"], { foes: [400] }), "play:1:e1").gust).toBeNull();
    expect(after(fight(["fold", "fold", "fold", "fold", "fold"], { hp: 12, foes: [400] }), "endTurn:").gust?.n ?? 0).toBeGreaterThan(0);
  });
});

describe("the map and the deck by their keys", () => {
  const at = (name: string) => {
    const { store } = table(frame(name)), model = () => store.getSnapshot().model;
    const press = (key: string): boolean => client.views.keys({ key } as KeyboardEvent, model(), (input) => void store.send(input));
    /** As what lies over the page hears a key: the shell gives the page none then. */
    const over = (key: string): boolean => cornerKey(key, model(), (input) => void store.send(input), true);
    const lies = () => ({ map: client.views.over?.(model())?.name === "chart", drawer: model().shell.drawer });
    return { store, press, over, lies };
  };
  it.each(["reward", "cove", "fence", "fight-deal"])("M lays the map over %s and puts it away, and so does Escape", (name) => {
    const { store, press, over, lies } = at(name), was = store.getSnapshot().model.legal.map((l) => l.key);
    expect(press("m")).toBe(true);
    expect(lies()).toEqual({ map: true, drawer: null });
    expect(over("M")).toBe(true);
    expect(lies()).toEqual({ map: false, drawer: null });
    press("m");
    store.cancel();
    expect(lies()).toEqual({ map: false, drawer: null });
    expect(store.getSnapshot().model.legal.map((l) => l.key)).toEqual(was);
  });
  it("D shows the deck and puts it away, over the map too, and M goes from the deck to the map", () => {
    const { press, over, lies } = at("reward");
    press("d");
    expect(lies()).toEqual({ map: false, drawer: "deck" });
    over("d");
    expect(lies()).toEqual({ map: false, drawer: null });
    press("d");
    over("m");
    expect(lies()).toEqual({ map: true, drawer: null });
    over("d");
    expect(lies()).toEqual({ map: true, drawer: "deck" });
    over("m");
    expect(lies()).toEqual({ map: true, drawer: null });
  });
  it("lays no second map over the map, and the button on it stands pressed", () => {
    const { press, lies } = at("run-map-1-2");
    expect(press("m")).toBe(false);
    expect(lies()).toEqual({ map: false, drawer: null });
    const button = (name: string) => /<button[^>]*data-control="map"[^>]*>/.exec(table(frame(name)).draw(BOXES["a desk"]))![0];
    expect(button("run-map-1-2")).toContain('aria-pressed="true"');
    expect(button("reward")).toContain('aria-pressed="false"');
  });
});
