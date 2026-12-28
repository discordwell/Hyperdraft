// What is found, in the words of the page (the owner, 2026-12-24: "Say it in the game's words, four lines and no more:
// which turn, what was done, what would have done it, and the two numbers ... One more line if the last turn could have
// been lived through: what it lacked, and what in the hand would have given it"). A step is named by the game's own engine
// (Engine.name, "Lay Pie Throw on carriage 2"), and told as what was done and what might have been by the shell (session/did.ts).

import type { Did, GameShape, StateOf } from "../../shell/src/engine.ts";
import type { Fought } from "../../shell/src/lookback/kept.ts";
import { cardLabel, observe } from "../../core/src/index.ts";
import { didBy } from "../../shell/src/session/did.ts";
import type { Change, Said } from "./changes.ts";
import { cardOf } from "./changes.ts";
import type { Rules } from "./fight.ts";
import { fightOn, packOf } from "./fight.ts";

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

/** What would have done it, as it is told. `stood`: his turn as he ended it. `comes`: what the turn would have come to (`cameTo`). `goesOn`: the rest of that turn was the strong player's (look.ts `playedOut`). */
export type Better<G extends GameShape> = { readonly change: Change<G>; readonly stood: StateOf<G>; readonly comes: string | null; readonly goesOn: boolean };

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
  // Two of one name are counted: "Hall Miner and Hall Miner" says who fell and not how many.
  if (felled.length > 0) said.push(`${new Set(felled.map((f) => f.name)).size < felled.length ? `${felled.length} of the foes` : listed(felled.map((f) => f.name))} would have fallen that turn`);
  if (now.health - was.health >= WORTH_SAYING) said.push(`you would have kept ${now.health - was.health} more health`);
  const all = (l: Left) => l.foes.reduce((a, f) => a + Math.max(0, f.hp), 0), dealt = all(was) - all(now);
  if (said.length === 0 && dealt >= WORTH_SAYING) said.push(`${was.foes.length === 1 ? was.foes[0]!.name : "the foes"} would have lost ${dealt} more health`);
  return said.length === 0 ? null : listed(said);
}

