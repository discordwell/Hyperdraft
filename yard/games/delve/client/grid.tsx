// The run layer between fights (packages/shell/src/game.ts `Views.run`, `Views.layer`): the act's layer of ground in
// cross-section, a row a day, dug down from the cold open at the top to the boss at the bottom. The pack has no run layer
// of its own yet (the story's tunnels and house are A1's, LN28), so the grid draws the chassis's board as rows: each lead
// the board offers is a fight cell (an elite's harder), and with no lead left, walking the beat digs on into the act's
// street fight. The rows dug are kept in the slice (slice.tsx `onStep` through `dugOf`, kept over a reload). A cell is a
// picture in a block; its words are its tooltip (the owner, BRIEF 5.4).
//
// Round 9 (the pages unit, 2026-12-11; B5.27-run-page, LN46): the page is the place. The layer is drawn over the voxel
// run's section (`RUN_ART`, the final `bg.run.section`: the house on the meadow, its shaft going down), as a window cut
// into the section's face under the house, the shaft's top under the hole by the door. In it Wren stands where she has
// dug to, the ways on are ringed faces with what waits behind each, every other face of that row is shut rock, and the
// harder way is ringed in rose, marked "Harder" and shows what it pays (B5.24-harder-shown).

import type { CSSProperties, ReactNode } from "react";
import { Fragment } from "react";
import type { CaseDef, CaseId, LeadId } from "../../../packages/core/src/index.ts";
import { wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, Drawn, Legal, RunLayer, Size } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph, useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { payOf, payWords } from "../../../packages/sim/src/fight-pay.ts";
import { game } from "../content/index.ts";
import { harderPay } from "../mechanics/course/forge.ts";
import { metalInk } from "./bar.tsx";
import { PLACES } from "../mechanics/types.ts";
import { art, look } from "./art.tsx";
import { RUN } from "./skin.tsx";
import type { Cell, CellKind, DelveObs, Dug, DugOf, GlyphName, Model, Pay, Place, Shape } from "./shape.tsx";
import { RUN_ART } from "./shape.tsx";

/** The layer's width in cells: the board holds at most four leads, and walking on is one cell. */
export const COLS = 5;
const MID = Math.floor(COLS / 2);
/** Shut rock drawn beside the layer's columns on each side, so the ways on stand in rock that goes on. */
export const EDGE = 1;

type Open = RunLayer<Cell>["open"][number];

const GLYPH: Readonly<Record<CellKind, GlyphName>> = { fight: "fight", elite: "elite", on: "on" };

/** The act's place: the Long Meadow, the King's Stair, the Old Country (content/fights.ts `PLACE_NAMES`). */
export const placeOfAct = (act: number): Place => PLACES[Math.min(PLACES.length, Math.max(1, act)) - 1]!;

// ---- the words of a cell, from the pack's content -------------------------------------------------------------------

const NUMBER = ["no", "one", "two", "three", "four", "five", "six"] as const;
const enemies = game.content.enemies as Readonly<Record<string, { readonly name: string; readonly role: string } | undefined>>;
const cases = game.content.cases as Readonly<Record<string, CaseDef | undefined>>;
const leads = game.content.leads as Readonly<Record<string, { readonly kind: string; readonly title: string; readonly target: { readonly kind: string; readonly case?: CaseId } } | undefined>>;

/**
 * A name that already says many (the King's Folk): a count of them is "three of the King's Folk", and one of them "one
 * of the King's Folk" (ask T4-pack-names: "three King's Folks" read wrong).
 */
const isFolk = (name: string): boolean => /Folk$/.test(name);

/** A foe's name as a count of them is said: "Starving Wolves", "Lake Eels", "Stair Watches". */
function plural(name: string): string {
  if (/man$/.test(name)) return `${name.slice(0, -3)}men`;
  if (/f$/.test(name)) return `${name.slice(0, -1)}ves`;
  if (/(ch|sh|s|x)$/.test(name)) return `${name}es`;
  return `${name}s`;
}

/** One foe as it is first named: "a Risen Stone", "an Old Eel", "The Thaw", "one of the King's Folk". */
function one(id: string): string {
  const e = enemies[id];
  const name = e?.name ?? id;
  if (name.startsWith("The ") || e?.role === "boss") return name;
  if (isFolk(name)) return `one of the ${name}`;
  return `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`;
}

