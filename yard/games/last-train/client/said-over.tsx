// A line said over the fight, for as long as it is anybody's: it goes with who said it, and what was said once does not
// come back (said.ts `openingStands`).

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { openingStands } from "./said.ts";
import type { LtView } from "./shape.tsx";

/** How long a line takes to go. */
const GOES_MS = 160;

/** Whether the line fight `day` opened with is over: it stays so, whoever comes on after. `nameOf`: what a foe goes by. */
export function useOpeningOver(caseId: string, day: number, v: LtView["inner"]["encounter"] | null, nameOf: (uid: number) => string): boolean {
  const ref = useRef<{ readonly day: number; readonly first: readonly { readonly uid: number; readonly name: string }[]; readonly over: boolean }>({ day: Number.NaN, first: [], over: false });
  if (v !== null) {
    const was = ref.current.day === day ? ref.current : { day, first: [], over: false };
    const uids = v.enemies.map((e) => e.uid as number);
    // Until the first turn begins they are still coming on, one after another.
    const first = v.turn > 0 && was.first.length > 0 ? was.first : [...was.first, ...v.enemies.filter((e) => !was.first.some((f) => f.uid === (e.uid as number))).map((e) => ({ uid: e.uid as number, name: nameOf(e.uid as number) }))];
    ref.current = { day, first, over: was.over || (first.length > 0 && !openingStands(caseId, first, new Set(uids))) };
  }
  return ref.current.over;
}

/** The lines said now, at their place; as they are over they are gone in `GOES_MS`, at once with the motion off. */
export function SaidOver(props: { readonly lines: readonly Said[]; readonly style: CSSProperties | null; readonly still: boolean }) {
  const { lines, style, still } = props;
  const last = useRef<{ readonly lines: readonly Said[]; readonly style: CSSProperties } | null>(null);
  const [, gone] = useState(0);
  const says = lines.length > 0 && style !== null;
  if (says) last.current = { lines, style };
  else if (still) last.current = null;
  useEffect(() => {
    if (says || last.current === null) return;
    const t = setTimeout(() => {
      last.current = null;
      gone((n) => n + 1);
    }, GOES_MS);
    return () => clearTimeout(t);
  }, [says]);
  const at = last.current;
  if (at === null) return null;
  return (
    <>
      {!says && <style>{`@keyframes lt-said-goes { to { opacity: 0 } }`}</style>}
      <Captions lines={at.lines} words="line" style={says ? at.style : { ...at.style, animation: `lt-said-goes ${GOES_MS}ms ease-in forwards` }} />
    </>
  );
}
