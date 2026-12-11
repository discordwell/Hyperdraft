// The run on the Site's plan (LN21, LN22, LN23, B5.27; packet section 4): the run layer as `Views.layer` reads it, the
// act's map as the engine shows it (core run/map.ts `MapView`, the observation's `run.map`), with each stop's words in
// the game's own and what the route left behind marked on it; and the plan itself, the Site's own drawing of the floor
// off the guard post's wall, as the kept style draws it (art-runs/yard-beast/style/gloss/screens/4-the-run): slate-blue
// print on pale paper, rows 0 to 12 up the margin and columns A to G across the top, a room of each stop with the
// guards' grease-pencil mark of its kind, corridors tinted pale blue, the way taken in his chalk, the rooms open now under
// the lemon highlighter, the rooms he can no longer reach washed grey, his face pinned where he is, the course he plots
// in chalk dashes, and the key on an index card beside it.
//
// The plan is drawn here and not by the shell's RunMap, which draws every part in the skin's shared tokens (ask
// T7-plan-inks); it keeps RunMap's page contract: each stop is `data-stop` with its kind in `data-stop-kind` and its
// kind's word in its label and tooltip, each path `data-path`, each mark `data-stop-mark`, so `screen.map-shows-ahead`
// reads it as it reads RunMap. The sheet's print (its numbers, letters and title block) is a picture drawn in code, as
// the packet's plan is, so its lettering is the drawing's and not the page's words.
//
// 2026-12-10, beast LN22, the owner's golden rule: "you can see normal encounter, elite encounter, shop?, whatever your
// encounter types are. You can see that in advance and you can see the paths in advance so you can basically plot your
// way out through the act." Every stop ahead is drawn by the guards' grease-pencil mark of its kind (`mapGlyphs`), with
// its kind's word and what it holds and pays in its tooltip; only the Unknown room hides what it is, and its tooltip says
// what one may hold (T5 r4, first-timer M9: "all I entered were small fights").
// 2026-12-10, beast LN23, the owner: "This should look like an in-universe map of the SCP facility that you're plotting
// your course out on."

