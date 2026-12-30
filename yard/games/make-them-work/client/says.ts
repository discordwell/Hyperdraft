// What the pages between the fights say, with nothing that has to be drawn: the map, a sale and a bed, a random encounter, his list. Whoever plays by a command line reads the same
// (packages/players/src/work).

import type { MapFacts } from "../../../packages/shell/src/game.ts";
import type { CardInDeck, Use } from "../../../packages/run/src/index.ts";
import { DAYS, DEPTHS, NO_SHOP, hourOf, moreOf, noShopAfter } from "../content/cities.ts";
import { GEAR, type Slot, slotOf } from "../content/gear.ts";
import { STARTER } from "../content/index.ts";
import { COMES, GROUP_NAMES, LAST_NIGHT, RESTS, STOPS, words } from "../content/words.ts";
import { HERO as NAME, PARTNER } from "../content/who.ts";
import { CHAIRS } from "../fight/along.ts";
import { dayOff, whoOf } from "../fight/joins.ts";
import { BUILDINGS, GROUPS, PEOPLE, readWho } from "../fight/people.ts";
import type { Model } from "./engine.ts";
import { uidOf } from "./faces.ts";

type Obs = NonNullable<Model["obs"]>;
/** The act's map in words, as the shell draws it and as a harness reads it. */
export function mapIn(o: NonNullable<Model["obs"]>): MapFacts {
  const whoIn = (group: string): string => (GROUPS[group]?.foes ?? []).map((id) => PEOPLE[id]!.name).join(", ");
  const says = (s: (typeof o.chart.stops)[number]): string => `${s.kind === "boss" ? ((b) => `${PEOPLE[readWho(b.top[0])[0]]!.name} at the top, and ${b.who.flat().length} more on the way there.${o.act < DAYS.length ? " After that he sleeps on the night bus, and all his patience is back." : ""}`)(BUILDINGS[o.chart.boss]!) : s.group !== undefined ? `${whoIn(s.group)}.` : STOPS[s.kind as keyof typeof STOPS].says}${moreOf(s)?.bus === true ? ` ${PARTNER} from next door fights beside you.` : ""}${s.pays === null ? "" : ` Pays $${s.pays.gold.join(" to $")}${s.pays.cards > 0 ? " and a card" : ""}.`}${s.kind === "hard" && noShopAfter(o.chart.stops, s.id) ? ` No shop comes after it, so ${NO_SHOP} lines of your list get better too, drawn by lot.` : ""}`;
  return {
    at: o.chart.at,
    kinds: Object.fromEntries(Object.entries(STOPS).map(([k, s]) => [k, s.name])),
    paths: o.chart.stops.flatMap((s) => s.next.map((n) => [s.id, n] as const)),
    next: o.chart.stops.filter((s) => s.open).map((s) => s.id),
    stops: o.chart.stops.map((s) => ({ id: s.id, kind: s.kind, row: s.row, col: s.col, says: says(s),  ...(s.been === "ahead" ? {} : { been: s.been }), ...(s.pays === null ? {} : { pays: { gold: s.pays.gold[1], relic: s.pays.artifact, card: s.pays.cards > 0, takes: [] } }) })),
  };
}

/** What stands at each stop: its hour, and who or what it is. */
export const signsOf = (o: Obs): ((id: string) => { readonly hour: string; readonly what: string; readonly bus: boolean }) => (id) => {
  const s = o.chart.stops.find((x) => x.id === id)!, group = s.kind === "boss" ? o.chart.boss : s.group;
  return { hour: hourOf(o.act, s), what: group === undefined ? STOPS[s.kind as keyof typeof STOPS].name : (GROUP_NAMES[group] ?? ""), bus: moreOf(s)?.bus === true };
};

/** What a piece he wears does for a page, said where it does it: `n` for each piece that does it. */
type Does = { readonly v: string; readonly n?: number; readonly by?: number | string };
export const wearing = (on: readonly { readonly id: string }[], v: string): readonly { readonly id: string; readonly n: number }[] =>
  on.flatMap(({ id }) => ((g): readonly Does[] => [...(g?.always ?? []), ...(g?.when ?? []).flatMap((w) => (w.on === "fightWon" ? w.does : []))])(GEAR[id]).flatMap((u) => (u.v === v ? [{ id, n: u.n ?? Number(u.by ?? 0) }] : [])));
