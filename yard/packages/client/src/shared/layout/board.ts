// The lead board's rectangles (SPEC §7.1): the calendar, the day line, one row
// of lead cards, the deck strip and the off-duty tiles. At 1440 every lead
// shares the row (220 to 336 wide); at 1024 up to 4 do, and 5 or 6 scroll
// sideways with a "+N LEADS" button at the right edge.

import type { Frame, Rect } from "./screens.ts";
import { between, rect } from "./screens.ts";

export type BoardLayout = {
  readonly runBar: Rect;
  readonly calendar: Rect;
  readonly dayLine: Rect;
  readonly leads: Rect;
  readonly leadCards: readonly Rect[];
  /** Leads past the visible row, reached by scrolling (1024 with 5 or 6). */
  readonly hiddenLeads: number;
  readonly deckStrip: Rect;
  readonly offDuty: Rect;
};

const N = {
  runBar: rect(0, 0, 1024, 30),
  calendar: rect(12, 36, 1000, 64),
  dayLine: rect(12, 102, 1000, 22),
  leads: rect(12, 128, 1000, 496),
  deckStrip: rect(12, 632, 1000, 28),
  offDuty: rect(12, 668, 1000, 88),
};

const W = {
  runBar: rect(0, 0, 1440, 36),
  calendar: rect(16, 44, 1408, 88),
  dayLine: rect(16, 132, 1408, 24),
  leads: rect(16, 164, 1408, 548),
  deckStrip: rect(16, 720, 1408, 32),
  offDuty: rect(16, 760, 1408, 124),
};

const GAP = 16;
const MIN_W = 220;
const MAX_W = 336;

export function boardLayout(f: Frame, leadCount: number): BoardLayout {
  const leads = between(N.leads, W.leads, f);
  const fitting = Math.max(1, Math.min(leadCount, Math.floor((leads.w + GAP) / (MIN_W + GAP))));
  const w = Math.min(MAX_W, (leads.w - GAP * (fitting - 1)) / fitting);
  const leadCards = Array.from({ length: leadCount }, (_, i) => rect(leads.x + i * (w + GAP), leads.y, w, leads.h));
  return {
    runBar: between(N.runBar, W.runBar, f),
    calendar: between(N.calendar, W.calendar, f),
    dayLine: between(N.dayLine, W.dayLine, f),
    leads,
    leadCards,
    hiddenLeads: Math.max(0, leadCount - fitting),
    deckStrip: between(N.deckStrip, W.deckStrip, f),
    offDuty: between(N.offDuty, W.offDuty, f),
  };
}
