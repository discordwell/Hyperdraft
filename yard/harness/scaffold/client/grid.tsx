// The run layer as a grid in cross-section (packages/shell/src/game.ts `Views.run`): the rows already dug above, the
// row being dug, solid ground below. The grid draws the run layer's state as `Views.layer` reads it (`layerOf`), and
// nothing else: the rows dug are its `passed` places, the row being dug its `open` ones, each the legal action that
// digs it. Here each legal action of the chassis's run layer is one cell: a lead is a fight, a day off is a rest or a
// find (the Fence's goods, Study's lesson), and walking the beat digs on to the next row. The chassis has no run layer
// of its own, so the rows dug are kept in the slice (slice.tsx `kept`). A game's T7 fills `layerOf` from its engine's run
// layer, and keeps the grid. A cell is a glyph and at most a number; its words are its tooltip (the owner, BRIEF 5.4).

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { behindCount, mapWithBehind } from "./behind.ts";
import type { Cell, CellKind, Dug, Model, Shape } from "./engine.tsx";

/** The grid's width in cells, at least: a row with more cells than this is as wide as its cells. */
export const COLS = 5;
/** Rows dug drawn above the row being dug, and solid rows drawn below it. */
const ABOVE = 2;
const BELOW = 1;
const SIZE = 104;
const GAP = 8;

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

/**
 * What lies ahead in the act (BRIEF 5.27, the owner's golden rule): each day to come whose fight the rules fix, the
 * boss's last, by its glyph, its day and its fight's name, so a route through the act can be planned from the board.
 */
export function AheadRow(props: { readonly ahead: NonNullable<RunLayer<Cell>["ahead"]> }) {
  const glyph = (kind: string): string => (kind === "boss" ? "last" : kind === "harder" ? "elite" : "hit");
  return (
    <div data-region="ahead" className="row" style={{ gap: 18, justifyContent: "center", flexWrap: "wrap" }}>
      {props.ahead.days.map((d) => (
        <span key={`${d.day}-${d.kind}`} className="row" style={{ gap: 6, alignItems: "center", fontSize: "var(--fs-md)" }}>
          <Glyph name={glyph(d.kind)} size={24} />
          <span>
            Day {d.day}: {d.name}
          </span>
        </span>
      ))}
    </div>
  );
}

/** A map's stops open now, each by the legal action that goes there. */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "travel" ? [[l.action.stop, l.key] as const] : [])));
}

/**
 * Each kind of the game's map drawn by a glyph of the template's, by what the chassis does there: a fight, a harder
 * fight, a rest, a study, the shop, a prize, an event; the act's last fight and a stop hidden on purpose have their own.
 */
export function mapGlyphs(): Readonly<Record<string, string>> {
  const kinds = game.content.map?.kinds ?? {};
  const of = Object.entries(kinds).map(([k, d]) => [k, d.does.does === "fight" ? (d.does.tier === "elite" ? "elite" : "hit") : d.does.does === "fence" ? "gold" : d.does.does === "study" ? "upgrade" : d.does.does === "prize" ? "prize" : d.does.does === "event" ? "event" : "rest"] as const);
  return { ...Object.fromEntries(of), [LAST_STOP]: "last", [UNKNOWN_STOP]: "unknown" };
}

const cellBox = (extra: CSSProperties = {}): CSSProperties => ({ width: SIZE, height: SIZE, minWidth: 0, minHeight: 0, padding: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, borderRadius: 4, ...extra });

/** Ground not dug: a solid block, a step darker the deeper it is. */
function Solid(props: { readonly deep: boolean }) {
  return <div aria-hidden="true" data-cell="solid" style={cellBox({ background: props.deep ? "var(--game-deep)" : "var(--game-block)", boxShadow: "inset 0 -6px 0 var(--game-deep)" })} />;
}

/** A cell already dug: hollow, with what it held drawn faint. */
function Hollow(props: { readonly cell: Cell }) {
  const tip = useTip(props.cell.tip);
  return (
    <div {...tip} role="img" aria-label="Dug" data-cell="dug" style={cellBox({ background: "var(--game-hollow)", color: "var(--line)", opacity: 0.7 })}>
      <Glyph name={props.cell.glyph} size={30} />
    </div>
  );
}

/** A cell of the row being dug: a button that takes its action. */
function OpenCell(props: { readonly open: Open }) {
  const c = props.open.place;
  const tip = useTip(c.tip);
  return (
    <ActionButton actionKey={props.open.key} tip={tip} moveOn={c.kind === "fight" ? "dig" : undefined} control={`cell-${c.col}`} style={cellBox({ background: "var(--game-lit)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", textTransform: "none" })}>
      <Glyph name={c.glyph} size={40} />
      {c.n !== null && (
        <span className="display" data-value-of="rest-heal" style={{ fontSize: "var(--fs-xl)" }}>
          {c.n}
        </span>
      )}
    </ActionButton>
  );
}

/** The grid: the last rows dug, the row being dug and the ground below, centred in the page's body. */
export function DigGrid(props: { readonly layer: RunLayer<Cell> }) {
  const cells = props.layer.open;
  const width = Math.max(COLS, cells.length);
  const above = props.layer.passed.slice(-ABOVE);
  const row = (key: string, children: (col: number) => ReactNode) => (
    <div key={key} className="row" style={{ gap: GAP }}>
      {Array.from({ length: width }, (_, col) => children(col))}
    </div>
  );
  return (
    <div data-region="grid" className="col" style={{ gap: GAP, alignItems: "center" }}>
      {above.map((d, i) => row(`above-${i}`, (col) => (col === d.col ? <Hollow key={col} cell={d} /> : <Solid key={col} deep={false} />)))}
      {row("dig", (col) => {
        const c = cells.find((x) => x.place.col === col);
        return c === undefined ? <Solid key={col} deep={false} /> : <OpenCell key={col} open={c} />;
      })}
      {Array.from({ length: BELOW }, (_, i) => row(`below-${i}`, (col) => <Solid key={col} deep />))}
    </div>
  );
}
