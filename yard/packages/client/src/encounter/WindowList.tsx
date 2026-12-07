// The window (SPEC §4.2 `window`, rule 85; ui-v2 D19): the cards seen on top
// of the draw pile, front first. Nothing while it is empty; with cards, the
// eye and a small face per card: its cost and its symbols, its name and text
// in its tooltip (the owner, 2026-12-04, BRIEF 5.4: "I don't want to read a
// bunch of language if I don't have to"). When some legal end of turn spends
// the front card (Ahead of the Story), the front face carries the spend glyph
// (§6.3 item 4); staged, it stands dashed in the spend slots' colour. The list takes the column's height between the
// burst and the piles and shows the chips that fit there, front first, then "+N" for the rest, which opens the whole
// window (tidy, 2026-12-06: ten cards wrapped to a third row under the pile counters; stacking scries make big windows
// likelier).

import { useLayoutEffect, useRef, useState } from "react";
import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { words } from "../shared/theme/symbols.ts";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { usePeek, withPeek } from "../shared/ui/Peek.tsx";
import type { EncounterModel } from "./model.ts";

function Seen(props: { readonly m: EncounterModel; readonly uid: number; readonly i: number; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { m, uid, i } = props;
  const f = m.faceOf(uid);
  const staged = snap.staging.spend.includes(uid as CardUid);
  const canSpend = i === 0 && store.spendable().has(uid) && !staged;
  const name = f?.name ?? "A card";
  const line = `${i === 0 ? "On top: you draw it next." : `Drawn after the ${i} before it.`}${f === null ? "" : ` ${f.text}`}${staged ? " It is in a spend slot." : canSpend ? " Press its spend glyph to spend it from here." : ""}`;
  const tip = useTip({ title: name, line }, { reduced: props.reduced });
  // The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version"; a long-press
  // too (peek look, defect 4: a chip peeked by right-click only).
  const peek = usePeek(f);
  const u = m.layout.u;
  return (
    <span
      {...withPeek(tip, peek)}
      data-card-uid={uid}
      data-window-index={i}
      data-staged={staged ? "true" : undefined}
      role="img"
      aria-label={`${name}, seen ${i === 0 ? "on top" : `${i + 1} down`}`}
      style={{ display: "inline-flex", alignItems: "center", gap: 3 * u, height: 28 * u, padding: `0 ${4 * u}px`, borderRadius: 4, background: "var(--card)", color: "var(--on-card)", border: `1.5px ${staged ? "dashed" : "solid"} var(--card-frame)`, opacity: staged ? 0.6 : 1 }}
    >
      <span className="display" style={{ fontSize: Math.max(12, 18 * u), lineHeight: 1, minWidth: 10 }}>
        {f?.cost ?? "✕"}
      </span>
      <Symbols symbols={f?.symbols ?? []} size={Math.max(12, 16 * u)} />
      {canSpend && (
        <button type="button" data-spend={uid} aria-label={`Spend ${name} from the window`} onClick={() => store.stage(uid as CardUid)} style={{ minHeight: 0, minWidth: 0, height: 22 * u, width: 24 * u, padding: 0, display: "inline-grid", placeItems: "center", ...({ "--cut": "var(--btn)" } as object) }}>
          <Sym name="spend" size={Math.max(12, 16 * u)} />
        </button>
      )}
    </span>
  );
}

/** "+N": the window's cards past those shown; a press opens the whole window. */
function More(props: { readonly n: number; readonly u: number; readonly reduced: boolean }) {
  const store = useStore();
  const tip = useTip({ title: `${props.n} more seen`, line: "Press to see the whole window." }, { reduced: props.reduced });
  const u = props.u;
  return (
    <button type="button" {...tip} data-control="window-more" data-more={props.n} aria-label={`${props.n} more seen. See the whole window.`} onClick={() => store.openDrawer("window")} style={{ minHeight: 0, minWidth: 0, height: 28 * u, padding: `0 ${6 * u}px`, fontFamily: "var(--font-display)", fontSize: Math.max(12, 18 * u), lineHeight: 1, ...({ "--cut": "var(--btn)" } as object) }}>
      +{props.n}
    </button>
  );
}

/** Whether the list's last child reaches past the list's box (its lines centred, so it overflows at both ends alike). */
function overflows(el: HTMLElement): boolean {
  const last = el.lastElementChild;
  return last !== null && last.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom + 0.5;
}

export function WindowList(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const rows = props.m.pv.window;
  const { u, leftColumn } = props.m.layout;
  const eye = useTip(words("eye", { n: rows.length }), { reduced: props.reduced });
  const box = useRef<HTMLDivElement>(null);
  // How many chips fit (null: every one); measured again whenever the window or the column changes.
  const [fit, setFit] = useState<{ readonly of: string; readonly n: number } | null>(null);
  const of = `${rows.join(",")}|${leftColumn.w}x${leftColumn.h}`;
  const n = fit !== null && fit.of === of ? fit.n : rows.length;
  useLayoutEffect(() => {
    // One chip fewer (and "+N" in its place) until the list fits; the front card always shows.
    if (box.current !== null && n > 1 && overflows(box.current)) setFit({ of, n: n - 1 });
  });
  if (rows.length === 0) return null;
  return (
    <div ref={box} data-region="window" data-shown={n} style={{ flex: "1 1 0", display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", gap: 4 * u, minHeight: 0, overflow: "hidden" }}>
      <span {...eye} role="img" aria-label={`${words("eye", { n: rows.length }).title}. ${words("eye", { n: rows.length }).line}`} style={{ display: "inline-flex", alignItems: "center", gap: 2 * u, fontFamily: "var(--font-display)", fontSize: Math.max(12, 20 * u), lineHeight: 1 }}>
        <Sym name="eye" size={Math.max(12, 22 * u)} />
        {rows.length}
      </span>
      {rows.slice(0, n).map((uid, i) => (
        <Seen key={uid} m={props.m} uid={uid} i={i} reduced={props.reduced} />
      ))}
      {n < rows.length && <More n={rows.length - n} u={u} reduced={props.reduced} />}
    </div>
  );
}
