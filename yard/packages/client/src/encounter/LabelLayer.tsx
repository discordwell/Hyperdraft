// Label mode (ui-v2 section 8: "The '?' key or the menu's Labels prints each
// glyph's title under it"; here key N, since "?" opens the keys, and the
// menu's NAMES): for a player who wants words, every part of the combat
// screen that carries a tooltip prints its title under it, in the 12-pixel
// floor's size. Off by default; the word counter measures the screen with it
// off. The titles are the tooltips' own (`data-tip`), so a label and a
// tooltip cannot say two things.

import { useLayoutEffect, useRef, useState } from "react";
import { useSnap } from "../shared/app/context.tsx";

type Label = { readonly x: number; readonly y: number; readonly w: number; readonly text: string };

/** Where each part's label stands, in the screen's design pixels: centred under it. */
function measure(root: HTMLElement): Label[] {
  const box = root.getBoundingClientRect();
  const scale = root.offsetWidth === 0 ? 1 : box.width / root.offsetWidth;
  const out: Label[] = [];
  for (const el of root.querySelectorAll<HTMLElement>("[data-tip]")) {
    if (el.closest("[data-label-layer]") !== null || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const text = el.dataset["tip"] ?? "";
    if (text === "") continue;
    out.push({ x: (r.left - box.left + r.width / 2) / scale, y: (r.bottom - box.top) / scale + 1, w: Math.max(r.width / scale, 60), text });
  }
  return out;
}

export function LabelLayer() {
  const snap = useSnap();
  const on = snap.settings.labels;
  const ref = useRef<HTMLDivElement>(null);
  const [labels, setLabels] = useState<readonly Label[]>([]);
  useLayoutEffect(() => {
    const root = ref.current?.parentElement;
    if (!on || root == null) {
      if (labels.length > 0) setLabels([]);
      return;
    }
    const next = measure(root);
    if (JSON.stringify(next) !== JSON.stringify(labels)) setLabels(next);
  });
  return (
    <div ref={ref} data-label-layer="true" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-inspect)" }}>
      {on &&
        labels.map((l, i) => (
          <span
            key={i}
            data-label={l.text}
            className="paper"
            style={{ position: "absolute", left: l.x, top: l.y, transform: "translateX(-50%)", maxWidth: Math.max(80, l.w + 24), padding: "0 3px", fontSize: 12, lineHeight: "14px", textAlign: "center", fontFamily: "var(--font-body)", whiteSpace: "normal", opacity: 0.92 }}
          >
            {l.text}
          </span>
        ))}
    </div>
  );
}
