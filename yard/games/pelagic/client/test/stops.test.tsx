// The stops between fights (the T7 stops unit, round 1): a fight's reward, a boss's keepsake, the Treasure, a Rest and
// its practice, an Unknown and the cleaners. Each page draws a control for every legal action on it (the cleaners'
// removals only once the clean-out is pressed, LN2089, which shop.test.tsx holds), on the desk and on a phone; every
// part of a page stands in the box at every size of the grids (harness/targets.ts); a boss's one keepsake is drawn as
// itself and taken by a touch (LN2045); an Unknown's ways each say on their button what they cost and give (LN2045);
// and each claim a page draws is what the engine's step does.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Clock, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { saysIn } from "../../../../packages/shell/node/sweep.tsx";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, STOP } from "../../content/keys.ts";
import { fallRunOf } from "../../mechanics/state.ts";
import { FALL } from "../../mechanics/types.ts";
import { figureOf } from "../../skin/roster.ts";
import { lainAfter, lainIn, lying } from "../board/left.ts";
import { measureOf } from "../board/measure.ts";
import client from "../index.tsx";
import { rowAt } from "../reward.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { STOP_WORDS, othersOf, stopLayout, unknownNow } from "../stops.tsx";
import { layoutOf } from "../table.tsx";
import { fresh, id, offered } from "../../test/helpers/run.ts";
import { paysOf, wonAt } from "./won.ts";

const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };

/** The client's state holding a pack's state (the engine's `pack.enter`: the draft proposed). */
function enter(s: GameState): PgState {
  const e = client.engine.pack?.enter;
  if (e === undefined) throw new Error("the engine enters no pack state");
  return e(s) as PgState;
}

/** A run of the first seed from `first` whose map has the kind, just come to the first stop of it with catch to spend. */
function atStop(kind: string, first = 7): GameState {
  for (let n = first; n < first + 40; n++) {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
    const map = s.run.map!;
    const to = map.stops.filter((x) => x.kind === kind).sort((a, b) => a.row - b.row)[0];
    const from = to === undefined ? undefined : map.stops.find((x) => x.to.includes(to.id));
    if (to === undefined || from === undefined) continue;
    Object.assign(map, { at: from.id, taken: [from.id] });
    Object.assign(s, { screen: { screen: "board" } });
    Object.assign(s.run, { day: from.row + 2, gold: 300, hp: Math.max(1, s.run.maxHp - 20) });
    const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id);
    const r = go === undefined ? null : step(game, s, go.action);
    if (r !== null && r.ok) return r.state;
  }
  throw new Error(`no seed comes to a ${kind}`);
}

/** The state after the legal action whose key passes `is`. */
function after(s: GameState, is: (key: string) => boolean): GameState {
  const l = legalActions(game, s).find((x) => is(x.key as string));
  if (l === undefined) throw new Error("no such action");
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`refused: ${r.rejected.reason}`);
  return r.state;
}

/** A state on a reward of this choice, in the first act, from a fresh run of seed 7. */
function onReward(choice: { readonly choice: "card"; readonly options: readonly { card: string; tier: number }[] } | { readonly choice: "bossRelic"; readonly options: readonly string[] }): GameState {
  const s = cloneState(newRun(game, { seed: seed(7), difficulty: "regular" }));
  Object.assign(s, { screen: { screen: "reward", queue: [choice], later: [], followUps: [], bossClosed: choice.choice === "bossRelic" } });
  return s;
}

/** The client's observation of a pack's state. */
const obsOf = (s: GameState): PgObs => client.engine.observe(enter(s));

function storeAt(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(enter(state));
  return store;
}