export function lines<G extends GameShape>(r: Rules<G>) {
  const step = (s: Said<G>): Did => didBy(r.engine, r.engine.observe(s.on), s.key);
  /** A card as the page names it, by its number in the deck. */
  const card = (s: StateOf<G>, uid: number): string => {
    const c = observe(r.game, packOf(r, s)).run.deck.find((x) => (x.uid as number) === uid);
    return c === undefined ? "a card" : (r.card ?? cardLabel)(c);
  };
  /** The card a step is about, as the page names it, or null. */
  const cardIn = (x: Said<G>): string | null => {
    const uid = cardOf(r.engine.legal(r.engine.observe(x.on)).find((l) => l.key === x.key)?.action);
    return uid === null ? null : card(x.on, uid);
  };
  /** The steps as they are told, each with the card it is about; several that are told as one are about none. */
  const told = (steps: readonly Said<G>[]): readonly { readonly did: Did; readonly name: string | null }[] => {
    const each = steps.map(step);
    const as = r.together?.(steps.map((x) => ({ key: x.key, on: r.engine.observe(x.on) })), each) ?? each;
    return as.map((did) => ({ did, name: each.includes(did) ? cardIn(steps[each.indexOf(did)]!) : null }));
  };
  /** Whether it is more than is told step by step. */
  const long = (steps: readonly Said<G>[]): boolean => new Set(told(steps).map((x) => x.did.do)).size > SAID_MOST;
  /**
   * Steps in a row: one done with several cards of a name is said once, and so is a verb that goes on, where nothing but
   * cards follows it ("played Cocoon and Keelhaul, and ended the turn") or it is the only one ("played both Cocoons, and
   * Keelhaul on Barnacle"; the comma keeps what follows a card from the ones before it).
   */
  const all = (steps: readonly Said<G>[], form: "do" | "did" | "done", both = false): string => {
    const once = eachOnce(told(steps).map(({ did, name }) => ({ says: did[form], name })), (x) => x.says).map(({ x: { says, name }, n }) => {
      const cards = name !== null && says.includes(name) ? cardsNamed(n, name, both) : null;
      return { says: n === 1 ? says : cards === null ? `${says} ${times(n)}` : says.replace(name!, () => cards), bare: cards !== null && says.endsWith(name!) };
    });
    const verb = (says: string): string => says.slice(0, says.indexOf(" ") + 1);
    const runs: (typeof once)[] = [];
    for (const x of once) {
      const run = runs.at(-1);
      if (run !== undefined && verb(x.says) !== "" && verb(x.says) === verb(run[0]!.says)) runs[runs.length - 1] = [...run, x];
      else runs.push([x]);
    }
    const goesOn = (run: typeof once): boolean => run.length > 1 && (runs.length === 1 || run.every((x) => x.bare));
    const parts = runs.flatMap((run) => (goesOn(run) ? [listed(run.map(({ says }, i) => (i === 0 ? says : says.slice(verb(says).length))), run.every((x) => x.bare) ? " and " : ", and ")] : run.map((x) => x.says)));
    return listed(parts, parts.length > 1 && runs.some(goesOn) ? ", and " : " and ");
  };
  const cards = (c: Change<G>): string => listed(eachOnce(c.about.map((uid) => card(c.now[0]!.on, uid))).map(({ x, n }) => cardsNamed(n, x)));

  /** Whom both the step taken and the one in its place are about, or null. */
  const again = (c: Change<G>): string | null => {
    const { who } = step(c.now[0]!);
    return who !== undefined && c.was.length > 0 && c.was.every((x) => step(x).who === who) ? who : null;
  };

  /** What was done: "Turn 2. You played X on the clerk." Of two turns it is the first one's: "Turn 2 or turn 5. In turn 2 you played ...". */
  const what = ([turn, or]: readonly number[], { change: c, stood }: Better<G>): string => {
    const [at, the, it, you] = or === undefined ? [`Turn ${turn}.`, "The", "It", "You"] : [`Turn ${turn} or turn ${or}. In turn ${turn}`, "the", "it", "you"];
    if (c.kind === "order") return `${at} ${the} cards were right, but not their order.`;
    if (long(c.was)) return `${at} ${it} was the turn as a whole, and no one card in it.`;
    if (c.was.length > 0) return `${at} ${you} ${all(c.was, "did")}.`;
    if (c.about.length > 0) return `${at} ${you} kept ${cards(c)} in your hand.`;
    // What only came of the first of them he could not leave out.
    const could = c.now.filter((x, i) => i === 0 || r.engine.step(stood, x.key).ok), nots = could.flatMap((x) => step(x).not ?? []);
    return `${at} ${you} ${nots.length === could.length ? listed(nots) : `did not ${all(could, "do")}`}.`;
  };
  /**
   * What would have done it, and what that turn would have come to. `shown`: it is read as SHOW ME plays it, by itself. Where
   * cards in another order, or one left out, showed something new and the strong player went on, what the turn came to is not theirs alone.
   */
  const other = ({ change: c, comes: came, goesOn }: Better<G>, shown = false): string => {
    const comes = goesOn && (c.kind === "order" || c.now.length === 0) ? null : came;
    if (long(c.now)) return `${comes === null ? "It would have been better to play it another way" : `Played another way, ${comes}`}${shown ? "" : ": SHOW ME plays it"}.`;
    if (c.kind === "order") return `It would have been better to ${listed(told(c.now).map((x) => x.did.do))}, in this order${comes === null ? "" : `: ${comes}`}.`;
    if (c.now.length === 0) return comes === null ? "It would have been better to leave that out." : `Without that, ${comes}.`;
    // The card or the helper that was just named is "it".
    const named = !shown && c.now.length === 1 && (c.kind === "other" || c.kind === "more") ? (c.about.length === 1 ? card(c.now[0]!.on, c.about[0]!) : again(c)) : null;
    const it = (x: string): string => (named === null ? x : x.replace(named, "it"));
    // Cards kept in the hand were just counted.
    const both = c.was.length === 0 && c.about.length > 0;
    const instead = c.was.length === 0 ? "" : " instead";
    return comes === null ? `It would have been better to ${it(all(c.now, "do", both))}${instead}${goesOn ? ", and go on from there" : ""}.` : `Had you ${it(all(c.now, "done", both))}${instead}${goesOn ? ", and gone on from there" : ""}, ${comes}.`;
  };
  const either = (turns: readonly number[]): string => `Turn ${turns.join(" or turn ")}`;
  const won = (c: Count): string => (c.won === 0 ? "none" : String(c.won));

  return {
    cannot: "This fight can't be played again in this version of the game, so it can't say.",
    atOnce: "This fight was lost before your first turn.",
    /** The fight could still be won from there, and seldom any more from `gone` on: said while the turn is still looked for. */
    couldWin: (from: number, whole: boolean, gone?: number): string => `This fight could still be won ${whole ? "when it began" : `at turn ${from}`}${gone === undefined ? "" : `, and hardly any more at turn ${gone}`}.`,
    /** Under what is known, where the time was over before there was more (look.ts `IN_ALL`). */
    late: {
      turn: "In a minute and a half the game did not find the turn that lost it.",
      change: "In a minute and a half the game did not find what would have won it.",
    },
    /** Said while what to do otherwise in it is still looked for; of two turns the first is named first. */
    turned: (turns: readonly number[]): string => `${either(turns)} decided this fight.`,
    found: (named: readonly number[], b: Better<G>, was: Count, now: Count): readonly string[] => [
      what(named, b),
      other(b),
      `The game played on from there ${times(was.of)}, with the cards to come shuffled anew each time. Your way it won ${won(was)}, the other way ${now.won}.`,
    ],
    /**
     * The player has not won it from where it began, or hardly. That says what was counted, and no more: at the end of a run
     * the strongest player won now and then where this quick one won none of eight (as asked, 2026-12-24).
     */
    began: (from: number, whole: boolean, c: Count): string =>
      `The game could ${c.won === 0 ? "not" : "hardly"} win it from ${whole ? "the start" : `turn ${from}, the first it still has,`} either: it played it ${times(c.of)}, the cards shuffled anew each time, and won ${won(c)}.`,
    /** Said early, while the turns before are still looked at. */
    gone: (turn: number, c: Count): string => `When turn ${turn} began, the game could ${c.won === 0 ? "not win it any more" : "hardly win it any more"}: it played on ${times(c.of)}, the cards shuffled anew each time, and won ${won(c)}.`,
    /**
     * The deciding turn was played well enough: `own` won his way from there, about as many as the player's own way. Where few
     * of them were, it was not the cards after it alone, and that is not said.
     */
    luck: (turn: number, own: Count): string => (own.won * 2 >= own.of ? `You played turn ${turn} well, but bad cards came after it.` : `Turn ${turn} decided this fight, but what you did in it cost you little.`),
    none: (turns: readonly number[]): string => `${either(turns)} decided this fight, but no one thing done otherwise in ${turns.length > 1 ? "them" : "it"} wins much more often.`,
    cost: (f: Fought): string => `On the way here ${f.name} cost you the most: ${f.cost} health.`,
    /** The last turn, where something in the hand would have carried him through it; null where that takes too many words. */
    last: (short: number | null, c: Change<G>, goesOn: boolean): string | null => {
      if (long(c.now) || long(c.was)) return null;
      const how = `${c.now.length === 0 ? `had you not ${all(c.was, "done")}` : `had you ${all(c.now, "done")}${c.was.length === 0 ? "" : " instead"}`}${goesOn ? ", and gone on from there" : ""}`;
      return short === null ? `Your last turn could have been lived through, ${how}.` : `In your last turn you were ${short} health short: ${how}, you would have lived through it.`;
    },
    /** "Show me": what its two ways are called, and what stands beside them, each read by itself. */
    ways: (turn: number, b: Better<G>) => [{ over: "AS YOU PLAYED IT", says: what([turn], b) }, { over: "THE OTHER WAY", says: other(b, true) }] as const,
  };
}
export type Lines<G extends GameShape> = ReturnType<typeof lines<G>>;
