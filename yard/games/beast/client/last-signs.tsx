// The two signs of SCP-3125's second fight that belong to nobody who stands there (2026-12-25, as asked, BRIEF 5.168;
// mechanics/cage/field.ts, beast-mode.ts): its field, which fills the room, beside the gap it comes through, with the number
// of cards it takes; and Beast Mode, over his own head. Each a chip as every sign over a figure is, its words where one
// points. `data-sign` names them for the scene that shows them for the first time.

import { IntentChipView } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import type { IntentChip, Rect } from "../../../packages/shell/src/game.ts";
import { BEAST_MODE_SAYS } from "../mechanics/cage/beast-mode.ts";
import { HEAD } from "./corners.ts";
import type { CageTurn, CageView, PlayPreview } from "./shape.tsx";
import { HERO } from "./shape.tsx";
import type { FightLayout } from "./table.tsx";
import { fieldChips } from "./table.tsx";

/** What is said of Beast Mode, less its name, which its sign's title has. */
const SAYS = BEAST_MODE_SAYS.slice(BEAST_MODE_SAYS.indexOf(": ") + 2);
const BEAST: IntentChip = { glyph: "beastMode", n: null, times: 1, tip: SAYS };

/**
 * Where the two stand, `u` the size of a chip (1 on a desk): the field's over the gap, or where it was, for the whole fight, and
 * under what stands in the picture's corners; Beast Mode's over his head. The machine's window keeps off the first, which has a number.
 */
export function lastSignsAt(l: Pick<FightLayout, "gapAt" | "stands" | "window" | "stage">, u: number): { readonly field: Rect; readonly beast: Rect } | null {
  const him = l.stands.get(HERO)?.intent;
  if (l.gapAt === undefined || him === undefined) return null;
  const top = u === 1 ? l.window.y + HEAD : l.stage.y;
  const over = (at: { readonly x: number; readonly y: number }, w: number): Rect => ({ x: at.x - (w * u) / 2, y: Math.max(top, at.y - 30 * u), w: w * u, h: 30 * u });
  return { field: over(l.gapAt, 96), beast: over(him, 44) };
}

export function LastSigns(props: { readonly cage: CageView | null; readonly turn: Pick<CageTurn, "field"> | null; readonly preview: Pick<PlayPreview, "takes"> | null; readonly l: Parameters<typeof lastSignsAt>[0]; readonly u: number }) {
  const { cage, turn, l, u } = props, at = lastSignsAt(l, u);
  if (cage?.gate?.beastMode !== true || at === null) return null;
  const field = turn?.field?.by === null ? turn.field : null;
  const on = (r: Rect) => ({ position: "absolute", left: r.x + r.w / 2, top: r.y + r.h, transform: "translate(-50%, -100%)", display: "flex", gap: 6 * u, zIndex: "var(--z-live)" }) as const;
  return (
    <>
      {field !== null && (
        <div data-sign="field" role="group" aria-label="In the room" style={on(at.field)}>
          {fieldChips(field, props.preview).map((c, k) => <IntentChipView key={k} chip={c} u={u} />)}
        </div>
      )}
      <div data-sign="beast-mode" style={on(at.beast)}>
        <IntentChipView chip={BEAST} u={1.15 * u} />
      </div>
    </>
  );
}
