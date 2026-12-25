import { EndLine } from "../../../packages/shell/src/ui/Past.tsx";
import { struck } from "../../../packages/shell/src/ui/struck-out.tsx";
import { LETTERS, NAME } from "./cover.tsx";
import type { Lit } from "./lights-up.tsx";
import { LAMPS_CSS } from "./lights-up.tsx";

/**
 * What the ending says of the run, on the wall in the title's letters, in the room under the picture that stood all but
 * empty; under it what the run did to his wins in a row. `size`: its letters' height.
 */
export function WallLine(props: { readonly text: string; readonly size: number; readonly lit: Lit; /** The streak's row stands under it here. */ readonly row: boolean }) {
  const { lit, size } = props;
  return (
    <div className="col" style={{ alignItems: "center", gap: size * 0.14, textAlign: "center" }}>
      <style>{LAMPS_CSS}</style>
      <span data-caption="" className="display" style={{ ...NAME, color: LETTERS, fontSize: size, textWrap: "balance", opacity: lit.line ? 1 : 0, ...(lit.line && lit.moves ? { animation: "beast-letters 420ms linear" } : {}) }}>
        <span data-words="story">{struck(props.text)}</span>
      </span>
      {props.row && <EndLine style={{ fontSize: "var(--fs-lg)", lineHeight: 1.2, color: "var(--paper)", opacity: lit.line ? 1 : 0, ...(lit.moves ? { transition: "opacity 200ms ease-out 260ms" } : {}) }} />}
    </div>
  );
}
