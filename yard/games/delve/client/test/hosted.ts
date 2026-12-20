// The saves a hosted head registers (ADDENDUM-15, 2026-12-20): every PLAYABLE head is hosted as soon as it is written,
// and a run saved on it must open on every later head. make-saves.test.tsx writes a head's own saves, made with its own
// code, into fixtures/hosted-<commit>/; hosted-saves.test.tsx and hosted-saves-moved.test.tsx read every folder it wrote.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Where the saves stand: test/fixtures. */
export const FIXTURES = join(import.meta.dirname, "fixtures");

/** delve's save slot in the page's storage. */
export const SLOT = "yard.delve.save";

/** The moments of a run kept, in Act 1 under each variant: a fight mid-turn, the map, the Trader before and after a buy. */
export const MOMENTS = ["a1-fight-mid-turn", "a1-map", "a1-trader", "a1-trader-bought"] as const;
export type Moment = (typeof MOMENTS)[number];

/** A save's file: the moment, after its variant's name for any variant but the pack's own. */
export const fileOf = (variant: string | null, moment: Moment): string => `${variant === null ? "" : `${variant}-`}${moment}.json`;

/** How a folder's saves were made, written beside them as made.json. */
export type Made = {
  /** The commit whose code made them. */
  readonly commit: string;
  /** Its content hash by variant ("default": the pack's own), as engine.tsx RELEASED lists them. */
  readonly hashes: Readonly<Record<string, string>>;
  readonly seed: number;
  readonly difficulty: "hard";
  /** The player: the sim's bot as `makeBot` takes it. */
  readonly bot: { readonly bot: "t2"; readonly t2: { readonly beam: number } };
};

/** What the head that made a save showed of it (its page's readers), which a later head must show after opening it. */
export type Facts = {
  readonly screen: string;
  readonly variant: string | null;
  readonly act: number;
  readonly day: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  /** Each card as `<id>@<tier>`, sorted. */
  readonly deck: readonly string[];
  readonly relics: readonly string[];
  /** Cards laid on the row and not yet worked. */
  readonly laid: number;
  /** Steps the undo history holds. */
  readonly undo: number;
};

/** A folder of saves make-saves.test.tsx wrote: its name, how they were made, what each showed, and its files. */
export type Hosted = { readonly name: string; readonly dir: string; readonly made: Made; readonly facts: Readonly<Record<string, Facts>>; readonly saves: readonly string[] };

/** Every folder of fixtures/ that make-saves.test.tsx wrote (it holds made.json), by name. */
export function hostedFolders(): readonly Hosted[] {
  return readdirSync(FIXTURES)
    .filter((name) => existsSync(join(FIXTURES, name, "made.json")))
    .sort()
    .map((name) => {
      const dir = join(FIXTURES, name);
      const read = <T>(f: string): T => JSON.parse(readFileSync(join(dir, f), "utf8")) as T;
      return { name, dir, made: read<Made>("made.json"), facts: read<Record<string, Facts>>("facts.json"), saves: readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "made.json" && f !== "facts.json").sort() };
    });
}
