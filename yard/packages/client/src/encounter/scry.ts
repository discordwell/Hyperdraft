// The scry panel's arrangement (2026-12-06, BRIEF 5.12, the owner: "When I scry it should pop out and then I see all
// the cards at once. I don't have to click through them one by one. And remember that it's stacking."; rules 85 to
// 90). A pending scry shows the window (the cards an earlier scry kept on top of the draw pile, in order) and the cards
// it revealed, all at once; the player orders any of them and discards any, earlier ones too, and one answer sends the
// window as it is to be (core `scryPlace`, every shown card left out discarded). Until that answer nothing moves, so a
// discarded card can come back. This module is the arrangement as data (pure), its tiny store per page, and the
// panel's geometry; ScryPanel.tsx draws it and keys.ts moves it.

import type { CardUid, CardView, EncounterView } from "@yard/core";
import { actionKey } from "@yard/core";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import type { Store } from "../shared/app/store.ts";

export type ScryPending = Extract<NonNullable<EncounterView["pending"]>, { choice: "scryPlace" }>;

/**
 * The player's arrangement of one pending scry: the cards kept, front first (the first is drawn next), the cards put in
 * the discard tray in the order put there, and the card picked up (a tap, a number key) to be placed by the next tap
 * or arrow, or null.
 */
export type Arrangement = { readonly id: string; readonly kept: readonly CardUid[]; readonly out: readonly CardUid[]; readonly picked: CardUid | null };

/** One pending scry's identity: a new scry reveals new cards, so its arrangement starts afresh. */
export function scryId(p: ScryPending): string {
  return `${p.window.map((c) => c.uid).join(",")}|${p.revealed.map((c) => c.uid).join(",")}`;
}

/** The cards a scry shows, in their default places: the window, in order, then the cards revealed, as they lie now. */
export function shownOf(p: ScryPending): readonly CardView[] {
  return [...p.window, ...p.revealed];
}

/** As shown: confirming it unchanged changes nothing. */
export function fresh(p: ScryPending): Arrangement {
  return { id: scryId(p), kept: shownOf(p).map((c) => c.uid), out: [], picked: null };
}

/**
 * Moves `uid` (kept or in the tray) to gap `gap` of the kept row as drawn now: gap 0 is before the first card, gap
 * `kept.length` after the last. Moving a card onto either gap beside it leaves the order as it is.
 */
export function moveTo(a: Arrangement, uid: CardUid, gap: number): Arrangement {
  const i = a.kept.indexOf(uid);
  const at = Math.max(0, Math.min(gap, a.kept.length)) - (i !== -1 && i < gap ? 1 : 0);
  const kept = a.kept.filter((u) => u !== uid);
  kept.splice(Math.min(at, kept.length), 0, uid);
  return { ...a, kept, out: a.out.filter((u) => u !== uid), picked: null };
}

/** Where a card can lie: a place of the row, counted among the others in it, or the tray. */
export type Place = number | "tray";

/** The arrangement with this card there. */
export function put(a: Arrangement, uid: CardUid, to: Place): Arrangement {
  if (to === "tray") return discard(a, uid);
  const kept = a.kept.filter((u) => u !== uid);
  kept.splice(to, 0, uid);
  return { ...a, kept, out: a.out.filter((u) => u !== uid), picked: null };
}

/** One place earlier (-1) or later (+1) in the kept row; a card in the tray comes back at the row's end. */
export function shift(a: Arrangement, uid: CardUid, by: -1 | 1): Arrangement {
  const i = a.kept.indexOf(uid);
  if (i === -1) return { ...moveTo(a, uid, a.kept.length), picked: uid };
  const j = Math.max(0, Math.min(a.kept.length - 1, i + by));
  if (j === i) return a;
  const kept = [...a.kept];
  kept.splice(i, 1);
  kept.splice(j, 0, uid);
  return { ...a, kept, picked: uid };
}

