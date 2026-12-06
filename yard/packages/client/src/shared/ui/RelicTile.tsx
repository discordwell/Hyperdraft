// A relic: its emblem, name and whole text (SPEC §7.3, §7.4, §7.10). `data-relic-face`
// marks its name and text as the relic's own words, counted apart from the screen's (e2e/words.ts).

import type { ReactNode } from "react";
import { Art } from "./Art.tsx";

export function RelicTile(props: { readonly relic: string; readonly name: string; readonly text: string; readonly act: number; readonly children?: ReactNode }) {
  return (
    <div className="relic paper" data-relic-id={props.relic} data-relic-face="true" style={{ display: "flex", gap: 8, padding: 8, border: "var(--stroke) solid var(--ink)", maxWidth: 320 }}>
      <div style={{ width: 48, height: 48, flex: "none" }}>
        <Art assetKey={`relic/${props.relic}`} act={props.act} fit="contain" />
      </div>
      <div className="col" style={{ gap: 2 }}>
        <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
          {props.name}
        </span>
        <span data-words="rules" style={{ fontSize: "var(--fs-md)" }}>
          {props.text}
        </span>
        {props.children}
      </div>
    </div>
  );
}
