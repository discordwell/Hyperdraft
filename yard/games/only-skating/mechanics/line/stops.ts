// What a stop of the act's map says of who waits there and what the place does, for whoever points at it and for a reader
// of text: a fight's party and its spot, the spot's own trick, what is left there from earlier places, and at the act's
// boss how he fights and what comes after him. All of it is read off the stop as the map shows it (core `MapStopView`), so
// one that hides who waits there says nothing here.

import type { CaseDef, CaseId, Difficulty, Game, MapStopView, MapView, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, andList, capitalize } from "../../../../packages/core/src/index.ts";
import type { PartyId, SpotShape } from "../../bible/story.ts";
import { parties } from "../../bible/story.ts";
import { BESIDE2 } from "../../content/act2.ts";
import { FIGHTS, FIGHT_KEYS, FOES, fight, wayOf } from "../../content/keys.ts";
import { PARTS } from "../../content/parts.ts";
import { DAEMON } from "../debt/manner.ts";
import type { ActMarks, CaseLine, Kind, LineRun } from "../types.ts";
import { LINE } from "../types.ts";
import { shareOf } from "./effects.ts";
import { partKey, partWords } from "./parts.ts";
import { numberWord } from "./say.ts";
import type { LeftAt } from "./spots.ts";
import { leftAt, readsKinds, rowOf, spotSays } from "./spots.ts";
import { lineTuning } from "./tuning.ts";

/** What says whose fight a stop is. */
type Named = { readonly name?: string; readonly case?: string };
type Marked = Named & { readonly marks?: readonly string[] };

/** The case a stop names, or none where it is dealt as it is entered. A last stop's is told as itself: two ways one boss fights have his one name. */
export const caseAt = (g: Game, s: Named): CaseDef | undefined => (s.case !== undefined ? g.content.cases[s.case as CaseId] : s.name === undefined ? undefined : Object.values(g.content.cases).find((c) => c.name === s.name));

/** The foe a room is known by from afar: the one with the most health. */
export function leadOf(g: Game, room: readonly { readonly enemy: unknown }[]): string | null {
  const foes = room.map((e) => String(e.enemy));
  const hp = (k: string): number => g.content.enemies[k as keyof typeof g.content.enemies]?.hp ?? 0;
  return foes.reduce<string | null>((most, k) => (most === null || hp(k) > hp(most) ? k : most), null);
}

/** Whoever a boss's fight ends on, by the fight's case: the greatest of its last room. */
export function bossFoe(g: Game, kase: string): string | null {
  const fight = g.content.cases[kase as CaseId];
  return leadOf(g, fight?.waves.at(-1)?.enemies ?? fight?.enemies ?? []);
}

/** A foe's name as his fight shows it. */
export const nameOfFoe = (g: Game, foe: string): string => g.content.enemies[foe as keyof typeof g.content.enemies]?.name ?? "";

/** Whether this act ends on the Cook: its giants are his then, on the map and in a fight. In a run that was dealt another boss nobody names him. */
export function endsOnTheCook(g: Game, map: { readonly stops: readonly (Named & { readonly kind: string })[] } | null | undefined): boolean {
  const kase = map?.stops.find((s) => s.kind === LAST_STOP)?.case;
  return kase !== undefined && bossFoe(g, kase) === "cook";
}

/** A foe's party (content/keys.ts `FOES`), or null for a foe the pack does not key. */
export const partyOf = (enemy: string): PartyId | null => (FOES as Readonly<Record<string, { readonly party: PartyId }>>)[enemy]?.party ?? null;

const PARTY_AT: ReadonlyMap<string, PartyId> = new Map(FIGHT_KEYS.map((k) => [fight(k), FIGHTS[k]!.party]));
/**
 * The party a stop's or a case's first mark names ("The Levy"), by the bible's name for it; null for none. Those at the front and the old ones under
 * the city are both the Teeming: `kase`, the fight's case, says which of the two it is.
 */
export function partyOfMark(mark: string | undefined, kase?: string): PartyId | null {
  const named = (Object.entries(parties) as [PartyId, { readonly name: string }][]).flatMap(([k, p]) => (p.name.toLowerCase() === mark?.toLowerCase() ? [k] : [])), own = kase === undefined ? undefined : PARTY_AT.get(kase);
  return own !== undefined && named.includes(own) ? own : (named[0] ?? null);
}

const SPOTS: readonly SpotShape[] = ["stairs", "rail", "ledges", "bowl", "ramp", "gap", "floor"];

