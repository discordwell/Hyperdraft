// Reads a style packet (docs/yard/noir/style/packet-<X>.md) into a recipe: the
// blocks the packet says every request carries, word for word, picked by layer
// and act. Each packet lays its blocks out its own way, so each has its own
// reader; all of them read the file at run time, so an edit to a packet
// changes the prompts and a block the packet no longer has fails loudly.

import { readFileSync } from "node:fs";

export const SKINS = ["A", "B", "C", "D"] as const;
export type SkinId = (typeof SKINS)[number];

/** What the image is: a figure (sprite, sheet or bust), scenery (a plate), a card illustration (and a story panel drawn as one), or an icon (a relic: an object, never a figure). */
export type Layer = "figure" | "scenery" | "card" | "icon";

/**
 * What a packet that clears its pictures gives the catalog (packet B's cleared
 * layout, painted in pulp). It paints plates for the whole-picture stage (the
 * maintainer's ruling, 2026-12-03: a plate is shown whole behind the encounter,
 * heads at about 40% of its height, feet at about 82%), so the catalog writes
 * each plate a scene (scenes.ts) after the stage line, and draws each story
 * panel as one close subject.
 */
export type Cleared = {
  /** The stage line a plate opens with, by act and weather (the owner, 2026-12-03: rain "occasionally"). */
  stage(act: number, raining: boolean): string;
  /** A relic's frame line, which the catalog follows with "Object:" and the brief. */
  readonly objectFrame: string;
  /** The act's core block alone, which a hub picture (hub.ts) follows with its own closing, joined by one space. */
  core(act: number): string;
};

export type Recipe = {
  readonly skin: SkinId;
  /** The packet's style text for one image, block by block, in the order the packet gives them. */
  style(layer: Layer, act: number, o: { readonly detective: boolean; readonly accent: string; readonly raining?: boolean }): readonly string[];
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
  /**
   * How this style paints a character, by the story's name for them: colours
   * from the palette and the small details a sheet alone does not carry. It
   * follows the story's description in every prompt that draws them; null
   * when the packet gives the character no line.
   */
  paint(name: string): string | null;
  /** The packet's own words for a pose, by pose name ("hit", or "detective idle" for the detective's), in place of the catalog's; null keeps the catalog's. */
  pose(name: string): string | null;
  /** The cleared treatment's lines, or null for a packet that keeps the catalog's letterbox plates and frames. */
  readonly cleared: Cleared | null;
  /** What the recipe had to fill in that the packet does not give. */
  readonly notes: readonly string[];
};

/** PROBE.md recipe step 4's key line for a model sheet, used when a packet gives none. */
const SHEET_BACKGROUND =
  "Background: a perfectly flat solid light grey (#C4C4C4), one uniform colour edge to edge, with nothing else in frame: no floor, ground line, cast shadow, reflection, vignette, labels, text or letters.";
/** Packet A's framing line, used for pictures when a packet gives none. */
const FRAMING = "The picture fills the whole frame edge to edge: no border, no frame, no panel lines, no text, no letters, no signature.";
/** PROBE.md recipe step 5's reference sentence, for any character. */
const reference = (who: string): string =>
  `The reference image is a character model sheet showing one ${who} from the front, in three-quarter view and in profile. Draw that same character, matching the face, hair, hat, clothes, props, colours and proportions exactly. This is a new image, not an edit of the reference.`;

/** What a packet without per-character lines or pose words gives for them, and the object line made from its sprite line. */
const none = (): null => null;
const objectLine = (sprite: string): string => sprite.replace("Only the figure", "Only the object").replace("floor, ground line", "table, surface");

/** Folds a character's name for matching: lower case, no leading "the". */
const foldName = (s: string): string => s.toLowerCase().replace(/^the /, "").trim();