/** Into the discard tray (nothing is discarded until the answer). */
export function discard(a: Arrangement, uid: CardUid): Arrangement {
  if (a.out.includes(uid)) return { ...a, picked: null };
  return { ...a, kept: a.kept.filter((u) => u !== uid), out: [...a.out, uid], picked: null };
}

/** Out of the tray, back at the place it was shown in among the cards kept (the row's end when those are gone). */
export function restore(a: Arrangement, p: ScryPending, uid: CardUid): Arrangement {
  const shown = shownOf(p).map((c) => c.uid);
  const home = shown.indexOf(uid);
  const gap = a.kept.filter((u) => shown.indexOf(u) < home).length;
  return moveTo(a, uid, gap);
}

/** Picks a card up, or puts it down when it is the one picked. */
export function pick(a: Arrangement, uid: CardUid | null): Arrangement {
  return { ...a, picked: uid === null || a.picked === uid ? null : uid };
}

/** How soon a second digit must follow the first to make one number with it (keys.ts). */
export const TYPE_MS = 800;

/** A digit typed during a scry, kept so a second one can follow it (keys.ts). */
export type Typed = { readonly key: string; readonly at: number };

/**
 * The card number a digit names among `count` numbered cards, or null: 1 to 9, and 0 the 10th, as the hand's keys
 * (SPEC §6.12); a digit typed within TYPE_MS of the one before makes a two-digit number with it (1 then 2, the 12th)
 * when there is a card past the 10th of that number. `two` says the number took both digits. Regression (scry look,
 * defect 4, 2026-12-06): an 11th card had no key.
 */
export function typedNumber(before: Typed | null, key: string, now: number, count: number): { readonly n: number; readonly two: boolean } | null {
  if (!/^[0-9]$/.test(key)) return null;
  if (before !== null && now - before.at <= TYPE_MS && before.key !== "0") {
    const n = Number(before.key + key);
    if (n > 10 && n <= count) return { n, two: true };
  }
  const n = key === "0" ? 10 : Number(key);
  return n <= count ? { n, two: false } : null;
}

/** The answer (core `scryPlace`): the kept cards, front first; every shown card left out is discarded. */
export function answerKey(a: Arrangement): string {
  return actionKey({ t: "scryPlace", window: [...a.kept] });
}

/** Whether the arrangement is still the cards as shown. */
export function unchanged(a: Arrangement, p: ScryPending): boolean {
  const shown = shownOf(p).map((c) => c.uid);
  return a.out.length === 0 && a.kept.length === shown.length && a.kept.every((u, i) => u === shown[i]);
}

/** The arrangement of each page's pending scry, as a tiny store React and the keys read. */
export class Arranger {
  private a: Arrangement | null = null;
  /** Where each card of the row stands while the place of one that went to the tray is still open. */
  private stood: ReadonlyMap<CardUid, number> | null = null;
  private changes = 0;
  /** The digit typed last and when, for a number past the 10th card (typedNumber). */
  typed: Typed | null = null;
  private readonly listeners = new Set<() => void>();
  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  /** A version React compares, so a change draws. */
  version = (): number => this.changes;
  /** The arrangement of this scry: the one in hand while it is this scry's, else as shown. */
  of(p: ScryPending): Arrangement {
    return this.a !== null && this.a.id === scryId(p) ? this.a : fresh(p);
  }
  /** `was`: the arrangement on the page before it. */
  set(a: Arrangement, was: Arrangement | null = this.a): void {
    if (a === this.a) return;
    const went = was !== null && was.id === a.id && a.kept.length < was.kept.length && a.kept.every((uid) => was.kept.includes(uid));
    this.stood = went ? new Map(a.kept.map((uid) => [uid, this.placeOf(was, uid)])) : null;
    this.a = a;
    this.drawn();
  }
  private drawn(): void {
    this.changes++;
    for (const fn of this.listeners) fn();
  }
  /**
   * The place of the row the kept card `uid` stands in: its number's, but where another has just gone to the tray they all
   * stay where they were for a moment (`closes`). Regression (a first player by thumb, 2026-12-25): the row closed up
   * after the first card thrown out, and the second drag took nothing.
   */
  placeOf(a: Arrangement, uid: CardUid): number {
    return this.stood?.get(uid) ?? a.kept.indexOf(uid);
  }
  isOpen = (): boolean => this.stood !== null;
  closes(): void {
    if (this.stood === null) return;
    this.stood = null;
    this.drawn();
  }
  /** Esc: puts down the picked card; true when one was picked. */
  unpick(p: ScryPending | null): boolean {
    if (p === null) return false;
    const a = this.of(p);
    if (a.picked === null) return false;
    this.set({ ...a, picked: null });
    return true;
  }
}

