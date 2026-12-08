// Four Dollars' four style packets (docs/yard/noir/style/packet-<X>.md). B, the kept style, is in the one format the
// art tools read (tools/art/packets.ts). A, C and D are the styles tried before it, each laid out its own way, so each
// keeps its own reader here, built from the tool's helpers; their catalogs still build, for the record of the pick.

import { readFileSync } from "node:fs";
import type { Layer, Recipe } from "../../../tools/art/packets.ts";
import { FRAMING, SHEET_BACKGROUND, fence, foldName, namedLines, none, objectLine, parsePacket, quoteAfter, referenceSentence } from "../../../tools/art/packets.ts";

export const STYLES = ["A", "B", "C", "D"] as const;
export type StyleId = (typeof STYLES)[number];

function packetA(md: string): Recipe {
  const inksDetective = quoteAfter(md, "INKS, the detective");
  const inksAct = quoteAfter(md, "INKS, any act asset");
  const style = quoteAfter(md, "STYLE:");
  const spotsLine = md.split("\n").find((l) => l.startsWith("INKS, any act asset")) ?? "";
  const spots = [...spotsLine.matchAll(/`([a-z ]+\(#[0-9A-Fa-f]{6}\))`/g)].map((m) => m[1]!);
  if (spots.length !== 3) throw new Error("packet A's INKS line no longer names three spots");
  const inks = (act: number, accent: string): string => inksAct.replace("<spot>", spots[(act - 1) % 3]!).replace("<where>", accent);
  return {
    id: "A",
    style: (_layer, act, o) => [o.hero ? inksDetective : inks(act, o.accent), style],
    spriteBackground: quoteAfter(md, "Sprite background line"),
    objectBackground: objectLine(quoteAfter(md, "Sprite background line")),
    sheetBackground: quoteAfter(md, "Model-sheet background line"),
    framing: quoteAfter(md, "Card and background framing line"),
    reference: referenceSentence,
    paint: none,
    pose: none,
    cleared: null,
    notes: [
      "packet A's detective INKS line makes his coat cream and gives him no colour; the story (§2) gives Augie a dusty tan overcoat and a tie in the act's spot. Augie's prompts carry both until one changes",
    ],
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
    id: "C",
    style: (layer, act) => [blocks[layer](act)],
    spriteBackground: fence(md, "Background line for sprites"),
    objectBackground: fence(md, "Background line for objects"),
    sheetBackground: fence(md, "Background line for model sheets"),
    framing: fence(md, "Framing line for pictures"),
    reference: referenceSentence,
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
    id: "D",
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

const OLDER: { readonly [S in Exclude<StyleId, "B">]: (md: string) => Recipe } = { A: packetA, C: packetC, D: packetD };

/** One of the first game's packets: B in the one format, the older three by their own readers. */
export function packet(style: string, path: string): Recipe {
  if (style === "B") return parsePacket(readFileSync(path, "utf8"), "B");
  const reader = OLDER[style as Exclude<StyleId, "B">];
  if (reader === undefined) throw new Error(`Four Dollars has no style ${style}; its styles are ${STYLES.join(", ")}`);
  return reader(readFileSync(path, "utf8"));
}
