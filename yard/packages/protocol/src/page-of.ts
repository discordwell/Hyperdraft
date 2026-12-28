// Makes a Page (page.ts) out of core's view of the game, which is what every game's own page is drawn from.

import type { CardFaceView, IfClearedView, Observation, ThingsNow, TurnLeaves, Words } from "@yard/core";
import { blockWord, capitalize, healthWord, heroHealthWord, moneyWord, pluralOf, relicWord } from "@yard/core";
import type { NamedAction, Vocabulary } from "./names.ts";
import { actionNames, idOf, vocabularyOf } from "./names.ts";
import { flagsSaid } from "./flags.ts";
import { leavesOf } from "./leaves.ts";
import { betweenOf, cardIn, mapOf } from "./page-between.ts";
import { only, some } from "./only.ts";
import { cardOf, energyWord, fightOf } from "./page-fight.ts";
import type { Act, Calls, Page, Place, Run, Unlisted, Word } from "./page.ts";
import { PAGE_VERSION } from "./page.ts";
import { saidInViews } from "./views.ts";

/** What is known of the moment beside the observation, and how much of it all is to be told. */
export type PageOptions = {
  /** How many things have been done in the run (page.ts `line`). */
  readonly line?: number;
  /** Everything: what the relics do, what the run has noted, the cards of the deck and of the piles, the map wherever you stand. */
  readonly all?: boolean;
  /**
   * The brief form: the card texts (`cardTextKey`) and status notes (`statusNoteKey`) told before in this fight, which are
   * left out. A card whose text changed since (new combat numbers) is told again.
   */
  readonly known?: ReadonlySet<string>;
  /** The reader is told every word of the game once, beside the screen (players words.ts): the statuses' notes stay out. */
  readonly wordsTold?: boolean;
  /** What each move of a foe's order does, by the foe's uid (core `movesSaid`). */
  readonly moves?: ReadonlyMap<number, readonly string[]>;
  /** For a reader who has these words and no page: the sentences that the modules' views hold and no line has (views.ts), and no id of a flag or a picture, nor a rule's number. */
  readonly viewsSaid?: boolean;
  /** The cards you may still draw, by uid: which they are and not how they lie. An observation has their number alone. */
  readonly toDraw?: ReadonlySet<number>;
  /** Why a foe's move is hidden, for a fight in which one is (players screen.ts). */
  readonly hides?: string | undefined;
  /** What a foe has of its own this turn and no trait of core's says, by its uid (players foe-book.ts). */
  readonly foesOwn?: ReadonlyMap<number, readonly string[]>;
  /** What clearing the room brings with the foes felled in the other order, where that is something else (core `clearedOtherwise`). */
  readonly clearedOtherwise?: IfClearedView | null | undefined;
  /** What can be done beside the acts the observation lists (page.ts `more`), which the game knows and an observation does not. */
  readonly more?: readonly Unlisted[];
  /** The lines of each of the game's modules by its id (core mechanic.ts `narrate`). An observation alone has them all together. */
  readonly lines?: Readonly<Record<string, readonly string[]>>;
  /** What each module says of single cards and foes as the fight stands (core mechanic.ts `things`). */
  readonly things?: readonly ThingsNow[];
  /** What the map says of a stop beside its name and its pay, by its id (core `stopsTold`). */
  readonly there?: ReadonlyMap<string, string>;
  /** What the run holds beside cards and relics, and what it does (core `heldOf`). */
  readonly holds?: readonly Word[];
  /** What an end of the turn leaves when the player next acts, by its action's key (core mechanic.ts `EndTurnPayloads.leaves`). */
  readonly leaves?: ReadonlyMap<string, TurnLeaves>;
  /** The move a foe won't come to make, its numbers as they stand, by the foe's uid (core `intentNow`). An observation has it as it is written. */
  readonly struck?: ReadonlyMap<number, string>;
  /** Which of the player's cards interact with one on offer, in the page's sentence; nothing where the page says nothing of it (players works.ts). */
  readonly works?: ((offered: CardFaceView | { readonly name: string; readonly text: string }) => string | undefined) | undefined;
  /** The cards that an event's page lays out to be taken, each by the key of the answer that takes it. */
  readonly takes?: ReadonlyMap<string, CardFaceView> | undefined;
};

const callsOf = (w: Words): Calls => ({
  health: heroHealthWord(w),
  foeHealth: healthWord(w),
  block: blockWord(w),
  energy: energyWord(w),
  money: moneyWord(w),
  relics: pluralOf(relicWord(w)),
  fight: w.fight,
  power: w.power,
  powers: w.powers,
  better: capitalize(w.upgrade?.done ?? "Upgraded"),
  discard: w.discardPile ?? "Discard",
  // The used-up pile by the game's word for a card used up (Words.exhaust; ask beast T5-used-up-pile): "Exhausted" for
  // the chassis's "Exhaust", the game's own as it gives it ("Used up").
  gone: w.exhaust ?? "Exhausted",
  standing: w.standingPile ?? "Standing",
  daysOff: w.daysOff,
});

