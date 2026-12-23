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
import { legalActions, newRun, observe, relicsOffered, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, GlyphSet, Legal, ViewProps } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SCENE_OVER } from "../../../../packages/shell/src/page.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { story } from "../../bible/story.ts";
import { spokenName } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import { art } from "../art.tsx";
import { RunPage } from "../chart.tsx";
import { Ending, PILE_STEP, Rest, Reward, Shed, Shop, layRows, over, panelKey, route, seamPictures, shedRows } from "../pages.tsx";
import { stagingOf } from "../staged.tsx";
import { FACE_LEAST } from "../faces.ts";
import { SLOT } from "../layout.tsx";
import { BERTH_FACE, deckRow } from "../chart.tsx";
import { engine, seamOf } from "../engine.tsx";
import { gestures } from "../gestures.tsx";
import { slice } from "../slice.tsx";
import { backdropOf } from "../scene.tsx";
import type { Model, Shape } from "../shape.tsx";
import { SEL } from "../shape.tsx";
import { glyphs } from "../glyphs.tsx";
import { terms } from "../../wiki/terms.ts";
import { BLOCK_WORDS, KINDS } from "../words.tsx";
import { workshopWord } from "./page-at.tsx";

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
  const r = boxFor({ w, h }, "desk", true);
  if (!r.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeFor(m) }, createElement(View, { box: r.box, model: m, send: () => undefined }))).replace(/<!-- -->/g, "");
}

/** What a player reads on a page: its text, and every tooltip's words and label. */
function readable(html: string): string {
  const attrs = [...html.matchAll(/(?:data-tip|data-tip-line|aria-label)="([^"]*)"/g)].map((m) => m[1]!);
  return [html.replace(/<[^>]*>/g, " "), ...attrs].join(" \n ");
}

/**
 * Every legal key drawn as a control with that key, or behind one its gesture presses first, the run's money drawn with
 * its value, and nothing a player reads in the workshop's words (page-at.tsx `workshopWord`).
 */
function expectPage(m: Model, html: string): void {
  for (const l of m.legal) {
    // The control that takes it, or the one it stands behind (LN539: the shop's deck opens on a press).
    const g = gestures(l, m.obs!);
    const ways = g.kind === "click" ? [g.at, ...(g.via ?? [])] : [SEL.action(l.key)];
    expect(ways.some((w) => html.includes(w.slice(1, -1))), l.key).toBe(true);
  }
  expect(html).toContain(`data-value-of="gold">${m.obs!.inner.run.gold}<`);
  expect(workshopWord(readable(html))).toBeNull();
}