const arrangers = new WeakMap<Store, Arranger>();

export function arrangerOf(store: Store): Arranger {
  let c = arrangers.get(store);
  if (c === undefined) {
    c = new Arranger();
    arrangers.set(store, c);
  }
  return c;
}

/** The panel's geometry: where it stands, its cards' size, and how many rows. */
export type ScryGeometry = {
  readonly panel: Rect;
  readonly card: { readonly w: number; readonly h: number };
  readonly rows: number;
  readonly perRow: number;
  /** Where the kept row starts inside the panel: after the card that scries, when it stands at the left. */
  readonly rowX: number;
  /** The card that scries, at the panel's left under the head, or null when no card scries (a relic). */
  readonly by: Rect | null;
  readonly pad: number;
  readonly head: number;
  readonly badge: number;
  readonly gap: number;
  readonly rowGap: number;
  readonly tray: number;
};

/**
 * The panel over the stage, standing on the hand's row without covering it (the hand stays drawn under its veil: the
 * owner's first game, 2026-12-06, read a covered hand as the turn over), as wide as what it holds and centred on the
 * stage, never past the left column's edge or the spend clip's. Every shown card is in the row at once, as large as
 * fits up to a hand card's size; the row keeps that size however many go to the tray, so nothing jumps. One row while
 * a card stays three quarters of a hand card's width or more, else two or three rows, whichever draws the cards
 * largest. With `by`, the card that scries stands first at the same size, apart from the row behind a rule, so its
 * words read while the cards are arranged (scry look, defect 3, 2026-12-06: Eyes Open's "if your window holds 4 or
 * more" had to be remembered).
 */
export function scryGeometry(l: Pick<EncounterLayout, "stage" | "bottom" | "leftColumn" | "clip" | "card" | "phone">, shown: number, by = false): ScryGeometry {
  if (l.phone === true) return phoneScry(l, shown, by);
  const pad = 12;
  const head = 44;
  const badge = 26;
  const gap = 12;
  const rowGap = 10;
  /** The space between the card that scries and the row, a rule in its middle. */
  const apart = by ? 24 : 0;
  const lead = by ? 1 : 0;
  /** The head's title, counts, line, reset and DONE on one line. */
  const minW = 660;
  const ratio = l.card.h / l.card.w;
  const left = l.leftColumn.x;
  const right = l.clip.x + l.clip.w;
  const foot = l.bottom.y - 8;
  const top = l.stage.y + 8;
  const n = Math.max(1, shown);
  const fit = (rows: number, tray: number) => {
    const perRow = Math.ceil(n / rows);
    const rowW = right - left - 2 * pad - tray - 16 - apart;
    const fitW = (rowW - (perRow + lead - 1) * gap) / (perRow + lead);
    const fitH = (foot - top - head - 2 * pad - rows * badge - (rows - 1) * rowGap) / rows / ratio;
    return { rows, perRow, cw: Math.floor(Math.min(l.card.w, fitW, fitH)) };
  };
  const trayFor = (cw: number) => Math.round(Math.max(112, Math.min(150, cw + 16)));
  let best = fit(1, trayFor(l.card.w));
  best = fit(1, trayFor(best.cw));
  if (best.cw < 0.75 * l.card.w)
    for (const rows of [2, 3]) {
      const f = fit(rows, trayFor(best.cw));
      if (f.cw > best.cw) best = f;
    }
  // The tray grows with the cards: the rows chosen are fitted once more beside the tray they now take.
  best = fit(best.rows, trayFor(best.cw));
  const tray = trayFor(best.cw);
  const card = { w: best.cw, h: Math.floor(best.cw * ratio) };
  const rowX = pad + lead * (card.w + gap) + apart;
  const w = Math.min(right - left, Math.max(minW, rowX + pad + best.perRow * card.w + (best.perRow - 1) * gap + 16 + tray));
  const h = head + 2 * pad + best.rows * (badge + card.h) + (best.rows - 1) * rowGap;
  const x = Math.round(Math.max(left, Math.min(right - w, l.stage.x + (l.stage.w - w) / 2)));
  const byRect = by ? { x: pad, y: pad + head + badge, w: card.w, h: card.h } : null;
  return { panel: { x, y: Math.max(top, foot - h), w, h }, card, rows: best.rows, perRow: best.perRow, rowX, by: byRect, pad, head, badge, gap, rowGap, tray };
}

