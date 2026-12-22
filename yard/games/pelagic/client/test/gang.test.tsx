// The gang between fights (ask T4-settings-client; LN2005, LN2006, LN2030): each basic-source setting the fall lists has
// one control on the page, which carries that setting's key (the key a press sends, ActionButton's `data-action-key`)
// and stands beside what the setting is at now; the button stands with its one line; and the strip reads its counts
// from the module's own words, never from a number of its own.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Clock, GameShape, Send } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import { COLOURS } from "../../mechanics/types.ts";
import { GANG_DRAWER, GANG_WORDS, basicsOf, countOf, matchesAnswer, otherSettings, settingKey } from "../gang.tsx";
import client from "../index.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { CONTROL, THING } from "../shape.tsx";
import { sizesOf } from "../table.tsx";

const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };

/** The client's state holding a pack's state (the engine's `pack.enter`: the draft proposed). */
function enter(s: GameState): PgState {
  const e = client.engine.pack?.enter;
  if (e === undefined) throw new Error("the engine enters no pack state");
  return e(s) as PgState;
}

/** A run of the first seed from 7 whose map has the kind, just come to the first stop of it. */
function atStop(kind: string): GameState {
  for (let n = 7; n < 40; n++) {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
    const map = s.run.map!;
    const to = map.stops.filter((x) => x.kind === kind).sort((a, b) => a.row - b.row)[0];
    const from = to === undefined ? undefined : map.stops.find((x) => x.to.includes(to.id));
    if (to === undefined || from === undefined) continue;
    Object.assign(map, { at: from.id, taken: [from.id] });
    Object.assign(s, { screen: { screen: "board" } });
    Object.assign(s.run, { day: from.row + 2, gold: 300 });
    const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id);
    const r = go === undefined ? null : step(game, s, go.action);
    if (r !== null && r.ok) return r.state;
  }
  throw new Error(`no seed comes to a ${kind}`);
}

function storeAt(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(enter(state));
  return store;
}

/** The page drawn at a window's size, and the drawer open over it, as the shell's App lays them. */
function draw(store: Store<Shape>, size: readonly [number, number], form: "desk" | "phone" = "desk"): string {
  const b = boxFor({ w: size[0], h: size[1] }, form);
  if (!b.ok) throw new Error(`no box at ${size[0]} by ${size[1]}`);
  const snap = store.getSnapshot();
  const D = snap.shell.drawer === null ? undefined : client.views.drawers[snap.shell.drawer];
  const drawer = D === undefined ? null : createElement(D, { box: b.box, model: snap.model, send: store.send as Send<Shape> });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box }), drawer));
}

const obsOf = (store: Store<Shape>): PgObs => store.obs()!;
const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
/** Each opening tag that carries `name="value"`. */
const tagsWith = (markup: string, name: string, value: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => unescape(m[0])).filter((t) => t.includes(` ${name}="${value}"`));

/** The count a colour's basics draw: the text of the number beside its mark, as the page draws it. */
function drawnCount(markup: string, colour: string): string | null {
  const at = markup.indexOf(`data-basics="${colour}"`);
  if (at < 0) return null;
  const label = markup.indexOf(`data-thing="${THING.term(colour)}"`, at);
  if (label < 0) return null;
  return /<span>([^<]*)<\/span>/.exec(markup.slice(label, label + 2000))?.[1] ?? null;
}