function draw(store: Store<Shape>, size: readonly [number, number], form: "desk" | "phone" = "desk"): string {
  const b = boxFor({ w: size[0], h: size[1] }, form);
  if (!b.ok) throw new Error(`no box at ${size[0]} by ${size[1]}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const tags = (markup: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => unescape(m[0]));
/** The keys the page draws a control for. */
const keysOn = (markup: string): Set<string> => new Set(tags(markup).flatMap((t) => [...t.matchAll(/ data-action-key="([^"]*)"/g)].map((m) => m[1]!)));
/** The markup of the button that sends `key`, to its closing tag. */
function buttonOf(markup: string, key: string): string {
  const i = unescape(markup).indexOf(`data-action-key="${key}"`);
  if (i < 0) return "";
  const s = unescape(markup);
  return s.slice(s.lastIndexOf("<button", i), s.indexOf("</button>", i));
}

/** Every stop page, by name: its state, the region it draws, and the keys it leaves to a press of another control. */
const PAGES: readonly { readonly name: string; readonly state: () => GameState; readonly region: string; readonly behind?: RegExp }[] = [
  { name: "the cleaners", state: () => atStop(STOP.shop), region: "fence", behind: /^(removeCard|mech:fall:practice):/ },
  { name: "a Rest", state: () => atStop(STOP.rest), region: "rest" },
  { name: "a Rest's practice", state: () => after(atStop(STOP.rest), (k) => k === "offDuty:study"), region: "study" },
  { name: "the Treasure", state: () => atStop(STOP.treasure), region: "treasure" },
  { name: "an Unknown", state: () => atStop(STOP.unknown), region: "unknown" },
  { name: "a fight's reward", state: () => onReward({ choice: "card", options: cardsOffered() }), region: "reward" },
  { name: "a boss's keepsake", state: () => onReward({ choice: "bossRelic", options: bossKeepsakes() }), region: "reward" },
  { name: "a hard hunter's keepsakes", state: () => wonAt("a1-long"), region: "reward" },
];

/** Three cards the pack offers (the cleaners' first), as a reward offers them. */
function cardsOffered(): { card: string; tier: number }[] {
  const s = atStop(STOP.shop);
  const o: PgObs = client.engine.observe(enter(s));
  if (o.screen.view !== "fence") throw new Error("the shop stop is no fence");
  return o.screen.cards.slice(0, 3).map((c) => ({ card: c.card.card, tier: 0 }));
}

/** Broadbill's own keepsakes, as his fight pays them. */
function bossKeepsakes(): string[] {
  const [c] = paysOf("boss-1");
  return c?.choice === "bossRelic" ? [...c.options] : [];
}

describe("a stop's page as she goes on from it", () => {
  // Regression (2026-12-23): the practice page stood for its whole turn with the slope's ways in its foot.
  it("offers nothing of the page after it", () => {
    const study = after(atStop(STOP.rest), (k) => k === "offDuty:study");
    const { model } = storeAt(after(study, (k) => k.startsWith("upgrade:"))).getSnapshot();
    expect(othersOf(model, new Set()).length).toBeGreaterThan(0);
    expect(othersOf({ ...model, shown: obsOf(study) }, new Set())).toEqual([]);
  });
});

describe("each stop's page", () => {
  for (const p of PAGES) {
    for (const [form, size] of [
      ["desk", [1440, 900]],
      ["desk", [1024, 768]],
      ["phone", [750, 340]],
      ["phone", [932, 430]],
    ] as const) {
      it(`${p.name} draws a control for every legal action, at ${size[0]} by ${size[1]} (${form})`, () => {
        const store = storeAt(p.state());
        const markup = draw(store, size, form);
        expect(markup).toContain(`data-region="${p.region}"`);
        const on = keysOn(markup);
        // Of three alike one stands for all to be practised (2026-12-23).
        const kind = (k: string): string => {
          const c = /^upgrade:/.test(k) ? store.obs()!.run.deck.find((x) => `upgrade:${x.uid}` === k) : undefined;
          return c === undefined ? k : `${c.card}.${c.tier}`;
        };
        const kinds = new Set([...on].map(kind));
        const missing = store
          .getSnapshot()
          .legal.map((l) => l.key as string)
          .filter((k) => !kinds.has(kind(k)) && !(p.behind?.test(k) ?? false));
        expect(missing).toEqual([]);
      });
    }
  }
});

describe("a boss's keepsake (LN2045)", () => {
  // It can be left as any relic offered can (BRIEF 5.104, 2026-12-22): core lists `leaveRelic` for it, and the foot draws it.
  it("is one, drawn as itself with what it does in words, taken by a touch, and can be left", () => {
    const pool = bossKeepsakes();
    expect(pool.length).toBeGreaterThan(0);
    const store = storeAt(onReward({ choice: "bossRelic", options: pool }));
    const o = store.obs()!;
    if (o.screen.view !== "reward" || o.screen.choice.choice !== "bossRelic") throw new Error("no boss keepsake");
    const legal = store.getSnapshot().legal.map((l) => l.key as string);
    expect(legal).toContain("leaveRelic");
    for (const [form, size] of [
      ["desk", [1440, 900]],
      ["phone", [750, 340]],
    ] as const) {
      const markup = draw(store, size, form);
      for (const r of o.screen.choice.options) {
        const button = buttonOf(markup, `takeRelic:${r.relic}`);
        expect(button, r.relic).not.toBe("");
        expect(button).toContain(r.name);
        // What it does is on the offer, read without a pointer resting on it.
        expect(button).toContain('data-words="rules"');
        expect(markup).toContain(`data-thing="r:${r.relic}"`);
      }
      expect(buttonOf(markup, "leaveRelic")).toContain(STOP_WORDS.leave);
    }
  });
});

describe("the page after a hunt", () => {
  const boxes = [...SIZE_GRID.map(([w, h]) => ({ w, h, form: "desk" as const })), ...PHONE_GRID.map(([w, h]) => ({ w, h, form: "phone" as const }))];

  it("is the water of that hunt with the one that was beaten in it, whichever it was", () => {
    for (const { key } of FIGHTS) {
      const markup = draw(storeAt(wonAt(key)), [1440, 900]);
      expect(markup, key).toContain('data-region="lain"');
      const { figure } = lying(lainIn(key, measureOf({ w: 1384, h: 636 }, false)), Infinity);
      expect([key, figure.art, Number.isFinite(figure.x + figure.y)]).toEqual([key, figureOf("foe", `hunter_${key.replaceAll("-", "_")}`), true]);
    }
  });

  it("is empty water where its hunter went away alive (the tiger shark fed full lay dead there, 2026-12-24)", () => {
    const s = wonAt("a1-tiger"), u = measureOf({ w: 1384, h: 636 }, false);
    expect(lainAfter(obsOf(s), u)?.art).toBe("foe_tiger_shark");
    s.run.mech = { ...s.run.mech, [FALL]: { ...fallRunOf(s.run), away: true } };
    expect(lainAfter(obsOf(s), u)).toBeNull();
    expect(draw(storeAt(s), [1440, 900])).toContain('data-region="lain"');
  });

  it("puts three cards side by side in the page, clear of PASS and of what else its foot holds, at every size", () => {
    for (const v of boxes) {
      const b = boxFor({ w: v.w, h: v.h }, v.form);
      if (!b.ok) throw new Error("no box");
      const { box } = b, o = obsOf(wonAt("a1-mackerel")), l = stopLayout(box, true);
      const { stage, bandTop } = layoutOf(box);
      for (const taken of [0, 90]) {
        const row = rowAt(box, l, bandTop, 3, measureOf(stage, v.form === "phone"), taken), at = `${v.w} by ${v.h}, ${taken} taken`;
        expect(row, at).not.toBeNull();
        const right = row!.x + 3 * row!.size.w + 2 * row!.gap, foot = row!.y + row!.size.h;
        expect(row!.x, at).toBeGreaterThanOrEqual(0);
        expect(right, at).toBeLessThanOrEqual(box.size.w);
        expect(row!.y, at).toBeGreaterThanOrEqual(l.body.y);
        if (v.form === "phone") continue;
        expect(foot, at).toBeLessThanOrEqual(box.size.h - taken);
        // PASS lies right of them, or under them.
        expect(right <= box.size.w - l.pad - 190 || foot <= l.foot!.y, at).toBe(true);
      }
    }
  });
});

describe("a card offered", () => {
  it("says what the words mean that only some cards carry, wherever on it one points, and nothing that is seen (a stranger's run, 2026-12-23)", () => {
    const cards = ["hatchetfish", "fire_urchin", "brittle_star"];
    const page = draw(storeAt(onReward({ choice: "card", options: cards.map((card) => ({ card, tier: 0 })) })), [1728, 934]);
    const said = cards.map((card) => /data-tip-line="([^"]*)"/.exec(buttonOf(page, `takeCard:${card}`))?.[1]?.split("\n").map((l) => l.split(":")[0]).filter((l) => l !== ""));
    // Fire Urchin costs Heat, of which this deck has no source yet.
    expect(said).toEqual([["Shoal"], ["Guest", "Stung 2", "Heat"], []]);
  });
});

describe("a card offered in a colour her deck has no source of", () => {
  // Regression (a stranger's run, 2026-12-23): two cards of three asked for Heat, nothing said whether a Heat source could ever be had, and all three were passed.
  it("shows how many sources come with it, which then do; one of a colour she has shows none", () => {
    const sources = (s: GameState, colour: string): number => Object.values(s.run.deck).filter((c) => c.card === id(`source-${colour}`)).length;
    const s = offered(fresh(game), ["vent-shrimp", "krill", "eelpout"]);
    expect([sources(s, "glow") > 0, sources(s, "heat")]).toEqual([true, 0]);
    for (const [size, form] of [[[1728, 934], "desk"], [[844, 390], "phone"]] as const) {
      const said = new Map(draw(storeAt(s), size, form).split('data-action-key="').slice(1).map((x) => [x.split('"')[0]!, x.match(/data-comes-with="([^"]+)"/)?.[1]]));
      for (const card of ["vent-shrimp", "krill", "eelpout"]) {
        const key = `takeCard:${id(card)}`;
        const r = step(game, s, legalActions(game, s).find((l) => (l.key as string) === key)!.action);
        if (!r.ok) throw new Error(`${card} cannot be taken`);
        const n = sources(r.state, "heat");
        expect(said.get(key), `${card} on ${form}`).toBe(n === 0 ? undefined : `heat:${n}`);
        expect(n > 0).toBe(card !== "krill");
      }
    }
  });
});

describe("an Unknown's ways (LN2045)", () => {
  it("each show on their button what they cost and what they give, and that is what she then pays and has", () => {
    const seen = new Set<string>();
    for (let n = 7; n < 19; n++) {
      const s = atStop(STOP.unknown, n);
      const store = storeAt(s);
      const { hp, maxHp, gold } = store.obs()!.run;
      const markup = draw(store, [750, 340], "phone");
      for (const w of unknownNow(store.obs()! as PgObs)!.ways) {
        if (w.sign === null) continue;
        const { pays, gives } = w.sign;
        const button = buttonOf(markup, w.key as string);
        for (const [cell, side, x] of [["price", "−", pays], ["gives", "+", gives]] as const) {
          const shown = button.match(new RegExp(`data-way="${cell}".*?(?=data-way=|</button>|$)`, "s"))?.[0] ?? "";
          seen.add(`${cell} ${x.what}`);
          if (x.what === "nothing") expect(shown, w.name).toBe("");
          else if ("n" in x) expect(shown, w.name).toContain(`>${side}${x.n}<`);
          else expect(shown, w.name).not.toBe("");
        }
        const r = step(game, s, legalActions(game, s).find((l) => (l.key as string) === (w.key as string))!.action);
        if (!r.ok) throw new Error(`${w.name} is refused`);
        const by = (what: string): number => (gives.what === what && "n" in gives ? gives.n : 0) - (pays.what === what && "n" in pays ? pays.n : 0);
        expect([r.state.run.hp, r.state.run.gold], w.name).toEqual([Math.min(maxHp, hp + by("health")), gold + by("catch")]);
      }
    }
    expect([...seen]).toEqual(expect.arrayContaining(["price health", "gives health", "gives catch"]));
  });

  it("name the page and its picture by the scene they are of", () => {
    const store = storeAt(atStop(STOP.unknown));
    const now = unknownNow(store.obs()! as PgObs);
    expect(now!.ways.length).toBeGreaterThanOrEqual(2);
    const markup = draw(store, [750, 340], "phone");
    expect(now!.title).not.toBe("");
    expect(markup).toContain(`data-art="met/${now!.piece}"`);
  });

  it("show the cards a way asks for next, each the button that picks it", () => {
    // The Unknowns of a few runs' first acts, and each way of theirs that asks a card: its cards are each drawn.
    let met = 0;
    for (let n = 7; n < 19 && met < 2; n++) {
      const s = atStop(STOP.unknown, n);
      const now = unknownNow(obsOf(s));
      for (const w of now?.ways ?? []) {
        const r = step(game, s, legalActions(game, s).find((l) => (l.key as string) === (w.key as string))!.action);
        if (!r.ok) continue;
        const next = unknownNow(obsOf(r.state));
        if (next === null || next.cards.length === 0) continue;
        met++;
        for (const [form, size] of [
          ["desk", [1440, 900]],
          ["phone", [750, 340]],
        ] as const) {
          const store = storeAt(r.state);
          const markup = draw(store, size, form);
          const on = keysOn(markup);
          expect(store.getSnapshot().legal.map((l) => l.key as string).filter((k) => !on.has(k))).toEqual([]);
          expect(markup).toContain(STOP_WORDS.step[next.step!]!.title);
        }
      }
    }
    expect(met).toBeGreaterThan(0);
  });
});

describe("a page's claims", () => {
  for (const p of PAGES) {
    it(`on ${p.name} are what the engine's step does`, () => {
      const s = p.state();
      const store = storeAt(s);
      const markup = draw(store, [1440, 900]);
      const before = store.obs()!;
      for (const c of saysIn(markup)) {
        if ("bad" in c) throw new Error(c.bad);
        const field = c.of === VALUE.gold ? (o: PgObs) => o.run.gold : c.of === VALUE.hp ? (o: PgObs) => o.run.hp : null;
        expect(field, `a claim of ${c.of}`).not.toBeNull();
        for (const key of c.on) {
          const l = legalActions(game, s).find((x) => (x.key as string) === key);
          expect(l, key).toBeDefined();
          const r = step(game, s, l!.action);
          if (!r.ok) throw new Error(`${key} refused`);
          const o2 = obsOf(r.state);
          const moved = c.what === "gains" ? field!(o2) - field!(before) : field!(before) - field!(o2);
          expect(moved, `${c.what} ${c.of} on ${key}`).toBe(c.n);
        }
      }
    });
  }

  it("on a Rest say what resting heals", () => {
    const store = storeAt(atStop(STOP.rest));
    const o = store.obs()!;
    if (o.screen.view !== "board") throw new Error("the Rest is no board");
    expect(o.screen.restHeals).toBeGreaterThan(0);
    const claims = saysIn(draw(store, [1440, 900])).filter((c) => !("bad" in c) && c.what === "gains" && c.of === VALUE.hp);
    expect(claims).toHaveLength(1);
  });
});

