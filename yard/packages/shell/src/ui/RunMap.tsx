// The act's map of branching paths (page.ts `MapFacts`; BRIEF 5.27, the owner: "you can see roughly what's ahead ... and
// you can see the paths in advance so you can basically plot your way out through the act"). A game whose run layer
// declares a map draws it with this, or draws its own with the same attributes: every stop with its kind's glyph, its
// kind's word as its label and tooltip, and every path between stops, the whole act at once, so the golden rule
// (`screen.map-shows-ahead`) holds by default. The stops the player may take now are buttons that send their action.
//
// Its look is the game's: a picture of the world under it (`backdrop`, an art key: the place drawn as a thing of the
// game's world), the stops' glyphs from the game's table, by kind, and the skin's colours.

import type { CSSProperties } from "react";
import type { ActionKey } from "../engine.ts";
import type { MapFacts } from "../page.ts";
import { Art } from "./Art.tsx";
import { Glyph } from "./Glyph.tsx";

export type RunMapProps = {
  readonly map: MapFacts;
  /** The stops the player may take now, by stop id, each with the legal action that takes it (RunLayer.open). */
  readonly open: Readonly<Record<string, ActionKey>>;
  /** Sends a stop's action when it is taken. */
  readonly take: (key: ActionKey) => void;
  /** The box the map fills, in design pixels. */
  readonly w: number;
  readonly h: number;
  /** The glyph each kind of stop draws, by kind; absent: the glyph named as the kind. */
  readonly glyphs?: Readonly<Record<string, string>>;
  /** A picture of the place under the map (an art key), so the map reads as a thing of the game's world. */
  readonly backdrop?: string;
  readonly style?: CSSProperties;
};

/** Each stop's row (its longest way from a first stop) and place along its row, from 0 to 1 each way. */
export function mapLayout(map: MapFacts): ReadonlyMap<string, { readonly x: number; readonly y: number; readonly row: number }> {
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
  for (const s of map.stops) depth(s.id, new Set());
  const rows = Math.max(0, ...row.values());
  const out = new Map<string, { x: number; y: number; row: number }>();
  for (let r = 0; r <= rows; r++) {
    const here = map.stops.filter((s) => row.get(s.id) === r);
    here.forEach((s, i) => out.set(s.id, { x: (i + 1) / (here.length + 1), y: rows === 0 ? 0.5 : 1 - r / rows, row: r }));
  }
  return out;
}

const STOP = 56;

export function RunMap(props: RunMapProps) {
  const { map, w, h } = props;
  const pad = STOP;
  const at = mapLayout(map);
  const px = (id: string) => {
    const p = at.get(id) ?? { x: 0.5, y: 0.5 };
    return { x: pad + p.x * (w - 2 * pad), y: pad + p.y * (h - 2 * pad) };
  };
  return (
    <div data-region="map" style={{ position: "relative", width: w, height: h, ...props.style }}>
      {props.backdrop !== undefined && (
        <div style={{ position: "absolute", inset: 0 }}>
          <Art artKey={props.backdrop} w={w} h={h} />
        </div>
      )}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {map.paths.map(([a, b]) => {
          const p = px(a);
          const q = px(b);
          const taken = map.at === a || props.open[b] !== undefined;
          return <line key={`${a}>${b}`} data-path={`${a}>${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="currentColor" strokeWidth={taken ? 4 : 2} strokeDasharray={taken ? undefined : "6 6"} />;
        })}
      </svg>
      {map.stops.map((s) => {
        const p = px(s.id);
        const word = map.kinds[s.kind] ?? s.kind;
        const key = props.open[s.id];
        const here = map.at === s.id;
        const look: CSSProperties = { position: "absolute", left: p.x - STOP / 2, top: p.y - STOP / 2, width: STOP, height: STOP, padding: 0, borderRadius: "50%", display: "grid", placeItems: "center", opacity: key !== undefined || here ? 1 : 0.85 };
        const glyph = <Glyph name={props.glyphs?.[s.kind] ?? s.kind} size={30} title={word} />;
        return key === undefined ? (
          <div key={s.id} data-stop={s.id} data-stop-kind={s.kind} aria-label={word} data-tip={word} {...(here ? { "aria-current": "location" as const } : {})} style={look}>
            {glyph}
          </div>
        ) : (
          <button key={s.id} type="button" data-stop={s.id} data-stop-kind={s.kind} aria-label={word} data-tip={word} data-action-key={key} onClick={() => props.take(key)} style={look}>
            {glyph}
          </button>
        );
      })}
    </div>
  );
}
