import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { game } from "../content/index.ts";
import { behindCount, mapWithBehind } from "./behind.ts";
import type { Cell, CellKind, Dug, Model, Shape } from "./engine.tsx";

export const COLS = 5;

type Leads = typeof game.content.leads;

type Open = RunLayer<Cell>["open"][number];

export function cellsOf(o: Observation | null, legal: readonly Legal<Shape>[]): readonly Open[] {
  if (o === null || o.screen.view !== "board") return [];
  const board = o.screen;
  const cells = legal.flatMap((l): (Omit<Cell, "col"> & { readonly key: ActionKey })[] => {
    const a = l.action;
    switch (a.t) {
      case "follow": {
        const lead = board.leads.find(entry => entry.lead === a.lead);
        const title = lead?.title ?? "A fight";
        const elite = (game.content.leads as Leads)[a.lead as keyof Leads]?.kind === "elite";
        return [{ key: l.key, kind: "fight", glyph: elite ? "elite" : "hit", n: null, tip: { title, line: `${lead?.text ?? ""}${elite ? " · Elite + relic" : ""}` } }];
      }
      case "offDuty":
        if (a.what === "rest") return [{ key: l.key, kind: "rest", glyph: "rest", n: board.restHeals, tip: { title: "Rest", line: `Heal ${board.restHeals}` } }];
        return [{ key: l.key, kind: "find", glyph: a.what === "fence" ? "gold" : "upgrade", n: null, tip: a.what === "fence" ? { title: "Market", line: "Buy or remove" } : { title: "Training", line: "Upgrade cards" } }];
      case "walkBeat":
        return [{ key: l.key, kind: "on", glyph: "dig", n: null, tip: { title: "Fly on", line: "Patrol the shoal." } }];
      default:
        return [];
    }
  });
  const width = Math.max(COLS, cells.length);
  const start = Math.floor((width - cells.length) / 2);
  return cells.map(({ key, ...c }, i) => ({ key, place: { ...c, col: start + i } }));
}

export function dugOf(before: Observation, legal: readonly Legal<Shape>[], key: ActionKey): Dug | null {
  const c = cellsOf(before, legal).find((x) => x.key === key);
  return c === undefined ? null : { col: c.place.col, what: c.place.kind };
}

const GLYPH_OF: Readonly<Record<CellKind, string>> = { fight: "hit", find: "gold", rest: "rest", on: "dig" };

const dugCell = (d: Dug): Cell => ({ kind: d.what, glyph: GLYPH_OF[d.what], n: null, tip: { title: "Dug", line: d.what === "fight" ? "A fight was here." : d.what === "rest" ? "You rested here." : d.what === "find" ? "Something was found here." : "The way down." }, col: d.col });

export const MARKS = { left: "left", waits: "waits" } as const;

export function BehindItem(props: { readonly o: Observation | null }) {
  const n = behindCount(game, props.o);
  if (n === null) return null;
  const last = props.o?.run.map?.kinds[LAST_STOP] ?? "last fight";
  return <BarItem glyph={MARKS.left} n={n} valueOf="left-behind" label={`Left behind ${n}`} tip={{ title: `${n} left behind`, line: `Walked past on the way. They wait at the ${last}.` }} />;
}

export function layerOf(m: Model): RunLayer<Cell> {
  const o = m.shown ?? m.obs;
  const map = o?.run.map;
  if (map !== undefined) return { passed: [], open: [], map: mapWithBehind(game, map, o ?? null) };
  const rows = Math.max(0, (o?.run.day ?? 1) - 1);
  const passed = Array.from({ length: rows }, (_, i) => dugCell(m.dug[m.dug.length - rows + i] ?? { col: Math.floor(COLS / 2), what: "on" }));
  return { passed, open: cellsOf(o, m.legal) };
}

export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "travel" ? [[l.action.stop, l.key] as const] : [])));
}

export function mapGlyphs(): Readonly<Record<string, string>> {
  const kinds = game.content.map?.kinds ?? {};
  const of = Object.entries(kinds).map(([k, d]) => [k, d.does.does === "fight" ? (d.does.tier === "elite" ? "elite" : "hit") : d.does.does === "fence" ? "gold" : d.does.does === "study" ? "upgrade" : d.does.does === "prize" ? "prize" : "rest"] as const);
  return { ...Object.fromEntries(of), [LAST_STOP]: "last", [UNKNOWN_STOP]: "unknown" };
}

export function Crossings({ layer }: { readonly layer: RunLayer<Cell> }) {
  return (
    <div data-region="grid" className="row" style={{ justifyContent: "center", gap: 14, maxWidth: 950, flexWrap: "wrap" }}>
      {layer.open.map(({ key, place }) => (
        <ActionButton key={key} actionKey={key} moveOn={place.kind === "fight" ? "dig" : undefined} control={`cell-${place.col}`}
          style={{ width: 216, minHeight: 155, padding: 14, display: "flex", flexDirection: "column", gap: 12, textTransform: "none" }}>
          <Glyph name={place.glyph} size={34} />
          <strong>{place.tip.title}</strong>
          <span style={{ fontSize: 16, lineHeight: 1.3 }}>{place.tip.line}</span>
        </ActionButton>
      ))}
    </div>
  );
}
