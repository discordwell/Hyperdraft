// Label mode (`Settings.labels`): for a player who wants words, every part of the page that carries a tooltip prints
// its title under it, in a 12-pixel face. Off by default; the word counter measures the page with it off. The text is
// the tooltip's own (`label` reads it by the tooltip's key, page.ts `data-tip`), so a label and a tooltip cannot say
// two things.

import { useLayoutEffect, useRef, useState } from "react";
import { ATTR } from "../page.ts";

type Label = { readonly x: number; readonly y: number; readonly w: number; readonly text: string };

/** A label's line height and the width of one character of its 12-pixel face, near enough to keep labels apart. */
const LINE = 14;
const CHAR = 6.3;

/**
 * Where each part's label stands, in the page's design pixels: centred under it, pushed down past a label already
 * placed there, and over its part instead when the page's foot would cut it.
 */
function measure(root: HTMLElement, label: (key: string) => string | null): Label[] {
  const box = root.getBoundingClientRect();
  const scale = root.offsetWidth === 0 ? 1 : box.width / root.offsetWidth;
  const H = root.offsetHeight;
  const W = root.offsetWidth;
  const parts: { readonly x: number; readonly top: number; readonly bottom: number; readonly w: number; readonly text: string }[] = [];
  for (const el of root.querySelectorAll<HTMLElement>(`[${ATTR.tip}]`)) {
    if (el.closest("[data-label-layer]") !== null || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const text = label(el.getAttribute(ATTR.tip) ?? "") ?? "";
    if (text === "") continue;
    parts.push({ x: (r.left - box.left + r.width / 2) / scale, top: (r.top - box.top) / scale, bottom: (r.bottom - box.top) / scale, w: Math.max(r.width / scale + 24, 80), text });
  }
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const out: Label[] = [];
  for (const p of [...parts].sort((a, b) => a.bottom - b.bottom || a.x - b.x)) {
    const w = Math.min(p.w, p.text.length * CHAR + 8);
    const h = Math.ceil((p.text.length * CHAR + 8) / w) * LINE;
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

/** Labels every tooltip's part of the element it sits in. `label`: a tooltip's title by its key, or null for none. */
export function LabelLayer(props: { readonly on: boolean; readonly label: (key: string) => string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const [labels, setLabels] = useState<readonly Label[]>([]);
  useLayoutEffect(() => {
    const root = ref.current?.parentElement;
    if (!props.on || root == null) {
      if (labels.length > 0) setLabels([]);
      return;
    }
    const next = measure(root, props.label);
    if (JSON.stringify(next) !== JSON.stringify(labels)) setLabels(next);
  });
  return (
    <div ref={ref} data-label-layer="true" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {props.on &&
        labels.map((l, i) => (
          <span key={i} data-label={l.text} style={{ position: "absolute", left: l.x, top: l.y, transform: "translateX(-50%)", width: l.w, padding: "0 3px", fontSize: 12, lineHeight: "14px", textAlign: "center", whiteSpace: "normal", opacity: 0.92 }}>
            {l.text}
          </span>
        ))}
    </div>
  );
}
