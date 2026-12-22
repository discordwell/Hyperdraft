// The fight page against the engine (the T7 fight unit, round 1, 2026-12-20): every number of the fall the page draws
// is the module's own (`FallView`, `InkView`, `TurnView.outcome`); every legal action of a turn has its control drawn
// where its gesture (gestures.tsx) finds it, a ring open or shut; the parts stand inside the box at every size of both
// forms, the tallest figure past half the figure band (screen.figure-size) and every control a finger's size on a
// phone; what the outcome strip says END TURN does is what the engine's step does; and no control of the fight takes a
// right click or a hold (LN2064a). The states are a dev seed's first fight, read from the pack, never fixed content.
// From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/fight.test.tsx

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NEW_PROFILE, modulesOf, rulesOf } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGURE_LEAST } from "../../../../harness/checks/screen/figure-size.check.ts";
import { saysIn } from "../../../../harness/checks/page/sweep.tsx";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { STARTER } from "../../content/keys.ts";
import { terms } from "../../content/terms.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { join as joins } from "../../mechanics/fall/floor.ts";
import { fallOf } from "../../mechanics/state.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import { WIKI_PAGES, hiddenFoe } from "./wiki-pages.ts";
import { FlatStage, widthAt } from "../../skin/theatre.ts";
import { dropUnder } from "../../../../packages/shell/src/ui/drag.ts";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { art, stage } from "../art.tsx";
import { skins } from "../skin.tsx";
import { headOf } from "../cards.tsx";
import { engine } from "../engine.tsx";
import { frames } from "../facts.tsx";
import { BLOCK_RULE, Fight, SCRY, TAKE, aims, bodyOf, dropCard, namesSaid, dropOrder, freePlay, intentRows, outcomeLine, outcomeMarks, pressCard, playsOf, scryRect, takeCard } from "../fight.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { FallView, Model, PgObs, Shape } from "../shape.tsx";
import { CONTROL, DROP, FIG, KEY, THING, VALUE, ZONE, mechOf, readKey } from "../shape.tsx";
import { KIN_PLATE_NEED, foeIntent, isHunter, foePlace, foesInOrder, layoutFor, layoutOf, sceneOf, sizesOf, slotsOf } from "../table.tsx";
import type { EnemyView } from "../../../../packages/core/src/index.ts";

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

