// Delve's pages between fights (views.tsx, grid.tsx): the run layer has one cell for each way on the board offers and
// keeps the cell dug, the reward and the run layer give every legal action a control (the cards, skip, a relic, the
// forge), the forge's offers are read as cards of the deck with a price in ore, and an act's layer holds only that act's
// rows. Each page's model is built from the pack's own run as the contract types it (shape.tsx `DelveObs`, inner actions
// wrapped).
//
// Round 9 (the pages unit, 2026-12-11): the run page is the place (B5.27-run-page, LN46), drawn in the voxel run's
// section: the harder way carries the game's word for an elite, "Harder" and what it pays, and a plain way neither
// (screen.harder-way, B5.24-harder-shown); every other face of the row being dug is shut rock with no control; the
// window the layer is drawn in stands inside its section at every size of the grid; and the King's Folk are counted as
// the plural they are (ask T4-pack-names).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, GameState, LeadId, RelicId } from "../../../../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { payOf, payWords } from "../../../../packages/sim/src/fight-pay.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { CASES, fightId } from "../../content/fights.ts";
import { harderPay, harderPayWords, oreOf } from "../../mechanics/course/forge.ts";
import { metalInk } from "../bar.tsx";
import { COLS, DigGrid, EDGE, HARDER, SECTION, cellsOf, coverOf, dugOf, foesOf, layerOf, passageOf, sectionFit } from "../grid.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Dug, Model, Shape } from "../shape.tsx";
import { BAR, forgeOffers, rewardParts, runForge, runParts } from "../views.tsx";

