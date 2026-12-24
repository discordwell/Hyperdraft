// Label mode (ui-v2 section 8: "The '?' key or the menu's Labels prints each
// glyph's title under it"; here key N, since "?" opens the keys, and the
// menu's NAMES): for a player who wants words, every part of the combat
// screen that carries a tooltip prints its title under it. Off by default; the word counter measures the screen with it
// off. The titles are the tooltips' own (`data-tip`), so a label and a
// tooltip cannot say two things.

import { useLayoutEffect, useRef, useState } from "react";
import { useSnap } from "../shared/app/context.tsx";
import { useTextPx } from "../shared/theme/text.ts";

type Label = { readonly x: number; readonly y: number; readonly w: number; readonly text: string };

/** A label's letters, by the screen's form; its line height and the width of one character in them, near enough to keep labels apart. */
const SIZE = { desk: 16, phone: 12 } as const;
const LINE = 1.17;
const CHAR = 0.525;

/**
 * Where each part's label stands, in the screen's design pixels: centred under it, pushed down past a label already
 * placed there, and over its part instead when the screen's foot would cut it.
 */
function measure(root: HTMLElement, size: number): Label[] {
  const box = root.getBoundingClientRect();
  const scale = root.offsetWidth === 0 ? 1 : box.width / root.offsetWidth;
  const H = root.offsetHeight;
  const W = root.offsetWidth;
  const parts: { readonly x: number; readonly top: number; readonly bottom: number; readonly w: number; readonly text: string }[] = [];
  for (const el of root.querySelectorAll<HTMLElement>("[data-tip]")) {
    if (el.closest("[data-label-layer]") !== null || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const text = el.dataset["tip"] ?? "";
    if (text === "") continue;
    parts.push({ x: (r.left - box.left + r.width / 2) / scale, top: (r.top - box.top) / scale, bottom: (r.bottom - box.top) / scale, w: Math.max(r.width / scale + 24, 80), text });
  }
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const out: Label[] = [];
  for (const p of [...parts].sort((a, b) => a.bottom - b.bottom || a.x - b.x)) {
    const w = Math.min(p.w, p.text.length * CHAR * size + 8);
    const h = Math.ceil((p.text.length * CHAR * size + 8) / w) * LINE * size;
    const x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, p.x));
    const hits = (y: number) => placed.some((q) => x - w / 2 < q.x1 && q.x0 < x + w / 2 && y < q.y1 && q.y0 < y + h);
    let y = p.bottom + 1;
    for (let k = 0; k < 40 && hits(y); k++) y += 4;
    if (y + h > H - 2) {
      y = p.top - h - 1;
      for (let k = 0; k < 40 && hits(y); k++) y -= 4;
    }
    placed.push({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h });
    out.push({ x, y, w, text: p.text });
  }
  return out;
}

export function LabelLayer(props: { readonly phone: boolean }) {
  const size = useTextPx()(props.phone ? SIZE.phone : SIZE.desk);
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
    const next = measure(root, size);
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
            style={{ position: "absolute", left: l.x, top: l.y, transform: "translateX(-50%)", width: l.w, padding: "0 3px", fontSize: size, lineHeight: LINE, textAlign: "center", fontFamily: "var(--font-body)", whiteSpace: "normal", opacity: 0.92 }}
          >
            {l.text}
          </span>
        ))}
    </div>
  );
}