import type { CSSProperties } from "react";
import { useSyncExternalStore } from "react";
import type { Game, Observation, StopKindDef } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, caseSlots, mulBps } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, RunLayer } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { behindCount, mapWithBehind } from "./behind.ts";
import type { GlyphName, Model, Place, Shape } from "./shape.tsx";
import { ART, VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

type Pays = NonNullable<MapStopFacts["pays"]>;

/** The glyphs of what a route left behind (packet section 4): his chalk arrow up the sheet, and the count where it waits. */
export const MARKS = { left: "left", waits: "waits" } as const satisfies Readonly<Record<"left" | "waits", GlyphName>>;

/** The guards' mark for a kind of stop, by what a stop of it does: a cross, a ringed cross, a question mark, a crate, bunks, Ruth's page, the hatch. */
function markOf(d: StopKindDef): GlyphName {
  switch (d.does.does) {
    case "fight":
      return d.hidden === true ? "unknown" : d.does.tier === "elite" ? "hard" : "fight";
    case "prize":
      return "stores";
    case "rest":
      return "rest";
    case "study":
      return "page";
    case "fence":
      return "shop";
  }
}

/**
 * Each kind of the plan drawn by its mark (packet section 4): the spine's rooms (the cold open, the middle room, the last
 * guard post) are fights, named on the plan; the stair is the boss; a stop hidden on purpose is the question mark.
 */
export function mapGlyphs(g: Game = game): Readonly<Record<string, GlyphName>> {
  const kinds = g.content.map?.kinds ?? {};
  return { ...Object.fromEntries(Object.entries(kinds).map(([k, d]) => [k, markOf(d)] as const)), [LAST_STOP]: "boss", [UNKNOWN_STOP]: "unknown" };
}

/** A map's stops open now, each by the legal action that goes there. */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "travel" ? [[l.action.stop, l.key] as const] : [])));
}

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as const;
const word = (n: number): string => NUMBER_WORDS[n] ?? String(n);
const list = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]!}`);

/** What a stop pays, in the game's words: prize money, a trophy, a card (the core says "gold" and "a relic": asks T4-money-words, T4-relic-words). */
function payWords(p: Pays | undefined): string[] {
  if (p === undefined) return [];
  return [...(p.relic ? ["a trophy"] : []), ...(p.card ? ["a card"] : []), ...(p.gold > 0 ? [`${p.gold} prize money`] : [])];
}

/** How many things stand in a fight of a kind's rooms, fewest and most, by its cases' slots (a slot read only by a flag left out). */
function headsOf(g: Game, d: StopKindDef): { readonly least: number; readonly most: number } | null {
  if (d.does.does !== "fight" || d.does.cases === undefined) return null;
  const heads = d.does.cases.flatMap((id) => {
    const c = g.content.cases[id];
    return c === undefined ? [] : [caseSlots(c).filter((s) => s.ifFlag === undefined).length];
  });
  return heads.length === 0 ? null : { least: Math.min(...heads), most: Math.max(...heads) };
}

/** What an Unknown room may hold, said before it is reached (M9): a fight, how many things are in it, and when he finds out. */
export function unknownSays(g: Game = game): string {
  const hidden = Object.values(g.content.map?.kinds ?? {}).filter((d) => d.hidden === true);
  const sizes = hidden.flatMap((d) => {
    const h = headsOf(g, d);
    return h === null ? [] : [h];
  });
  if (sizes.length === 0 || sizes.length < hidden.length) return "you find out what's in it when you get there";
  const least = Math.min(...sizes.map((s) => s.least));
  const most = Math.max(...sizes.map((s) => s.most));
  const many = least === most ? word(least) : `${word(least)} or ${word(most)}`;
  return `a fight with ${many} ${most === 1 ? "thing" : "things"} in it; you find out which when you get there`;
}

/**
 * What a stop ahead holds and pays, in the game's words, for its tooltip after its kind's word ("Hard fight: win a
 * trophy and a card"). A stop taken or walked past says only its kind; its name, where the map gives one, says the rest.
 */
export function stopSays(o: Observation, s: MapStopFacts, g: Game = game): string {
  if (s.been !== undefined) return "";
  if (s.kind === UNKNOWN_STOP) return unknownSays(g);
  if (s.kind === LAST_STOP) {
    const last = g.content.acts.every((a) => a.act <= o.run.act);
    return last ? "the last fight; win it and the run is won" : list(payWords(s.pays)) === "" ? "the last fight of the act" : `the last fight of the act; win ${list(payWords(s.pays))}`;
  }
  const d = g.content.map?.kinds[s.kind];
  if (d === undefined) return "";
  const e = g.content.economy;
  switch (d.does.does) {
    case "fight": {
      const pay = list(payWords(s.pays));
      return pay === "" ? "" : `win ${pay}`;
    }
    case "prize":
      return `${list(payWords(s.pays))}, with no fight`;
    case "rest":
      return `sleep, and heal up to ${mulBps(o.run.maxHp, e.restHeal)}`;
    case "study":
      return `make ${word(e.studyUpgrades)} of your cards better`;
    case "fence":
      return "buy cards and trophies, or pay to take a card out";
  }
}

/** The run's map as the plan draws it: every stop's words in the game's own, and what the route left behind marked (behind.ts). */
export function planOf(o: Observation, g: Game = game): MapFacts | null {
  const map = o.run.map;
  if (map === undefined) return null;
  const said: MapFacts = { ...map, stops: map.stops.map((s) => ({ ...s, says: stopSays(o, s, g) })) };
  return mapWithBehind(g, said, o);
}

/**
 * The run layer's state (game.ts `Views.layer`): the plan as the page shows it, the stops he has stood on (oldest first),
 * and the stops he may go to now, each with the legal action that takes it. Nothing is kept in the slice: the plan is
 * the observation's.
 */
export function layerOf(m: Model): RunLayer<Place> {
  const o = m.shown ?? m.obs;
  const map = o === null ? null : planOf(o);
  if (map === null) return { passed: [], open: [] };
  const byId = new Map(map.stops.map((s) => [s.id, s] as const));
  const open = Object.entries(stopsOpen(m.legal)).flatMap(([id, key]) => {
    const place = byId.get(id);
    return place === undefined ? [] : [{ key, place }];
  });
  const passed = map.stops.filter((s) => s.been === "taken").sort((a, b) => (a.row ?? 0) - (b.row ?? 0));
  return { passed, open, map };
}

/**
 * The run bar's count of the hard rooms he walked past (behind.ts), with what it means when pointed at; nothing until
 * there is one (packet section 2: "when a hard room is left behind, his chalk arrow and the count").
 */
export function BehindItem(props: { readonly o: Observation | null }) {
  const n = behindCount(game, props.o);
  if (n === null) return null;
  return <BarItem glyph={MARKS.left} n={n} valueOf={VALUE.left} label={`Hard rooms walked past: ${n}`} tip={{ title: `Hard rooms walked past: ${n}`, line: `What was in ${n === 1 ? "it" : "them"} got out, and is waiting further on.` }} />;
}

// ---- the plan of the floor --------------------------------------------------------------------------------------------

/** The sheet's rows (the bible's 0 to 12: the guard post at the foot of the stair, the stair at the top) and columns (A to G). */
export const PLAN_ROWS = 13;
export const PLAN_COLS = 7;
/** The sheet's margins for its row numbers and column letters, in design px. */
const MARGIN = { left: 30, top: 24, right: 10, bottom: 10 } as const;
/** How wide the sheet stands against its height (the kept style's plan: about 550 by 680). */
const SHEET_ASPECT = 0.82;

/** A stop's room on the sheet, its corridor's door where a path leaves it, and its row and column centre. */
export type Room = { readonly id: string; readonly box: Rect; readonly cx: number; readonly cy: number; readonly wide: boolean };

/** The sheet in a box of `w` by `h`: the paper, the grid inside its margins, and each stop's room. */
export type Sheet = { readonly paper: Rect; readonly grid: Rect; readonly rowH: number; readonly colW: number; readonly rooms: ReadonlyMap<string, Room> };

/** A core row's place on the sheet: the bible counts the guard post at the foot as row 0, the core its first choice. */
const sheetRow = (row: number): number => row + 1;

/** The columns a row's stops stand in, left to right, as the kept plan spreads them: two at C and E, three at B, D, F, four at A, C, E, G. */
function columnsOf(n: number): readonly number[] {
  if (n <= 1) return [3];
  if (n === 2) return [2, 4];
  if (n === 3) return [1, 3, 5];
  if (n === 4) return [0, 2, 4, 6];
  return Array.from({ length: n }, (_, i) => (i * (PLAN_COLS - 1)) / (n - 1));
}

/**
 * The sheet laid in `w` by `h`: the paper as tall as the box allows at its own shape, the grid inside the margins, and
 * a room for every stop at its row and column. A room the plan names (the middle room, the last guard post: content
 * `StopKindDef.named`) standing alone in its row is wide across the middle, as the kept plan prints them; the cold
 * open and the stair are rooms of their own at D.
 */
export function sheetOf(map: MapFacts, w: number, h: number, g: Game = game): Sheet {
  const pw = Math.min(w, Math.round(h * SHEET_ASPECT));
  const paper = { x: Math.round((w - pw) / 2), y: 0, w: pw, h };
  const grid = { x: paper.x + MARGIN.left, y: paper.y + MARGIN.top, w: pw - MARGIN.left - MARGIN.right, h: h - MARGIN.top - MARGIN.bottom };
  const rowH = grid.h / PLAN_ROWS;
  const colW = grid.w / PLAN_COLS;
  const rh = Math.max(18, Math.round(rowH * 0.62));
  const rw = Math.max(26, Math.round(colW * 0.74));
  const rooms = new Map<string, Room>();
  const rows = new Map<number, MapStopFacts[]>();
  for (const s of map.stops) rows.set(s.row ?? 0, [...(rows.get(s.row ?? 0) ?? []), s]);
  for (const [row, stops] of rows) {
    const cols = columnsOf(stops.length);
    const cy = grid.y + grid.h - (sheetRow(row) + 0.5) * rowH;
    [...stops].sort((a, b) => (a.col ?? 0) - (b.col ?? 0)).forEach((s, i) => {
      const wide = stops.length === 1 && g.content.map?.kinds[s.kind]?.named === true;
      const cx = grid.x + (cols[i]! + 0.5) * colW;
      const ww = wide ? Math.round(colW * 3.4) : rw;
      rooms.set(s.id, { id: s.id, box: { x: Math.round(cx - ww / 2), y: Math.round(cy - rh / 2), w: ww, h: rh }, cx, cy, wide });
    });
  }
  return { paper, grid, rowH, colW, rooms };
}

/** The place's name on the sheet's title block, by act (story 5.2). */
const PLACES = ["The Deep Cells", "The Offices", "The Yard"] as const;

/** XML text, escaped. */
const xml = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * The sheet itself as a picture drawn in code (packet section 4): pale paper in a thin print frame held by four
 * drawing pins, row numbers 0 to 12 down the margin, columns A to G across the top, his block's guard post printed at
 * row 0, and the title block in the corner. Its lettering is the drawing's, as the kept plan's is.
 */
export function sheetSvg(sheet: Sheet, act: number): string {
  const { paper: p, grid: g, rowH, colW } = sheet;
  const w = p.w;
  const h = p.h;
  const x0 = g.x - p.x;
  const y0 = g.y - p.y;
  const font = `font-family="Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif" font-weight="600"`;
  const size = Math.max(9, Math.min(12, Math.round(rowH * 0.32)));
  const rows = Array.from({ length: PLAN_ROWS }, (_, b) => `<text x="${x0 - 8}" y="${y0 + g.h - (b + 0.5) * rowH + size / 3}" text-anchor="end" font-size="${size}" fill="${PALETTE.print}" ${font}>${b}</text>`).join("");
  const cols = Array.from({ length: PLAN_COLS }, (_, c) => `<text x="${x0 + (c + 0.5) * colW}" y="${y0 - 8}" text-anchor="middle" font-size="${size}" fill="${PALETTE.print}" ${font}>${"ABCDEFG"[c]}</text>`).join("");
  // His block's guard post at row 0, under the cold open at D; the title block in the corner beside it, its lettering
  // as large as its width lets the place's name stand.
  const foot = { x: x0 + colW * 1.9, y: y0 + g.h - rowH * 0.82, w: colW * 2.2, h: rowH * 0.64 };
  const tb = { w: Math.min(colW * 2.2, 170), h: Math.min(rowH * 1.7, 70) };
  const tbx = x0 + g.w - tb.w - 2;
  const tby = y0 + g.h - tb.h - 2;
  const pin = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="5" fill="${PALETTE.tile}" stroke="${PALETTE.ink}" stroke-width="1.5"/>`;
  const name = (PLACES[act - 1] ?? PLACES[0]).toUpperCase();
  const place = xml(name);
  const big = Math.max(7, Math.min(size + 3, Math.floor((tb.w - 14) / (0.66 * name.length))));
  const small = Math.max(7, Math.min(size - 2, big - 2));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`,
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="${PALETTE.sheet}" stroke="${PALETTE.steelDark}" stroke-width="1"/>`,
    `<rect x="${x0 - 2}" y="${y0 - 2}" width="${g.w + 4}" height="${g.h + 4}" fill="none" stroke="${PALETTE.print}" stroke-width="1.5"/>`,
    rows,
    cols,
    `<rect x="${foot.x}" y="${foot.y}" width="${foot.w}" height="${foot.h}" fill="${PALETTE.sheet}" stroke="${PALETTE.print}" stroke-width="1.5"/>`,
    `<text x="${foot.x + foot.w / 2}" y="${foot.y + foot.h / 2 + size / 3}" text-anchor="middle" font-size="${size}" fill="${PALETTE.print}" ${font}>GUARD POST</text>`,
    `<rect x="${tbx}" y="${tby}" width="${tb.w}" height="${tb.h}" fill="${PALETTE.sheet}" stroke="${PALETTE.print}" stroke-width="1"/>`,
    `<text x="${tbx + 7}" y="${tby + tb.h * 0.38}" font-size="${big}" fill="${PALETTE.print}" ${font}>${place}</text>`,
    `<text x="${tbx + 7}" y="${tby + tb.h * 0.64}" font-size="${small}" fill="${PALETTE.print}" ${font}>PLAN</text>`,
    `<text x="${tbx + 7}" y="${tby + tb.h * 0.88}" font-size="${small}" fill="${PALETTE.print}" ${font}>SHEET ${act} OF 3</text>`,
    pin(9, 9),
    pin(w - 9, 9),
    pin(9, h - 9),
    pin(w - 9, h - 9),
    "</svg>",
  ].join("");
}

