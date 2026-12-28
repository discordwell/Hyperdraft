// The card between acts (rule 186; story v3 7): the act's painting full bleed, Augie standing in it, laid out like the
// title, and the act's number in display type (ACT TWO), with what is otherwise from here on under it, where anything is. No name: none of the three reads plainly cold, so the words
// table cuts them (VOICE.md, the act card; BUILD-WORDS W3). And a beat's wordless panel (core `beatOpened.panel`, the
// Ball's rupture), full bleed, no words.

import { useEffect } from "react";
import { sound } from "../audio/door.ts";
import type { ActCard as Card, BeatPanel } from "../shared/app/store.ts";
import { Art } from "../shared/ui/Art.tsx";
import { STAGE } from "../shared/layout/stand.ts";
import { Fact, WholePicture } from "./parts.tsx";
import "./style.ts";

const ORDINAL = ["", "ONE", "TWO", "THREE"] as const;

export function ActCard(props: { readonly card: Card; /** What is otherwise from this act on, a line each (Seam.tsx). */ readonly says?: readonly string[]; /** The health the act before gave back as it ended. */ readonly heal?: number }) {
  const c = props.card;
  useEffect(() => sound("place"), [c.act]);
  return (
    <div data-region="act-card" data-act-card={c.act} className="act-card" style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)", overflow: "hidden", background: "var(--ink)", pointerEvents: "none", containerType: "size" }}>
      {/* Full bleed at its own shape: its sides cut on a screen narrower than 16:9, its top and foot on a wider one. */}
      <WholePicture bg={`bg/act/${c.act}`} act={c.act} figures={[{ who: "augie", pose: "idle", x: 0.66, feet: 0.885 }]} style={{ width: `max(100cqw, ${100 / STAGE.aspect}cqh)`, left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "26%", background: "linear-gradient(to bottom, transparent, var(--ink))" }} />
      </WholePicture>
      <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "clamp(400px, 40%, 560px)", padding: "72px 48px", gap: 12, justifyContent: "center", background: "linear-gradient(to right, var(--ink) 70%, transparent)" }}>
        <h1 className="act-word" style={{ fontSize: "calc(var(--fs-title) * 1.4)", lineHeight: 0.9, margin: 0, letterSpacing: "0.06em" }}>ACT {ORDINAL[c.act] ?? c.act}</h1>
        {/* Regression (a newcomer, 2026-12-28): his health went from 58 to 68 between two acts, the bar that shows it was gone
            in a moment, and this page said that a closed case heals nothing from here on. */}
        {(props.heal ?? 0) > 0 && (
          <span style={{ color: "var(--paper)" }}>
            <Fact sym="heal" n={`+${props.heal}`} size={40} tone="paper" tip={{ title: `Healed ${props.heal}`, line: "As the act ended." }} focusable={false} data={{ "act-healed": props.heal! }} />
          </span>
        )}
        {(props.says ?? []).map((line) => (
          <p key={line} className="act-says" data-words="rules">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

/** What a page much like the picture's own shape may take off its upper and lower edge, as a share of its height. */
const TRIM = 0.06;

/**
 * A wordless panel over the stage as a beat opens (the Ball's `panel.ball`): over the whole page where that is nearly its
 * shape, else whole on ink. Regression (a newcomer, 2026-12-28): at 1500 by 811 a dark bar of 30 pixels stood at each side.
 */
export function PanelCard(props: { readonly panel: BeatPanel; readonly act: number; readonly page: { readonly w: number; readonly h: number } }) {
  const over = (props.page.w * 9) / 16 / props.page.h - 1;
  const fills = over >= 0 && over <= TRIM;
  return (
    <div data-region="beat-panel" data-panel={props.panel.panel} style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)", background: "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={fills ? { width: "100%", height: "100%" } : { width: "min(100%, calc(100vh * 16 / 9))", aspectRatio: "16 / 9" }}>
        <Art assetKey={props.panel.panel.replace(".", "/")} act={props.act} fit={fills ? "cover" : "contain"} />
      </div>
    </div>
  );
}