/** On a phone a card stands this wide in the row where there is room, and never less tall: its name whole, its rules under a held finger. */
const PHONE_CARD = 84;

/**
 * The same on a phone: one row over the whole width of the stage, each card as tall as the stage lets it be and as wide as
 * its share, so that its name stands whole; over the top strip's foot where a hand of two rows leaves the stage too low.
 * Regression (2026-12-24): a card kept its shape, 68 by 94 pixels, and the panel the desk's edges, so six stood there as
 * "THE LON" and "C O" beside an empty strip of the page.
 */
function phoneScry(l: Pick<EncounterLayout, "stage" | "bottom">, shown: number, by: boolean): ScryGeometry {
  const [pad, badge, gap, rowGap] = [10, 24, 8, 8];
  /** Between the row and the tray. */
  const aside = 12;
  // Its line is a tap tall, so its reset and DONE are (DESIGN 1.1 sizes; verify r1: DONE was 36).
  const head = 52;
  const apart = by ? 20 : 0;
  const lead = by ? 1 : 0;
  const n = Math.max(1, shown);
  const side = 6;
  const wide = l.stage.w - 2 * side;
  const fitW = (tray: number) => (wide - 2 * pad - tray - aside - apart - (n + lead - 1) * gap) / (n + lead);
  const trayFor = (cw: number) => Math.round(Math.max(84, Math.min(112, cw + 16)));
  const tray = trayFor(Math.min(PHONE_CARD, fitW(84)));
  const w = Math.floor(Math.min(PHONE_CARD, fitW(tray)));
  const foot = l.bottom.y - 8;
  const round = head + 2 * pad + badge;
  const top = Math.min(l.stage.y + 8, foot - round - PHONE_CARD);
  const card = { w, h: Math.floor(foot - top - round) };
  const rowX = pad + lead * (w + gap) + apart;
  const panelW = Math.min(wide, Math.max(640, rowX + pad + n * w + (n - 1) * gap + aside + tray));
  const x = Math.round(l.stage.x + (l.stage.w - panelW) / 2);
  return { panel: { x, y: top, w: panelW, h: foot - top }, card, rows: 1, perRow: n, rowX, by: by ? { x: pad, y: pad + head + badge, w, h: card.h } : null, pad, head, badge, gap, rowGap, tray };
}

/** Where card `i` of the kept row stands, inside the panel (its number badge above it). */
export function slotRect(g: ScryGeometry, i: number): Rect {
  const row = Math.floor(i / g.perRow);
  const col = i % g.perRow;
  return { x: g.rowX + col * (g.card.w + g.gap), y: g.pad + g.head + row * (g.badge + g.card.h + g.rowGap) + g.badge, w: g.card.w, h: g.card.h };
}

/** How large a card is in the air over the panel, against its size in the row: the places round it are seen. */
export const IN_AIR = 0.8;
/** How long the row keeps the place of a card that went to the tray, in ms: longer than a thumb that throws out one after the other takes to come back. */
export const KEEPS_MS = 2500;

