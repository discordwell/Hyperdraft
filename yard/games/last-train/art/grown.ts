// The words the pictures of the cards, foes, riders, fittings and scenes were painted from, and the painter's file each was
// made of: grown.json, read by the art tables (tables.ts). take-in.ts writes a picture's words there as the picture goes
// into the game and not before, so a word there is of the picture that is seen. To change one, change the painter's row.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { PanelData } from "../../../tools/art/catalog.ts";
import type { Paint } from "../mechanics/types.ts";

/** What its picture was painted beside (the kit's kinds). */
export type Like = "machine" | "train" | "imp" | "devil" | "horseman" | "animal" | "cow" | "cows";

/**
 * A card: its picture, its carriage at rest, and what the carriage does at work, each where it has that picture.
 * `coat`: how the carriage wears its paint where its machine is not wholly in it, as the painter's rows have it: a
 * `band` round the machine (the first pass), or as its `own` words say.
 */
export type GrownCard = { readonly name: string; readonly paint: Paint; readonly coat?: "band" | "own"; readonly card?: string; readonly car?: string; readonly work?: string };

/** A foe, or a rider, who has one pose. */
export type GrownFigure = {
  readonly name: string;
  readonly like: Like;
  readonly wide?: true;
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
  readonly panels: Readonly<Record<string, PanelData>>;
  /**
   * The painter's file each picture in the game was made of, by the start of its sha256, under the folder it was asked for
   * from. The folders stand in the order they were asked in: a later one's picture takes the place of an earlier one's
   * and is never taken back by it. A picture under none of them is older than all.
   */
  readonly taken: Taken;
  /** Painted, looked at and not wanted: the file that must not go in. Its next painting may. */
  readonly refused: Readonly<Record<string, string>>;
};
export type Taken = Readonly<Record<string, Readonly<Record<string, string>>>>;
/** What has words here. */
export type Kind = "cards" | "foes" | "riders" | "fittings" | "panels";

export const GROWN_FILE = join(import.meta.dirname, "grown.json");
export const readGrown = (): Grown => JSON.parse(readFileSync(GROWN_FILE, "utf8")) as Grown;

const HEAD =
  "Written by take-in.ts: the words each picture in the game was painted from, from the painter's rows (art-runs/yard-last-train/<folder>/rows), and under `taken` the sum of the painter's file it was made of. What stands under no folder there was painted before the rows. Do not edit: change the row, and run take-in.ts.";
/** The parts of a thing's words, in the order they are written in. */
const PARTS = ["name", "paint", "coat", "like", "wide", "who", "look", "poses", "card", "car", "work", "object", "act", "scene", "cast", "repaint"];
const byName = <T>(o: Readonly<Record<string, T>>): Record<string, T> => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));

/** The file's text, the same for the same words and pictures whichever went in first. */
export function grownFile(g: Omit<Grown, "//">): string {
  const words = (rows: Readonly<Record<string, object>>): object => byName(Object.fromEntries(Object.entries(rows).map(([id, r]) => [id, Object.fromEntries(PARTS.flatMap((p) => ((r as Record<string, unknown>)[p] === undefined ? [] : [[p, (r as Record<string, unknown>)[p]]])))])));
  const taken = Object.fromEntries(Object.entries(g.taken).map(([folder, names]) => [folder, byName(names)]));
  return `${JSON.stringify({ "//": HEAD, cards: words(g.cards), foes: words(g.foes), riders: words(g.riders), fittings: words(g.fittings), panels: words(g.panels), taken, refused: byName(g.refused) }, null, 1)}\n`;
}
export const writeGrown = (g: Omit<Grown, "//">): void => writeFileSync(GROWN_FILE, grownFile(g));
