// Whether a keepsake can still do anything from where a run stands (core `Mechanic.offersRelic`), so no fight, trader or
// event offers one that cannot. 2026-12-22, from play: the Foreman, Act 2's hard fight, offered one keepsake, and what it
// did was on the meadow, which the run had left.
//
// One rule: a keepsake is offered while every thing its first sentence names can still come. The first sentence says what
// it gives; the ones after it say its price. It is read from the words the player reads (`RelicDef.says`), so a new or
// reworded keepsake is held to it with nothing added here, and what a keepsake makes itself ("starts with a Cairn",
// "gains Cracks 4") asks for nothing.

import type { CardId, Game, MapStop, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, deckCards, mapRulesOf, nextStops, rewardCards, statusTableOf, stopAt } from "../../../../packages/core/src/index.ts";
import { EVENTS, betOf, givesOf } from "../../content/events.ts";
import type { CourseRun, Place } from "../types.ts";
import { COURSE, PLACES, placeIndex } from "../types.ts";
import { cardData, snapsOf } from "./data.ts";
import { oneCard } from "./deals.ts";
import { oreOf } from "./forge.ts";
import { atPoint, keepsakeId } from "./keepsakes.ts";
import { kindId } from "./kinds.ts";
import { courseTuning } from "./tuning.ts";
import { PLACE_NAMES, cardText, raiseTold } from "./words.ts";

/** What is still to come of a run. */
type Ahead = {
  readonly game: Game;
  readonly run: RunState;
  /** What the stop the run stands on does, or null before the act's first. */
  readonly here: string | null;
  /** This act's stops a path still leads to, its boss's among them. */
  readonly stops: readonly MapStop[];
  /** The acts after this one. */
  readonly later: readonly number[];
};

function aheadOf(game: Game, run: RunState): Ahead {
  const map = run.map?.act === run.act ? run.map : undefined;
  const stops = new Map<string, MapStop>();
  const reach = (s: MapStop): void => {
    if (stops.has(s.id)) return;
    stops.set(s.id, s);
    for (const id of s.to) reach(map!.stops.find((x) => x.id === id)!);
  };
  if (map !== undefined) nextStops(map).forEach(reach);
  const at = map === undefined ? null : stopAt(map);
  return {
    game,
    run,
    here: at === null ? null : doesAt(game, at),
    stops: [...stops.values()],
    // With no map of this act yet, the whole of it is still to come.
    later: game.content.acts.map((a) => a.act as number).filter((n) => n > run.act || (map === undefined && n === run.act)),
  };
}

/** What a stop does, by the map's rules; the act's last is its boss. */
const doesAt = (game: Game, s: MapStop): string => (s.kind === LAST_STOP ? "boss" : (mapRulesOf(game)?.kinds[s.kind]?.does.does ?? "none"));

const isFight = (a: Ahead, s: MapStop): boolean => ["fight", "boss"].includes(doesAt(a.game, s));
/** A fight still to come that pays: any but the run's last boss, after which nothing is left to pay for. */
const paid = (a: Ahead): boolean => a.later.length > 0 || a.stops.some((s) => doesAt(a.game, s) === "fight");
/** The acts a fight is still to come in. */
const actsAhead = (a: Ahead): readonly number[] => [...(a.stops.some((s) => isFight(a, s)) ? [a.run.act as number] : []), ...a.later];
/** Those a fight that pays is still to come in. */
const actsPaid = (a: Ahead): readonly number[] => actsAhead(a).filter((n) => n !== a.run.act || paid(a));

/** A trader after a fight that pays: what the gold of a fight still to come is spent at. */
function trade(a: Ahead): boolean {
  if (a.later.length > 0) return true;
  const fights = a.stops.filter((s) => doesAt(a.game, s) === "fight");
  return fights.some((f) => a.stops.some((s) => s.row > f.row && ["fence", "event"].includes(doesAt(a.game, s))));
}

/** The cards the events make (content/events.ts), the starter's wall and Lampstone among them, which no reward offers. */
const EVENT_CARDS: readonly CardId[] = EVENTS.flatMap((e) => e.choices)
  .flatMap((c) => [...givesOf(c), ...(betOf(c) ?? []).flatMap((o) => o.gets)])
  .flatMap((g) => (g.k === "card" ? [kindId(g.kind) as CardId] : []));

/** Whether a card can still be given: by a reward, a trader or an event, here or ahead. */
const cardsCome = (a: Ahead): boolean => a.later.length > 0 || ["fight", "fence"].includes(a.here ?? "") || a.stops.some((s) => ["fight", "fence", "event"].includes(doesAt(a.game, s)));

