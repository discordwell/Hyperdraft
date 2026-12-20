// The fight page against the engine (the T7 fight unit, round 1, 2026-12-20): every number of the fall the page draws
// is the module's own (`FallView`, `InkView`, `TurnView.outcome`); every legal action of a turn has its control drawn
// where its gesture (gestures.tsx) finds it, a ring open or shut; the parts stand inside the box at every size of both
// forms, the tallest figure past half the figure band (screen.figure-size) and every control a finger's size on a
// phone; what the outcome strip says END TURN does is what the engine's step does; and no control of the fight takes a
// right click or a hold (LN2064a). The states are a dev seed's first fight, read from the pack, never fixed content.
// From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/fight.test.tsx

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGURE_LEAST } from "../../../../harness/checks/screen/figure-size.check.ts";
import { saysIn } from "../../../../harness/checks/page/sweep.tsx";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { terms } from "../../content/terms.ts";
import { headOf } from "../cards.tsx";
import { engine } from "../engine.tsx";
import { Fight, playsOf, scryRect } from "../fight.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { Model, PgObs, Shape } from "../shape.tsx";
import { FIG, KEY, VALUE, mechOf, readKey } from "../shape.tsx";
import { layoutFor, sceneOf, sizesOf, slotsOf } from "../table.tsx";

type State = Shape["state"];

/** A dev seed (the brief: dev seeds for work). */
const DEV_SEED = 7;

function stepped(s: State, key: string): State {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`the engine refused ${key}: ${r.reason}`);
  return r.state;
}

/** The dev seed's first fight: the first stop of the map whose travel opens an encounter. */
export function firstFight(): State {
  const s = engine.newRun({ seed: DEV_SEED, difficulty: "regular", variant: null }, NEW_PROFILE as Shape["profile"]);
  for (const l of engine.legal(engine.observe(s))) {
    if (!(l.key as string).startsWith("travel:")) continue;
    const t = stepped(s, l.key);
    if (engine.observe(t).screen.view === "encounter") return t;
  }
  throw new Error("no stop of the first row opens a fight");
}

/** A legal play of a hand card of a kind, or null. */
function playOf(s: State, kind: "follower" | "source"): string | null {
  const o = engine.observe(s);
  if (o.screen.view !== "encounter") return null;
  const hand = o.screen.hand;
  return (
    engine.legal(o).find((l) => {
      const a = l.action as { readonly t: string; readonly action?: { readonly t: string; readonly card?: number } };
      if (a.t !== "pack" || a.action?.t !== "play") return false;
      const h = hand.find((x) => (x.uid as number) === a.action!.card);
      return h !== undefined && headOf(h.card, h.tier)?.kind === kind;
    })?.key ?? null
  );
}

/**
 * The first fight once a follower has joined: a source laid each turn and the turn ended until a follower can be
 * played; then its ring opened where it has one.
 */
function withFollower(first: State): { readonly joined: State; readonly ring: State | null } {
  let s = first;
  for (let turn = 0; turn < 6 && playOf(s, "follower") === null; turn++) {
    const source = playOf(s, "source");
    if (source !== null) s = stepped(s, source);
    if (playOf(s, "follower") !== null) break;
    const end = engine.observe(s).turn?.end.key;
    if (end === undefined) throw new Error("the fight left no turn to end");
    s = stepped(s, end);
  }
  const play = playOf(s, "follower");
  if (play === null) throw new Error("no follower could be played in the first fight's first turns");
  let joined = stepped(s, play);
  // A join that asks a choice (a scry) is answered with its first answer.
  for (let i = 0; i < 4 && engine.observe(joined).turn === null; i++) {
    const first = engine.legal(engine.observe(joined))[0];
    if (first === undefined) break;
    joined = stepped(joined, first.key);
  }
  const ringKey = engine.legal(engine.observe(joined)).find((l) => readKey(l.key as string)?.t === "ring" && (readKey(l.key as string) as { follower: number | null }).follower !== null)?.key;
  return { joined, ring: ringKey === undefined ? null : stepped(joined, ringKey) };
}

