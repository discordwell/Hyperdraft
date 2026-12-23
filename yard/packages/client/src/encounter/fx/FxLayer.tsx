// The effects overlay (SPEC §5.9): one layer over the encounter screen with no
// pointer events. It draws what fx.ts lays on the replay's clock: flying cards,
// symbol tokens, stamps and number pops, each at `timeline.progress().t`.

import { useSyncExternalStore } from "react";
import { useStore } from "../../shared/app/context.tsx";
import { Glyph } from "../../shared/ui/Glyph.tsx";
import { Card } from "../../shared/ui/card/Card.tsx";
import type { Item } from "./fx.ts";
import { DISC, ease, fxOf, poseAt, tokenAt } from "./fx.ts";
import { ClipFace } from "../ClipFace.tsx";

function FlyingCard(props: { readonly it: Extract<Item, { kind: "card" }>; readonly t: number; readonly act: number }) {
  const { it, t } = props;
  const p = poseAt(it.keys, t);
  const r = p.r;
  const burnt = it.burn === undefined ? 0 : Math.min(1, Math.max(0, (t - it.burn.from) / Math.max(1, it.burn.to - it.burn.from)));
  const face = it.face;
  const style = {
    position: "absolute" as const,
    left: r.x,
    top: r.y,
    width: r.w,
    height: r.h,
    transform: `rotate(${p.rot ?? 0}deg)`,
    clipPath: burnt > 0 ? `inset(0 0 ${Math.round(burnt * 100)}% 0)` : undefined,
  };
  if (face === null) return null;
  if (it.mini)
    return (
      <div data-fx="card" data-fx-uid={it.uid} className="enc-clip-card" style={{ ...style, left: r.x + (r.w - it.size.w) / 2, top: r.y + (r.h - it.size.h) / 2, width: it.size.w, height: it.size.h, transform: `rotate(-2deg) scale(${r.w / it.size.w})`, ...({ "--cut": "var(--band)" } as object) }}>
        <ClipFace face={face} symbols={[]} act={props.act} w={it.size.w} h={it.size.h} />
      </div>
    );
  // Scale the face rather than re-flowing it, so a shrinking card keeps its print.
  const base = it.size;
  const k = r.w / Math.max(1, base.w);
  return (
    <div data-fx="card" data-fx-uid={it.uid} style={{ ...style, width: base.w, height: base.h, left: r.x + (r.w - base.w) / 2, top: r.y + (r.h - base.h) / 2, transform: `rotate(${p.rot ?? 0}deg) scale(${k})` }}>
      <Card face={face} act={props.act} w={base.w} h={base.h} trueSize />
      {burnt > 0 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: "var(--ink)" }} />}
    </div>
  );
}

function Token(props: { readonly it: Extract<Item, { kind: "token" }>; readonly t: number }) {
  const p = tokenAt(props.it, props.t);
  const x = p.r.x + p.r.w / 2 - DISC / 2;
  const y = p.r.y + p.r.h / 2 - DISC / 2;
  return (
    <div data-fx="token" data-fx-symbol={props.it.sym} style={{ position: "absolute", left: 0, top: 0, width: DISC, height: DISC, borderRadius: "50%", background: "var(--paper)", color: "var(--ink)", border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)", display: "flex", alignItems: "center", justifyContent: "center", transform: `translate(${x}px, ${y}px) rotate(${p.rot ?? 0}deg) scale(${p.r.w / DISC})` }}>
      <Glyph glyph={{ set: "symbol", name: props.it.sym }} size={Math.round(DISC * 0.66)} />
    </div>
  );
}

export function FxLayer(props: { readonly act: number }) {
  const store = useStore();
  const fx = fxOf(store);
  useSyncExternalStore(fx.subscribe, fx.getVersion, fx.getVersion);
  const t = fx.now();
  const items = fx.active().filter((it) => !(it.kind === "stamp" && it.id.startsWith("done:")));
  if (items.length === 0) return null;
  return (
    <div data-region="fx" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      {items.map((it) => {
        if (it.kind === "card") return t < it.keys[0]!.t ? null : <FlyingCard key={it.id} it={it} t={t} act={props.act} />;
        if (it.kind === "token") return t < it.keys[0]!.t ? null : <Token key={it.id} it={it} t={t} />;
        if (t < it.from) return null;
        const f = (t - it.from) / Math.max(1, it.until - it.from);
        if (it.kind === "stamp") {
          const slam = 1 + 0.8 * (1 - ease(f / 0.3));
          const big = it.size === "lg";
          return (
            <div key={it.id} data-fx="stamp" style={{ position: "absolute", left: it.at.x, top: it.at.y, width: it.at.w, height: it.at.h, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="display paper" style={{ fontSize: big ? "var(--fs-title)" : "var(--fs-xl)", padding: big ? "0 24px" : "0 10px", border: `${big ? "var(--stroke-heavy)" : "var(--stroke)"} solid var(--ink)`, boxShadow: "var(--shadow-hard)", transform: `rotate(-6deg) scale(${slam})`, whiteSpace: "nowrap" }}>
                {it.text}
              </span>
            </div>
          );
        }
        if (it.kind === "light") {
          const out = 10 * (1 - ease(f));
          return <div key={it.id} data-fx="light" style={{ position: "absolute", left: it.at.x - out, top: it.at.y - out, width: it.at.w + 2 * out, height: it.at.h + 2 * out, border: "var(--stroke-heavy) solid var(--spot)", boxShadow: "0 0 18px 4px var(--spot)", opacity: 1 - f * f }} />;
        }
        if (it.slip === true) {
          // It comes up out of his notebook and stands, and goes when it has been read.
          const up = ease((t - it.from) / 160);
          return (
            <div key={it.id} data-fx="slip" style={{ position: "absolute", left: it.at.x - 150, width: 300, top: it.at.y + 30 * (1 - up) - 20, textAlign: "center", transform: `scaleY(${up})`, transformOrigin: "50% 100%" }}>
              <span className="display paper" style={{ display: "inline-block", fontSize: "var(--fs-xl)", lineHeight: 1, padding: "4px 12px", border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)", whiteSpace: "nowrap" }}>
                {it.text}
              </span>
            </div>
          );
        }
        const dy = it.dir === "down" ? -46 + 40 * ease(f) : -36 * ease(f);
        return (
          <div key={it.id} data-fx="pop" style={{ position: "absolute", left: it.at.x - 100, width: 200, top: it.at.y + dy - 20, textAlign: "center" }}>
            <span className="display" style={{ fontSize: it.text.length > 6 ? "var(--fs-xl)" : "var(--fs-num)", lineHeight: 1, color: "var(--paper)", background: "var(--ink)", padding: "0 8px", border: "var(--stroke-hair) solid var(--paper)", whiteSpace: "nowrap" }}>
              {it.text}
            </span>
          </div>
        );
      })}
    </div>
  );
}