/** A foe still to come that hits where no wall stands in the way: it snaps, or its move reaches past them. */
function unwalled(a: Ahead): boolean {
  const acts = actsAhead(a);
  const foes = Object.values(a.game.content.cases).filter((c) => acts.includes(c.act)).flatMap((c) => c.waves.flatMap((w) => w.enemies.map((e) => e.enemy)));
  return foes.some((id) => snapsOf(a.game, id) > 0 || a.game.content.enemies[id]!.pattern.actions.some((m) => m.effect.some((op) => op.op === "attack" && op.flags?.includes("reach") === true)));
}

const placeOfAct = (act: number): Place => PLACES[act - 1]!;
/** The metal an act's seams pay in. */
const metalOfAct = (a: Ahead, act: number): number => courseTuning(a.game).seamMetal[placeIndex(placeOfAct(act))]!;

/** A raise at the forge can still come: ore for it, in the pack or from a fight ahead. */
const forges = (a: Ahead): boolean => paid(a) || Object.values(oreOf(a.run.mech?.[COURSE] as CourseRun | null)).some((n) => n > 0);
/** Whether the deck holds two of one card at one level that a raise does something for. */
const alike = (game: Game, run: RunState): boolean => {
  const seen = new Set<string>();
  return deckCards(run).some(({ card, tier }) => raiseTold(game, card, tier) && (seen.has(`${card}@${tier}`) || !seen.add(`${card}@${tier}`)));
};

/** What a keepsake's words can name besides cards, and when it can still come; `suits`: whether the deck as it stands has what it is for. */
const THINGS: readonly { readonly says: RegExp; readonly comes: (a: Ahead) => boolean; readonly suits?: (game: Game, run: RunState) => boolean }[] = [
  { says: /\bfights? you win\b|\bfight won\b|\bwin (?:the|a) fight\b/, comes: paid },
  // Where one card is laid a turn, none waits behind the one that wins.
  { says: /\bstill waiting\b/, comes: (a) => !oneCard(a.game) },
  // A raise comes at a Rest as well.
  { says: /\braising a card\b/i, comes: (a) => forges(a) || a.stops.some((s) => doesAt(a.game, s) === "either"), suits: alike },
  { says: /\bcard reward\b/, comes: (a) => a.here === "fight" || paid(a) },
  // Gold is for the trader, and ore for the forge after the fight it was won in.
  { says: /\bgold\b/, comes: trade },
  { says: /^(?!.*\bforg).*\b(?:ore|seam)\b/i, comes: paid },
  { says: /\bforg(?:e|ing)\b/i, comes: forges },
  // Regression (2026-12-23): the Old Apron's words went from "metal" to "level", and the last act's boss offered it, where no ore is left that stops short.
  { says: /\bpast the level your ore stops at\b/, comes: (a) => actsPaid(a).some((n) => metalOfAct(a, n) < (a.game.content.tuning.topTier ?? 1)) },
  { says: /\blater fights\b/, comes: (a) => a.later.length > 0 || a.stops.some((s) => isFight(a, s) && s.to.length > 0) },
  { says: /\bsnaps?\b|\bpast your walls\b/i, comes: unwalled },
  ...PLACES.map((p) => ({ says: new RegExp(`\\b${PLACE_NAMES[p]}\\b`, "i"), comes: (a: Ahead) => actsAhead(a).some((n) => placeOfAct(n) === p) })),
];

/** A name in a sentence that the keepsake does not make itself and that is no likeness ("as a Pick does"). */
const names = (says: string, name: string): boolean => new RegExp(`(?<!\\b(?:starts? with|as) an? )\\b${name}s?\\b`).test(says);

/** The kinds a card is of, as the words name them. */
const KINDS: readonly { readonly says: RegExp; readonly is: (game: Game, card: string) => boolean }[] = [
  { says: /\btools?\b/, is: (game, card) => cardData(game, card)?.kind === "edge" },
  { says: /(?<!\bpast your )\bwalls?\b/, is: (game, card) => cardData(game, card)?.wall !== undefined },
  { says: /\bdigs?\b/, is: (game, card) => (cardData(game, card)?.digs ?? 0) > 0 },
];

/** One thing a sentence leaves to the run's cards: a card it names, a kind of card, or a status. */
type Need = {
  /** The game's cards that would do. */
  readonly cards: ReadonlySet<string>;
  /** Whether a reward, a trader or an event gives one of them. */
  readonly given: boolean;
  /** The status, which another keepsake's words may bring as well. */
  readonly status?: string;
};
type Asks = { readonly comes: readonly ((a: Ahead) => boolean)[]; readonly needs: readonly Need[]; readonly suits: readonly ((game: Game, run: RunState) => boolean)[] };

