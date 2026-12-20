// The upgrade peek (T7 r5, unit pages, 2026-12-20; LN528, the owner for every game: "right clicking on a card selection
// should show upgrades"). Wherever a card is offered or chosen (the reward, the Shop and its removal, the fix, the deck
// drawer), a right click on it opens a panel of its upgrades, each drawn as the card it becomes, beside the card as it
// is; a click anywhere outside the panel, or Escape, closes it and does nothing else. On a phone the hold that opens
// the card's words shows the same faces under them (the words' `extra`). A card with no upgrade gives no handler and
// no extra. The faces are the pack's, read by turn.tsx `upgradesOf`; the shell's own offers peek none yet (ask
// T7-upgrade-peek).

import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { useEffect, useSyncExternalStore } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { PeekHandle, UpgradesOf } from "./shape.tsx";
import { faceOf } from "./table.tsx";
import { upgradesOf } from "./turn.tsx";

/** A card peeked at: the face as offered, its upgrades in order, and the zone it was offered in (each page draws its own). */
export type Peeked = { readonly card: CardFaceView; readonly faces: readonly CardFaceView[]; readonly zone: string };

let open: Peeked | null = null;
const listeners = new Set<() => void>();

/** The peek open now, one at a time: opened by a right click, closed by a click outside it, Escape or a new page. */
export const peeks = {
  get: (): Peeked | null => open,
  open(p: Peeked): void {
    open = p;
    for (const fn of listeners) fn();
  },
  close(): void {
    if (open === null) return;
    open = null;
    for (const fn of listeners) fn();
  },
  subscribe(fn: () => void): () => void {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

/**
 * The peek a card offered or chosen in `zone` carries, its upgrades read by `of` (the pack's, turn.tsx `upgradesOf`):
 * a right click's handler that opens the panel, and the faces as a finger's hold shows them under the card's words.
 * Neither for a card with no upgrade. Pure of React's state, so a page may ask it for each card of a row.
 */
export function peekOf(card: CardFaceView, zone: string, of: UpgradesOf = upgradesOf): PeekHandle {
  const faces = of(card);
  if (faces.length === 0) return { onContextMenu: undefined, extra: undefined };
  return {
    onContextMenu: (e: ReactMouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      peeks.open({ card, faces, zone });
    },
    extra: { key: `upgrades:${card.card}:${card.tier}`, node: <UpgradeRow faces={faces} w={UNDER.w} h={UNDER.h} /> },
  };
}

/**
 * The peek of a card offered or chosen on a page (shape.tsx `PeekHandle`), in the zone it is drawn in: on the desk the
 * right click, its tooltip kept short for a mouse's hover; on a phone the faces under a finger's words, and no panel (a
 * long press is a phone's context menu: it opens the card's words, never the panel over them).
 */
export function usePeek(card: CardFaceView, zone = "offer"): PeekHandle {
  const phone = useForm() === "phone";
  const h = peekOf(card, zone);
  return phone ? { onContextMenu: undefined, extra: h.extra } : { onContextMenu: h.onContextMenu, extra: undefined };
}

/** Whether a card's peek shows anything on its form: the attribute a page marks a peeking card by (`data-peek`). */
export const peeking = (h: PeekHandle): boolean => h.onContextMenu !== undefined || h.extra !== undefined;

/** A face drawn under a finger's words, and in the panel. */
const UNDER = { w: 96, h: 134 } as const;
const PANEL_CARD = { w: 152, h: 212 } as const;

/** The upgrades in a row, each the card it becomes. */
function UpgradeRow(props: { readonly faces: readonly CardFaceView[]; readonly w: number; readonly h: number }) {
  return (
    <span data-upgrades={props.faces.length} className="row" style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
      {props.faces.map((f, i) => (
        <Card key={i} face={faceOf(f, -1 - i)} w={props.w} h={props.h} kindWord={false} />
      ))}
    </span>
  );
}

/**
 * The panel a right click opens, over the page's `rect`, for a card peeked at in one of `zones`: the card as it is, an
 * arrow, and each upgrade as the card it becomes. The ground round it is the press that closes it: a click outside the
 * panel closes it and does nothing else, as Escape does.
 */
export function PeekPanel(props: { readonly rect: Rect; readonly zones: readonly string[] }) {
  const p = useSyncExternalStore(peeks.subscribe, peeks.get, peeks.get);
  const shown = p !== null && props.zones.includes(p.zone) ? p : null;
  useEffect(() => {
    if (shown === null || typeof window === "undefined") return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      peeks.close();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [shown]);
  // Closed with the page it was opened on: a peek never stands over the next page.
  useEffect(() => () => peeks.close(), []);
  const tip = useTip({ title: "Close", line: "Close the upgrades." });
  if (shown === null) return null;
  const r = props.rect;
  const n = shown.faces.length + 1;
  const card = fit(r, n);
  return (
    <UiButton
      control="peek-close"
      tip={tip}
      label="Close the upgrades"
      attrs={{ "data-peek-close": "" }}
      onClick={() => peeks.close()}
      style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, padding: 0, border: "none", background: "transparent", zIndex: "var(--z-dialog)", cursor: "default", minHeight: 0, minWidth: 0 }}
    >
      <span
        data-region="peek"
        data-peek-of={shown.card.card}
        onClick={(e) => e.stopPropagation()}
        className="row"
        style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: 16, borderRadius: 8, background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--ink)", boxShadow: "0 8px 24px var(--shadow)", cursor: "auto", textTransform: "none", whiteSpace: "normal" }}
      >
        <Card face={faceOf(shown.card, -100)} w={card.w} h={card.h} kindWord={false} />
        {shown.faces.map((f, i) => (
          <span key={i} className="row" style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
            <Glyph name="upgrade" size={28} />
            <Card face={faceOf(f, -101 - i)} w={card.w} h={card.h} kindWord={false} />
          </span>
        ))}
      </span>
    </UiButton>
  );
}

/**
 * The page's own parts under the panel, made inert while a peek of one of `zones` stands over them: a press outside the
 * panel only closes it, so nothing under it is live, for a finger, the keys or a page's reader (`pnpm gfx` read the
 * reward's Skip as covered by the open panel; T7 r5 integrator). A wrapper with no box of its own.
 */
export function PeekUnder(props: { readonly zones: readonly string[]; readonly children: ReactNode }) {
  const p = useSyncExternalStore(peeks.subscribe, peeks.get, peeks.get);
  const open = p !== null && props.zones.includes(p.zone);
  return (
    <div data-peek-under={open ? "open" : undefined} inert={open} style={{ display: "contents" }}>
      {props.children}
    </div>
  );
}

/** The panel's cards: the largest of its size that `n` of them fit in `r` side by side, with their arrows and padding. */
function fit(r: Rect, n: number): { readonly w: number; readonly h: number } {
  const room = r.w - 32 - (n - 1) * (28 + 28) - 32;
  const w = Math.max(80, Math.min(PANEL_CARD.w, Math.floor(room / n), Math.floor(((r.h - 64) * PANEL_CARD.w) / PANEL_CARD.h)));
  return { w, h: Math.round((w * PANEL_CARD.h) / PANEL_CARD.w) };
}
