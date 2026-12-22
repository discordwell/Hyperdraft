// The text digest (docs/yard/harness/BUILD.md X3's check: "The first game renders byte-equal text"). It plays the
// behaviour digest's items, each by its skill's bot, and hashes every text the player reads on the way: at each state
// the text game's screen in full and in brief and the card and status notes it shows, and after each step the
// narration, numbered and as a log. Words moved into a game's tables (X3), or a mechanic's words moved behind the
// mechanic contract (X4), must leave it unchanged; a sentence that stops reading the game's words changes it.
//
// bin/text-digest.ts plays every item, to record before a refactor and compare after. `pnpm game` holds a record of two
// small test games' text (test/text-digest.test.ts): a real game's content changes by the hour and takes its text along.

import { createHash } from "node:crypto";
import type { EventBlock, Game, GameState, Observation } from "@yard/core";
import { narrate, renderObservation, shownCardTexts } from "@yard/protocol";
import type { Contract } from "./behaviour-digest.ts";
import { CORE, behaviourLine } from "./behaviour-digest.ts";
import type { TraceItem } from "./trace.ts";
import { traceItems, traceLabel } from "./trace.ts";

/** A quick sample for the bin's `--sample`: a run, a run on Hard and a sampled fight, all by the fast greedy bot. */
export const TEXT_SAMPLE: readonly string[] = ["run greedy regular 1063010", "run greedy hard 1063052", "encounter greedy 7300005"];

/** The trace's items by label, in the order given; an unknown label fails. */
export function itemsLabelled(labels: readonly string[]): TraceItem[] {
  const all = new Map(traceItems().map((it) => [traceLabel(it), it]));
  return labels.map((l) => {
    const it = all.get(l);
    if (it === undefined) throw new Error(`text digest: no trace item is labelled ${l}`);
    return it;
  });
}

/** The engine's contract, handing `sink` each text the player reads on the way, in order. */
export function readAloud(sink: (text: string) => void): Contract<GameState> {
  let before: Observation | null = null;
  let events: readonly EventBlock[] | null = null;
  return {
    ...CORE,
    newRun: (g, runSeed, difficulty) => {
      before = null;
      return CORE.newRun(g, runSeed, difficulty);
    },
    encounter: (g, setup, runSeed) => {
      before = null;
      return CORE.encounter(g, setup, runSeed);
    },
    step: (g, s, action) => {
      const r = CORE.step(g, s, action);
      events = r.events;
      return r;
    },
    observe: (g, s) => {
      const obs = CORE.observe(g, s);
      if (before !== null && events !== null) {
        sink(`--- told\n${narrate(events, before, obs).join("\n")}\n`);
        sink(`--- log\n${narrate(events, before, obs, { turns: "rule" }).join("\n")}\n`);
      }
      events = null;
      sink(`=== screen\n${renderObservation(obs)}\n`);
      sink(`--- brief\n${renderObservation(obs, { compactSpends: true, known: new Set() })}\n`);
      sink(`--- shown\n${shownCardTexts(obs).join("\n")}\n`);
      before = obs;
      return obs;
    },
  };
}

/**
 * Plays `it` as the behaviour digest does, handing `sink` each text the player reads, in order, and returns the item's
 * behaviour line (the same play's).
 */
export const playText = (game: Game, it: TraceItem, sink: (text: string) => void): string => behaviourLine(game, it, readAloud(sink));

/** One item's line: its label, the hash and length of its text, then its behaviour line. */
export function textLine(game: Game, it: TraceItem): string {
  const h = createHash("sha256");
  let chars = 0;
  const behaviour = playText(game, it, (s) => {
    chars += s.length;
    h.update(s);
  });
  return `${traceLabel(it)}: text ${h.digest("hex").slice(0, 24)} chars ${chars} | ${behaviour}`;
}