function runOf({ run: r }: Observation, all: boolean, { kinds }: Words, holds: readonly Word[]): Run {
  const { tuning } = r;
  return only<Run>({
    act: r.act,
    day: r.day,
    difficulty: r.difficulty,
    tuning: tuning === null || tuning.isDefault || tuning.deal !== undefined ? undefined : tuning.title.toLowerCase(),
    deal: tuning?.deal === undefined ? undefined : { name: tuning.title, says: tuning.deal },
    health: { now: r.hp, most: r.maxHp },
    money: r.gold,
    // What the modules' run state holds for the player, beside the gold (core mechanic.ts carriedOf): delve's ore.
    carried: some(r.carried ?? []),
    holds: all ? some(holds) : undefined,
    relics: r.relics.map((x) => ({ name: x.waits === undefined ? x.name : `${x.name} (${x.waits} waits)`, ...(all ? { says: x.text } : {}) })),
    // Rule 189: the kit, in the act that keeps one, each piece with its kind.
    kit: r.kit?.map((p) => ({ name: p.name, kind: p.kind })),
    owing: r.favors?.map((f) => f.name),
    // A game whose content has no flags sets none (HG; ask T5-chassis-text 3).
    noted: !all || Object.keys(r.flagMeanings).length === 0 ? undefined : r.flags.map((f) => [r.flagNames?.[f], r.flagMeanings[f]].filter((x) => x !== undefined && x !== "").join(": ")).filter((x) => x !== ""),
    deck: ((own) => ({ n: own.length, ...(all ? { cards: own.map((c) => cardOf(c, { better: true, kinds })) } : {}) }))(r.deck.filter((c) => c.foes !== true)),
  });
}

/**
 * The scenes of the map's row the run has come to, a line for each one spoken, on whatever screen the step left: they
 * show until the next action (core MapView.scenes), so they are said once, and again on a save resumed on them. No
 * picture's key is told, and the hero's lines are named as his lines in a room are (beast T5 r2, S8 and L14: a
 * panel's key and its two lines ran on as one, so the Beast's line read as the Director's).
 */
const heardIn = ({ run }: Observation): readonly string[] =>
  (run.map?.scenes ?? []).flatMap((x) => x.panels).flatMap((p) => p.lines)
    // A narrated line is told plain, as an ending's is (ask delve A1-scene-narration: a map scene's second-person
    // narration read as the hero's speech, "Wren: “Your pick breaks into an old tunnel.”").
    .map((l) => (l.narrated === true || l.name === undefined || l.name === "" ? l.says : `${capitalize(l.name)}: “${l.says}”`));

function actsOf(obs: Observation, named: readonly NamedAction[], viewsSaid: boolean, at: Place, leaves: PageOptions["leaves"]): readonly Act[] {
  const foes = at.place === "fight" ? at.foes : [], left = (key: string): Act["leaves"] => ((l) => (l === undefined ? undefined : leavesOf(l, foes)))(leaves?.get(key));
  const { screen, run } = obs, fight = screen.view === "encounter";
  // What an answer takes stands beside it, and is no part of its name.
  const answers = fight && viewsSaid ? saidInViews(screen, "").answers : null, card = fight ? () => undefined : cardIn(run.deck);
  return named.map(({ legal, name }) => only<Act>({ id: idOf(legal.key), says: name, takes: answers?.get(legal.key), card: card(name), ends: legal.action.t === "endTurn" ? true : undefined, leaves: left(legal.key) }));
}

/** Every text in a part of a page put through `f`. */
const eachText = (x: unknown, f: (s: string) => string): unknown =>
  typeof x === "string" ? f(x) : Array.isArray(x) ? x.map((y) => eachText(y, f)) : typeof x === "object" && x !== null ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, eachText(y, f)])) : x;

/** The game's words without what its page says only where one points, and what stands beside a card there: the tools that read a screen keep the lines they know. */
function unpointed({ fightWaits: _waits, meterStops: _stops, atMost: _most, refusesAt: _refuses, landsOtherwise: _lands, kinds: _kinds, ...words }: Words): Words {
  return words;
}

/** The page of a moment. */
export function pageOf(obs: Observation, o: PageOptions = {}): Page {
  const { screen: s, run: r } = obs, viewsSaid = o.viewsSaid === true;
  // Such a reader has no rule book to look a number up in, and the page cites none (test players of Harrow, 2026-12-25).
  const { words, statuses } = vocabularyOf(obs), names: Vocabulary = { words: viewsSaid ? { ...words, ruleNumbers: false } : unpointed(words), statuses };
  const named = actionNames(obs);
  const at = s.view === "encounter" ? fightOf(s, obs, names, o) : betweenOf(obs, names.words, named, { pictures: !viewsSaid, better: o.all === true, works: o.works, takes: o.takes });
  const page = only<Page>({
    version: PAGE_VERSION,
    form: o.all === true ? "all" : o.known !== undefined ? "brief" : "new",
    line: o.line,
    calls: callsOf(names.words),
    run: runOf(obs, o.all === true, names.words, o.holds ?? []),
    heard: some(heardIn(obs)),
    at,
    acts: actsOf(obs, named, viewsSaid, at, o.leaves),
    more: some(o.more ?? []),
    map: r.map !== undefined && (o.all === true || s.view === "board") ? mapOf(r.map, names.words, o.there) : undefined,
  });
  if (!viewsSaid) return page;
  // Core's own sentences cite rules and name flags for the tools that read them.
  return eachText(page, (x) => flagsSaid(x.replace(/ \(rules? \d+(?:, \d+)*\)|, rules? \d+(?=\))/g, ""), r.flagMeanings, r.flagNames)) as Page;
}

/** A card as it is offered, for what is named and lies nowhere on the screen. */
export const offeredOf = (c: CardFaceView, kinds?: Words["kinds"]): { readonly card: ReturnType<typeof cardOf> } => ({ card: cardOf(c, { rarity: true, kinds }) });
