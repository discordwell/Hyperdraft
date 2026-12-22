// The pages between fights and at the run's end (pages.tsx): the reward (a card, and the fittings a hard fight pays),
// the Cash Cow's shop, the engine shed, the water tower's rest, the ending won and lost, and the act seam drawn over a
// page. Each is drawn from a state a seeded run of the pack reaches, over a store that holds the page's legal actions:
// every legal action is a control with its key, and the run's money is on every page (LN294). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/pages-run.test.tsx --maxWorkers 2

import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, EndingPanel, EventBlock, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, GlyphSet, Legal, ViewProps } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SCENE_OVER } from "../../../../packages/shell/src/page.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { story } from "../../bible/story.ts";
import { spokenName } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import { art } from "../art.tsx";
import { RunPage } from "../chart.tsx";
import { Ending, PILE_STEP, REST_OVER, Rest, Reward, Shed, Shop, deckRows, layRows, over, panelKey, route, seamPictures, shedRows, straightLine } from "../pages.tsx";
import { FACE_LEAST } from "../faces.ts";
import { SLOT } from "../layout.tsx";
import { BERTH_FACE } from "../chart.tsx";
import { engine, seamOf } from "../engine.tsx";
import { slice } from "../slice.tsx";
import { backdropOf } from "../scene.tsx";
import type { Model, Shape } from "../shape.tsx";
import { glyphs } from "../glyphs.tsx";
import { terms } from "../../wiki/terms.ts";
import { BLOCK_WORDS, KINDS } from "../words.tsx";

// ---- fixtures ------------------------------------------------------------------------------------------------------

/** The game's own glyphs (glyphs.tsx), so a glyph's title is read as a player reads it. */
const GLYPH_SET: GlyphSet = glyphs;

function storeFor(m: Model): Store<GameShape> {
  const real = new Store({ randomSeed: () => 1, strict: true, game: tiny, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const snap = { ...real.getSnapshot(), legal: m.legal, model: m };
  const client = { ...tiny, words: { ...tiny.words, keywords: {}, terms, kinds: KINDS, block: BLOCK_WORDS }, glyphs: GLYPH_SET, art: { picture: () => null, figure: () => null, standIn: () => () => '<svg xmlns="http://www.w3.org/2000/svg"/>' } };
  return new Proxy(real as unknown as Store<GameShape>, {
    get(t, p) {
      if (p === "game") return client;
      if (p === "getSnapshot") return () => snap;
      // The engine's own name for each action, as the client's engine gives it (protocol spokenName).
      if (p === "nameOf") return (k: string) => (m.obs === null ? k : spokenName(m.obs.inner, k));
      const v = Reflect.get(t, p, t) as unknown;
      return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(t) : v;
    },
  });
}

const SHELL = new Store({ randomSeed: () => 1, strict: true, game: tiny, clock: new ManualClock(), storage: null, replayer: fakeReplayer }).getSnapshot().shell;

/** The page's model over a pack's state, as the client's engine wraps it. */
function modelOf(s: GameState, more: Partial<Model> = {}, seam: readonly EndingPanel[] = []): Model {
  const inner = observe(game, s);
  const legal: Legal<Shape>[] = inner.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  return { obs: { inner, lays: [], seam, fight: null, legal }, shown: null, view: null, legal, aim: null, rest: null, seamAt: 0, shell: SHELL, ...more };
}

function draw(m: Model, View: ComponentType<ViewProps<Shape>>, w = 1440, h = 900): string {
  const r = boxFor({ w, h });
  if (!r.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeFor(m) }, createElement(View, { box: r.box, model: m, send: () => undefined }))).replace(/<!-- -->/g, "");
}

/** What a player reads on a page: its text, and every tooltip's words and label. */
function readable(html: string): string {
  const attrs = [...html.matchAll(/(?:data-tip|data-tip-line|aria-label)="([^"]*)"/g)].map((m) => m[1]!);
  return [html.replace(/<[^>]*>/g, " "), ...attrs].join(" \n ");
}

/**
 * Every legal key drawn as a control with that key, the run's money drawn with its value, and nothing a player reads
 * in the workshop's words: the chassis's names for a fight, its stops and the shop (a lead, a case, an elite, the
 * Fence, Study, a relic, gold, a day off) are never this game's.
 */
