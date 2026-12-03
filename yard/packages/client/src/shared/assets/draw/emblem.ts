// A relic's emblem (SPEC §10): the object the relic is named for (objects.ts),
// large on an ink disc, in a frame whose shape says where it comes from (a
// round medallion for a common, a shield for an uncommon, a diamond for a
// rare, a tag for the Fence, a star badge for a boss), with a small mark of
// what it does in the corner. Seeded by the relic id for the rest.
// Regression (2026-12-03, VERIFY-client defect 11): every relic was the same
// notched medallion with a tiny inner mark; three boss relics looked alike.

import type { RelicDef } from "@yard/core";
import { skin } from "../../theme/skin-a.ts";
import { OBJECTS, objectOf } from "./objects.ts";
import { hashId, pick } from "./seed.ts";
import type { Subject } from "./motif.ts";
import { subjectOfOp } from "./motif.ts";

const MARKS: { readonly [S in Subject]: string } = {
  fist: "M-8 -4h14v8a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z M-8 -4v-4h4v4 M-4 -8h4v4 M0 -8h4v4",
  brim: "M-14 4c6-4 22-4 28 0 M-6 3v-7c0-4 12-4 12 0v7",
  folder: "M-10 -6h7l2 2h11v12h-20z",
  matchLens: "M-10 6l7-9 M4 -1a5 5 0 1 0 0.01 0z M8 3l4 4",
  glass: "M-6 -8h12l-2 16h-8z",
  profiles: "M-9 -6c4 0 5 3 4 6c-1 2-4 3-4 6 M9 -6c-4 0-5 3-4 6c1 2 4 3 4 6",
  note: "M-8 -8h16v16h-16z M-4 -2h8 M-4 2h6",
  match: "M-9 8l14-14 M5 -6c2-3 5-3 4 0c0 3-3 3-4 0z",
  coin: "M0 -8a8 8 0 1 0 0.01 0z M0 -4v8",
  dossier: "M-8 -8h12l4 4v12h-16z",
  junk: "M-8 -8l16 16 M8 -8l-16 16",
};

export type Frame = "medallion" | "shield" | "diamond" | "tag" | "star";

export function frameOf(def: RelicDef): Frame {
  switch (def.rarity) {
    case "common":
      return "medallion";
    case "uncommon":
      return "shield";
    case "rare":
      return "diamond";
    case "fence":
      return "tag";
    default:
      return "star";
  }
}

function framePath(frame: Frame, h: number): string {
  const ring = (n: number, r1: number, r2: number, turn = 0): string => {
    let d = "";
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI * i) / n + turn;
      const r = i % 2 === 0 ? r1 : r2;
      d += `${i === 0 ? "M" : "L"}${(24 + r * Math.cos(a)).toFixed(2)} ${(24 + r * Math.sin(a)).toFixed(2)} `;
    }
    return `${d}Z`;
  };
  switch (frame) {
    case "medallion":
      return ring(Math.round(pick(h, 1, 12, 18)), 22, 20);
    case "shield":
      return "M24 2L44 8V24C44 36 34 43 24 46C14 43 4 36 4 24V8Z";
    case "diamond":
      return "M24 1L47 24L24 47L1 24Z";
    case "tag":
      return "M10 4H46V44H10L2 24Z";
    case "star":
      return ring(6, 23, 15, -Math.PI / 2);
  }
}

/** The object an emblem draws: the relic's name, else its first trigger's subject. */
export function emblemObject(def: RelicDef): string {
  const obj = objectOf(def.name);
  if (obj !== null) return OBJECTS[obj];
  const op = def.passives.triggers[0]?.effect[0];
  return MARKS[op !== undefined ? subjectOfOp(op) : def.passives.statics.length > 0 ? "note" : "dossier"];
}

export function emblemSvg(def: RelicDef, act: number): string {
  const h = hashId(def.id);
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  const spot = skin.color.acts[act === 2 ? 2 : act === 3 ? 3 : 1].spot;
  const frame = frameOf(def);
  const op = def.passives.triggers[0]?.effect[0];
  const does: Subject = op !== undefined ? subjectOfOp(op) : def.passives.statics.length > 0 ? "note" : "dossier";
  const named = objectOf(def.name) !== null;
  const disc = frame === "star" ? 12 : frame === "diamond" ? 13 : 15;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">`,
    `<path d="${framePath(frame, h)}" fill="${paper}" stroke="${ink}" stroke-width="1.5" stroke-linejoin="round"/>`,
    frame === "tag" ? `<circle cx="9" cy="24" r="2" fill="${ink}"/>` : "",
    `<circle cx="${frame === "tag" ? 27 : 24}" cy="24" r="${disc}" fill="${ink}"/>`,
    `<g transform="translate(${frame === "tag" ? 27 : 24} 24) rotate(${pick(h, 2, -14, 14)}) scale(${(disc / 20).toFixed(2)})"><path d="${emblemObject(def)}" fill="none" stroke="${paper}" stroke-width="${(2.6 * 20) / disc}" stroke-linejoin="round" stroke-linecap="round"/></g>`,
    // What it does, small, where the frame leaves room; a relic drawn by its subject already shows that.
    named ? `<g transform="translate(39 39) scale(0.38)"><circle r="11" fill="${spot}" stroke="${ink}" stroke-width="3"/><path d="${MARKS[does]}" fill="none" stroke="${ink}" stroke-width="3"/></g>` : `<circle cx="${pick(h, 3, 14, 34)}" cy="${pick(h, 4, 38, 41)}" r="2" fill="${spot}"/>`,
    `</svg>`,
  ].join("");
}
