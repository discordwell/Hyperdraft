// A count's name under it (the NAMES setting), for the fight's counts and the mark on a card's picture.

import type { ReactNode } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { useGlyphTitle } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { GlyphName } from "./shape.tsx";

/**
 * A count's glyph name written under it while the NAMES setting is on, as the shell's intent and status chips do: the
 * piles, the cards played, a hand card's numbers. Regression (round 1's looker-screen and first-timer, 2026-12-11): with
 * NAMES on, the piles stayed unnamed.
 */
export function NamedUnder(props: { readonly glyph: GlyphName; readonly name?: string; readonly children: ReactNode }) {
  const labels = useSnap().shell.settings.labels;
  const title = useGlyphTitle(props.glyph);
  if (!labels) return <>{props.children}</>;
  return (
    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}>
      {props.children}
      <span className="small" data-label-of={props.glyph} style={{ fontSize: 11, whiteSpace: "nowrap" }}>
        {props.name ?? title}
      </span>
    </span>
  );
}