function expectPage(m: Model, html: string): void {
  for (const l of m.legal) expect(html, l.key).toContain(`data-action-key="${l.key}"`);
  expect(html).toContain(`data-value-of="gold">${m.obs!.inner.run.gold}<`);
  expect(readable(html).match(/.{0,50}\b(leads?|cases?|elites?|fence|study|relics?|gold|day off)\b.{0,50}/i)?.[0] ?? null).toBeNull();
}

type Seen = {
  cardReward?: GameState;
  relicReward?: GameState;
  shop?: GameState;
  shed?: GameState;
  rest?: { readonly before: GameState; readonly after: GameState };
  /** A drink at Water that runs straight into a fight: the next row's one stop (verifier r3 finding 3). */
  restIntoFight?: { readonly before: GameState; readonly after: GameState; readonly events: readonly EventBlock[] };
  seam?: { readonly after: GameState; readonly panels: readonly EndingPanel[] };
  won?: GameState;
  encounter?: GameState;
};

/** What the chassis does at a stop of the run's map (content `StopDoes`), a hard fight as `elite`, or null. */
function doesAt(s: GameState, stop: string): string | null {
  const kind = s.run.map?.stops.find((x) => x.id === stop)?.kind;
  const d = kind === undefined ? undefined : game.content.map?.kinds[kind]?.does;
  return d === undefined ? null : d.does === "fight" && d.tier === "elite" ? "elite" : d.does;
}

/**
 * One seeded run of the pack to its end, Daisy at full health between steps: each fight by its first play else the
 * plain end of the turn; on the chart Water until a drink has come back to the chart (its engine shed once, then its
 * drink, taken at half health), a hard fight until one has paid its fittings, the shop once, then the first stop open;
 * the first state of each page kept.
 */
function walk(n: number): Seen {
  const seen: Seen = {};
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  const tried = new Set<string>();
  for (let i = 0; i < 6000 && s.screen.screen !== "over"; i++) {
    const o = observe(game, s);
    const legal = legalActions(game, s);
    const v = o.screen.view;
    const find = (t: string, test: (a: Action) => boolean = () => true) => legal.find((l) => l.action.t === t && test(l.action));
    let a: Action = legal[0]!.action;
    if (v === "encounter") {
      seen.encounter ??= s;
      a = (find("play") ?? find("endTurn", (x) => x.t === "endTurn" && x.payload === "") ?? legal[0]!).action;
    } else if (v === "reward") {
      if (o.screen.choice.choice === "card") seen.cardReward ??= s;
      else seen.relicReward ??= s;
      a = (find("takeCard") ?? find("takeRelic") ?? legal[0]!).action;
    } else if (v === "fence") {
      seen.shop ??= s;
      a = find("leaveFence")!.action;
    } else if (v === "study") {
      seen.shed ??= s;
      a = (find("upgrade") ?? find("finishStudy")!).action;
    } else if (v === "board") {
      // Water's drink is tried aside at half health: the first that comes back to the chart is the rest's page, the
      // first that runs straight into a fight (the next row's one stop) its note over that fight.
      const drink = find("offDuty", (x) => x.t === "offDuty" && x.what === "rest");
      if (drink !== undefined) {
        const before: GameState = { ...s, run: { ...s.run, hp: Math.floor(s.run.maxHp / 2) } };
        const r = step(game, before, drink.action);
        if (r.ok && r.state.screen.screen === "encounter") seen.restIntoFight ??= { before, after: r.state, events: r.events };
        if (r.ok && r.state.screen.screen === "board") seen.rest ??= { before, after: r.state };
      }
      const to = (what: string) => (tried.has(what) ? undefined : find("travel", (x) => x.t === "travel" && doesAt(s, x.stop) === what));
      const shed = tried.has("study") ? undefined : find("offDuty", (x) => x.t === "offDuty" && x.what === "study");
      const way = shed ?? (seen.rest === undefined ? to("either") : undefined) ?? (seen.relicReward === undefined ? to("elite") : undefined) ?? to("fence") ?? find("travel") ?? drink ?? legal[0]!;
      a = way.action;
      if (a.t === "offDuty") tried.add(a.what);
      if (a.t === "travel" && doesAt(s, a.stop) === "fence") tried.add("fence");
    }
    const r = step(game, s, a);
    if (!r.ok) throw new Error(`refused ${JSON.stringify(a)}`);
    const panels = seamOf(r.events);
    if (panels.length > 0) seen.seam ??= { after: r.state, panels };
    s = { ...r.state, run: { ...r.state.run, hp: r.state.run.maxHp } };
  }
  if (s.screen.screen === "over" && s.screen.result === "won") seen.won = s;
  return seen;
}

