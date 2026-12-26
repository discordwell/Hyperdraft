// A run of his last ones, seen by picture: the last day torn off its calendar, with as many holes in its binding as the act it
// was in, the day's number, and whose face was the last he saw there. A lost one is struck out in red pencil; on a won one he
// stands himself, and the leaf is yellow.

import type { CSSProperties } from "react";
import { EnemyFace, PersonFace } from "../../shared/ui/Face.tsx";
import "../style.ts";

const BARE: CSSProperties = { border: 0, borderRadius: 0, background: "none" };

/** `w`: how wide it is drawn; `foe`: whoever beat him, by the figure he was drawn as, or null where nobody is known. */
export function RunLeaf(props: { readonly won: boolean; readonly at: { readonly act: number; readonly day: number } | null; readonly foe: string | null; readonly w: number }) {
  const { won, at, foe, w } = props;
  const act = at?.act ?? 1;
  return (
    <span className="run-leaf" data-won={won || undefined} aria-hidden="true" style={{ "--w": `${w}px` } as CSSProperties}>
      <i className="run-leaf-top">
        {Array.from({ length: at === null ? 0 : act }, (_, i) => (
          <i key={i} />
        ))}
      </i>
      <span className="run-leaf-face">{won ? <PersonFace person="augie" act={act} size={w} style={BARE} /> : foe !== null && <EnemyFace enemy={foe} act={act} size={w} style={BARE} />}</span>
      {at !== null && <b>{at.day}</b>}
      {!won && (
        <svg viewBox="0 0 40 52" preserveAspectRatio="none">
          <path d="M3 47 C13 33 25 19 37 9" />
        </svg>
      )}
    </span>
  );
}
