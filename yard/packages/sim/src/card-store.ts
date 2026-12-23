// The folder that keeps what was found out about cards: for each set of cards the runs that were drawn to find their
// worths, and the worths. The runs are what counts: worths are made from the first so many of them, and the file's name
// says how many, so a file once written never says anything else.

import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FIND, worthsOf } from "./find-cards.ts";
import type { KitRow } from "./kit-row.ts";
import { readRows } from "./kit-row.ts";

export class CardStore {
  private readonly dir: string;
  constructor(dir: string) {
    this.dir = dir;
    mkdirSync(dir, { recursive: true });
  }

  /** The file of the runs drawn for `cards` (a game and find-cards.ts `cardsHash`). */
  drawnFile(cards: string): string {
    return join(this.dir, `${cards}.drawn.jsonl`);
  }

  drawn(cards: string): KitRow[] {
    const file = this.drawnFile(cards);
    return existsSync(file) ? readRows(readFileSync(file, "utf8")) : [];
  }

  /**
   * Whether these cards' worths need no more runs: all are there, or a finding came to its end with fewer and wrote its
   * worths. Runs alone, however many, may be those of a finding still under way or broken off.
   */
  isFound(cards: string): boolean {
    const there = this.drawn(cards).length;
    if (there >= FIND.runs) return true;
    const ended = readdirSync(this.dir).flatMap((f) => (f.startsWith(`${cards}.`) ? [Number(/\.(\d+)\.json$/.exec(f)?.[1] ?? NaN)] : []));
    return ended.some((n) => n >= FIND.least && n <= there);
  }

  /** How many runs all these sets of cards can be told from: worths from more runs say more, so two builds are compared on the same number. */
  runsForAll(cards: readonly string[]): number {
    return Math.min(FIND.runs, ...cards.map((c) => this.drawn(c).length));
  }

  /** Writes the worths `runs` of the drawn runs say, for the game whose content is called `game`, and returns their file. */
  write(cards: string, game: string, runs: number): string {
    const file = join(this.dir, `${cards}.${runs}.json`);
    // Whole or not at all: a reader never finds half a file.
    writeFileSync(`${file}.${process.pid}`, JSON.stringify(worthsOf(game, this.drawn(cards).slice(0, runs)), null, 1));
    renameSync(`${file}.${process.pid}`, file);
    return file;
  }
}
