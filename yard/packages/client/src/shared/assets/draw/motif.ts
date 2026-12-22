// A card's own motif (SPEC §10, §1 #12): its subject from the card's type and
// first operation, its first symbol as a small second mark, and its crop,
// angle and offset seeded from the card id, so no two cards share an image
// and the faces never look samey. A test renders every card and compares.

import type { CardDef, CardSymbol, Op } from "@yard/core";
import { skin } from "../../theme/skin.ts";
import { symbolGlyphs } from "../../theme/glyphs.ts";
import { OBJECTS, objectOf } from "./objects.ts";
import { hashId, pick } from "./seed.ts";

export type Subject = "fist" | "brim" | "folder" | "matchLens" | "glass" | "profiles" | "note" | "match" | "coin" | "dossier" | "junk";

/** The subject of a card's motif. */
export function subjectOf(def: CardDef): Subject {
  if (def.type === "junk") return "junk";
  if (def.type === "attack") return "fist";
  if (def.type === "habit") return "note";
  return subjectOfOp(def.base.effect[0]);
}

export function subjectOfOp(op: Op | undefined): Subject {
  switch (op?.op) {
    case "block":
    case "gainBlock":
      return "brim";
    case "draw":
    case "topdeck":
      return "folder";
    case "scry":
      return "matchLens";
    case "drink":
    case "addDrunk":
    case "setDrunk":
      return "glass";
    case "applyStatus":
    case "changeIntent":
      return "profiles";
    case "gainEnergy":
      return "match";
    case "reward":
    case "heal":
      return "coin";
    case "damage":
    case "attack":
    case "finish":
      return "fist";
    default:
      return "dossier";
  }
}

const SUBJECTS: { readonly [S in Subject]: string } = {
  fist: "M-14 -6h24v14a6 6 0 0 1-6 6h-12a6 6 0 0 1-6-6z M-14 -6v-6h6v6 M-8 -12h6v6 M-2 -12h6v6 M4 -12h6v6",
  brim: "M-26 6c10-6 42-6 52 0 M-12 5v-12c0-8 24-8 24 0v12",
  folder: "M-20 -12h14l4 4h22v22h-40z M-20 -4h40",
  matchLens: "M-22 12l14-18 M-8 -6c2-4 6-4 5 0 M8 -2a8 8 0 1 0 0.01 0z M14 4l8 8",
  glass: "M-10 -14h20l-4 28h-12z M-8 -4h16",
  profiles: "M-18 -10c8 0 10 6 8 12c-2 4-8 6-8 12 M18 -10c-8 0-10 6-8 12c2 4 8 6 8 12",
  note: "M-14 -14h28v28h-28z M0 -14v-4 M-8 -4h16 M-8 2h16 M-8 8h10",
  match: "M-18 14l26-26 M8 -12c3-6 9-6 8 0c-1 5-6 5-8 0z",
  coin: "M0 -14a14 14 0 1 0 0.01 0z M0 -8v16",
  dossier: "M-16 -14h24l8 8v22h-32z M8 -14v8h8 M-10 0h18 M-10 6h12",
  junk: "M-16 -16l32 32 M16 -16l-32 32",
};

/** What a card's motif draws: the object its name is for, else its first operation's subject. */
export function motifPath(def: CardDef): string {
  const obj = def.type === "junk" ? null : objectOf(def.name);
  return obj !== null ? OBJECTS[obj] : SUBJECTS[subjectOf(def)];
}

/** The motif as an SVG string on a 3 : 1 art strip (120 by 40). */
export function motifSvg(def: CardDef, symbols: readonly CardSymbol[], act: number): string {
  const h = hashId(def.id);
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  const spot = skin.color.acts[act === 2 ? 2 : act === 3 ? 3 : 1].spot;
  const angle = pick(h, 1, -24, 24);
  const scale = pick(h, 2, 0.9, 1.5);
  const x = pick(h, 3, 36, 84);
  const y = pick(h, 4, 16, 24);
  const stripe = pick(h, 5, 0, 120);
  const first = symbols[0];
  const mark = first === undefined ? "" : `<g transform="translate(${pick(h, 6, 88, 104)} ${pick(h, 7, 4, 16)}) scale(0.6)"><path d="${symbolGlyphs[first].d}" fill="none" stroke="${spot}" stroke-width="2.5"/></g>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40" preserveAspectRatio="xMidYMid slice">`,
    `<rect width="120" height="40" fill="${ink}"/>`,
    `<path d="M${stripe} 0 l 18 0 l -24 40 l -18 0 z" fill="${paper}" opacity="1"/>`,
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path d="${motifPath(def)}" fill="none" stroke="${paper}" stroke-width="3" stroke-linejoin="round"/></g>`,
    mark,
    `</svg>`,
  ].join("");
}
