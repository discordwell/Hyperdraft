// The run layer between fights (packages/shell/src/game.ts `Views.run`, `Views.layer`): the act's layer of ground in
// cross-section, a row a day, dug down from the cold open at the top to the boss at the bottom. The pack has no run layer
// of its own yet (the story's tunnels, house and bread are A1's, LN28), so the grid draws the chassis's board as rows:
// each lead the board offers is a fight cell (an elite's harder), and with no lead left, walking the beat digs on into
// the act's street fight. The rows dug are kept in the slice (slice.tsx `onStep` through `dugOf`, kept over a reload).
// A cell is a glyph in a block; its words are its tooltip (the owner, BRIEF 5.4). Blocks are the look's (art.tsx
// `look.block`): the print's carved faces, the cells round the tunnel lit, the rest of the layer unread.

import type { CSSProperties, ReactNode } from "react";
import type { CaseId, LeadId } from "../../../packages/core/src/index.ts";
import type { ActionKey, Drawn, Legal, RunLayer, Size } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { PLACES } from "../mechanics/types.ts";
import { art, look } from "./art.tsx";
import type { Cell, CellKind, DelveObs, Dug, DugOf, GlyphName, Model, Place, Shape } from "./shape.tsx";

/** The grid's width in cells: the board holds at most four leads, and walking on is one cell. */
export const COLS = 5;
const MID = Math.floor(COLS / 2);

type Open = RunLayer<Cell>["open"][number];

const GLYPH: Readonly<Record<CellKind, GlyphName>> = { fight: "fight", elite: "elite", on: "on" };

/** The act's place: the Fell, the Salt, the Noon Hall. */
export const placeOfAct = (act: number): Place => PLACES[Math.min(PLACES.length, Math.max(1, act)) - 1]!;

// ---- the words of a cell, from the pack's content -------------------------------------------------------------------

const NUMBER = ["no", "one", "two", "three", "four", "five", "six"] as const;
const enemies = game.content.enemies as Readonly<Record<string, { readonly name: string; readonly role: string } | undefined>>;
const cases = game.content.cases as Readonly<Record<string, { readonly name: string; readonly enemies: readonly { readonly enemy: string }[]; readonly waves: readonly { readonly enemies: readonly { readonly enemy: string }[] }[] } | undefined>>;
const leads = game.content.leads as Readonly<Record<string, { readonly kind: string; readonly title: string; readonly target: { readonly kind: string; readonly case?: CaseId } } | undefined>>;

/** A foe's name as a count of them is said: "Starving Wolves", "Noonmen", "Stair Watches"; some stay as they are. */
function plural(name: string): string {
  if (/Hungry$/.test(name)) return name;
  if (/man$/.test(name)) return `${name.slice(0, -3)}men`;
  if (/f$/.test(name)) return `${name.slice(0, -1)}ves`;
  if (/(ch|sh|s|x)$/.test(name)) return `${name}es`;
  return `${name}s`;
}

