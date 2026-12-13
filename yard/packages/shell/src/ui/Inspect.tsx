// The reference panel (SPEC §6.11): opened by right-click or a long press, by the game's view, which closes it.
// Nothing in it is needed for this turn.

import type { CSSProperties, ReactNode } from "react";
import { TipButton } from "./Button.tsx";
import { CLOSE_TIP } from "./Drawer.tsx";
import { useTip } from "./Tip.tsx";

/** The link to the wiki's page for what is inspected, with its tooltip. */
function WikiLink(props: { readonly href: string }) {
  const tip = useTip({ title: "Wiki", line: "Opens the game's wiki page for this in a new tab." });
  return (
    <a {...tip} href={props.href} target="_blank" rel="noreferrer">
      WIKI
    </a>
  );
}

export function Inspect(props: { readonly title: string; readonly children: ReactNode; readonly onClose: () => void; readonly wiki?: string; readonly place?: CSSProperties | undefined }) {
  return (
    <div role="dialog" aria-label={props.title} data-region="inspect" className="paper" style={{ position: "absolute", top: 60, right: 24, width: 360, maxHeight: 480, overflowY: "auto", zIndex: "var(--z-inspect)", padding: 12, border: "var(--stroke) solid var(--ink)", ...props.place }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h3>{props.title}</h3>
        <TipButton words={CLOSE_TIP} onClick={props.onClose} aria-label="Close">
          ✕
        </TipButton>
      </div>
      {props.children}
      {props.wiki !== undefined && (
        <WikiLink href={props.wiki} />
      )}
    </div>
  );
}