type Seen = {
  cardReward?: GameState;
  relicReward?: GameState;
  shop?: GameState;
  shed?: GameState;
  rest?: { readonly before: GameState; readonly after: GameState };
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
 * the first state of each page kept. `tough`: at a health no foe gets through, for the end of a run won.
 */
function walk(n: number, tough = false): Seen {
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
      // Water's drink is tried aside at half health: the first is the rest's page.
      const drink = find("offDuty", (x) => x.t === "offDuty" && x.what === "rest");
      if (drink !== undefined) {
        const before: GameState = { ...s, run: { ...s.run, hp: Math.floor(s.run.maxHp / 2) } };
        const r = step(game, before, drink.action);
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
    s = { ...r.state, run: { ...r.state.run, ...(tough ? { hp: 9999, maxHp: 9999 } : { hp: r.state.run.maxHp }) } };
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
const more = (want: (x: Seen) => boolean): Seen | undefined => (want(seen) ? seen : [8, 9, 10, 11, 12, 13, 14, 15].map((n) => walk(n)).find(want));
/** A run won. */
const won = walk(8, true).won;
/** A drink at Water: the first of a few seeds' walks. */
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
    for (const r of relicsOffered(o.screen.choice)) expect(html).toContain(`data-offer="relic/${r.relic}"`);
  });

  it("draws the Cash Cow's shop: her line for the act, every card and fitting at its price, a removal and LEAVE", () => {
    const m = modelOf(seen.shop!);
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
    const m = modelOf(after, { rest: { heal } });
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
    const rest = draw(modelOf(after, { rest: { heal: after.run.hp - before.run.hp } }), Rest);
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
    // The bible's last scene stands over it first, picture by picture; then the train at rest, and the way back.
    const pictures = seamPictures(m.obs);
    expect(pictures.length).toBeGreaterThan(1);
    for (let n = 0; n < pictures.length; n++) expect(over({ ...m, seamAt: n })?.name).toBe(`${SCENE_OVER}:${n + 1}`);
    expect(pictures.flatMap((x) => x.lines.map((l) => l.text)).join(" ")).toContain("Let it.");
    const last = { ...m, seamAt: pictures.length };
    expect(over(last)).toBeNull();
    const html = draw(last, Ending);
    expectPage(last, html);
    expect(html).toContain('data-control="to-title"');
    // Regression (a player's run, 2026-12-23): the last page was the same for every run won.
    const { hp, maxHp, deck } = m.obs!.inner.run;
    expect(html).toContain(`Won on Regular with ${hp} of ${maxHp} health, ${deck.length} cards`);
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
      for (const [i, l] of panels[n]!.lines.entries()) expect(o!.says?.[i]).toContain(l.says);
      for (const l of panels[n]!.lines) expect(html).toContain(l.says.replace(/'/g, "&#x27;"));
      expect(html).toContain(`data-art="${seamPictures(m.obs)[n]!.picture}"`);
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

  // Regression (a player's run, 2026-12-22): the Devil riding beside the cab was one picture four times in a run.
  it("finds a picture for every scene the run plays, and no two scenes' the same", () => {
    expect(panelKey("scene/a3-open")).toBe("panel/act3_open");
    const scenes = new Set([...game.content.acts.flatMap((a) => [...(a.closing ?? []), ...(a.opening ?? [])]), ...(game.content.map?.scenes ?? []).flatMap((x) => x.panels)].flat().map((x) => x.panel));
    expect(scenes.size).toBeGreaterThan(8);
    for (const x of scenes) expect(art.picture(panelKey(x)), x).not.toBeNull();
    const seen = [...scenes].map((x) => { const key = panelKey(x); return key.startsWith("panel/") ? key : JSON.stringify(stagingOf(x)); });
    expect(new Set(seen).size).toBe(scenes.size);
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
  /** A deck by what its copies share: the card and its words. */
  const kindsOf = <C extends { readonly card: unknown; readonly text: string }>(deck: readonly C[]): ReadonlyMap<string, readonly C[]> => {
    const out = new Map<string, C[]>();
    for (const c of deck) out.set(`${c.card}:${c.text}`, [...(out.get(`${c.card}:${c.text}`) ?? []), c]);
    return out;
  };
  const sizes = [[1024, 768], [1280, 720], [1440, 900]] as const;

  it("draws the starter deck's copies as one pile a card, each copy its own control, none under the least face", () => {
    // Her deck open (LN539), as a press of the removal's control opens it.
    const m = modelOf(seen.shop!, { removing: true });
    const o = m.obs!.inner;
    const kinds = kindsOf(o.run.deck);
    for (const [w, h] of sizes) {
      const html = draw(m, Shop, w, h);
      expectPage(m, html);
      expect([...html.matchAll(/data-take-out-pile="(\d+)"/g)].map((x) => Number(x[1])).sort(), `${w}x${h}`).toEqual([...kinds.values()].map((c) => c.length).filter((n) => n > 1).sort());
      for (const c of o.run.deck) expect(html, `${w}x${h}`).toContain(`data-control="${TAKE_OUT.pick(c.uid as unknown as number)}"`);
      const faces = [...html.matchAll(/data-card-zone="remove"[^>]*style="[^"]*width:(\d+)px;height:(\d+)px/g)].map((x) => Number(x[1]));
      expect(faces.length, `${w}x${h}`).toBe(o.run.deck.length);
      for (const f of faces) expect(f, `${w}x${h}`).toBeGreaterThanOrEqual(FACE_LEAST.w);
    }
  });

  it("keeps a Berth's card out of its copies' pile, its carriage on it, and says why a card that can't go stays", () => {
    const m0 = modelOf(seen.shop!, { removing: true });
    const kinds = kindsOf(m0.obs!.inner.run.deck);
    const [rides, stays] = [...kinds.values()].filter((c) => c.length > 1).map((c) => c[0]!.uid as unknown as number);
    const m = { ...m0, obs: { ...m0.obs!, berths: [{ flatcar: 2, card: rides! }] }, legal: m0.legal.filter((l) => l.key !== `removeCard:${stays}`) };
    const html = draw(m, Shop);
    expect((html.match(/data-berth-mark="2"/g) ?? []).length).toBe(1);
    const piled = [...html.matchAll(/data-take-out-pile="(\d+)"/g)].reduce((n, x) => n + Number(x[1]), 0);
    const alone = [...kinds.values()].filter((c) => c.length > 1).reduce((n, c) => n + c.length, 0);
    expect(piled).toBe(alone - 2);
    expect(html).not.toContain(`data-control="${TAKE_OUT.pick(stays!)}"`);
    expect((html.match(/data-stays-in=""/g) ?? []).length).toBe(1);
    expect(html).toContain("It&#x27;s your last attack.");
  });

  it("draws each card of the shed as its copies stand, beside the one the work makes, each copy a control of its own", () => {
    const m = modelOf(seen.shed!);
    const o = m.obs!.inner;
    if (o.screen.view !== "study") throw new Error("not the shed");
    const ups = o.screen.upgrades;
    const kinds = new Set(ups.map((c) => o.run.deck.find((d) => d.uid === c.uid)!.text));
    for (const [w, h] of sizes) {
      const html = draw(m, Shed, w, h);
      expectPage(m, html);
      expect((html.match(/data-card-zone="study"/g) ?? []).length, `${w}x${h}`).toBe(kinds.size);
      expect((html.match(/data-card-zone="study-now"/g) ?? []).length, `${w}x${h}`).toBe(ups.length);
      for (const c of ups) expect(html, `${w}x${h} card ${c.uid}`).toContain(`data-action-key="upgrade:${c.uid}"`);
      const r = boxFor({ w, h }, "desk", true);
      if (!r.ok) throw new Error("no box");
      expect(shedRows(r.box, [...kinds].map((k) => ups.filter((c) => o.run.deck.find((d) => d.uid === c.uid)!.text === k).length)).face.w, `${w}x${h}`).toBeGreaterThanOrEqual(FACE_LEAST.w);
    }
  });
});

describe("the Berth's choice (verifier r3: its blocker and finding 4)", () => {
  /** A card reward with the Berth held and no card in it yet: the train's hub offers it each card of the deck. */
  const withBerth = (() => {
    const s = structuredClone(seen.cardReward!);
    s.run.relics.push("first_class_berth" as never);
    return s;
  })();
  const actsOf = (m: Model, on: string): string[] => m.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "mech" && new RegExp(`^${on}:\\d`).test(l.action.action.payload) ? [l.key] : []));
  const after = (s: GameState, key: string): GameState => {
    const action = modelOf(s).legal.find((l) => l.key === key)!.action;
    if (action.t !== "inner") throw new Error("not the pack's");
    const r = step(game, s, action.action);
    if (!r.ok) throw new Error("the Berth was refused");
    return r.state;
  };
  const bare = (html: string): string => html.replace(/<[^>]*>/g, "");
  const nameIn = (s: GameState, key: string): string => observe(game, s).run.deck.find((c) => (c.uid as unknown as number) === Number(/:(\d+)$/.exec(key)![1]))!.name;

  it("draws each card it can take whole, at the face that holds every card's words, under a heading that says what it asks", () => {
    const m = modelOf(withBerth);
    const keys = actsOf(m, "berth");
    expect(keys.length).toBeGreaterThan(0);
    for (const [w, h] of [[1024, 768], [1440, 900]] as const) {
      const html = draw(m, Reward, w, h);
      expectPage(m, html);
      // Each card at the Berth's face, which the faces test holds to every card's words (test/faces.test.tsx).
      const faces = [...html.matchAll(/data-card-zone="berth"[^>]*style="[^"]*width:(\d+)px;height:(\d+)px/g)];
      expect(faces.length, `${w}x${h}`).toBe(keys.length);
      for (const f of faces) expect({ w: Number(f[1]), h: Number(f[2]) }, `${w}x${h}`).toEqual(BERTH_FACE);
      // Regression (a player's look, 2026-12-23): the row named no Berth, nor said that it could wait.
      expect(bare(html)).toMatch(/First-Class Berth: pick a card to ride in every fight.*You can do this later/);
      for (const k of keys) expect(html, k).toMatch(new RegExp(`data-tip="Pick ${nameIn(withBerth, k).replace(/[+]/g, "\\+")}"[^>]*data-tip-line="It starts every fight from now on coupled`));
    }
  });

  // Regression (a player's look, 2026-12-23): under a big deck the last row in sight was cut at the window's foot, and
  // nothing said that more cards were under it.
  it("shows whole rows of a deck too big for the page, with the way to the rest under them", () => {
    for (const [w, h] of [[1728, 934], [1440, 900], [1280, 720], [1024, 768]] as const) {
      const lays = Array.from({ length: 60 }, (_, i) => deckRow(i + 1, { w, h }));
      expect(lays.some((x) => x.scrolls) && lays.some((x) => !x.scrolls), `${w}x${h}`).toBe(true);
      for (const [i, x] of lays.entries()) {
        const rows = (x.h - deckRow(1, { w, h }).h + BERTH_FACE.h - (x.scrolls ? 50 : 0) + 8) / (x.face.h + 8);
        expect(rows, `${i + 1} cards at ${w}x${h}`).toBeCloseTo(Math.round(rows), 5);
        expect(rows * x.per >= i + 1, `${i + 1} cards at ${w}x${h}`).toBe(!x.scrolls);
        expect(x.per * (x.face.w + 8) - 8, `${i + 1} cards at ${w}x${h}`).toBeLessThanOrEqual(w - 28);
      }
    }
  });

  it("then asks which carriage the card picked rides: the card once, each carriage of her train a control, and a way back to the cards", () => {
    const picked = after(withBerth, actsOf(modelOf(withBerth), "berth")[0]!);
    const m = modelOf(picked);
    const keys = actsOf(m, "berth_[1-3]");
    expect(keys).toHaveLength(3);
    const name = nameIn(picked, keys[0]!);
    for (const [w, h] of [[1024, 768], [1440, 900]] as const) {
      const html = draw(m, Reward, w, h);
      expectPage(m, html);
      expect(bare(html)).toContain(`Which carriage does ${name} ride on?`);
      expect([...html.matchAll(/data-card-zone="berth"/g)]).toHaveLength(1);
      for (const n of [1, 2, 3]) expect(html).toContain(`data-tip="Put ${name} on carriage ${n}"`);
      expect(bare(html)).toContain("Pick another card");
    }
    const back = m.legal.find((l) => (l.key as string).endsWith("berth:another"))!.key as string;
    expect(actsOf(modelOf(after(picked, back)), "berth")).toEqual(actsOf(modelOf(withBerth), "berth"));
  });

  it("says which card rides the carriage once both are picked: in the row's place, and on the fitting in the bar", () => {
    const picked = after(withBerth, actsOf(modelOf(withBerth), "berth")[0]!);
    const key = actsOf(modelOf(picked), "berth_2")[0]!;
    const action = modelOf(picked).legal.find((l) => l.key === key)!.action;
    const set = after(picked, key);
    // The client's own observation, which names the Berth's card.
    const now = engine.observe({ inner: set, seam: [] });
    const local = slice.onStep!({ before: { inner: observe(game, picked) }, after: now, action, shown: [] } as never, slice.init());
    const name = nameIn(picked, key);
    expect(local.berthed).toEqual({ flatcar: 2, name });
    const m = { ...modelOf(set, { berthed: local.berthed! }), obs: now, legal: now.legal };
    const html = draw(m, Reward);
    expect(html).not.toContain('data-zone="berth"');
    expect(bare(html)).toContain(`${name} rides on carriage 2`);
    // The fitting on the bar names its card, with the note and once the note is gone.
    const { berthed: _gone, ...noted } = m;
    for (const page of [html, draw(noted, Reward)]) expect(page).toContain(`aria-label="First-Class Berth: ${name}" data-held="relic/first_class_berth"`);
    // The next step lets the note go; the bar keeps naming the card.
    expect(slice.onStep!({ before: now, after: now, action: { t: "inner", action: { t: "skipCard" } }, shown: [] } as never, local).berthed).toBeUndefined();
  });
});
