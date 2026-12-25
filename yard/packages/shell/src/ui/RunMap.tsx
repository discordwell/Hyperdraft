// The act's map of branching paths (page.ts `MapFacts`; BRIEF 5.27, the owner: "you can see roughly what's ahead ... and
// you can see the paths in advance so you can basically plot your way out through the act"). A game whose run layer
// declares a map draws it with this, or draws its own with the same attributes: every stop with its kind's glyph, its
// kind's word as its label and tooltip, and every path between stops, the whole act at once, so the golden rule
// (`screen.map-shows-ahead`) holds by default.
//
// Where the player stands and where it may go are plain at every size: the stop it stands on is ringed and marked, the
// stops it may go to now are the page's actions (buttons in the hot ink, which a key or a tap takes), the way it came
// is drawn solid and the stops it walked past fade. A stop's tooltip says its kind and what it holds and pays, so a
// harder fight says what it pays before it is chosen. A stop walked past that left something a later fight reads is
// marked as such, and the stop where it waits shows how many (`MapStopFacts.left`, `.waits`). Any stop ahead can be pressed to plot a course through it, which
// is drawn over the paths (BRIEF 5.27: "plot your way out"); a course is the player's own and changes nothing of the run. A
// stop open now goes there on a press, and is marked by a right click (`marking`).
//
// Pointed at, a stop shows the ways that lead there and all that can still be reached from it, and the rest steps back
// (map-reach.ts; the owner, 2026-12-25).
//
// Its look is the game's: a picture of the place under it (`backdrop`, an art key: the act's place drawn as a thing of
// the game's world, its floor plan or its chart), the stops' glyphs from the game's table by kind, the skin's colours.

import type { CSSProperties, ReactNode } from "react";
import { useContext, useSyncExternalStore } from "react";
import { useForm } from "../app/box.ts";
import { StoreContext } from "../app/context.tsx";
import type { ActionKey } from "../engine.ts";
import type { MapFacts, MapShut, MapStopFacts } from "../page.ts";
import { ATTR } from "../page.ts";
import { PHONE } from "../theme/css.ts";
import type { CompiledTerm } from "../../../wiki/src/registry.ts";
import { pagesNow, stopPage, subscribePages } from "../wiki/pages.ts";
import { termNamed, termPage, useTerms } from "../wiki/terms.ts";
import { Art } from "./Art.tsx";
import { ActionButton, UiButton } from "./Button.tsx";
import { Glyph } from "./Glyph.tsx";
import type { Lies } from "./map-reach.ts";
import { mapReach, usePointed } from "./map-reach.ts";
import type { TipProps, TipWords } from "./Tip.tsx";
import { TAKES_RIGHT_CLICK, TIP_SPARE, useTip } from "./Tip.tsx";

export type RunMapProps = {
  readonly map: MapFacts;
  /**
   * The stops the player may take now, by stop id, each with the legal action that takes it (RunLayer.open). Empty: the
   * map is looked at (opened over a fight), and nothing on it is taken.
   */
  readonly open: Readonly<Record<string, ActionKey>>;
  /** The box the map fills, in design pixels: the stops, the paths and the key to the kinds under them. */
  readonly w: number;
  readonly h: number;
  /** The glyph each kind of stop draws, by kind; absent: the glyph named as the kind. */
  readonly glyphs?: Readonly<Record<string, string>>;
  /** A picture of the place under the map (an art key), so the map reads as a thing of the game's world. */
  readonly backdrop?: string;
  /** The word the stop the player stands on is marked with ("You"): beside the stop, or on a map drawn across on its upper rim. */
  readonly here?: string;
  /** How much of the skin's ink veils the picture under the map, from 0 (none) to 1; absent, 0.35. */
  readonly veil?: number;
  /**
   * The glyphs of the marks a stop carries (page.ts `MapStopFacts.left`, `.waits`): a stop walked past that left something
   * a later fight reads, and the stop where it waits. The game's own glyphs (a chalked arrow); absent, `left` and `waits`.
   */
  readonly marks?: { readonly left: string; readonly waits: string };
  /**
   * The map's inks by part, each a value of the game's skin (a token, `var(--game-chalk)`), so a plan is drawn as its
   * style draws it (ask beast T7-plan-inks: slate print on pale paper, the way taken in chalk, the ways open under a
   * highlighter): `taken` the way walked, `ahead` the paths still ahead, `open` the ways open now, `shut` the ways left
   * behind, `course` the plotted course, `stop` a stop ahead, `here` the mark of the stop the player stands on. Absent:
   * the skin's shared tokens, as before.
   */
  readonly inks?: Partial<MapInks>;
  /**
   * The term's page (`t:<id>`) behind a kind in the key whose word names another thing: a last stop named by who waits
   * there. Absent: the word's own (`useKindTerm`).
   */
  readonly keyPages?: Readonly<Record<string, string>>;
  /**
   * The key of the kinds under the map: the shell's (absent or true), or none (false), each stop still saying its kind
   * in its label and tooltip (ask G2-map-key: a game whose screen list draws its map with no legend).
   */
  readonly legend?: boolean;
  /**
   * Which way the act runs: "up" (absent), its first row at the foot and its boss at the top, as a climb; "down", its
   * first row at the top, as a dig into the ground (ask G2-map-down); "across", its first row at the left and its boss
   * at the right, for an act of more rows than its box is stops tall (a phone held sideways holds four, never twelve).
   */
  readonly direction?: MapDirection;
  /**
   * A game's own marks on a stop, by stop id: drawn under the stop, centred on it (ask A1-map-marks); where the stop
   * under it stands too close for one (a map drawn across, an act of many rows), on the stop's lower right corner, so a
   * mark never reads as the next stop's.
   */
  readonly under?: Readonly<Record<string, ReactNode>>;
  /**
   * The game draws the map itself, under this: its ground, its ways and what each stop is to the player (delve's rock cut
   * open). The shell then draws no road but the course planned, and of a stop its sign alone, where and as the game says.
   */
  readonly drawn?: MapDrawn;
  /** The way a run took that is over (kept/Kept.tsx): nothing on it is marked on a way that is planned, and nobody stands on it. */
  readonly walked?: boolean;
  /** Who waits at a stop, by stop id, where the game shows it before the stop is chosen. Absent: its kind's glyph and words. */
  readonly who?: Readonly<Record<string, StopWho>>;
  /** The stop pointed at, where the game's own page has the pointing (map-reach.ts `usePointed`) and draws part of the map by it. Absent: the map's own. */
  readonly pointed?: string | null;
  readonly style?: CSSProperties;
};