/** The party and the spot's shape a fight's marks name ("The Levy", "Stairs"), each null where the stop shows none yet. */
export function marksOf(s: Marked): { readonly party: PartyId | null; readonly spot: SpotShape | null } {
  const spot = s.marks?.[1]?.toLowerCase();
  return { party: partyOfMark(s.marks?.[0], s.case), spot: spot !== undefined && (SPOTS as readonly string[]).includes(spot) ? (spot as SpotShape) : null };
}

/**
 * A fight's spot from the pack's own data (its case's line, content/act1.ts `spotOf`): the case the stop names; null for a stop that names no case yet (a follow-up dealt as it is entered, a stop that is no fight).
 */
export const spotLineOf = (g: Game, s: Named): CaseLine | null => ((caseAt(g, s)?.mech as Readonly<Record<string, unknown>> | undefined)?.[LINE] as CaseLine | undefined) ?? null;

/** The key of a fight's own trick (mechanics/line/spots.ts), or null. */
export const trickOf = (g: Game, s: Named): string | null => spotLineOf(g, s)?.trick ?? null;

/** What of her run the words of a stop are read with: its difficulty, whether anything of hers reads a spot's kinds, whether the act's giants are the Cook's (`endsOnTheCook`), what the act's places have left her with, and the share of her lost health the act's end gives back (`back`). */
export type StopReads = { readonly hard: boolean; readonly kinds: boolean; readonly cooks?: boolean; readonly act?: number; readonly marks?: ActMarks; readonly back?: number };

/** What earlier places of the act have left on a stop she has not come to (`leftAt`). */
export function leftOn(g: Game, s: Named, reads: StopReads): readonly LeftAt[] {
  const kase = caseAt(g, s);
  return kase === undefined ? [] : leftAt(kase, reads.marks, reads.act ?? 0, reads.hard);
}

/** A boss as he is told on the map: his name, and the way he fights this time, where he has more than one. */
export const withWay = (name: string, kase: string | undefined): string => {
  const way = kase === undefined ? null : wayOf(kase);
  return way === null ? name : `${name}: ${way}`;
};

/** The run's last fight, which has no map of its own: the road goes on to it, by the kinds of stop in `by`, from whoever ends the act before. */
export function lastFight(g: Game): { readonly by: readonly string[]; readonly from: number } {
  const act = Math.max(...g.content.acts.map((a) => a.act)), { road } = g.content.acts.find((a) => a.act === act)!;
  return { by: road ?? [], from: act - 1 };
}
/**
 * That whoever ends the act before the last is not the end of the run. Regression (somebody new, three runs on Hard,
 * 2026-12-25): each took the Collector for it, and spent on him all the coin or health there was. Where that fight is nobody
 * knows yet: Velvet shows it (the bible's `a4-open`).
 */
export const THEN_LAST = "The last fight comes after him.";
/** How she comes to it, after the words that say where it is. `kinds`: the map's word for each kind of stop. */
export const wayToLast = (g: Game, kinds: Readonly<Record<string, string>>): string => `You go to it with the cards, the parts and the health you have left; on the way there's only ${andList(lastFight(g).by.map((k) => `a ${kinds[k] ?? k}`))}.`;

/** The share of the health she has lost that this act's end gives back, by the rules `g` is played by: 0 where it gives nothing, or no act comes after. */
function givenBack(g: Game, run: { readonly act: number; readonly difficulty: Difficulty }): number {
  const into = g.content.acts.find((a) => a.act === run.act + 1);
  return into === undefined ? 0 : (into.healsIn ?? g.content.economy.bossHealMissing)[run.difficulty] / 10000;
}
/** The same in a sentence. */
const backSays = (share: number): string => `After this fight you get back ${share === 1 ? "all " : ""}${shareOf(share, "the health")} you've lost.`;

/**
 * What the act's boss says when pointed at, after his name: what he does, what beating him gives back, that he is not the
 * run's last where he is not, and what earlier places have `left` on him. `over`: he is beaten. `beyond`: what a text, which
 * has no picture of the last fight to point at, says of the way there. Regression (a reader of the text, 2026-12-26): it had
 * the way there without what comes back before it, so "the health you have left" was taken for all there would be.
 */
