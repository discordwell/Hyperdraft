// A style packet read into a recipe: the blocks the packet says every request carries, word for word, picked by layer
// and act. One format (DESIGN 8.1, "One packet format"): a markdown file whose prompt blocks sit each in the first ```
// fence under its `###` heading. The reader reads the file at run time, so an edit to a packet changes the prompts and a
// block the packet no longer has fails loudly.
//
// The headings, by the words they start with (anything after them is the packet's own note):
//
//   ### Core block[, <acts>]                          the style, every request; one a set of acts, or one for all
//   ### Figure closing                                after the core in a sprite, a model sheet or a bust
//   ### Card closing                                  after the core in a card picture or a story panel
//   ### Object closing                                after the core in a relic, an object alone
//   ### Picture closing (backgrounds), dry            after the core in a place's plate (only a game that paints places)
//   ### Picture closing (backgrounds), raining        the same in the rain (only a game whose places rain)
//   ### Stage line[, <acts>] (backgrounds)[, dry|raining]   the line a plate opens with (only a game that paints places)
//   ### Frame line for relics                         a relic's first line, which "Object:" and its brief follow
//   ### Background line for sprites | objects | model sheets
//   ### No-text line for pictures                     the last line of a picture that fills its frame
//   ## Character colours                              optional: `- **Name**: how the style paints them`
//   ## Pose words                                     optional: `- **pose**: the style's own words for a pose`
//
// `<acts>` is "Act 3", "Acts 1 and 2", "Acts 1, 2 and 3" or "Acts 1 to 3". A game whose places are drawn in code writes
// no stage line and no picture closing; asking for one then fails, naming what is missing. A game with older packets
// laid out its own way keeps their readers in its own art tables, built from the helpers exported here, and exports
// them as `packet` (tools/art/catalog.ts).

import { readFileSync } from "node:fs";

/** What the image is: a figure (sprite, sheet or bust), scenery (a plate), a card illustration (and a story panel), or an icon (an object, never a figure). */
export type Layer = "figure" | "scenery" | "card" | "icon";

/**
 * What a packet that paints whole pictures gives the catalog: the stage line a plate opens with, the frame line a
 * relic opens with, and the act's core block alone (which a game's own picture may follow with its own closing).
 */
export type Cleared = {
  /** The stage line a plate opens with, by act and weather. */
  stage(act: number, raining: boolean): string;
  /** A relic's frame line, which the catalog follows with "Object:" and the brief. */
  readonly objectFrame: string;
  /** The act's core block alone. */
  core(act: number): string;
};

export type Recipe = {
  /** The style's id, as a game's manifest names its kept one (`art.style`). */
  readonly id: string;
  /** The packet's style text for one image, block by block, in the order the packet gives them. */
  style(layer: Layer, act: number, o: { readonly hero: boolean; readonly accent: string; readonly raining?: boolean }): readonly string[];
  /** The last line of a sprite prompt (transparent background). */
  readonly spriteBackground: string;
  /** The last line of a relic's prompt: transparent, and an object rather than a figure. */
  readonly objectBackground: string;
  /** The last line of a model sheet prompt. */
  readonly sheetBackground: string;
  /** The last line of a picture that fills its frame (plates, cards, panels). */
  readonly framing: string;
  /** The opening sentence of a pose made with a model sheet passed by path. */
  reference(who: string): string;
  /** How this style paints a character, by the game's name for them; null when the packet gives the character no line. */
  paint(name: string): string | null;
  /** The packet's own words for a pose, by pose name, in place of the catalog's; null keeps the catalog's. */
  pose(name: string): string | null;
  /** The whole-picture lines, or null for a packet of the first game's older letterbox layout (its own readers). */
  readonly cleared: Cleared | null;
  /** What the recipe had to fill in that the packet does not give. */
  readonly notes: readonly string[];
};

/** The image tool's recipe's key line for a model sheet, for a reader whose packet gives none. */
export const SHEET_BACKGROUND =
  "Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.";
/** A framing line for pictures, for a reader whose packet gives none. */
export const FRAMING = "The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature.";
/** The image tool's recipe's reference sentence, for any character. */
export const referenceSentence = (who: string): string =>
  `The reference image is a character model sheet showing one ${who} from the front, in three-quarter view and in profile. Draw that same character, matching the face, hair, hat, clothes, props, colours and proportions exactly. This is a new image, not an edit of the reference.`;