/** A pending look made a pick of three (F15 `pick`, core's scry `take`): it shows three cards and takes one into the hand. */
function taking(s: State): State {
  const inner = structuredClone(s.inner) as unknown as { screen: { enc: { piles: { unseen: number[] }; pending: { choice: { take?: 1; revealed: number[] } } } } };
  const enc = inner.screen.enc;
  while (enc.pending.choice.revealed.length < 3 && enc.piles.unseen.length > 0) enc.pending.choice.revealed.push(enc.piles.unseen.shift()!);
  enc.pending.choice.take = 1;
  return { ...s, inner: inner as unknown as State["inner"] };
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

/** The isopods' fight with Bosun ready to strike, one Isopod tapped and with 2 damage on it, the other untapped and whole. */
function shellsFight(): State {
  const inner = fightOf(game, fightId("a3-first-shells") as string, STARTER.map(idOf), { hp: 60 });
  return engine.pack!.enter!(
    edit(game, inner, (es) => {
      const f = fallOf(es)!;
      joins(es, f, idOf("grouper"), null, 0)!.isNew = false;
      const [first] = es.enc.enemies.filter((e) => !isHunter(e));
      first!.hp -= 2;
      f.tapped = [first!.uid as number];
    }),
  );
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
export function drawn(s: State, box: DesignBox, inBox = false): { readonly html: string; readonly m: Model; readonly obs: PgObs } {
  const store = storeOf(s);
  const m = store.getSnapshot().model;
  // `inBox`: drawn in its box, as the shell draws it, so a part that asks its form (`useForm`) is told it.
  const page = createElement(Fight, { model: m, send: () => null, box });
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, inBox ? createElement(BoxContext.Provider, { value: box }, page) : page));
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
          expect(v.get(VALUE.power(f.id)), `${at}: ${f.name}`).toBe(String(f.plate.power));
          expect(v.get(VALUE.toughness(f.id)), `${at}: ${f.name}`).toBe(String(f.plate.toughness));
          expect(html, `${at}: ${f.name}'s marks`).toContain(`data-status-row="${FIG.follower(f.id)}"`);
        }
        expect(html.match(/data-plate-of="f[0-9]+"/g)?.length ?? 0, at).toBe(fall.followers.length);
        const t = obs.turn;
        if (t !== null) {
          expect(v.get(VALUE.inkPrice), at).toBe(ink === null || ink.next.health === 0 ? undefined : String(ink.next.health));
          if (ink !== null) expect(html.includes('data-words="ink-free"'), `${at}: a free ink says so`).toBe(!(t.spend?.open === true) && ink.next.health === 0);
          if (t.outcome !== null) {
            expect(v.get(VALUE.hunterLoses), at).toBe(String(t.outcome.hunter));
            expect(v.get(VALUE.marenTakes), at).toBe(String(t.outcome.maren.afterBlock));
          }
        }
        if (obs.screen.view === "encounter") for (const e of obs.screen.enemies) expect(html, `${at}: ${e.name}'s intent`).toContain(`data-intent-of="${FIG.foe(e.uid as number)}"`);
      }
  });

  it("draws every creature as its power and toughness, Maren and the hunter as a life total, and nothing else as 2/3 (the owner, 2026-12-21)", () => {
    // Regression: an Isopod's plate read "5/5", its health over its most health, in the form a follower's body has.
    const isopods = shellsFight();
    for (const box of [boxOf(1728, 934, "desk"), boxOf(932, 430, "phone")]) {
      const { html, obs } = drawn(isopods, box);
      const { fall } = mechOf(obs)!;
      const plates = new Map([...html.matchAll(/data-plate-of="([^"]+)"[\s\S]*?(?=data-plate-of=|$)/g)].map((x) => [x[1]!, x[0]]));
      expect(fall.kin.map((k) => k.name), box.form).toEqual(["Isopod", "Isopod"]);
      for (const k of fall.kin) expect(plates.get(FIG.foe(k.uid)), `${box.form} ${k.name}`).toContain(`data-body="${k.plate.power}/${k.plate.toughness}"`);
      for (const f of fall.followers) expect(plates.get(FIG.follower(f.id)), `${box.form} ${f.name}`).toContain(`data-body="${f.plate.power}/${f.plate.toughness}"`);
      expect(fall.kin.map((k) => `${k.plate.power}/${k.plate.toughness}`)).toEqual(["1/3", "1/5"]);
      const hunter = (obs.screen as { readonly enemies: readonly EnemyView[] }).enemies.find(isHunter)!;
      for (const [who, hp] of [[FIG.hero, obs.run.hp], [FIG.foe(hunter.uid as number), hunter.hp]] as const) {
        expect(plates.get(who), who).not.toContain("data-body=");
        expect(values(html).get(`${who}.hp`), who).toBe(String(hp));
      }
      // Past the bodies, no text of the page is a number over a number, but a plain follower's own words ("A 2/2 follower.").
      const rest = html.replace(/<span data-body="[^"]*"[\s\S]*?<span aria-hidden="true">\/<\/span>[\s\S]*?<\/span><\/span>/g, "");
      expect(rest, box.form).not.toContain("data-body=");
      expect(rest.replace(/<[^>]*>/g, "").match(/\d\s*\/\s*\d(?!\s*follower)/g), box.form).toBeNull();
    }
  });

  it("lays every tapped creature over on the stage, a kin as a follower, with one mark, and says it cannot block", () => {
    const { html, m, obs } = drawn(shellsFight(), boxOf(1728, 934, "desk"));
    const { fall } = mechOf(obs)!;
    const scene = sceneOf(m, boxOf(1728, 934, "desk"))!;
    const tapped = fall.kin.filter((k) => k.tapped).map((k) => FIG.foe(k.uid));
    expect(tapped).toHaveLength(1);
    expect(scene.figures.filter((f) => f.turned === true).map((f) => f.id)).toEqual(tapped);
    expect([...html.matchAll(/data-status-of="([^"]+)" data-status="tapped"/g)].map((x) => x[1])).toEqual(tapped);
    expect(html).toContain("It is tapped, so it cannot block this turn.");
    expect(html).toContain("It is untapped, so it can block.");
  });

  it("gives, before END TURN, whom each kin will block for the draft and for each follower that might strike too, as the step then plays it", () => {
    const s = shellsFight();
    const t = engine.observe(s).turn!;
    const [striker] = mechOf(engine.observe(s))!.fall.followers;
    const drafted = stepped(stepped(s, KEY.ring(striker!.id)), KEY.order(striker!.id, { kind: "w" }));
    const waiting = engine.observe(drafted).turn!;
    expect(waiting.blocks).toEqual([]);
    const [open] = mechOf(engine.observe(s))!.fall.kin.filter((k) => k.canBlock);
    expect(waiting.blocksIf[striker!.id]).toEqual([{ kin: open!.uid, striker: striker!.id, why: "lives" }]);
    const striking = engine.observe(stepped(stepped(drafted, KEY.ring(striker!.id)), KEY.order(striker!.id, { kind: "s" }))).turn!;
    expect(striking.blocks).toEqual(waiting.blocksIf[striker!.id]);
    expect(striking.outcome!.blocks).toEqual(striking.blocks.map(({ kin, striker: f }) => ({ kin, striker: f })));
    expect(t.blocks).toEqual(engine.observe(s).turn!.blocks);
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
          // The shell's gesture of several steps (the shared look's, page.ts `Gesture` steps) is none of the fight's own.
          if (g.kind !== "click") throw new Error(`${at}: the fight's own gesture is a click, a drag or a key`);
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
        for (const [what, r] of [["stage", l.stage], ["fall", l.fall], ["sources", l.sources], ["hand", l.hand], ["end turn", l.endTurn], ["ink", l.ink], ["outcome", l.outcome]] as const) inside(r, what);
        const tallest = Math.max(l.hero.height, l.hunter.height, ...l.kin.map((k) => k.height), ...l.floor.flat().map((r) => r.h));
        expect(tallest / box.size.h, `${at}: the tallest figure`).toBeGreaterThanOrEqual(FIGURE_LEAST);
        if (form === "phone") {
          for (const [what, r] of [["end turn", l.endTurn], ["ink", l.ink]] as const) {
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

  // T7 r2's three lookers: a term's page was its bare id ("the-fall"), which the wiki does not know, and a foe's and a
  // hand card's stood on a box round the anchor, which no explanation reads; so no fight thing but a card had a way to
  // its page (LN2094).
  it("names a page the wiki holds on every thing with a meaning, on the anchor of its explanation (LN2064a, LN2094)", () => {
    let named = 0;
    for (const { name, s } of [...states, ...spendStates])
      for (const box of [boxOf(1440, 900, "desk"), boxOf(844, 390, "phone")]) {
        const { html } = drawn(s, box, true);
        for (const tag of [...html.matchAll(/<[a-z0-9]+\s[^>]*data-thing="[^"]*"[^>]*>/g)].map((x) => x[0])) {
          const page = /data-thing="([^"]+)"/.exec(tag)![1]!;
          named++;
          // An anchor of words, or the shell's card, which is the thing its explanation reads (Tip.tsx `cardFaceOf`).
          expect(tag, `${name} at ${box.form}: ${page} stands on no anchor of words`).toMatch(/ data-tip="| data-card="/);
          expect(WIKI_PAGES.has(page) || hiddenFoe(page), `${name} at ${box.form}: ${page}`).toBe(true);
        }
        // Outside the spend step (which draws no ink), each of the fight's own things has its page.
        if (!spendStates.some((x) => x.s === s)) for (const id of ["t:the-fall", box.form === "phone" ? "t:source" : "t:mana", "t:ink", "t:hand-limit", "t:spent-pile", "t:round"]) expect(html, `${name} at ${box.form}`).toContain(`data-thing="${id}"`);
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

  // F15 `pick` (2026-12-21): the turn's pick is one panel (the shell's shared look is not drawn over it: LN2100's two
  // panels are not copied), each card over a TAKE press that takes it, inside the stage at every size of both forms.
  it("draws the turn's pick as one panel, each card over a press that takes it, with no shared look over it", () => {
    expect(scry, "a follower of the pool joins with a scry").not.toBeNull();
    const pick = taking(scry!);
    const obs = engine.observe(pick);
    const keys = engine.legal(obs).filter((l) => (l.key as string).startsWith("scryPlace:"));
    const shown = obs.screen.view === "encounter" && obs.screen.pending?.choice === "scryPlace" ? [...obs.screen.pending.window, ...obs.screen.pending.revealed] : [];
    expect(shown).toHaveLength(3);
    expect(keys.map((l) => l.key as string).sort()).toEqual(shown.map((c) => `scryPlace:${String(c.uid)}`).sort());
    expect(client.sort?.observation?.(obs)).toBeNull();
    expect(client.sort?.observation?.(engine.observe(scry!))).not.toBeNull();
    const m = storeOf(pick).getSnapshot().model;
    // A phone held upright (390 by 844) is asked to turn; turned, it is the grid's 844 by 390.
    expect(boxFor({ w: 390, h: 844 }, "phone")).toMatchObject({ ok: false, reason: "turn" });
    for (const box of FORMS.flatMap(({ form, sizes }) => sizes.map(([w, h]) => boxOf(w, h, form)))) {
      const at = `${box.form} ${box.size.w}x${box.size.h}`;
      const { html } = drawn(pick, box, true);
      expect((html.match(/data-region="choice"/g) ?? []).length, at).toBe(1);
      expect(html, at).toMatch(/data-words="prompt"[^>]*>Take one card. The other two go to the bottom of your pile.</);
      for (const l of keys) expect((html.match(new RegExp(`data-action-key="${l.key as string}"`, "g")) ?? []).length, `${at}: ${l.key}`).toBe(1);
      const laid = layoutFor(m, box);
      if (laid === null) throw new Error("no layout");
      const r = scryRect(laid.l.stage, box.form === "phone");
      expect(r.y + r.h, at).toBeLessThanOrEqual(laid.l.bandTop);
      const card = takeCard(r, shown.length, box.form === "phone");
      // Under 130 px a card had no room for its words (a phone's, seen in the browser with its press under it).
      expect(card.h, `${at}: a card that holds its words`).toBeGreaterThanOrEqual(130);
      const each = card.w + (box.form === "phone" ? TAKE.gap + TAKE.beside : 0);
      expect(shown.length * each + (shown.length - 1) * TAKE.gap + 2 * TAKE.pad, `${at}: the cards and their presses fit across`).toBeLessThanOrEqual(r.w);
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
    // Its words on the band of END TURN's shell (L61).
    expect(html).toMatch(/data-control="end-turn"[^>]*>(?:(?!<\/button>)[\s\S])*data-words="end-turn"[^>]*>DONE</);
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
    const cards = tagsAt(html, '[data-fan="hand"]');
    for (const h of none) {
      const tag = cards.find((t) => t.includes(`aria-label="${esc(h.name)}"`));
      expect(tag, h.name).toBeDefined();
      expect(tag, h.name).not.toMatch(/\sdisabled=/);
      expect(tag, h.name).toContain('aria-disabled="true"');
      // No aim: its press picks nothing up (T7 r2's fixer, the shell's explain.spec).
      expect(tag, h.name).not.toContain('data-control="aim"');
    }
  });

  it("gives no control a right click or a hold (LN2064a: those show a card's upgrades, the shell's own)", () => {
    // Every file of the client and of the skin, where cards are offered (stops.tsx, shop.tsx) and the stage is drawn: the
    // verifier's break ctx-on-offered put a right click on an offered card, in a file this test did not read.
    const dirs = [join(import.meta.dirname, ".."), join(import.meta.dirname, "..", "..", "skin")];
    const files = dirs.flatMap((d) => readdirSync(d).filter((f) => /\.tsx?$/.test(f)).map((f) => join(d, f)));
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) {
      const src = readFileSync(file, "utf8");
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

describe("the fight's plates, its intents and its presses (the slice's fixer, 2026-12-20)", () => {
  type R = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  const overlap = (a: R, b: R): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  /** A fall with `n` followers on a floor of six, two rows of three. */
  const floorOf = (n: number) => ({ followers: Array.from({ length: n }, (_, i) => ({ id: 100 + i, row: Math.floor(i / 3), place: i % 3 })), floor: 6 }) as unknown as FallView;
  /** The hunter and six kin, the crowd the verifier met (L74). */
  const crowd = [1, 2, 3, 4, 5, 6, 7];

  it("stands every plate apart on one line, at every size of both forms, however crowded the fight (L74)", () => {
    // Regression: with the hunter and six kin, a kin's plate stood over the hunter's health, and the near row's over the far's.
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes)
        for (const n of [0, 3, 6]) {
          const box = boxOf(w, h, form);
          const l = layoutOf(box, floorOf(n), crowd);
          const plates: (readonly [string, R])[] = [["Maren", l.plates.hero], ["the hunter", l.plates.hunter], ...l.plates.kin.map((r, i) => [`kin ${i + 1}`, r] as const), ...Object.entries(l.plates.floor).map(([id, r]) => [`follower ${id}`, r] as const)];
          const at = `${form} ${w}x${h}, ${n} followers`;
          expect(plates, at).toHaveLength(2 + 6 + n);
          for (const [what, r] of plates) {
            expect(r.x, `${at}: ${what}`).toBeGreaterThanOrEqual(l.stage.x);
            expect(r.x + r.w, `${at}: ${what}`).toBeLessThanOrEqual(l.stage.x + l.stage.w);
            expect(r.y + r.h, `${at}: ${what}`).toBeLessThanOrEqual(l.bandTop);
          }
          for (let i = 0; i < plates.length; i++) for (let j = i + 1; j < plates.length; j++) expect(overlap(plates[i]![1], plates[j]![1]), `${at}: ${plates[i]![0]} and ${plates[j]![0]}`).toBe(false);
          // Where the plates' least fits beside the fall (up to three followers and the crowd on every phone), a plate a
          // finger presses is a tap wide.
          if (form === "phone" && n <= 3) for (const [what, r] of plates) expect(r.w, `${at}: ${what}`).toBeGreaterThanOrEqual(PHONE.tap);
        }
  });

  it("stands the tallest figure past half the figure band as the stage fits it, in every scripted fight at every size of both forms (screen.figure-size)", () => {
    // Regression: the stage draws a figure no taller than the room the stage's edge and its neighbours on its ground leave
    // it (the skin's fitRow, which the layout runs: table.tsx `layoutFor`), and cinema draws it a little under that
    // again (the gate read 133 px drawn of 154 fitted,
    // 0.864, the least of its pages). Laid with Maren's slot shrunk to make room for her followers, she fitted 152 px at
    // 1024x768 and drew 140, 18.2% of the screen, in seven fights and composed screens (the slice's fixer, 2026-12-20).
    const DRAWN = 0.86;
    let read = 0;
    for (const f of frames.scripted()) {
      const s = f.save as State;
      if (f.save === null || engine.observe(s).screen.view !== "encounter") continue;
      const m = storeOf(s).getSnapshot().model;
      for (const { form, sizes } of FORMS)
        for (const [w, h] of sizes) {
          const box = boxOf(w, h, form);
          const scene = sceneOf(m, box);
          if (scene === null) throw new Error(`${f.id} ${form} ${w}x${h}: no scene`);
          const top = scene.figures.reduce((a, x) => (x.height > a.height ? x : a));
          expect((top.height * DRAWN) / box.size.h, `${f.id} ${form} ${w}x${h}: the tallest figure, ${top.id}`).toBeGreaterThanOrEqual(FIGURE_LEAST);
          read++;
        }
    }
    expect(read).toBeGreaterThan(0);
  });

  it("moves no one already standing when a follower joins a fight with room for it, and never sends Maren outward for one (rest.spec)", () => {
    // Regression: Maren's kept place was more than her place at its most, so a follower joining at 1024x768 sent her
    // 11 px outward and the fall and the kin over, and at the page's next rest their plates and intents stood at
    // opacity 0 (rest.spec, three of three; the slice's fixer, 2026-12-20). Past the plates' least (more figures than
    // the stage holds at their least, where every place shrinks alike) the fall moves to the side with room, and so may
    // she.
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes)
        for (const kin of [0, 1, 2, 3, 4, 5, 6]) {
          const box = boxOf(w, h, form);
          const foes = Array.from({ length: kin + 1 }, (_, i) => i + 1);
          for (let n = 0; n < 6; n++) {
            const was = layoutOf(box, floorOf(n), foes);
            const now = layoutOf(box, floorOf(n + 1), foes);
            const fits = (l: typeof now) => [l.plates.hero, l.plates.hunter, ...l.plates.kin, ...Object.values(l.plates.floor)].every((r) => r.w >= sizesOf(box).plate.least);
            if (!fits(was) || !fits(now)) continue;
            const at = `${form} ${w}x${h}, ${kin} kin, follower ${n + 1}`;
            expect(now.hero.feet.x, `${at}: Maren`).toBeLessThanOrEqual(was.hero.feet.x);
            if (n > 0 || kin > 3) continue;
            expect(now.hero.feet.x, `${at}: Maren`).toBe(was.hero.feet.x);
            expect(now.hunter.feet.x, `${at}: the hunter`).toBe(was.hunter.feet.x);
            now.kin.forEach((k, i) => expect(k.feet.x, `${at}: kin ${i + 1}`).toBe(was.kin[i]!.feet.x));
          }
        }
  });

  it("stands every foe where it ends while the others arrive: its place is laid for every foe of the page, shown yet or not (start.spec, nothing pops in)", () => {
    // Regression: the places were laid for the foes the replay showed, so at a fight's start the hunter moved 9 px as
    // its kin came in, and its plate stood ahead of it.
    const m = storeOf(firstFight()).getSnapshot().model;
    const full = layoutFor(m, boxOf(1440, 900, "desk"))!;
    expect(full.placed.length, "a fight with kin").toBeGreaterThan(1);
    const hunter = full.placed[0]!;
    const v = m.view!.encounter!;
    const onlyHunter = { ...m, view: { ...m.view!, encounter: { ...v, enemies: v.enemies.filter((e) => e.uid === hunter.uid) } } } as Model;
    for (const [w, h, form] of [[1440, 900, "desk"], [1024, 768, "desk"], [844, 390, "phone"]] as const) {
      const box = boxOf(w, h, form);
      const all = layoutFor(m, box)!;
      const first = layoutFor(onlyHunter, box)!;
      expect(first.foes.map((e) => e.uid), "the replay shows the hunter alone").toEqual([hunter.uid]);
      for (const e of all.placed) expect(foePlace(first.l, first.placed, e.uid as number), `${e.name} at ${w}x${h}`).toEqual(foePlace(all.l, all.placed, e.uid as number));
    }
  });

  it("rests the glowing count under a follower's open ring on a phone, inert, and gives it back to a finger once the ring shuts", () => {
    // Regression (screen.phone-press-size, fight-ring at 750 by 340): the ring's Wait stood over 8 px of the count, so
    // a finger had 36 of its 44.
    const glowing = (s: State): State => {
      const inner = structuredClone(s.inner) as unknown as { screen: { enc: { mech: { fall: { glowing: boolean } } } } };
      inner.screen.enc.mech.fall.glowing = true;
      return { ...s, inner: inner as unknown as State["inner"] };
    };
    const { joined, ring } = withFollower(firstFight());
    expect(ring, "a ring opens").not.toBeNull();
    const countAt = (s: State, w: number, h: number, form: "desk" | "phone"): string => {
      const { html } = drawn(glowing(s), boxOf(w, h, form));
      const m = /<span([^>]*)><span[^>]*aria-label="The floor glows"/.exec(html);
      expect(m, `the count at ${form} ${w}x${h}`).not.toBeNull();
      return m![1]!;
    };
    for (const [w, h] of PHONE_GRID) {
      expect(countAt(ring!, w, h, "phone"), `ring open, ${w}x${h}`).toContain('inert=""');
      expect(countAt(joined, w, h, "phone"), `ring shut, ${w}x${h}`).not.toContain("inert");
    }
    expect(countAt(ring!, 1440, 900, "desk"), "a desk keeps it beside the ring").not.toContain("inert");
  });

  it("keeps each foe's intent row, with its guard chip, off every other's in the crowd", () => {
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const l = layoutOf(box, floorOf(3), crowd);
        const chipW = form === "phone" ? 56 : 54;
        const rowH = form === "phone" ? PHONE.tap : 34;
        const heads = crowd.map((uid, i) => {
          const p = i === 0 ? l.hunter : l.kin[i - 1]!;
          return { uid, head: { x: p.feet.x, y: p.feet.y - p.height - 6 }, chips: 2, guard: i < 3 ? (form === "phone" ? PHONE.tap : 40) : 0 };
        });
        const rows = intentRows(l.stage, heads, chipW, rowH);
        const rects = heads.map((x) => {
          const r = rows.get(x.uid)!;
          const gw = x.guard > 0 ? x.guard + 4 : 0;
          return { x: r.cx - (x.chips * chipW) / 2 - gw, y: r.bottom - rowH, w: x.chips * chipW + gw, h: rowH };
        });
        for (let i = 0; i < rects.length; i++)
          for (let j = i + 1; j < rects.length; j++) {
            // Pushed up past the stage's top, a row stands where it can: the test holds those that stay inside.
            if (rects[i]!.y <= l.stage.y + 2 || rects[j]!.y <= l.stage.y + 2) continue;
            expect(overlap(rects[i]!, rects[j]!), `${form} ${w}x${h}: the rows of ${heads[i]!.uid} and ${heads[j]!.uid}`).toBe(false);
          }
      }
  });

  it("picks up every card a play takes by a press, and then has a press that plays it: on each of its foes, or on the stage (LN2061c, LN503)", () => {
    // Regression (the verifier's break aim-pick-dead and LN503): the aim test sent the pick-up itself, and a press on a
    // card with no foe did nothing at all.
    const start = firstFight();
    const obs = engine.observe(start);
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    let free = 0;
    let aimed = 0;
    for (const c of hand) {
      const uid = c.uid as number;
      const plays = playsOf(engine.legal(obs), uid);
      const msg = pressCard(plays, null, uid);
      if (plays.length === 0) {
        expect(msg, c.name).toBeNull();
        continue;
      }
      expect(msg, c.name).toEqual({ t: "aim", card: uid });
      expect(pressCard(plays, uid, uid), `${c.name}: a second press puts it back`).toEqual({ t: "drop" });
      const store = storeOf(start);
      store.send({ kind: "local", msg: msg! });
      const m = store.getSnapshot().model;
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box: boxOf(1440, 900, "desk") })));
      const one = freePlay(plays);
      if (plays.every((p) => p.target !== null)) {
        aimed++;
        for (const p of plays) expect(tagsAt(html, `[data-action-key="${p.key}"]`).some((t) => t.includes('data-control="aim-at"')), `${c.name} on ${p.target}`).toBe(true);
      } else {
        free++;
        expect(tagsAt(html, `[data-action-key="${one}"]`).some((t) => t.includes('data-control="aim-stage"')), `${c.name}: the stage plays it`).toBe(true);
      }
    }
    expect(free, "a card with no foe in the first hand").toBeGreaterThan(0);
    expect(aimed + free).toBeGreaterThan(0);
  });

  it("plays a card let go on each of its foes or on the stage, and a follower let go on the fall eats or on a chip guards (the verifier's drag-drop-ignored, eat-drag-waits)", () => {
    // Regression: a card let go on its foe was read as let go on the stage, and a follower let go on the fall waited;
    // the tests held the gesture table and `playAt`, and not what a drop sends.
    const start = firstFight();
    // The first hand, and a card that goes at a foe (the first of the pool whose every play has one) in its first place.
    const aimedAt = Object.keys(game.content.cards).map((id) => holding(start, id)).find((h) => aims(playsOf(engine.legal(engine.observe(h.s)), h.uid)));
    expect(aimedAt, "a card of the pool goes at a foe").toBeDefined();
    let foes = 0;
    let free = 0;
    for (const s of [start, aimedAt!.s]) {
      const obs = engine.observe(s);
      const { html } = drawn(s, boxOf(1440, 900, "desk"));
      for (const c of obs.screen.view === "encounter" ? obs.screen.hand : []) {
        const uid = c.uid as number;
        const plays = playsOf(engine.legal(obs), uid);
        expect(dropCard(plays, uid, null), `${c.name} let go off every place`).toBeNull();
        for (const p of plays) {
          const on = p.target === null ? DROP.stage : DROP.foe(p.target);
          expect(tagsAt(html, `[data-drop="${on}"]`).length, `${c.name}: ${on} is a place to let it go`).toBeGreaterThan(0);
          expect(dropCard(plays, uid, on), `${c.name} let go on ${on}`).toEqual({ kind: "act", key: p.key });
          if (p.target === null) free++;
          else foes++;
        }
        if (plays.length > 1 && aims(plays)) expect(dropCard(plays, uid, DROP.stage), `${c.name} on the open stage`).toEqual({ kind: "local", msg: { t: "aim", card: uid } });
      }
    }
    expect(foes, "a play on a foe").toBeGreaterThan(0);
    expect(free, "a play with no foe").toBeGreaterThan(0);

    const s = fed(withFollower(start).joined);
    const legal = engine.legal(engine.observe(s)).map((l) => l.key as string);
    const orders = legal.flatMap((k) => { const r = readKey(k); return r?.t === "order" ? [{ key: k, follower: (r as { follower: number }).follower, order: r.order }] : []; });
    const eats = orders.filter((o) => o.order.kind === "e");
    expect(eats.length, "an Eat is legal").toBeGreaterThan(0);
    for (const e of eats) expect(KEY.order(e.follower, dropOrder(DROP.fall)!), "let go on the fall").toBe(e.key);
    for (const g of orders.filter((o) => o.order.kind === "g" && o.order.guards !== undefined)) expect(KEY.order(g.follower, dropOrder(DROP.guard(g.order.guards!))!), `let go on ${DROP.guard(g.order.guards!)}`).toBe(g.key);
    expect(dropOrder(DROP.guard("h"))).toEqual({ kind: "g", guards: "h" });
    expect(dropOrder(DROP.guard(2))).toEqual({ kind: "g", guards: 2 });
    expect(dropOrder(DROP.stage)).toBeNull();
    expect(dropOrder(null)).toBeNull();
  });

  it("rests every hand card on a phone as its spine, its rules left to the peek, at every phone size (LN4011, screen.phone-fits)", () => {
    // Regression: the phone's hand faces were whole faces at 80 by 92, and could not hold their names or their words.
    const start = firstFight();
    for (const [w, h] of PHONE_GRID) {
      const { html, obs } = drawn(start, boxOf(w, h, "phone"));
      const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
      expect(hand.length).toBeGreaterThan(0);
      for (const c of hand) {
        const at = html.indexOf(`data-card-uid="${c.uid as number}"`);
        expect(at, `${c.name} at ${w}x${h}`).toBeGreaterThan(-1);
        const next = html.indexOf("data-card-uid=", at + 1);
        const card = html.slice(at, next < 0 ? html.length : next);
        expect(card, `${c.name} at ${w}x${h}: a spine`).toContain("data-card-spine");
        const rules = /class="card-text"[^>]*style="([^"]*)"/.exec(card)?.[1] ?? "";
        expect(rules, `${c.name} at ${w}x${h}: its rules at rest`).toContain("visibility:hidden");
      }
    }
  });

  it("marks every foe with what it is, and each pile with its own mark (LN2064a, LN617, LN2088)", () => {
    const start = firstFight();
    const { html, m } = drawn(start, boxOf(1440, 900, "desk"));
    const enc = m.obs !== null && m.obs.screen.view === "encounter" ? m.obs.screen : null;
    expect(enc).not.toBeNull();
    for (const e of foesInOrder(enc!.enemies)) expect(html, e.name).toContain(`data-thing="${THING.foe(e.enemy as string)}"`);
    const markIn = (zone: string): string | null => {
      const at = html.indexOf(`data-zone="${zone}"`);
      if (at < 0) return null;
      return /data-pile-mark="([a-z]+)"/.exec(html.slice(at, at + 1200))?.[1] ?? null;
    };
    expect(markIn(ZONE.draw)).toBe("unseen");
    expect(markIn(ZONE.discard)).toBe("spent");
  });

  it("says a follower's mark and each pile's count once, as a person says them, in both forms (the cold read)", () => {
    // Regression: a follower's mark's tip began with its name, which its chip says first ("New. New: it joined this
    // turn"), and a pile said its title and then its number ("Still to draw 7").
    const { joined } = withFollower(firstFight());
    for (const { form, sizes } of FORMS) {
      const [w, h] = sizes[0]!;
      const { html } = drawn(joined, boxOf(w, h, form));
      expect(html, form).not.toMatch(/New\. New|Rested\. Rested|New: New/);
      expect(html, form).toMatch(/It joined this turn, so it may only guard or wait/);
      expect(html, form).toMatch(/aria-label="\d+ cards? still to draw"/);
      expect(html, form).toMatch(/aria-label="\d+ cards? in the spent pile"/);
    }
  });

  it("says the cards laid this fight are on the floor, never out of the fight (LN2003)", () => {
    // Regression (looker-rules, looker-first-timer): the pile of the followers standing and the sources laid was named
    // "Out of the fight", which a Magic player reads as exile.
    const { joined } = withFollower(firstFight());
    for (const { form, sizes } of FORMS) {
      const { html } = drawn(joined, boxOf(sizes[0]![0], sizes[0]![1], form));
      expect(html, form).toMatch(/aria-label="\d+ cards? on the floor"/);
      expect(html.toLowerCase(), form).not.toContain("out of the fight");
    }
  });

  it("draws END TURN as the whorled shell with its words on a band, and the mana as a cup with its number (L61)", () => {
    const start = firstFight();
    const { html, m } = drawn(start, boxOf(1440, 900, "desk"));
    const end = tagsAt(html, `[data-control="${CONTROL.endTurn}"]`)[0];
    expect(end).toBeDefined();
    const after = html.slice(html.indexOf(end!));
    expect(after.slice(0, after.indexOf("</button>"))).toMatch(/<svg[^>]*viewBox="-58 -58 116 116"[\s\S]*data-words="end-turn"[^>]*>END TURN</);
    const fall = mechOf(m.obs!)!.fall;
    const cup = html.slice(html.indexOf('data-region="mana"'));
    expect(cup).toContain(`data-value-of="${VALUE.manaNow}">${fall.manaNow}<`);
  });
});

describe("the slice's p1 fixes: what the lookers met (2026-12-20)", () => {
  type R = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  const overlap = (a: R, b: R): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  /** A tag's inline style as numbers in px, by property (renderToStaticMarkup writes `left:12px;top:40px`). */
  type Px = { readonly left?: number; readonly top?: number; readonly bottom?: number; readonly width?: number; readonly height?: number; readonly "min-width"?: number; readonly "min-height"?: number };
  const px = (tag: string): Px => {
    const style = /style="([^"]*)"/.exec(tag)?.[1] ?? "";
    return Object.fromEntries(style.split(";").flatMap((d) => {
      const [k, v] = d.split(":");
      const n = v === undefined ? NaN : Number.parseFloat(v);
      return k === undefined || Number.isNaN(n) ? [] : [[k.trim(), n]];
    }));
  };
  const floorOf = (n: number) => ({ followers: Array.from({ length: n }, (_, i) => ({ id: 100 + i, row: Math.floor(i / 3), place: i % 3 })), floor: 6 }) as unknown as FallView;
  const crowd = [1, 2, 3, 4, 5, 6, 7];

  it("draws the undo clear of the piles' column, of every plate and off the stage, at every size of both forms (L140)", () => {
    // Regression (looker-screen, looker-first-timer): on a desk the undo stood at the band's foot under the piles'
    // column, and once a card was out of the fight a press on its middle hit the hand limit's box. It stood at the
    // stage's top left after that, where the owner never found it (2026-12-21): by the hand and END TURN now
    // (test/undo.test.tsx holds it there).
    const start = firstFight();
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const { html, m } = drawn(start, box);
        const l = layoutFor(m, box)!.l;
        const u = px(tagsAt(html, '[data-control="undo"]')[0]!);
        const undo: R = { x: u.left!, y: u.top!, w: u.width!, h: u.height! };
        const at = `${form} ${w}x${h}`;
        expect(overlap(undo, l.stage), at).toBe(false);
        const pilesTag = tagsAt(html, '[data-region="piles"]')[0];
        if (form === "desk") {
          const p = px(pilesTag!);
          expect(overlap(undo, { x: p.left!, y: p.top!, w: p.width!, h: p.height! }), at).toBe(false);
        }
        for (const r of [l.plates.hero, l.plates.hunter, ...l.plates.kin]) expect(overlap(undo, r), `${at}: a plate`).toBe(false);
      }
  });

  it("stands the spend step's prompt over the stage's top, clear of every plate, at every size of both forms (L100)", () => {
    // Regression (looker-screen): the prompt stood just over the hand's band, under Maren's plate ("SP", "RDS").
    const spending = stepped(overLimit(firstFight()), KEY.spendOpen);
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const { html, m } = drawn(spending, box);
        const l = layoutFor(m, box)!.l;
        const top = px(tagsAt(html, '[data-region="spend"]')[0]!).top!;
        const at = `${form} ${w}x${h}`;
        expect(top, at).toBeGreaterThanOrEqual(l.stage.y);
        for (const r of [l.plates.hero, l.plates.hunter, ...l.plates.kin]) expect(top + PHONE.tap + 8, at).toBeLessThanOrEqual(r.y);
      }
  });

  it("marks and says before END TURN the ink's bill, each follower that dies and the hunt's meal (synthesis 3.2 step 5)", () => {
    // Regression (looker-rules, looker-first-timer): the strip said what the hunter loses and what reaches Maren, and
    // nothing else; guards died and the kin grew with no word.
    const { joined } = withFollower(firstFight());
    const o = engine.observe(joined);
    const t = o.turn!;
    const f = mechOf(o)!.fall.followers[0]!;
    const ink = { ...mechOf(o)!.ink, next: { draw: true, health: 2 } };
    const quiet = { ...t, ink: { ...t.ink, on: false }, outcome: { ...t.outcome!, dies: { followers: [], foes: [] }, huntEats: 0 } };
    expect(outcomeMarks(quiet, ink)).toEqual([]);
    const loud = { ...t, ink: { ...t.ink, on: true }, outcome: { ...t.outcome!, dies: { followers: [f.id], foes: [] }, huntEats: 2 } };
    expect(outcomeMarks(loud, ink).map((x) => [x.part, x.glyph, x.n])).toEqual([["bill", "ink", 2], ["dies", "dies", 1], ["eats", "eat", 2]]);
    const line = outcomeLine(loud, ink, (id) => (id === f.id ? f.name : "?"));
    expect(line).toContain(`${f.name} dies.`);
    expect(line).toContain("2 health, and you draw one card fewer");
    expect(line).toContain("eats 2 from the fall");
  });

  it("credits the ink's cloud, not the guards, with what it stops on an inked turn (looker-first-timer 5)", () => {
    // Regression: an inked turn with no guard said "your guards stop the rest".
    const { joined } = withFollower(firstFight());
    const o = engine.observe(joined);
    const t = o.turn!;
    const halved = { ...t.outcome!, maren: { total: 6, afterBlock: 3, unknown: false } };
    const f = mechOf(o)!.fall.followers[0]!;
    const inkedAlone = { ...t, draft: { ...t.draft, orders: [] }, ink: { ...t.ink, on: true }, outcome: halved };
    expect(outcomeLine(inkedAlone, null, () => "?")).toContain("3 of the hunt's 6 reaches you; the ink's cloud halves it.");
    const inkedGuarded = { ...inkedAlone, draft: { ...t.draft, orders: [{ follower: f.id, kind: "g" as const, guards: "h" as const }] } };
    expect(outcomeLine(inkedGuarded, null, () => "?")).toContain("your guards and the ink's cloud stop the rest");
    const guarded = { ...inkedGuarded, ink: { ...t.ink, on: false } };
    expect(outcomeLine(guarded, null, () => "?")).toContain("your guards stop the rest");
  });

  it("says each mark over a foe in its term's own words, and a kin's Wait with a follower's wait mark, never the guard shield (LN2087, LN2088)", () => {
    // Regression (looker-rules): Through said "It passes every guard" and Beckon "your biggest follower", against the
    // terms.
    const kin = Object.keys(game.content.enemies).find((id) => !isHunter({ enemy: id } as unknown as EnemyView))!;
    const foe = {
      uid: 9, enemy: kin, intentHidden: false,
      intent: { name: "Squid", text: "", hesitate: false, parts: [{ part: "hit", perHit: 3, hits: 2, flags: ["through", "beckon", "gape", "atGlow"] }, { part: "mech", ev: "wait", n: 0, text: "stays back" }] },
    } as unknown as EnemyView;
    const chips = foeIntent(foe)!.chips;
    const short = (id: string) => terms.terms.find((x) => x.id === id)!.short;
    for (const [glyph, term] of [["through", "through"], ["beckon", "beckon"], ["gape", "gape"], ["at-glow", "at-glow"], ["twice", "twice"]] as const) expect(chips.find((c) => c.glyph === glyph)?.tip, glyph).toBe(short(term));
    expect(chips.find((c) => c.tip === short("wait-intent"))?.glyph).toBe("wait");
    expect(chips.some((c) => c.glyph === "guard")).toBe(false);
  });

  it("gives every kin's plate on a desk the room its health row needs, however crowded the fight, at every desk size", () => {
    // Regression (looker-screen, compose-fight-blue at 1024x768): seven foes' plates shrank under the shell's health
    // row, so each bar ran over the next plate's numbers and the last past the window.
    // Up to three followers: past that, beside six kin, every plate of both sides shrinks alike (`placesAlong`'s last
    // rule), and the plates test above holds them apart.
    for (const [w, h] of SIZE_GRID)
      for (const n of [0, 1, 2, 3]) {
        const box = boxOf(w, h, "desk");
        const l = layoutOf(box, floorOf(n), crowd);
        for (const [i, r] of l.plates.kin.entries()) expect(r.w, `${w}x${h}, ${n} followers, kin ${i + 1}`).toBeGreaterThanOrEqual(KIN_PLATE_NEED);
      }
  });

  it("holds a desk scry's prompt, its card and its answers inside its panel at every desk size", () => {
    // Regression (looker-screen, fight-scry at 1280x720 and 1440x900): a 170 px card in a 260 px panel left the prompt on
    // the panel's top edge and the answers across its foot.
    const scry = (() => {
      const start = firstFight();
      for (const id of Object.keys(game.content.cards)) {
        const inner = structuredClone(start.inner) as unknown as { run: { deck: Record<string, { card: string; tier: number }> }; screen: { enc: { piles: { hand: { uid: number }[] }; mech: { fall: { mana: Record<string, number> } } } } };
        const uid = inner.screen.enc.piles.hand[0]!.uid;
        inner.run.deck[String(uid)]!.card = id;
        inner.run.deck[String(uid)]!.tier = 0;
        inner.screen.enc.mech.fall.mana = { glow: 9, drift: 9, heat: 9, any: 9 };
        const s = { ...start, inner: inner as unknown as State["inner"] };
        const r = engine.step(s, `play:${uid}` as ActionKey);
        if (!r.ok) continue;
        const o = engine.observe(r.state);
        if (o.screen.view === "encounter" && o.screen.pending?.choice === "scryPlace") return r.state;
      }
      return null;
    })();
    expect(scry).not.toBeNull();
    for (const [w, h] of SIZE_GRID) {
      const box = boxOf(w, h, "desk");
      const { html } = drawn(scry!, box);
      const panel = px(tagsAt(html, '[data-region="choice"]')[0]!);
      const card = [...html.matchAll(/<[a-z]+\s[^>]*data-card-zone="scry"[^>]*>/g)].map((x) => px(x[0]))[0] ?? px(/<div[^>]*data-zone="scry"[^>]*>/.exec(html)?.[0] ?? "");
      const cardH = card.height ?? panel.height!;
      const chrome = Math.ceil(SCRY.prompt * 1.2 * SCRY.promptLines) + SCRY.answers + 2 * SCRY.gap + 2 * SCRY.pad;
      expect(cardH + chrome, `${w}x${h}`).toBeLessThanOrEqual(panel.height!);
      // Each answer says, in its own words, where the card goes: to the bottom of the pile, never "discard".
      expect(html, `${w}x${h}`).toMatch(/data-tip-line="Put [^"]+ at the bottom of your pile\."/);
      // The words the page gives a player (its tooltips and its text); the shell's spoken name for the action, in its
      // aria-label, is the protocol's (ask T7-spoken-names).
      const said = [...html.matchAll(/data-tip(?:-line)?="([^"]*)"/g)].map((x) => x[1]!).concat(html.replace(/<[^>]*>/g, " "));
      expect(said.filter((x) => /discard/i.test(x)), `${w}x${h}: a word of the scry's`).toEqual([]);
    }
  });

  it("keeps each foe's intent row off every other foe's figure in a crowd, where the stage has room, at every desk size", () => {
    // Regression (looker-screen, fight-statuses and compose-fight-blue): moved off each other, a row landed on another
    // foe's body (the bottom-middle squid's intent on the top-left squid).
    let held = 0;
    for (const [w, h] of SIZE_GRID)
      for (const n of [0, 2]) {
        const box = boxOf(w, h, "desk");
        const l = layoutOf(box, floorOf(n), crowd);
        const heads = crowd.map((uid, i) => {
          const p = i === 0 ? l.hunter : l.kin[i - 1]!;
          return { uid, head: { x: p.feet.x, y: p.feet.y - p.height - 6 }, chips: 2, guard: i < 3 ? 40 : 0, body: bodyOf(p) };
        });
        const rows = intentRows(l.stage, heads, 54, 34);
        for (const x of heads) {
          const r = rows.get(x.uid)!;
          const gw = x.guard > 0 ? x.guard + 4 : 0;
          const rect = { x: r.cx - (x.chips * 54) / 2 - gw, y: r.bottom - 34, w: x.chips * 54 + gw, h: 34 };
          if (rect.y <= l.stage.y + 2) continue;
          for (const o of heads) if (o.uid !== x.uid) expect(overlap(rect, o.body), `${w}x${h}, ${n} followers: ${x.uid}'s row on ${o.uid}'s figure`).toBe(false);
          held++;
        }
      }
    expect(held).toBeGreaterThan(0);
  });

  it("lets a press on the fall's box reach the stage under it while a card with no foe is held (LN503)", () => {
    // Regression (looker-screen, a phone at 750x340): a tap on the stage's middle opened the fall's words and laid nothing.
    const start = firstFight();
    const obs = engine.observe(start);
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    const free = hand.find((c) => { const p = playsOf(engine.legal(obs), c.uid as number); return p.length > 0 && freePlay(p) !== null && !aims(p); });
    expect(free, "a card with no foe in the opening hand").toBeDefined();
    for (const box of [boxOf(1440, 900, "desk"), boxOf(750, 340, "phone")]) {
      const store = storeOf(start);
      store.send({ kind: "local", msg: { t: "aim", card: free!.uid as number } });
      store.settleNow();
      const m = store.getSnapshot().model;
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: m, send: () => null, box })));
      expect(tagsAt(html, '[data-control="aim-stage"]').length, box.form).toBe(1);
      expect(tagsAt(html, `[data-zone="${ZONE.fall}"]`)[0], box.form).toMatch(/pointer-events:none/);
    }
  });

  it("draws an eater's order as a dotted line to the fall and a guard's as a solid line to its strike (synthesis 3.1)", () => {
    // Regression (looker-rules): a guard's line was dashed, and an eater or a tender drew no line at all.
    const s = fed(withFollower(firstFight()).joined);
    const legal = engine.legal(engine.observe(s)).map((l) => l.key as string);
    const orderOf = (kind: string) => legal.find((k) => { const r = readKey(k); return r?.t === "order" && (r.order as { kind: string; guards?: unknown }).kind === kind && (kind !== "g" || (r.order as { guards?: unknown }).guards !== undefined); });
    const eat = orderOf("e");
    const guard = orderOf("g");
    expect(eat, "an Eat is legal").toBeDefined();
    expect(guard, "a guard on a strike is legal").toBeDefined();
    for (const box of [boxOf(1440, 900, "desk"), boxOf(750, 340, "phone")]) {
      const eating = drawn(stepped(s, eat!), box).html;
      const fall = tagsAt(eating, '[data-line="fall"]');
      expect(fall.length, `${box.form}: the eater's line`).toBe(1);
      expect(fall[0], box.form).toMatch(/stroke-dasharray:1 7/);
      const guarding = drawn(stepped(s, guard!), box).html;
      const line = tagsAt(guarding, '[data-line="guard"]');
      expect(line.length, `${box.form}: the guard's line`).toBe(1);
      expect(line[0], box.form).not.toMatch(/stroke-dasharray/);
    }
  });
});