/** The `- **Name**: text` lines under a `##` heading, by folded name. */
function namedLines(md: string, heading: string): ReadonlyMap<string, string> {
  const start = md.search(new RegExp(`^## ${heading}\\s*$`, "m"));
  if (start < 0) throw new Error(`the packet has no heading "## ${heading}"`);
  const rest = md.slice(start + 1);
  const end = rest.search(/^## /m);
  const out = new Map<string, string>();
  for (const m of (end < 0 ? rest : rest.slice(0, end)).matchAll(/^- \*\*([^*]+)\*\*:\s*(.+)$/gm)) out.set(foldName(m[1]!), m[2]!.trim());
  if (out.size === 0) throw new Error(`the packet's "## ${heading}" has no "- **Name**: ..." lines`);
  return out;
}

/** The first ``` block under the `###` heading that starts with `heading`. */
function fence(md: string, heading: string): string {
  const lines = md.split("\n");
  const at = lines.findIndex((l) => l.startsWith(`### ${heading}`));
  if (at < 0) throw new Error(`the packet has no heading "### ${heading}"`);
  const open = lines.findIndex((l, i) => i > at && l.startsWith("```"));
  const close = lines.findIndex((l, i) => i > open && l.startsWith("```"));
  if (open < 0 || close < 0) throw new Error(`the packet has no block under "### ${heading}"`);
  return lines.slice(open + 1, close).join(" ").trim();
}

/** The `>` quote that follows the line starting with `label`. */
function quoteAfter(md: string, label: string): string {
  const lines = md.split("\n");
  const at = lines.findIndex((l) => l.startsWith(label));
  if (at < 0) throw new Error(`the packet has no line starting "${label}"`);
  const start = lines.findIndex((l, i) => i > at && l.startsWith("> "));
  if (start < 0) throw new Error(`the packet has no quote after "${label}"`);
  const out: string[] = [];
  for (let i = start; i < lines.length && lines[i]!.startsWith(">"); i++) out.push(lines[i]!.replace(/^>\s?/, ""));
  return out.join(" ").trim();
}

function packetA(md: string): Recipe {
  const inksDetective = quoteAfter(md, "INKS, the detective");
  const inksAct = quoteAfter(md, "INKS, any act asset");
  const style = quoteAfter(md, "STYLE:");
  const spotsLine = md.split("\n").find((l) => l.startsWith("INKS, any act asset")) ?? "";
  const spots = [...spotsLine.matchAll(/`([a-z ]+\(#[0-9A-Fa-f]{6}\))`/g)].map((m) => m[1]!);
  if (spots.length !== 3) throw new Error("packet A's INKS line no longer names three spots");
  const inks = (act: number, accent: string): string => inksAct.replace("<spot>", spots[(act - 1) % 3]!).replace("<where>", accent);
  return {
    skin: "A",
    style: (_layer, act, o) => [o.detective ? inksDetective : inks(act, o.accent), style],
    spriteBackground: quoteAfter(md, "Sprite background line"),
    objectBackground: objectLine(quoteAfter(md, "Sprite background line")),
    sheetBackground: quoteAfter(md, "Model-sheet background line"),
    framing: quoteAfter(md, "Card and background framing line"),
    reference,
    paint: none,
    pose: none,
    cleared: null,
    notes: [
      "packet A's detective INKS line makes his coat cream and gives him no colour; the story (§2) gives Augie a dusty tan overcoat and a tie in the act's spot. Augie's prompts carry both until one changes",
    ],
  };
}

/**
 * Packet B, pulp in the cleared layout: each layer's closing follows the act's
 * core block, joined by one space; a plate's stage line and picture closing
 * follow its weather. No Act 3 place rains, so the packet has no raining Act 3
 * stage line, and asking for one fails.
 */
function packetB(md: string): Recipe {
  const night = fence(md, "Core block, Acts 1 and 2");
  const weird = fence(md, "Core block, Act 3");
  const core = (act: number): string => (act === 3 ? weird : night);
  const stages = {
    dry: fence(md, "Stage line, Acts 1 and 2 (backgrounds), dry"),
    raining: fence(md, "Stage line, Acts 1 and 2 (backgrounds), raining"),
    act3: fence(md, "Stage line, Act 3 (backgrounds)"),
  };
  const stage = (act: number, raining: boolean): string => {
    if (act === 3 && raining) throw new Error("packet B has no raining stage line for Act 3: no Act 3 place rains");
    return act === 3 ? stages.act3 : raining ? stages.raining : stages.dry;
  };
  const closing: { readonly [L in Layer]: string } = {
    figure: fence(md, "Figure closing"),
    scenery: fence(md, "Picture closing (backgrounds), dry"),
    card: fence(md, "Card closing"),
    icon: fence(md, "Object closing"),
  };
  const rainingPicture = fence(md, "Picture closing (backgrounds), raining");
  const colours = namedLines(md, "Character colours");
  const poses = namedLines(md, "Pose words");
  return {
    skin: "B",
    style: (layer, act, o) => [`${core(act)} ${layer === "scenery" && o.raining === true ? rainingPicture : closing[layer]}`],
    spriteBackground: fence(md, "Background line for sprites"),
    objectBackground: fence(md, "Background line for objects"),
    sheetBackground: fence(md, "Background line for model sheets"),
    framing: fence(md, "No-text line for pictures"),
    reference,
    paint: (name) => colours.get(foldName(name)) ?? null,
    pose: (name) => poses.get(foldName(name)) ?? null,
    cleared: { stage, objectFrame: fence(md, "Frame line for relics"), core },
    notes: [],
  };
}

function packetC(md: string): Recipe {
  const figure = fence(md, "Figure style block");
  const object = fence(md, "Object style block");
  const card = fence(md, "Card illustration block");
  const bg = fence(md, "Background style block, Acts 1 and 2");
  const bg3 = fence(md, "Background style block, Act 3");
  const blocks: { readonly [L in Layer]: (act: number) => string } = { figure: () => figure, icon: () => object, card: () => card, scenery: (act) => (act === 3 ? bg3 : bg) };
  const colours = namedLines(md, "Character colours");
  return {
    skin: "C",
    style: (layer, act) => [blocks[layer](act)],
    spriteBackground: fence(md, "Background line for sprites"),
    objectBackground: fence(md, "Background line for objects"),
    sheetBackground: fence(md, "Background line for model sheets"),
    framing: fence(md, "Framing line for pictures"),
    reference,
    paint: (name) => colours.get(foldName(name)) ?? null,
    pose: none,
    cleared: null,
    notes: [],
  };
}

function packetD(md: string): Recipe {
  const core = fence(md, "Core block");
  const scenery = fence(md, "Scenery block");
  const ref = fence(md, "Reference sentence");
  const ramps = new Map<number, { readonly ramp: string; readonly spot: string }>();
  for (const m of md.matchAll(/^Act (\d) ramp: `([^`]+)`, spot ([a-z ]+) `(#[0-9A-Fa-f]{6})`/gm)) ramps.set(Number(m[1]), { ramp: m[2]!, spot: `${m[3]} (${m[4]})` });
  if (!ramps.has(1)) throw new Error("packet D no longer gives an Act 1 ramp");
  const notes: string[] = [];
  const sceneryFor = (act: number): string => {
    const r = ramps.get(act) ?? ramps.get(1)!;
    if (!ramps.has(act) && !notes.some((n) => n.includes(`Act ${act}`))) notes.push(`packet D gives no Act ${act} ramp; Act 1's is used`);
    return scenery.replace("<ramp, back to front>", r.ramp).replace("<spot>", r.spot);
  };
  return {
    skin: "D",
    style: (layer, act) => [core, ...(layer === "scenery" || layer === "card" ? [sceneryFor(act)] : [])],
    spriteBackground: fence(md, "Sprite background line"),
    objectBackground: objectLine(fence(md, "Sprite background line")),
    sheetBackground: SHEET_BACKGROUND,
    framing: FRAMING,
    reference: (who) => ref.replace("<character>", who),
    paint: none,
    pose: none,
    cleared: null,
    notes,
  };
}

const READERS: { readonly [S in SkinId]: (md: string) => Recipe } = { A: packetA, B: packetB, C: packetC, D: packetD };

export function readPacket(skin: SkinId, path: string): Recipe {
  return READERS[skin](readFileSync(path, "utf8"));
}
