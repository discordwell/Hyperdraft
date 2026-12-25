// The run layer's state as the shell reads it (packages/shell/src/game.ts `Views.layer`): the act's map, drawn as roofs (roofs.tsx), and the
// count of what the route left behind. A run with no map, which this game has none of, is the starter's grid of legal actions.

import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer } from "../../../packages/shell/src/game.ts";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { game } from "../content/index.ts";
import { behindCount, mapWithBehind } from "./behind.ts";
import type { Cell, CellKind, Dug, Model, Shape } from "./engine.tsx";

/** The grid's width in cells, at least: a row with more cells than this is as wide as its cells. */
export const COLS = 5;

type Leads = typeof game.content.leads;

type Open = RunLayer<Cell>["open"][number];

/** The cells of the row being dug, left to right and centred: one a legal action of the run layer. */
export function cellsOf(o: Observation | null, legal: readonly Legal<Shape>[]): readonly Open[] {
  if (o === null || o.screen.view !== "board") return [];
  const board = o.screen;
  const cells = legal.flatMap((l): (Omit<Cell, "col"> & { readonly key: ActionKey })[] => {
    const a = l.action;
    switch (a.t) {
      case "follow": {
        // A way says what it is and what it pays where a glance at its tooltip reads it: the harder one by the game's
        // word for it (Words.eliteLead), each by its reward (screen.harder-way reads the title).
        const lead = board.leads.find((x) => x.lead === a.lead);
        const elite = lead?.harder === true || (game.content.leads as Leads)[a.lead as keyof Leads]?.kind === "elite";
        const title = `${lead?.title ?? "A fight"}${elite ? `, ${wordsOf(game).eliteLead ?? "elite"}` : ""}${lead === undefined || lead.reward === "" ? "" : `: ${lead.reward}`}`;
        return [{ key: l.key, kind: "fight", glyph: elite ? "elite" : "hit", n: null, tip: { title, line: elite ? "A harder fight, and a better find after it." : "A fight." } }];
      }
      case "offDuty":
        if (a.what === "rest") return [{ key: l.key, kind: "rest", glyph: "rest", n: board.restHeals, tip: { title: `Rest: heal ${board.restHeals}`, line: "A quiet cell to sleep in." } }];
        return [{ key: l.key, kind: "find", glyph: a.what === "fence" ? "gold" : "upgrade", n: null, tip: a.what === "fence" ? { title: "A find: goods", line: "Cards to buy with gold." } : { title: "A find: a lesson", line: "Make cards of your deck better." } }];
      case "walkBeat":
        return [{ key: l.key, kind: "on", glyph: "dig", n: null, tip: { title: "Dig on", line: "Down to the next row." } }];
      default:
        return [];
    }
  });
  const width = Math.max(COLS, cells.length);
  const start = Math.floor((width - cells.length) / 2);
  return cells.map(({ key, ...c }, i) => ({ key, place: { ...c, col: start + i } }));
}

/** The column a picked cell stands in, for the row it digs: the step's key among the cells it was picked from. */
export function dugOf(before: Observation, legal: readonly Legal<Shape>[], key: ActionKey): Dug | null {
  const c = cellsOf(before, legal).find((x) => x.key === key);
  return c === undefined ? null : { col: c.place.col, what: c.place.kind };
}

const GLYPH_OF: Readonly<Record<CellKind, string>> = { fight: "hit", find: "gold", rest: "rest", on: "dig" };

/** A row dug, as a cell: hollow, with what it held. */
const dugCell = (d: Dug): Cell => ({ kind: d.what, glyph: GLYPH_OF[d.what], n: null, tip: { title: "Dug", line: d.what === "fight" ? "A fight was here." : d.what === "rest" ? "You rested here." : d.what === "find" ? "Something was found here." : "The way down." }, col: d.col });

/** The glyphs the map draws its marks with: a stop walked past that left something, and the count where it waits. */
export const MARKS = { left: "left", waits: "waits" } as const;

/** The count of what the route left behind (behind.ts), in the run bar, with what it means when pointed at. */
export function BehindItem(props: { readonly o: Observation | null }) {
  const n = behindCount(game, props.o);
  if (n === null) return null;
  const last = props.o?.run.map?.kinds[LAST_STOP] ?? "last fight";
  return <BarItem glyph={MARKS.left} n={n} valueOf="left-behind" label={`Left behind ${n}`} tip={{ title: `${n} left behind`, line: `Walked past on the way. They wait at the ${last}.` }} />;
}

/**
 * The run layer's state (game.ts `Views.layer`): a row passed for each day gone, each the cell this player dug (kept by
 * the slice), else a tunnel down the middle; the row being dug from the legal actions.
 */
export function layerOf(m: Model): RunLayer<Cell> {
  const o = m.shown ?? m.obs;
  // A run travelled on a map (core run/map.ts): the run's map as the engine shows it is the layer's map, with what its
  // route left behind said on its stops.
  const map = o?.run.map;
  if (map !== undefined) return { passed: [], open: [], map: mapWithBehind(game, map, o ?? null) };
  const rows = Math.max(0, (o?.run.day ?? 1) - 1);
  const passed = Array.from({ length: rows }, (_, i) => dugCell(m.dug[m.dug.length - rows + i] ?? { col: Math.floor(COLS / 2), what: "on" }));
  // What lies ahead in the act, as the board's view holds it (core AheadView): the run page draws each day by name.
  const ahead = o?.screen.view === "board" ? o.screen.ahead : undefined;
  return { passed, open: cellsOf(o, m.legal), ...(ahead === undefined ? {} : { ahead }) };
}

/** A map's stops open now, each by the legal action that goes there. */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "travel" ? [[l.action.stop, l.key] as const] : [])));
}
