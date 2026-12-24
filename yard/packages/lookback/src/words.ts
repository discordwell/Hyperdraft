// What is found, in the words of the page (the owner, 2026-12-24: "Say it in the game's words, four lines and no more:
// which turn, what was done, what would have done it, and the two numbers ... One more line if the last turn could have
// been lived through: what it lacked, and what in the hand would have given it"). A step is named by the game's own engine
// (Engine.name, "Lay Pie Throw on carriage 2") and turned here into what was done and what might have been; a game whose
// names do not turn gives its own (`Words`).

import type { GameShape, StateOf } from "../../shell/src/engine.ts";
import type { Fought } from "../../shell/src/lookback/kept.ts";
import { cardLabel, observe } from "../../core/src/index.ts";
import type { Change, Said } from "./changes.ts";
import type { Rules } from "./fight.ts";
import { fightOn, packOf } from "./fight.ts";

/** A step in the three forms it is told in, small and with no stop: "lay X on carriage 2", "laid X on carriage 2" (you did), "laid X on carriage 2" (had you). */
export type Did = { readonly do: string; readonly did: string; readonly done: string };

/** A game's own words for a step its engine's names do not turn into, by its key and its name on the page it was taken on (Engine.name); null for any other. */
export type Words = { readonly step?: (key: string, name: string) => Did | null };

/** The verbs the engines' names begin with, as they are told of a turn gone by. */
const VERBS: Readonly<Record<string, readonly [did: string, done: string]>> = {
  aim: ["aimed", "aimed"],
  burn: ["burned", "burned"],
  choose: ["chose", "chosen"],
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

const listed = (xs: readonly string[]): string => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);
/** Steps one after another, a verb that stays the same said once: "laid X on block 1, Y on block 2 and Z on block 4". */
function stepped(xs: readonly string[]): string {
  const runs: { readonly verb: string; readonly rest: string[] }[] = [];
  for (const x of xs) {
    const at = x.search(/\s|$/), verb = x.slice(0, at), rest = x.slice(at + 1);
    if (runs.at(-1)?.verb === verb) runs.at(-1)!.rest.push(rest);
    else runs.push({ verb, rest: [rest] });
  }
  const said = runs.map((g) => `${g.verb} ${listed(g.rest)}`.trimEnd());
  return said.length > 1 && runs.some((g) => g.rest.length > 1) ? `${said.slice(0, -1).join(", ")}, and ${said.at(-1)!}` : listed(said);
}
/** The same with what is there more than once said once, and how often. */
const eachOnce = (xs: readonly string[], often: (x: string, n: number) => string): readonly string[] => [...new Set(xs)].map((x) => often(x, xs.filter((y) => y === x).length));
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
  // Two of one name are counted: "Hall Miner and Hall Miner" says who fell and not how many.
  if (felled.length > 0) said.push(`${new Set(felled.map((f) => f.name)).size < felled.length ? `${felled.length} of the foes` : listed(felled.map((f) => f.name))} would have fallen that turn`);
  if (now.health - was.health >= WORTH_SAYING) said.push(`you would have kept ${now.health - was.health} more health`);
  const all = (l: Left) => l.foes.reduce((a, f) => a + Math.max(0, f.hp), 0), dealt = all(was) - all(now);
  if (said.length === 0 && dealt >= WORTH_SAYING) said.push(`${was.foes.length === 1 ? was.foes[0]!.name : "the foes"} would have lost ${dealt} more health`);
  return said.length === 0 ? null : listed(said);
}

