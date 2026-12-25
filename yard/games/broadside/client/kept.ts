// A run as the shell's page of a kept run reads it (packages/shell/src/kept/tell.ts): the map of her act, her hull, her steel
// and her deck, and what lies there to be taken at a stop. The run is the rules' own (../play/run/road.mjs), and nothing of it
// is worked out here a second time.

import { fight, run } from "../content/run.ts";
import { ICONS, drawn } from "../play/grid/board/icons.js";
import { mark } from "../play/grid/board/marks.js";
import { WORDS } from "../play/grid/shadow/words.mjs";
import { on } from "../play/run/chart.mjs";
import type { Run, Stands, Stop } from "../play/run/road.mjs";
import { SIGNALS, STOPS } from "../play/run/table.mjs";
import type { GlyphSet, Rarity } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import type { SortCardView } from "../../../packages/shell/src/ui/sort.ts";

const END = "end", KINDS: Readonly<Record<string, string>> = { ...STOPS, [END]: "The way out" }, IDS = [...Object.keys(WORDS.cards), ...Object.keys(WORDS.parts)];
const RARITY: Readonly<Record<string, Rarity>> = { plain: "common", seldom: "uncommon", old: "rare" };

/** A card or a part of hers, the part as a card too, as our own pages show it. `n`: which one of several alike. */
function seen(id: string, n = 0): SortCardView {
  const part = WORDS.parts[id], card = WORDS.cards[id], [kind, how] = fight.ROAD.cards[run.plain(id)] ?? [];
  return { uid: IDS.indexOf(id) * 100 + n, card: id, name: (part ?? card)?.name ?? id, type: part !== undefined ? "Part" : (fight.ROAD.trades[kind ?? -1] ?? ""), rarity: RARITY[how ?? ""] ?? "common", cost: card?.cost ?? null, text: (part ?? card)?.text ?? "" };
}
const all = (ids: readonly string[]): readonly SortCardView[] => ids.map((id, i) => seen(id, ids.slice(0, i).filter((q) => q === id).length));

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

/** What lies there for her at a stop. A look into a wreck shows one thing more, and that is a page of its own. */
function open({ here }: Run): object {
  const { offer = [], one, finds = [], shown = 0, card, part, stock, goods = [] } = here ?? {};
  if (stock !== undefined) return { view: "fence", cards: all([...goods, ...stock].map((q) => q.id)).map((q) => ({ card: q })) };
  const find = finds[shown - 1], ids = [...offer, ...(one?.parts ?? []), find?.card, find?.part, card, part].filter((q) => typeof q === "string");
  return { view: "reward", choice: { choice: "take", options: all(ids) } };
}

/** The run in the shell's own shape. What a fight brought and took is told at the stop after it, with what she chose there. */
export function kept(s: Run): object {
  const { won } = s.here ?? {}, f = s.fight as Stands | null, jams = Array<string>(won?.jammed ?? 0).fill("jammed");
  const deck = [...jams.reduce((d: readonly string[], j) => d.toSpliced(d.lastIndexOf(j), 1), s.deck), ...(won?.lost ?? [])];
  return {
    run: { act: s.act + 1, day: s.at, hp: f?.lights ?? s.hull - (won?.mended ?? 0), maxHp: s.of, gold: s.steel - (won?.steel ?? 0), deck: all([...deck, ...s.parts]), relics: [], map: mapOf(s) },
    screen: f !== null ? { view: "match", turn: f.turn, enemies: (fight.FOES_OF[s.fighting ?? ""] ?? []).map(([, kind]) => ({ enemy: null, name: WORDS.foes[kind]?.name ?? kind })) } : s.place === "stop" ? open(s) : { view: "over" },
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
