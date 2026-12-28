// On a phone the rungs of a ladder stand closer than a thumb can tell apart. A press on the ladder, or on the end itself, lays out how low that
// end can be pulled, one height over the other along the page's side, each as high as a finger, with a dot for each strength it will ask when
// the turn ends, and what a pull there takes off them; a press on one pulls it there.

import { useEffect, useMemo } from "react";
import type { Size } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type End, type Fight, TOP, halvedAt, rest } from "../fight/beam.ts";
import { Head } from "../fight/lift.tsx";
import { Does, isGold, tooFull } from "../fight/board.tsx";
import { type Outcome, outcomesOf } from "../fight/outcomes.ts";
import { FIGHT } from "./engine.ts";
import { laidRungs } from "./phone.ts";
import { HUE, INK } from "./skin.tsx";

/** How large what a rung does is written: whole beside three dots across, however many go home by it. */
const big = (is: Outcome): number => Math.min(18, 92 / (is.home + (is.wakes === undefined ? 0 : 1) + 0.58 * `-${is.off}`.length));

export function Rungs(props: { readonly f: Fight; readonly e: End; readonly size: Size; readonly legal: ReadonlySet<string>; readonly close: () => void }) {
  const { f, e, close } = props;
  const keyOf = (h: number): string => `${FIGHT}lift:${e}=${h}`;
  const all = Array.from({ length: TOP + 1 }, (_, i) => TOP - i).filter((h) => h === f.h[e] || props.legal.has(keyOf(h)));
  const { x, y, w, each } = laidRungs(props.size, all.length, e === 1);
  /** Whom each would halve, with THAT'LL DO. */
  const stops = halvedAt(f).filter((s) => s.end === e), does = useMemo(() => outcomesOf(f).at, [f]);
  useEffect(() => {
    const esc = (v: KeyboardEvent): void => void (v.key === "Escape" && (v.stopPropagation(), close()));
    window.addEventListener("keydown", esc, { capture: true });
    return () => window.removeEventListener("keydown", esc, { capture: true });
  }, []);
  return (
    <div data-region="rungs" style={{ position: "absolute", inset: 0, zIndex: 12 }}>
      <button type="button" aria-label="Back" data-control="rungs-close" onClick={close} style={{ position: "absolute", inset: 0, width: "100%", border: "none", background: "rgb(23 22 27 / .28)", boxShadow: "none" }} />
      <div style={{ position: "absolute", left: x, top: y, width: w, borderRadius: 14, background: INK.lacquer, border: `2px solid ${HUE[e]}`, boxSizing: "content-box", margin: -2, overflow: "hidden" }}>
        {/* The two rails of the ladder. */}
        {[12, w - 18].map((at) => <span key={at} aria-hidden="true" style={{ position: "absolute", left: at, top: 0, bottom: 0, width: 6, background: INK.stone }} />)}
        {all.map((h) => {
          const by = h - f.h[e], it = does.get(`${e}=${h}`);
          const rung = <span aria-hidden="true" style={{ position: "absolute", left: 6, right: 6, top: "50%", height: 28, marginTop: -14, borderRadius: 7, background: by === 0 ? HUE[e] : h === 0 || isGold(it) || stops.some((s) => s.to === h) ? "var(--focus)" : INK.linen, color: by === 0 ? INK.ivory : INK.lacquer, display: "flex", alignItems: "center", justifyContent: "center", gap: 5 }}>
            {h === 0 && <Glyph name="stands" size={24} />}{stops.filter((s) => s.to === h).flatMap((s) => s.uids).slice(0, 3).map((uid) => <span key={uid} data-halved={uid} style={{ width: 24, height: 24, borderRadius: "50%", overflow: "hidden", background: INK.ivory, display: "grid", placeItems: "center" }}><Head id={f.who.find((w) => w.uid === uid)!.id} size={24} /></span>)}{h > 0 && h < rest(f)[e] && <span style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(3, rest(f)[e] - h)}, 9px)`, gap: 3 }}>{Array.from({ length: rest(f)[e] - h }, (_, i) => <span key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: by === 0 ? INK.ivory : HUE[e] }} />)}</span>}
            {it !== undefined && <span data-does={`${e}-${h}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: big(it), lineHeight: 1, whiteSpace: "nowrap", ...(tooFull(it) ? { color: "var(--hot)" } : {}) }}><Does is={it} size={big(it)} /></span>}
          </span>;
          const style = { position: "relative", display: "block", width: "100%", height: each, minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, background: "transparent", boxShadow: "none" } as const;
          return by === 0 ? <button key={h} type="button" aria-label="It stays here" onClick={close} style={style}>{rung}</button>
            : <ActionButton key={h} actionKey={keyOf(h)} tip={null} label={`${e === 0 ? "His" : "Her"} end to ${h}`} onPressed={close} style={style}>{rung}</ActionButton>;
        })}
      </div>
    </div>
  );
}