/** A group of one kind: "two Starving Wolves", "three of the King's Folk". */
function counted(n: number, id: string): string {
  if (n === 1) return one(id);
  const name = enemies[id]?.name ?? id;
  const count = NUMBER[n] ?? String(n);
  return isFolk(name) ? `${count} of the ${name}` : `${count} ${plural(name)}`;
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

// ---- what a way on pays -------------------------------------------------------------------------------------------

/**
 * The words of what a fight pays that a player sees (packages/sim/src/fight-pay.ts `payWords` of its `payOf`): its
 * spendable gold, each named thing, the game's word for a power. Read from the harness's own reading of the content,
 * which `screen.harder-way` holds the page to, never a copy of its rule.
 */
function payWordsOf(c: CaseId | null): readonly string[] {
  const def = c === null ? undefined : cases[c];
  return def === undefined ? [] : payWords(game, payOf(game, def));
}

/**
 * A pay's word with its glyph: gold by its number, the game's word for a power as a card, a module's own pay (the
 * course's ore for a harder fight: core `Mechanic.pays`, LN118) by its number beside the ore's glyph in its metal's ink
 * and said with its metal, any other a thing it gives.
 */
function payOfWord(c: CaseId, word: string): Pay {
  const p = payOf(game, cases[c]!);
  if (p.goldSpent && word === String(p.gold)) return { glyph: "gold", word };
  if (word === wordsOf(game).power) return { glyph: "card", word };
  const own = p.own?.find((x) => x.words === word);
  // T7 r11 fixer (2026-12-11, LN118): the ore is the harness's reading of the course's pay, so the page draws what
  // screen.harder-way reads and the two cannot drift. It was the course's `harderPay` drawn beside that reading, which,
  // once the course said its pay, would have drawn the ore twice, once as a relic.
  if (own !== undefined) return { glyph: "ore", word: String(own.n), says: `${own.words} on top of what you dig`, ...metalOf(c) };
  return { glyph: "relic", word };
}

/** The metal a harder fight's ore is paid in (course/forge.ts `harderPay`), for its glyph's ink. */
function metalOf(c: CaseId): { readonly metal?: number } {
  const more = harderPay(game, c);
  return more === null ? {} : { metal: more.metal };
}

/** A pay as a tooltip's sentence says it: gold with its word, ore as it says itself, a thing's name with "the" in lower case mid-sentence. */
const payLine = (p: Pay): string => p.says ?? (p.glyph === "gold" ? `${p.word} gold` : p.word.replace(/^The /, "the "));

// ---- the run layer's state ---------------------------------------------------------------------------------------

type Way = Omit<Cell, "col" | "pays"> & { readonly key: ActionKey; readonly case: CaseId | null };

/**
 * The column Wren stands in: the last row of this act she dug, else the middle, under the shaft. On day `d` the last
 * `d - 2` rows kept are this act's (`layerOf`); a row a reload lost is the tunnel down the middle.
 */
export function hereOf(day: number, dug: readonly Dug[]): number {
  const rows = Math.max(0, day - 2);
  const kept = dug.slice(Math.max(0, dug.length - rows));
  return kept.at(-1)?.col ?? MID;
}

/**
 * Where a row's ways stand: round the column Wren stands in (`from`), held inside the layer, so each way on touches the
 * cell she dug or the one beside it (T7 r9 p1 fixer, 2026-12-11, looker-rules 6, looker-first-timer F2: the ways stood
 * in the middle whatever column was dug, so the tunnel jumped across columns).
 */
export function waysStart(n: number, width: number, from: number): number {
  return Math.max(0, Math.min(width - n, from - Math.floor((n - 1) / 2)));
}

/**
 * The cells of the row being dug, left to right round the column Wren stands in (`from`): one for each legal action
 * that digs it. A harder way's `pays` is what it pays beyond every plain way on the page (B5.24-harder-shown: what a
 * harder fight is worth is what it pays more than the fights beside it).
 */
export function cellsOf(o: DelveObs | null, legal: readonly Legal<Shape>[], from: number = MID): readonly Open[] {
  if (o === null || o.inner.screen.view !== "board") return [];
  const board = o.inner.screen;
  const act = o.inner.run.act;
  const ways = legal.flatMap((l): Way[] => {
    if (l.action.t !== "inner") return [];
    const a = l.action.action;
    switch (a.t) {
      case "follow": {
        const elite = leads[a.lead]?.kind === "elite";
        const title = board.leads.find((x) => x.lead === a.lead)?.title ?? leads[a.lead]?.title ?? "A fight";
        const c = caseOfLead(a.lead);
        const who = c === null ? "" : foesOf(c);
        const foe = c === null ? undefined : cases[c]?.enemies[0]?.enemy;
        const kind: CellKind = elite ? "elite" : "fight";
        return [{ key: l.key, case: c, kind, glyph: GLYPH[kind], ...(foe === undefined ? {} : { foe }), tip: { title, line: `${elite ? "A harder fight. " : ""}${who}`.trim() } }];
      }
      case "walkBeat": {
        const c = streetOf(act);
        return [{ key: l.key, case: c, kind: "on", glyph: "on", tip: { title: "Dig on", line: c === null ? "Down to the next row." : `Down to the next row. ${foesOf(c)}` } }];
      }
      default:
        return [];
    }
  });
  const plain = new Set(ways.filter((w) => w.kind !== "elite").flatMap((w) => payWordsOf(w.case)));
  const width = Math.max(COLS, ways.length);
  const start = waysStart(ways.length, width, from);
  return ways.map(({ key, case: c, ...w }, i) => {
    // Its ore first: what every harder fight pays (LN117 (1)), then what this one pays besides.
    const all = w.kind !== "elite" || c === null ? [] : payWordsOf(c).filter((x) => !plain.has(x)).map((x) => payOfWord(c, x));
    const pays = [...all.filter((p) => p.glyph === "ore"), ...all.filter((p) => p.glyph !== "ore")];
    const tip = pays.length === 0 ? w.tip : { ...w.tip, line: `${w.tip.line} Win it for ${pays.map(payLine).join(" and ")}.` };
    return { key, place: { ...w, tip, pays, col: start + i } };
  });
}

/** The cell a step took, for the row it digs (shape.tsx `DugOf`): the step's key among the cells it was picked from. */
export const dugOf: DugOf = (before, key, dug) => {
  const c = cellsOf(before, before.legal, hereOf(before.inner.run.day, dug)).find((x) => x.key === key);
  return c === undefined ? null : { col: c.place.col, what: c.place.kind };
};

const DUG_LINE: Readonly<Record<CellKind, string>> = { fight: "You fought your way through here.", elite: "You beat a harder fight here.", on: "You dug on through here." };

/** A row dug, as a cell: hollow, with what it held. */
const dugCell = (d: Dug): Cell => ({ kind: d.what, glyph: GLYPH[d.what], tip: { title: "Dug", line: DUG_LINE[d.what] }, col: d.col, pays: [] });

/** The layer's top row: the fight the act opened on, in the middle, under the shaft. */
function topCell(act: number): Cell {
  const c = coldOpenOf(act);
  return { kind: "fight", glyph: "fight", tip: { title: c === null ? "Dug" : (cases[c]?.name ?? "Dug"), line: "Where you came down." }, col: MID, pays: [] };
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
  return { passed: [topCell(act), ...[...lost, ...kept].map(dugCell)], open: cellsOf(o, o.legal, hereOf(o.inner.run.day, m.dug)) };
}

// ---- the section the layer is drawn in ----------------------------------------------------------------------------

/**
 * The voxel run section's own layout, in its pixels (`bg.run.section`, 1672 by 941, built by the style stage's
 * compose/world.py; read off the final by the pages unit, 2026-12-11): the shaft's middle, under the hole in the turf by
 * the door; the cut face under the turf, whose height the layer's rows share, so a row is one of the section's blocks
 * (72 px at six rows); and the slab's foot under the shaft, over the pale sky it floats in (825 at its left end to 882 at
 * its right, read off the final by the T7 r9 integrator, 2026-12-11). The section's own tunnel and faces are under the
 * window the page cuts there. A section built again with another layout moves these.
 */
export const SECTION = {
  plate: { w: 1672, h: 941 },
  shaft: 845,
  face: { y: 410, h: 432 },
  foot: 856,
  // The turf's lowest row, at the section's right (454 at x 1300 to 1360; 397 at its left): it runs below the face's
  // top there, so a cover cut at the face's top let the meadow's turf show beside Act 2's layer (T7 r11 fixer,
  // 2026-12-11, looker-first-timer F2; read off the final with PIL).
  turfFoot: 456,
} as const;

/** The gap between cells: the section's own seam between blocks, in its keyline. */
export const GAP = 3;

/** The section covering a room, and the layer's window in it, in the room's pixels. */
export type SectionFit = {
  /** Room pixels a section pixel takes. */
  readonly k: number;
  /** Where the whole section is drawn: it covers the room. */
  readonly plate: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  /** A cell's side. */
  readonly cell: number;
  readonly window: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly cols: number };
};

