// Every picture of the wiki's site (packages/wiki/src/pictures.ts `Draw`): the painter's where he has painted it, laid in a
// drawing so that each stands as a file of its own; else what the game shows until then, a foe's outline, a card's glyph, a
// relic's tag.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadDrawingClient } from "../../../packages/shell/node/load.ts";
import type { Draw } from "../../../packages/wiki/src/pictures.ts";
import { MANNER } from "../client/book/manner.ts";
import { INK } from "../client/inks.ts";
import { AIM, AIMS } from "../client/pages/aims.ts";
import { emblemOf } from "../client/signs/things.ts";
import type { Piece } from "../client/stage/outlines/pen.ts";
import { PICTURES } from "../client/stage/pictures.ts";

const INKS = { attack: INK.hornDark, skill: INK.lobster, habit: INK.verdigris, junk: INK.umber } as const;

/** What is read here of the game's client (packages/shell/src/game.ts `GameClient`, whose types want a page's). */
type Client = {
  readonly art: { picture(key: string): string | null; standIn(key: string): (size: { readonly w: number; readonly h: number }) => string };
  readonly glyphs: Readonly<Record<string, { readonly svg: string; readonly title: string }>>;
  readonly wiki: { cardFace(id: string): { readonly glyph: string | null; readonly kind: keyof typeof INKS } | null };
};
export const manifest = readManifest("moult");
const client = (await loadDrawingClient(manifest)) as unknown as Client;
export const { glyphs } = client;

// Named by its address: the file draws on a canvas as well, which this side of the game has no types for.
const { INK: OUTLINED, OUTLINES, piecesOf } = (await import(new URL("../client/stage/outline.ts", import.meta.url).href)) as { readonly INK: string; readonly OUTLINES: readonly string[]; piecesOf(key: string): { readonly pieces: readonly Piece[]; readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number } };

const GROUNDS = ["hanger-wood", "hasp-street", "king-stairs"];

const framed = (w: number, h: number, body: string): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="0 0 ${Math.round(w)} ${Math.round(h)}">${body}</svg>`;

/** A painted picture's own size, out of the file's head (WebP: lossy, lossless or extended). */
function sizeOf(b: Buffer): readonly [number, number] {
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
/** `card`: cut to the shape a card's window has here, where the game cuts it (client/pages/aims.ts). */
function painted(url: string, card?: string): string {
  const file = readFileSync(fileURLToPath(url)), [w, h] = sizeOf(file);
  const tall = card === undefined ? h : Math.min(h, w * 0.585), aim = AIMS[card ?? ""] ?? AIM;
  const y = aim.endsWith("%") ? ((h - tall) * Number.parseFloat(aim)) / 100 : 0;
  return framed(w, tall, `<image y="${-Math.round(y)}" width="${w}" height="${h}" href="data:image/webp;base64,${file.toString("base64")}"/>`);
}

/** A foe's outline, each gap cut out of what is drawn before it. */
function outlined(key: string): string {
  const { pieces, x0, x1, y0, y1 } = piecesOf(key), at = (n: number): string => n.toFixed(1), w = x1 - x0, h = y1 - y0, k = 480 / Math.max(w, h);
  const cut = pieces.map(({ pts, ink, grow }) => {
    const on = ink ? "#fff" : "#000", d = Array.from({ length: pts.length / 2 }, (_, i) => `${at((pts[2 * i]! - x0) * k)} ${at((y1 - pts[2 * i + 1]!) * k)}`).join("L");
    return `<path d="M${d}Z" fill="${on}"${grow > 0 ? ` stroke="${on}" stroke-width="${at(2 * grow * k)}" stroke-linejoin="round"` : ""}/>`;
  });
  return framed(w * k, h * k, `<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${at(w * k)}" height="${at(h * k)}">${cut.join("")}</mask><rect width="100%" height="100%" fill="${OUTLINED}" mask="url(#m)"/>`);
}

/** A card's glyph on its white ground, over its one hard shadow; in the bestiary its painted sign alone. */
function glyph(id: string): string {
  const face = client.wiki.cardFace(id);
  if (MANNER.id === "book") return emblemOf(face?.glyph ?? "act")({ w: 500, h: 300 });
  const svg = glyphs[face?.glyph ?? "act"]?.svg ?? "";
  return framed(500, 300, `<g transform="translate(168 62) scale(7.6)" color="${INK.cast}">${svg}</g><g transform="translate(158 54) scale(7.6)" color="${INKS[face?.kind ?? "skill"]}">${svg}</g>`);
}

export const draw: Draw = (key, size) => {
  const [of = "", id = ""] = key.split("/");
  if (of === "char") {
    const foe = id.replaceAll("_", "-"), at = PICTURES[`foe/${foe}/rest`]?.url;
    return at !== undefined ? painted(at) : OUTLINES.includes(foe) ? outlined(foe) : client.art.standIn(`enemy/${id}`)(size);
  }
  if (of === "hero") return painted(PICTURES["hero/idle"]!.url);
  const at = of === "bg" ? PICTURES[`ground/${GROUNDS[Number(key.split("/")[2]) - 1] ?? ""}`]?.url : client.art.picture(key);
  if (at !== undefined && at !== null) return painted(at, of === "card" ? id : undefined);
  return of === "card" ? glyph(id) : client.art.standIn(key)(size);
};