/** What a packet without per-character lines or pose words gives for them. */
export const none = (): null => null;
/** An object's background line made from a sprite's. */
export const objectLine = (sprite: string): string => sprite.replace("Only the figure", "Only the object").replace("floor, ground line", "table, surface");

/** Folds a character's name for matching: lower case, no leading "the". */
export const foldName = (s: string): string => s.toLowerCase().replace(/^the /, "").trim();

/** The `- **Name**: text` lines under a `##` heading, by folded name; empty when `optional` and the heading is absent. */
export function namedLines(md: string, heading: string, optional = false): ReadonlyMap<string, string> {
  const start = md.search(new RegExp(`^## ${heading}\\s*$`, "m"));
  if (start < 0) {
    if (optional) return new Map();
    throw new Error(`the packet has no heading "## ${heading}"`);
  }
  const rest = md.slice(start + 1);
  const end = rest.search(/^## /m);
  const out = new Map<string, string>();
  for (const m of (end < 0 ? rest : rest.slice(0, end)).matchAll(/^- \*\*([^*]+)\*\*:\s*(.+)$/gm)) out.set(foldName(m[1]!), m[2]!.trim());
  if (out.size === 0) throw new Error(`the packet's "## ${heading}" has no "- **Name**: ..." lines`);
  return out;
}

/** The `###` headings of a packet with the block of the first ``` fence under each, in order. */
function blocks(md: string): readonly { readonly heading: string; readonly text: string | null }[] {
  const lines = md.split("\n");
  const out: { heading: string; text: string | null }[] = [];
  for (let at = 0; at < lines.length; at++) {
    if (!lines[at]!.startsWith("### ")) continue;
    const next = lines.findIndex((l, i) => i > at && l.startsWith("#"));
    const open = lines.findIndex((l, i) => i > at && l.startsWith("```"));
    const close = lines.findIndex((l, i) => i > open && l.startsWith("```"));
    const inside = open >= 0 && close >= 0 && (next < 0 || open < next);
    out.push({ heading: lines[at]!.slice(4).trim(), text: inside ? lines.slice(open + 1, close).join(" ").trim() : null });
  }
  return out;
}

/** The first ``` block under the `###` heading that starts with `heading`. */
export function fence(md: string, heading: string): string {
  const lines = md.split("\n");
  const at = lines.findIndex((l) => l.startsWith(`### ${heading}`));
  if (at < 0) throw new Error(`the packet has no heading "### ${heading}"`);
  const open = lines.findIndex((l, i) => i > at && l.startsWith("```"));
  const close = lines.findIndex((l, i) => i > open && l.startsWith("```"));
  if (open < 0 || close < 0) throw new Error(`the packet has no block under "### ${heading}"`);
  return lines.slice(open + 1, close).join(" ").trim();
}

/** The `>` quote that follows the line starting with `label`. */
export function quoteAfter(md: string, label: string): string {
  const lines = md.split("\n");
  const at = lines.findIndex((l) => l.startsWith(label));
  if (at < 0) throw new Error(`the packet has no line starting "${label}"`);
  const start = lines.findIndex((l, i) => i > at && l.startsWith("> "));
  if (start < 0) throw new Error(`the packet has no quote after "${label}"`);
  const out: string[] = [];
  for (let i = start; i < lines.length && lines[i]!.startsWith(">"); i++) out.push(lines[i]!.replace(/^>\s?/, ""));
  return out.join(" ").trim();
}

/** The acts a heading's list names ("Act 3", "Acts 1 and 2", "Acts 1, 2 and 3", "Acts 1 to 3"), or null for none. */
export function actsIn(list: string | undefined): readonly number[] | null {
  if (list === undefined) return null;
  const range = /^Acts (\d+) to (\d+)$/.exec(list);
  if (range !== null) return Array.from({ length: Number(range[2]) - Number(range[1]) + 1 }, (_, i) => Number(range[1]) + i);
  const m = /^Acts? (\d+(?:(?:, | and )\d+)*)$/.exec(list);
  if (m === null) throw new Error(`"${list}" is not a list of acts ("Act 3", "Acts 1 and 2", "Acts 1 to 3")`);
  return m[1]!.split(/, | and /).map(Number);
}

/** The blocks under headings that start with `start`, each with its acts and weather. */
function byAct(md: string, start: string): readonly { readonly acts: readonly number[] | null; readonly weather: "dry" | "raining" | null; readonly text: string }[] {
  const out: { acts: readonly number[] | null; weather: "dry" | "raining" | null; text: string }[] = [];
  for (const b of blocks(md)) {
    if (b.heading !== start && !b.heading.startsWith(`${start},`) && !b.heading.startsWith(`${start} (`)) continue;
    const m = new RegExp(`^${start}(?:, (Acts? [0-9][0-9 ,and to]*?))?(?: \\([^)]*\\))?(?:, (dry|raining))?\\s*$`).exec(b.heading);
    if (m === null) throw new Error(`the packet's heading "### ${b.heading}" is not "### ${start}[, <acts>][ (note)][, dry|raining]"`);
    if (b.text === null) throw new Error(`the packet has no block under "### ${b.heading}"`);
    out.push({ acts: actsIn(m[1]), weather: (m[2] as "dry" | "raining" | undefined) ?? null, text: b.text });
  }
  return out;
}

/** The first block under a heading that starts with `heading`, or null when the packet has none. */
function optionalFence(md: string, heading: string): string | null {
  return md.split("\n").some((l) => l.startsWith(`### ${heading}`)) ? fence(md, heading) : null;
}

/** Reads a packet in the one format. Exported for its tests; `readPacket` reads the file. */
export function parsePacket(md: string, id: string): Recipe {
  const cores = byAct(md, "Core block");
  if (cores.length === 0) throw new Error('the packet has no heading "### Core block"');
  const core = (act: number): string => {
    const c = cores.find((b) => b.acts?.includes(act) === true) ?? cores.find((b) => b.acts === null);
    if (c === undefined) throw new Error(`the packet has no core block for Act ${act}`);
    return c.text;
  };
  const stages = byAct(md, "Stage line");
  const stage = (act: number, raining: boolean): string => {
    if (stages.length === 0) throw new Error("the packet has no stage line: a place is painted only from a packet that gives one (### Stage line)");
    const forAct = stages.filter((b) => b.acts === null || b.acts.includes(act));
    const s = raining ? forAct.find((b) => b.weather === "raining") : (forAct.find((b) => b.weather === "dry") ?? forAct.find((b) => b.weather === null));
    if (s === undefined) throw new Error(raining ? `the packet has no raining stage line for Act ${act}: no place of that act rains` : `the packet has no stage line for Act ${act}`);
    return s.text;
  };
  const dryPicture = optionalFence(md, "Picture closing (backgrounds), dry");
  const rainingPicture = optionalFence(md, "Picture closing (backgrounds), raining");
  const closing: { readonly [L in Exclude<Layer, "scenery">]: string } = {
    figure: fence(md, "Figure closing"),
    card: fence(md, "Card closing"),
    icon: fence(md, "Object closing"),
  };
  const sceneryClosing = (raining: boolean): string => {
    const c = raining ? rainingPicture : dryPicture;
    if (c === null) throw new Error(`the packet has no "### Picture closing (backgrounds), ${raining ? "raining" : "dry"}": a place is painted only from a packet that gives one`);
    return c;
  };
  const colours = namedLines(md, "Character colours", true);
  const poses = namedLines(md, "Pose words", true);
  return {
    id,
    style: (layer, act, o) => [`${core(act)} ${layer === "scenery" ? sceneryClosing(o.raining === true) : closing[layer]}`],
    spriteBackground: fence(md, "Background line for sprites"),
    objectBackground: fence(md, "Background line for objects"),
    sheetBackground: fence(md, "Background line for model sheets"),
    framing: fence(md, "No-text line for pictures"),
    reference: referenceSentence,
    paint: (name) => colours.get(foldName(name)) ?? null,
    pose: (name) => poses.get(foldName(name)) ?? null,
    cleared: { stage, objectFrame: fence(md, "Frame line for relics"), core },
    notes: [],
  };
}

/** Reads the packet at `path`, in the one format, as style `id`. */
export function readPacket(path: string, id: string): Recipe {
  return parsePacket(readFileSync(path, "utf8"), id);
}
