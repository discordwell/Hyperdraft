// The run layer as a grid in cross-section (packages/shell/src/game.ts `Views.run`): the rows already dug above, the
// row being dug, solid ground below. Each legal action of the chassis's run layer is one cell of the row being dug: a
// lead is a fight, a day off is a rest or a find (the Fence's goods, Study's lesson), and walking the beat digs on to
// the next row. A cell is a glyph and at most a number; its words are its tooltip (the owner, BRIEF 5.4). A game's T7
// keeps the grid and fills its cells from its own run layer.

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { CellKind, Dug, Shape } from "./engine.tsx";

/** The grid's width in cells, at least: a row with more cells than this is as wide as its cells. */
export const COLS = 5;
/** Rows dug drawn above the row being dug, and solid rows drawn below it. */
const ABOVE = 2;
const BELOW = 1;
const SIZE = 104;
const GAP = 8;

/** One cell of the row being dug: the legal action it takes, what it holds, and where it stands. */
export type Cell = {
  readonly key: ActionKey;
  readonly kind: CellKind;
  readonly glyph: string;
  /** A number drawn in the cell (a rest's heal), or null. */
  readonly n: number | null;
  readonly tip: { readonly title: string; readonly line: string };
  readonly col: number;
};

type Leads = typeof game.content.leads;

/** The cells of the row being dug, left to right and centred: one a legal action of the run layer. */
export function cellsOf(o: Observation | null, legal: readonly Legal<Shape>[]): readonly Cell[] {
  if (o === null || o.screen.view !== "board") return [];
  const board = o.screen;
  const cells = legal.flatMap((l): Omit<Cell, "col">[] => {
    const a = l.action;
    switch (a.t) {
      case "follow": {
        const title = board.leads.find((x) => x.lead === a.lead)?.title ?? "A fight";
        const elite = (game.content.leads as Leads)[a.lead as keyof Leads]?.kind === "elite";
        return [{ key: l.key, kind: "fight", glyph: elite ? "elite" : "hit", n: null, tip: { title, line: elite ? "A hard fight, and a better find after it." : "A fight." } }];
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
  return cells.map((c, i) => ({ ...c, col: start + i }));
}

/** The column a picked cell stands in, for the row it digs: the step's key among the cells it was picked from. */
export function dugOf(before: Observation, legal: readonly Legal<Shape>[], key: ActionKey): Dug | null {
  const c = cellsOf(before, legal).find((x) => x.key === key);
  return c === undefined ? null : { col: c.col, what: c.kind };
}

/** The rows dug above the row being dug, newest last: what this page dug, else a tunnel down the middle. */
export function rowsAbove(day: number, dug: readonly Dug[]): readonly Dug[] {
  const rows = Math.min(ABOVE, Math.max(0, day - 1));
  return Array.from({ length: rows }, (_, i) => dug[dug.length - rows + i] ?? { col: Math.floor(COLS / 2), what: "on" as const });
}

const cellBox = (extra: CSSProperties = {}): CSSProperties => ({ width: SIZE, height: SIZE, minWidth: 0, minHeight: 0, padding: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, borderRadius: 4, ...extra });

/** Ground not dug: a solid block, a step darker the deeper it is. */
function Solid(props: { readonly deep: boolean }) {
  return <div aria-hidden="true" data-cell="solid" style={cellBox({ background: props.deep ? "var(--game-deep)" : "var(--game-block)", boxShadow: "inset 0 -6px 0 var(--game-deep)" })} />;
}

/** A cell already dug: hollow, with what it held drawn faint. */
function Hollow(props: { readonly what: CellKind }) {
  const tip = useTip({ title: "Dug", line: props.what === "fight" ? "A fight was here." : props.what === "rest" ? "You rested here." : props.what === "find" ? "Something was found here." : "The way down." });
  return (
    <div {...tip} role="img" aria-label="Dug" data-cell="dug" style={cellBox({ background: "var(--game-hollow)", color: "var(--line)", opacity: 0.7 })}>
      <Glyph name={GLYPH_OF[props.what]} size={30} />
    </div>
  );
}

const GLYPH_OF: Readonly<Record<CellKind, string>> = { fight: "hit", find: "gold", rest: "rest", on: "dig" };

/** A cell of the row being dug: a button that takes its action. */
function Open(props: { readonly cell: Cell }) {
  const c = props.cell;
  const tip = useTip(c.tip);
  return (
    <ActionButton actionKey={c.key} tip={tip} moveOn={c.kind === "fight" ? "dig" : undefined} control={`cell-${c.col}`} style={cellBox({ background: "var(--game-lit)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", textTransform: "none" })}>
      <Glyph name={c.glyph} size={40} />
      {c.n !== null && (
        <span className="display" data-value-of="rest-heal" style={{ fontSize: "var(--fs-xl)" }}>
          {c.n}
        </span>
      )}
    </ActionButton>
  );
}

/** The grid: the rows dug, the row being dug and the ground below, centred in the page's body. */
export function DigGrid(props: { readonly obs: Observation; readonly legal: readonly Legal<Shape>[]; readonly dug: readonly Dug[] }) {
  const cells = cellsOf(props.obs, props.legal);
  const width = Math.max(COLS, cells.length);
  const above = rowsAbove(props.obs.run.day, props.dug);
  const row = (key: string, children: (col: number) => ReactNode) => (
    <div key={key} className="row" style={{ gap: GAP }}>
      {Array.from({ length: width }, (_, col) => children(col))}
    </div>
  );
  return (
    <div data-region="grid" className="col" style={{ gap: GAP, alignItems: "center" }}>
      {above.map((d, i) => row(`above-${i}`, (col) => (col === d.col ? <Hollow key={col} what={d.what} /> : <Solid key={col} deep={false} />)))}
      {row("dig", (col) => {
        const c = cells.find((x) => x.col === col);
        return c === undefined ? <Solid key={col} deep={false} /> : <Open key={col} cell={c} />;
      })}
      {Array.from({ length: BELOW }, (_, i) => row(`below-${i}`, (col) => <Solid key={col} deep />))}
    </div>
  );
}
