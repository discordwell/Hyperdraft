// The act's map on a phone, drawn across (the YARD kit, delve stage 2, 2026-12-19; coordinator's choice d): the shell's
// RunMap draws an act up or down, and seven rows of stops a finger's size do not stand down a phone held landscape. The
// act's first row stands at the left, by the house, its last at the right; the stops of a row spread down its column.
// Each open stop is the same control the desk's map draws (`stop-<id>`, its data-stop marks), so a press, a test and the
// harness read it alike; a stop not open is a picture whose tap says what it is.

import type { CSSProperties } from "react";
import type { ActionKey, Rect } from "../../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { mapLayout } from "../../../../packages/shell/src/ui/RunMap.tsx";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { AtBoss, AtNext, WalkEvent } from "../shape.tsx";
import { metalInk } from "../bar.tsx";
import { WaitMark } from "../waits.tsx";
import { Arrives, Walks } from "../walk.tsx";
import { HARDER_KINDS, HERE_ART, mapGlyphs, stopPays, wayWords } from "../grid.tsx";
import { RUN } from "../skin.tsx";
import { phoneMapGeometry } from "./pages.tsx";
import { lineH } from "./rect.tsx";

type Stop = MapFacts["stops"][number];

/** How tall he who waits with the boss stands, under the boss's stop and over the key. */
const WAIT_H = 30;

/** Each stop's centre on the map across, and the stop's size (pages.tsx `phoneMapGeometry`). */
export function acrossCentres(map: MapFacts, box: Rect): { readonly stop: number; readonly under: boolean; readonly at: ReadonlyMap<string, { readonly x: number; readonly y: number }> } {
  const lay = mapLayout(map);
  const rows = Math.max(0, ...[...lay.values()].map((p) => p.row)) + 1;
  const byRow = new Map<number, string[]>();
  for (const s of map.stops) {
    const p = lay.get(s.id);
    if (p === undefined) continue;
    byRow.set(p.row, [...(byRow.get(p.row) ?? []), s.id]);
  }
  for (const ids of byRow.values()) ids.sort((a, b) => (lay.get(a)?.x ?? 0) - (lay.get(b)?.x ?? 0));
  const widest = Math.max(1, ...[...byRow.values()].map((x) => x.length));
  const g = phoneMapGeometry(rows, widest, box);
  const at = new Map<string, { readonly x: number; readonly y: number }>();
  for (const [row, ids] of byRow) ids.forEach((id, i) => at.set(id, g.at(row, i, ids.length)));
  return { stop: g.stop, under: g.under, at };
}

