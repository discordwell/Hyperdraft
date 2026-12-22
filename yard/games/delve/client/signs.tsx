// What a foe's own rule will do to something of Wren's, drawn on that thing before Work (2026-12-22, the foes' round).
// Each is the event the fight itself says, heard on the copy of the turn (`Outcome.signs`), so nothing is worked out
// here: a kind of sign gives its drawing and its words, and the number is the event's.

import { Chip } from "./course.tsx";
import { INK } from "./skin.tsx";
import type { CourseView, Outcome } from "./shape.tsx";
import type { FightLayout } from "./table.tsx";
import { cellAt } from "./table.tsx";
import { at as place } from "../../../packages/shell/src/ui/place.ts";

type Sign = Outcome["signs"][number];

/** How thick the line under a run of blocks is, and how far in from its ends it stops. */
const LINE = 5;
const INSET = 4;

/** The line under the stretch a Shock runs, its number hung from the middle. */
function Stretch(props: { readonly n: number; readonly from: number; readonly to: number; readonly who: string; readonly l: FightLayout }) {
  const cell = cellAt(props.l.course, props.from, props.to - props.from + 1);
  const blocks = props.to - props.from + 1;
  return (
    <div data-sign="stretch" style={{ ...place({ x: cell.x + INSET, y: cell.y + cell.h - LINE, w: cell.w - 2 * INSET, h: LINE }), zIndex: 3, background: INK.hit, border: "1px solid var(--plate)", borderRadius: LINE, display: "flex", justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
      <Chip glyph="hit" n={props.n} u={0.8} style={{ pointerEvents: "auto" }} tip={{ title: `${props.who}'s Shock`, line: `It runs ${blocks === 1 ? "this block" : `these ${blocks} blocks`} and hits you for ${props.n}. An empty block breaks the stretch.` }} />
    </div>
  );
}

/** Every sign of the turn as the row is laid. */
export function Signs(props: { readonly signs: readonly Sign[]; readonly foes: CourseView["foes"]; readonly l: FightLayout }) {
  const who = (uid: number): string => props.foes.find((f) => f.uid === uid)?.name ?? "The foe";
  return (
    <>
      {props.signs.map((s, i) => (s.kind === "stretch" && "block" in s.on ? <Stretch key={`${s.foe}-${i}`} n={s.n ?? 0} from={s.on.block} to={s.on.to ?? s.on.block} who={who(s.foe)} l={props.l} /> : null))}
    </>
  );
}