describe("the gang strip between fights", () => {
  for (const [kind, page] of [
    [STOP.shop, "the cleaners"],
    [STOP.rest, "a Rest"],
    [STOP.treasure, "the Treasure"],
  ] as const) {
    it(`on ${page}, gives each setting one control that carries its key, beside what it is at now`, () => {
      const store = storeAt(atStop(kind));
      const gang = obsOf(store).gang;
      expect(gang).not.toBeNull();
      expect(gang!.settings.length).toBeGreaterThan(0);
      const markup = draw(store, [1440, 900]);
      for (const s of gang!.settings) {
        const tags = tagsWith(markup, "data-control", CONTROL.setting(s.key));
        expect(tags, s.key).toHaveLength(1);
        expect(tags[0]).toContain(`data-action-key="${s.key}"`);
      }
      // What each colour stands at, in the module's words, is drawn beside its controls.
      // Its count drawn, not only said to a reader (the verifier's break gang-now-hidden: the drawn number was dropped and
      // the aria-label alone still passed).
      for (const b of basicsOf(gang!)) if (b.now !== null) expect(drawnCount(markup, b.colour), b.colour).toBe(String(b.n ?? b.now));
      // The button, while the deck's basics differ from its answer, with its one line.
      if (gang!.button !== null) {
        expect(tagsWith(markup, "data-control", CONTROL.button)[0]).toContain(`data-action-key="${gang!.button.key}"`);
        expect(markup).toContain(escaped(gang!.button.gives ?? gang!.button.name));
      }
    });
  }

  it("takes a setting by the key its control carries, and draws its new count", () => {
    const store = storeAt(atStop(STOP.shop));
    const before = basicsOf(obsOf(store).gang!);
    const glow = before.find((b) => b.colour === "glow")!;
    const key = settingKey("add", "glow");
    expect(tagsWith(draw(store, [1440, 900]), "data-control", CONTROL.setting(key))[0]).toContain(`data-action-key="${key}"`);
    expect(store.send({ kind: "act", key: key as ActionKey })).toBeNull();
    const after = basicsOf(obsOf(store).gang!).find((b) => b.colour === "glow")!;
    expect(after.n).toBe((glow.n ?? 0) + 1);
    expect(draw(store, [1440, 900])).toContain(`aria-label="${after.now}"`);
    expect(drawnCount(draw(store, [1440, 900]), "glow")).toBe(String(after.n));
  });

  it("says the button's answer in its colours and its curve, before the press and after it, the button standing where it stood (LN2030)", () => {
    // Regression (the slice's p1 lookers, 2026-12-20): the line said only totals ("You hold 6 sources; the button says
    // 5."), and once pressed the button and its line were gone and the strip moved under the pointer. The answer stands
    // at rest as each colour's mark and count, and in words behind the button's tip, pressed or not.
    const store = storeAt(atStop(STOP.shop));
    const add = settingKey("add", "glow");
    expect(store.send({ kind: "act", key: add as ActionKey })).toBeNull();
    store.settleNow();
    const sentence = /\d+ sources: \d+ (Glow|Drift|Heat)[^.]*, for a curve of [\d.]+\./;
    const marks = (markup: string): string[] => [...markup.matchAll(/data-answer-colour="([a-z]+)"[^>]*>.*?<span>(\d+)<\/span>/g)].map((m) => `${m[1]} ${m[2]}`);
    const before = draw(store, [1440, 900]);
    const button = obsOf(store).gang!.button;
    expect(button, "the button is offered once the deck differs from its answer").not.toBeNull();
    const answer = obsOf(store).gang!.answerSources.map((x) => `${x.colour} ${x.n}`);
    expect(answer.length, "the answer names a colour").toBeGreaterThan(0);
    expect(marks(before), "before the press, at rest").toEqual(answer);
    expect(unescape(before), "before the press, behind the tip").toMatch(sentence);
    expect(store.send({ kind: "act", key: button!.key as unknown as ActionKey })).toBeNull();
    store.settleNow();
    const after = draw(store, [1440, 900]);
    expect(obsOf(store).gang!.button, "no press offered once the deck holds the answer").toBeNull();
    expect(marks(after), "after the press, at rest").toEqual(obsOf(store).gang!.answerSources.map((x) => `${x.colour} ${x.n}`));
    expect(unescape(after), "after the press, behind the tip").toMatch(sentence);
    expect(after, "the button stands, with why it takes no press").toMatch(/BALANCE/);
    expect(unescape(after)).toContain("Your sources already match the button's answer.");
  });

  it("says the sources match only where they do: at an Unknown, where the button waits, it says the stop comes first", () => {
    // Regression (T7 r2's first-timer, finding 4): at an Unknown the module offers no button, and the strip said "Your
    // sources already match the button's answer." beside counts that did not match it.
    const store = storeAt(atStop(STOP.unknown));
    const gang = obsOf(store).gang!;
    expect(gang.button, "no button while the Unknown waits on a way").toBeNull();
    expect(matchesAnswer(gang), "this deck's basics differ from the answer").toBe(false);
    const markup = unescape(draw(store, [1440, 900]));
    expect(markup).not.toContain(GANG_WORDS.balanced);
    expect(markup).toContain(GANG_WORDS.notNow);
  });

  it("draws no strip of a page's own while the gang's drawer is open over it, so each setting has one control", () => {
    const store = storeAt(atStop(STOP.shop));
    store.send({ kind: "drawer", open: GANG_DRAWER });
    const markup = draw(store, [1440, 900]);
    for (const s of obsOf(store).gang!.settings) expect(tagsWith(markup, "data-control", CONTROL.setting(s.key)), s.key).toHaveLength(1);
    expect(markup).toContain('data-region="gang-drawer"');
  });

  it("draws the deck's faces in the drawer no smaller than the hand's on a desk, where a source's words fit", () => {
    // Regression (the slice's integrator, 2026-12-20): at 96 by 134 Glow Source's words ran past its face (fill.spec).
    const store = storeAt(atStop(STOP.shop));
    store.send({ kind: "drawer", open: GANG_DRAWER });
    const b = boxFor({ w: 1024, h: 768 }, "desk");
    if (!b.ok) throw new Error("no desk box at 1024 by 768");
    const hand = sizesOf(b.box).card;
    const faces = tagsWith(draw(store, [1024, 768]), "data-card-zone", "deck");
    expect(faces.length).toBeGreaterThan(0);
    for (const t of faces) {
      const w = Number(/width:(\d+)px/.exec(t)?.[1]);
      const h = Number(/height:(\d+)px/.exec(t)?.[1]);
      expect(w, t).toBeGreaterThanOrEqual(hand.w);
      expect(h, t).toBeGreaterThanOrEqual(hand.h);
    }
  });

  it("draws the strip over the deck in the drawer, so its controls stand at the drawer's top, not past the window", () => {
    // Regression (the slice's integrator, 2026-12-20): under the deck's rows the strip's controls and counts stood past
    // the window's foot on run-gang at every size (screen.clipping).
    const store = storeAt(atStop(STOP.shop));
    store.send({ kind: "drawer", open: GANG_DRAWER });
    const markup = draw(store, [1024, 768]);
    const drawer = markup.slice(markup.indexOf('data-region="gang-drawer"'));
    const firstSetting = Math.min(...obsOf(store).gang!.settings.map((s) => drawer.indexOf(`data-control="${CONTROL.setting(s.key)}"`)).filter((i) => i >= 0));
    expect(Number.isFinite(firstSetting)).toBe(true);
    expect(firstSetting).toBeLessThan(drawer.indexOf('data-zone="deck"'));
  });

  it("draws every control a finger's size on a phone", () => {
    const store = storeAt(atStop(STOP.rest));
    const markup = draw(store, [750, 340], "phone");
    for (const s of obsOf(store).gang!.settings) {
      const tag = tagsWith(markup, "data-control", CONTROL.setting(s.key))[0]!;
      expect(tag).toMatch(/min-width:44px/);
      expect(tag).toMatch(/min-height:44px/);
    }
  });
});

describe("the basics' counts", () => {
  it("are read from the module's own words for what a setting is at", () => {
    expect(countOf("3 Glow Sources")).toBe(3);
    expect(countOf("0 Heat Sources")).toBe(0);
    expect(countOf("none")).toBeNull();
    const o = (() => {
      const store = storeAt(atStop(STOP.shop));
      return obsOf(store);
    })();
    const basics = basicsOf(o.gang!);
    expect(basics.map((b) => b.colour)).toEqual([...COLOURS]);
    // A colour of none has nothing to take out: no remove setting is listed, and none is drawn as if it were.
    for (const b of basics) if (b.n === 0) expect(b.remove).toBeNull();
    expect(otherSettings(o.gang!)).toEqual([]);
  });
});

/** Text as the markup writes it. */
function escaped(s: string): string {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;").replaceAll('"', "&quot;");
}
