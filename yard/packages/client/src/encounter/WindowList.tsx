// The window (SPEC §4.2 `window`, rule 85; ui-v2 D19): the cards seen on top
// of the draw pile, front first. Nothing while it is empty; with cards, the
// eye and a small face per card: its cost and its symbols, its name and text
// in its tooltip (the owner, 2026-12-04, BRIEF 5.4: "I don't want to read a
// bunch of language if I don't have to"). When some legal end of turn spends
// the front card (Ahead of the Story), the front face carries the spend glyph
// (§6.3 item 4), which lifts it as a press on a card's symbols does; staged, it stands dashed in the spend slots' colour. The list takes the column's height between the
// burst and the piles and shows the chips that fit there, front first, then "+N" for the rest, which opens the whole
// window (tidy, 2026-12-06: ten cards wrapped to a third row under the pile counters; stacking scries make big windows
// likelier).

import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { words } from "../shared/theme/symbols.ts";
import { Symbols } from "../shared/ui/Glyph.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Plus } from "../shared/ui/card/Name.tsx";
import { cardName, cardWords, costOn, plusOf } from "../shared/ui/card/words.ts";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { PHONE } from "../shared/layout/phone.ts";
import { dragOf, drawnRect, startPress } from "./drag.ts";
import { currentModel } from "./model.ts";
import { laidOut } from "./FaceUp.tsx";
import type { EncounterModel } from "./model.ts";

function Seen(props: { readonly m: EncounterModel; readonly uid: number; readonly i: number; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { m, uid, i } = props;
  const f = m.faceOf(uid);
  const staged = snap.staging.spend.includes(uid as CardUid);
  const canSpend = i === 0 && store.spendable().has(uid) && !staged;
  const lifted = snap.selected === uid;
  const drag = dragOf(store);
  const lift = (): void => void (drag.swallowClick || store.select(uid as CardUid));
  const name = f === null ? "A card" : cardName(f);
  // On a phone the chip is a tap's size, and the front card's chip is lifted when tapped (its words on a hold): a spend
  // glyph inside a column 56 px wide could not be a tap's size beside the card (DESIGN 1.1 sizes; unit hermark-phone).
  const phone = m.layout.phone === true;
  const spends = phone && canSpend;
  const line = `${i === 0 ? "On top: you draw it next." : `Drawn after the ${i} before it.`}${f === null ? "" : ` ${f.text}`}${staged ? " It is in a spend slot." : spends ? " You can spend it from here: tap it, then a slot." : canSpend ? " You can spend it from here: press its spend glyph, then a slot." : ""}`;
  // The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version".
  const tip = useTip(f === null ? { title: name, line, page: "t:window" } : { ...cardWords(f), line }, { reduced: props.reduced, ...(spends ? { acts: true } : {}) });
  const pad = useTapPad(true);
  const u = m.layout.u;
  const cost = f === null ? null : costOn(f, Math.max(12, 15 * u));
  return (
    <span
      {...tip}
      data-card-uid={uid}
      data-window-index={i}
      data-staged={staged ? "true" : undefined}
      role={spends ? "button" : "img"}
      aria-pressed={spends ? lifted : undefined}
      aria-label={spends ? `Lift ${name} from the window` : `${name}, seen ${i === 0 ? "on top" : `${i + 1} down`}`}
      {...(spends ? { "data-spend": uid } : {})}
      {...(canSpend
        ? {
            onClick: lift,
            onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
              tip.onPointerDown(e);
              startPress(store, () => currentModel(store), uid as CardUid, "hand", e.nativeEvent, drawnRect(e.currentTarget));
            },
          }
        : {})}
      style={{ ...(canSpend ? { cursor: "grab", touchAction: "none" } : {}), position: "relative", display: "inline-flex", alignItems: "center", gap: phone ? 1 : 3 * u, height: 28 * u, padding: `0 ${f !== null && plusOf(f) !== "" ? 13 : 4 * u}px 0 ${phone ? 2 : 4 * u}px`, borderRadius: 4, background: "var(--card)", color: "var(--on-card)", border: `1.5px ${staged ? "dashed" : "solid"} var(--card-frame)`, opacity: staged ? 0.6 : drag.holds(uid as CardUid) ? 0.35 : 1, ...(lifted ? { outline: "var(--stroke-heavy) solid var(--spot)" } : {}) }}
    >
      {/* Regression (a newcomer, 2026-12-25): a bare "1" before the symbols was read as how many. It stands in the disc a card's cost has. */}
      <span className={cost === null ? "display" : "enc-cost display"} style={{ fontSize: cost?.px ?? 12, lineHeight: 1, ...(cost === null ? { minWidth: 10 } : { width: Math.max(16, 20 * u), height: Math.max(16, 20 * u) }) }}>
        {cost?.text ?? "✕"}
      </span>
      <Symbols symbols={f?.symbols ?? []} size={Math.max(12, 16 * u)} {...(phone ? { gap: 1 } : {})} />
      {canSpend && !spends && (
        <button type="button" data-spend={uid} aria-pressed={lifted} aria-label={`Lift ${name} from the window`} style={{ minHeight: 0, minWidth: 0, height: 22 * u, width: 24 * u, padding: 0, display: "inline-grid", placeItems: "center", ...({ "--cut": "var(--btn)" } as object) }}>
          <Sym name="spend" size={Math.max(12, 16 * u)} />
        </button>
      )}
      {f !== null && <Plus face={f} corner />}
      {pad.node}
    </span>
  );
}