// The plotted course: the rooms ahead the player pressed, kept for the page's life, by the plan it was plotted on (as
// the shell's RunMap keeps its own).
const plotted = new Map<string, readonly string[]>();
const listeners = new Set<() => void>();
const NONE: readonly string[] = [];
const signature = (map: MapFacts): string => map.stops.map((s) => `${s.id}:${s.kind}`).join(" ");

function useCourse(map: MapFacts): readonly [readonly string[], (id: string) => void] {
  const key = signature(map);
  const course = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => plotted.get(key) ?? NONE,
    () => plotted.get(key) ?? NONE,
  );
  const toggle = (id: string) => {
    const now = plotted.get(key) ?? NONE;
    plotted.set(key, now.includes(id) ? now.filter((x) => x !== id) : [...now, id]);
    for (const fn of listeners) fn();
  };
  return [course, toggle];
}

/** The stops reached from where he stands along the paths: the ways open; every other stop not stood on is shut. */
export function reachOf(map: MapFacts): ReadonlySet<string> {
  if (map.at === null) return new Set(map.stops.map((s) => s.id));
  const out = new Set<string>();
  const todo = [map.at];
  while (todo.length > 0) {
    const from = todo.pop()!;
    for (const [a, b] of map.paths)
      if (a === from && !out.has(b)) {
        out.add(b);
        todo.push(b);
      }
  }
  return out;
}

