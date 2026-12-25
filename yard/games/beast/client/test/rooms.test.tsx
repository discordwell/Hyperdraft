// The rooms between fights on G2's whole screen list (the rooms unit, 2026-12-17; run/results/G2/r1/p0/architect.md):
// a boss's trophies under its room's name, with a leave of their own; the Rest room while Ruth is held, his own
// reading; the ending, the last act's own pictures or Act 1's close, then the
// video's end card, which is his block, and his block pinned on a lost run's last page; the deck drawer sorted, with the raised faces on
// a toggle and no mark for where a copy lies; and every card these pages draw open to its raised face.
//
// raised.tsx is the fight unit's: here it stands in as a wrapper that marks each card it is given, and a raised face for
// every card that has one, so what these pages hand it is read whatever its own drawing is.

import { createElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { CardFaceView, EndingPanel, GameState, Observation } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, gameForRun, legalAction, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { publicModel } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import { foeId } from "../../content/act3/index.ts";
import type { BeastObs, BeastState, BlockCell, Model, Shape } from "../shape.tsx";
import { CONTROL } from "../shape.tsx";
import { WON_WORDS, AGAIN_WORDS, ENDING_TIPS, endingPagesOf, viewsOf } from "../views.tsx";
import { walker } from "./walker.ts";

vi.mock("../raised.tsx", () => ({
  raisedOf: (c: CardFaceView, uid: number) =>
    c.upgrade === null ? null : { face: { uid, title: `${c.name} raised`, text: "Its raised rules.", kind: c.type, rarity: c.rarity, art: null, glyph: null, cost: null, loud: null, upgraded: true }, said: { title: c.name, line: "" } },
  RaisedFace: (p: { readonly uid: number; readonly children: ReactNode }) => createElement("span", { "data-raised-of": p.uid }, p.children),
}));

const html2text = (x: string): string => x.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const obsOf = (s: GameState): BeastObs => client.engine.observe(s as BeastState);
const legalOf = (o: Observation): Legal<Shape>[] => o.legal.map((l) => ({ key: l.key as unknown as ActionKey, action: l.action }));
/** The shell as the store hands it to a page, its settings with it: the ending's pictures come in by its motion. */
const SHELL: ShellState = storeWith().getSnapshot().shell;
const modelOf = (o: BeastObs, more: Partial<Model> = {}): Model => ({ obs: o, shown: o, view: null, legal: legalOf(o), aim: null, rest: null, scene: 0, shell: SHELL, ...more });
const count = (markup: string, attr: string): number => markup.split(attr).length - 1;

function storeWith(): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return store;
}

function storeOf(state: GameState): Store<Shape> {
  const store = storeWith();
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  return store;
}

function boxAt(w: number, h: number): DesignBox {
  const b = h < 500 ? boxFor({ w, h }, "phone") : boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box as DesignBox;
}

/** A view of the client's drawn alone with a model of its own, in the store of `state`. */
function renderView(state: GameState, View: unknown, m: Model, w = 1440, h = 900): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(state) as unknown as Store<GameShape> }, createElement(View as never, { model: m, send: () => {}, box: boxAt(w, h) } as never)));
}

type Seen = "card" | "fence" | "choice" | "study";

/** The first state of each page of `want`, from seeds' runs played by the quick player (walker.ts: only the pages are read, not how well he plays), taking a Shop and a Rest room and Ruth's page where offered. */
function pagesOf(want: readonly Seen[]): ReadonlyMap<Seen, GameState> {
  const found = new Map<Seen, GameState>();
  for (let n = 1; n <= 16 && want.some((w) => !found.has(w)); n++) {
    const bot = walker();
    let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    for (let i = 0; i < 800 && s.screen.screen !== "over" && want.some((w) => !found.has(w)); i++) {
      const g = gameForRun(game, s.run);
      const o = obsOf(s);
      const v = o.screen.view;
      const choosing = v === "board" && o.legal.some((l) => l.action.t === "offDuty");
      // Ruth's page goes back to the Rest room's choice; a "?" room's prize opens a page of the same view that does not.
      const ruths = o.screen.view === "study" && o.screen.back === true;
      const seen: Seen | null = v === "reward" && o.screen.choice.choice === "card" && o.screen.opening !== true ? "card" : choosing ? "choice" : v === "fence" ? v : ruths ? "study" : null;
      if (seen !== null && !found.has(seen)) found.set(seen, s);
      const kindOf = (l: Legal<Shape>) => o.run.map?.stops.find((x) => x.id === (l.action as { stop?: string }).stop)?.kind;
      const go = legalOf(o).find((l) => l.action.t === "travel" && ["shop", "rest"].includes(kindOf(l) ?? ""));
      const study = o.legal.find((l) => l.action.t === "offDuty" && l.action.what === "study");
      const key = go?.key ?? study?.key ?? bot.decide(o, publicModel(g, s)).key;
      const a = legalAction(g, s, key as string);
      if (a === null) throw new Error(`seed ${n}: ${key} is not legal`);
      const r = step(g, s, a.action);
      if (!r.ok) throw new Error(`seed ${n}: ${key} was refused`);
      s = r.state;
    }
  }
  const missing = want.filter((w) => !found.has(w));
  if (missing.length > 0) throw new Error(`no run of seeds 1 to 16 came to ${missing.join(", ")}`);
  return found;
}

const PAGES = pagesOf(["card", "fence", "choice", "study"]);