/**
 * The section covering `room`, as the stage covers a fight with its plate, its slab's foot on the room's foot: the page
 * is the place (B5.27-run-page; T7 r9 integrator, 2026-12-11: drawn as a picture in a column on the dark page, the run
 * page read 34% strong colour against the style's own run screen's 71%). The shaft stands as near the middle of what
 * `clear` leaves at the right (the forge's) as the cover allows; the face is cut into one row of cells a day.
 */
export function sectionFit(room: Size, rows: number, width: number, clear = 0): SectionFit {
  const { plate, shaft, face, foot } = SECTION;
  const k = Math.max(room.w / plate.w, room.h / foot);
  const pw = Math.round(plate.w * k);
  const ph = Math.round(plate.h * k);
  const pitch = Math.max(GAP + 8, Math.floor((face.h / Math.max(1, rows)) * k));
  const cols = width + 2 * EDGE;
  const w = cols * pitch;
  const h = Math.max(1, rows) * pitch;
  const x = Math.round(Math.min(0, Math.max(room.w - pw, (room.w - clear) / 2 - shaft * k)));
  const y = Math.round(room.h - foot * k);
  return { k, plate: { x, y, w: pw, h: ph }, cell: pitch - GAP, window: { x: Math.round(x + shaft * k - w / 2), y: Math.round(y + face.y * k), w, h, cols } };
}

