// A run as the shell's page of a kept run reads it (packages/shell/src/kept/look.ts): the map of her act, her hull, her steel
// and her deck, who is in a fight, and what lies there to be taken at a stop. The run is the rules' own
// (../play/run/road.mjs), and nothing of it is worked out here a second time.

import { fight, run } from "../content/run.ts";
import { ICONS, drawn } from "../play/grid/board/icons.js";
import { mark } from "../play/grid/board/marks.js";
import { WORDS } from "../play/grid/shadow/words.mjs";
import { on } from "../play/run/chart.mjs";
import type { Run, Stands, Stop } from "../play/run/road.mjs";
import { SIGNALS, STOPS } from "../play/run/table.mjs";
import type { ArtTable, GlyphSet, Rarity, SortParts } from "../../../packages/shell/src/game.ts";
import type { CardLook, RunLook } from "../../../packages/shell/src/kept/look.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { plainFace } from "../../../packages/shell/src/ui/sort.ts";
import type { Shape } from "./engine.ts";
import { pageNow } from "./window.ts";

const END = "end", KINDS: Readonly<Record<string, string>> = { ...STOPS, [END]: "The way out" };
const RARITY: Readonly<Record<string, Rarity>> = { plain: "common", seldom: "uncommon", old: "rare" };

/** A card or a part of hers: the part as a card too, as our own pages show it. */
function look(id: string): CardLook {
  const part = WORDS.parts[id], card = WORDS.cards[id], plain = run.plain(id), [kind, how] = fight.ROAD.cards[plain] ?? [];
  if (part !== undefined) return { card: id, name: part.name, text: part.text, type: "Part", rarity: "common", cost: null };
  return { card: plain, tier: plain === id ? 0 : 1, name: card?.name ?? id, text: card?.text ?? "", type: fight.ROAD.trades[kind ?? -1] ?? "", rarity: RARITY[how ?? ""] ?? "common", cost: card?.cost ?? null };
}

const nameOf = ({ kind, id, signal }: Stop): string => (id === undefined ? undefined : run.lineup(id)?.name) ?? (signal === undefined ? undefined : SIGNALS[signal]?.name) ?? KINDS[kind] ?? kind;

/** Her act's map as she stands on it: a stop by its row and its lane. */
function mapOf({ chart: { rows, cross, end }, at, way }: Run): MapFacts {
  const id = (row: number, lane: number | null | undefined): string => (row >= rows.length ? END : `${row}.${lane}`);
  const been = (row: number, lane: number): Pick<MapStopFacts, "been"> => (row >= at ? {} : { been: way[row] === lane ? "taken" : "passed" });
  return {
    stops: [...rows.flatMap((row, r) => row.map((q, l): MapStopFacts => ({ id: id(r, l), kind: q.kind, row: r, col: l, name: nameOf(q), ...been(r, l) }))), { id: END, kind: END, row: rows.length, col: 1, name: nameOf({ kind: END, id: end }), ...(at > rows.length ? { been: "taken" } : {}) }],
    paths: rows.flatMap((row, r) => row.flatMap((_, l) => (r + 1 === rows.length ? [[id(r, l), END] as const] : on({ cross }, r, l).map((to) => [id(r, l), id(r + 1, to)] as const)))),
    kinds: KINDS,
    at: at < 1 ? null : id(at - 1, way[at - 1]),
  };
}

/** What lies there for her at a stop. A look into a wreck shows one thing more, and is told as an offer of its own. */
function offers({ here }: Run): NonNullable<RunLook["offers"]> {
  const { offer = [], one, finds = [], shown = 0, card, part, stock = [], goods = [] } = here ?? {}, find = finds[shown - 1];
  const ids = [...offer, ...(one?.parts ?? []), find?.card, find?.part, card, part, ...goods.map((q) => q.id), ...stock.map((q) => q.id)];
  return { shop: here?.stock !== undefined, cards: ids.flatMap((id) => (typeof id === "string" ? [look(id)] : [])), relics: [] };
}

/** What a state of the run shows. What a fight brought and took is told at the stop after it, with what she chose there. */
export function kept(s: Run): RunLook {
  const won = s.here?.won, f = s.fight as Stands | null, deck = [...s.deck];
  for (let n = won?.jammed ?? 0; n > 0; n--) deck.splice(deck.lastIndexOf("jammed"), 1);
  return {
    act: s.act + 1, map: mapOf(s), hp: f?.lights ?? s.hull - (won?.mended ?? 0), most: s.of, gold: s.steel - (won?.steel ?? 0),
    deck: [...deck, ...(won?.lost ?? []), ...s.parts].map(look), relics: [],
    ...(f === null ? {} : { fight: { turn: f.turn, foes: (fight.FOES_OF[s.fighting ?? ""] ?? []).map(([, kind]) => ({ foe: kind, name: WORDS.kinds[kind]?.name ?? kind })) } }),
    ...(s.place === "stop" ? { offers: offers(s) } : {}),
  };
}

/** The signs of that page, in the shell's box of 24 and in one color: what of a drawing lies in shadow is half as strong. */
const DIM = /class="(?:b|dim|shade|haul)"/g, LIT = /class="(?:a|lit|stone|foe)"/g;
const sign = (html: string, wide: number): string => `<g transform="scale(${24 / wide})" fill="currentColor">${html.replace(/^<svg[^>]*>|<\/svg>.*$/gs, "").replace(DIM, 'opacity=".5"').replace(LIT, "").replace('class="call"', 'fill="none" stroke="currentColor" stroke-width="5"').replace(/class="(?:c|open)"/g, 'fill="var(--panel, #0d1420)"')}</g>`;
export const glyphs: GlyphSet = {
  health: { svg: sign(drawn("hull"), 32), title: ICONS["hull"]!.name },
  gold: { svg: sign(drawn("steel"), 32), title: ICONS["steel"]!.name },
  ...Object.fromEntries(Object.entries(KINDS).map(([kind, title]) => [kind, { svg: kind === "captain" || kind === END ? sign(drawn("captain"), 32) : sign(mark({ kind }), 64), title }])),
};

/** A card there has the picture it has in our own page, which lies under that one and draws it, and the one sentence it has there, with the whole of it for whoever points; a small foe has its picture too. Where the page has none, its sign. */
export const face: NonNullable<SortParts<Shape>["face"]> = (c) => {
  const id = `${c.card}${(c as CardLook).tier === 1 ? "2" : ""}`;
  return { ...plainFace(c), art: `card/${id}`, text: (WORDS.parts[id] ?? WORDS.cards[id])?.brief ?? c.text, said: c.text };
};
export const art: ArtTable = {
  picture: (key) => pageNow()?.pic?.(key) ?? null,
  figure: () => null,
  standIn: (key) => () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -4 48 32" color="#b9c6dc">${key.startsWith("card/") ? sign(drawn("card"), 32) : key.startsWith("enemy/") ? sign(drawn("escort"), 32) : ""}</svg>`,
};