/** A map the game draws itself (`RunMapProps.drawn`): where each stop's sign stands in the map's box, how large, and its look over the shell's own. */
export type MapDrawn = {
  readonly at: (id: string) => { readonly x: number; readonly y: number };
  readonly size: number;
  /** The glyph's size, of the sign's. */
  readonly glyph: number;
  /** `lies`: where the stop lies for the one pointed at, "off" for one on no way through it; null while none is. */
  readonly look: (stop: MapStopFacts, how: { readonly open: boolean; readonly planned: boolean; readonly lies: Lies | "off" | null }) => CSSProperties;
  /** What else of the picture answers as the stop's sign does, pointed at or pressed: whoever stands beside it. */
  readonly reach?: (stop: MapStopFacts) => { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | undefined;
  /** The page a stop leads to, for a game whose words for its stops are not the names of what stands there. Absent: `useStopPage`. */
  readonly page?: (stop: MapStopFacts) => string | null;
};

/** The rest of a stop on a map a game draws (`MapDrawn.reach`), inside its sign, whose left and top are at `x` and `y`. */
export const StopReach = (props: { readonly of: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | undefined; readonly x: number; readonly y: number }) =>
  props.of === undefined ? null : <span aria-hidden="true" data-stop-reach="" style={{ position: "absolute", left: props.of.x - props.x, top: props.of.y - props.y, width: props.of.w, height: props.of.h }} />;

/**
 * Who waits at a stop (2026-12-23, from a first player: "The map shows what each room pays before you go in, but not who is
 * in it"): `head` fills the stop at the size it is asked for, his kind's glyph stands small on its rim, and his name is the
 * first word of its tooltip, before what the stop pays. `page`: his page in the wiki, where his name leads to one.
 */
export type StopWho = { readonly name: string; readonly head: (size: number) => ReactNode; readonly page?: string };

/** Which way an act runs on its map (`RunMapProps.direction`). */
export type MapDirection = "up" | "down" | "across";

/** The parts of the map a game may ink its own way (`RunMapProps.inks`). */
export type MapInks = { readonly taken: string; readonly ahead: string; readonly open: string; readonly shut: string; readonly course: string; readonly stop: string; readonly here: string };

/** The shell's inks for the map's parts: the skin's shared tokens. */
export const MAP_INKS: MapInks = { taken: "var(--paper)", ahead: "var(--paper)", open: "var(--focus)", shut: "var(--line)", course: "var(--hot)", stop: "var(--paper)", here: "var(--focus)" };

/**
 * Each stop's row (its own, else its longest way from a first stop) and place along its row, from 0 to 1 each way: the
 * first row at the foot (`up`, a climb), at the top (`down`, a dig) or at the left (`across`: a row's stops stand under
 * each other, as far apart in every row as the fullest row's do, about the middle).
 */
export function mapLayout(map: MapFacts, direction: MapDirection = "up"): ReadonlyMap<string, { readonly x: number; readonly y: number; readonly row: number }> {
  const into = new Map<string, string[]>(map.stops.map((s) => [s.id, []]));
  for (const [a, b] of map.paths) into.get(b)?.push(a);
  const row = new Map<string, number>();
  const depth = (id: string, seen: ReadonlySet<string>): number => {
    const known = row.get(id);
    if (known !== undefined) return known;
    // A path back into a stop already on the way is no row deeper: a map with a loop still lays out.
    const from = (into.get(id) ?? []).filter((x) => !seen.has(x));
    const d = from.length === 0 ? 0 : 1 + Math.max(...from.map((x) => depth(x, new Set([...seen, id]))));
    row.set(id, d);
    return d;
  };
  for (const s of map.stops) if (s.row !== undefined) row.set(s.id, s.row);
  for (const s of map.stops) depth(s.id, new Set());
  const rows = Math.max(0, ...row.values());
  const out = new Map<string, { x: number; y: number; row: number }>();
  const inRow = Array.from({ length: rows + 1 }, (_, r) => map.stops.filter((s) => row.get(s.id) === r).sort((a, b) => (a.col ?? 0) - (b.col ?? 0)));
  const widest = Math.max(1, ...inRow.map((x) => x.length));
  for (const [r, here] of inRow.entries()) {
    if (direction === "across") {
      here.forEach((s, i) => out.set(s.id, { x: rows === 0 ? 0.5 : r / rows, y: 0.5 + (i - (here.length - 1) / 2) / widest, row: r }));
      continue;
    }
    here.forEach((s, i) => out.set(s.id, { x: (i + 1) / (here.length + 1), y: rows === 0 ? 0.5 : direction === "down" ? r / rows : 1 - r / rows, row: r }));
  }
  return out;
}

// ---------------------------------------------------------------------------
// The plotted course: the stops ahead the player pressed, kept for the page's life, by the map it was plotted on.

const plotted = new Map<string, readonly string[]>();
const listeners = new Set<() => void>();
const signature = (map: MapFacts): string => map.stops.map((s) => `${s.id}:${s.kind}`).join(" ");

/** The stops of the course plotted on `map`, and what plots one or takes it off: for a map a game draws itself too, along ways of its own. */
export function useCourse(map: MapFacts): readonly [course: readonly string[], toggle: (id: string) => void] {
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
const NONE: readonly string[] = [];

/** The height a game's own mark under a stop takes (`RunMapProps.under`). */
const UNDER_H = 22;

/** The key's strip under the map, in design pixels: one line on a wide map, two on a narrow one (a drawer's column). */
const keyHeight = (w: number): number => (w >= 640 ? 40 : 72);

/**
 * Where the map draws each stop in its box (design px, the centre) and how large, the room under a stop for a mark of the
 * game's, and the key's strip under it all: what a game reads to hang its own marks beside a stop without a copy of these sums (ask A1-map-marks).
 */
export function mapGeometry(map: MapFacts, box: { readonly w: number; readonly h: number }, opts: Pick<RunMapProps, "legend" | "direction" | "walked"> = {}): { readonly stop: number; readonly keyH: number; readonly mapH: number; readonly under: number; at(id: string): { readonly x: number; readonly y: number } } {
  const { w, h } = box;
  const at = mapLayout(map, opts.direction);
  const rows = Math.max(1, ...[...at.values()].map((p) => p.row)) + 1;
  const widest = Math.max(1, ...[...at.values()].map((p) => [...at.values()].filter((q) => q.row === p.row).length));
  const keyH = opts.legend === false ? 0 : keyHeight(w);
  const mapH = h - keyH;
  // A stop is as large as its row's height and the widest row's spacing allow, and never smaller than a tap.
  const across = opts.direction === "across";
  const tap = Math.max(44, Math.min(60, ...(across ? [(w / rows) * 0.74, (mapH / widest) * 0.74] : [(mapH / rows) * 0.62, (w / (widest + 1)) * 0.6])));
  // On a way that is only looked back at a press goes to the stop nearest to it (kept/Kept.tsx): there none lies over the next.
  const stop = opts.walked === true ? Math.min(tap, ((across ? w : mapH) / rows) * 0.92) : tap;
  // Across, the act's length is short of room: its ends keep half a stop open now (drawn 1.12 of its size) and a line.
  const pad = across ? stop * 0.56 + 2 : stop * 0.75;
  return {
    stop,
    keyH,
    mapH,
    // The room between a mark's place under a stop and the stop a row or a place under it (drawn 1.12 where it is open).
    under: (across ? mapH / widest : (mapH - 2 * pad) / Math.max(1, rows - 1)) - stop * 0.62 - stop * 0.56,
    at: (id) => {
      const p = at.get(id) ?? { x: 0.5, y: 0.5 };
      return { x: pad + p.x * (w - 2 * pad), y: across ? p.y * mapH : pad + p.y * (mapH - 2 * pad) };
    },
  };
}

/** The kinds the key names, in the game's order of its kinds (`MapFacts.kinds`), each word once, whatever page it is drawn on. */
export function keyKinds(map: MapFacts): readonly string[] {
  // The key names each thing once: kinds a game words alike (its spine's fights are each "Fight") are one entry. A
  // word's glyph is the one ahead first, then one walked past (it keeps the look it had ahead), then one taken (shown as
  // it turned out): a stop hidden on purpose and one of its kind taken share a word. The entries keep the content's
  // order of its kinds on every page of a run (ask G2-map-key-order: the key's order moved as kinds were passed).
  const order = (s: MapStopFacts): number => (s.been === undefined ? 0 : s.been === "passed" ? 1 : 2);
  const word = (k: string): string => map.kinds[k] ?? k;
  const glyphOf = new Map<string, string>();
  for (const s of [...map.stops].sort((a, b) => order(a) - order(b))) if (!glyphOf.has(word(s.kind))) glyphOf.set(word(s.kind), s.kind);
  const rank = (w: string): number => {
    const i = Object.keys(map.kinds).findIndex((k) => map.kinds[k] === w);
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  return [...glyphOf.entries()].sort(([a], [b]) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0)).map(([, k]) => k);
}

/** How much is left of what lies on no way through the stop pointed at, and how it goes and comes back. */
const OFF = 0.25;
const FADES: CSSProperties = { transition: "opacity 120ms linear" };
const Fades = (props: { readonly off: boolean; readonly children: ReactNode }) => <div style={{ ...FADES, opacity: props.off ? OFF : 1 }}>{props.children}</div>;

export function RunMap(props: RunMapProps) {
  const { map, w, h } = props;
  const geo = mapGeometry(map, { w, h }, props);
  const { keyH, mapH } = geo;
  const { drawn } = props, stop = drawn?.size ?? geo.stop, px = drawn?.at ?? geo.at;
  const [marked, toggle] = useCourse(map), course = props.walked === true ? [] : marked;
  const [own, points] = usePointed(), reach = props.walked === true ? null : mapReach(map, props.pointed === undefined ? own : props.pointed, Object.keys(props.open));
  const liesOf = (id: string): Lies | "off" | null => (reach === null ? null : (reach.stop(id) ?? "off"));
  // What is pointed at lies over the rest, the ways there over those that go on.
  const over = ([a, b]: readonly [string, string]): number => ({ to: 2, from: 1, off: 0 })[reach?.way(a, b) ?? "off"];
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const taken = new Set(map.stops.filter((s) => s.been === "taken").map((s) => s.id));
  const shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`));
  const ink: MapInks = { ...MAP_INKS, ...props.inks };
  const next = new Set(map.next ?? Object.keys(props.open));
  const onCourse = (a: string, b: string) => (course.includes(b) && (course.includes(a) || a === map.at || next.has(a))) || (course.includes(a) && course.includes(b));
  const kinds = props.legend === false ? [] : keyKinds(map);
  const unit = stop / 56;
  const across = props.direction === "across";
  const cornered = geo.under < UNDER_H;
  return (
    <div data-region="map" {...(props.pointed === undefined ? points : {})} style={{ position: "relative", width: w, height: h, ...props.style }}>
      {props.backdrop !== undefined && (
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: mapH, borderRadius: "var(--radius)", overflow: "hidden" }}>
          <Art artKey={props.backdrop} w={w} h={mapH} />
          {/* A veil of the skin's ink over the picture, so the paths and the stops read over any place. */}
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "var(--ink)", opacity: props.veil ?? 0.35 }} />
        </div>
      )}
      <svg width={w} height={mapH} viewBox={`0 0 ${w} ${mapH}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {[...map.paths].sort((p, q) => over(p) - over(q)).map(([a, b]) => {
          const p = px(a);
          const q = px(b);
          // A road closed, or one into or out of a stop taken off the map, is drawn as one behind: no route takes it.
          const closed = shut.has(`${a}>${b}`) || byId.get(a)?.lifted !== undefined || byId.get(b)?.lifted !== undefined;
          const walked = taken.has(a) && taken.has(b);
          const onNow = a === map.at && next.has(b);
          const behind = closed || byId.get(a)?.been === "passed" || byId.get(b)?.been === "passed" || (byId.get(b)?.been === "taken" && !walked);
          const lies = reach === null ? null : (reach.way(a, b) ?? "off");
          const look = lies === "to"
            ? { stroke: ink.open, width: 8, dash: undefined, opacity: 1 }
            : lies === "from"
            ? { stroke: ink.ahead, width: 5, dash: undefined, opacity: 1 }
            : walked
            ? { stroke: ink.taken, width: 6, dash: undefined, opacity: 1 }
            : onNow
              ? { stroke: ink.open, width: 5, dash: "10 6", opacity: 1 }
              : behind
                ? { stroke: ink.shut, width: 2, dash: "3 6", opacity: 0.45 }
                : { stroke: ink.ahead, width: 3, dash: undefined, opacity: 0.8 };
          return (
            <g key={`${a}>${b}`} opacity={lies === "off" ? OFF : 1} style={FADES}>
              <line data-path={`${a}>${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={drawn === undefined ? look.stroke : "transparent"} strokeWidth={look.width * unit} strokeDasharray={look.dash} strokeLinecap="round" opacity={look.opacity} />
              {onCourse(a, b) && !walked && !closed && <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={ink.course} strokeWidth={4 * unit} strokeLinecap="round" opacity={0.9} />}
            </g>
          );
        })}
      </svg>
      {map.stops.map((s) => {
        const p = px(s.id);
        return <Stop key={s.id} stop={s} map={map} x={p.x} y={p.y} size={stop} actionKey={props.open[s.id]} here={map.at === s.id} hereWord={props.walked === true ? null : (props.here ?? "You")} hereOver={across} planned={course.includes(s.id)} plot={props.walked === true ? null : toggle} glyph={props.glyphs?.[s.kind] ?? s.kind} who={props.who?.[s.id]} ink={ink} drawn={drawn} lies={liesOf(s.id)} />;
      })}
      {/* A road closed: its word drawn across the middle of it, which says what it means when pointed at. */}
      {(map.shut ?? []).map((r) => {
        const p = px(r.from);
        const q = px(r.to);
        return <Fades key={`${r.from}>${r.to}`} off={reach !== null}><ShutMark road={r} x={(p.x + q.x) / 2} y={(p.y + q.y) / 2} turn={Math.atan2(q.y - p.y, q.x - p.x)} size={stop} /></Fades>;
      })}
      {/* What a route left behind, drawn beside the stops, never faded with a stop walked past (BRIEF 5.27). */}
      {map.stops.filter((s) => s.left !== undefined || s.waits !== undefined).map((s) => {
        const p = px(s.id);
        const marks = props.marks ?? { left: "left", waits: "waits" };
        return (
          <Fades key={s.id} off={liesOf(s.id) === "off"}>
            {s.left !== undefined && <StopMark stop={s.id} mark="left" glyph={marks.left} n={null} says={s.left.says} x={p.x} y={p.y} size={stop} />}
            {s.waits !== undefined && <StopMark stop={s.id} mark="waits" glyph={marks.waits} n={s.waits.n} says={s.waits.says} x={p.x} y={p.y} size={stop} />}
          </Fades>
        );
      })}
      {props.under !== undefined &&
        map.stops.flatMap((s) => {
          const node = props.under?.[s.id];
          if (node === undefined) return [];
          const p = px(s.id);
          // A stop with none over or under it has its whole column: its mark stays under it on a map however short.
          const alone = map.stops.every((t) => t.id === s.id || Math.abs(px(t.id).x - p.x) > stop);
          return [
            <div key={`${s.id}:under`} data-under-of={s.id} style={{ position: "absolute", ...(cornered && !alone ? { left: p.x + stop * 0.18, top: p.y + stop * 0.2, display: "flex" } : { left: p.x - stop, width: stop * 2, top: p.y + stop * 0.62, display: "flex", justifyContent: "center" }), pointerEvents: "none", ...FADES, opacity: liesOf(s.id) === "off" ? OFF : 1 }}>
              {node}
            </div>,
          ];
        })}
      {props.legend !== false && (
        <div className="row small" data-region="map-key" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: keyH, alignItems: "center", alignContent: "center", justifyContent: "center", columnGap: 16, rowGap: 4, flexWrap: "wrap" }}>
          {kinds.map((k) => (
            <KeyItem key={k} glyph={props.glyphs?.[k] ?? k} word={map.kinds[k] ?? k} at={props.keyPages?.[k]} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * A stop's tooltip line: its name or what became of it, then what it left behind and what waits there, each a sentence
 * of its own (ask beast T7-stop-line: "The Hall Monitor Walked past. What was in it is loose up ahead now.").
 */
/**
 * What a stop holds and pays, as its tooltip says it: a stop that pays no money says none in any money word (ask beast
 * T4-zero-pay, 2026-12-13: "Fight: 0 prize money and a card"), as core's `payWithoutZero` says it for the text game; a
 * fight's pay lists its money first.
 */
export function stopSays(s: Pick<MapStopFacts, "says" | "pays">): string {
  const says = s.says ?? "";
  if (s.pays?.gold !== 0) return says;
  const m = /^0 [^,]*?(?:, | and |$)/.exec(says);
  return m === null ? says : says.slice(m[0].length);
}

export function stopLine(s: Pick<MapStopFacts, "name" | "been" | "left" | "waits">): string {
  const said = (x: string): string => (/[.!?”"]$/.test(x) ? x : `${x}.`);
  return [s.name ?? (s.been === "taken" ? "Done." : s.been === "passed" ? "Walked past." : ""), s.left?.says ?? "", s.waits?.says ?? ""].filter((x) => x !== "").map(said).join(" ");
}

/**
 * A mark on a stop (page.ts `ATTR.stopMark`): a stop walked past that left something a later fight reads (`left`), or
 * the stop where it waits, with how many (`waits`). Its glyph is the game's; it says what it marks when pointed at, in
 * the game's words, as the stop's own tooltip does.
 */
function StopMark(props: { readonly stop: string; readonly mark: "left" | "waits"; readonly glyph: string; readonly n: number | null; readonly says: string; readonly x: number; readonly y: number; readonly size: number }) {
  const tip = useTip({ title: props.says, line: "" }, { focusable: false });
  // On a phone the mark is drawn and not touched: it stands on its stop's corner, where a tap's room round it would take
  // the stop's own presses, and the stop's words say what it marks (`stopLine`).
  const phone = useForm() === "phone";
  const g = Math.round(props.size * 0.34);
  return (
    <span
      {...(phone ? {} : tip)}
      role="img"
      aria-label={props.says}
      data-stop-mark={props.mark}
      data-mark-of={props.stop}
      {...(props.n === null ? {} : { "data-mark-n": String(props.n) })}
      className="display"
      style={{ position: "absolute", left: props.x + props.size * 0.22, top: props.y - props.size * 0.78, display: "inline-flex", alignItems: "center", gap: 2, padding: "1px 6px", borderRadius: 999, background: "var(--hot)", color: "var(--on-hot)", border: "var(--stroke-hair) solid var(--line)", fontSize: "var(--fs-sm)", lineHeight: 1.2, whiteSpace: "nowrap", ...(phone ? { pointerEvents: "none" } : {}) }}
    >
      <Glyph name={props.glyph} size={g} />
      {props.n !== null && <span>{props.n}</span>}
    </span>
  );
}

/**
 * A road closed (page.ts `ATTR.pathShut`): the game's word for it across the road's middle, turned along it but never
 * upside down, saying what it means when pointed at.
 */
function ShutMark(props: { readonly road: MapShut; readonly x: number; readonly y: number; readonly turn: number; readonly size: number }) {
  const tip = useTip({ title: props.road.says, line: "" }, { focusable: false });
  const upright = props.turn > Math.PI / 2 ? props.turn - Math.PI : props.turn < -Math.PI / 2 ? props.turn + Math.PI : props.turn;
  // On a phone it is tapped for its words: a tap's room round the word, the word drawn as on desk inside it.
  if (useForm() === "phone")
    return (
      <span
        {...tip}
        role="img"
        aria-label={props.road.says}
        {...{ [ATTR.pathShut]: `${props.road.from}>${props.road.to}` }}
        style={{ position: "absolute", left: props.x, top: props.y, transform: `translate(-50%, -50%) rotate(${upright}rad)`, minWidth: PHONE.tap, minHeight: PHONE.tap, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
      >
        <span className="display" style={{ padding: "1px 8px", borderRadius: 4, background: "var(--hot)", color: "var(--on-hot)", border: "var(--stroke-hair) solid var(--line)", fontSize: "var(--fs-sm)", lineHeight: 1.2, whiteSpace: "nowrap", letterSpacing: "0.06em" }}>{props.road.mark}</span>
      </span>
    );
  return (
    <span
      {...tip}
      role="img"
      aria-label={props.road.says}
      {...{ [ATTR.pathShut]: `${props.road.from}>${props.road.to}` }}
      className="display"
      style={{ position: "absolute", left: props.x, top: props.y, transform: `translate(-50%, -50%) rotate(${upright}rad)`, padding: "1px 8px", borderRadius: 4, background: "var(--hot)", color: "var(--on-hot)", border: "var(--stroke-hair) solid var(--line)", fontSize: "var(--fs-sm)", lineHeight: 1.2, whiteSpace: "nowrap", letterSpacing: "0.06em" }}
    >
      {props.road.mark}
    </span>
  );
}

/**
 * The game's term for a kind of stop, by the kind's word: the one it names whole, else the one whose page game.ts
 * `WikiParts.thingPage` names for it; null where the game has none. `at`: that page, given (`RunMapProps.keyPages`).
 */
export function useKindTerm(word: string, at?: string): CompiledTerm | null {
  const terms = useTerms();
  const page = useContext(StoreContext)?.game.wiki?.thingPage?.(word) ?? null;
  if (at !== undefined) return terms?.terms.find((t) => termPage(t.id) === at) ?? null;
  return termNamed(terms, word) ?? terms?.terms.find((t) => termPage(t.id) === page) ?? null;
}

/**
 * A kind of stop in the key: its glyph and its word. Pointed at, or held, it says what such a stop is in the words of
 * the game's term for it (`useKindTerm`), and a click opens that page. With no such term it is its word alone. Regression
 * (2026-12-22): a player who pointed at a kind in the key, to learn what the stop holds, was told nothing.
 */
function KeyItem(props: { readonly glyph: string; readonly word: string; readonly at: string | undefined }): ReactNode {
  const term = useKindTerm(props.word, props.at);
  const tip = useTip({ title: props.word, line: term?.short ?? "" }, { page: term === null ? null : termPage(term.id), focusable: false });
  return (
    <span {...(term === null ? {} : tip)} className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", whiteSpace: "nowrap" }}>
      <Glyph name={props.glyph} size={20} />
      <span>{props.word}</span>
    </span>
  );
}

/** The page of a stop (wiki/pages.ts `stopPage`), for a map a game draws itself too: `useTip(words, { page: useStopPage(stop, word) })`. */
export function useStopPage(stop: Pick<MapStopFacts, "kind" | "name" | "case">, word: string): string | null {
  return stopPage(stop, word, useSyncExternalStore(subscribePages, pagesNow, pagesNow));
}

/** What a stop ahead says of a press on it: it marks the stop on the way the player plans, or takes it off; and of one marked where no press does. */
export const PLOT_LINE = { mark: "Press to mark it on the way you plan.", marked: "Marked on the way you plan. Press to take it off.", planned: "Marked on the way you plan." } as const;

/** What says so: of the right click, not marked yet and marked, and on the control a finger or the keys have for it. */
const MARKING: { readonly mark: string; readonly off: string; readonly marks: string; readonly takes: string } = { mark: "Right-click to mark it.", off: "Right-click to take the mark off.", marks: "Mark it", takes: "Take the mark off" };

/**
 * How a stop open now is marked, for a press goes there: by a right click, and where a finger or the keys hold its words, by
 * the control in them (a finger holds a stop to read it, and must not mark each one it reads). `line` and `words` are the
 * tooltip's, `on` its handlers with the right click taken; `mark` puts the mark on or takes it off, null where the stop is
 * not open or takes no mark; `says`: a game's own words for it. The owner, 2026-12-25 (BRIEF 5.178): "marking a house clicks it".
 */
export function marking(marked: boolean, mark: (() => void) | null, says: typeof MARKING = MARKING): { readonly line: string; readonly words: Pick<TipWords, "opens" | "more">; readonly on: (tip: TipProps) => TipProps } {
  if (mark === null) return { line: "", words: {}, on: (tip) => tip };
  return {
    line: marked ? PLOT_LINE.planned : "",
    words: { opens: marked ? says.off : says.mark, more: { label: marked ? says.takes : says.marks, go: mark } },
    on: (tip) => ({
      ...tip,
      ...TAKES_RIGHT_CLICK,
      onContextMenu: (e) => {
        // A finger held there sends one too on some phones.
        if (e.button !== 2 && !e.ctrlKey) return tip.onContextMenu(e);
        e.preventDefault();
        mark();
      },
    }),
  };
}

function Stop(props: {
  readonly stop: MapStopFacts;
  readonly map: MapFacts;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly actionKey: ActionKey | undefined;
  readonly here: boolean;
  readonly hereWord: string | null;
  /** The word on the stop's upper rim, in place of beside it: a map drawn across has the row before it there. */
  readonly hereOver: boolean;
  readonly planned: boolean;
  readonly plot: ((id: string) => void) | null;
  readonly glyph: string;
  readonly who: StopWho | undefined;
  readonly ink: MapInks;
  readonly drawn: MapDrawn | undefined;
  readonly lies: Lies | "off" | null;
}) {
  const s = props.stop, { plot } = props;
  const word = props.map.kinds[s.kind] ?? s.kind;
  if (s.lifted !== undefined) return <LiftedStop stop={s} word={word} x={props.x} y={props.y} size={props.size} />;
  const open = props.actionKey !== undefined;
  // A stop ahead may be pressed to plot the course through it; one behind the player is only looked at.
  const ahead = plot !== null && !open && s.been === undefined && !props.here;
  // The tooltip says the kind and what it holds and pays, so a harder fight says its pay before it is chosen.
  // What it left behind or what waits there is said with it, so pointing at the stop tells its whole story; a stop a
  // press marks on the way planned says so, and a marked one that a press takes it off (ask G2-plot-tip).
  const says = stopSays(s);
  const what = says === "" ? word : `${word}: ${says}`;
  const { who } = props;
  const named = useStopPage(who === undefined ? s : { ...s, name: who.name }, word), page = props.drawn?.page === undefined ? named : props.drawn.page(s);
  const { name: _, ...unnamed } = s;
  // One whose words are its kind's alone says what such a stop is, as the key does.
  const kind = useKindTerm(word), short = ahead || open ? (says === "" && who === undefined && s.name === undefined ? kind?.short ?? "" : "") : "";
  const marks = marking(props.planned, open && plot !== null ? () => plot(s.id) : null);
  const line = [short, who === undefined ? stopLine(s) : `${what}. ${stopLine(unnamed)}`.trim(), ahead ? (props.planned ? PLOT_LINE.marked : PLOT_LINE.mark) : marks.line].filter((x) => x !== "").join(" ");
  const tip = marks.on(useTip({ title: who?.name ?? what, line, ...marks.words }, { page: who?.page ?? page }));
  const label = who === undefined ? word : `${who.name}, ${word}`;
  const size = open ? props.size * 1.12 : props.size;
  const look: CSSProperties = {
    position: "absolute",
    left: props.x - size / 2,
    top: props.y - size / 2,
    width: size,
    height: size,
    minWidth: 0,
    minHeight: 0,
    padding: 0,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    textTransform: "none",
    background: open ? "var(--hot)" : s.been === "taken" ? "var(--ink)" : props.ink.stop,
    color: open ? "var(--on-hot)" : s.been === "taken" ? "var(--paper)" : "var(--on-paper)",
    border: `${props.here ? 4 : 2}px solid ${props.here ? props.ink.here : "var(--line)"}`,
    // Clear of an open stop's own ground, which may be of the same ink.
    boxShadow: !props.planned ? undefined : open ? `0 0 0 3px var(--ink), 0 0 0 7px ${props.ink.course}` : `0 0 0 4px ${props.ink.course}`,
    ...FADES,
    opacity: props.lies === "off" ? OFF : s.been === "passed" ? 0.45 : 1,
    ...props.drawn?.look(s, { open, planned: props.planned, lies: props.lies }),
  };
  // A tooltip keeps off the stops on the ways it is read for. A map the game draws shows in its own hand which one is pointed at.
  const attrs: Record<string, string> = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (open ? "next" : "ahead"), ...(props.here ? { "aria-current": "location" } : {}), ...(props.lies === "to" || props.lies === "from" ? { [TIP_SPARE]: "stop" } : {}), ...(props.drawn === undefined ? {} : { [ATTR.outline]: "own" }) };
  // On a map the game draws, who waits stands in his room, not on its sign.
  const sign = who === undefined || props.drawn !== undefined ? <Glyph name={props.glyph} size={Math.round(props.size * (props.drawn?.glyph ?? 0.54))} title={label} /> : <StopHead who={who} glyph={props.glyph} label={label} size={size - 2 * (props.here ? 4 : 2)} />;
  const glyph = (
    <>
      {sign}
      <StopReach of={props.drawn?.reach?.(s)} x={props.x - size / 2} y={props.y - size / 2} />
    </>
  );
  // Marked beside the stop, on its left where there is room, so the paths going on from it are not covered.
  const leftOf = props.x - size / 2 - 84 >= 0;
  const marker = !props.here || props.hereWord === null ? null : props.hereOver ? (
    <span className="display" aria-hidden="true" style={{ position: "absolute", left: props.x, top: props.y - size / 2 - 8, transform: "translateX(-50%)", padding: "0 6px", borderRadius: 999, background: "var(--ink)", color: "var(--paper)", border: `1px solid ${props.ink.here}`, fontSize: "var(--fs-2xs)", lineHeight: 1.25, whiteSpace: "nowrap", pointerEvents: "none" }}>
      {props.hereWord}
    </span>
  ) : (
    <span className="display small" aria-hidden="true" style={{ position: "absolute", left: leftOf ? props.x - size / 2 - 84 : props.x + size / 2 + 8, width: 76, top: props.y - 10, textAlign: leftOf ? "right" : "left", color: "var(--focus)", pointerEvents: "none" }}>
      {props.hereWord}
    </span>
  );
  if (open)
    return (
      <>
        <ActionButton actionKey={props.actionKey!} tip={tip} control={`stop-${s.id}`} attrs={attrs} style={look}>
          {glyph}
        </ActionButton>
        {marker}
      </>
    );
  return (
    <>
      {ahead ? (
        <UiButton onClick={() => plot(s.id)} selected={props.planned} label={label} control={`plot-${s.id}`} tip={tip} attrs={attrs} style={look}>
          {glyph}
        </UiButton>
      ) : (
        <div {...attrs} {...tip} role="img" aria-label={label} style={look}>
          {glyph}
        </div>
      )}
      {marker}
    </>
  );
}

/** Who waits at a stop, in its circle of `size`, and its kind's glyph on the rim, as the key names it. */
export function StopHead(props: { readonly who: StopWho; readonly glyph: string; readonly label: string; readonly size: number }) {
  const { size } = props;
  const badge = Math.max(18, Math.round(size * 0.36));
  return (
    <span role="img" aria-label={props.label} data-stop-who={props.who.name} style={{ position: "relative", display: "block", width: size, height: size }}>
      <span style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", display: "grid", placeItems: "center" }}>{props.who.head(size)}</span>
      <span aria-hidden="true" style={{ position: "absolute", right: -badge * 0.3, top: -badge * 0.3, width: badge, height: badge, boxSizing: "border-box", borderRadius: "50%", display: "grid", placeItems: "center", background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-hair) solid var(--line)" }}>
        <Glyph name={props.glyph} size={Math.round(badge * 0.66)} />
      </span>
    </span>
  );
}

/** A stop taken off the map (page.ts `ATTR.stopLifted`): a square hole where it stood, never pressed, saying what became of it. */
function LiftedStop(props: { readonly stop: MapStopFacts; readonly word: string; readonly x: number; readonly y: number; readonly size: number }) {
  const says = props.stop.lifted!.says;
  const tip = useTip({ title: props.word, line: says }, { focusable: false, page: useStopPage(props.stop, props.word) });
  // On a phone it is tapped for its words: never under a tap's size.
  const phone = useForm() === "phone";
  const size = phone ? Math.max(PHONE.tap, props.size * 0.8) : props.size * 0.8;
  return (
    <div
      {...tip}
      role="img"
      aria-label={`${props.word}: ${says}`}
      {...{ [ATTR.stop]: props.stop.id, [ATTR.stopKind]: props.stop.kind, [ATTR.stopLifted]: "" }}
      style={{ position: "absolute", left: props.x - size / 2, top: props.y - size / 2, width: size, height: size, borderRadius: 3, background: "var(--ink)", border: "var(--stroke-hair) dashed var(--line)", boxShadow: "inset 0 0 0 4px var(--ink)" }}
    />
  );
}