// ---- the grid --------------------------------------------------------------------------------------------------------

/** A drawing made in code, at its size. */
function Drawing(props: { readonly drawn: Drawn; readonly size: Size; readonly style?: CSSProperties }) {
  return <div aria-hidden="true" style={{ width: props.size.w, height: props.size.h, flex: "none", ...props.style }} dangerouslySetInnerHTML={{ __html: props.drawn(props.size) }} />;
}

/**
 * The band of rock a row of the layer is cut in, from the top (skin.tsx `RUN`, packet section 4: "the meadow on top, two
 * rows of violet soil, two of blue stone, the caves' teal at the foot"): the same bands as the section's own face round
 * the window, so the window reads as that face cut open.
 */
const bandOf = (row: number, rows: number): number => Math.min(RUN.open.length - 1, Math.floor((row * RUN.open.length) / Math.max(1, rows)));

/**
 * A block of rock in its band: lit where the lamp reaches it (a face of the row being dug), else shut, the same ink
 * darker (packet section 4). Every block is one flat colour, a shade off its neighbour (packet section 1).
 */
const rock = (row: number, rows: number, col: number, lit: boolean): CSSProperties => ({
  background: (lit ? RUN.open : RUN.shut)[bandOf(row, rows)],
  filter: (row + col) % 2 === 0 ? undefined : "brightness(1.06)",
});

const box = (size: number, extra: CSSProperties = {}): CSSProperties => ({ position: "relative", width: size, height: size, minWidth: 0, minHeight: 0, padding: 0, flex: "none", ...extra });