/** The fight with `card` in place of its first hand card (same uid), and mana of every colour to pay for it. */
function holding(s: State, card: string): { readonly s: State; readonly uid: number } {
  const inner = structuredClone(s.inner) as unknown as {
    run: { deck: Record<string, { uid: number; card: string; tier: number }> };
    screen: { enc: { piles: { hand: { uid: number }[] }; mech: { fall: { mana: Record<string, number> } } } };
  };
  const uid = inner.screen.enc.piles.hand[0]!.uid;
  const at = inner.run.deck[String(uid)];
  if (at === undefined) throw new Error("a hand card the deck does not hold");
  at.card = card;
  at.tier = 0;
  inner.screen.enc.mech.fall.mana = { glow: 9, drift: 9, heat: 9, any: 9 };
  return { s: { ...s, inner: inner as unknown as State["inner"] }, uid };
}

/** The first fight as a follower of the pool joins with a scry (its join looks at the top of the pile), or null. */
function scrying(start: State): State | null {
  for (const id of Object.keys(game.content.cards)) {
    if (headOf(id, 0)?.kind !== "follower") continue;
    const { s, uid } = holding(start, id);
    const play = engine.legal(engine.observe(s)).find((l) => (l.key as string) === `play:${uid}`);
    if (play === undefined) continue;
    const r = engine.step(s, play.key);
    if (!r.ok) continue;
    const o = engine.observe(r.state);
    if (o.screen.view === "encounter" && o.screen.pending?.choice === "scryPlace") return r.state;
  }
  return null;
}

/** The fight with copies of its hand's first card dealt in past the hand's limit: END TURN opens the spend step. */
function overLimit(s: State): State {
  const inner = structuredClone(s.inner) as unknown as {
    run: { deck: Record<string, { uid: number }> };
    screen: { enc: { piles: { hand: { uid: number; paired: boolean }[] } } };
  };
  const limit = mechOf(engine.observe(s))!.fall.handLimit;
  const hand = inner.screen.enc.piles.hand;
  const first = inner.run.deck[String(hand[0]!.uid)]!;
  let uid = Math.max(...Object.keys(inner.run.deck).map(Number)) + 1;
  while (hand.length <= limit + 1) {
    inner.run.deck[String(uid)] = { ...structuredClone(first), uid };
    hand.push({ uid, paired: false });
    uid++;
  }
  return { ...s, inner: inner as unknown as State["inner"] };
}

/** The fight with its followers no longer new and food in the fall: an Eat is an order a follower may take. */
function fed(joined: State): State {
  const inner = structuredClone(joined.inner) as unknown as { screen: { enc: { mech: { fall: { fall: number; followers: { isNew: boolean }[] } } } } };
  const fall = inner.screen.enc.mech.fall;
  fall.fall = 3;
  for (const f of fall.followers) f.isNew = false;
  return { ...joined, inner: inner as unknown as State["inner"] };
}

function storeOf(s: State): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

function boxOf(w: number, h: number, form: "desk" | "phone"): DesignBox {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
}

/** The fight page's markup for a state, at a box, and the model it was drawn from. */
export function drawn(s: State, box: DesignBox): { readonly html: string; readonly m: Model; readonly obs: PgObs } {
  const store = storeOf(s);
  const m = store.getSnapshot().model;
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box })));
  return { html, m, obs: engine.observe(s) };
}

/** Every number the page marks with `data-value-of`, by its field. */
function values(html: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const x of html.matchAll(/data-value-of="([^"]+)"[^>]*>([^<]*)</g)) out.set(x[1]!, x[2]!);
  return out;
}

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The opening tags carrying an attribute of a selector `[name="value"]`. */
function tagsAt(html: string, selector: string): string[] {
  const m = /^\[([a-z-]+)="(.*)"\]$/.exec(selector);
  if (m === null) throw new Error(`a selector this test does not read: ${selector}`);
  const attr = `${m[1]}="${esc(m[2]!)}"`;
  return [...html.matchAll(/<[a-z]+\s[^>]*>/g)].map((x) => x[0]).filter((t) => t.includes(` ${attr}`));
}