/**
 * Where the card `uid` would lie, let go with its middle at this point inside the panel: the nearest place of the row or
 * the tray, on it or beside it by no more than half the card; else null, and it goes home. Regression (2026-12-24): the
 * pointer decided, so a card taken at its right edge and laid on another's left half went behind it.
 */
export function placeAt(g: ScryGeometry, a: Arrangement, uid: CardUid, x: number, y: number): Place | null {
  const others = a.kept.filter((u) => u !== uid).length;
  const places: { readonly to: Place; readonly r: Rect }[] = Array.from({ length: others + 1 }, (_, i) => ({ to: i, r: slotRect(g, i) }));
  places.push({ to: "tray", r: trayRect(g) });
  const far = ({ r }: { readonly r: Rect }) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h));
  const nearest = places.reduce((best, p) => (far(p) < far(best) ? p : best));
  return far(nearest) <= Math.max((g.card.w * IN_AIR) / 2, g.badge) ? nearest.to : null;
}

/**
 * The gap of the kept row a point inside the panel names: in the row band it is over, before the first card whose
 * middle lies right of it, else after that row's last card. Null when the point is in no row's band.
 */
export function gapAt(g: ScryGeometry, kept: number, x: number, y: number): number | null {
  for (let row = 0; row < g.rows; row++) {
    const first = row * g.perRow;
    const r0 = slotRect(g, first);
    if (y < r0.y - g.badge - g.rowGap / 2 || y > r0.y + r0.h + g.rowGap / 2) continue;
    const last = Math.min(kept, first + g.perRow);
    for (let i = first; i < last; i++) {
      const r = slotRect(g, i);
      if (x < r.x + r.w / 2) return i;
    }
    return last;
  }
  return null;
}

/** The discard tray, inside the panel: right of the row, as tall as the rows. */
/** Where the tray's cards stand inside it: their size, the first one's top and how far each next one stands under it. */
/** The tray's cards: their size, the first one's top in the tray, and how far each next one stands lower and right. */
export type TrayStack = { readonly card: { readonly w: number; readonly h: number }; readonly first: number; readonly step: number; readonly dx: number };

/**
 * The tray's cards: a stack of faces under its glyph and count, each next a little lower, the last on top. On a phone
 * the faces are as large as the room under the count to the panel's foot holds, and the stack never climbs: each card
 * stands where the one before it stood or lower, and to its right while the tray's width has room, so each card under
 * the last still shows its edge. Regression (unit hermark-phone, verify r2): at 750 by 340 a face the tray's width was
 * 134 tall in a tray 102 tall, so with two sent the stack rose over the panel's head and lay over DONE.
 */
export function trayStack(g: ScryGeometry, n: number, phone = false): TrayStack {
  const tray = trayRect(g);
  const ratio = g.card.h / g.card.w;
  const first = 34;
  if (phone) {
    const room = g.panel.h - tray.y - first - 4;
    const h = Math.min(Math.round((tray.w - 16) * ratio), room);
    const card = { w: Math.round(h / ratio), h };
    const step = n <= 1 ? 0 : Math.max(0, Math.min(h * 0.36, (room - h) / (n - 1)));
    const dx = n <= 1 ? 0 : Math.max(0, Math.min(card.w * 0.6, (tray.w - 16 - card.w) / (n - 1)));
    return { card, first, step, dx };
  }
  const card = { w: tray.w - 16, h: Math.round((tray.w - 16) * ratio) };
  const step = n <= 1 ? 0 : Math.min(card.h * 0.36, (tray.h - 40 - card.h) / (n - 1));
  return { card, first, step, dx: 0 };
}

export function trayRect(g: ScryGeometry): Rect {
  const top = g.pad + g.head;
  return { x: g.panel.w - g.pad - g.tray, y: top, w: g.tray, h: g.panel.h - top - g.pad };
}
