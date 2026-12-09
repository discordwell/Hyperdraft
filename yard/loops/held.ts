/// <reference lib="dom" />
// What the facts step (loops/facts.ts) reads off a page beside its walker, for the screen truth check
// (harness/checks/screen/truth.check.ts): the page's legal action keys (`__yard.legal()`), and on a page of the first
// game's own client (facts version 1) each figure's statuses and intent as its observation holds them. A page drawn on
// the shell says its figures through its game (`__yard.facts().figures`, which the walker keeps with the rest of
// `facts()`), each by the id its plate and intent row carry; the first game's client draws the chassis's observation
// (packages/core observe.ts: `screen.enemies`, `screen.statuses`), by the names its walker reads statuses and intents
// under: "player", and each enemy's uid.
//
// `collectHeld` is self-contained (no import, no module-level name): `page.evaluate` sends its source into the page.

import type { FigureHeld } from "../harness/checks/screen/truth.ts";

export type Held = { readonly legal: readonly string[] | null; readonly held?: readonly FigureHeld[] };

export function collectHeld(input: { readonly v1: boolean }): Held {
  const y = (window as unknown as { __yard?: { legal?: () => readonly { readonly key: string }[]; observation?: () => unknown } }).__yard;
  let legal: string[] | null = null;
  try {
    legal = y?.legal === undefined ? null : y.legal().map((l) => l.key);
  } catch {
    legal = null;
  }
  if (!input.v1) return { legal };
  type Part = { readonly part: string; readonly perHit?: number; readonly hits?: number };
  type Enemy = { readonly uid: number; readonly statuses?: Readonly<Record<string, number>>; readonly intent: { readonly parts: readonly Part[] } | null; readonly intentHidden?: true };
  type Screen = { readonly view?: string; readonly statuses?: Readonly<Record<string, number>>; readonly enemies?: readonly Enemy[] };
  let screen: Screen | null = null;
  try {
    screen = ((y?.observation?.() ?? null) as { readonly screen?: Screen } | null)?.screen ?? null;
  } catch {
    screen = null;
  }
  if (screen === null || screen.view !== "encounter") return { legal };
  const counts = (s: Readonly<Record<string, number>> | undefined): Record<string, number> => Object.fromEntries(Object.entries(s ?? {}).filter(([, n]) => typeof n === "number" && n !== 0));
  const held: FigureHeld[] = [{ figure: "player", statuses: counts(screen.statuses), intent: null }];
  for (const e of screen.enemies ?? [])
    held.push({
      figure: String(e.uid),
      statuses: counts(e.statuses),
      intent: e.intent === null ? null : { unread: e.intentHidden === true, chips: e.intent.parts.map((p) => ({ glyph: p.part, n: p.part === "hit" && typeof p.perHit === "number" ? p.perHit : null, times: typeof p.hits === "number" ? p.hits : 1 })) },
    });
  return { legal, held };
}