/** How a room is drawn: open now, ahead, stood on, or shut (walked past, or out of reach). */
export type RoomState = "open" | "ahead" | "taken" | "shut";

export function roomState(s: MapStopFacts, open: ReadonlySet<string>, reach: ReadonlySet<string>): RoomState {
  if (open.has(s.id)) return "open";
  if (s.been === "taken") return "taken";
  if (s.been === "passed" || !reach.has(s.id)) return "shut";
  return "ahead";
}

/** The inks of the plan's parts, by the packet's names (no colour is named here: the skin's PALETTE holds them). */
const INK = {
  print: PALETTE.print,
  corridor: PALETTE.printLight,
  shut: PALETTE.grey,
  chalk: PALETTE.chalk,
  highlighter: PALETTE.lemon,
  sheet: PALETTE.sheet,
  pencil: PALETTE.grease,
  faded: PALETTE.steelDark,
} as const;

/**
 * A corridor between two rooms as the plan draws it: a short stub up out of the lower room's door on the side toward the
 * upper, one straight run to the upper room's door, and a short stub into it. Each corridor has a run of its own, so two
 * corridors meet only at a room they share. Regression (the first-timer, T7 r2): every corridor between two rows ran
 * across one middle line, so a corridor that crossed sideways lay on its neighbours and read as reaching every room it
 * passed under, and the player plotted a course along links the plan does not have.
 */
