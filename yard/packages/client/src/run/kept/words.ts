// What Harrow says of the runs he keeps and of his last ones, in the shell's own words where they fit (packages/shell/src/kept/words.ts).

import type { PastRun } from "../../shared/session/past.ts";
import type { TipWords } from "../../shared/ui/Tip.tsx";
import type { KeptRun } from "../../shared/session/kept.ts";
import { DIFFICULTIES, DIFFICULTY_NAME } from "../../shared/session/past.ts";
import { DELETE_WORDS, KEEP_WORDS, TOLD_WORDS } from "../../../../shell/src/kept/words.ts";
import { pastRunWords, whenOf } from "../../../../shell/src/session/past.ts";

export const KEPT = {
  ...KEEP_WORDS,
  keep: { title: "Keep this run", line: "It stays in this browser, with its days, its cases and its deck, until you delete it.", page: null },
  open: { title: "Look at this run", line: "You kept it. Its day in the row on the title opens it too.", page: null },
  file: { ...KEEP_WORDS.file, page: null },
  ask: { ...DELETE_WORDS.ask, page: null },
  sure: { ...DELETE_WORDS.sure, page: null },
  told: TOLD_WORDS,
} as const;

const upper = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** A run of the last few: when it ended; how, how far it got and who beat him. */
export function lastRunWords(run: PastRun, kept: boolean): TipWords {
  const { title, line } = pastRunWords({ ...run, by: run.by === null ? null : upper(run.by) });
  return { title, line, page: null, ...(kept ? { press: "Press to look at it." } : {}) };
}

const RESULT = { won: "Won", lost: "Lost", abandoned: "Given up", unfinished: "Not finished" } as const;

/** How a kept run ended and on which difficulty, and when. */
export function keptWords(run: KeptRun): { readonly how: string; readonly when: string | null } {
  const on = DIFFICULTIES.find((d) => d === run.difficulty);
  return { how: `${RESULT[run.result]}${on === undefined ? "" : ` on ${DIFFICULTY_NAME[on]}`}`, when: whenOf(run.endedAt ?? run.startedAt) };
}

export const signed = (n: number): string => (n === 0 ? "0" : n < 0 ? `−${-n}` : `+${n}`);