const centre: CSSProperties = { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" };

/** Where a cell stands in the layer: its row from the top, its column, and the layer's depth. */
type At = { readonly row: number; readonly col: number; readonly rows: number };

/** A figure as the art run keeps it in its idle pose, or its drawn stand-in. */
function Figure(props: { readonly artKey: string; readonly size: number; readonly attrs?: Readonly<Record<string, string>> }) {
  const url = art.figure(props.artKey, "idle");
  const s = { w: props.size, h: props.size };
  if (url !== null) return <img src={url} alt="" aria-hidden="true" {...props.attrs} style={{ width: s.w, height: s.h, objectFit: "contain" }} />;
  return <Drawing drawn={art.standIn(props.artKey)} size={s} style={{ lineHeight: 0 }} />;
}

/** Ground not dug, which the lamp has not reached: a block of its band, shut. */
function Solid(props: { readonly size: number; readonly at: At }) {
  return <div aria-hidden="true" style={box(props.size, rock(props.at.row, props.at.rows, props.at.col, false))} />;
}

/** A face of the row being dug that no way goes through: a block in the light, marked shut, and no control. */
function Shut(props: { readonly size: number; readonly at: At }) {
  const tip = useTip({ title: "Solid rock", line: "There's no way through here." });
  return (
    <div {...tip} role="img" aria-label="Solid rock" data-cell="shut" style={box(props.size, rock(props.at.row, props.at.rows, props.at.col, false))}>
      <span style={{ ...centre, color: "var(--line)", opacity: 0.8 }}>
        <Glyph name="shut" size={Math.round(props.size * 0.5)} />
      </span>
    </div>
  );
}

/** A cell dug: the block taken out, lamp-lit, what it held drawn faint, its words a tooltip; Wren in the one she has dug down to. */
function Hollow(props: { readonly cell: Cell; readonly size: number; readonly here: boolean }) {
  const tip = useTip(props.here ? { title: "Wren", line: "This is as far down as you've dug." } : props.cell.tip);
  return (
    <div {...tip} role="img" aria-label={props.here ? "Wren" : props.cell.tip.title} data-cell="dug" data-here={props.here ? "" : undefined} style={box(props.size, { background: "var(--game-hollow)", color: "var(--ink)" })}>
      {props.here ? (
        <span style={{ ...centre, alignItems: "flex-end" }}>
          <Figure artKey="hero" size={Math.round(props.size * 0.96)} />
        </span>
      ) : (
        <span style={{ ...centre, opacity: 0.45 }}>
          <Glyph name={props.cell.glyph} size={Math.round(props.size * 0.36)} />
        </span>
      )}
    </div>
  );
}

/**
 * A block cut through sideways to reach a cell dug more than one column from the one above it: hollow, as the dug cell
 * it leads to is, with no mark. T7 r11 fixer (2026-12-11, looker-screen 9): at a layer's edge a way stands two columns
 * off Wren (`waysStart`), and the dug path was drawn as a jump, its tunnel broken.
 */
function Passage(props: { readonly size: number }) {
  return <div aria-hidden="true" data-cell="passage" style={box(props.size, { background: "var(--game-hollow)" })} />;
}

/** The columns a row's dug cell is reached through from the row above's: those strictly between the two. */
export function passageOf(above: number | null, col: number): readonly number[] {
  if (above === null || Math.abs(col - above) <= 1) return [];
  const step = col > above ? 1 : -1;
  return Array.from({ length: Math.abs(col - above) - 1 }, (_, i) => above + step * (i + 1));
}

/** The word a harder way wears on its face (packet section 8: "Harder", with what it pays by name beside it). */
export const HARDER = "Harder";

/** A tag hung from a way's face: a word, or a pay's glyph and its word. */
export function Tag(props: { readonly glyph?: GlyphName; readonly ring: string; readonly children: ReactNode; readonly attrs?: Readonly<Record<string, string>>; readonly metal?: number | undefined }) {
  // Ore's glyph takes its metal's ink, as the bar's does (T7 r11 fixer, 2026-12-11, looker-first-timer F4).
  const ink = props.metal === undefined ? undefined : metalInk(props.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  return (
    <span className="small" {...props.attrs} style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "1px 5px", background: "var(--paper)", color: "var(--on-paper)", border: `var(--stroke-hair) solid ${props.ring}`, borderRadius: 4, whiteSpace: "nowrap", lineHeight: 1.2, ...fill }}>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={14} />}
      {props.children}
    </span>
  );
}

/**
 * A way on: a face of the row being dug, in the light, ringed, with what waits behind it, the button that digs there.
 * The harder way's ring is rose, and it carries the game's word for an elite (`data-way`, which `screen.harder-way`
 * reads), the word "Harder" and what it pays hung under its face; a plain way carries neither.
 */
