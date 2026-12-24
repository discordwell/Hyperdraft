// The hand on the fight's page. How it lies in its row is hand-row.test.ts; here is what each card of it shows (asks
// T7-fan-names, T7-names-width). A slot a played card left draws nothing (ask T7-hand-wells: a dashed well the size of a
// card read as a missing card). A card that takes a foe (LN503), on a test copy of the pack where one does, since the T4
// r4 pool has none: picked up by a click, it stands raised and rings every foe it can go to at its plate and its feet,
// each of which plays it; a drag rings them too and a drop on one plays it there (T7 r5, the fight unit). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/hand.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../shape.tsx";
import client from "../index.tsx";
import { withHand } from "../facts.tsx";
import type { CardFace, GameState, Op } from "../../../../packages/core/src/index.ts";
import { cardId, needsTarget } from "../../../../packages/core/src/index.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight as fightKey } from "../../content/keys.ts";
import { fightOf, read } from "../../test/helpers/fight.ts";
import { AIMED_LOOK, AIM_LINE, clickOnCard, playAt, playsOf } from "../fight.tsx";
import { feedOf } from "../chipper.tsx";
import { gestures } from "../gestures.tsx";
import { tapPick } from "../phone/fight.tsx";
import { DROP, SEL, ZONE } from "../shape.tsx";
import { handUid, lay, plantHand } from "./pack.tsx";

const fight = client.frames.scripted().find((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names)/.test(t)));

describe("a card of a hand too full for its words", () => {
  it("shows its cost, its name and what it gives, no word of its text and no three dots; the one picked up is whole", () => {
    if (fight === undefined) throw new Error("no scripted fight frame");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(withHand(fight.save as GameState, 10) as Shape["state"]);
    store.settleNow();
    const b = boxFor({ w: 1024, h: 768 });
    if (!b.ok) throw new Error("no box");
    const page = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    const cards = (html: string): string[] => html.slice(html.indexOf('data-zone="hand"')).split(/(?=<div data-hand-place=)/).slice(1);
    const rest = cards(page());
    expect(rest).toHaveLength(10);
    for (const c of rest) {
      expect(c).toMatch(/data-slim=""/);
      expect(c).toMatch(/class="card-cost/);
      expect(c).toMatch(/data-card-name="true"/);
      expect(c).not.toMatch(/class="card-text"|\u2026/);
    }
    const uid = Number(/data-hand-place="(\d+)"/.exec(rest[4]!)![1]);
    store.send({ kind: "local", msg: { t: "aim", card: uid } });
    const up = cards(page())[4]!;
    expect(up).toMatch(/class="card-text"/);
    expect(up).not.toMatch(/data-slim/);
  });
});

// Regression (2026-12-24, somebody who played it): with her energy spent every card went dark but Pebble, which can never be
// played: the sheet asked a card's price, and it has none.
describe("a card that cannot be played now", () => {
  const forms = [["a desk", boxFor({ w: 1728, h: 934 })], ["a phone", boxFor({ w: 844, h: 390 }, "phone")]] as const;
  it.each(forms)("is dark on %s, and so is one that has no price", (_, b) => {
    if (!b.ok) throw new Error("no box");
    const held: readonly CardKey[] = ["ollie", "pebble", "five_o"];
    /** The names of those that are dark, with so much energy left. */
    const dark = (energy: number): readonly string[] => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture(plantHand(fightOf(game, fightKey("a1-first-boots"), [...STARTER, "pebble"]), held, energy) as Shape["state"]);
      store.settleNow();
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
      return html.split(/(?=<div data-hand-place=)/).slice(1).flatMap((x, i) => (/^<div [^>]*data-cannot=/.test(x) ? [held[i]!] : []));
    };
    expect(dark(3)).toEqual(["pebble"]);
    expect(dark(0)).toEqual(held);
  });
});

describe("a slot a played card left", () => {
  it("draws nothing, the cards left keeping their places", () => {
    const played = client.frames.scripted().find((f) => f.id === "fight-played") ?? fight;
    if (played === undefined) throw new Error("no scripted fight frame");
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(played.save as Shape["state"]);
    store.settleNow();
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    const m = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    expect(m).not.toContain("data-slot=");
    expect(m).toContain('data-card-zone="hand"');
  });
});


