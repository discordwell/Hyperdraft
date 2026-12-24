// What is found, in the words of the page (the owner, 2026-12-24: "Say it in the game's words, four lines and no more:
// which turn, what was done, what would have done it, and the two numbers ... One more line if the last turn could have
// been lived through: what it lacked, and what in the hand would have given it"). A step is named by the game's own engine
// (Engine.name, "Lay Pie Throw on carriage 2") and turned here into what was done and what might have been; a game whose
// names do not turn gives its own (`Words`).

import type { GameShape, StateOf } from "../../shell/src/engine.ts";
import type { Fought } from "../../shell/src/lookback/kept.ts";
import { cardLabel, observe } from "../../core/src/index.ts";
import type { Change, Said } from "./changes.ts";
import { cardOf } from "./changes.ts";
import type { Rules } from "./fight.ts";
import { fightOn, packOf } from "./fight.ts";

/** A step in the three forms it is told in, small and with no stop: "take X back", "took X back" (you did), "taken X back" (had you). */
export type Did = { readonly do: string; readonly did: string; readonly done: string };

/** A game's own words for a step its engine's names do not turn into, by its key; null for any other. */
export type Words = { readonly step?: (key: string) => Did | null };

/** The verbs the engines' names begin with, as they are told of a turn gone by. */
const VERBS: Readonly<Record<string, readonly [did: string, done: string]>> = {
  aim: ["aimed", "aimed"],
  burn: ["burned", "burned"],
  choose: ["chose", "chosen"],
  couple: ["coupled", "coupled"],
  discard: ["discarded", "discarded"],
  drink: ["drank", "drunk"],
  end: ["ended", "ended"],
  give: ["gave", "given"],
  keep: ["kept", "kept"],
  lay: ["laid", "laid"],
  leave: ["left", "left"],
  let: ["let", "let"],
  light: ["lit", "lit"],
  move: ["moved", "moved"],
  pick: ["picked", "picked"],
  play: ["played", "played"],
  pull: ["pulled", "pulled"],
  put: ["put", "put"],
  set: ["set", "set"],
  spend: ["spent", "spent"],
  swap: ["swapped", "swapped"],
  take: ["took", "taken"],
  throw: ["threw", "thrown"],
  turn: ["turned", "turned"],
  use: ["used", "used"],
};

/** A name of the engine's told of what was done: "End turn" is "ended the turn". */
export function didOf(name: string): Did {
  const said = name.replace(/^end turn\b/i, "end the turn"), at = said.search(/\s|$/);
  const verb = said.slice(0, at).toLowerCase(), rest = said.slice(at), past = VERBS[verb];
  return past === undefined ? { do: `choose "${name}"`, did: `chose "${name}"`, done: `chosen "${name}"` } : { do: verb + rest, did: past[0] + rest, done: past[1] + rest };
}

const listed = (xs: readonly string[], and = " and "): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")}${and}${xs.at(-1)!}`);
/** Each of them once, with how often it is there. */
const eachOnce = <T>(xs: readonly T[], of: (x: T) => string = String): readonly { readonly x: T; readonly n: number }[] =>
  xs.filter((x, i) => xs.findIndex((y) => of(y) === of(x)) === i).map((x) => ({ x, n: xs.filter((y) => of(y) === of(x)).length }));

const NUMBERS = ["no", "one", "two", "three", "four", "five"];
/** Cards of one name: "two Cocoons", and "two copies of Rivet Gun" where a plain s would not do: a name of several words, one with a sign after it, and an ending that takes another. `both`: two that were just named. */
export function cardsNamed(n: number, name: string, both = false): string {
  if (n === 1) return name;
  const many = both && n === 2 ? "both" : (NUMBERS[n] ?? String(n));
  return /^\p{L}+$/u.test(name) && !/([fosxyz]|fe|ch|sh|man)$/i.test(name) ? `${many} ${name}s` : `${many} copies of ${name}`;
}
const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

/** How often a fight played on from a place was won. */
export type Count = { readonly won: number; readonly of: number };
const won = (c: Count): string => (c.won === 0 ? "none" : String(c.won));
const count = (c: Count): string => `${won(c)} of ${c.of}`;

/** What a turn's end left standing: read off the pack's state, so it is the same for every game on core. */
export type Left = { readonly health: number; readonly lost: boolean; readonly won: boolean; readonly foes: readonly { readonly uid: number; readonly name: string; readonly hp: number }[] };