export function corridor(a: Room, b: Room): readonly (readonly [number, number])[] {
  const clampX = (x: number, r: Room) => Math.min(r.box.x + r.box.w - 6, Math.max(r.box.x + 6, x));
  const xa = clampX(b.cx, a);
  const xb = clampX(a.cx, b);
  const ya = a.box.y;
  const yb = b.box.y + b.box.h;
  const stub = Math.max(0, Math.min(CORRIDOR_STUB, (ya - yb) / 4));
  return [
    [xa, ya],
    [xa, ya - stub],
    [xb, yb + stub],
    [xb, yb],
  ];
}

/** How far a corridor runs straight out of a room's door before it turns for the room it goes to, in design px. */
export const CORRIDOR_STUB = 6;

/**
 * A corridor's print, its pale tint inside it, and his chalk along it, in design px: thin enough that two runs that
 * leave one door side by side read as two corridors (a stores room on a row of three reached all four rooms of the row
 * of four above it, and at 9 px the four runs merged into one band).
 */
const CORRIDOR_W = { print: 6, tint: 3, chalk: 2.5 } as const;

const pointsOf = (pts: readonly (readonly [number, number])[]): string => pts.map(([x, y]) => `${x},${y}`).join(" ");

/**
 * The kinds the key names, once a word, in the plan's own order (content `MapRules.kinds`, the stair last): each kind
 * on this plan by its word, a stop hidden on purpose under the word of the kind it hides.
 */
export function keyKinds(map: MapFacts, g: Game = game): readonly { readonly kind: string; readonly word: string }[] {
  const order = [...Object.keys(g.content.map?.kinds ?? {}), UNKNOWN_STOP, LAST_STOP];
  const rank = (k: string): number => (order.indexOf(k) < 0 ? order.length : order.indexOf(k));
  const here = [...new Set(map.stops.map((s) => s.kind))].sort((a, b) => rank(a) - rank(b));
  const glyphs = mapGlyphs(g);
  // One line a mark, by the first kind that draws it: the last guard post is drawn with the fight's cross, and a key that
  // gave the cross two names ("Fight", "Guard post") read as two kinds of room (the verifier, 2026-12-11).
  const worded = new Set<string>();
  const marked = new Set<string>();
  return here.flatMap((kind) => {
    const word = map.kinds[kind] ?? kind;
    const mark = glyphs[kind] ?? kind;
    if (worded.has(word) || marked.has(mark)) return [];
    worded.add(word);
    marked.add(mark);
    return [{ kind, word }];
  });
}

