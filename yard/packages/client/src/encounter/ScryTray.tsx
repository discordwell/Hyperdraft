// The scry tray (SPEC §6.6): it covers the left column and the hand with a
// heavy spot frame. The revealed card stands at reading size on the left with
// how many are still to come; the window runs to its right, front first, with
// a gap before, between and after its cards and a DISCARD bin at the end.
// Each gap sends scryPlace at its index. Left and Right move a caret between
// the gaps, Enter places there, Backspace discards.

import { useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import { caretOf } from "./caret.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** Each gap's name for screen readers: "First in window", "Before Case File", "After Case File". */
export function gapName(names: readonly string[], i: number): string {
  if (names.length === 0) return "First in window";
  if (i === 0) return `First in window, before ${names[0]}`;
  if (i === names.length) return `After ${names[i - 1]}, last in window`;
  return `Between ${names[i - 1]} and ${names[i]}`;
}

export function ScryTray(props: { readonly m: EncounterModel }) {
  const store = useStore();
  useSnap();
  const caret = caretOf(store);
  const at0 = useSyncExternalStore(caret.subscribe, caret.get, caret.get);
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice !== "scryPlace" || !props.m.live) return null;
  const left = layout.leftColumn;
  const right = layout.hand.x + layout.hand.w;
  const tray = { x: left.x, y: left.y, w: right - left.x, h: left.h };
  const win = enc.window;
  const names = win.map((c) => c.name);
  const big = layout.card;
  const small = { w: Math.round(big.w * 0.72), h: Math.round(big.h * 0.72) };
  const caretAt = Math.min(at0, win.length);
  const gap = (i: number) => (
    <ActionButton key={`gap${i}`} actionKey={keyOf(obs, "scryPlace", (a) => a.at === i)} className="enc-gap" style={{ minWidth: 44, width: 44, height: small.h, padding: 0, flex: "none", borderStyle: "dashed", outline: caretAt === i ? "var(--stroke-heavy) solid var(--spot)" : undefined }}>
      <span className="sr-only">{gapName(names, i)}</span>
      <span aria-hidden="true" style={{ writingMode: "vertical-rl", fontSize: "var(--fs-sm)" }}>
        {i === 0 ? "FRONT ▾" : "HERE ▾"}
      </span>
    </ActionButton>
  );
  return (
    <div data-region="scry-tray" className="ink" role="dialog" aria-label={`Scry: place ${p.card.name}`} style={at(tray, { zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", padding: 8, display: "flex", gap: 14, alignItems: "stretch" })}>
      <div className="col" style={{ flex: "none", gap: 4, alignItems: "flex-start" }}>
        <span className="enc-line">REVEALED</span>
        <Card face={p.card} act={props.m.act} w={big.w} h={Math.min(big.h, tray.h - 54)} tips />
        <span className="enc-line" data-remaining={p.remaining}>
          {p.remaining} MORE TO REVEAL
        </span>
      </div>
      <div className="col" style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <span className="enc-line">PUT IT IN YOUR WINDOW, OR DISCARD IT · ← → ENTER · BACKSPACE DISCARDS</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6, overflowX: "auto", paddingBottom: 4, flex: 1 }}>
          {gap(0)}
          {win.map((c, i) => (
            <span key={c.uid} style={{ display: "contents" }}>
              <span data-card-uid={c.uid} style={{ flex: "none" }}>
                <Card face={c} act={props.m.act} w={small.w} h={small.h} />
              </span>
              {gap(i + 1)}
            </span>
          ))}
          <ActionButton actionKey={keyOf(obs, "scryPlace", (a) => a.at === "discard")} style={{ height: small.h, minWidth: 96, flex: "none", marginLeft: 12 }}>
            DISCARD
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