/** One foe as it is first named: "a Risen Stone", "an Eel", "The Thaw", "Maren". */
function one(id: string): string {
  const e = enemies[id];
  const name = e?.name ?? id;
  if (name.startsWith("The ") || e?.role === "boss") return name;
  return `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;
}

/** A group of one kind: "two Starving Wolves", "three of the Household". */
function counted(n: number, id: string): string {
  if (n === 1) return one(id);
  const name = enemies[id]?.name ?? id;
  const count = NUMBER[n] ?? String(n);
  return name === "Household" ? `${count} of the Household` : `${count} ${plural(name)}`;
}

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Who a fight holds, as a person would say it: "Two Starving Wolves, then one more." */
export function foesOf(id: CaseId | string): string {
  const c = cases[id];
  if (c === undefined) return "";
  const kinds = new Map<string, number>();
  for (const s of c.enemies) kinds.set(s.enemy, (kinds.get(s.enemy) ?? 0) + 1);
  const groups = [...kinds].map(([k, n]) => counted(n, k));
  const first = groups.length <= 1 ? (groups[0] ?? "") : `${groups.slice(0, -1).join(", ")} and ${groups.at(-1)!}`;
  const wave = c.waves.flatMap((w) => w.enemies.map((s) => s.enemy));
  if (wave.length === 0) return `${capital(first)}.`;
  const more = wave.every((k) => kinds.has(k)) ? `then ${NUMBER[wave.length] ?? wave.length} more` : `then ${wave.map(one).join(" and ")}`;
  return `${capital(first)}, ${more}.`;
}

/** The case a lead plays: its one case, or null for a lead the board splits (delve's have none). */
const caseOfLead = (lead: LeadId | string): CaseId | null => {
  const t = leads[lead]?.target;
  return t?.kind === "case" ? (t.case ?? null) : null;
};

/** The act's street fight, which walking on plays (the chassis's rule 111): its one case, when it has one. */
function streetOf(act: number): CaseId | null {
  const street = game.content.acts[act - 1]?.street ?? [];
  const cs = street.flatMap((l) => {
    const c = caseOfLead(l);
    return c === null ? [] : [c];
  });
  return cs.length === 1 ? cs[0]! : null;
}

/** The act's boss fight: the case its boss falls back to (delve names no variant), or null. */
export function bossOf(act: number): CaseId | null {
  const boss = game.content.acts[act - 1]?.boss;
  return boss === undefined || boss.variants.length > 0 ? null : boss.fallback;
}

/** The fight an act opens on: the top row of its layer. */
const coldOpenOf = (act: number): CaseId | null => game.content.acts[act - 1]?.coldOpens[0] ?? null;

// ---- the run layer's state ---------------------------------------------------------------------------------------

/** The cells of the row being dug, left to right and centred: one for each legal action that digs it. */
export function cellsOf(o: DelveObs | null, legal: readonly Legal<Shape>[]): readonly Open[] {
  if (o === null || o.inner.screen.view !== "board") return [];
  const board = o.inner.screen;
  const act = o.inner.run.act;
  const cells = legal.flatMap((l): (Omit<Cell, "col"> & { readonly key: ActionKey })[] => {
    if (l.action.t !== "inner") return [];
    const a = l.action.action;
    switch (a.t) {
      case "follow": {
        const elite = leads[a.lead]?.kind === "elite";
        const title = board.leads.find((x) => x.lead === a.lead)?.title ?? leads[a.lead]?.title ?? "A fight";
        const c = caseOfLead(a.lead);
        const who = c === null ? "" : foesOf(c);
        const foe = c === null ? undefined : cases[c]?.enemies[0]?.enemy;
        return [{ key: l.key, kind: elite ? "elite" : "fight", glyph: elite ? "elite" : "fight", ...(foe === undefined ? {} : { foe }), tip: { title, line: `${elite ? "A hard fight. " : ""}${who}`.trim() } }];
      }
      case "walkBeat": {
        const c = streetOf(act);
        return [{ key: l.key, kind: "on", glyph: "on", tip: { title: "Dig on", line: c === null ? "Down to the next row." : `Down to the next row. ${foesOf(c)}` } }];
      }
      default:
        return [];
    }
  });
  const width = Math.max(COLS, cells.length);
  const start = Math.floor((width - cells.length) / 2);
  return cells.map(({ key, ...c }, i) => ({ key, place: { ...c, col: start + i } }));
}

/** The cell a step took, for the row it digs (shape.tsx `DugOf`): the step's key among the cells it was picked from. */
export const dugOf: DugOf = (before, key) => {
  const c = cellsOf(before, before.legal).find((x) => x.key === key);
  return c === undefined ? null : { col: c.place.col, what: c.place.kind };
};

const DUG_LINE: Readonly<Record<CellKind, string>> = { fight: "You fought your way through here.", elite: "You beat a hard fight here.", on: "You dug on through here." };

/** A row dug, as a cell: hollow, with what it held. */
const dugCell = (d: Dug): Cell => ({ kind: d.what, glyph: GLYPH[d.what], tip: { title: "Dug", line: DUG_LINE[d.what] }, col: d.col });

/** The layer's top row: the fight the act opened on, in the middle. */
function topCell(act: number): Cell {
  const c = coldOpenOf(act);
  return { kind: "fight", glyph: "fight", tip: { title: c === null ? "Dug" : (cases[c]?.name ?? "Dug"), line: "Where you came down." }, col: MID };
}

/**
 * The run layer's state (game.ts `Views.layer`): the rows of this act passed, then the row being dug. An act opens on its
 * cold open (its day 1, the layer's top row), and each board day since dug one row the slice kept, so on day `d` the
 * last `d - 2` rows kept are this act's; a row a reload lost is drawn as the tunnel down the middle. The cells are the
 * presented page's own (its observation's legal actions), so a cell stays drawn while the step that took it plays.
 */
export function layerOf(m: Model): RunLayer<Cell> {
  const o = m.shown ?? m.obs;
  if (o === null) return { passed: [], open: [] };
  const act = o.inner.run.act;
  const rows = Math.max(0, o.inner.run.day - 2);
  const kept = m.dug.slice(Math.max(0, m.dug.length - rows));
  const lost = Array.from({ length: rows - kept.length }, (): Dug => ({ col: MID, what: "fight" }));
  return { passed: [topCell(act), ...[...lost, ...kept].map(dugCell)], open: cellsOf(o, o.legal) };
}

// ---- the grid --------------------------------------------------------------------------------------------------------

/** A drawing made in code, at its size. */
function Drawing(props: { readonly drawn: Drawn; readonly size: Size; readonly style?: CSSProperties }) {
  return <div aria-hidden="true" style={{ width: props.size.w, height: props.size.h, flex: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.drawn(props.size) }} />;
}

/**
 * Ground the light does not reach (the packet's "unread"): the block printed faint over the page's ground, so it takes
 * the night's calm ink with its keylines, fainter a row deeper. Never a grey: a grey or near-black lead is the fault LN9 names.
 */
const unread = (deep: number): CSSProperties => ({ opacity: Math.max(0.22, 0.42 - 0.03 * deep) });

const box = (size: number, extra: CSSProperties = {}): CSSProperties => ({ position: "relative", width: size, height: size, minWidth: 0, minHeight: 0, padding: 0, flex: "none", ...extra });

const centre: CSSProperties = { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" };

/** Ground not dug: a block of the place, unread. */
function Solid(props: { readonly place: Place; readonly size: number; readonly deep: number }) {
  const s = { w: props.size, h: props.size };
  return <Drawing drawn={look.block({ place: props.place, face: null, frozen: false })} size={s} style={unread(props.deep)} />;
}

/** A cell dug: the block taken out, what it held drawn faint, its words a tooltip. */
function Hollow(props: { readonly cell: Cell; readonly size: number }) {
  const tip = useTip(props.cell.tip);
  return (
    <div {...tip} role="img" aria-label={props.cell.tip.title} data-cell="dug" style={box(props.size, { background: "var(--ground)", color: "var(--line)", boxShadow: "inset 0 0 0 var(--stroke-hair) var(--line)" })}>
      <span style={{ ...centre, opacity: 0.6 }}>
        <Glyph name={props.cell.glyph} size={Math.round(props.size * 0.36)} />
      </span>
    </div>
  );
}

/**
 * The foe a fight's cell shows in its stamp: its picture as the art run keeps it, or its drawn silhouette, so each fight
 * on offer looks like what waits there (T7 r7 fixer, 2026-12-10, looker-first-timer F6: three cells wore one crossed-picks
 * icon, and only a hover told the wolves from the bear).
 */
function FoeStamp(props: { readonly foe: string; readonly size: number }) {
  const key = look.figureArt(props.foe);
  const url = art.figure(key, "idle");
  const s = { w: props.size, h: props.size };
  if (url !== null) return <img src={url} alt="" aria-hidden="true" data-cell-foe={props.foe} style={{ width: s.w, height: s.h, objectFit: "contain" }} />;
  return <Drawing drawn={art.standIn(key)} size={s} style={{ lineHeight: 0 }} />;
}

/** A cell of the row being dug: a block in the light, its stamp on it, a button that takes its action. */
function OpenCell(props: { readonly open: Open; readonly place: Place; readonly size: number }) {
  const c = props.open.place;
  const tip = useTip(c.tip);
  const stamp = Math.round(props.size * 0.56);
  const foe = c.foe;
  return (
    <ActionButton actionKey={props.open.key} tip={tip} moveOn="dig" control={`cell-${c.col}`} style={box(props.size, { border: "none", background: "transparent", textTransform: "none", overflow: "visible" })}>
      <Drawing drawn={look.block({ place: props.place, face: null, frozen: false })} size={{ w: props.size, h: props.size }} style={{ position: "absolute", inset: 0 }} />
      <span style={centre}>
        <span data-cell={c.kind} style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", width: stamp, height: stamp, background: "var(--paper)", color: c.kind === "on" ? "var(--on-paper)" : "var(--hot)", border: "var(--stroke) solid currentColor" }}>
          {foe === undefined ? <Glyph name={c.glyph} size={Math.round(stamp * 0.7)} /> : <FoeStamp foe={foe} size={Math.round(stamp * 0.86)} />}
          {foe !== undefined && c.kind === "elite" && (
            <span style={{ position: "absolute", right: -Math.round(stamp * 0.18), top: -Math.round(stamp * 0.18), display: "inline-flex" }}>
              <Glyph name="elite" size={Math.round(stamp * 0.42)} />
            </span>
          )}
        </span>
      </span>
    </ActionButton>
  );
}

/** The bottom row's middle cell: where the act's boss waits. A picture with its words, not a control. */
function BossCell(props: { readonly act: number; readonly size: number; readonly place: Place }) {
  const boss = bossOf(props.act);
  const name = boss === null ? null : (cases[boss]?.name ?? null);
  const tip = useTip({ title: "At the bottom", line: name === null ? "Something waits here." : `${name} waits here.` });
  return (
    <div {...tip} role="img" aria-label="At the bottom" data-cell="boss" style={box(props.size)}>
      <Drawing drawn={look.block({ place: props.place, face: null, frozen: false })} size={{ w: props.size, h: props.size }} style={{ position: "absolute", inset: 0, ...unread(0) }} />
      <span style={{ ...centre, color: "var(--hot)" }}>
        <Glyph name="elite" size={Math.round(props.size * 0.5)} />
      </span>
    </div>
  );
}

/** The gap between cells. */
export const GAP = 6;

/**
 * The act's layer: the rows passed (the top one the cold open), the row being dug, solid ground below it, and the boss's
 * cell in the middle of the bottom row. `rows` is the layer's depth, one row a day of the act.
 */
export function DigGrid(props: { readonly layer: RunLayer<Cell>; readonly act: number; readonly rows: number; readonly size: number }) {
  const place = placeOfAct(props.act);
  const { passed, open } = props.layer;
  const width = Math.max(COLS, open.length);
  const s = props.size;
  const row = (key: string, children: (col: number) => ReactNode) => (
    <div key={key} className="row" style={{ gap: GAP, flex: "none" }}>
      {Array.from({ length: width }, (_, col) => children(col))}
    </div>
  );
  const below = Math.max(0, props.rows - passed.length - 1);
  return (
    <div data-region="grid" className="col" style={{ gap: GAP, alignItems: "center", flex: "none" }}>
      {passed.map((d, i) => row(`passed-${i}`, (col) => (col === d.col ? <Hollow key={col} cell={d} size={s} /> : <Solid key={col} place={place} size={s} deep={i} />)))}
      {row("dig", (col) => {
        const c = open.find((x) => x.place.col === col);
        return c === undefined ? <Solid key={col} place={place} size={s} deep={passed.length} /> : <OpenCell key={col} open={c} place={place} size={s} />;
      })}
      {Array.from({ length: below }, (_, i) => {
        const depth = passed.length + 1 + i;
        const last = i === below - 1;
        return row(`below-${i}`, (col) => (last && col === Math.floor(width / 2) ? <BossCell key={col} act={props.act} size={s} place={place} /> : <Solid key={col} place={place} size={s} deep={depth} />));
      })}
    </div>
  );
}