/** The pack's observation as the client's engine gives it off a fight: the row empty, no turn, every action wrapped. */
function obsOf(s: GameState): DelveObs {
  const inner = observe(game, s);
  const legal = inner.legal.map((l): Legal<Shape> => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  return { inner, row: [], ore: oreOf((s.run.mech?.["course"] ?? null) as never), turn: null, legal };
}

const modelOf = (o: DelveObs, dug: readonly Dug[] = []): Model => ({ obs: o, shown: o, view: null, legal: o.legal, aim: null, dug, raised: null, opening: null, shell: {} as ShellState });

/** Each fight turn, the hand laid left to right on the first block that keeps the row one the pack takes; else the next step `pick` chooses. */
function play(seedN: number, stop: (o: DelveObs) => boolean, pick: (o: DelveObs) => string = (o) => o.inner.legal[0]!.key): GameState | null {
  let s = newRun(game, { seed: seed(seedN), difficulty: "regular" });
  for (let i = 0; i < 400 && s.screen.screen !== "over"; i++) {
    const o = obsOf(s);
    if (stop(o)) return s;
    if (o.inner.screen.view === "encounter") {
      const len = (o.inner.screen.mech?.["course"] as { readonly len: number }).len;
      let row: { readonly uid: number; readonly at: number }[] = [];
      for (const h of o.inner.screen.hand)
        for (let at = 0; at < len; at++) {
          const next = [...row, { uid: h.uid, at }].sort((a, b) => a.at - b.at);
          if (legalAction(game, s, `endTurn:${next.map((l) => `${l.uid}@${l.at}`).join(",")}`) !== null) {
            row = next;
            break;
          }
        }
      const r = step(game, s, { t: "endTurn", payload: row.map((l) => `${l.uid}@${l.at}`).join(",") });
      if (!r.ok) throw new Error(`a row the pack took was refused: ${JSON.stringify(r.rejected)}`);
      s = r.state;
      continue;
    }
    const a = legalAction(game, s, pick(o));
    if (a === null) throw new Error(`not legal: ${pick(o)}`);
    const r = step(game, s, a.action);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
    s = r.state;
  }
  return null;
}

/** The first run's first reward that offers the forge, and the board after it. */
function pages(): { readonly reward: DelveObs; readonly board: GameState } {
  for (let n = 1; n <= 12; n++) {
    const r = play(n, (o) => o.inner.screen.view === "reward" && (o.inner.screen.hub?.length ?? 0) > 0);
    // Skip the card, so the forge's ore is still there on the board.
    const b = play(n, (o) => o.inner.screen.view === "board", (o) => o.inner.legal.find((l) => l.action.t === "skipCard")?.key ?? o.inner.legal[0]!.key);
    if (r !== null && b !== null) return { reward: obsOf(r), board: b };
  }
  throw new Error("no seed of 1 to 12 reached a reward with the forge and a board");
}

const { reward, board } = pages();

const keysOf = (legal: readonly Legal<Shape>[]) => legal.map((l) => l.key as string).sort();

/**
 * The board of an act with the leads given open on it, the first board day after its cold open: the act's elite beside
 * plain ones, as the run meets it.
 */
function boardOf(act: number, leads: readonly LeadId[]): GameState {
  return { ...board, run: { ...board.run, act: act as GameState["run"]["act"], day: 2, leads: leads.map((lead) => ({ lead, lastDay: 99, soured: false })) } };
}

/** The act's elite and two of its plain fights, open on its board. */
function eliteBoard(act: number): GameState {
  const a = game.content.acts[act - 1]!;
  return boardOf(act, [a.pool[0]!, a.elites[0]!, a.pool[1]!]);
}

/** A page as the shell renders it over delve's client, at a window size. */
function render(s: GameState, w = 1440, h = 900): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture({ inner: s, row: [] } satisfies DelveState);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** Each `<button>` in markup that carries every attribute given, with what it holds. */
function buttonsWith(markup: string, attrs: Readonly<Record<string, string>>): string[] {
  const out: string[] = [];
  for (const m of markup.matchAll(/<button\b[^>]*>/g)) {
    if (!Object.entries(attrs).every(([k, v]) => m[0].includes(`${k}="${v}"`))) continue;
    const end = markup.indexOf("</button>", m.index);
    out.push(markup.slice(m.index, end));
  }
  return out;
}

/** The opening tags in markup that carry an attribute, with any value. */
const tagsWithAttr = (markup: string, attr: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(` ${attr}="`));

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

describe("the run layer", () => {
  it("has one cell for each lead the board offers, and one for walking on when none is left", () => {
    const o = obsOf(board);
    const follows = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "follow");
    expect(follows.length).toBeGreaterThan(0);
    const cells = cellsOf(o, o.legal);
    expect(cells.map((c) => c.key as string).sort()).toEqual(keysOf(follows));
    expect(new Set(cells.map((c) => c.place.col)).size).toBe(cells.length);
    // No lead left: the board offers walking on (the chassis's rule 111), and the row has that one cell.
    const empty = obsOf({ ...board, run: { ...board.run, leads: [] } });
    const walk = empty.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "walkBeat");
    expect(walk).toHaveLength(1);
    const on = cellsOf(empty, empty.legal);
    expect(on.map((c) => [c.key, c.place.kind])).toEqual([[walk[0]!.key, "on"]]);
  });

  it("digs the cell a step took, and no cell for the forge", () => {
    const o = obsOf(board);
    for (const c of cellsOf(o, o.legal)) expect(dugOf(o, c.key, [])).toEqual({ col: c.place.col, what: c.place.kind });
    for (const f of forgeOffers(o, o.legal)) expect(dugOf(o, f.key, [])).toBeNull();
  });

  // T7 r9 p1 fixer, 2026-12-11 (looker-rules 6, looker-first-timer F2): the ways stood in the middle of the layer
  // whatever column Wren had dug, so the cells dug ran down columns 4, 3, 5 and 3 and did not touch. The ways stand round
  // the column she dug, held inside the layer, and the cell a step digs is the one the page drew.
  it("puts a row's ways round the column Wren dug, so the way taken touches the cell above", () => {
    const later = obsOf({ ...eliteBoard(1), run: { ...eliteBoard(1).run, day: 4 } });
    const n = cellsOf(later, later.legal).length;
    expect(n).toBe(3);
    for (let here = 0; here < COLS; here++) {
      const dug: Dug[] = [
        { col: 2, what: "fight" },
        { col: here, what: "fight" },
      ];
      const open = layerOf(modelOf(later, dug)).open.map((c) => c.place.col);
      // Her own column is among them, and every way stands in the layer, as near her as the layer leaves room.
      expect(open, `Wren in column ${here}`).toContain(here);
      expect(open.every((c) => c >= 0 && c < COLS)).toBe(true);
      if (here >= 1 && here <= COLS - 2) expect(open.every((c) => Math.abs(c - here) <= 1), `Wren in column ${here}: ${open}`).toBe(true);
      // The step's dug cell is the one the page drew.
      for (const c of layerOf(modelOf(later, dug)).open) expect(dugOf(later, c.key, dug)?.col).toBe(c.place.col);
    }
    // Dug down the right-hand way from the middle, the next row's ways are under her and beside her.
    const right = Math.max(...cellsOf(later, later.legal).map((c) => c.place.col));
    const next = layerOf(modelOf(later, [{ col: 2, what: "fight" }, { col: right, what: "fight" }])).open.map((c) => c.place.col);
    expect(next.every((c) => Math.abs(c - right) <= 1)).toBe(true);
  });

  it("holds this act's rows only: the cold open on top, then the rows dug since", () => {
    const o = obsOf(board);
    const day = o.inner.run.day;
    // Rows dug in an act before this one stay in the slice; on this act's first board day none of them is drawn.
    const before: Dug[] = [
      { col: 0, what: "fight" },
      { col: 4, what: "elite" },
      { col: 1, what: "on" },
    ];
    const layer = layerOf(modelOf(o, before));
    expect(layer.passed).toHaveLength(day - 1);
    expect(layer.passed.map((c) => c.col).slice(1)).toEqual(before.slice(before.length - (day - 2)).map((d) => d.col));
    const later = obsOf({ ...board, run: { ...board.run, day: 4 } });
    expect(layerOf(modelOf(later, before)).passed.map((c) => [c.col, c.kind])).toEqual([
      [2, "fight"],
      [4, "elite"],
      [1, "on"],
    ]);
  });

  it("gives every legal action of the board a control", () => {
    const m = modelOf(obsOf(board));
    const { layer, forge, rest } = runParts(m);
    expect(forge.length).toBeGreaterThan(0);
    expect(rest).toEqual([]);
    expect([...layer.open.map((c) => c.key as string), ...forge.map((f) => f.key as string)].sort()).toEqual(keysOf(m.legal));
  });

  it("draws a control for every legal action of a run page, at each size of the grid", () => {
    for (const s of [board, eliteBoard(1), eliteBoard(3)]) {
      const o = obsOf(s);
      for (const [w, h] of SIZE_GRID) {
        const page = render(s, w, h);
        expect(page, `${w}x${h}`).toContain('data-region="run"');
        for (const l of o.legal) expect(page, `${w}x${h}: ${l.key}`).toContain(`data-action-key="${html(l.key)}"`);
      }
    }
  });

  it("names each fight's foes as a person would say them", () => {
    for (const c of CASES) {
      const line = foesOf(c.id);
      expect(line, c.name).toMatch(/^[A-Z].*\.$/);
      expect(line, c.name).not.toMatch(/\bx\d/);
    }
    expect(foesOf(CASES[0]!.id)).toBe("Two Starving Wolves, then one more.");
  });

  // Ask T4-pack-names (2026-12-11): King's Folk is already plural, so three of them read "three King's Folks".
  it("counts the King's Folk as the plural they are", () => {
    const folk = CASES.filter((c) => c.enemies.some((e) => game.content.enemies[e.enemy]?.name === "King's Folk"));
    expect(folk.length).toBeGreaterThan(0);
    for (const c of folk) expect(foesOf(c.id), c.name).not.toMatch(/Folks|a King's Folk/);
    expect(foesOf(fightId(15))).toMatch(/^Three of the King's Folk/);
    expect(foesOf(fightId(18))).toContain("two of the King's Folk");
  });
});

describe("the run page as the place it is", () => {
  // B5.24-harder-shown and LN46 (the owner, 2026-12-10: "I don't know what the hard fight is"): the harder way is marked
  // harder and shows what it pays before it is taken; a plain way shows neither.
  it("marks the harder way with the game's word for an elite, Harder and every word it pays; a plain way with neither", () => {
    for (const act of [1, 2, 3]) {
      const s = eliteBoard(act);
      const o = obsOf(s);
      const cells = cellsOf(o, o.legal);
      const elite = cells.filter((c) => c.place.kind === "elite");
      expect(elite, `act ${act}`).toHaveLength(1);
      // What the harder way pays beyond the plain ways beside it, as the harness reads it (screen.harder-way).
      const caseOf = (key: string): CaseId => {
        const l = o.legal.find((x) => x.key === key)!.action;
        if (l.t !== "inner" || l.action.t !== "follow") throw new Error(key);
        const t = game.content.leads[l.action.lead]!.target;
        if (t.kind !== "case") throw new Error(key);
        return t.case;
      };
      const words = (key: string): string[] => payWords(game, payOf(game, game.content.cases[caseOf(key)]!));
      const plainWords = new Set(cells.filter((c) => c.place.kind !== "elite").flatMap((c) => words(c.key)));
      // Its ore first (LN117 (1), 2026-12-11, the maintainer), as the harness reads the course's own pay (LN118: core
      // `Mechanic.pays`), then what the harness reads it to pay beyond the plain ways.
      const ore = harderPay(game, caseOf(elite[0]!.key))!;
      expect(ore, `act ${act}`).not.toBeNull();
      const oreWords = harderPayWords(ore);
      const beyond = words(elite[0]!.key).filter((w) => !plainWords.has(w));
      expect(beyond, `act ${act}: the harness reads the ore`).toContain(oreWords);
      expect(elite[0]!.place.pays.map((p) => p.word), `act ${act}`).toEqual([String(ore.n), ...beyond.filter((w) => w !== oreWords)]);
      // T7 r11 fixer, 2026-12-11 (looker-first-timer F4): the ore's glyph wears its metal's ink, as the bar's does; the
      // Thing in the Lake's lake-iron wore bluesilver's.
      expect(elite[0]!.place.pays[0], `act ${act}`).toMatchObject({ glyph: "ore", metal: ore.metal });
      // The way's tooltip says the ore with its metal: "Win it for 3 bluesilver ore on top of what you dig".
      expect(elite[0]!.place.tip.line, `act ${act}`).toContain(`Win it for ${harderPayWords(ore)} on top of what you dig`);
      for (const [w, h] of SIZE_GRID) {
        const page = render(s, w, h);
        const harder = buttonsWith(page, { "data-way": "elite" });
        expect(harder, `act ${act}, ${w}x${h}`).toHaveLength(1);
        expect(harder[0]).toContain(`data-action-key="${html(elite[0]!.key)}"`);
        expect(harder[0]).toContain(`>${HARDER}<`);
        expect(harder[0], `act ${act}: the ore's tag`).toContain(`data-pay="${ore.n}"`);
        expect(harder[0], `act ${act}: the ore's number`).toContain(`+${ore.n}`);
        const tag = harder[0]!.slice(harder[0]!.indexOf(`data-pay="${ore.n}"`));
        expect(tag.slice(0, tag.indexOf(">")), `act ${act}: the ore's ink`).toContain(`--ore-fill:${metalInk(ore.metal)}`);
        // Its label says what its face draws by marks (LN118: the pay's words are its tile's, label's or tooltip's).
        expect(harder[0], `act ${act}: its label`).toContain(`aria-label="${html(`${elite[0]!.place.tip.title}, a harder fight for ${oreWords}`)}"`);
        for (const word of beyond.filter((w) => w !== oreWords)) expect(harder[0], `act ${act}: ${word}`).toContain(html(word));
        // Its words as a reader of the page joins its text (the walker's textContent): "Harder" and each pay word apart,
        // never run together ("HarderThe shield-bearer's shield" lost "the").
        const text = harder[0]!.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'").replaceAll("&amp;", "&").toLowerCase();
        const said = new Set(text.split(/[^\p{L}\p{N}]+/u));
        for (const word of [HARDER, String(ore.n), ...beyond.filter((w) => w !== oreWords)]) for (const x of word.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((y) => y !== "")) expect(said, `act ${act}: "${x}" in "${text}"`).toContain(x);
        const plain = buttonsWith(page, { "data-move-on": "dig" }).filter((b) => !b.includes('data-way="elite"'));
        expect(plain.length, `act ${act}`).toBe(cells.length - 1);
        for (const b of plain) {
          expect(b).not.toContain(HARDER);
          expect(b).not.toMatch(/="elite"/);
          expect(b).not.toContain("data-pay=");
        }
      }
    }
    // The Shield-bearer pays a named thing beyond the Old Country's plain fights: it is drawn on its way.
    const third = cellsOf(obsOf(eliteBoard(3)), obsOf(eliteBoard(3)).legal).find((c) => c.place.kind === "elite")!;
    expect(third.place.pays.length).toBeGreaterThan(1);
    expect(third.place.tip.line.toLowerCase()).toContain(third.place.pays[1]!.word.toLowerCase());
  });

  // LN46 (the owner: "Show that the side walls are all blocked off"): the row being dug is its ways on and shut rock.
  it("draws every other face of the row being dug as shut rock, with no control", () => {
    for (const s of [board, eliteBoard(2)]) {
      const o = obsOf(s);
      const open = cellsOf(o, o.legal).length;
      const page = render(s, 1024, 768);
      const shut = tagsWithAttr(page, "data-cell").filter((t) => t.includes('data-cell="shut"'));
      expect(shut).toHaveLength(Math.max(COLS, open) + 2 * EDGE - open);
      for (const t of shut) {
        expect(t.startsWith("<button")).toBe(false);
        expect(t).not.toContain("data-action-key");
      }
      // Nor inside one: every button opened before a shut face is closed before it.
      for (const m of page.matchAll(/data-cell="shut"/g)) {
        const before = page.slice(0, m.index);
        expect(before.lastIndexOf("<button")).toBeLessThan(before.lastIndexOf("</button>") + 1);
      }
    }
  });

  it("shows where Wren stands: once, in the last row dug", () => {
    for (const day of [2, 4]) {
      const s = { ...board, run: { ...board.run, day } };
      const page = render(s);
      expect(tagsWithAttr(page, "data-here"), `day ${day}`).toHaveLength(1);
      expect(tagsWithAttr(page, "data-cell").filter((t) => t.includes('data-cell="dug"')), `day ${day}`).toHaveLength(day - 1);
    }
  });

  // screen.map-shows-ahead: a page that draws a map's stops while the game declares no map fails; delve declares none.
  it("draws over the run's section and names no stop or path of a map", () => {
    expect(game.content.map).toBeUndefined();
    const page = render(eliteBoard(1));
    expect(page).toContain('data-art="bg/run"');
    expect(page).not.toMatch(/data-stop=|data-stop-kind=|data-path=/);
  });

  // T7 r9 p1 fixer, 2026-12-11 (looker-screen 9; B5.27-run-page): the run page has one section picture, the meadow's,
  // and the King's Stair's page drew the meadow's house over its layer. Below the meadow its sky, turf and house are
  // covered by the act's own rock, a stand-in until the art run builds a section for each act.
  it("draws no meadow house over a layer below the meadow", () => {
    expect(render(eliteBoard(1))).not.toContain("data-section-cover");
    for (const act of [2, 3]) {
      const cover = tagsWithAttr(render(eliteBoard(act)), "data-section-cover");
      expect(cover, `act ${act}`).toHaveLength(1);
      expect(cover[0]).toContain(`background:${coverOf(act)}`);
    }
    expect(coverOf(2)).not.toBe(coverOf(3));
  });

  // T7 r11 fixer, 2026-12-11 (looker-screen 9): at a layer's edge a way stands two columns off Wren, and once taken the dug
  // path was drawn as a jump: the cell dug at row 3, column 2, and Wren at row 4, column 4. The tunnel goes through.
  it("draws the tunnel through to a cell dug two columns off the one above it", () => {
    expect(passageOf(2, 4)).toEqual([3]);
    expect(passageOf(4, 1)).toEqual([3, 2]);
    expect(passageOf(2, 3)).toEqual([]);
    expect(passageOf(null, 4)).toEqual([]);
    const cell = { kind: "fight" as const, glyph: "fight" as const, tip: { title: "Dug", line: "You fought your way through here." }, col: 2, pays: [] };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const grid = (cols: readonly number[]) =>
      renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(DigGrid, { layer: { passed: cols.map((col) => ({ ...cell, col })), open: [] }, act: 2, rows: 6, size: 40 })));
    const rowsOf = (page: string) => page.split('class="row"').slice(1);
    const jumped = rowsOf(grid([2, 2, 4]));
    expect(jumped[1]).not.toContain('data-cell="passage"');
    expect((jumped[2]!.match(/data-cell="passage"/g) ?? []).length).toBe(1);
    // The passage stands between the two: the row reads rock, rock, rock, passage, Wren (with the edge's rock first).
    const order = [...jumped[2]!.matchAll(/data-cell="(passage|dug)"/g)].map((m) => m[1]);
    expect(order).toEqual(["passage", "dug"]);
    expect(grid([2, 3, 2])).not.toContain('data-cell="passage"');
  });

  // T7 r11 fixer, 2026-12-11 (looker-first-timer F2): on Act 2's run page at 1440 by 900 the meadow's green turf showed
  // at the right beside the King's Stair's layer (x 860 to 1180, y 450 to 495): the cover stopped at the layer's top, and
  // the section's turf runs lower than that at its right. The cover reaches the turf's foot.
  it("covers the meadow's turf to its foot beside a layer below the meadow", () => {
    for (const act of [2, 3])
      for (const [w, h] of [
        [1440, 900],
        [1024, 768],
      ] as const) {
        const page = render(eliteBoard(act), w, h);
        const art = tagsWithAttr(page, "data-art").find((t) => t.includes('data-art="bg/run"'))!;
        const px = (tag: string, prop: string): number => Number(new RegExp(`(?:^|;)${prop}:(-?[\\d.]+)(?:px)?(?:;|$)`).exec(/ style="([^"]*)"/.exec(tag)?.[1] ?? "")?.[1] ?? NaN);
        const k = px(art, "width") / SECTION.plate.w;
        const turf = px(art, "top") + SECTION.turfFoot * k;
        const cover = tagsWithAttr(page, "data-section-cover")[0]!;
        expect(Number.isFinite(turf), `act ${act} at ${w}x${h}: the section's place`).toBe(true);
        expect(px(cover, "height"), `act ${act} at ${w}x${h}`).toBeGreaterThanOrEqual(turf);
      }
  });

  // T7 r9 p1 fixer, 2026-12-11 (looker-first-timer F9): with Names on, the ways were pictures with no word but the
  // harder one's "Harder", though Names says it writes each symbol's name under it.
  it("writes each plain way's kind under it with Names on, and none with Names off", () => {
    const named = (labels: boolean): string => {
      const b = boxFor({ w: 1024, h: 768 });
      if (!b.ok) throw new Error("no box");
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant", labels });
      store.loadFixture({ inner: eliteBoard(1), row: [] } satisfies DelveState);
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
    };
    const plain = cellsOf(obsOf(eliteBoard(1)), obsOf(eliteBoard(1)).legal).filter((c) => c.place.kind !== "elite");
    expect(plain.length).toBeGreaterThan(0);
    for (const c of plain) {
      const at = named(true).indexOf(`data-control="cell-${c.place.col}"`);
      const cell = named(true).slice(at, named(true).indexOf("</button>", at));
      expect(cell, `way ${c.place.col}`).toContain(`data-label-of="${c.place.glyph}"`);
    }
    expect(named(false)).not.toMatch(/data-label-of="(fight|on)"/);
  });

  // T4-pack-names: nothing on the run page is the old story's.
  it("names no place or foe of the old story", () => {
    for (const act of [1, 2, 3]) {
      const page = render(eliteBoard(act));
      expect(page, `act ${act}`).not.toMatch(/\b(Fell|Salt|Noon|Stowe|Household|Noonm[ae]n|Maren|Hungry|splinter)\b|the sun\b/);
    }
  });

  // The section covers the page under the bar, as a fight's plate covers its stage (B5.27-run-page; T7 r9 integrator,
  // 2026-12-11: drawn as a picture in a column, the run page read 34% strong colour against the style's own 71%). The
  // window the layer is cut into stands inside the page, clear of the forge at its right, with the layer's middle column
  // under the section's shaft, at every size of the grid (screen.clipping).
  it("covers the page with the section, its window under the shaft and clear of the forge, at every size of the grid", () => {
    const rows = game.content.economy.daysPerAct;
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const room = { w: b.box.size.w, h: b.box.size.h - BAR };
      const f = runForge(room, rows);
      const fit = sectionFit(room, rows, COLS, f.clear);
      const p = fit.plate;
      const win = fit.window;
      const at = `${w}x${h}`;
      expect(p.x, at).toBeLessThanOrEqual(0);
      expect(p.y, at).toBeLessThanOrEqual(0);
      expect(p.x + p.w, at).toBeGreaterThanOrEqual(room.w);
      expect(p.y + p.h, at).toBeGreaterThanOrEqual(room.h);
      expect(win.x, at).toBeGreaterThanOrEqual(16);
      expect(win.x + win.w, at).toBeLessThanOrEqual(room.w - f.clear);
      expect(win.y + win.h, at).toBeLessThanOrEqual(room.h);
      expect(win.cols).toBe(COLS + 2 * EDGE);
      expect(fit.cell, at).toBeGreaterThanOrEqual(40);
      expect(Math.abs(win.x + win.w / 2 - (p.x + SECTION.shaft * fit.k)), at).toBeLessThanOrEqual(1);
    }
  });
});

