// The card between acts (run-whole R8; notes/acts-client-asks.md item 1): the act's painting full bleed, Augie
// standing in it, laid out like the title: a kicker (ACT TWO), the act's name in display type (DRY WORK) and the act's
// one quoted line. It stands over the cold open until day 1's intro card takes over; a press skips it. And a beat's
// wordless panel (core `beatOpened.panel`, the Ball's rupture), full bleed, no words.

import type { ActCard as Card, BeatPanel } from "../shared/app/store.ts";
import { Art } from "../shared/ui/Art.tsx";
import { WholePicture } from "./parts.tsx";
import "./style.ts";

const ORDINAL = ["", "ONE", "TWO", "THREE"] as const;

export function ActCard(props: { readonly card: Card }) {
  const c = props.card;
  return (
    <div data-region="act-card" data-act-card={c.act} style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)", overflow: "hidden", background: "var(--ink)", pointerEvents: "none" }}>
      {/* Full bleed: the painting the screen's height, centred, its sides cut on a screen narrower than 16:9. */}
      <WholePicture bg={`bg/act/${c.act}`} act={c.act} figures={[{ who: "augie", pose: "idle", x: 0.66 }]} style={{ width: "auto", height: "100%", minWidth: "100%", left: "50%", transform: "translateX(-50%)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "26%", background: "linear-gradient(to bottom, transparent, var(--ink))" }} />
      </WholePicture>
      <div className="col" style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "clamp(400px, 40%, 560px)", padding: "72px 48px", gap: 12, justifyContent: "center", background: "linear-gradient(to right, var(--ink) 70%, transparent)" }}>
        <div className="kicker" style={{ letterSpacing: "0.3em", fontSize: "var(--fs-md)" }}>
          ACT {ORDINAL[c.act] ?? c.act}
        </div>
        <h1 style={{ fontSize: "calc(var(--fs-title) * 1.4)", lineHeight: 0.9, margin: 0 }}>{c.name.toUpperCase()}</h1>
        {c.line !== null && (
          <blockquote className="serif" style={{ margin: "12px 0 0", fontStyle: "italic", fontSize: "var(--fs-lg)", lineHeight: 1.4, borderLeft: "var(--stroke) solid var(--spot)", paddingLeft: 14 }}>
            “{c.line}”
          </blockquote>
        )}
      </div>
    </div>
  );
}

/** A wordless panel over the stage as a beat opens (the Ball's `panel.ball`), shown whole on ink. */
export function PanelCard(props: { readonly panel: BeatPanel; readonly act: number }) {
  return (
    <div data-region="beat-panel" data-panel={props.panel.panel} style={{ position: "absolute", inset: 0, zIndex: "var(--z-flight)", background: "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ width: "min(100%, calc(100vh * 16 / 9))", aspectRatio: "16 / 9" }}>
        <Art assetKey={props.panel.panel.replace(".", "/")} act={props.act} fit="contain" />
      </div>
    </div>
  );
}