/** A run lost: the first fight, Daisy at 1 health, the turn ended until the foes finish her. */
function lost(from: GameState): GameState {
  let s: GameState = { ...from, run: { ...from.run, hp: 1 } };
  for (let i = 0; i < 60 && s.screen.screen !== "over"; i++) {
    const legal = legalActions(game, s);
    const end = legal.find((l) => l.action.t === "endTurn" && l.action.payload === "") ?? legal[0]!;
    const r = step(game, s, end.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return s;
}

const seen = walk(7);
const more = (want: (x: Seen) => boolean): Seen | undefined => (want(seen) ? seen : [8, 9, 10, 11, 12, 13, 14, 15].map(walk).find(want));
/** A run won: the first of a few seeds whose walk wins. */
const won = more((x) => x.won !== undefined)?.won;
/** A drink that came back to the chart (most run straight on to the next row's one stop): the first of a few seeds' walks. */
const rested = more((x) => x.rest !== undefined)?.rest;

// ---- the pages -----------------------------------------------------------------------------------------------------

describe("the pages between fights", () => {
  it("draws the reward's card of three, each the control that takes it, and SKIP", () => {
    const m = modelOf(seen.cardReward!);
    expect(route(m)).toEqual({ view: "reward" });
    const html = draw(m, Reward);
    expectPage(m, html);
    expect((html.match(/data-card-zone="reward"/g) ?? []).length).toBe(3);
  });

  it("draws the fittings a hard fight pays, each by its picture through the shell's offer", () => {
    const m = modelOf(seen.relicReward!);
    const html = draw(m, Reward);
    expectPage(m, html);
    const o = m.obs!.inner;
    if (o.screen.view !== "reward" || o.screen.choice.choice === "card") throw new Error("not a fittings reward");
    for (const r of o.screen.choice.options) expect(html).toContain(`data-offer="relic/${r.relic}"`);
  });

  it("draws the Cash Cow's shop: her line for the act, every card and fitting at its price, a removal and LEAVE", () => {
    // Her deck open (LN539: it opens on a press of the removal's one control; test/shop-removal.test.tsx holds it shut).
    const m = modelOf(seen.shop!, { removing: true });
    expect(route(m)).toEqual({ view: "service", service: "fence" });
    const html = draw(m, Shop);
    expectPage(m, html);
    saysWhole(html, story.strings!.find((x) => x.path === `shop/act-${m.obs!.inner.run.act}`)!.text);
    // Each price drawn is said of the action that pays it (B5.29-page-says).
    const o = m.obs!.inner;
    if (o.screen.view !== "fence") throw new Error("not the shop");
    for (const c of o.screen.cards.filter((x) => !x.sold)) {
      const k = m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "buyCard" && l.action.action.card === c.card.card)?.key;
      if (k !== undefined) expect(html).toContain(`data-says="costs" data-says-of="gold" data-says-n="${c.price}" data-says-on="${encodeURIComponent(k)}"`);
    }
  });

  it("draws the engine shed: each card a tier up, the control that works on it, and DONE", () => {
    const m = modelOf(seen.shed!);
    expect(route(m)).toEqual({ view: "service", service: "study" });
    expectPage(m, draw(m, Shed));
  });

  it("draws the water tower's rest: what it healed, Clinker's line, and the chart's ways on", () => {
    const { before, after } = rested!;
    const heal = after.run.hp - before.run.hp;
    expect(heal).toBeGreaterThan(0);
    const m = modelOf(after, { rest: { heal, straight: null } });
    expect(route(m)).toEqual({ view: "rest" });
    const html = draw(m, Rest);
    expectPage(m, html);
    expect(html).toContain(`+${heal}`);
    saysWhole(html, story.strings!.find((x) => x.path === "water/line")!.text);
  });

  // screen.dress (L61-dress, the early slice's gate, 2026-12-14): Clinker's water tower line was one caption of 15 words
  // with his name, the Cash Cow's of 17. Each is said a sentence a caption, every word of the bible's kept, and no
  // caption over a page holds more than twelve words with its speaker's name.
  it("says the stoker's and the Cash Cow's lines in captions of twelve words or fewer, every word kept", () => {
    const shop = draw(modelOf(seen.shop!), Shop);
    const { after, before } = rested!;
    const rest = draw(modelOf(after, { rest: { heal: after.run.hp - before.run.hp, straight: null } }), Rest);
    for (const html of [shop, rest]) {
      const caps = captionsOf(html);
      expect(caps.length).toBeGreaterThan(0);
      for (const c of caps) expect(c.split(/\s+/).filter((w) => w !== "").length, c).toBeLessThanOrEqual(12);
    }
  });
});

/** Each caption a page draws, as the words a player reads in it (its speaker's name and its line). */
function captionsOf(html: string): string[] {
  return [...html.matchAll(/<p data-caption=""[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim());
}

/** The page says a bible line whole: every sentence of it, in order, in its captions. */
function saysWhole(html: string, line: string): void {
  const said = captionsOf(html).join(" ");
  for (const sentence of line.match(/[^.?!]+[.?!]+/g) ?? [line]) expect(said).toContain(sentence.trim());
}

describe("the run's end", () => {
  it("draws the run won with the money on screen and TITLE", () => {
    const m = modelOf(won!);
    expect(m.obs!.inner.screen.view === "over" && m.obs!.inner.screen.result).toBe("won");
    expect(route(m)).toEqual({ view: "ending" });
    const html = draw(m, Ending);
    expectPage(m, html);
    expect(html).toContain('data-control="to-title"');
    expect(html).toContain("Let it.");
  });

  it("draws the run lost: the Devil's line and Daisy's answer, the money on screen and TITLE", () => {
    const s = lost(seen.encounter!);
    const m = modelOf(s);
    expect(m.obs!.inner.screen.view === "over" && m.obs!.inner.screen.result).toBe("lost");
    const html = draw(m, Ending);
    expectPage(m, html);
    const line = (p: string) => story.strings!.find((x) => x.path === p)!.text.replace(/'/g, "&#x27;");
    expect(html).toContain(line("loss/line"));
    expect(html).toContain(line("loss/answer"));
    expect(html).toContain("The Devil");
    expect(html).toContain('data-control="to-title"');
  });
});

/** Whether the pack declares an act seam: an act's closing before the last act, or an act's opening (core ActDef). */
const SEAMS = game.content.acts.some((a, i) => (i < game.content.acts.length - 1 && (a.closing?.length ?? 0) > 0) || (a.opening?.length ?? 0) > 0);

describe("the act seam", () => {
  // Regression (T7 r2 looker-rules 1): the pack declares no closing or opening, so Act 1's boss reward went straight
  // into Act 2's first fight with nothing said. Every act a run starts shows its card (core rule 186: the act's number
  // and name) over its own place, the heal between acts under it, before the pack's own pictures.
  it("plays the act card as a run starts its next act: the act's number and name over its place, and the heal", () => {
    const { after, panels } = seen.seam!;
    const card = panels.find((p) => p.panel === "act/2");
    expect(card, "Act 2's card").toBeDefined();
    expect(card!.lines[0]!.says).toBe(`Act Two: ${game.content.acts[1]!.name}.`);
    expect(panelKey(card!.panel)).toBe(backdropOf(2));
    const at = panels.indexOf(card!);
    const m = modelOf(after, {}, panels);
    const o = over({ ...m, seamAt: at });
    expect(o?.name).toBe(`scene:${at + 1}`);
    const html = draw({ ...m, seamAt: at }, o!.view);
    expect(html).toContain(`Act Two: ${game.content.acts[1]!.name}.`);
    expect(html).toContain(`data-art="${backdropOf(2)}"`);
  });

  it("draws each picture of the seam over the page, its lines by who says them, until the player has gone on from each", () => {
    const { after, panels } = seen.seam!;
    expect(panels.length).toBeGreaterThan(SEAMS ? 1 : 0);
    const m = modelOf(after, {}, panels);
    for (let n = 0; n < panels.length; n++) {
      const at = { ...m, seamAt: n };
      const o = over(at);
      expect(o?.name).toBe(`scene:${n + 1}`);
      const html = draw(at, o!.view);
      for (const l of panels[n]!.lines) expect(html).toContain(l.says.replace(/'/g, "&#x27;"));
      expect(html).toContain(`data-art="${panelKey(panels[n]!.panel)}"`);
      expect(html).toContain('data-control="scene-continue"');
    }
    expect(over({ ...m, seamAt: panels.length })).toBeNull();
    // The page under the seam keeps the run's money on screen (a fight's page, the next act's cold open, is the fight's).
    const under = route(m);
    if (under.view !== "fight") {
      const View = under.view === "reward" ? Reward : under.view === "rest" ? Rest : under.view === "service" ? (under.service === "fence" ? Shop : Shed) : under.view === "ending" ? Ending : RunPage;
      expectPage(m, draw(m, View));
    }
  });

  it("finds Act 3's painted opening and Act 2's cab by their scenes' keys", () => {
    expect(panelKey("scene/a3-open")).toBe("panel/act3_open");
    expect(panelKey("scene/a2-open")).toBe("panel/home_cab");
    expect(panelKey("scene/a1-mid")).toBe("panel/devil_rides_up");
    expect(panelKey("scene/a2-close")).toBe(backdropOf(2));
    // Every scene the run plays, an act's seams and its chart's rows, is shown over a painted picture.
    const scenes = new Set([...game.content.acts.flatMap((a) => [...(a.closing ?? []), ...(a.opening ?? [])]), ...(game.content.map?.scenes ?? []).flatMap((x) => x.panels)].flat().map((x) => x.panel));
    expect(scenes.size).toBeGreaterThan(8);
    for (const x of scenes) expect(art.picture(panelKey(x)), x).not.toBeNull();
  });
});

// The early slice's resize sweep (2026-12-14): the Cash Cow's deck was laid in rows of as many cards as fit, so a window
// dragged a few pixels wider sent a card 575 px up a row in one frame, and the card's size stepped 4 px at a time. The
// rows now hold a count set by the piles alone, and the face follows the width a pixel at a time.
describe("a page's piles as the window is dragged", () => {
  it("keeps every pile in its row and grows each face no faster than the width", () => {
    const sets = [[5, 5, 1, 1], [1, 1, 1], [3, 2, 2, 1, 1, 1, 1], [4, 1, 3, 1, 1, 2, 1, 1, 1, 1, 2]];
    for (const copies of sets)
      for (const [a, most] of [[1, 6], [2, 3]] as const) {
        const spans = copies.map((k) => ({ a, b: (a - 1) * 30 + (k - 1) * PILE_STEP }));
        let was: ReturnType<typeof layRows> | null = null;
        for (let w = 900; w <= 1400; w += 2) {
          const got = layRows(spans, w, most, 10, 10);
          const where = `${copies.join("/")} at ${w}`;
          if (was !== null) {
            expect(Math.abs(got.face.w - was.face.w), `${where}: the face jumped a size`).toBeLessThanOrEqual(2);
            expect(got.rows, `${where}: a pile changed rows`).toEqual(was.rows);
          }
          expect(got.face.w, where).toBeGreaterThanOrEqual(FACE_LEAST.w);
          expect(got.face.w, where).toBeLessThanOrEqual(SLOT.w);
          // The rows are as wide as the width, unless the faces stand at the least (then the rows scroll).
          if (got.face.w > FACE_LEAST.w) expect(got.width, `${where}: the rows are wider than the width`).toBeLessThanOrEqual(w);
          was = got;
        }
      }
  });
});

// The slice's gate (2026-12-15, screen.clipping): at 1024 by 768 the Cash Cow's pick of the deck drew 93 by 136 faces
// and the shed 96 by 146, and the Ash Hopper's words ran past them. Each card's copies are one pile, each copy the
// control of its own action, and the faces stand at the least that holds every card's words or larger.
describe("a deck's copies as piles, on the Cash Cow's page and in the engine shed", () => {
  const sizes = [[1024, 768], [1280, 720], [1440, 900]] as const;

  it("draws the starter deck's copies as one pile a card, each copy its own control, at the hand's face on every size", () => {
    // Her deck open (LN539), as a press of the removal's control opens it.
    const m = modelOf(seen.shop!, { removing: true });
    const o = m.obs!.inner;
    const kinds = new Set(o.run.deck.map((c) => `${c.card}:${c.text}`));
    for (const [w, h] of sizes) {
      const html = draw(m, Shop, w, h);
      expectPage(m, html);
      expect((html.match(/data-pile="/g) ?? []).length, `${w}x${h}`).toBe(kinds.size);
      // Each copy a whole face, at the hand's size where the page is wide enough, never under the least face.
      const faces = [...html.matchAll(/data-card-zone="remove"[^>]*style="[^"]*width:(\d+)px;height:(\d+)px/g)].map((x) => Number(x[1]));
      expect(faces.length, `${w}x${h}`).toBe(o.run.deck.length);
      for (const f of faces) expect(f, `${w}x${h}`).toBeGreaterThanOrEqual(FACE_LEAST.w);
      const r = boxFor({ w, h });
      if (!r.ok) throw new Error("no box");
      expect(deckRows(r.box, [...kinds].map((k) => o.run.deck.filter((c) => `${c.card}:${c.text}` === k).length)).face.w, `${w}x${h}`).toBe(SLOT.w);
    }
  });

  it("draws each card of the shed once as it is, beside a pile of its copies worked on, each copy its own control", () => {
    const m = modelOf(seen.shed!);
    const o = m.obs!.inner;
    if (o.screen.view !== "study") throw new Error("not the shed");
    const ups = o.screen.upgrades;
    const kinds = new Set(ups.map((c) => o.run.deck.find((d) => d.uid === c.uid)!.text));
    for (const [w, h] of sizes) {
      const html = draw(m, Shed, w, h);
      expectPage(m, html);
      expect((html.match(/data-pile="/g) ?? []).length, `${w}x${h}`).toBe(kinds.size);
      expect((html.match(/data-card-zone="study"/g) ?? []).length, `${w}x${h}`).toBe(ups.length);
      const r = boxFor({ w, h });
      if (!r.ok) throw new Error("no box");
      expect(shedRows(r.box, [...kinds].map((k) => ups.filter((c) => o.run.deck.find((d) => d.uid === c.uid)!.text === k).length)).face.w, `${w}x${h}`).toBeGreaterThanOrEqual(FACE_LEAST.w);
    }
  });
});

describe("a drink at Water that runs straight into a fight (verifier r3 finding 3)", () => {
  it("draws its note over the fight, what it healed and Clinker's line, until the player goes on", () => {
    const { before, after, events } = seen.restIntoFight!;
    const heal = after.run.hp - before.run.hp;
    expect(heal).toBeGreaterThan(0);
    // The slice keeps what the drink healed on the step that took it, and the page the step lands on is the fight.
    const local = slice.onStep!({ before: { inner: observe(game, before) }, after: { inner: observe(game, after) }, action: { t: "inner", action: { t: "offDuty", what: "rest" } }, shown: events } as never, slice.init());
    expect(local.rest?.heal).toBe(heal);
    // The row's scenes the fight's row plays stand over it first (core `MapView.scenes`), then the drink's note.
    const pictures = seamPictures(modelOf(after).obs).length;
    const m = modelOf(after, { rest: local.rest, seamAt: pictures });
    expect(route(m)).toEqual({ view: "fight" });
    if (pictures > 0) expect(over({ ...m, seamAt: 0 })?.name).toBe(`${SCENE_OVER}:1`);
    const o = over(m);
    expect(o?.name).toBe(REST_OVER);
    const html = draw(m, o!.view);
    expect(html).toContain(`+${heal}`);
    saysWhole(html, story.strings!.find((x) => x.path === "water/line")!.text);
    expect(html).toContain('data-control="rest-continue"');
    // Verifier r4 finding 2: the note says, drawn, which fight the drink ran into: the fight the step entered.
    if (after.screen.screen !== "encounter") throw new Error("not a fight");
    const name = observe(game, after).screen;
    expect(local.rest?.straight).toEqual({ to: name.view === "encounter" ? name.case.name : "" });
    expect(html.replace(/<!-- -->/g, "")).toContain(`<span data-words="straight"`);
    expect(html.replace(/<!-- -->/g, "")).toContain(straightLine(local.rest!.straight!).replace(/'/g, "&#x27;"));
    // CONTINUE lets it go, and the fight is the player's.
    const seenIt = slice.update(local, { t: "restSeen" }, null);
    expect(over(modelOf(after, { rest: seenIt.rest, seamAt: pictures }))).toBeNull();
  });
});

describe("a Berth's choice (verifier r3: its blocker and finding 4)", () => {
  /** A card reward with the Second Berth held and no card in it yet: the train's hub offers it each card of the deck. */
  const withBerth = (() => {
    const s = structuredClone(seen.cardReward!);
    s.run.relics.push("berth_2" as never);
    return s;
  })();
  const berthKeys = (m: Model): string[] => m.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "mech" && l.action.action.payload.startsWith("berth_2:") ? [l.key] : []));

  it("draws each card it can take whole, at the face that holds every card's words, under a heading that says what it asks", () => {
    const m = modelOf(withBerth);
    const keys = berthKeys(m);
    expect(keys.length).toBeGreaterThan(0);
    for (const [w, h] of [[1024, 768], [1440, 900]] as const) {
      const html = draw(m, Reward, w, h);
      expectPage(m, html);
      // Each card at the Berth's face, which the faces test holds to every card's words (test/faces.test.tsx).
      const faces = [...html.matchAll(/data-card-zone="berth"[^>]*style="[^"]*width:(\d+)px;height:(\d+)px/g)];
      expect(faces.length, `${w}x${h}`).toBe(keys.length);
      for (const f of faces) expect({ w: Number(f[1]), h: Number(f[2]) }, `${w}x${h}`).toEqual(BERTH_FACE);
      // What the row asks, in words, and each card's control names the card and the flatcar.
      expect(html.replace(/<[^>]*>/g, "")).toContain("Pick a card for carriage 2");
      for (const k of keys) {
        const uid = Number(/:(\d+)$/.exec(k)![1]);
        const name = m.obs!.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)!.name;
        expect(html, k).toMatch(new RegExp(`data-tip="Put ${name.replace(/[+]/g, "\\+")} on carriage 2"[^>]*data-tip-line="It rides there in every fight`));
      }
    }
  });

  it("says which card rides the carriage once one is picked: in the row's place, and on the fitting in the bar", () => {
    const m0 = modelOf(withBerth);
    const key = berthKeys(m0)[0]!;
    const action = m0.legal.find((l) => l.key === key)!.action;
    if (action.t !== "inner") throw new Error("not the pack's");
    const r = step(game, withBerth, action.action);
    if (!r.ok) throw new Error("the Berth was refused");
    // The client's own observation, which names each Berth's card.
    const after = engine.observe({ inner: r.state, lays: [], seam: [] });
    const local = slice.onStep!({ before: { inner: observe(game, withBerth) }, after, action, shown: [] } as never, slice.init());
    const name = m0.obs!.inner.run.deck.find((c) => (c.uid as unknown as number) === Number(/:(\d+)$/.exec(key)![1]))!.name;
    expect(local.berthed).toEqual({ flatcar: 2, name });
    const m = { ...modelOf(r.state, { berthed: local.berthed! }), obs: after, legal: after.legal };
    const html = draw(m, Reward);
    expect(html).not.toContain('data-zone="berth"');
    expect(html.replace(/<[^>]*>/g, "")).toContain(`${name} rides on carriage 2`);
    // The fitting on the bar names its card, with the note and once the note is gone.
    const { berthed: _gone, ...noted } = m;
    for (const page of [html, draw(noted, Reward)]) expect(page).toContain(`aria-label="Second Berth: ${name}" data-held="relic/berth_2"`);
    // The next step lets the note go; the bar keeps naming the card.
    expect(slice.onStep!({ before: after, after, action: { t: "inner", action: { t: "skipCard" } }, shown: [] } as never, local).berthed).toBeUndefined();
  });
});
