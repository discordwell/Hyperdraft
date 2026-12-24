// The lesson (game.ts `GameClient.boards`; as asked, 2026-12-23): over the game's own fight page, one sentence under the
// bar with a mark for each step, SKIP at every moment, and a ring round what to touch now. It draws nothing of the board and takes no press but SKIP's: the store opens
// the boards and reads what each try came to (app/store.ts `openBoards`).

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameShape, BoardsNow, LessonBoard } from "../game.ts";
import { LESSON_TRIES } from "../game.ts";
import { levelOf } from "../stage/level.ts";
import { asText } from "../theme/text.ts";
import { drawn, meets } from "../wiki/Tutorial.tsx";
import type { Box } from "../wiki/Tutorial.tsx";
import { useForm } from "./box.ts";
import { useSnap, useStore } from "./context.tsx";
import { useInputKind } from "./input.ts";

/** What the lesson says beside its steps' own sentences. */
export const BOARDS_SAY = { skip: "Skip", again: "Again." } as const;

/** `covered`: a drawer, a panel or the wiki is over the page: the lesson waits under it. */
export function BoardsLayer(props: { readonly covered: boolean }) {
  const store = useStore();
  const now = useSnap().shell.boards ?? null;
  const step = now === null ? undefined : store.game.boards?.[now.at];
  return now === null || step === undefined || props.covered ? null : <Step now={now} step={step as LessonBoard<GameShape>} />;
}

/** What stands over the field and must stay in sight: every figure, its plate, its marks, what it will do, and a line said. */
export const STANDS = "[data-figure-tip], [data-plate-of], [data-marks-of], [data-intent-of], [data-stage-line] > *, [data-region=corner]";
/** What a phone's sentence may take of the box's width before it breaks to a second line. */
const PHONE_WORDS_W = 176;

/**
 * Where the lesson's box stands from the left (`w` by `h`, its top at `y`, in a box `room` wide): in the middle, or where
 * something that `stands` reaches down into its row, in the free stretch of the row nearest the middle that holds it, else
 * the widest. Regression (its first play on a phone, 2026-12-23): it lay over the number a foe would strike for.
 */
export function boardsAt(size: { readonly w: number; readonly h: number }, y: number, room: number, stands: readonly Box[]): number {
  const GAP = 8;
  const middle = (room - size.w) / 2;
  const free: { readonly from: number; readonly to: number }[] = [];
  let from = GAP;
  for (const b of stands.filter((s) => s.y < y + size.h && y < s.y + s.h).sort((p, q) => p.x - q.x)) {
    if (b.x - GAP > from) free.push({ from, to: b.x - GAP });
    from = Math.max(from, b.x + b.w + GAP);
  }
  if (room - GAP > from) free.push({ from, to: room - GAP });
  const within = (f: { readonly from: number; readonly to: number }): number => Math.max(f.from, Math.min(middle, f.to - size.w));
  const holds = free.filter((f) => f.to - f.from >= size.w).sort((p, q) => Math.abs(within(p) - middle) - Math.abs(within(q) - middle));
  const best = holds[0] ?? [...free].sort((p, q) => q.to - q.from - (p.to - p.from))[0];
  return best === undefined ? middle : within(best);
}

const GLOW = "@keyframes yard-lesson-glow { 50% { box-shadow: 0 0 0 6px var(--focus); opacity: 0.55; } }";
const LAYER = "calc(var(--z-flight) + 5)";