function StopMark(props: { readonly s: Stop; readonly word: string; readonly k: ActionKey | undefined; readonly c: { readonly x: number; readonly y: number }; readonly size: number; readonly here: boolean }) {
  const { s } = props;
  // What a fight ahead is marked with: a harder one's crossed picks, or the ore a plain one pays, in its metal's ink.
  const pay = s.been !== undefined ? undefined : HARDER_KINDS.has(s.kind) ? { glyph: "elite" as const, ink: undefined } : stopPays(s).map((p) => ({ glyph: "ore" as const, ink: p.metal === undefined ? undefined : metalInk(p.metal) }))[0];
  const words = wayWords(s, props.word);
  const tip = useTip(words, props.k === undefined ? { acts: false, focusable: false } : undefined);
  const open = props.k !== undefined;
  const attrs: Record<string, string> = { "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (open ? "next" : "ahead"), ...(props.here ? { "aria-current": "location" } : {}) };
  const look: CSSProperties = {
    position: "absolute",
    left: props.c.x - props.size / 2,
    top: props.c.y - props.size / 2,
    width: props.size,
    height: props.size,
    minWidth: 0,
    minHeight: 0,
    padding: 0,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    boxSizing: "border-box",
    background: open ? "var(--hot)" : RUN.shut[1],
    color: open ? "var(--on-hot)" : "var(--paper)",
    border: props.here ? "3px solid var(--focus)" : "2px solid var(--line)",
    opacity: s.been === "passed" ? 0.45 : 1,
  };
  const glyph = <Glyph name={mapGlyphs()[s.kind] ?? "fight"} size={Math.round(props.size * 0.56)} title={props.word} />;
  const badge = pay !== undefined ? (
    <span aria-hidden="true" data-pays-of={s.id} style={{ ...(pay.ink === undefined ? {} : ({ "--ore-fill": pay.ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties)), position: "absolute", right: -4, top: -4, width: 18, height: 18, borderRadius: "50%", display: "grid", placeItems: "center", background: "var(--paper)", color: "var(--ink)", border: "var(--stroke-hair) solid var(--ink)" }}>
      <Glyph name={pay.glyph} size={12} />
    </span>
  ) : null;
  if (open)
    return (
      <ActionButton actionKey={props.k!} tip={tip} control={`stop-${s.id}`} attrs={attrs} style={look}>
        {glyph}
        {badge}
      </ActionButton>
    );
  return (
    <span {...tip} {...attrs} role="img" aria-label={`${words.title}. ${words.line}`} style={look}>
      {glyph}
      {badge}
    </span>
  );
}

/** The act's map across in `box` (page coordinates), its key under it on the act's shut rock. */
export function PhoneMap(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly box: Rect; readonly keyBox: Rect; readonly hero: string; readonly walk?: WalkEvent | null; readonly atBoss?: AtBoss | undefined; readonly atNext?: AtNext | undefined }) {
  const { map, box } = props;
  const c = acrossCentres(map, box);
  // One entry a word: kinds the game words alike ("Fight") are one in the key.
  const last = map.stops.find((s) => s.kind === LAST_STOP);
  const foot = last === undefined ? undefined : c.at.get(last.id);
  // On her way she is seen: a phone's map marks where she stands by the stop's rim alone.
  const goes = props.walk == null ? undefined : c.at.get(props.walk.to), from = map.at === null ? undefined : c.at.get(map.at);
  const kinds = [...new Map(map.stops.map((s) => [map.kinds[s.kind] ?? s.kind, s.kind] as const)).values()];
  return (
    <div data-region="act-map" data-map-across="" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, color: "var(--paper)" }}>
      <svg aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
        {map.paths.map(([a, b]) => {
          const p = c.at.get(a);
          const q = c.at.get(b);
          if (p === undefined || q === undefined) return null;
          const taken = map.stops.find((s) => s.id === b)?.been === "taken";
          return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="var(--paper)" strokeWidth={taken ? 4 : 2} strokeDasharray={taken ? undefined : "5 5"} opacity={taken ? 0.95 : 0.7} />;
        })}
      </svg>
      {map.stops.map((s) => {
        const at = c.at.get(s.id);
        if (at === undefined) return null;
        return <StopMark key={s.id} s={s} word={map.kinds[s.kind] ?? s.kind} k={props.open[s.id]} c={at} size={c.stop} here={map.at === s.id} />;
      })}
      {props.atBoss !== undefined && foot !== undefined && <WaitMark comes at={props.atBoss} h={WAIT_H} beside style={{ position: "absolute", left: foot.x, top: foot.y + c.stop / 2 + 6, transform: "translateX(-50%)" }} />}
      {props.atNext?.stops.map((id) => {
        const at = c.at.get(id);
        return at === undefined ? null : <WaitMark comes key={id} at={props.atNext!} h={WAIT_H} beside style={{ position: "absolute", left: at.x, top: at.y - c.stop / 2 - WAIT_H - 2, transform: "translateX(-50%)" }} />;
      })}
      {goes !== undefined && <Walks art={HERE_ART} from={from === undefined ? null : { x: from.x, y: from.y + c.stop / 2 }} to={{ x: goes.x, y: goes.y + c.stop / 2 }} h={Math.round(c.stop * 1.5)} />}
      {goes !== undefined && <Arrives at={goes} size={c.stop} />}
      <div data-map-key="" style={{ position: "absolute", left: props.keyBox.x, top: props.keyBox.y, width: props.keyBox.w, height: props.keyBox.h, boxSizing: "border-box", padding: "4px 8px", display: "flex", flexWrap: "wrap", alignContent: "center", columnGap: 12, rowGap: 2, fontSize: 12, lineHeight: `${lineH(12)}px`, background: RUN.shut[1], border: "var(--stroke) solid var(--ink)", borderRadius: 8 }}>
        {kinds.map((k) => (
          <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
            <Glyph name={mapGlyphs()[k] ?? "fight"} size={14} />
            {map.kinds[k] ?? k}
          </span>
        ))}
      </div>
    </div>
  );
}