export const bossSays = (g: Game, key: string, reads: StopReads, { over, left, beyond = [] }: { readonly over: boolean; readonly left: readonly LeftAt[]; readonly beyond?: readonly string[] }): readonly string[] => [
  spotSays(key, reads.hard)?.ahead ?? "",
  ...(over || (reads.back ?? 0) === 0 ? [] : [backSays(reads.back!)]),
  ...(over || reads.act !== lastFight(g).from ? [] : [THEN_LAST, ...beyond]),
  ...left.map((x) => x.says),
];

/** Each kind of trick in a sentence. */
const KIND_SAID: Readonly<Record<Kind, string>> = { spin: "spin", grind: "grind", flip: "flip", hands: "hand" };
/** What each kind of trick is for, in two or three words (LN604, LN607, LN609, LN610), for a stop's tooltip. */
const KIND_GIVES: Readonly<Record<Kind, string>> = { spin: "damage", grind: "Block", hands: "Grip", flip: "keeping the bar" };

/** The kinds of trick a fight's spot helps (LN616): none at one with a trick of its own, or none at all, unless something of hers reads them. */
function spotKindsOf(g: Game, s: Named, reads: StopReads): readonly Kind[] {
  const line = spotLineOf(g, s);
  return line === null || ((line.trick !== undefined || line.bare === true) && !reads.kinds) ? [] : line.kinds;
}

/**
 * Everybody in a room, by their names: "A Provost's Man and a Sister of the Stair". Regression (somebody new to it,
 * 2026-12-25): where the one who stands on the map for a fight was of another party than the fight's, its words told of that
 * party alone: over a Provost's Man, "The Sisters of the Stair".
 */
function inRoom(names: readonly string[]): string {
  return capitalize(andList([...new Set(names)].map((name) => {
    const n = names.filter((x) => x === name).length;
    return /^the /i.test(name) ? name.replace(/^The /, "the ") : n > 1 ? `${numberWord(n)} ${name}s` : `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`;
  })));
}
/**
 * Who a fight is against, as somebody can know them who has read the story's first pages: a party by its name, the giants
 * with whose they are where they are the Cook's, the Levy by the men one sees, the Collector's as Attendants alone where
 * the place's own words name him (`told`); whoever stands there by their own names, where the greatest of them is none of the
 * party, or of the Collector's and no Attendant, or out of one of his glass cases; and the undercity's by theirs, who tell more of themselves than their party
 * does. Regression (played by somebody new, 2026-12-24): "The Levy"
 * and "The Management, in a bowl" told neither person from gang nor what the bowl was.
 */
function whoFights(g: Game, p: PartyId, s: Named, cooks: boolean, told: string): string {
  const room = caseAt(g, s)?.enemies ?? [], lead = leadOf(g, room), names = room.map((e) => nameOfFoe(g, String(e.enemy)));
  if (lead !== null && p === "undercity") return names.length === 1 ? names[0]! : inRoom(names);
  if (lead !== null && (partyOf(lead) !== p || p === "preserved" || (p === "keepers" && !/attendant$|^lord/.test(lead)))) return inRoom(names);
  if (p === "keepers" && told.includes(parties[p].name.replace(/ \S+$/, ""))) return parties[p].name.replace(/^.* /, "");
  return capitalize(p === "conscripts" ? `${parties[p].name}'s troopers` : p === "brutes" && cooks ? parties[p].name.replace(/^the /, "the Cook's ") : parties[p].name);
}
/** A name without what tells it from another of the same: "The Provosts" and "The Provost" are one. */
const bare = (name: string): string => name.toLowerCase().replace(/^the /, "").replace(/s$/, "");

/** Where a party stands at a spot, as a person would say it: "on the stairs", "at a rail". */
const AT_SPOT: Readonly<Record<SpotShape, string>> = { stairs: "on the stairs", rail: "at a rail", ledges: "on the ledges", bowl: "in a skate bowl", ramp: "on a ramp", gap: "at a gap", floor: "on the floor" };

/** At the one place the story speaks of before she comes to it, after "The Collector's Attendants": as Act 2 opens the Greedyguts say that it was theirs. */
const AT_PLACE: Readonly<Partial<Record<string, string>>> = { "a2-bowl": "in the Greedyguts' crater" };

