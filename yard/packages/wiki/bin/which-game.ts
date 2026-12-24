// The game a wiki command builds for: `--game <id>` (default four-dollars), read from the game's manifest, and its wiki
// as the builder takes it (build.ts `WikiGame`). The module the manifest's `wiki` names exports either the whole wiki as
// `wikiGame` (the first game's, src/game.ts) or its data as `wikiData` (pack.ts `PackWikiData`: the front page, its
// keywords, its people, its glyphs), which is built on what its pack declares (pack.ts `packWiki`: its cards, enemies,
// fights, its modules' rules, its statuses and its words). A game whose manifest names no wiki is built from its pack
// alone, never as another game's; a wiki module that exports neither is refused by name.

import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Game, Manifest } from "@yard/core";
import { ManifestError, gameArg, onCore, packUrl, pathIn, readManifest } from "../../core/node/manifest.ts";
import type { WikiGame } from "../src/build.ts";
import type { PackWikiData } from "../src/pack.ts";
import { loadTerms } from "../src/load-terms.ts";
import { packWiki } from "../src/pack.ts";
import type { Cells, Draw, DrawSmall, FaceArt, Imaged } from "../src/pictures.ts";
import { CARD_CELLS, cardIn, cellsImage, cellsPicture, faceGlyph, finalName, finalsIn, framed, glyphPicture, pointersIn, svgOf } from "../src/pictures.ts";
import { keptBy } from "./kept.ts";

/** Where a game's wiki came from: the module its manifest names (its whole wiki, or its data on its pack), or its pack alone. */
export type WikiFrom = { readonly manifest: Manifest; readonly game: WikiGame; readonly from: "module" | "pack" };

export const wikiOf = (argv: readonly string[], what: string): Promise<WikiFrom> => wikiFrom(readManifest(gameArg(argv)), what);

/** The game's wiki as its manifest names it, else its pack's; a ManifestError when the named module exports neither. */
export async function wikiFrom(manifest: Manifest, what: string): Promise<WikiFrom> {
  const wiki = manifest.wiki;
  if (wiki === undefined || wiki === null) return { manifest, game: await onPack(manifest, what, {}), from: "pack" };
  const mod = (await import(pathToFileURL(pathIn(manifest, wiki)).href)) as { readonly wikiGame?: WikiGame; readonly wikiData?: PackWikiData };
  if (mod.wikiGame !== undefined) return { manifest, game: mod.wikiGame, from: "module" };
  if (mod.wikiData !== undefined) return { manifest, game: await onPack(manifest, what, mod.wikiData), from: "module" };
  throw new ManifestError(`${manifest.id}'s wiki module ${wiki} exports no \`wikiGame\` (packages/wiki/src/build.ts WikiGame) and no \`wikiData\` (packages/wiki/src/pack.ts PackWikiData), so ${what} has nothing to build`);
}

/** The game's wiki on what its pack declares, under its manifest's title and hook, with its wiki module's data. */
async function onPack(manifest: Manifest, what: string, data: PackWikiData): Promise<WikiGame> {
  const pack = (await import(packUrl(onCore(manifest, what)))) as Readonly<Record<string, Game | undefined>>;
  const game = pack[manifest.pack.export];
  if (game === undefined) throw new ManifestError(`${manifest.id}'s pack ${manifest.pack.module} exports no \`${manifest.pack.export}\`, so ${what} has no game to build`);
  // The game's registry (its wiki/terms.ts), where it has one, feeds the glossary (load-terms.ts).
  const terms = (await loadTerms(manifest)) ?? undefined;
  // A game whose client draws every picture in code shows its client's drawings and glyphs, as its screens do, and no
  // art run's final; one whose client draws its glyphs alone (`glyphs`) shows those, beside the finals.
  const client = data.drawn === undefined ? null : await drawingClient(manifest, what);
  const drawnData = client === null ? data : { ...data, glyphs: withClientGlyphs(data.glyphs ?? {}, client.glyphs ?? {}) };
  const wiki = packWiki({ title: manifest.title, ...(manifest.hook === undefined ? {} : { hook: manifest.hook }), game }, drawnData, terms);
  const files = new Map(Object.entries(data.files ?? {}).map(([key, path]) => [finalName(key), pathIn(manifest, path)]));
  if (client !== null && data.drawn === "client") return { ...wiki, finals: files, draw: drawOf(manifest, what, client, drawnData.glyphs ?? {}), drawSmall: smallOf(client) };
  // The art run's finals of its kept style fill the pages' pictures (src/pictures.ts); a game with none leaves them. A
  // final that is a Git LFS pointer fills nothing, and the report says how many there are.
  const art = manifest.art;
  if (art === undefined) return { ...wiki, finals: files };
  const dir = pathIn(manifest, `${art.run}/final/${art.style}`);
  const cards = data.cardPictures === undefined ? null : await cardDrawer(manifest, pathIn(manifest, data.cardPictures));
  return { ...wiki, finals: new Map([...finalsIn(dir), ...files]), pointers: pointersIn(dir), ...(data.drawings === undefined ? {} : { drawings: data.drawings }), ...cards };
}

/** A glyph as a client's glyph set gives it (shell game.ts `GameClient.glyphs`): an SVG body on a 24 by 24 grid, and its name. */
type ClientGlyph = { readonly svg: string; readonly title: string };

/**
 * What the wiki reads of a shell client's module: its art table (shell game.ts `ArtTable`), its glyph set, its cards'
 * pictures where it draws them in cells (`GameClient.wiki.cardPicture`), and its cards' faces where it gives them
 * (`cardFace`), for the cards it draws as a glyph.
 */
