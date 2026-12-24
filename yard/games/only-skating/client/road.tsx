// The whole road of a run that has ended, an act to a line, on the sheet the act's map is (paper-map.tsx): who stood at each
// stop she came to, and at its end whoever she fell to, on his red base. It lies where the act's map lies (map-over.tsx), whose
// own act is the last of it: after a run lost in the Last Park that map held two stops of the thirty she had come (2026-12-24).

import type { CSSProperties } from "react";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { MapFacts, Size } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { cutOut } from "./art.tsx";
import { cornerSizes } from "./margins.ts";
import type { Walked } from "./diary.ts";
import type { Reads, Stop } from "./grid.tsx";
import { mapGlyphs, stopWords } from "./grid.tsx";
import { Base, PaperMap, WRITTEN, sheetOf } from "./paper-map.tsx";
import { COSTS, MAP } from "./skin/palette.ts";
import { StopFigure, bossFoe, standsAt } from "./stop-figure.tsx";

/** What a line keeps at its left for its act's name, and how high its stops' feet stand in it, in shares of the sheet's width and the line's height. */
const NAME = 0.085, FEET = 0.8;
/** The most a stop is, and how tall and broad whoever stands there is on it, in stops; the act's last one is so much larger. */
const MOST = { desk: 76, phone: 34 } as const, STANDS = { tall: 1.5, broad: 1.65 } as const, LAST = 1.25;
/** How far over a line its tallest is, and under it the bases, in stops. */
const HEAD = STANDS.tall * LAST, UNDER = 0.35;

export type LaidStop = { readonly stop: Stop; readonly x: number; readonly y: number; readonly size: number };
/** Where everything of the road is on a sheet of `w` by `h`: a line an act, all of them of one length of stops, and the first of them under the signs at the page's corner, which end `top` px down the sheet. */
export function roadLay(acts: readonly Walked[], w: number, h: number, top: number, phone: boolean): { readonly stop: number; readonly lines: readonly { readonly act: number; readonly y: number; readonly stops: readonly LaidStop[] }[] } {
  const high = (h - top) / acts.length, long = Math.max(...acts.map((a) => a.stops.length), 1), from = w * NAME, apart = (w - from) / (long + 0.3);
  const stop = Math.min(MOST[phone ? "phone" : "desk"], apart / STANDS.broad, high / (HEAD + UNDER));
  return {
    stop,
    lines: acts.map(({ act, stops }, i) => {
      const y = Math.round(top + high * i + Math.min(Math.max(high * FEET, stop * HEAD), high - stop * UNDER));
      return { act, y, stops: stops.map((s, k) => ({ stop: s as Stop, x: Math.round(from + apart * (k + 0.5)), y, size: stop * (s.kind === LAST_STOP ? LAST : 1) })) };
    }),
  };
}

export function RoadOfRun(props: { readonly acts: readonly Walked[]; /** Whether it ends where she fell. */ readonly lost: boolean; readonly reads: Reads; readonly kinds: MapFacts["kinds"]; readonly room: Size }) {
  const { acts, room } = props, phone = useForm() === "phone", sheet = sheetOf(room.w, room.h, phone), signs = cornerSizes(room.w, phone);
  const { stop, lines } = roadLay(acts, sheet.w, sheet.h, signs.foot - sheet.y, phone);
  const u = room.w / 1728, last = lines.at(-1);
  return (
    <div data-region="road" style={{ position: "relative", width: room.w, height: room.h }}>
      <PaperMap act={last?.act ?? 1} x={sheet.x} y={sheet.y} w={sheet.w} h={sheet.h} u={u} signs={signs.x} foot={signs.foot} phone={phone} />
      <div style={{ position: "absolute", left: sheet.x, top: sheet.y, width: sheet.w, height: sheet.h }}>
        <svg width={sheet.w} height={sheet.h} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {lines.filter((l) => l.stops.length > 1).flatMap((l) => [{ w: 10, ink: MAP.road }, { w: 5, ink: COSTS.hers }].map(({ w, ink }) => <line key={`${l.act}:${w}`} x1={l.stops[0]!.x} x2={l.stops.at(-1)!.x} y1={l.y} y2={l.y} stroke={ink} strokeWidth={Math.max(2, (w * stop) / 80)} strokeLinecap="round" />))}
        </svg>
        {lines.map((l) => (
          <div key={l.act}>
            <span className="display" style={{ ...WRITTEN, ...NAMED, left: sheet.w * 0.022, top: l.y, fontSize: phone ? 18 : 40 * u }}>{`Act\u00a0${l.act}`}</span>
            {l.stops.map((s, i) => <Stood key={s.stop.id} at={s} plain={stop} word={props.kinds[s.stop.kind] ?? ""} reads={props.reads} fell={props.lost && l === last && i === l.stops.length - 1} />)}
          </div>
        ))}
      </div>
    </div>
  );
}
const NAMED: CSSProperties = { position: "absolute", transform: "translateY(-72%)", lineHeight: 1, whiteSpace: "nowrap" };

/** Whoever stood at a stop, or what it was, on her mint once he is behind her and on red where she fell. A picture, saying what it is as it did on its map. */
function Stood(props: { readonly at: LaidStop; readonly plain: number; readonly word: string; readonly reads: Reads; readonly fell: boolean }) {
  const { stop, x, y, size } = props.at, glyph = mapGlyphs()[stop.kind] ?? "unknown", boss = stop.kind === LAST_STOP && stop.case !== undefined ? bossFoe(stop.case) : null;
  const words = stopWords(stop, props.word, props.reads), tip = useTip(words, { focusable: false }), who = boss === null ? standsAt(stop, glyph) : { art: cutOut(boss) };
  const most = { tall: size * STANDS.tall, broad: size * STANDS.broad };
  return (
    <div {...tip} role="img" aria-label={words.title} data-road-stop={stop.kind} {...(props.fell ? { "data-fell": "" } : {})} style={{ position: "absolute", left: x - size / 2, top: y - most.tall, width: size, height: most.tall + size * 0.2, isolation: "isolate" }}>
      <span style={{ position: "absolute", zIndex: -1, left: "50%", top: most.tall, width: 0, height: 0 }}>
        <span style={{ position: "absolute", left: -size / 2, top: -size * 0.84, width: size, height: size }}><Base rim={props.fell ? "hard" : "been"} size={size} stop={props.plain} /></span>
      </span>
      <span style={{ position: "absolute", left: "50%", top: most.tall, width: 0, height: 0 }}>{who === null ? <Glyph name={glyph} size={size * 0.6} /> : <StopFigure who={who} most={most} />}</span>
    </div>
  );
}