/** Who waits at a stop and where, null where nobody is known: its party by its marks, else the case's own name where the map gives it. `one`: that name says it already. */
export function whoThere(g: Game, s: Marked, reads: StopReads): { readonly said: string | null; readonly one: boolean } {
  const key = trickOf(g, s), { party, spot } = marksOf(s), named = s.name ?? null;
  const whose = party === null ? null : whoFights(g, party, s, reads.cooks === true, key === null ? "" : (spotSays(key, reads.hard)?.says ?? ""));
  const one = named !== null && (whose === null || bare(whose).endsWith(bare(named))), whom = one && (whose === null || bare(whose) === bare(named)) ? named : whose;
  // Regression (played by thumb, 2026-12-28): the Scab's Bailiff stood at a stop of Act 3, and was taken for one come for a debt long paid.
  const daemon = whom === null ? undefined : Object.values(DAEMON).find((d) => whom.endsWith(` ${d.one}`)), his = daemon === undefined ? "" : ` The ${daemon.one} is there whether you owe or not.`;
  return { said: whom === null ? null : `${whom}${spot === null ? "" : `, ${AT_PLACE[key ?? ""] ?? AT_SPOT[spot]}`}.${his}`, one };
}

/** What the place does: the spot's own trick, as its fight will say it, at one with none the kinds it helps, and who steps in there on Hard. */
export function placeDoes(g: Game, s: Named, reads: StopReads): readonly string[] {
  const key = trickOf(g, s), trick = key === null ? null : spotSays(key, reads.hard), kinds = trick === null ? spotKindsOf(g, s, reads) : [];
  return [
    ...(trick !== null ? [trick.says] : kinds.length === 0 ? [] : [`The spot helps ${kinds.map((k) => KIND_SAID[k]).join(" and ")} tricks: ${kinds.map((k) => `${KIND_SAID[k]} for ${KIND_GIVES[k]}`).join(", ")}.`]),
    // Where on Hard the next ones don't wait for the room to be empty: what no other room does to her is known before she goes in.
    ...(reads.hard && key !== null && rowOf(key)?.beside === true ? [`With only one left, whoever is next steps in and hits you for ${BESIDE2}.`] : []),
  ];
}

/** Who comes up out of the undercity with her, by the part that is his (mechanics/line/company.ts). */
export type RoadPart = "can_of_worms" | "finders_keepers" | "stamp_of_approval";
const WHO_QUITS: Readonly<Record<RoadPart, string>> = { can_of_worms: "A handful of Brother Many's worms", finders_keepers: "A small Picker", stamp_of_approval: "A small Limpet" };
/** What a side road's part is: who brings it, its name, and its words with how it is come by; null for any other part. */
export function quits(g: Game, relic: string): { readonly key: RoadPart; readonly who: string; readonly name: string; readonly won: string; readonly words: string } | null {
  const key = partKey(relic);
  if (key === null || !(key in WHO_QUITS)) return null;
  const { name } = PARTS[key];
  return { key: key as RoadPart, who: WHO_QUITS[key as RoadPart], name, won: `${name}: win the last fight down here and it is yours`, words: partWords(key, lineTuning(g)) };
}

/** The same of a run: `parts` and `cards` by their ids. */
export const stopReads = (g: Game, run: { readonly act: number; readonly difficulty: Difficulty }, parts: readonly string[], cards: readonly string[], map: { readonly stops: readonly (Named & { readonly kind: string })[] } | null | undefined, marks: ActMarks | undefined): StopReads =>
  ({ act: run.act, back: givenBack(g, run), ...(marks === undefined ? {} : { marks }), cooks: endsOnTheCook(g, map), hard: run.difficulty === "hard", kinds: readsKinds(parts, cards) });

/** What the map says of a stop ahead beside its name and its pay (core mechanic.ts `run.atStop`). */
export function lineAtStop(g: Game, kept: LineRun | null, run: RunState, map: MapView, s: MapStopView): string | null {
  const reads = stopReads(g, run, run.relics, Object.values(run.deck).map((c) => c.card), map, kept?.marks), left = leftOn(g, s, reads), key = trickOf(g, s);
  const way = s.case === undefined ? null : wayOf(s.case);
  const says = s.kind === LAST_STOP && key !== null
    ? [...(way === null ? [] : [`${way}.`]), ...bossSays(g, key, reads, { over: false, left, beyond: [wayToLast(g, map.kinds)] })]
    : [...((q) => (q === null ? [] : [`${q.won}. ${q.who} wants out. ${q.words}`]))(s.holds === undefined ? null : quits(g, s.holds)), ((who) => (who.said === `${s.name}.` ? "" : (who.said ?? "")))(whoThere(g, s, reads)), ...placeDoes(g, s, reads), ...left.map((x) => x.says)];
  return says.filter((x) => x !== "").join(" ") || null;
}
