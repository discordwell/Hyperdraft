// The words the grown game's pictures were painted from, and which of the pictures are in the game: grown.json, written by
// take-in.ts from the painter's rows and read by the art tables (tables.ts). To change a word, change the painter's row.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Paint } from "../mechanics/types.ts";

/** What its picture was painted beside (the kit's kinds). */
export type Like = "machine" | "train" | "imp" | "devil" | "horseman" | "animal" | "cow" | "cows";

/** A card: its picture, its carriage at rest, and what the carriage does at work. */
export type GrownCard = { readonly name: string; readonly paint: Paint; readonly card: string; readonly car: string; readonly work: string };

/** A foe, or a rider, who has one pose. `again`: older pictures of another stand under its name until all of its own are painted. */
export type GrownFigure = {
  readonly name: string;
  readonly like: Like;
  readonly wide?: true;
  readonly again?: true;
  readonly who: string;
  readonly look: string;
  readonly poses: Readonly<Record<string, string>>;
};

export type Grown = {
  readonly "//": string;
  readonly cards: Readonly<Record<string, GrownCard>>;
  readonly foes: Readonly<Record<string, GrownFigure>>;
  readonly riders: Readonly<Record<string, GrownFigure>>;
  readonly fittings: Readonly<Record<string, { readonly name: string; readonly object: string }>>;
  /** The painter's file each picture in the game was made of, by the start of its sha256. */
  readonly taken: Readonly<Record<string, string>>;
};

export const GROWN_FILE = join(import.meta.dirname, "grown.json");
export const readGrown = (): Grown => JSON.parse(readFileSync(GROWN_FILE, "utf8")) as Grown;