function Step({ now, step }: { readonly now: BoardsNow; readonly step: LessonBoard<GameShape> }) {
  const store = useStore();
  const snap = useSnap();
  const input = useInputKind();
  const phone = useForm() === "phone";
  const moves = levelOf(snap.shell.settings.motion) !== "off";
  const seen = { model: snap.model, obs: snap.obs, input, shown: now.wrong >= LESSON_TRIES };
  // Nothing is asked for while a try plays, and the sentence it was made on stands.
  const still = snap.shell.busy || now.done === true, full = now.done === true ? now.at + 1 : now.at;
  const at = still ? [] : step.at(seen);
  const asked = useRef<{ readonly step: LessonBoard<GameShape>; readonly says: string } | null>(null);
  if (!still || asked.current?.step !== step) asked.current = { step, says: step.says(input, seen) };
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ readonly of: string; readonly x: number; readonly y: number; readonly rings: readonly Box[] } | null>(null);
  const measure = () => {
    const el = ref.current;
    const box = el?.offsetParent as HTMLElement | null | undefined;
    if (el === null || box === null || box === undefined) return;
    const scale = box.offsetWidth === 0 ? 1 : box.getBoundingClientRect().width / box.offsetWidth;
    const bar = drawn(box, scale, "[data-region=run-bar]")[0];
    const y = (bar === undefined ? 0 : bar.y + bar.h) + (phone ? 4 : 12);
    const size = { w: el.offsetWidth, h: el.offsetHeight };
    const stands = drawn(box, scale, STANDS);
    const rings = at.flatMap((what) => drawn(box, scale, what).slice(0, 1));
    const of = `${snap.shell.session} ${size.w}`;
    setPlace((p) => {
      // It stays where it is while a try plays and figures move, and at rest while nothing stands under it.
      const stays = p !== null && (snap.shell.busy || (p.of === of && !stands.some((s) => meets({ x: p.x, y, ...size }, s))));
      const next = { of: stays ? p.of : of, x: stays ? p.x : Math.round(boardsAt(size, y, box.offsetWidth, stands)), y, rings };
      return JSON.stringify(p) === JSON.stringify(next) ? p : next;
    });
  };
  useLayoutEffect(measure);
  // What it rings moves (a card dealt, a window resized): the ring follows.
  const latest = useRef(measure);
  latest.current = measure;
  useEffect(() => {
    const timer = setInterval(() => latest.current(), 250);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <style>{GLOW}</style>
      {place?.rings.map((r, i) => (
        <div key={i} data-lesson-ring={at[i]} aria-hidden="true" style={{ position: "absolute", left: r.x - 4, top: r.y - 4, width: r.w + 8, height: r.h + 8, border: "var(--stroke-heavy) solid var(--focus)", borderRadius: "var(--radius)", zIndex: LAYER, pointerEvents: "none", animation: moves ? "yard-lesson-glow 1.2s ease-in-out infinite" : undefined }} />
      ))}
      <div ref={ref} data-region="boards" data-lesson-step={now.at} className="tip" style={{ position: "absolute", left: place?.x ?? 0, top: place?.y ?? 0, visibility: place === null ? "hidden" : "visible", width: "max-content", display: "flex", alignItems: "center", gap: phone ? 10 : 16, padding: phone ? "4px 4px 4px 12px" : "6px 8px 6px 18px", border: "var(--stroke) solid var(--line)", boxShadow: "var(--shadow-hard)", zIndex: LAYER, pointerEvents: "none" }}>
        <div style={{ display: "flex", flexDirection: phone ? "column" : "row", alignItems: phone ? "flex-start" : "center", gap: phone ? 4 : 16 }}>
          <span role="img" aria-label={`Step ${now.at + 1} of ${now.of}`} style={{ display: "flex", gap: phone ? 4 : 6 }}>
            {Array.from({ length: now.of }, (_, i) => (
              <i key={i} data-pip={i < full ? "done" : i === now.at ? "now" : ""} style={{ width: phone ? 7 : 10, height: phone ? 7 : 10, borderRadius: "50%", border: "1.5px solid currentColor", background: i < full ? "currentColor" : i === now.at ? "var(--focus)" : "transparent" }} />
            ))}
          </span>
          <span role="status" data-lesson-says="" style={phone ? { fontSize: asText(15), lineHeight: 1.15, maxWidth: PHONE_WORDS_W, textWrap: "balance" } : { fontSize: "var(--fs-xl)", lineHeight: 1.2, whiteSpace: "nowrap" }}>
            {now.wrong > 0 && <b>{BOARDS_SAY.again} </b>}
            {asked.current?.says}
          </span>
        </div>
        <button type="button" data-control="lesson-skip" onClick={() => store.send({ kind: "boards", open: false })} style={{ pointerEvents: "auto", flex: "none", minHeight: phone ? 44 : 32, minWidth: phone ? 52 : 0, padding: "0 12px" }}>
          {BOARDS_SAY.skip.toUpperCase()}
        </button>
      </div>
    </>
  );
}