export type DrawingClient = {
  readonly art: { picture(key: string): string | null; standIn(key: string): (size: { readonly w: number; readonly h: number }) => string };
  readonly glyphs?: Readonly<Record<string, ClientGlyph>>;
  readonly wiki?: { readonly cardFace?: (id: string) => FaceArt | null; readonly cardPicture?: (id: string, w: number, h: number) => Cells | null };
};

/** The game's client module, loaded as its build loads it (packages/shell/node/load.ts), with the art table it draws by and all that table draws with. */
async function drawingClient(manifest: Manifest, what: string): Promise<DrawingClient> {
  const { loadDrawingClient } = await import("../../shell/node/load.ts");
  const client = (await loadDrawingClient(manifest)) as Partial<DrawingClient>;
  if (client.art === undefined) throw new ManifestError(`${manifest.id}'s wiki draws its pictures with its client, whose module has no art table, so ${what} has none to draw`);
  return { art: client.art, ...(client.glyphs === undefined ? {} : { glyphs: client.glyphs }), ...(client.wiki === undefined ? {} : { wiki: client.wiki }) };
}

/**
 * The client's drawings made in code, by art key. A card it draws in cells (`cardPicture`) is that picture, one its faces
 * draw as a glyph (pictures.ts `faceGlyph`) is that glyph, and one its table hands the page as an SVG address is that SVG.
 * A key the client shows a picture file for is refused: the wiki would show what the game does not.
 */
export function drawOf(manifest: Pick<Manifest, "id">, what: string, client: DrawingClient, glyphs: NonNullable<PackWikiData["glyphs"]>): Draw {
  const { art } = client;
  return (key, size) => {
    const cells = cellsOf(client, key, CARD_CELLS.face);
    if (cells !== null) return cellsPicture(cells, size);
    const g = faceGlyph(key, client.wiki?.cardFace);
    const body = g === null ? undefined : glyphs[g]?.svg;
    if (body !== undefined) return glyphPicture(body, size);
    const shown = art.picture(key), svg = shown === null ? null : svgOf(shown);
    if (svg !== null) return svg;
    if (shown !== null) throw new ManifestError(`${manifest.id}'s client shows a picture for ${key}, not a drawing, so ${what} cannot draw it: its wiki data's \`drawn\` says the client draws every picture`);
    return art.standIn(key)(size);
  };
}

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
/** What a card's picture is made with beside the files its drawing is loaded from: how it is written, and the packages' versions. */
const WRITTEN_WITH = ["packages/wiki/src/pictures.ts", "packages/shell/node/icons.ts", "pnpm-lock.yaml"].map((f) => join(YARD, f));

/**
 * The pictures of the cards alone, drawn by a module of the game's own (pack.ts `PackWikiData.cardPictures`) loaded as its
 * client is, and kept from one build to the next (kept.ts).
 */
async function cardDrawer(manifest: Manifest, module: string): Promise<{ readonly draw: Draw; readonly drawSmall: DrawSmall }> {
  const { loadClientPart } = await import("../../shell/node/load.ts");
  const { picturesCache } = await import("../../shell/node/pictures.ts");
  const { part: wiki, files } = await loadClientPart<NonNullable<DrawingClient["wiki"]>>(manifest, module);
  if (wiki.cardPicture === undefined) throw new ManifestError(`${manifest.id}'s wiki draws its cards with ${module}, which exports no \`cardPicture\` (packages/shell/src/game.ts WikiParts)`);
  const keep = keptBy<Imaged>([...files, ...WRITTEN_WITH], join(picturesCache(join(YARD, "packages/shell")), `wiki-${manifest.id}`));
  const drawn = (key: string, of: { readonly w: number; readonly h: number }, size: { readonly w: number; readonly h: number }): string | null => {
    const picture = keep(`${finalName(key)}.${of.w}x${of.h}`, () => {
      const cells = cellsOf({ wiki }, key, of);
      return cells === null ? null : { w: cells.w, h: cells.h, image: cellsImage(cells) };
    });
    return picture === null ? null : framed(picture, size);
  };
  return { draw: (key, size) => drawn(key, CARD_CELLS.face, size), drawSmall: (key) => drawn(key, CARD_CELLS.small, CARD_CELLS.small) };
}

/** The small pictures of the cards a client draws in cells: the page a run is planned from has all of them (2026-12-23). */
export const smallOf = (client: Pick<DrawingClient, "wiki">): DrawSmall => (key) => {
  const cells = cellsOf(client, key, CARD_CELLS.small);
  return cells === null ? null : cellsPicture(cells, CARD_CELLS.small);
};

const cellsOf = (client: Pick<DrawingClient, "wiki">, key: string, { w, h }: { readonly w: number; readonly h: number }): Cells | null => {
  const card = cardIn(key);
  return card === null ? null : (client.wiki?.cardPicture?.(card, w, h) ?? null);
};

/** The client's glyph set under the wiki data's glyphs: each glyph the client draws, with the data's title and line where it gives them. */
function withClientGlyphs(own: NonNullable<PackWikiData["glyphs"]>, drawn: Readonly<Record<string, ClientGlyph>>): NonNullable<PackWikiData["glyphs"]> {
  const out: Record<string, NonNullable<PackWikiData["glyphs"]>[string]> = {};
  for (const [name, g] of Object.entries(drawn)) out[name] = { svg: g.svg, title: g.title };
  for (const [name, g] of Object.entries(own)) out[name] = { ...out[name], ...g };
  return out;
}