// T7 r5 integrator: a card that could not be played now (too dear) wore the aim's control, which the shell's explanation
// walker presses as a card picked up for its foe (gfx/input/explain.spec.ts "a hand card is picked up by a click on a
// word in its text"); its click picked nothing up. Only a card with a foe to pick is the aim.
describe("a card that cannot be played now", () => {
  it("is no aim: its control is not the one a card picked up for its foe wears", () => {
    const s = lay(fightOf(game, fightKey("a1-first-boots"), STARTER), ["ollie", "ollie", "brace", "brace", "boneless"], [], 0);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    const legal = client.engine.legal(client.engine.observe(s));
    const o = client.engine.observe(s);
    const dear = (o.screen.view === "encounter" ? o.screen.hand : []).find((c) => playsOf(legal, c.uid as number).length === 0);
    expect(dear, "a card too dear for the turn's energy").toBeDefined();
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    const card = [...page.matchAll(/<[a-zA-Z][^>]*>/g)].find((m) => m[0].includes(` data-card-uid="${dear!.uid}"`) && m[0].includes(' data-card-zone="hand"'))!;
    const before = page.slice(0, card.index);
    const control = before.slice(before.lastIndexOf("<button")).match(/^<button[^>]*>/)![0];
    expect(control).not.toContain(' data-control="aim"');
    expect(control).toContain(" disabled");
  });
});

// LN503 (2026-12-19): a card that takes a foe is played by the gesture a person tries, and the screen shows where it can
// go while it is held. No card of the T4 r4 pool takes a foe, so these run on a copy of the pack where Carve hits the foe
// it is played on as well, never skipped (the T7 r5 architect's ask of the fight unit).
describe("a card that takes a foe, on a copy of the pack where Carve does", () => {
  const AIMED: CardKey = "carve";
  const chosen: Op = { op: "damage", amount: 1, times: 1, target: { sel: "chosen" } } as Op;
  let undo: (() => void) | null = null;
  beforeAll(() => {
    const def = game.content.cards[cardId(AIMED)] as unknown as { base: CardFace; upgraded: CardFace };
    const was = { base: def.base, upgraded: def.upgraded };
    def.base = { ...was.base, effect: [...was.base.effect, chosen] };
    def.upgraded = { ...was.upgraded, effect: [...was.upgraded.effect, chosen] };
    undo = () => Object.assign(def, was);
  });
  afterAll(() => undo?.());

  const hand: readonly CardKey[] = [AIMED, "ollie", "ollie", "brace", "boneless"];
  const fights = { "one foe": () => lay(fightOf(game, fightKey("a1-orders"), [...STARTER, AIMED]), hand, []), "three foes": () => lay(fightOf(game, fightKey("a1-first-boots"), [...STARTER, AIMED]), hand, []) } as const;
  /** The page a state draws at 1440 by 900, settled, with `then` acting on the store first. */
  const pageOf = (state: GameState, then?: (store: Store<Shape>) => void): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(state as Shape["state"]);
    store.settleNow();
    then?.(store);
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  };
  const tagsWith = (markup: string, attr: string): { readonly tag: string; readonly value: string }[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], value: m[1]! }));
  const ringed = (markup: string): string[] => tagsWith(markup, "data-plate-of").filter((t) => t.tag.includes(`outline:${AIMED_LOOK.outline}`)).map((t) => t.value).sort();
  const foesOf = (s: GameState): string[] => read(game, s).enc.enemies.map((e) => DROP.foe(e.uid as number)).sort();
  /** How a card of the hand stands in its slot. */
  const standsAs = (markup: string, uid: number): string => {
    const before = markup.slice(0, markup.indexOf(` data-card-uid="${uid}" data-card-zone="hand"`));
    return /transform:([^;"]*)/.exec(before.slice(before.lastIndexOf('data-stands=""')))![1]!;
  };

  it("takes a foe in this copy", () => {
    expect(needsTarget((game.content.cards[cardId(AIMED)] as unknown as { base: CardFace }).base)).toBe(true);
  });

  for (const [what, make] of Object.entries(fights)) {
    it(`is picked up by a click against ${what}, stands raised, and rings every foe it can go to at its plate and its feet, each playing it`, () => {
      const s = make();
      const uid = handUid(s, AIMED);
      const plays = playsOf(client.engine.legal(client.engine.observe(s)), uid);
      expect(plays.map((p) => DROP.foe(p.target!)).sort()).toEqual(foesOf(s));
      expect(clickOnCard({ touch: false, spine: false, aimed: false, plays })).toEqual({ t: "pick" });
      expect(clickOnCard({ touch: false, spine: false, aimed: true, plays })).toEqual({ t: "pick" });
      const rest = pageOf(s);
      expect(tagsWith(rest, "data-tip-line").map((t) => t.value.replaceAll("&#x27;", "'"))).toContain(AIM_LINE);
      // Its control is the aim's, never one that does nothing; Enter plays it at once with one foe (its key on the
      // button) and picks it up with several (asked 2026-12-19: the keys stay as they were).
      const card = [...rest.matchAll(/<[a-zA-Z][^>]*>/g)].find((t) => t[0].includes(` data-card-uid="${uid}"`) && t[0].includes(' data-card-zone="hand"'))!;
      const before = rest.slice(0, card.index);
      const control = before.slice(before.lastIndexOf("<button")).match(/^<button[^>]*>/)![0];
      expect(control).toContain(' data-control="aim"');
      expect(control).not.toContain(" disabled");
      expect(control.match(/ data-action-key="([^"]*)"/)?.[1] ?? null).toBe(plays.length === 1 ? plays[0]!.key : null);
      expect(ringed(rest)).toEqual([]);
      expect(tagsWith(rest, "data-takes")).toEqual([]);
      const held = pageOf(s, (store) => store.send({ kind: "local", msg: { t: "aim", card: uid } }));
      expect(standsAs(rest, uid)).toBe("none");
      expect(standsAs(held, uid)).toMatch(/rotate\(\d+deg\) scale\(1\.\d+\)/);
      expect(ringed(held)).toEqual(foesOf(s));
      expect(tagsWith(held, "data-takes").map((t) => t.value).sort()).toEqual(foesOf(s));
      // Each foe's plate and figure carry its play there.
      for (const p of plays) expect(tagsWith(held, "data-control").filter((t) => t.value === "aim-at" && t.tag.includes(`data-action-key="${p.key}"`)), p.key).toHaveLength(1);
      // Its play steps in the engine, and the card leaves the hand.
      const r = client.engine.step(s, plays[0]!.key);
      if (!r.ok) throw new Error(r.reason);
      expect(read(game, r.state).enc.piles.hand.some((h) => (h.uid as number) === uid)).toBe(false);
    });

    it(`rings every foe it can go to while dragged against ${what}, and plays on the foe it is dropped on`, () => {
      const s = make();
      const uid = handUid(s, AIMED);
      const legal = client.engine.legal(client.engine.observe(s));
      const plays = playsOf(legal, uid);
      drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 120, h: 170, over: null });
      try {
        expect(ringed(pageOf(s))).toEqual(foesOf(s));
      } finally {
        drags.set(null);
      }
      for (const p of plays) {
        expect(playAt(plays, DROP.foe(p.target!))).toBe(p.key);
        // Its gesture is the drag onto that foe, both ends drawn.
        const g = gestures(legal.find((l) => l.key === p.key)!, client.engine.observe(s));
        expect(g).toEqual({ kind: "drag", from: SEL.handCard(uid), to: SEL.drop(DROP.foe(p.target!)) });
      }
      expect(playAt(plays, DROP.stage)).toBe(plays.length === 1 ? plays[0]!.key : null);
    });
  }

  it("is put back by Escape", () => {
    expect(client.slice.cancel?.({ aim: 7, rest: null, scene: 0, said: null })).toEqual({ aim: null, rest: null, scene: 0, said: null });
  });
});