export function lines<G extends GameShape>(r: Rules<G>, words: Words) {
  const step = (s: Said<G>): Did => {
    const name = r.engine.name(r.engine.observe(s.on), s.key);
    return words.step?.(s.key, name) ?? didOf(name);
  };
  /** A card as the page names it, by its number in the deck. */
  const card = (s: StateOf<G>, uid: number): string => {
    const c = observe(r.game, packOf(r, s)).run.deck.find((x) => (x.uid as number) === uid);
    return c === undefined ? "a card" : cardLabel(c);
  };
  const played = (n: number): string => `The game played on from there ${times(n)}, with the cards to come shuffled anew each time`;
  const all = (steps: readonly Said<G>[], form: keyof Did): string => stepped(eachOnce(steps.map((x) => step(x)[form]), (x, n) => (n === 1 ? x : `${x} ${times(n)}`)));
  const cards = (c: Change<G>): string => listed(eachOnce(c.about.map((uid, i) => card(c.now[i]!.on, uid)), (x, n) => (n === 1 ? x : `${n === 2 ? "two" : n} copies of ${x}`)));

  /** What was done: "Turn 2. You played X on the clerk." */
  const what = (turn: number, c: Change<G>): string => {
    if (c.kind === "order") return `Turn ${turn}. The cards were right, but not their order.`;
    if (c.was.length > SAID_MOST) return `Turn ${turn}. The game played most of it another way.`;
    if (c.was.length > 0) return `Turn ${turn}. You ${all(c.was, "did")}.`;
    return c.about.length > 0 ? `Turn ${turn}. You kept ${cards(c)} in your hand.` : `Turn ${turn}. You did not ${all(c.now, "do")}.`;
  };
  /** What would have done it, and what that turn would have come to. */
  const other = (c: Change<G>, came: string | null, justNamed = true): string => {
    if (c.kind === "order") return `It would have been better to ${stepped(c.now.map((x) => step(x).do))}, in this order${came === null ? "" : `: ${came}`}.`;
    if (c.now.length === 0) return came === null ? "It would have been better to leave that out." : `Without that, ${came}.`;
    // The card that was just named is "it".
    const named = justNamed && c.now.length === 1 && c.about.length === 1 && (c.kind === "other" || c.kind === "more") ? card(c.now[0]!.on, c.about[0]!) : null;
    const it = (x: string): string => (named === null ? x : x.replace(named, "it"));
    const instead = c.was.length === 0 ? "" : " instead";
    return came === null ? `It would have been better to ${it(all(c.now, "do"))}${instead}.` : `Had you ${it(all(c.now, "done"))}${instead}, ${came}.`;
  };

  return {
    cannot: "This fight can't be played again in this version of the game, so it can't say.",
    /** The fight from its start could be won: said while the rest is still looked for. */
    couldWin: (from: number, whole: boolean, c: Count): string => `This fight could still be won ${whole ? "when it began" : `at turn ${from}`}. ${played(c.of)}, and won ${won(c)}.`,
    turned: (turn: number, before: Count, after: Count | null): string => `Most was lost in turn ${turn}. From where it began the game won ${count(before)}${after === null ? "" : `, from where it ended ${count(after)}`}.`,
    found: (turn: number, c: Change<G>, came: string | null, was: Count, now: Count): readonly string[] => [what(turn, c), other(c, came), `${played(was.of)}. Your way it won ${won(was)}, the other way ${now.won}.`],
    /**
     * The player has not won it from where it began, or hardly. That says what was counted, and no more: at the end of a run
     * the strongest player won now and then where this quick one won none of eight (2026-12-24).
     */
    began: (from: number, whole: boolean, c: Count): string =>
      `The game could ${c.won === 0 ? "not" : "hardly"} win it from ${whole ? "the start" : `turn ${from}, the first it still has,`} either: it played it ${times(c.of)}, the cards shuffled anew each time, and won ${won(c)}.`,
    /** Said early, while the turns before are still looked at. */
    gone: (turn: number, c: Count): string => `When turn ${turn} began, the game could ${c.won === 0 ? "not win it any more" : "hardly win it any more"}: it played on ${times(c.of)}, the cards shuffled anew each time, and won ${won(c)}.`,
    /** His own turn won about as often as the player's: what came after it was not in his hands. */
    luck: (c: Count): string => `With that turn just as you played it, and other cards to come, the game ${c.won === 0 ? "" : "still "}won ${count(c)}.`,
    none: "The game tried that turn in other ways, and none of them won much more often.",
    cost: (f: Fought): string => `On the way here ${f.name} cost you the most: ${f.cost} health.`,
    /** The last turn, where something in the hand would have carried him through it. */
    last: (short: number | null, c: Change<G>): string => {
      const how = c.now.length === 0 ? `had you not ${all(c.was, "done")}` : `had you ${all(c.now, "done")}${c.was.length === 0 ? "" : " instead"}`;
      return short === null ? `Your last turn could have been lived through, ${how}.` : `In your last turn you were ${short} health short: ${how}, you would have lived through it.`;
    },
    /** "Show me": what its two ways are called, and what stands beside them, each read by itself. */
    ways: (turn: number, c: Change<G>, came: string | null) => [{ over: "AS YOU PLAYED IT", says: what(turn, c) }, { over: "THE OTHER WAY", says: other(c, came, false) }] as const,
  };
}
export type Lines<G extends GameShape> = ReturnType<typeof lines<G>>;