/** A block of cells as the engine reads it (engine.tsx `blockOf`). */
const BLOCK: readonly BlockCell[] = [
  { heads: 2, kinds: ["beast_moth", "beast_chair"], classes: ["safe", "safe"], days: 4, hundred: false },
  { heads: 1, kinds: ["beast_guard"], classes: ["euclid"], days: 103, hundred: true },
];

describe("the ending (screens.json 'Death and victory')", () => {
  const over = (result: "won" | "lost", ending: readonly EndingPanel[], block: readonly BlockCell[]): BeastObs => {
    const o = obsOf(PAGES.get("card")!);
    return { ...o, screen: { view: "over", result, ending }, block, inCells: block.reduce((a, c) => a + c.heads, 0), legal: [] } as BeastObs;
  };
  const DAY_ONE: readonly EndingPanel[] = [
    { panel: "scene/a3-end", lines: [{ name: "the Beast", says: "Everybody, this is SCP-3125.", narrated: true }] },
    { panel: "scene/a3-end-2", lines: [{ name: "SCP-3125", says: "Stop looking at me." }, { name: "the Beast", says: "Congratulations! You're famous.", narrated: true }] },
  ];
  const ending = viewsOf(DRESS).ending;
  const draw = (o: BeastObs, scene: number) => html2text(renderView(PAGES.get("card")!, ending, modelOf(o, { scene })));

  it("ends a won run on the end card: what it was, his block pinned up, the next video and the title, each with what it does", () => {
    const o = over("won", DAY_ONE, BLOCK);
    const card = draw(o, endingPagesOf(o).length - 1);
    expect(card).toContain(`>${WON_WORDS}<`);
    // Regression (G2 r2 p0, the looker-screen 4, 2026-12-17): it stood small at the card's foot under an empty band of
    // lines; it stands in that band, once.
    expect(card.slice(card.indexOf("data-scene-lines="))).toMatch(new RegExp(`^[^]*?data-caption[^>]*>[^]*?>${WON_WORDS}<`));
    expect(card.split(WON_WORDS).length - 1).toBe(1);
    expect(card).toMatch(new RegExp(`data-tip="${AGAIN_WORDS.won}"[^>]*data-control="again"[^>]*>${AGAIN_WORDS.won}, on Regular<`));
    expect(card).toContain('data-control="new-hard"');
    expect(card).toContain(`data-tip="${ENDING_TIPS.title.title}" data-tip-line="${ENDING_TIPS.title.line}"`);
    expect(card).toContain(`data-control="${CONTROL.toTitle}"`);
    expect(card).not.toContain('data-control="ending-continue"');
    // His block, each cell behind its door with its days, as the facts give them; no score.
    expect(count(card, 'data-region="ending-block"')).toBe(1);
    expect(count(card, "data-block-cell=")).toBe(BLOCK.length);
    expect(card).toContain(`data-value-of="cell-days:1">${BLOCK[1]!.days}<`);
    expect(card).not.toMatch(/score/i);
  });

  // The last picture is the run's own block (the coordinator, 2026-12-23): the very things he shut in, each cell theirs.
  it("shows a won run's last picture with the very things he shut in, and nobody who is elsewhere by then", () => {
    const caught = (block: readonly BlockCell[]) => [...draw(over("won", DAY_ONE, block), 2).matchAll(/data-caught="([a-z0-9_]+)"/g)].map((m) => m[1]!);
    expect(caught(BLOCK)).toEqual(BLOCK.flatMap((c) => c.kinds));
    const boss = (kind: string): BlockCell => ({ heads: 1, kinds: [kind], classes: ["keter"], days: 0, hundred: false });
    // The Doorman holds the Beast's own door and SCP-3125 is in its room, so neither has a cell of the block.
    const more = [...BLOCK, boss(foeId("gate_one")), boss(foeId("gate_two")), boss(foeId("gate_chains")), boss(foeId("gate_fire")), boss(foeId("scp_3125"))];
    for (const e of ["gate_one", "gate_two", "scp_3125"] as const) expect(game.content.enemies[foeId(e) as never], e).toBeDefined();
    expect(caught(more)).toEqual(BLOCK.flatMap((c) => c.kinds));
    expect(count(draw(over("won", DAY_ONE, more), 2), "data-block-cell=")).toBe(BLOCK.length);
    // The things themselves, not a picture of his block that is the same for every run; none pinned over it.
    expect(caught([])).toEqual([]);
    expect(draw(over("won", DAY_ONE, []), 2)).toContain('data-back-in="0"');
  });
});

describe("the deck drawer (screens.json 'Deck view': every card, its raised face on a toggle, sorted)", () => {
  const deck = viewsOf(null).drawers["deck"]!;
  /** The cards of the drawer's list, by the names on their faces. */
  const listed = (markup: string): readonly string[] => [...markup.split("data-drawer-large=")[0]!.matchAll(/data-card="([^"]*)"/g)].map((x) => x[1]!);

  // B5.15-shuffle-marks: a pile view marks no difference that no longer matters to play.
  it("draws a copy the same wherever it lies in a fight: the drawer marks nothing a shuffle or a pile did", () => {
    const fight = newRun(game, { seed: seed(3), difficulty: "regular", profile: NEW_PROFILE });
    if (fight.screen.screen !== "encounter") throw new Error("a new run opens on no fight");
    const moved = structuredClone(fight);
    if (moved.screen.screen !== "encounter") throw new Error("no fight");
    const piles = moved.screen.enc.piles;
    piles.discard = piles.hand.map((h) => h.uid);
    piles.hand = [];
    const draw = (s: GameState) => renderView(s, deck, modelOf(obsOf(s)));
    expect(draw(moved)).toBe(draw(fight));
  });
});

