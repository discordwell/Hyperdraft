// What a step stands still for where the line is slow, before any of it moves: a thing she takes stays on its wall until the
// next page's pictures are here, or it would fly off with the button she pressed and leave an empty wall for as long as
// they take; and a hand is dealt once its cards' pictures are here. Where they are here already nothing stands still.

import type { Waiting } from "../../../packages/shell/src/game.ts";
import { LOOKS, fetchNeeded } from "../../../packages/shell/src/app/whole.ts";
import type { Part } from "../../../packages/shell/src/ui/press-fill.ts";
import { shareHere } from "../../../packages/shell/src/ui/press-fill.ts";
import { drawnWith, picturesOf } from "./next.ts";
import { laidDown } from "./raise.tsx";
import type { Model, SkateObs } from "./shape.tsx";
import { givesHer } from "./ways.ts";

/** The longest it stands so, ms: for a page as long as the shell waits for one, for a hand no longer than a fight can stand still. */
const MOST = { page: 5000, hand: 2000 } as const;
type What = keyof typeof MOST;

/** One such stand: for which step's end, since when, and what of it has come. */
export type Stands = { readonly of: SkateObs; readonly what: What; readonly from: number; readonly parts: readonly Part[]; over: boolean };
let last: Stands | null = null;

/** The next page after one she took something on, by the shell's name of it, as far as it is another page. */
const PAGE: Readonly<Partial<Record<SkateObs["screen"]["view"], string>>> = { board: "run", reward: "reward" };

function waitsFor({ obs, shown, view }: Pick<Model, "obs" | "shown" | "view">): { readonly what: What; readonly pictures: () => readonly string[] } | null {
  if (obs === null) return null;
  const { screen } = obs, page = PAGE[screen.view];
  if (page !== undefined) return givesHer(shown, obs) !== null ? { what: "page", pictures: () => drawnWith(page, obs) } : null;
  const fight = view?.encounter ?? null;
  const dealt = screen.view !== "encounter" || fight === null || fight.turn !== screen.turn || fight.hand.length > 0;
  return dealt ? null : { what: "hand", pictures: () => picturesOf(screen.hand) };
}

/** What the step played now stands still for, or null. The first who asks has it fetched; a card dragged to her board goes on at once from where it was let go. */
export function standing(m: Pick<Model, "obs" | "shown" | "view">): Stands | null {
  const it = waitsFor(m), of = m.obs;
  if (it === null || of === null) return null;
  if (last?.of !== of || last.what !== it.what) {
    const needs = fetchNeeded(it.pictures()), now: Stands = { of, what: it.what, from: LOOKS.now(), parts: needs?.parts ?? [], over: needs === null || laidDown.at !== null };
    void needs?.here.then(() => (now.over = true));
    last = now;
  }
  return last.over || LOOKS.now() - last.from > MOST[last.what] ? null : last;
}

/** Whether the step that ended so has stood for its next page already: that page comes then as it is. */
export const stoodFor = (obs: SkateObs): boolean => last?.of === obs && last.what === "page";

/** How much of that has come, 0 to 1. */
export const comeOf = (s: Stands): number => shareHere(s.parts, s.from, LOOKS.now(), LOOKS.takes(s.parts.reduce((kb, p) => kb + p.kb, 0)));

/** The shell's `Views.waits`: until it is here, or she presses on. */
export function standsStill(m: Model, { hurried }: Pick<Waiting, "hurried">): boolean {
  const s = standing(m);
  if (s !== null && hurried) s.over = true;
  return s !== null && !hurried;
}