function OpenCell(props: { readonly open: Open; readonly size: number; readonly at: At }) {
  const c = props.open.place;
  const tip = useTip(c.tip);
  const harder = c.kind === "elite";
  // With Names on, a plain way's kind is written under its face as "Harder" is under the harder way's: the ways were
  // pictures with no word, though Names says it writes each symbol's name (T7 r9 p1 fixer, 2026-12-11,
  // looker-first-timer F9).
  const named = useSnap().shell.settings.labels && !harder;
  const kind = useGlyphTitle(c.glyph);
  const ring = harder ? "var(--hot)" : "var(--focus)";
  const stamp = Math.round(props.size * 0.78);
  return (
    <ActionButton actionKey={props.open.key} tip={tip} moveOn="dig" control={`cell-${c.col}`} attrs={{ "data-way": c.kind }} style={box(props.size, { ...rock(props.at.row, props.at.rows, props.at.col, true), border: "none", textTransform: "none", overflow: "visible", zIndex: 1 })}>
      <span style={centre}>
        <span data-cell={c.kind} style={{ position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", width: stamp, height: stamp, boxSizing: "border-box", borderRadius: "50%", border: `3px solid ${ring}`, color: harder ? "var(--hot)" : "var(--on-paper)" }}>
          {c.foe === undefined ? <Glyph name={c.glyph} size={Math.round(stamp * 0.6)} /> : <Figure artKey={look.figureArt(c.foe)} size={Math.round(stamp * 0.8)} attrs={{ "data-cell-foe": c.foe }} />}
        </span>
      </span>
      {named && (
        <span style={{ position: "absolute", left: "50%", top: "calc(100% - 9px)", transform: "translateX(-50%)" }}>
          <Tag ring={ring} attrs={{ "data-label-of": c.glyph }}>
            {kind}
          </Tag>
        </span>
      )}
      {/* "Harder" straddles the face's foot, and what it pays hangs below it over the rock of the next row, clear of the ways beside it (the way stands over that row: its z-index). */}
      {harder && (
        <span style={{ position: "absolute", left: "50%", top: "calc(100% - 9px)", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <Tag ring={ring} attrs={{ "data-harder": "" }}>
            {HARDER}
          </Tag>
          {/* A space before each, so the way's words read "Harder +30", never "Harder+30" (a reader of its text joins them). */}
          {c.pays.map((p) => (
            <Fragment key={p.word}>
              {" "}
              <Tag glyph={p.glyph} ring={ring} metal={p.metal} attrs={{ "data-pay": p.word }}>
                {p.glyph === "gold" || p.glyph === "ore" ? `+${p.word}` : p.word}
              </Tag>
            </Fragment>
          ))}
        </span>
      )}
    </ActionButton>
  );
}

/** The bottom row's middle cell: where the act's boss waits. A picture with its words, not a control. */
function BossCell(props: { readonly act: number; readonly size: number; readonly at: At }) {
  const boss = bossOf(props.act);
  const name = boss === null ? null : (cases[boss]?.name ?? null);
  const foe = boss === null ? undefined : cases[boss]?.enemies[0]?.enemy;
  const tip = useTip({ title: "At the bottom", line: name === null ? "Something waits here." : `${name} waits here.` });
  return (
    <div {...tip} role="img" aria-label="At the bottom" data-cell="boss" style={box(props.size, rock(props.at.row, props.at.rows, props.at.col, false))}>
      <span style={{ ...centre, color: "var(--hot)" }}>{foe === undefined ? <Glyph name="elite" size={Math.round(props.size * 0.5)} /> : <Figure artKey={look.figureArt(foe)} size={Math.round(props.size * 0.86)} />}</span>
    </div>
  );
}

/**
 * The act's layer, cut open: the rows passed (the top one the cold open, Wren in the last), the row being dug (its ways
 * on, and shut rock beside them), solid ground below it, and the boss's cell in the middle of the bottom row, with a
 * column of rock beside the layer on each side. `rows` is the layer's depth, one row a day of the act.
 */
export function DigGrid(props: { readonly layer: RunLayer<Cell>; readonly act: number; readonly rows: number; readonly size: number; readonly style?: CSSProperties }) {
  const { passed, open } = props.layer;
  const width = Math.max(COLS, open.length);
  const s = props.size;
  const rows = props.rows;
  const row = (key: string, children: (col: number) => ReactNode) => (
    <div key={key} className="row" style={{ gap: GAP, flex: "none", flexWrap: "nowrap" }}>
      {Array.from({ length: width + 2 * EDGE }, (_, i) => children(i - EDGE))}
    </div>
  );
  const inLayer = (col: number): boolean => col >= 0 && col < width;
  const dig = passed.length;
  const below = Math.max(0, rows - dig - 1);
  return (
    <div data-region="grid" className="col" style={{ gap: GAP, alignItems: "center", flex: "none", ...props.style }}>
      {passed.map((d, i) => {
        const through = passageOf(i === 0 ? null : passed[i - 1]!.col, d.col);
        return row(`passed-${i}`, (col) => (col === d.col ? <Hollow key={col} cell={d} size={s} here={i === dig - 1} /> : through.includes(col) ? <Passage key={col} size={s} /> : <Solid key={col} size={s} at={{ row: i, col, rows }} />));
      })}
      {row("dig", (col) => {
        const c = inLayer(col) ? open.find((x) => x.place.col === col) : undefined;
        return c === undefined ? <Shut key={col} size={s} at={{ row: dig, col, rows }} /> : <OpenCell key={col} open={c} size={s} at={{ row: dig, col, rows }} />;
      })}
      {Array.from({ length: below }, (_, i) => {
        const at = (col: number): At => ({ row: dig + 1 + i, col, rows });
        const last = i === below - 1;
        return row(`below-${i}`, (col) => (last && col === Math.floor(width / 2) ? <BossCell key={col} act={props.act} size={s} at={at(col)} /> : <Solid key={col} size={s} at={at(col)} />));
      })}
    </div>
  );
}

/**
 * How far down the cover over the meadow's section reaches: to the turf's foot (`SECTION.turfFoot`), past the face's top
 * where the turf runs lower than it; the layer's window is drawn over it.
 */
export const coverHeight = (fit: SectionFit): number => Math.max(0, fit.window.y, Math.ceil(fit.plate.y + SECTION.turfFoot * fit.k));

/** The rock over an act's layer below the meadow: the section's own band for that depth, shut (skin.tsx `RUN`). */
export const coverOf = (act: number): string => RUN.shut[Math.min(RUN.shut.length - 1, Math.max(0, act - 1))]!;

/**
 * The run page's place: the voxel run's section (`RUN_ART`) covering `room`, and the act's layer in a window cut into
 * its face, the shaft's top under the hole by the house's door. The section's picture is a backdrop, never a control;
 * its stand-in is drawn while the art run has none.
 */
export function RunSection(props: { readonly layer: RunLayer<Cell>; readonly act: number; readonly rows: number; readonly room: Size; readonly clear: number }) {
  const width = Math.max(COLS, props.layer.open.length);
  const fit = sectionFit(props.room, props.rows, width, props.clear);
  const p = fit.plate;
  const win = fit.window;
  return (
    <div data-region="section" style={{ position: "absolute", left: 0, top: 0, width: props.room.w, height: props.room.h }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <Art artKey={RUN_ART} w={p.w} h={p.h} fit="fill" style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h }} />
        {/* Below the meadow the section's sky, turf and house are covered by the act's own rock, a stand-in until the
            art run builds a section for each act: the King's Stair's page drew the meadow's house over its layer (T7 r9 p1
            fixer, 2026-12-11, looker-screen 9; B5.27-run-page). */}
        {props.act > 1 && <div data-section-cover={props.act} style={{ position: "absolute", left: 0, right: 0, top: 0, height: coverHeight(fit), background: coverOf(props.act) }} />}
      </div>
      <DigGrid
        layer={props.layer}
        act={props.act}
        rows={props.rows}
        size={fit.cell}
        style={{ position: "absolute", left: win.x, top: win.y, width: win.w, height: win.h, boxSizing: "border-box", padding: GAP / 2, background: "var(--ink)", boxShadow: "0 0 0 var(--stroke) var(--ink)" }}
      />
    </div>
  );
}