/** The key's index card: each kind on the plan by its mark and word, then how the plan draws the ways. */
function Key(props: { readonly map: MapFacts; readonly glyphs: Readonly<Record<string, GlyphName>>; readonly w: number }) {
  const kinds = keyKinds(props.map);
  const marks = keyMarks(props.map);
  const swatch = (style: CSSProperties) => <span aria-hidden="true" style={{ width: 26, height: 14, flex: "none", border: `1.5px solid ${INK.print}`, ...style }} />;
  const row: CSSProperties = { display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap" };
  return (
    <div data-region="map-key" className="col" style={{ width: props.w, flex: "none", alignSelf: "flex-start", gap: 6, padding: "12px 14px", background: INK.sheet, color: INK.pencil, border: `1px solid ${INK.faded}`, boxShadow: `2px 3px 0 ${INK.faded}`, fontSize: "var(--fs-md)" }}>
      <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
        Key
      </span>
      {kinds.map((k) => (
        <span key={k.kind} style={row}>
          <Glyph name={props.glyphs[k.kind] ?? k.kind} size={22} />
          <span>{k.word}</span>
        </span>
      ))}
      <span aria-hidden="true" style={{ height: 1, background: INK.faded, margin: "4px 0" }} />
      <span style={row}>
        {swatch({ background: INK.highlighter })}
        <span>Open now</span>
      </span>
      <span style={row}>
        {swatch({ background: INK.shut, borderColor: INK.faded })}
        <span>Door shut</span>
      </span>
      <span style={row}>
        <span aria-hidden="true" style={{ width: 26, flex: "none", borderTop: `3px dashed ${INK.chalk}` }} />
        <span>Your route</span>
      </span>
      {marks.cleared && (
        <span style={row} data-key-mark="cleared">
          <span aria-hidden="true" style={{ width: 26, flex: "none", display: "flex", justifyContent: "center" }}>
            <span style={{ width: 3, height: 14, borderRadius: 2, background: INK.chalk, transform: "rotate(12deg)" }} />
          </span>
          <span>Cleared</span>
        </span>
      )}
      {marks.passed && (
        <span style={row} data-key-mark="passed">
          <span aria-hidden="true" style={{ width: 26, height: 14, flex: "none", display: "flex", alignItems: "flex-end" }}>
            <span style={{ width: "100%", height: 3, borderRadius: 2, background: INK.chalk }} />
          </span>
          <span>Walked past</span>
        </span>
      )}
      {marks.left && (
        <span style={row} data-key-mark="left">
          <Glyph name={MARKS.left} size={22} />
          <span>Got out, waits ahead</span>
        </span>
      )}
      {marks.pays && (
        <span style={row} data-key-mark="pays">
          <Glyph name="trophy" size={22} />
          <span>Pays a trophy</span>
        </span>
      )}
    </div>
  );
}

/**
 * The marks the key names on this plan, each only where the plan draws it: his tally on a room cleared, his bar under a
 * room walked past, his arrow where what was in it got out, a trophy on a room that pays one. Regression (the lookers,
 * T7 r2, 2026-12-11): the key named neither the pink underline, the pink arrow nor the pink tally.
 */
export function keyMarks(map: MapFacts): { readonly cleared: boolean; readonly passed: boolean; readonly left: boolean; readonly pays: boolean } {
  return {
    cleared: map.stops.some((s) => s.been === "taken" && s.id !== map.at),
    passed: map.stops.some((s) => s.been === "passed"),
    left: map.stops.some((s) => s.left !== undefined),
    pays: map.stops.some(paysTrophy),
  };
}

/** A harder fight ahead that pays a trophy beyond a plain fight's card (the Stores' trophy is its kind's own mark). */
export const paysTrophy = (s: MapStopFacts): boolean => s.been === undefined && s.pays?.relic === true && mapGlyphs()[s.kind] === "hard";

/** A mark beside a room (page.ts `ATTR.stopMark`): his chalk arrow at a room walked past that left something, or the count where it waits. */
function RoomMark(props: { readonly stop: string; readonly mark: "left" | "waits"; readonly n: number | null; readonly says: string; readonly room: Room; readonly middle: number }) {
  const tip = useTip({ title: props.says, line: "" }, { focusable: false });
  const size = Math.max(16, Math.round(props.room.box.h * 0.8));
  const b = props.room.box;
  // Beside the room on the side toward the sheet's middle, so a room at the sheet's edge keeps its mark on the sheet.
  const left = props.room.cx > props.middle;
  return (
    <span
      {...tip}
      role="img"
      aria-label={props.says}
      data-stop-mark={props.mark}
      data-mark-of={props.stop}
      {...(props.n === null ? {} : { "data-mark-n": String(props.n) })}
      className="display"
      style={{ position: "absolute", ...(left ? { right: `calc(100% - ${b.x - 3}px)` } : { left: b.x + b.w + 3 }), top: b.y + b.h / 2 - size / 2, display: "inline-flex", alignItems: "center", gap: 2, height: size, color: INK.chalk, fontSize: "var(--fs-md)", whiteSpace: "nowrap" }}
    >
      <Glyph name={props.mark === "left" ? MARKS.left : MARKS.waits} size={size} />
      {props.n !== null && <span>{props.n}</span>}
    </span>
  );
}

/** The trophy a room pays, on its top corner: a picture of the pay its tooltip says. */
function PayMark(props: { readonly size: number }) {
  return (
    <span aria-hidden="true" data-stop-pays="trophy" style={{ position: "absolute", right: -Math.round(props.size * 0.45), top: -Math.round(props.size * 0.45), width: props.size, height: props.size, borderRadius: "50%", background: INK.sheet, boxShadow: `0 0 0 1.5px ${INK.print}`, display: "grid", placeItems: "center", pointerEvents: "none" }}>
      <Glyph name="trophy" size={Math.round(props.size * 0.8)} />
    </span>
  );
}

/** One room: its kind's mark in the guards' pencil; a control where it is open now (taken by its action) or ahead (plotted). */
function RoomOf(props: { readonly stop: MapStopFacts; readonly map: MapFacts; readonly room: Room; readonly state: RoomState; readonly here: boolean; readonly planned: boolean; readonly actionKey: ActionKey | undefined; readonly glyph: GlyphName; readonly plot: (id: string) => void }) {
  const s = props.stop;
  const word = props.map.kinds[s.kind] ?? s.kind;
  // The tooltip says the kind and what it holds and pays, so a harder fight says its pay before it is chosen; a room
  // stood on or walked past says its name where the plan gives one, and what it left behind.
  const line = [s.name ?? (s.been === "taken" ? "Done." : s.been === "passed" ? "Walked past." : ""), s.left?.says ?? "", s.waits?.says ?? ""].filter((x) => x !== "").join(" ");
  const tip = useTip({ title: s.says === undefined || s.says === "" ? word : `${word}: ${s.says}`, line });
  const b = props.room.box;
  const look: CSSProperties = {
    position: "absolute",
    left: b.x,
    top: b.y,
    width: b.w,
    height: b.h,
    minWidth: 0,
    minHeight: 0,
    padding: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: 2,
    textTransform: "none",
    background: props.state === "open" ? INK.highlighter : props.state === "shut" ? INK.shut : INK.sheet,
    color: props.state === "shut" ? INK.faded : INK.pencil,
    border: `${props.state === "open" ? 3 : 2}px solid ${props.state === "shut" ? INK.faded : INK.print}`,
    boxShadow: props.planned ? `0 0 0 3px ${INK.chalk}` : undefined,
  };
  const attrs: Record<string, string> = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (props.state === "open" ? "next" : props.state === "shut" ? "shut" : "ahead"), ...(props.here ? { "aria-current": "location" } : {}) };
  // What a harder room pays beyond a plain one, drawn on it before it is chosen (B5.24-harder-shown): a trophy on its
  // corner. Regression (the looker-rules, T7 r2, 2026-12-11): a Hard room showed the guards' ringed cross and nothing
  // else; "win a trophy and a card" was in its tooltip alone.
  const pays = paysTrophy(s) ? <PayMark size={Math.max(14, Math.round(b.h * 0.62))} /> : null;
  const glyph = (
    <>
      <Glyph name={props.glyph} size={Math.max(14, Math.round(b.h * 0.72))} title={word} />
      {pays}
    </>
  );
  // His chalk on the door: one tally on a room he cleared, a bar across the foot of one he walked past.
  const chalk = props.state === "taken" || s.been === "passed" ? <span aria-hidden="true" style={{ position: "absolute", left: props.state === "taken" ? b.x + b.w - 10 : b.x + 4, top: props.state === "taken" ? b.y + 3 : b.y + b.h - 2, width: props.state === "taken" ? 3 : b.w - 8, height: props.state === "taken" ? b.h - 6 : 3, borderRadius: 2, background: INK.chalk, transform: props.state === "taken" ? "rotate(12deg)" : undefined, pointerEvents: "none" }} /> : null;
  const label = props.here ? `You are here: ${word}` : word;
  const body =
    props.actionKey !== undefined ? (
      <ActionButton actionKey={props.actionKey} tip={tip} control={`stop-${s.id}`} attrs={attrs} style={look}>
        {glyph}
      </ActionButton>
    ) : props.state === "ahead" ? (
      <UiButton onClick={() => props.plot(s.id)} selected={props.planned} label={label} control={`plot-${s.id}`} tip={tip} attrs={attrs} style={look}>
        {glyph}
      </UiButton>
    ) : (
      <div {...attrs} {...tip} role="img" aria-label={label} style={look}>
        {glyph}
      </div>
    );
  return (
    <>
      {body}
      {chalk}
    </>
  );
}