export function leftOf<G extends GameShape>(r: Rules<G>, s: StateOf<G>): Left {
  const pack = packOf(r, s), screen = pack.screen.screen === "encounter" ? observe(r.game, pack).screen : null;
  const foes = screen?.view === "encounter" ? screen.enemies.map((e) => ({ uid: e.uid as number, name: e.cast ?? e.name, hp: e.hp })) : [];
  const lost = pack.screen.screen === "over" && pack.screen.result === "lost";
  return { health: Math.max(0, pack.run.hp), lost, won: !lost && (fightOn(pack) === null || fightOn(pack)!.outcome === "victory"), foes };
}

/** More steps than this are not told one by one. */
const SAID_MOST = 3;
/** Less health than this kept or taken is not worth a word. */
const WORTH_SAYING = 3;

/** What a changed turn would have come to beside the turn as it was, on the cards as they really lay: after "had you ...", or null where the turn's end shows nothing of it. */
export function cameTo(was: Left, now: Left, stood: Left): string | null {
  if (now.won && !was.won) return "you would have won the fight that turn";
  if (was.lost && !now.lost) return "you would have lived through that turn";
  const said: string[] = [], standing = (l: Left, uid: number) => l.foes.some((f) => f.uid === uid);
  const felled = stood.foes.filter((f) => standing(was, f.uid) && !standing(now, f.uid));
  if (felled.length > 0) said.push(`${listed(felled.map((f) => f.name))} would have fallen that turn`);
  if (now.health - was.health >= WORTH_SAYING) said.push(`you would have kept ${now.health - was.health} more health`);
  const all = (l: Left) => l.foes.reduce((a, f) => a + Math.max(0, f.hp), 0), dealt = all(was) - all(now);
  if (said.length === 0 && dealt >= WORTH_SAYING) said.push(`${was.foes.length === 1 ? was.foes[0]!.name : "the foes"} would have lost ${dealt} more health`);
  return said.length === 0 ? null : listed(said);
}

