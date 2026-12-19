// An event's page as the client reads it (A4 r3, the author of act three, 2026-12-19; LN469, LN480): what the run
// stands at on the board between fights (mechanics/course/events.ts), its choices with their prices and what each
// gives, and once one is taken, what it did. The page itself is views.tsx `EventPage`; this file reads the state.

import type { Game, GameState, RunState } from "../../../packages/core/src/index.ts";
import type { EventHost } from "../content/events.ts";
import { betOf, walksOn } from "../content/events.ts";
import { canTake, choicePayload, eventHere, getsWords, priceWords, saidAt } from "../mechanics/course/events.ts";
import { COURSE } from "../mechanics/types.ts";

/** One choice of an event as its page draws it: its words, what it costs and gives, why it cannot be taken now. */
export type EventChoiceView = {
  readonly label: string;
  /** The course's act it is (`mech:course:<payload>` among the legal actions). */
  readonly payload: string;
  readonly price: string;
  /** What it gives, a gamble's every way with its odds; null for Walk on. */
  readonly gives: string | null;
  /** Why the run cannot take it now (null: it can). */
  readonly short: string | null;
  readonly walk: boolean;
  /** A gamble: `gives` names its every way. */
  readonly bet: boolean;
};

/** An event the run stands at: its name, who keeps it, its way in, its choices, and once one is taken what it did. */
export type EventPage = {
  readonly id: string;
  readonly name: string;
  readonly host: EventHost | null;
  /** Its way in: the narrator's words, or its keeper's (`by` the keeper). */
  readonly opening: { readonly by: string; readonly text: string };
  readonly choices: readonly EventChoiceView[];
  /** The choice taken, from 0; null while it waits on one. */
  readonly chose: number | null;
  /** What was said as the choice taken fell; null while it waits on one. */
  readonly said: string | null;
};

/** Why a run cannot take a choice: the first part of its price it cannot pay, as a person says it. */
function shortOf(run: RunState, price: string, can: boolean): string | null {
  if (can) return null;
  if (/gold/.test(price)) return `You have ${run.gold} gold.`;
  if (/health/.test(price)) return "You haven't the health to spare.";
  if (/from your deck/.test(price)) return "Your deck holds none.";
  return "Nothing is left to find.";
}

/** The event the run stands at on the board, as its page reads it; null on any other screen, or where none stands. */
export function eventPage(game: Game, inner: GameState): EventPage | null {
  if (inner.screen.screen !== "board") return null;
  const run = inner.run;
  const r = run.mech?.[COURSE] ?? null;
  const here = eventHere(game, run, r);
  if (here === null || here.met?.on === true) return null;
  const d = here.def;
  return {
    id: d.id,
    name: d.name,
    host: d.host ?? null,
    opening: { by: d.opening.by, text: d.opening.text },
    choices: d.choices.map((c, i) => {
      const price = priceWords(game, run, c);
      return { label: c.label, payload: choicePayload(d, i), price, gives: walksOn(c) ? null : getsWords(game, run, c), short: shortOf(run, price, canTake(game, run, r, c)), walk: walksOn(c), bet: betOf(c) !== null };
    }),
    chose: here.met?.choice ?? null,
    said: saidAt(here),
  };
}