/**
 * The plan of the floor (packet section 4), at `w` by `h`: the sheet, its corridors and rooms, his face pinned where he
 * is, what the route left behind, and the key beside it where there is room. `open`: the rooms he may enter now, each by
 * the legal action that takes it; empty, the plan is looked at (the drawer) and nothing on it is taken.
 */
export function SitePlan(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly w: number; readonly h: number; readonly act: number; readonly legend?: boolean }) {
  const { map } = props;
  const keyW = props.legend === false ? 0 : 196;
  const gap = 18;
  // The key stands beside the sheet where the box is wide enough for both, else the sheet has the box.
  const withKey = keyW > 0 && props.w - keyW - gap >= props.h * SHEET_ASPECT * 0.85;
  const sheetW = withKey ? props.w - keyW - gap : props.w;
  const sheet = sheetOf(map, sheetW, props.h);
  const glyphs = mapGlyphs();
  const [course, toggle] = useCourse(map);
  const open = new Set(Object.keys(props.open));
  const reach = reachOf(map);
  const byId = new Map(map.stops.map((s) => [s.id, s] as const));
  const state = (id: string): RoomState => roomState(byId.get(id)!, open, reach);
  const next = new Set(map.next ?? Object.keys(props.open));
  const onCourse = (a: string, b: string) => (course.includes(b) && (course.includes(a) || a === map.at || next.has(a))) || (course.includes(a) && course.includes(b));
  const here = map.at === null ? null : (sheet.rooms.get(map.at) ?? null);
  const face = 26;
  const p = sheet.paper;
  return (
    <div className="row" style={{ width: props.w, height: props.h, gap, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap", flex: "none" }}>
      {withKey && <Key map={map} glyphs={glyphs} w={keyW} />}
      <div data-region="map" style={{ position: "relative", width: sheetW, height: props.h, flex: "none" }}>
        <img alt="" aria-hidden="true" draggable={false} data-plan-sheet={props.act} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sheetSvg(sheet, props.act))}`} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, display: "block" }} />
        <svg width={sheetW} height={props.h} viewBox={`0 0 ${sheetW} ${props.h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {/* The corridors: the plan's print under its pale blue tint; one out of reach washed grey. */}
          {map.paths.map(([a, b]) => {
            const ra = sheet.rooms.get(a);
            const rb = sheet.rooms.get(b);
            if (ra === undefined || rb === undefined) return null;
            const shut = state(a) === "shut" || state(b) === "shut";
            return <polyline key={`edge:${a}>${b}`} points={pointsOf(corridor(ra, rb))} fill="none" stroke={shut ? INK.faded : INK.print} strokeWidth={CORRIDOR_W.print} strokeLinejoin="round" strokeLinecap="round" opacity={shut ? 0.35 : 1} />;
          })}
          {map.paths.map(([a, b]) => {
            const ra = sheet.rooms.get(a);
            const rb = sheet.rooms.get(b);
            if (ra === undefined || rb === undefined) return null;
            const shut = state(a) === "shut" || state(b) === "shut";
            return <polyline key={`${a}>${b}`} data-path={`${a}>${b}`} points={pointsOf(corridor(ra, rb))} fill="none" stroke={shut ? INK.shut : INK.corridor} strokeWidth={CORRIDOR_W.tint} strokeLinejoin="round" strokeLinecap="round" />;
          })}
          {/* The way taken in his chalk, and the course he plots in chalk dashes. */}
          {map.paths.map(([a, b]) => {
            const ra = sheet.rooms.get(a);
            const rb = sheet.rooms.get(b);
            if (ra === undefined || rb === undefined) return null;
            const walked = byId.get(a)?.been === "taken" && byId.get(b)?.been === "taken";
            const plotted = !walked && onCourse(a, b);
            if (!walked && !plotted) return null;
            return <polyline key={`chalk:${a}>${b}`} points={pointsOf(corridor(ra, rb))} fill="none" stroke={INK.chalk} strokeWidth={CORRIDOR_W.chalk} strokeDasharray={plotted ? "8 6" : undefined} strokeLinejoin="round" strokeLinecap="round" />;
          })}
        </svg>
        {map.stops.map((s) => {
          const room = sheet.rooms.get(s.id);
          if (room === undefined) return null;
          return <RoomOf key={s.id} stop={s} map={map} room={room} state={state(s.id)} here={map.at === s.id} planned={course.includes(s.id)} actionKey={props.open[s.id]} glyph={glyphs[s.kind] ?? "fight"} plot={toggle} />;
        })}
        {/* What the route left behind, beside the rooms, never washed with a room walked past (BRIEF 5.27). */}
        {map.stops.flatMap((s) => {
          const room = sheet.rooms.get(s.id);
          if (room === undefined) return [];
          return [
            ...(s.left === undefined ? [] : [<RoomMark key={`${s.id}:left`} stop={s.id} mark="left" n={null} says={s.left.says} room={room} middle={sheet.grid.x + sheet.grid.w / 2} />]),
            ...(s.waits === undefined ? [] : [<RoomMark key={`${s.id}:waits`} stop={s.id} mark="waits" n={s.waits.n} says={s.waits.says} room={room} middle={sheet.grid.x + sheet.grid.w / 2} />]),
          ];
        })}
        {/* His face, pinned on the room he stands in. */}
        {here !== null && (
          <span aria-hidden="true" style={{ position: "absolute", left: here.box.x - face / 2, top: here.box.y - face / 2, width: face, height: face, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 2px ${INK.chalk}`, pointerEvents: "none" }}>
            <Art artKey={ART.face} w={face} h={face} fit="cover" />
          </span>
        )}
      </div>
    </div>
  );
}