/** "+N": the window's cards past those shown; a press opens the whole window. */
function More(props: { readonly n: number; readonly u: number; readonly reduced: boolean }) {
  const store = useStore();
  const tip = useTip({ page: "t:window", title: `${props.n} more seen`, line: "Press to see them all." }, { reduced: props.reduced });
  const u = props.u;
  return (
    <button type="button" {...tip} data-control="window-more" data-more={props.n} aria-label={`${props.n} more seen. Press to see them all.`} onClick={() => store.openDrawer("window")} style={{ minHeight: 0, minWidth: 0, height: 28 * u, padding: `0 ${6 * u}px`, fontFamily: "var(--font-display)", fontSize: Math.max(12, 18 * u), lineHeight: 1, ...({ "--cut": "var(--btn)" } as object) }}>
      +{props.n}
    </button>
  );
}

/** On a phone, where they do not all fit: the window's sign and how many it holds, a tap's size; a press opens the whole window. */
function AllSeen(props: { readonly n: number; readonly reduced: boolean; readonly style: CSSProperties }) {
  const store = useStore();
  const w = words("window", { n: props.n });
  const tip = useTip({ ...w, press: "Press to see them all." }, { reduced: props.reduced });
  return (
    <button type="button" {...tip} data-region="window" data-shown={0} data-control="window-more" data-more={props.n} aria-label={`${w.title}. Press to see them all.`} onClick={() => store.openDrawer("window")} style={{ pointerEvents: "auto", flex: "none", width: PHONE.tap, height: PHONE.tap, minHeight: 0, minWidth: 0, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3, fontFamily: "var(--font-display)", fontSize: 18, lineHeight: 1, ...({ "--cut": "var(--btn)" } as object), ...props.style }}>
      <Sym name="window" size={16} />
      {props.n}
    </button>
  );
}

/** The least a phone's list needs: its head, and a card under it. */
const CHIP_ROW = 40;

/** Whether the list's last child reaches past the list's box (its lines centred, so it overflows at both ends alike). */
function overflows(el: HTMLElement): boolean {
  const last = el.lastElementChild;
  return last !== null && last.getBoundingClientRect().bottom > el.getBoundingClientRect().bottom + 0.5;
}

export function WindowList(props: { readonly m: EncounterModel; readonly reduced: boolean; /** On a phone, how high the column's room for it is. */ readonly room?: number }) {
  const store = useStore();
  // Those a fight lays on the table are there to be read (FaceUp.tsx), unless one can be spent from here.
  const laid = laidOut(props.m);
  const front = props.m.pv.window[0];
  const rows = front === undefined || !store.spendable().has(front) ? props.m.pv.window.filter((uid) => !laid.includes(uid)) : props.m.pv.window;
  const { u, leftColumn } = props.m.layout;
  const eye = useTip(words("window", { n: rows.length }), { reduced: props.reduced });
  const eyePad = useTapPad(true);
  const box = useRef<HTMLDivElement>(null);
  // How many chips fit (null: every one); measured again whenever the window or the column changes.
  const [fit, setFit] = useState<{ readonly of: string; readonly n: number } | null>(null);
  const of = `${rows.join(",")}|${leftColumn.w}x${props.room ?? leftColumn.h}`;
  const n = fit !== null && fit.of === of ? fit.n : rows.length;
  // Regression (a stranger's thumb, 2026-12-24): on a phone the list rose under the slip with his health, which hid its
  // head. It keeps to the room under the slip; where that does not hold every card it is one press that opens them all, or
  // the front card alone where that can be spent from here. Under three piles and what a room plays there is no room at
  // all, and the press stands beside the uppermost pile.
  const phone = props.m.layout.phone === true;
  useLayoutEffect(() => {
    // One chip fewer (and "+N" in its place) until the list fits; the front card always shows.
    if (box.current !== null && n > 1 && overflows(box.current)) setFit({ of, n: phone ? 1 : n - 1 });
  });
  if (rows.length === 0) return null;
  const spends = front !== undefined && store.spendable().has(front);
  const room = props.room ?? Infinity;
  if (phone && ((n < rows.length && !spends) || room < CHIP_ROW)) return <AllSeen n={rows.length} reduced={props.reduced} style={room < PHONE.tap ? { position: "absolute", left: leftColumn.w + 4, bottom: -PHONE.tap - 4 } : {}} />;
  return (
    <div ref={box} data-region="window" data-shown={n} style={{ pointerEvents: "auto", flex: "1 1 0", display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", gap: 4 * u, minHeight: 0, overflow: "hidden", ...(phone ? { flex: "none", maxHeight: room } : {}) }}>
      <span {...eye} role="img" aria-label={`${words("window", { n: rows.length }).title}. ${words("window", { n: rows.length }).line}`} style={{ ...eyePad.style, display: "inline-flex", alignItems: "center", gap: 2 * u, fontFamily: "var(--font-display)", fontSize: Math.max(12, 20 * u), lineHeight: 1 }}>
        <Sym name="window" size={Math.max(12, 22 * u)} />
        {rows.length}
        {eyePad.node}
      </span>
      {rows.slice(0, n).map((uid) => (
        <Seen key={uid} m={props.m} uid={uid} i={props.m.pv.window.indexOf(uid)} reduced={props.reduced} />
      ))}
      {n < rows.length && !phone && <More n={rows.length - n} u={u} reduced={props.reduced} />}
    </div>
  );
}