describe("a stop page's parts", () => {
  const boxes = [...SIZE_GRID.map(([w, h]) => ({ w, h, form: "desk" as const })), ...PHONE_GRID.map(([w, h]) => ({ w, h, form: "phone" as const }))];
  for (const v of boxes) {
    it(`stand in the box at ${v.w} by ${v.h} (${v.form})`, () => {
      const b = boxFor({ w: v.w, h: v.h }, v.form);
      if (!b.ok) throw new Error("no box");
      const box = b.box;
      for (const foot of [true, false]) {
        const l = stopLayout(box, foot);
        // The body and the foot fill the page under the bar, and nothing stands past its edge.
        expect(l.body.y + l.body.h + (l.foot?.h ?? 0)).toBe(box.size.h);
        expect(l.body.x).toBeGreaterThanOrEqual(0);
        expect(l.body.x + l.body.w).toBeLessThanOrEqual(box.size.w);
        expect(l.foot !== null).toBe(foot);
        // A few cards stand whole in the body under the title; a deck's are no larger.
        expect(l.card.h + l.head + l.gap + 2 * l.pad).toBeLessThanOrEqual(l.body.h);
        expect(l.small.h).toBeLessThanOrEqual(l.card.h);
        // Every control a finger's size on a phone, the foot's included.
        if (v.form === "phone") {
          expect(l.tap).toBeGreaterThanOrEqual(PHONE.tap);
          if (l.foot !== null) expect(l.foot.h).toBeGreaterThanOrEqual(PHONE.tap);
          // A card offered is at least two fingers high, so its face can be read and pressed.
          expect(l.card.h).toBeGreaterThanOrEqual(2 * PHONE.tap);
        }
      }
    });
  }
});

describe("an Unknown's way, in words (T7 r2's fixer, 2026-12-20)", () => {
  it("says what a way gives as a sentence after its price, never run into it", () => {
    // Regression (T7 r2's first-timer 14): The Ghost Net's way said "Costs 4 health; gives they will come to the whale."
    expect(STOP_WORDS.wayTip("Follow it", "4 health", "they will come to the whale").line).toBe("Costs 4 health. They will come to the whale.");
    expect(STOP_WORDS.wayTip("Take it", "free", "a card.").line).toBe("Free. A card.");
    expect(STOP_WORDS.wayTip("Leave", "free", undefined).line).toBe("Free.");
  });
});
