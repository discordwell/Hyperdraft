// Every picture of the wiki's site (packages/wiki/src/pictures.ts `Draw`): the painter's where he has painted it, laid in a
// drawing so that each stands as a file of its own; else what the game shows until then, a foe's outline, a card's glyph, a
// relic's tag.

import { readFileSync } from "node:fs";
import type { EncounterView } from "../../../packages/core/src/index.ts";
import { fileURLToPath } from "node:url";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadDrawingClient } from "../../../packages/shell/node/load.ts";
import type { Draw } from "../../../packages/wiki/src/pictures.ts";
import { emblemOf } from "../client/signs/things.ts";
import type { Piece } from "../client/stage/outlines/pen.ts";
// What the bestiary's painter has made takes the place of the older pictures there.
import "../client/stage/bestiary.ts";
import { PLATES } from "../client/pages/pictures.ts";
import { aloneOf } from "../client/stage/alone.ts";
import { PICTURES } from "../client/stage/pictures.ts";

export type Row = { readonly glyph: string; readonly name: string; readonly line: string };
/** The signs of the page and their words (client/signs/key.ts). */
type Signs = { deedGlyph(ev: string, by: string): string; paintOf(glyph: string): string; counters(): readonly Row[]; hers(): readonly Row[]; margin(): readonly Row[]; met(seen: readonly EncounterView[]): { readonly feet: readonly Row[]; readonly over: readonly Row[] } };
/** What is read here of the game's client (packages/shell/src/game.ts `GameClient`, whose types want a page's). */
type Client = {
  readonly art: { picture(key: string): string | null; standIn(key: string): (size: { readonly w: number; readonly h: number }) => string };
  readonly glyphs: Readonly<Record<string, { readonly svg: string; readonly title: string }>>;
  readonly wiki: { cardFace(id: string): { readonly glyph: string | null } | null; readonly signs: Signs };
};
export const manifest = readManifest("moult");
const client = (await loadDrawingClient(manifest)) as unknown as Client;
export const { glyphs, wiki: { signs } } = client;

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
/** `card`: cut to the shape a card's window has here, in the middle, as the game cuts it. `over`: what lies on it, each on a sheet of its size (a beast's limbs). `on`: only this much of the sheet, px (a lord of the suit). */
function painted(url: string, card = false, over: readonly string[] = [], on?: readonly [number, number, number, number]): string {
  const [file, ...limbs] = [url, ...over].map((at) => readFileSync(fileURLToPath(at))) as [Buffer, ...Buffer[]], [w, h] = sizeOf(file);
  const tall = card ? Math.min(h, w * 0.585) : h, [x0, y0, x1, y1] = on ?? [0, (h - tall) / 2, w, (h + tall) / 2];
  return framed(x1 - x0, y1 - y0, [file, ...limbs].map((b) => `<image x="${-Math.round(x0)}" y="${-Math.round(y0)}" width="${w}" height="${h}" href="data:image/webp;base64,${b.toString("base64")}"/>`).join(""));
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

/** What a card does, as its sign. */
const glyph = (id: string): string => emblemOf(client.wiki.cardFace(id)?.glyph ?? "act")({ w: 500, h: 300 });

export const draw: Draw = (key, size) => {
  const [of = "", id = ""] = key.split("/");
  if (of === "char") {
    const foe = id.replaceAll("_", "-"), at = aloneOf(id);
    return at !== null ? painted(at.pic.url, false, at.pic.arm?.map((a) => a.url), at.on) : OUTLINES.includes(foe) ? outlined(foe) : client.art.standIn(`enemy/${id}`)(size);
  }
  if (of === "hero") return painted(PLATES["page/her"] ?? PICTURES["hero/idle"]!.url);
  const at = of === "bg" ? PICTURES[`ground/${GROUNDS[Number(key.split("/")[2]) - 1] ?? ""}`]?.url : client.art.picture(key);
  if (at !== undefined && at !== null) return painted(at, of === "card");
  return of === "card" ? glyph(id) : client.art.standIn(key)(size);
};