function asksOf(game: Game, says: string): Asks {
  const gives = says.split(/\.(?:\s|$)/)[0]!;
  const all = Object.values(game.content.cards);
  const given = new Set<string>([...rewardCards(game).map((c) => c.id), ...EVENT_CARDS]);
  const need = (does: (c: (typeof all)[number]) => boolean, status?: string): Need => {
    const cards = new Set<string>(all.filter(does).map((c) => c.id));
    return { cards, given: [...cards].some((id) => given.has(id)), ...(status === undefined ? {} : { status }) };
  };
  const named = [...new Set(all.map((c) => c.name))].filter((name) => names(gives, name));
  // A status with its number is the keepsake's own to give, however often the sentence names it again; one never numbered is
  // a card's, or another keepsake's. Regression (2026-12-23): "comes in with 3 Cracks and gains half its Cracks again" was
  // read as asking for a card with Cracks, so Frost Wedge counted as no use to a deck without one.
  const statuses = statusTableOf(game).map((s) => s.name).filter((name) => new RegExp(`\\b${name}\\b`).test(gives) && !new RegExp(`\\d ${name}\\b|\\b${name} \\d`).test(gives));
  const things = THINGS.filter((t) => t.says.test(gives));
  return {
    comes: things.map((t) => t.comes),
    suits: things.flatMap((t) => t.suits ?? []),
    needs: [
      ...named.map((name) => need((c) => c.name === name)),
      ...KINDS.filter((k) => k.says.test(gives)).map((k) => need((c) => k.is(game, c.id))),
      ...statuses.map((name) => need((c) => cardText(game, c, 1)?.includes(name) === true, name)),
    ],
  };
}

/**
 * What each sentence asks, read once a game: its words and its cards stay as they are while runs are played.
 * Regression (2026-12-22): every offer read every keepsake against every card's name, and dealing a run took twelve times as long.
 */
const asked = new WeakMap<Game, Map<string, Asks>>();
function asksIn(game: Game, says: string): Asks {
  let of = asked.get(game);
  if (of === undefined) asked.set(game, (of = new Map()));
  let asks = of.get(says);
  if (asks === undefined) of.set(says, (asks = asksOf(game, says)));
  return asks;
}

/** Whether everything the first sentence of these words names can still come to this run. */
export function canAct(game: Game, run: RunState, says: string): boolean {
  const { comes, needs } = asksIn(game, says);
  if (comes.length === 0 && needs.length === 0) return true;
  const a = aheadOf(game, run);
  if (!comes.every((c) => c(a))) return false;
  if (needs.length === 0) return true;
  const more = cardsCome(a);
  return needs.every((n) => (more && n.given) || holdsOne(game, run, n));
}

/** Whether the run holds a card that would do, or a keepsake that brings the status. */
const holdsOne = (game: Game, run: RunState, n: Need): boolean =>
  Object.values(run.deck).some((c) => n.cards.has(c.card)) || (n.status !== undefined && run.relics.some((r) => game.content.relics[r]?.says?.includes(n.status!) === true));

/**
 * Whether a keepsake does something for the deck as it stands: every card or kind its first sentence names is in it. A hard
 * fight's two, a boss's three and the trader's first always hold one that does while one is left (core
 * `Mechanic.relicSuits`; 2026-12-23).
 */
export const keepsakeSuits = (game: Game, run: RunState) => (relic: RelicId): boolean => {
  const { needs, suits } = asksIn(game, game.content.relics[relic]?.says ?? "");
  return needs.every((n) => holdsOne(game, run, n)) && suits.every((s) => s(game, run));
};

/** Whether a run may be offered this card: none whose own words a keepsake held has done already (all her Guard stays, so a Standing Stone's half is nothing more). */
export const offersCard = (game: Game, run: RunState, card: CardId): boolean =>
  atPoint("guardStays", { run, c: null, n: 1 }) === 0 || cardData(game, card)?.ops.some((op) => op.op === "halfGuard") !== true;

/** Whether a run may be offered this keepsake: it can still do what it says. */
export const offersKeepsake = (game: Game, run: RunState, relic: RelicId): boolean => canAct(game, run, game.content.relics[relic]?.says ?? "");

/** The keepsakes met more often than others as rare, and how many times. Deep Pocket (2026-12-28, next.md, point 3): it lets a plan reach over two hands, and lay before 11 of 80 runs on Hard. */
const MET_MORE: Readonly<Record<string, number>> = { [keepsakeId("saltpouch")]: 3 };
/** How many times as likely a thing is wherever one is drawn (core `Mechanic.likelier`). */
export const likelier = (_game: Game, _run: RunState, thing: CardId | RelicId): number => MET_MORE[thing] ?? 1;