export function lines<G extends GameShape>(r: Rules<G>, words: Words) {
  const step = (s: Said<G>): Did => words.step?.(s.key) ?? didOf(r.engine.name(r.engine.observe(s.on), s.key));
  /** A card as the page names it, by its number in the deck. */
  const card = (s: StateOf<G>, uid: number): string => {
    const c = observe(r.game, packOf(r, s)).run.deck.find((x) => (x.uid as number) === uid);
    return c === undefined ? "a card" : cardLabel(c);
  };
  const played = (n: number): string => `The game played on from there ${times(n)}, with the cards to come shuffled anew each time`;
  /** The card a step is about, as the page names it, or null. */
  const cardIn = (x: Said<G>): string | null => {
    const uid = cardOf(r.engine.legal(r.engine.observe(x.on)).find((l) => l.key === x.key)?.action);
    return uid === null ? null : card(x.on, uid);
  };
  /**
   * Steps in a row: one done with several cards of a name is said once, and so is a verb that goes on ("played both Cocoons,
   * and Keelhaul on Barnacle"; the comma keeps what follows a card from the ones before it).
   */
  const all = (steps: readonly Said<G>[], form: keyof Did, both = false): string => {
    const told = eachOnce(steps.map((x) => ({ says: step(x)[form], name: cardIn(x) })), (x) => x.says).map(({ x: { says, name }, n }) => {
      const cards = name !== null && says.includes(name) ? cardsNamed(n, name, both) : null;
      return { says: n === 1 ? says : cards === null ? `${says} ${times(n)}` : says.replace(name!, () => cards), bare: cards !== null && says.endsWith(name!) };
    });
    const verb = (says: string): string => says.slice(0, says.indexOf(" ") + 1);
    const goesOn = told.map(({ says }, i) => i > 0 && verb(says) !== "" && verb(says) === verb(told[i - 1]!.says));
    return listed(told.map(({ says }, i) => (goesOn[i] ? says.slice(verb(says).length) : says)), goesOn.includes(true) && !told.every((x) => x.bare) ? ", and " : " and ");
  };
  const cards = (c: Change<G>): string => listed(eachOnce(c.about.map((uid, i) => card(c.now[i]!.on, uid))).map(({ x, n }) => cardsNamed(n, x)));

  /** What was done: "Turn 2. You played X on the clerk." Of two turns it is the first one's: "Turn 2 or turn 5. In turn 2 you played ...". */
  const what = ([turn, or]: readonly number[], c: Change<G>): string => {
    const [at, the, it, you] = or === undefined ? [`Turn ${turn}.`, "The", "It", "You"] : [`Turn ${turn} or turn ${or}. In turn ${turn}`, "the", "it", "you"];
    if (c.kind === "order") return `${at} ${the} cards were right, but not their order.`;
    if (c.was.length > SAID_MOST) return `${at} ${it} was the turn as a whole, and no one card in it.`;
    if (c.was.length > 0) return `${at} ${you} ${all(c.was, "did")}.`;
    return c.about.length > 0 ? `${at} ${you} kept ${cards(c)} in your hand.` : `${at} ${you} did not ${all(c.now, "do")}.`;
  };
  /** What would have done it, and what that turn would have come to. */
  const other = (c: Change<G>, came: string | null, justNamed = true): string => {
    if (c.kind === "order") return `It would have been better to ${listed(c.now.map((x) => step(x).do))}, in this order${came === null ? "" : `: ${came}`}.`;
    if (c.now.length === 0) return came === null ? "It would have been better to leave that out." : `Without that, ${came}.`;
    // The card that was just named is "it".
    const named = justNamed && c.now.length === 1 && c.about.length === 1 && (c.kind === "other" || c.kind === "more") ? card(c.now[0]!.on, c.about[0]!) : null;
    const it = (x: string): string => (named === null ? x : x.replace(named, "it"));
    // Cards kept in the hand were just counted.
    const both = c.was.length === 0 && c.about.length > 0;
    const instead = c.was.length === 0 ? "" : " instead";
    return came === null ? `It would have been better to ${it(all(c.now, "do", both))}${instead}.` : `Had you ${it(all(c.now, "done", both))}${instead}, ${came}.`;
  };

  return {
    cannot: "This fight can't be played again in this version of the game, so it can't say.",
    /** The fight from its start could be won: said while the rest is still looked for. */
    couldWin: (from: number, whole: boolean, c: Count): string => `This fight could still be won ${whole ? "when it began" : `at turn ${from}`}. ${played(c.of)}, and won ${won(c)}.`,
    turned: (turn: number, before: Count, after: Count | null): string => `Turn ${turn} decided this fight. From where it began the game wins ${count(before)}${after === null ? "" : `, from where it ended ${count(after)}`}.`,
    /** Two turns lost it, the first of them named first; `before` and `after`: from where the one began, and where the other ended. */
    turnedBoth: ([one, two]: readonly number[], before: Count, after: Count | null): string => `Turn ${one} or turn ${two} decided this fight. From where turn ${one} began the game wins ${count(before)}${after === null ? "" : `, from where turn ${two} ended ${count(after)}`}.`,
    found: (named: readonly number[], c: Change<G>, came: string | null, was: Count, now: Count): readonly string[] => [what(named, c), other(c, came), `${played(was.of)}. Your way it won ${won(was)}, the other way ${now.won}.`],
    began: (from: number, whole: boolean, c: Count): string => `This fight was ${c.won === 0 ? "lost" : "as good as lost"} ${whole ? "when it began" : `by turn ${from}, the first the game still has`}. ${played(c.of)}, and won ${won(c)}.`,
    /**
     * The deciding turn was played well enough: `own` won his way from there, `game` the player's own way, about as many of
     * each. Where few of them won "still wins" would read against itself, and both are said. `mid`: from a place within the turn, where
     * something new had come to light.
     */
    luck: (own: Count, game: Count, mid: boolean): string =>
      own.won * 2 >= own.of
        ? `It was not what you did in it, but what came after: done your way, with other cards to come, the game still wins ${count(own)}.`
        : `What you did in it cost you little: played on ${mid ? "from the middle of it" : "from its start"} with other cards to come, your way wins ${count(own)}, the game's own way ${count(game)}.`,
    none: (turns: number): string => `Nothing you did in ${turns > 1 ? "them" : "it"} stands out: no one thing done otherwise wins much more often.`,
    cost: (f: Fought): string => `On the way here ${f.name} cost you the most: ${f.cost} health.`,
    /** The last turn, where something in the hand would have carried him through it. */
    last: (short: number | null, c: Change<G>): string => {
      const how = c.now.length === 0 ? `had you not ${all(c.was, "done")}` : `had you ${all(c.now, "done")}${c.was.length === 0 ? "" : " instead"}`;
      return short === null ? `Your last turn could have been lived through, ${how}.` : `In your last turn you were ${short} health short: ${how}, you would have lived through it.`;
    },
    /** "Show me": what its two ways are called, and what stands beside them, each read by itself. */
    ways: (turn: number, c: Change<G>, came: string | null) => [{ over: "AS YOU PLAYED IT", says: what([turn], c) }, { over: "THE OTHER WAY", says: other(c, came, false) }] as const,
  };
}
export type Lines<G extends GameShape> = ReturnType<typeof lines<G>>;
