// What lies over the cards in reach (the HD check, 2026-12-09: a dark veil laid over the hand with no pointer events
// passed every check, since the walkers find what stands over a card by hit tests, and two of three trusted model
// readers passed it too). On every page with a pending choice in a fight at rest, at every size: the facts step lifted
// the layers painted over each card in reach, and what the card and the elements around it paint over it themselves,
// and photographed the page again (packages/shell/gfx/cover.ts); a card shows `shown` of itself through them, read part
// by part, times its own opacity. Under `screen.cover-floor` (targets.ts, set from the first game's and the fixture's
// own pages) the hand is veiled: a fault, whatever made it (a layer that takes no pointer, a pseudo-element, a filter, a
// bar over the cards' words, a gradient, a canvas, the card's own opacity). The hand's own veil during a choice counts
// like any other layer: the floor was set above what the games' own veils leave.

import { LIMITS } from "../../targets.ts";
import type { Check, Fault } from "../types.ts";
import type { CoverFacts } from "../../../packages/shell/gfx/cover.ts";
import type { FrameFacts } from "./facts.ts";
import { GRID_NAMES, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { screenOf } from "./screen.ts";

/** What one page shows of its cards in reach, as faults: a card under the floor, or no reading at all. */
export function veiled(f: FrameFacts): readonly { readonly code: string; readonly message: string }[] {
  const s = screenOf(f);
  if (s.pending === null || !s.fight || s.reach.length === 0) return [];
  const cover = (f as FrameFacts & { readonly cover?: CoverFacts }).cover;
  if (cover === undefined) return [{ code: "screen.cover-unread", message: `the ${s.pending} choice is pending and the facts hold no reading of what lies over the cards in reach (read without photographs)` }];
  const floor = LIMITS["screen.cover-floor"].value;
  const out: { code: string; message: string }[] = [];
  for (const c of cover.cards) {
    const shows = c.alpha * (c.shown ?? 1);
    if (shows >= floor) continue;
    const over = c.layers.filter((l) => l.region !== "app" || l.label !== "").map((l) => `<${l.tag}${l.region === null ? "" : ` in ${l.region}`}${l.veil ? ", a veil" : ""}>`);
    out.push({ code: "screen.hand-veiled", message: `card ${c.name} shows ${Math.round(shows * 100)}% of itself during the ${s.pending} choice, under the floor of ${Math.round(floor * 100)}%${c.alpha < 1 ? ` (its own opacity ${c.alpha})` : ""}${over.length > 0 ? ` (under ${over.slice(0, 3).join(", ")})` : ""}` });
  }
  return out;
}

const check: Check = {
  id: "screen.hand-veiled",
  rows: ["L100"],
  level: "data",
  cls: "gate",
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.v2-cards-veiled"],
  least: () => GRID_NAMES.length,
  async run(_game, ctx) {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let read = 0;
    let least = Infinity;
    for (const page of got.set.pages()) {
      for (const c of (page.facts as FrameFacts & { readonly cover?: CoverFacts }).cover?.cards ?? []) {
        read++;
        least = Math.min(least, c.alpha * (c.shown ?? 1));
      }
      for (const x of veiled(page.facts)) faults.push(pageFault(x.code, page, x.message, "L100", x.code === "screen.cover-unread" ? `run \`pnpm gfx --game ${ctx.gameId}\` with its photographs` : "draw nothing over the cards a choice needs, or a veil that leaves them readable"));
    }
    return gateVerdict(check.id, ctx, got.set, faults, [`${read} cards in reach read under a pending choice${read > 0 ? `; the least shown ${Math.round(least * 1000) / 1000}` : ""}`]);
  },
};

export default check;
