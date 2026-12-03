// A relic's emblem (SPEC §10): the motif rules applied to the relic's first
// trigger or static, in a cut-paper medallion, seeded by the relic id.

import type { RelicDef } from "@yard/core";
import { skin } from "../../theme/skin-a.ts";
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

export function emblemSvg(def: RelicDef, act: number): string {
  const h = hashId(def.id);
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  const spot = skin.color.acts[act === 2 ? 2 : act === 3 ? 3 : 1].spot;
  const op = def.passives.triggers[0]?.effect[0];
  const subject: Subject = op !== undefined ? subjectOfOp(op) : def.passives.statics.length > 0 ? "note" : "dossier";
  const teeth = Math.round(pick(h, 1, 10, 18));
  const r1 = 20;
  const r2 = 17;
  let edge = "";
  for (let i = 0; i < teeth * 2; i++) {
    const a = (Math.PI * i) / teeth;
    const r = i % 2 === 0 ? r1 : r2;
    edge += `${i === 0 ? "M" : "L"}${(24 + r * Math.cos(a)).toFixed(2)} ${(24 + r * Math.sin(a)).toFixed(2)} `;
  }
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">`,
    `<path d="${edge}Z" fill="${paper}" stroke="${ink}" stroke-width="1.5"/>`,
    `<circle cx="24" cy="24" r="13" fill="${ink}"/>`,
    `<g transform="translate(24 24) rotate(${pick(h, 2, -30, 30)})"><path d="${MARKS[subject]}" fill="none" stroke="${paper}" stroke-width="2"/></g>`,
    `<circle cx="${pick(h, 3, 14, 34)}" cy="${pick(h, 4, 36, 40)}" r="2" fill="${spot}"/>`,
    `</svg>`,
  ].join("");
}
