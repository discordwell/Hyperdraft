// Reads a style packet (docs/yard/noir/style/packet-<X>.md) into a recipe: the
// blocks the packet says every request carries, word for word, picked by layer
// and act. Each packet lays its blocks out its own way, so each has its own
// reader; all of them read the file at run time, so an edit to a packet
// changes the prompts and a block the packet no longer has fails loudly.

import { readFileSync } from "node:fs";

export const SKINS = ["A", "B", "C", "D"] as const;
export type SkinId = (typeof SKINS)[number];

/** What the image is: a figure (sprite or sheet), scenery (a plate), a card illustration, or an icon (a relic). */
export type Layer = "figure" | "scenery" | "card" | "icon";

export type Recipe = {
  readonly skin: SkinId;
  /** The packet's style text for one image, block by block, in the order the packet gives them. */
  style(layer: Layer, act: number, o: { readonly detective: boolean; readonly accent: string }): readonly string[];
  /** The last line of a sprite prompt (transparent background). */
  readonly spriteBackground: string;
  /** The last line of a model sheet prompt. */
  readonly sheetBackground: string;
  /** The last line of a picture that fills its frame (plates, cards, panels). */
  readonly framing: string;
  /** The opening sentence of a pose made with a model sheet passed by path. */
  reference(who: string): string;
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

/** The backticked text on the bullet line starting with `- <label>`. */
function bullet(md: string, label: string): string {
  const line = md.split("\n").find((l) => l.startsWith(`- ${label}`));
  const m = line === undefined ? null : /`([^`]+)`/.exec(line);
  if (m === null) throw new Error(`the packet has no bullet "- ${label}" with a quoted line`);
  return m[1]!;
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
    sheetBackground: quoteAfter(md, "Model-sheet background line"),
    framing: quoteAfter(md, "Card and background framing line"),
    reference,
    notes: [
      "packet A's detective INKS line makes his coat cream and gives him no colour; the story (§2) gives Augie a charcoal overcoat and a tie in the act's spot. Augie's prompts carry both until one changes",
    ],
  };
}

function packetB(md: string): Recipe {
  const night = fence(md, "Style block, Acts 1 and 2");
  const weird = fence(md, "Style block, Act 3");
  const extras = fence(md, "Sprite extras");
  return {
    skin: "B",
    style: (layer, act) => [act === 3 ? weird : night, ...(layer === "figure" || layer === "icon" ? [extras] : [])],
    spriteBackground: bullet(md, "Sprite"),
    sheetBackground: bullet(md, "Model sheet"),
    framing: FRAMING,
    reference,
    notes: ["packet B gives no framing line for pictures; packet A's is used"],
  };
}

function packetC(md: string): Recipe {
  const figure = fence(md, "Figure style block");
  const bg = fence(md, "Background style block, Acts 1 and 2");
  const bg3 = fence(md, "Background style block, Act 3");
  const card = fence(md, "Card illustration block");
  return {
    skin: "C",
    style: (layer, act) => [layer === "scenery" ? (act === 3 ? bg3 : bg) : layer === "card" ? card : figure],
    spriteBackground: fence(md, "Background line for sprites"),
    sheetBackground: SHEET_BACKGROUND,
    framing: FRAMING,
    reference,
    notes: ["packet C gives no model-sheet line or framing line; PROBE.md's grey key and packet A's framing are used"],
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
    sheetBackground: SHEET_BACKGROUND,
    framing: FRAMING,
    reference: (who) => ref.replace("<character>", who),
    notes,
  };
}

const READERS: { readonly [S in SkinId]: (md: string) => Recipe } = { A: packetA, B: packetB, C: packetC, D: packetD };

export function readPacket(skin: SkinId, path: string): Recipe {
  return READERS[skin](readFileSync(path, "utf8"));
}