const FORMS: readonly { readonly form: "desk" | "phone"; readonly sizes: readonly (readonly [number, number])[] }[] = [
  { form: "desk", sizes: SIZE_GRID },
  { form: "phone", sizes: PHONE_GRID },
];

describe("the fight page", () => {
  const start = firstFight();
  const { joined, ring } = withFollower(start);
  const states: readonly { readonly name: string; readonly s: State }[] = [
    { name: "the fight's start", s: start },
    { name: "a follower joined", s: joined },
    ...(ring === null ? [] : [{ name: "its ring open", s: ring }]),
    { name: "food in the fall", s: fed(joined) },
  ];
  const scry = scrying(start);
  const over = overLimit(start);
  const spending = stepped(over, KEY.spendOpen);
  const spendStates = [{ name: "the hand past its limit", s: over }, { name: "the spend step", s: spending }];

  it("draws every number of the fall as the module holds it", () => {
    for (const { name, s } of states)
      for (const box of [boxOf(1440, 900, "desk"), boxOf(932, 430, "phone")]) {
        const { html, obs } = drawn(s, box);
        const at = `${name} at ${box.form}`;
        const mech = mechOf(obs);
        if (mech === null) throw new Error(`${at}: no fall`);
        const { fall, ink } = mech;
        const v = values(html);
        expect(v.get(VALUE.fall), at).toBe(String(fall.fall));
        expect(v.get(VALUE.manaNow), at).toBe(String(fall.manaNow));
        expect(v.get(VALUE.handLimit), at).toBe(String(fall.handLimit));
        for (const c of ["glow", "drift", "heat"] as const) expect(v.get(VALUE.mana(c)), at).toBe(fall.mana[c] > 0 ? String(fall.mana[c]) : undefined);
        if (fall.putDown > 0) expect(v.get(VALUE.putDown), at).toBe(String(fall.putDown));
        for (const f of fall.followers) {
          expect(v.get(VALUE.power(f.id)), `${at}: ${f.name}`).toBe(String(f.now.power));
          expect(v.get(VALUE.toughness(f.id)), `${at}: ${f.name}`).toBe(String(f.now.toughness));
          expect(html, `${at}: ${f.name}'s marks`).toContain(`data-status-row="${FIG.follower(f.id)}"`);
        }
        expect(html.match(/data-plate-of="f[0-9]+"/g)?.length ?? 0, at).toBe(fall.followers.length);
        const t = obs.turn;
        if (t !== null) {
          expect(v.get(VALUE.bitePrice), at).toBe(String(t.bite.price));
          expect(v.get(VALUE.inks), at).toBe(ink === null ? undefined : String(ink.inks));
          if (t.outcome !== null) {
            expect(v.get(VALUE.hunterLoses), at).toBe(String(t.outcome.hunter));
            expect(v.get(VALUE.marenTakes), at).toBe(String(t.outcome.maren.afterBlock));
          }
        }
        if (obs.screen.view === "encounter") for (const e of obs.screen.enemies) expect(html, `${at}: ${e.name}'s intent`).toContain(`data-intent-of="${FIG.foe(e.uid as number)}"`);
      }
  });

  it("draws a control for every legal action of the turn, where its gesture finds it", () => {
    for (const { name, s } of [...states, ...spendStates])
      for (const box of [boxOf(1440, 900, "desk"), boxOf(932, 430, "phone")]) {
        const { html, obs } = drawn(s, box);
        for (const l of engine.legal(obs)) {
          const g = gestures(l, obs);
          const at = `${name} at ${box.form}: ${l.key}`;
          if (g.kind === "key") continue;
          if (g.kind === "drag") {
            expect(tagsAt(html, g.from).length, `${at} is dragged from ${g.from}`).toBeGreaterThan(0);
            expect(tagsAt(html, g.to).length, `${at} is dropped on ${g.to}`).toBeGreaterThan(0);
            continue;
          }
          const tags = tagsAt(html, g.at);
          expect(tags.length, `${at} is pressed at ${g.at}`).toBeGreaterThan(0);
          expect(tags.some((x) => x.includes(`data-action-key="${esc(l.key as string)}"`)), `${at}: the control at ${g.at} sends it`).toBe(true);
        }
      }
  });

  it("stands inside the box at every size of both forms, its tallest figure past half the figure band, each control a finger's size on a phone", () => {
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const at = `${form} ${w}x${h}`;
        const m = storeOf(joined).getSnapshot().model;
        const laid = layoutFor(m, box);
        if (laid === null) throw new Error(`${at}: no layout`);
        const { l } = laid;
        const inside = (r: { x: number; y: number; w: number; h: number }, what: string) => {
          expect(r.x, `${at}: ${what}`).toBeGreaterThanOrEqual(0);
          expect(r.y, `${at}: ${what}`).toBeGreaterThanOrEqual(0);
          expect(r.x + r.w, `${at}: ${what}`).toBeLessThanOrEqual(box.size.w + 0.5);
          expect(r.y + r.h, `${at}: ${what}`).toBeLessThanOrEqual(box.size.h + 0.5);
        };
        for (const [what, r] of [["stage", l.stage], ["fall", l.fall], ["sources", l.sources], ["hand", l.hand], ["end turn", l.endTurn], ["ink", l.ink], ["bite", l.bite], ["outcome", l.outcome]] as const) inside(r, what);
        const tallest = Math.max(l.hero.height, l.hunter.height, ...l.kin.map((k) => k.height), ...l.floor.flat().map((r) => r.h));
        expect(tallest / box.size.h, `${at}: the tallest figure`).toBeGreaterThanOrEqual(FIGURE_LEAST);
        if (form === "phone") {
          for (const [what, r] of [["end turn", l.endTurn], ["ink", l.ink], ["bite", l.bite]] as const) {
            expect(r.w, `${at}: ${what}`).toBeGreaterThanOrEqual(PHONE.tap);
            expect(r.h, `${at}: ${what}`).toBeGreaterThanOrEqual(PHONE.tap);
          }
          const card = sizesOf(box).card;
          expect(Math.min(card.w, card.h), `${at}: a hand card`).toBeGreaterThanOrEqual(PHONE.tap);
          expect(slotsOf(box, l, 5).every((x) => x.x + x.w <= l.hand.w + 0.5), `${at}: five cards in the hand's row`).toBe(true);
        }
      }
  });

  it("stands each figure on the stage where the page lays it, by its id, its feet in the stage's own box", () => {
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const m = storeOf(joined).getSnapshot().model;
        const laid = layoutFor(m, box);
        const scene = sceneOf(m, box);
        if (laid === null || scene === null) throw new Error(`${form} ${w}x${h}: no scene`);
        const { l, fall, foes } = laid;
        const ids = new Set(scene.figures.map((f) => f.id));
        expect(ids.has(FIG.hero)).toBe(true);
        for (const f of fall.followers) expect(ids.has(FIG.follower(f.id)), f.name).toBe(true);
        for (const e of foes) expect(ids.has(FIG.foe(e.uid as number)), e.name).toBe(true);
        const hero = scene.figures.find((f) => f.id === FIG.hero)!;
        expect({ x: hero.feet.x + l.stage.x, y: hero.feet.y + l.stage.y, h: hero.height }).toEqual({ x: l.hero.feet.x, y: l.hero.feet.y, h: l.hero.height });
        expect(scene.rect).toEqual(l.stage);
      }
  });

  it("says END TURN takes what the engine's step takes from the hunter, and from Maren where it says so", () => {
    let compared = 0;
    for (const { name, s } of states) {
      const { html, obs } = drawn(s, boxOf(1440, 900, "desk"));
      const claims = saysIn(html).flatMap((c) => ("bad" in c || !c.of.endsWith(".hp") ? [] : [c]));
      if (obs.turn?.outcome === null || obs.turn === null) continue;
      expect(claims.length, `${name}: the hunter's claim`).toBeGreaterThan(0);
      for (const c of claims)
        for (const key of c.on) {
          const after = engine.observe(stepped(s, key));
          const hpOf = (o: PgObs, field: string): number | null => {
            if (field === `${FIG.hero}.hp`) return o.run.hp;
            if (o.screen.view !== "encounter") return null;
            return o.screen.enemies.find((e) => `${FIG.foe(e.uid as number)}.hp` === field)?.hp ?? null;
          };
          const was = hpOf(obs, c.of);
          const is = hpOf(after, c.of);
          if (was === null || is === null) continue;
          expect(was - is, `${name}: ${c.of} on ${key}`).toBe(c.n);
          compared++;
        }
    }
    expect(compared).toBeGreaterThan(0);
  });

  it("names a page of the wiki on every thing with a meaning (LN2064a): a term, a card or a foe of the pack", () => {
    const ids = new Set(terms.terms.map((x) => (x as { readonly id: string }).id));
    let named = 0;
    for (const { name, s } of states) {
      const { html } = drawn(s, boxOf(1440, 900, "desk"));
      for (const x of html.matchAll(/data-thing="([^"]+)"/g)) {
        const page = x[1]!;
        named++;
        if (page.startsWith("c:")) expect(game.content.cards[page.slice(2) as keyof typeof game.content.cards], `${name}: ${page}`).toBeDefined();
        else if (page.startsWith("e:")) expect(game.content.enemies[page.slice(2) as keyof typeof game.content.enemies], `${name}: ${page}`).toBeDefined();
        else if (!page.startsWith("r:")) expect(ids.has(page), `${name}: ${page}`).toBe(true);
      }
    }
    expect(named).toBeGreaterThan(0);
  });

  it("draws a scry the engine waits on over the stage, its cards and a press for each answer, the hand uncovered", () => {
    expect(scry, "a follower of the pool joins with a scry").not.toBeNull();
    for (const box of [boxOf(1440, 900, "desk"), boxOf(932, 430, "phone")]) {
      const { html, obs } = drawn(scry!, box);
      expect(html, box.form).toMatch(/data-region="choice"/);
      expect(html, box.form).toMatch(/data-words="prompt"[^>]*>[^<]+</);
      const keys = engine.legal(obs).filter((l) => (l.key as string).startsWith("scryPlace:"));
      expect(keys.length, box.form).toBeGreaterThan(0);
      for (const l of keys) {
        const g = gestures(l, obs);
        expect(g.kind === "click" && tagsAt(html, g.at).length > 0, `${box.form}: ${l.key}`).toBe(true);
      }
      expect((html.match(/data-fan="hand"/g) ?? []).length, `${box.form}: the hand still drawn`).toBe(obs.screen.view === "encounter" ? obs.screen.hand.length : 0);
    }
    // The panel stands inside the stage at every size of both forms: over no card of the hand.
    const m = storeOf(scry!).getSnapshot().model;
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const laid = layoutFor(m, boxOf(w, h, form));
        if (laid === null) throw new Error("no layout");
        const r = scryRect(laid.l.stage, form === "phone");
        expect(r.y + r.h, `${form} ${w}x${h}`).toBeLessThanOrEqual(laid.l.hand.y);
        expect(r.y + r.h, `${form} ${w}x${h}`).toBeLessThanOrEqual(laid.l.bandTop);
      }
  });

  // The slice's integrator, 2026-12-20: no press of a scry claimed what it does to the unseen pile, so page.says-true
  // failed fight-scry (page.says-unclaimed); Pelagic sends what a look lets go to the bottom, so the claim is the step's.
  it("claims on each press of a scry what the engine's own step does to the unseen pile", () => {
    expect(scry, "a follower of the pool joins with a scry").not.toBeNull();
    const { html, obs } = drawn(scry!, boxOf(1440, 900, "desk"));
    const unseen = (o: PgObs): number => (o.screen.view === "encounter" ? o.screen.unseenCount : 0);
    const keys = engine.legal(obs).filter((l) => (l.key as string).startsWith("scryPlace:"));
    expect(keys.length).toBeGreaterThan(0);
    let moved = 0;
    for (const l of keys) {
      const key = l.key as string;
      expect(html, key).toContain(`data-action-key="${key}"`);
      const claim = saysIn(html).find((c) => !("bad" in c) && c.on.includes(key) && c.of === "draw") as { readonly what: string; readonly n: number | null } | undefined;
      const change = unseen(engine.observe(stepped(scry!, key))) - unseen(obs);
      const said = claim === undefined ? 0 : claim.what === "gains" ? claim.n! : -claim.n!;
      expect(said, `${key}: the press says what the step does to the unseen pile`).toBe(change);
      if (change !== 0) moved++;
    }
    expect(moved, "an answer that moves a card into or out of the unseen pile").toBeGreaterThan(0);
  });

  it("opens the spend step from END TURN with the hand past its limit, each card a mark to spend, BACK and DONE", () => {
    expect(engine.observe(over).turn?.end.key).toBe(KEY.spendOpen);
    const obs = engine.observe(spending);
    expect(obs.turn?.spend?.open).toBe(true);
    const { html } = drawn(spending, boxOf(1440, 900, "desk"));
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    for (const h of hand) expect(html, h.name).toContain(`data-action-key="${KEY.spend(h.uid as number)}"`);
    expect(html).toContain(`data-action-key="${KEY.spendBack}"`);
    expect(html).toMatch(/data-control="end-turn"[^>]*>DONE</);
  });

  it("lets a tap and the keys reach a hand card no play takes: its control is marked aria-disabled, never disabled", () => {
    // The fall with no mana: a card that costs any is played by no key. A disabled button takes no tap, so a finger's
    // first touch never showed its face (the shell's hand.spec, the slice's integrator, 2026-12-20).
    const inner = structuredClone(start.inner) as unknown as { screen: { enc: { mech: { fall: { mana: Record<string, number> } } } } };
    inner.screen.enc.mech.fall.mana = { glow: 0, drift: 0, heat: 0, any: 0 };
    const broke = { ...start, inner: inner as unknown as State["inner"] };
    const { html, m, obs } = drawn(broke, boxOf(1440, 900, "desk"));
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    const none = hand.filter((h) => playsOf(m.legal, h.uid as number).length === 0);
    expect(none.length, "a hand card no play takes").toBeGreaterThan(0);
    const aims = tagsAt(html, '[data-control="aim"]');
    for (const h of none) {
      const tag = aims.find((t) => t.includes(`aria-label="${esc(h.name)}"`));
      expect(tag, h.name).toBeDefined();
      expect(tag, h.name).not.toMatch(/\sdisabled=/);
      expect(tag, h.name).toContain('aria-disabled="true"');
    }
  });

  it("gives no control a right click or a hold (LN2064a: those show a card's upgrades, the shell's own)", () => {
    for (const file of ["fight.tsx", "table.tsx", "gestures.tsx", "cards.tsx"]) {
      const src = readFileSync(join(import.meta.dirname, "..", file), "utf8");
      expect(/onContextMenu|contextmenu/i.test(src.replace(/\/\/.*$/gm, "")), file).toBe(false);
    }
  });

  it("lets a follower with its ring shut eat by a drag onto the fall, the one way the page offers that key", () => {
    const s = fed(joined);
    const obs = engine.observe(s);
    const eats = engine.legal(obs).filter((l) => { const k = readKey(l.key as string); return k?.t === "order" && k.order.kind === "e"; });
    expect(eats.length, "an Eat is legal").toBeGreaterThan(0);
    const { html } = drawn(s, boxOf(1440, 900, "desk"));
    for (const l of eats) {
      const g = gestures(l, obs);
      expect(g, l.key as string).toEqual({ kind: "drag", from: `[data-control="follower:${(readKey(l.key as string) as { follower: number }).follower}"]`, to: `[data-drop="fall"]` });
      expect(tagsAt(html, g.kind === "drag" ? g.from : "").length).toBeGreaterThan(0);
    }
    expect(html).toContain(`data-drop="fall"`);
  });

  it("opens a follower's ring with its orders, and every order it takes is a control in the ring or on a strike's chip", () => {
    if (ring === null) return;
    const obs = engine.observe(ring);
    const t = obs.turn!;
    expect(t.ring).not.toBeNull();
    const { html } = drawn(ring, boxOf(1440, 900, "desk"));
    for (const c of t.choices[t.ring!] ?? []) {
      if (c.key === null) continue;
      expect(html, `${c.key}`).toContain(`data-action-key="${esc(c.key as string)}"`);
    }
    expect(html).toContain(`data-action-key="${KEY.ringOff}"`);
  });
});
