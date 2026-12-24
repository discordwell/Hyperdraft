// The road's own post by the line where a stop takes health for something: what stands one stop on, by the chart's sign and
// its name there, one board for each way that leads on. A price paid in health is weighed against the next stop
// (2026-12-23), so it is seen before the choice is made. It stands in the place, as the line's other signals do: it is no
// control, and says nothing of whether the choice is wise.

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { Bosses, oneOn } from "./chart.tsx";
import { waitingAt } from "./chart.tsx";
import { StopSign } from "./sheet/pictures.tsx";
import type { TextPx } from "./text.ts";
import { DRAWN_PX } from "./text.ts";

type Next = ReturnType<typeof oneOn>;

const SIZE = {
  desk: { x: 24, top: 102, board: 52, gap: 7, px: 18, pole: 9, pad: 14 },
  phone: { x: 8, top: 35, board: 25, gap: 3, px: 13, pole: 5, pad: 8 },
} as const;
/** How wide a letter of the display face is, of its size: a board is laid before it is drawn, and never too narrow. */
const LETTER = 0.52;

export type Post = { readonly x: number; readonly top: number; readonly foot: number; readonly board: number; readonly px: number; /** How far it reaches from the page's left: her train stops clear of it. */ readonly right: number };

/** The post under the page's name, down to `foot`: its boards as tall as they may be with that many of them, and as wide as their words. */
export function postLay(next: Next, foot: number, phone: boolean, tx: TextPx = DRAWN_PX): Post {
  const S = SIZE[phone ? "phone" : "desk"];
  const board = Math.min(S.board, (foot - S.top - S.gap) / next.length - S.gap);
  const px = Math.max(S.px, Math.min(tx(S.px), board * 0.7));
  const words = Math.max(...next.map((s) => s.name.length)) * px * LETTER;
  return { x: S.x, top: S.top, foot, board, px, right: Math.ceil(S.x + board + words + 2 * S.pad) };
}

export function Milepost(props: { readonly next: Next; readonly act: number; readonly bosses: Bosses; readonly at: Post; readonly phone: boolean }) {
  const { next, act, at } = props;
  const S = SIZE[props.phone ? "phone" : "desk"];
  const sign = at.board - (props.phone ? 3 : 8);
  return (
    <div data-region="milepost" role="img" aria-label={`Next: ${next.map((s) => s.name).join(", or ")}`} style={{ position: "absolute", left: at.x, top: at.top, height: at.foot - at.top, pointerEvents: "none" }}>
      <span style={{ position: "absolute", left: at.board * 0.36, top: -S.pole, bottom: 0, width: S.pole, borderRadius: `${S.pole}px ${S.pole}px 0 0`, background: "linear-gradient(90deg, var(--game-ink-steel), var(--game-ink-slate) 45%, var(--game-ink-slate-deep))", border: "2px solid var(--game-ink-plum-deep)" }} />
      <span style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: S.gap }}>
        {next.map((s) => (
          <span key={s.id} data-next={s.kind} className="display" style={{ display: "flex", alignItems: "center", gap: S.pad / 3, height: at.board, boxSizing: "border-box", padding: `0 ${S.pad}px 0 ${S.pad / 3}px`, borderRadius: 5, background: "var(--game-ink-slate-deep)", border: `${props.phone ? 1.5 : 3}px solid var(--game-ink-plum-deep)`, boxShadow: `inset 0 0 0 ${props.phone ? 1 : 2}px var(--game-ink-steel)`, color: "var(--game-ink-bone)", fontSize: at.px, lineHeight: 1, whiteSpace: "nowrap" }}>
            <span style={{ flex: "none", width: sign, height: sign }}>
              {s.kind === LAST_STOP ? (
                <Art artKey={waitingAt(act, props.bosses).art} w={sign} h={sign} fit="contain" alt="" />
              ) : (
                <svg viewBox="-42 -68 84 80" style={{ display: "block", width: "100%", height: "100%", overflow: "visible" }}>
                  <StopSign kind={s.kind} foes={s.foes} u={1} />
                </svg>
              )}
            </span>
            {s.name}
          </span>
        ))}
      </span>
    </div>
  );
}