describe("the reward", () => {
  it("gives every legal action a control: each card, skip, each forge offer", () => {
    const m = modelOf(reward);
    const { cards, skip, forge, rest } = rewardParts(m);
    expect(cards.length).toBeGreaterThan(0);
    expect(skip).not.toBeNull();
    expect(forge.length).toBeGreaterThan(0);
    expect(rest).toEqual([]);
    const drawn = [...cards.map((c) => c.key), skip, ...forge.map((f) => f.key)].map((k) => k as string).sort();
    expect(drawn).toEqual(keysOf(m.legal));
  });

  it("gives each relic offered its take's control, as the client template draws it", () => {
    const s = reward.inner.screen;
    if (s.view !== "reward") throw new Error("not a reward");
    const options = [
      { relic: "delve_relic_a" as RelicId, name: "A Horn", text: "Foes start with less Guard." },
      { relic: "delve_relic_b" as RelicId, name: "A Keystone", text: "Your walls start mended." },
    ];
    const legal: Legal<Shape>[] = options.map((r) => ({ key: `takeRelic:${r.relic}` as ActionKey, action: { t: "inner", action: { t: "takeRelic", relic: r.relic } } }));
    const o: DelveObs = { ...reward, inner: { ...reward.inner, screen: { ...s, hub: [], choice: { choice: "bossRelic", options } } }, legal };
    const { cards, relics, skip, rest } = rewardParts(modelOf(o));
    expect(cards).toEqual([]);
    expect(skip).toBeNull();
    expect(rest).toEqual([]);
    expect(relics.map((r) => [r.relic, r.key])).toEqual(options.map((r) => [r.relic, `takeRelic:${r.relic}`]));
  });

  it("reads every forge offer as a card of the deck with a price in ore", () => {
    for (const f of forgeOffers(reward, reward.legal)) {
      expect(f.card, f.hub.name).not.toBeNull();
      expect(f.ore, f.hub.price).not.toBeNull();
      expect(reward.inner.run.deck.some((c) => c.uid === f.card!.uid)).toBe(true);
      expect(f.ore!.n).toBeGreaterThan(0);
    }
  });
});

describe("the ore on the run bar", () => {
  // The voxel packet's ladder (section 7): each metal's ore is its own ink, the skin's for that metal by its name.
  it("fills each metal's nugget with the skin's ink for that metal", () => {
    expect([2, 3, 4].map(metalInk)).toEqual(["var(--game-metal-bluesilver)", "var(--game-metal-lake-iron)", "var(--game-metal-roots-metal)"]);
  });
});