describe("the figures as the stage draws them (T7 r2's fixer, 2026-12-20)", () => {
  type R = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  const num = (tag: string, k: string): number => Number.parseFloat(new RegExp(`(?:^|[;"])${k}:(-?[0-9.]+)px`).exec(/style="([^"]*)"/.exec(tag)?.[1] ?? "")?.[1] ?? "NaN");
  const rectOf = (tag: string): R => ({ x: num(tag, "left"), y: num(tag, "top"), w: num(tag, "width"), h: num(tag, "height") });
  const within = (a: R, b: R): boolean => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
  const overlap = (a: R, b: R): boolean => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;

  /** Each foe's drawing as the stage draws the page's scene (its flat stage): its box in the page, its feet's ground. */
  const drawingsOf = (m: Model, box: DesignBox): { readonly id: string; readonly feetY: number; readonly body: R }[] => {
    const scene = sceneOf(m, box)!;
    const props = { scene, table: stage, art, tokens: skins.skins[0]!.tokens.stage, onApi: () => undefined, onPresent: () => undefined } as unknown as StageProps;
    const flat = renderToStaticMarkup(createElement(FlatStage, props));
    return scene.figures.flatMap((x) => {
      if (!x.id.startsWith("e")) return [];
      const tag = [...flat.matchAll(/<[a-z]+\s[^>]*data-figure="([^"]+)"[^>]*>/g)].find((t) => t[1] === x.id)?.[0];
      if (tag === undefined) throw new Error(`${x.id} not drawn`);
      const height = num(tag, "height");
      const width = widthAt(x.art, scene.backdrop, height);
      return [{ id: x.id, feetY: x.feet.y, body: { x: scene.rect.x + num(tag, "left") - width / 2, y: scene.rect.y + num(tag, "top"), w: width, h: height } }];
    });
  };
  /** The first fight's crowd of the scripted frames (four kin), with copies of its kin to `kin` in all. */
  const crowdOf = (kin: number): State => {
    const s = frames.scripted().find((x) => x.id === "fight-ink")!.save as State;
    const inner = structuredClone(s.inner) as unknown as { screen: { enc: { enemies: { uid: number; origin: string }[] } } };
    const all = inner.screen.enc.enemies;
    const first = all.find((e) => e.uid !== all[0]!.uid)!;
    let uid = Math.max(...all.map((e) => e.uid)) + 1;
    while (all.length < kin + 1) all.push({ ...structuredClone(first), uid, origin: `crowd${uid++}` });
    return { ...s, inner: inner as unknown as State["inner"] };
  };
  const dist = (p: { readonly x: number; readonly y: number }, r: R): number => Math.hypot(Math.max(r.x - p.x, 0, p.x - (r.x + r.w)), Math.max(r.y - p.y, 0, p.y - (r.y + r.h)));

  it("stands no plate on a foe's drawing, and each foe's intent nearest its own drawing, in a crowd of up to six kin at every desk size", () => {
    // Regression (T7 r2's looker-screen, the first fight from turn 8 at 1024x768 and 1280x720): the far kin's plates, on
    // a line under their feet, stood over the near squids, which showed only their tails; the intents stood over the
    // heads the layout wanted, a head 120 px over the drawn one, and lifted off each other, over another foe's head.
    let read = 0;
    for (const kin of [4, 5, 6]) {
      const s = crowdOf(kin);
      const m = storeOf(s).getSnapshot().model;
      for (const [w, h] of SIZE_GRID) {
        const box = boxOf(w, h, "desk");
        const at = `${kin} kin at ${w}x${h}`;
        const drawings = drawingsOf(m, box);
        expect(drawings, at).toHaveLength(kin + 1);
        const laid = layoutFor(m, box)!;
        const plates = [laid.l.plates.hunter, ...laid.l.plates.kin];
        for (const p of plates) for (const d of drawings) expect(overlap(p, d.body), `${at}: a plate on ${d.id}`).toBe(false);
        const html = drawn(s, box).html;
        for (const d of drawings) {
          const tag = [...html.matchAll(/<div[^>]*data-intent-of="([^"]+)"[^>]*>/g)].find((t) => t[1] === d.id)?.[0];
          if (tag === undefined) continue;
          const row = { x: num(tag, "left"), y: num(tag, "top") };
          const own = dist(row, d.body);
          for (const o of drawings) if (o.id !== d.id) expect(own, `${at}: ${d.id}'s intent at ${Math.round(row.x)},${Math.round(row.y)}, nearer ${o.id}`).toBeLessThanOrEqual(dist(row, o.body));
          read++;
        }
      }
    }
    expect(read).toBeGreaterThan(0);
  });

  it("draws every follower at one height and every kin at one height, a far one as tall as a near one, at every size of both forms", () => {
    // Regression (T7 r2's first-timer 8): a follower alone on the far ground had no neighbour to fit by and stood at its
    // whole height, a 2/2 Rockfish behind the floor 2.5 times a 4/4 one in front, over the other's plate.
    const s = frames.scripted().find((x) => x.id === "fight-followers")!.save as State;
    const inner = structuredClone(s.inner) as unknown as { screen: { enc: { mech: { fall: { followers: { id: number; joined: number }[] } } } } };
    const fol = inner.screen.enc.mech.fall.followers;
    let id = 50;
    while (fol.length < 5) fol.push({ ...structuredClone(fol[fol.length % 2]!), id: id, joined: id++ });
    const many: State = { ...s, inner: inner as unknown as State["inner"] };
    const m = storeOf(crowdOf(4)).getSnapshot().model;
    const mf = storeOf(many).getSnapshot().model;
    expect(new Set(mechOf(engine.observe(many))!.fall.followers.map((f) => f.row)), "followers on both rows").toEqual(new Set([0, 1]));
    for (const { form, sizes } of FORMS)
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const heights = (model: Model, prefix: string): number[] => sceneOf(model, box)!.figures.filter((f) => f.id.startsWith(prefix)).map((f) => f.height);
        expect(new Set(heights(mf, "f")).size, `${form} ${w}x${h}: the followers' heights ${heights(mf, "f").join(", ")}`).toBe(1);
        const hunter = layoutFor(m, box)!.foes.find(isHunter)!;
        const kinH = sceneOf(m, box)!.figures.filter((f) => f.id.startsWith("e") && f.id !== FIG.foe(hunter.uid as number)).map((f) => f.height);
        expect(new Set(kinH).size, `${form} ${w}x${h}: the kin's heights ${kinH.join(", ")}`).toBe(1);
      }
  });

  it("stands each foe's target on its drawing, a press on its drawing playing on it, and the hunter no shorter than a kin, in every scripted fight at every desk size", () => {
    // Regression (T7 r2's looker-screen, at 1024x768): the stage fitted each figure to its room on its own, and the page
    // laid its targets on the height the layout wanted. A target was a column round the middle of that height, a
    // squid's tail ran into the next column, and a press on a far squid's tail played Nip on the hunter in front of it.
    // Fitted to the room the stage's edge left it, the hunter stood 80 px beside a far kin of 113.
    let read = 0;
    for (const f of frames.scripted()) {
      const s = f.save as State;
      if (f.save === null || engine.observe(s).screen.view !== "encounter") continue;
      const store = storeOf(s);
      const m = store.getSnapshot().model;
      for (const [w, h] of SIZE_GRID) {
        const box = boxOf(w, h, "desk");
        const at = `${f.id} ${w}x${h}`;
        const drawings = drawingsOf(m, box);
        const laid = layoutFor(m, box)!;
        const hunter = laid.foes.find(isHunter);
        if (hunter !== undefined) {
          const lead = drawings.find((d) => d.id === FIG.foe(hunter.uid as number))!;
          for (const d of drawings) expect(d.body.h, `${at}: ${d.id} beside the hunter's ${lead.body.h}`).toBeLessThanOrEqual(lead.body.h);
        }
        const html = drawn(s, box).html;
        const targets = [...html.matchAll(/<div[^>]*data-drop="([^"]+)"[^>]*>/g)].filter((t) => t[1] === DROP.stage || /^e\d+$/.test(t[1]!)).map((t) => ({ name: t[1]!, rect: rectOf(t[0]) }));
        for (const d of drawings) {
          // Its drawing inside its target, as far as the stage holds it.
          const st = laid.l.stage;
          const inStage = { x: Math.max(d.body.x, st.x), y: Math.max(d.body.y, st.y), w: Math.min(d.body.x + d.body.w, st.x + st.w) - Math.max(d.body.x, st.x), h: Math.min(d.body.y + d.body.h, st.y + st.h) - Math.max(d.body.y, st.y) };
          expect(targets.some((t) => t.name === d.id && within(inStage, t.rect)), `${at}: ${d.id}'s drawing inside its target`).toBe(true);
          // A press on its drawing where no nearer foe's drawing stands over it plays on it.
          const nearer = drawings.filter((x) => x.feetY > d.feetY).map((x) => x.body);
          for (const kx of [0.1, 0.3, 0.5, 0.7, 0.9])
            for (const ky of [0.3, 0.6, 0.9]) {
              const p = { x: inStage.x + inStage.w * kx, y: inStage.y + inStage.h * ky };
              if (nearer.some((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h)) continue;
              expect(dropUnder(targets, p.x, p.y), `${at}: a press at ${Math.round(p.x)},${Math.round(p.y)} on ${d.id}`).toBe(d.id);
            }
        }
        read++;
      }
    }
    expect(read).toBeGreaterThan(0);
  });

  it("rests a card whole where nothing lies over it, and names every card of a resting hand at 1024x768 and 1280x720", () => {
    // Regression (T7 r2's looker-screen and first-timer 9): the row keeps five slots, so a hand of three at 1024x768
    // rested as three spines 113 px apart with no picture and no rule, though nothing hid them; and a hand of seven
    // showed only its costs, its names not fitting beside them.
    const start = firstFight();
    const store = storeOf(start);
    const m = store.getSnapshot().model;
    for (const [w, h] of [[1024, 768], [1280, 720]] as const) {
      const box = boxOf(w, h, "desk");
      const l = layoutFor(m, box)!.l;
      for (const n of [1, 2, 3]) expect(slotsOf(box, l, n).slice(0, n).every((x) => !x.spine), `${w}x${h}: ${n} cards rest whole`).toBe(true);
      const html = drawn(start, box).html;
      const hand = engine.observe(start).screen;
      if (hand.view !== "encounter") throw new Error("no fight");
      expect(hand.hand.length, "a hand that fans").toBeGreaterThan(5);
      for (const c of hand.hand) {
        const from = html.indexOf(`data-card-uid="${c.uid}" data-card-zone="hand"`) >= 0 ? html.indexOf(`data-card-uid="${c.uid}" data-card-zone="hand"`) : html.indexOf(`data-card-uid="${c.uid}"`);
        expect(from, `${w}x${h}: ${c.name} drawn`).toBeGreaterThanOrEqual(0);
        const next = html.indexOf("data-card-uid=", from + 20);
        const part = html.slice(from, next < 0 ? undefined : next);
        const hidden = /visibility:hidden"><span[^>]*data-card-name/.test(part);
        if (hidden) expect(part, `${w}x${h}: ${c.name} named at its spine's foot`).toMatch(new RegExp(`data-spine-name=""[^>]*>${esc(c.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}<`));
      }
    }
  });

  it("says the turn's words as a player reads them: each name once with its count, the hunt's strikes as a sum, and who blocks whole (first-timer 3 and 14)", () => {
    // Regression (T7 r2's first-timer): "Flashlight Fish and Fry and Fry die", "6 of the hunt's strikes reaches you", and
    // a blocked plate that said half the block rule in words of its own ("a kin blocks a striker it can kill").
    expect(namesSaid(["Flashlight Fish", "Fry", "Fry"])).toBe("Flashlight Fish and two Fry");
    expect(namesSaid(["Bosun", "Whisk", "Bosun"])).toBe("two Bosuns and Whisk");
    expect(namesSaid(["Whisk"])).toBe("Whisk");
    const { joined } = withFollower(firstFight());
    const t = engine.observe(joined).turn!;
    const reach = (total: number, afterBlock: number) => outcomeLine({ ...t, ink: { ...t.ink, on: false }, outcome: { ...t.outcome!, maren: { total, afterBlock, unknown: false } } }, null, () => "?");
    expect(reach(6, 6)).toContain("All of the hunt's 6 reaches you.");
    expect(reach(0, 0)).toContain("No strike of the hunt's reaches you.");
    expect(reach(6, 6)).not.toContain("strikes reaches");
    // A Beckon strike nobody guards pulls a follower in front of it: said by name (looker-rules 12).
    const f = mechOf(engine.observe(joined))!.fall.followers[0]!;
    const pulled = outcomeLine({ ...t, outcome: { ...t.outcome!, pulled: [f.id] } }, null, (id) => (id === f.id ? f.name : "?"));
    expect(pulled).toContain(`A Beckon strike pulls ${f.name} in front of it.`);
    expect(t.outcome!.pulled, "no pull where no Beckon strikes").toEqual([]);
    const rules = modulesOf(game).flatMap((m) => rulesOf(game, m));
    for (const id of ["fall.block", "fall.block-saves"]) expect(BLOCK_RULE, id).toContain(rules.find((r) => r.id === id)!.text);
  });

  it("gives each foe's drawing its words and its wiki page, and lets a press through it where the stage takes it (first-timer 11)", () => {
    // Regression (T7 r2's first-timer 11): a hover or a hold on a figure's body showed nothing; only its plate did.
    const start = firstFight();
    const m = storeOf(start).getSnapshot().model;
    // On a phone a foe's words are its plate's, a finger's size; its drawing, a squid 47 px high there, is not an anchor
    // (the gate's screen.phone-press-size, T7 r2's fixer).
    const phoneHtml = drawn(start, boxOf(844, 390, "phone")).html;
    expect(phoneHtml).not.toMatch(/data-figure-of="e\d+"/);
    for (const e of layoutFor(m, boxOf(844, 390, "phone"))!.foes) expect(phoneHtml, `phone: ${e.name}'s plate names its page`).toContain(`data-thing="${THING.foe(e.enemy as string)}"`);
    for (const box of [boxOf(1440, 900, "desk"), boxOf(1024, 768, "desk")]) {
      const laid = layoutFor(m, box)!;
      const html = drawn(start, box).html;
      for (const e of laid.foes) {
        const tag = [...html.matchAll(/<div[^>]*data-figure-of="([^"]+)"[^>]*>/g)].find((t) => t[1] === FIG.foe(e.uid as number))?.[0];
        expect(tag, `${box.form}: ${e.name}'s drawing`).toBeDefined();
        expect(tag, `${box.form}: ${e.name}'s page`).toContain(`data-thing="${THING.foe(e.enemy as string)}"`);
        expect(tag, `${box.form}: ${e.name}'s words`).toMatch(/data-tip="/);
        const r = rectOf(tag!);
        const b = bodyOf(foePlace(laid.l, laid.placed, e.uid as number));
        const st = laid.l.stage;
        const body = { x: Math.max(b.x, st.x), y: Math.max(b.y, st.y), w: Math.min(b.x + b.w, st.x + st.w) - Math.max(b.x, st.x), h: Math.min(b.y + b.h, st.y + st.h) - Math.max(b.y, st.y) };
        expect([r.x, r.y, r.w, r.h], `${box.form}: ${e.name}'s anchor on its drawing, inside the stage`).toEqual([body.x, body.y, body.w, body.h]);
        expect(tag).not.toContain("pointer-events:none");
      }
    }
    // A card with no foe, picked up: a press on a foe's drawing goes through to the stage, which plays it.
    const obs = engine.observe(start);
    const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
    const free = hand.find((c) => { const p = playsOf(engine.legal(obs), c.uid as number); return p.length > 0 && freePlay(p) !== null && !aims(p); })!;
    const store = storeOf(start);
    store.send({ kind: "local", msg: { t: "aim", card: free.uid as number } });
    store.settleNow();
    const held = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: store.getSnapshot().model, send: () => null, box: boxOf(1440, 900, "desk") })));
    for (const t of [...held.matchAll(/<div[^>]*data-figure-of="e\d+"[^>]*>/g)]) expect(t[0]).toContain("pointer-events:none");
  });
});