/** What becomes of what he wears in that place, if he takes this. */
export const putsOn = (worn: Readonly<Partial<Record<Slot, string>>>, id: string): string => ((has) => (has === undefined ? `${NAME} wears nothing there yet.` : `${NAME} puts it on, and what he wears there now goes into his bag: ${words.name(has)}.`))(worn[slotOf(id)]);
/** Whether he is in the bed before the last building of all. */
export const lastNight = ({ act, chart: { at, stops } }: Obs): boolean => act === DEPTHS.length && stops.some((s) => s.id === at && s.next.some((id) => stops.some((x) => x.id === id && x.kind === "boss")));
/** What can be done in a bed: with all his patience there is nothing to lie down for, and another thing stands in its place. */
export const restsShown = <T extends { readonly shut: string | null }>(offers: readonly T[]): readonly T[] => offers.filter((x) => x.shut !== "mend" || offers.length < 3);
/** What each of them is called; `last`: in the bed before the last building of all. */
export const restName = (id: string, last: boolean): string => (last ? LAST_NIGHT.rests[id] : undefined) ?? RESTS[id] ?? id;

/** What is counted, large over its words. */
export const SUMS: Readonly<Record<string, { readonly glyph: "gold" | "health"; readonly sign: "+" | "−" }>> = {
  pay: { glyph: "gold", sign: "−" }, gold: { glyph: "gold", sign: "+" }, purse: { glyph: "gold", sign: "+" }, owed: { glyph: "gold", sign: "+" }, fee: { glyph: "gold", sign: "−" }, paper: { glyph: "gold", sign: "+" }, hurt: { glyph: "health", sign: "−" }, heal: { glyph: "health", sign: "+" }, healthMax: { glyph: "health", sign: "+" },
};
/** Of a sum that is not now: when. */
export const WHEN: Readonly<Record<string, (u: Use, most: number) => string>> = { owed: () => "once the boss of this city has signed", paper: () => "if you get out then", /* "Patience or the maximum?" (two players by hand, 2026-12-30): both numbers say it. */ healthMax: (u, most) => `the most you can have: ${most} › ${most + Number(u["n"])}`, fee: (u) => `after each of your next ${String(u["fights"])} fights` };
export const amount = (u: Use): string => (u.v === "purse" ? `$${String(u["from"])} to $${String(u["to"])}` : `${SUMS[u.v]!.glyph === "gold" ? "$" : ""}${String(u["n"])}`);

/** What becomes of somebody an encounter has sign, or of one of his who goes. `quits`: one of his goes by the same choice. */
export const comesTo = (own: Obs["own"], gone: boolean, quits: boolean): string => (own.people === "cards" ? COMES[gone ? "gone" : "list"] : COMES[own.along.length - (quits ? 1 : 0) < CHAIRS ? "free" : "full"]);
/** Where a fight on the spot would be, and who sits at the top there. */
export const officeSays = (group: string): string => `${GROUP_NAMES[group]}, ${PEOPLE[readWho(BUILDINGS[group]!.top[0])[0]]!.name} at the top`;

/** A line of the list: equal cards that were written with the same pen stand on one, by the first of them. */
export type Line = CardInDeck & { readonly n: number; readonly pen: "first" | "later"; readonly crossed: boolean; readonly uids: readonly string[]; /** Somebody who started the last fight, and has the day off in the next. */ readonly rests?: true };
export function linesOf(deck: readonly CardInDeck[], crossed: readonly CardInDeck[] = [], started: readonly string[] = []): readonly Line[] {
  // Two of one name are two lines where one of them has the day off: he underlined "Thought Leader ×2", and the better one was not there for the last boss: "wasted, and I swore" (a player on Hard, 2026-12-30).
  const lines = new Map<string, Line>(), off = dayOff(deck.filter((c) => whoOf(c.id) !== null).map((c) => c.uid), started);
  const all = [...deck.map((c) => ({ ...c, crossed: false })), ...crossed.map((c) => ({ ...c, crossed: true }))].sort((a, b) => uidOf(a.uid) - uidOf(b.uid));
  for (const c of all) {
    const pen = uidOf(c.uid) <= STARTER.length ? "first" : "later", rests = !c.crossed && off.includes(c.uid), same = `${c.id} ${c.level} ${pen} ${c.crossed} ${rests}`, had = lines.get(same);
    lines.set(same, had === undefined ? { ...c, pen, n: 1, uids: [c.uid], ...(rests ? { rests: true as const } : {}) } : { ...had, n: had.n + 1, uids: [...had.uids, c.uid] });
  }
  return [...lines.values()];
}