// The Wood Chipper takes a card of the hand for good, so no click alone may feed it: the first picks the card up and lights
// the machine, and only the machine's own control, or a drop on it, spends the card.
describe("a card fed to the Wood Chipper", () => {
  const withChipper = (): GameState => lay(fightOf(game, fightKey("a1-first-boots"), [...STARTER, "kickflip"], { parts: ["wood_chipper"] }), ["kickflip", "brace"], []);
  const pageOf = (s: GameState, held: number | null): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: held } });
    const b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  };

  it("is picked up first, and only then has the machine a control that eats it", () => {
    const s = withChipper();
    const uid = handUid(s, "kickflip");
    const legal = client.engine.legal(client.engine.observe(s));
    const feed = feedOf(legal, uid)!;
    expect(clickOnCard({ touch: false, spine: false, aimed: false, feeds: true, plays: [] })).toEqual({ t: "pick" });
    expect(tapPick([], null, uid, true)).toEqual({ t: "aim", card: uid });
    expect(pageOf(s, null)).not.toContain(`data-action-key="${feed}"`);
    expect(pageOf(s, uid)).toContain(`data-action-key="${feed}"`);
    expect(gestures(legal.find((l) => l.key === feed)!, client.engine.observe(s))).toEqual({ kind: "click", at: SEL.action(feed), via: [SEL.handCard(uid)] });
    const r = client.engine.step(s, feed);
    if (!r.ok) throw new Error(r.reason);
    expect(pageOf(r.state, null)).toContain('data-region="chipper" data-fed="true"');
    expect(pageOf(r.state, null)).not.toContain(`data-drop="${DROP.chipper}"`);
  });
});
