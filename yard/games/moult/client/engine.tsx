// The engine as the browser sees it (packages/shell/src/game.ts `Engine`): the harness's chassis (packages/core) with
// the game's pack (../content/index.ts), and @yard/protocol's names and narration. The session in the shell is the only
// holder of the state; everything here is a function of it. The shell records the run itself, from the setup and the
// action keys (packages/shell/src/session/record.ts), so a game's engine carries no recorder.
//
// The client template (docs/yard/harness/X5-shell.md section 3): a game's T7 copies this folder to
// yard/games/<id>/client/, where every path below reaches the same files. Every file is .tsx so the harness's own
// TypeScript project (harness/tsconfig.json, `**/*.ts`) does not compile it without the DOM.

import type { Action, CardUid, EncounterView, EnemyUid, EventBlock, GameEvent, GameState, LogEntry, Observation, PartView, View } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, actionId, contentHash, continueRetired, createLog, encSim, foldPlayerEvents, gameForRun, legalAction, mechState, modulesOf, newRun, observe, playerEvents, playerView, profileAfterRun, seed, statusTableOf, step, takesBack, variantsOf, withOpenStarted } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Legal, Log, ShellState, Variant } from "../../../packages/shell/src/game.ts";
import type { Fired } from "../../../packages/shell/src/ui/InPlay.tsx";
import { game } from "../content/index.ts";
import { MOULT } from "../mechanics/kinds.ts";
import type { Instead } from "../mechanics/beasts.ts";
import { beastsIn, insteadOf } from "../mechanics/beasts.ts";
import { standsOtherwise } from "../mechanics/beasts/wood.ts";
import { viewOf } from "../mechanics/moult.ts";
import { wordsOver } from "../mechanics/words.ts";
import { struckIn } from "../mechanics/tally.ts";
import type { EndCost } from "../mechanics/ends.ts";
import { costAfter, endCost, seamAfter, wokenIn } from "../mechanics/ends.ts";
import type { CameAt, EventAt } from "../mechanics/road.ts";
import { cameAt, eventAt } from "../mechanics/road.ts";
import type { Kept } from "./shells.ts";
import { shells, shellsKept, withShells } from "./shells.ts";
import { MOULT_KEY } from "./stage/keys.ts";
import { STARTS } from "./starts.ts";
import type { Bare } from "./without.ts";

/** What a cell of the run layer's grid holds: a fight, a find (goods or a lesson), a rest, or the way on. */
export type CellKind = "fight" | "find" | "rest" | "on";

/** A cell of the run layer's grid as it is drawn: what it holds, its glyph and number, its words, its column. */
export type Cell = {
  readonly kind: CellKind;
  readonly glyph: string;
  /** A number drawn in the cell (a rest's heal), or null. */
  readonly n: number | null;
  readonly tip: { readonly title: string; readonly line: string };
  readonly col: number;
};

/** A row of the run layer's grid already dug: the column the player dug through and what that cell held. */
export type Dug = { readonly col: number; readonly what: CellKind };

/**
 * What a view holds before an action: a card picked up, waiting for its target; the rows of the grid dug so far (kept
 * over a reload); a rest just taken, shown on its own page until the next step; how many pictures of the scenes the
 * run plays now the player has gone on from (views.tsx `sceneOver`), none again after each step; and the card in play
 * that did something last in the step replayed, for its plaque to light.
 */
export type Local = { readonly aim: number | null; readonly dug: readonly Dug[]; readonly rest: { readonly heal: number } | null; readonly scene: number; readonly fired: Fired | null; /** What a choice at an event just did to her numbers, until its page is closed (pages/after.tsx). */ readonly came: { readonly was: Purse; readonly is: Purse } | null; /** At the shop, the deck is open to take a card out of (pages/shop.tsx `takesOut`). */ readonly taking: boolean };
export type Purse = Pick<Observation["run"], "hp" | "maxHp" | "gold">;
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | { readonly t: "rested"; readonly heal: number } | { readonly t: "restSeen" } | { readonly t: "scene" } | { readonly t: "walkedOn" } | { readonly t: "taking"; readonly on: boolean };

/** What the views draw from (Slice.model). */
export type Model = {
  /** The newest observation, and the one of the page presented now (a step's first, until a cut). */
  readonly obs: Observation | null;
  readonly shown: Observation | null;
  /** The presented view: the numbers as the replay has folded them so far. */
  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly dug: readonly Dug[];
  readonly rest: { readonly heal: number } | null;
  /** The pictures of the scenes the run plays now that the player has gone on from. */
  readonly scene: number;
  /** The card in play that did something last in the step replayed. */
  readonly fired: Fired | null;
  readonly came: Local["came"];
  readonly taking: boolean;
  readonly shell: ShellState;
};

export type Shape = {
  readonly state: GameState;
  readonly obs: Observation;
  readonly action: Action;
  readonly event: GameEvent;
  readonly view: View;
  readonly profile: Kept;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  /** A cell of the run layer's grid (grid.tsx). */
  readonly place: Cell;
};

const asBlocks = (log: Log<GameEvent>): EventBlock[] => log as unknown as EventBlock[];

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/** The moult, hers to take back and to press through as a play is; and an answer at an event, or a jar bought. */
const isMoult = (a: Action): boolean => a.t === "mech" && a.id === MOULT;
/** What a step showed her. A foe that smells her changes what it means to do as she moults; the page said so before the press (`Tried.climb`), so that is no news. */
const news = (a: Action, log: readonly LogEntry[]): readonly LogEntry[] =>
  isMoult(a) ? log.flatMap((x): readonly LogEntry[] => ("block" in x ? [{ ...x, children: [...news(a, x.children)] }] : x.e === "intent" ? [] : [x])) : log;

/** What a choice at a stop is called on its page, where the chassis has another word for it. */
function nameAtStop(obs: Tried, a: Action, key: string): string | null {
  switch (a.t) {
    case "offDuty": return a.what === "rest" ? "Sleep" : a.what === "study" ? "Upgrade a card" : null;
    case "skipCard": return "Take none";
    case "leaveRelic": return "Leave it";
    case "mech": return [...(obs.event?.choices ?? []), ...(obs.event == null ? [] : [obs.event.leave])].find((c) => c.key === key)?.label ?? null;
    default: return null;
  }
}

/** The player's own steps: a press during their replay ends it; any other replay a press skips. */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

/** A card came off the unseen pile, or the pile was shuffled. */
const drew = (e: GameEvent): boolean => e.e === "shuffled" || (e.e === "cardMoved" && (e.from === "unseen" || e.to === "revealed"));

/** A count one of the game's modules keeps (core `CountDef`: its `counts`), as it stands: one number, or one on each foe by uid. */
export type Count = { readonly id: string; readonly name: string; readonly says: string; readonly of: number | null; readonly n: number | Readonly<Record<number, number>> };

/** One blow and how often it comes. */
export type Blows = { readonly n: number; readonly times: number };

/**
 * What the page adds to the observation. `tries`: what each card played now would leave each foe with, played on a copy:
 * the health of every foe, by action key and foe. `counts`: every count the game's modules declare. `climb`: the fight
 * after a moult now. `otherwise`: the fight as it would stand if she had no Shell on, or, where she has none,
 * had some, and the foes whose move would then be another.
 */
export type Took = { readonly health: number; readonly shell: number };
export type { Heeds };
export type Tried = Observation & { /** The fight as it would stand after this play, or null where it would be over. */ readonly after?: (play: ActionKey) => EncounterView | null; /** What a card in her hand says held over this foe, where there are several. */ readonly over?: (card: number, foe: number) => string | null; /** Her hand as it would read without some of her relics (without.ts). */ readonly bare?: Bare; /** Of a card that strikes a foe more than once with the same blow: how hard, and how many times. */ readonly blows?: Readonly<Record<string, Readonly<Record<number, Blows>>>>; readonly otherwise?: Otherwise | null; /** The health that ending the turn takes from her, now (null) or after one of these: a card with each of its aims, or the moult. Null where she can do none of them. */ readonly ends?: (about: readonly ActionKey[] | null) => EndCost | null; /** The fight and her health as she wakes to them if she ends the turn now, at the worst; null where she does not. */ readonly wakes?: () => Woken | null; readonly tries?: Readonly<Record<string, Readonly<Record<number, number>>>>; /** Where it would leave the ball between her and the Dor: the damage that is then still to go. */ readonly balls?: Readonly<Record<string, number>>; /** The foes it would break the shell of (Perkin Loy climbs into another, and has all of that one's health). */ readonly breaks?: Readonly<Record<string, readonly number[]>>; /** And the Shell each foe would have left. */ readonly shells?: Readonly<Record<string, Readonly<Record<number, number>>>>; /** And the Shell she would then wear. */ readonly wears?: Readonly<Record<string, number>>; /** And what each foe would strike her for on the spot, before Shell. */ readonly answers?: Readonly<Record<string, Readonly<Record<number, number>>>>; /** And what of hers would go to every hit it brings down on her there and then, a foe's or the ceiling's. */ readonly hers?: Readonly<Record<string, Took>>; /** And what a foe hit would do of itself, in a word or two: the Vinegaroon sprays, the Doorhead shuts. */ readonly heeds?: Readonly<Record<string, Heeds>>; readonly counts?: readonly Count[]; readonly climb?: EncounterView | null; /** What a hit now does to a foe in place of harm, in its rule's own words, by foe. */ readonly instead?: Readonly<Record<number, Instead>>; /** While cards are asked for out of the hand: the Shell she gains by giving none, one, two of them and so on. */ readonly given?: readonly number[] | null; /** The event the run stands at (event.tsx). */ readonly event?: EventAt | null; /** What the choice just made at one did, until she walks on. */ readonly came?: CameAt | null };

/**
 * The fight as it would stand if she moulted now, played on a copy: every foe's new intent, what is then coming, and what
 * the cards she holds then say. A card that it would draw is not hers to know yet, and is not in it. Null when she cannot.
 */
function climbOf(state: GameState, now: Observation["screen"]): EncounterView | null {
  if (now.view !== "encounter") return null;
  const g = played(state);
  const l = legalAction(g, state, MOULT_KEY);
  if (l === null) return null;
  const r = step(g, state, l.action);
  if (!r.ok) return null;
  const after = observe(g, r.state).screen;
  if (after.view !== "encounter") return null;
  return { ...after, hand: after.hand.filter((c) => now.hand.some((h) => h.uid === c.uid)) };
}

export type Otherwise = { readonly enc: EncounterView; readonly foes: readonly number[] };
/** The moves that would change if she ended her turn the other way, Soft or in Shell: read off a copy where she stands so. */
function otherwiseOf(state: GameState, was: Observation["screen"]): Otherwise | null {
  const g = played(state);
  if (was.view !== "encounter" || was.enemies.every((e) => e.intent === null)) return null;
  const now = observe(g, standsOtherwise(encSim({ game: g, state, log: createLog(false) })).state).screen;
  if (now.view !== "encounter") return null;
  const foes = was.enemies.filter((e) => { const other = now.enemies.find((x) => x.uid === e.uid)?.intent ?? null; return other !== null && e.intent !== null && other.name !== e.intent.name; }).map((e) => e.uid as number);
  return foes.length === 0 ? null : { enc: now, foes };
}

/** The foes a hit does no harm to as things stand, and what it does (mechanics/beasts.ts `insteadOf`). */
function insteadIn(state: GameState): Readonly<Record<number, Instead>> {
  if (state.screen.screen !== "encounter") return {};
  const es = encSim({ game: played(state), state, log: createLog(false) });
  return Object.fromEntries(es.enc.enemies.flatMap((e) => ((says) => (says === null ? [] : [[e.uid as number, says]]))(insteadOf(es, e.uid))));
}

/** The keys of a question asked of the hand ("Stuff in any cards"). */
const ANSWERS = /^(chooseCard:|doneChoosing$)/;

/** The Shell each number of cards given would come to, as far as the question goes: played on copies. */
function givenOf(state: GameState): readonly number[] | null {
  if (state.screen.screen !== "encounter" || state.screen.enc.pending === null) return null;
  const g = played(state), out: number[] = [];
  const shellOf = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.player.block : 0);
  for (let s = state; ; ) {
    const legal = observe(g, s).legal, next = legal.find((l) => l.action.t === "chooseCard"), done = legal.find((l) => l.action.t === "doneChoosing");
    const over = s.screen.screen !== "encounter" || s.screen.enc.pending === null;
    const end = over || done === undefined ? null : step(g, s, done.action);
    out.push(shellOf(end?.ok === true ? end.state : s) - shellOf(state));
    const r = over || next === undefined ? null : step(g, s, next.action);
    if (r === null || !r.ok) return out;
    s = r.state;
  }
}

function countsOf(state: GameState): readonly Count[] {
  if (state.screen.screen !== "encounter") return [];
  const es = encSim({ game: played(state), state, log: createLog(false) });
  return modulesOf(es.game).flatMap((m) => (m.counts ?? []).map((c) => ({ id: c.id, name: c.name, says: c.says, of: c.of ?? null, n: c.read(es, mechState(es, m)) })));
}

/** The blows of a play that strikes one foe more than once, all of them alike, by foe. */
function blowsIn(events: readonly LogEntry[]): Readonly<Record<number, Blows>> {
  const on = new Map<number, number[]>();
  walk(events, (e) => { if (e.e === "hit" && e.target.unit === "enemy") on.set(e.target.uid as number, [...(on.get(e.target.uid as number) ?? []), e.amount]); return false; });
  return Object.fromEntries([...on].flatMap(([uid, all]) => (all.length > 1 && all.every((n) => n === all[0]) ? [[uid, { n: all[0]!, times: all.length }]] : [])));
}

/** What the hits on her in a play take off her. */
function tookIn(events: readonly LogEntry[]): Took {
  let health = 0, shell = 0;
  walk(events, (e) => {
    if (e.e === "hit" && e.target.unit === "player") shell += e.absorbed;
    // What the card itself costs her is a loss and no hit (Skin and All), and is hers to see before she plays it as well.
    if (e.e === "hp" && e.unit.unit === "player" && e.delta < 0) health -= e.delta;
    return false;
  });
  return { health, shell };
}

/** What a foe does of itself as the held card hits it: the sign that stands over it and its number, and the same in words. */
type Heeds = { readonly foe: number; readonly says: string; readonly sign: string; readonly n?: number; readonly times?: number };
const HEEDS: Readonly<Record<string, Pick<Heeds, "says" | "sign">>> = {
  squirts: { says: "Your Shell will not count double", sign: "squirts" }, shuts: { says: "It shuts, and no blow comes", sign: "shutDoor" }, looksAway: { says: "Its next run is not doubled", sign: "courses" }, blowStops: { says: "The blow stops here", sign: "strikesFirst" },
}, STAYS_OPEN = { says: "It stays open", sign: "openDoor" } as const;

/** What struck her as the fight ended in the middle of her turn, by the foe whose rule it was, whether she fell or the last of them did: the fight that keeps count is gone. */
function lastHits(events: readonly LogEntry[]): Readonly<Record<number, number>> {
  const by: Record<number, number> = {};
  let foe: number | undefined;
  walk(events, (e) => {
    if (e.e === "mech") foe = (e.about as { readonly foe?: number } | undefined)?.foe ?? foe;
    if (e.e === "hit" && e.target.unit !== "enemy" && foe !== undefined) by[foe] = (by[foe] ?? 0) + e.amount;
    return false;
  });
  return by;
}

/** `before` is the fight as it stands. What a play leaves is read off its state: a view of it for each card in the hand cost more than all the rest of the page. */
function triesOf(state: GameState, before: Observation): Required<Pick<Tried, "tries" | "breaks" | "blows" | "shells" | "wears" | "answers" | "hers" | "heeds" | "balls">> {
  if (before.screen.view !== "encounter" || state.screen.screen !== "encounter") return { tries: {}, breaks: {}, blows: {}, shells: {}, wears: {}, answers: {}, hers: {}, heeds: {}, balls: {} };
  const g = played(state), had = struckIn(state.screen.enc), foes = before.screen.enemies, open = foes.filter((e) => (e.traits ?? []).some((t) => t.id === "openDoor")).map((e) => e.uid);
  const ball = beastsIn(before.screen)?.ball ?? null, balls: Record<string, number> = {};
  const wears: Record<string, number> = {}, heeds: Record<string, Heeds> = {}, breaks: Record<string, readonly number[]> = {}, out: Record<string, Record<number, number>> = {}, shells: Record<string, Record<number, number>> = {}, blows: Record<string, Readonly<Record<number, Blows>>> = {}, answers: Record<string, Readonly<Record<number, number>>> = {}, hers: Record<string, Took> = {};
  for (const l of before.legal) {
    const climbs = (l.key as string) === MOULT_KEY;
    if (l.action.t !== "play" && !climbs) continue;
    const r = step(g, state, l.action);
    // A play that draws is not told: what comes off the pile is not hers to know yet.
    if (!r.ok || walk(r.events, drew)) continue;
    const dies = r.state.screen.screen !== "encounter" && r.state.run.hp <= 0;
    const back = r.state.screen.screen !== "encounter" ? lastHits(r.events) : Object.fromEntries(Object.entries(struckIn(r.state.screen.enc)).flatMap(([uid, n]) => ((now) => (now > 0 ? [[uid, now]] : []))(n - (had[Number(uid)] ?? 0))));
    answers[l.key as string] = back;
    const took = tookIn(r.events);
    // What a moult leaves is `climb`'s to say, but for the foe an old shell is thrown at.
    if (climbs && viewOf(before.screen)?.moult.hurls === undefined) continue;
    const left = r.state.screen.screen === "encounter" ? r.state.screen.enc.enemies : dies ? state.screen.enc.enemies : [];
    blows[l.key as string] = blowsIn(r.events);
    walk(r.events, (e) => {
      const hit = e.e === "hit" && e.target.unit === "enemy" ? e.target.uid : null;
      if (hit !== null && open.includes(hit) && left.some((x) => x.uid === hit && x.hp > 0)) heeds[l.key as string] ??= { foe: hit, ...STAYS_OPEN };
      // Whose lid the hit shuts or breaks strikes this very turn: what comes is known before the card is let go, and was not (two players, 2026-12-23).
      if (e.e === "mech" && (e.ev === "opens" || e.ev === "shuts")) {
        const { foe } = e.about as { readonly foe: number }, after = observe(g, r.state).screen, hit = after.view === "encounter" ? after.enemies.find((x) => x.uid === foe)?.intent?.parts.find((p) => p.part === "hit") : undefined;
        if (hit?.part === "hit") { heeds[l.key as string] = { foe, says: `${e.ev === "opens" ? "It comes out" : "It shuts itself in"}, and hits for ${hit.perHit}${hit.hits > 1 ? `, ${hit.hits} times,` : ""} this turn`, sign: "hit", n: hit.perHit, ...(hit.hits > 1 ? { times: hit.hits } : {}) }; return false; }
        if (e.ev === "opens") heeds[l.key as string] = { foe, says: "It comes out", sign: "lid" };
      }
      if (e.e === "mech" && e.ev === "ballOnIt") heeds[l.key as string] = { foe: (e.about as { readonly foe: number }).foe, says: `The ball goes over it: ${e.n}`, sign: "ball", n: e.n };
      if (e.e === "mech" && e.ev === "legsOff") heeds[l.key as string] = { foe: (e.about as { readonly foe: number }).foe, says: `Pairs of legs left: ${e.n}`, sign: "pairs", n: e.n };
      if (e.e === "mech" && (e.ev === "loosened" || e.ev === "loosens")) heeds[l.key as string] = { foe: (e.about as { readonly foe: number }).foe, ...(e.ev === "loosens" ? { says: e.n === 1 ? "You get a relic back" : `You get ${e.n} relics back`, sign: "loosens", n: e.n } : { says: `${e.n} more damage and you get a relic back`, sign: "carries", n: e.n }) };
      if (e.e !== "mech" || HEEDS[e.ev] === undefined) return false;
      const { foe } = e.about as { readonly foe: number }, kind = (of: readonly { readonly uid: number; readonly enemy: string }[]): string | undefined => of.find((x) => x.uid === foe)?.enemy;
      // At a floor of its health the number says so itself ("no lower").
      if (e.ev !== "blowStops" || kind(left) !== kind(foes)) heeds[l.key as string] = { foe, ...HEEDS[e.ev]! };
      return false;
    });
    if (r.state.screen.screen === "encounter") wears[l.key as string] = r.state.screen.enc.player.block;
    hers[l.key as string] = took;
    shells[l.key as string] = Object.fromEntries(left.map((e) => [e.uid, e.block]));
    if (r.state.screen.screen === "encounter" && ball !== null) ((after) => { if (after.view === "encounter") balls[l.key as string] = beastsIn(after)?.ball?.n ?? 0; })(observe(g, r.state).screen);
    breaks[l.key as string] = foes.filter((e) => (e.enemy as string).startsWith("loy_") && left.some((x) => x.uid === e.uid && x.enemy !== e.enemy)).map((e) => e.uid);
    out[l.key as string] = Object.fromEntries(foes.map((e) => [e.uid, left.find((x) => x.uid === e.uid)?.hp ?? 0]));
  }
  return { tries: out, breaks, blows, shells, wears, answers, hers, heeds, balls };
}

const played = (state: GameState) => gameForRun(game, state.run);

/** What ending the turn costs her (`Tried.ends`): counted when the page asks, and once, for a count of every card of every hand would be thrown away. */
function endsOf(state: GameState): NonNullable<Tried["ends"]> {
  const g = played(state), told = new Map<ActionKey | null, EndCost | null>();
  const of = (key: ActionKey | null): EndCost | null => {
    if (!told.has(key)) told.set(key, key === null ? endCost(g, state) : costAfter(g, state, key as never));
    return told.get(key) ?? null;
  };
  // A card that could go to several foes, and to none yet: where it matters to which, the turn costs what it does now. "1-27" on
  // End turn was read as her own danger (player 11, 2026-12-24).
  return (about) => {
    if (about === null) return of(null);
    const all = about.flatMap((key) => of(key) ?? []), as = (c: EndCost): string => JSON.stringify([c.least, c.most, c.dies, c.might ?? null, c.shell ?? null]);
    return all.some((c) => as(c) !== as(all[0]!)) ? of(null) : all[0] ?? null;
  };
}

/** The fight as a play would leave it (`Tried.after`): asked of the card she points at, and once. What that card would draw is not hers to know: only the foes' signs are read off it. */
function afterOf(state: GameState): NonNullable<Tried["after"]> {
  const g = played(state), told = new Map<ActionKey, EncounterView | null>();
  return (key) => {
    if (!told.has(key)) {
      const l = legalAction(g, state, key), r = l === null ? null : step(g, state, l.action), after = r?.ok === true ? withSeam(r.state, observe(g, r.state)).screen : null;
      told.set(key, after?.view === "encounter" ? after : null);
    }
    return told.get(key)!;
  };
}

/** What a card in her hand says held over a foe (`Tried.over`): with several there it says in the hand what it would do to one that nothing ails. */
function overOf(state: GameState): NonNullable<Tried["over"]> {
  const g = played(state);
  return (card, foe) => wordsOver(encSim({ game: g, state, log: createLog(false) }), card as CardUid, foe as EnemyUid);
}

/** Her hand as it would read without some of her relics (`Tried.bare`): asked behind the page, and once of each. */
function bareOf(state: GameState): Bare {
  const g = played(state), told = new Map<string, ReturnType<Bare>>();
  return (relics) => {
    const key = relics.join();
    if (!told.has(key)) {
      const { screen } = observe(g, relics.length === 0 ? state : { ...state, run: { ...state.run, relics: state.run.relics.filter((r) => !relics.includes(r)) } });
      told.set(key, new Map(screen.view === "encounter" ? screen.hand.map((c) => [c.uid as number, { text: c.text, cost: c.cost }] as const) : []));
    }
    return told.get(key)!;
  };
}

export type Woken = { readonly enc: EncounterView; readonly hp: number };
/** Her as she wakes if she ends the turn now (`Tried.wakes`): asked when End turn is pointed at, and once. */
function wakesOf(state: GameState): NonNullable<Tried["wakes"]> {
  let told: Woken | null | undefined;
  return () => {
    if (told !== undefined) return told;
    const g = played(state), to = wokenIn(g, state), o = to === null ? null : observe(g, to);
    return (told = o?.screen.view === "encounter" ? { enc: o.screen, hp: o.run.hp } : null);
  };
}

/** The needle over a foe that sews her up as this turn ends has its price beside it: what a moult will then cost her. 2026-12-23: nobody is to learn of the seam by paying for it. */
function withSeam(state: GameState, now: Observation): Observation {
  const { screen } = now, sews = (p: PartView): p is Extract<PartView, { readonly part: "mech" }> => p.part === "mech" && p.ev === "sews";
  if (screen.view !== "encounter" || !screen.enemies.some((e) => e.intent?.parts.some(sews))) return now;
  const n = seamAfter(played(state), state);
  return { ...now, screen: { ...screen, enemies: screen.enemies.map((e) => (e.intent === null ? e : { ...e, intent: { ...e.intent, parts: e.intent.parts.map((p) => (sews(p) ? { ...p, n, text: `${p.text}: ${n > 0 ? `as you stand, a moult next turn costs you ${n} health` : "your next moult costs you 1 health for each Might your Shell gives"}` } : p)) } })) } };
}

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

/** What an event had promised for the fights ahead was "cast" until 2026-12-23, 02:15, and has been "stands" since: a run saved before goes by today's word. */
function inTodaysWords(state: GameState): GameState {
  const mine = state.run.mech?.[MOULT] as { readonly owed?: readonly { readonly what: string }[] } | undefined;
  if (mine?.owed?.some((o) => o.what === "cast") !== true) return state;
  const owed = mine.owed.map((o) => (o.what === "cast" ? { ...o, what: "stands" } : o));
  return { ...state, run: { ...state.run, mech: { ...state.run.mech, [MOULT]: { ...mine, owed } } } } as unknown as GameState;
}

/** For a day the Stag threw her old shell at her (2026-12-24): a fight saved in that very turn has it throw her. */
function withoutTosses(state: GameState): GameState {
  const { screen } = state;
  if (screen.screen !== "encounter" || !screen.enc.enemies.some((e) => (e.intent?.action as string | undefined) === "tosses")) return state;
  const enemies = screen.enc.enemies.map((e) => ((e.intent?.action as string | undefined) === "tosses" ? { ...e, intent: { ...e.intent!, action: actionId("throws") } } : e));
  return { ...state, screen: { ...screen, enc: { ...screen.enc, enemies } } };
}

/** A run begun while she paid with gold: a pearl for every five, and one for what is left over. What lies on a counter she stands at costs a fifth. */
function inPearls(state: GameState): GameState {
  const { run, screen } = state, mine = run.mech?.[MOULT] as { readonly pearls?: true; readonly tally?: { readonly had?: { readonly gold: number } } } | undefined;
  if (mine?.pearls === true) return state;
  const fifth = (n: number): number => Math.round(n / 5), purse = (n: number): number => Math.ceil(n / 5);
  const cheaper = <T extends { readonly price: number; readonly full?: number }>(x: T): T => ({ ...x, price: fifth(x.price), ...(x.full === undefined ? {} : { full: fifth(x.full) }) });
  const { tally } = mine ?? {}, had = tally?.had;
  return {
    ...state,
    run: { ...run, gold: purse(run.gold), mech: { ...run.mech, [MOULT]: { ...mine, pearls: true, ...(had === undefined ? {} : { tally: { ...tally, had: { ...had, gold: purse(had.gold) } } }) } } },
    screen: screen.screen !== "fence" ? screen : { ...screen, stock: { ...screen.stock, cards: screen.stock.cards.map(cheaper), relics: screen.stock.relics.map(cheaper), removalPrice: fifth(screen.stock.removalPrice) } },
  } as unknown as GameState;
}

/** What the chassis logs in words that are not this game's: one pearl counted as many, and a jar that owes her something. */
const OURS: readonly (readonly [RegExp, string])[] = [
  [/\b1 pearls\b/g, "1 pearl"], [/^(.+) no longer owes you one\.$/, "$1 is left behind."], [/^(.+) owes you one\.$/, "And a jar: $1."], [/^You and (.+) are even\.$/, "$1 is used up."],
];
const inOurWords = (line: string): string => OURS.reduce((said, [theirs, ours]) => said.replace(theirs, ours), line);

export const engine: Engine<Shape> = {
  // Not raised as the game grows: a run saved under another number is refused before `migrateSave` is asked.
  schema: SCHEMA,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : VARIANTS.some((v) => v.name === variant) || shells.list.some((d) => d.tuning === variant) ? contentHash(gameForRun(game, { tuning: variant }).content) : null),
  // A run saved by an earlier build goes on where this one can still show it and play it (the game says `anyBuild`): a
  // game changes several times a day while somebody is in the middle of a run.
  migrateSave: (state) => continueRetired(game, inPearls(withoutTosses(inTodaysWords(state as GameState)))),
  variants: VARIANTS,
  deals: shells,
  newRun: (setup, profile) => newRun(game, { seed: seed(setup.seed >>> 0), difficulty: setup.difficulty, profile, ...(setup.variant === null ? {} : { tuning: setup.variant }) }),
  variantOf: (state) => state.run.tuning ?? null,
  starts: STARTS,
  observe: (state) => {
    const g = played(state), now = withSeam(state, observe(g, state));
    return { ...now, ...triesOf(state, now), counts: countsOf(state), climb: climbOf(state, now.screen), given: givenOf(state), instead: insteadIn(state), otherwise: otherwiseOf(state, now.screen), event: eventAt(g, state), came: cameAt(g, state), ends: endsOf(state), wakes: wakesOf(state), bare: bareOf(state), over: overOf(state), after: afterOf(state) } as Observation;
  },
  // END TURN is offered with nothing spent. Spending cards as a turn ends is a mechanic of the chassis's first game, for
  // cards with symbols; the scaffold's cards have none, so a spend changes nothing, and the template draws no control
  // for it (every action offered has its control: packages/shell/gfx/run.ts). A game whose cards spend draws it.
  legal: (obs) => obs.legal.flatMap((l) => (l.action.t === "endTurn" && l.action.payload !== "" ? [] : [{ key: l.key as string as ActionKey, action: l.action }])),
  step: (state, key) => {
    const g = played(state);
    const l = legalAction(g, state, key);
    if (l === null) return { ok: false, reason: "That is no longer possible." };
    const r = step(g, state, l.action);
    if (!r.ok) return { ok: false, reason: "That is no longer possible." };
    return { ok: true, state: r.state, action: l.action, log: r.events };
  },
  present: (state) => playerView(state),
  // The game's own statuses: a fight's start and a foe coming in hold each of them at 0, as the engine gives them (X4c).
  fold: (view, event) => foldPlayerEvents(view, [{ block: "play", label: "", children: [event] }], statusTableOf(game)),
  differ: (a, b) => {
    const keys = (Object.keys(a) as (keyof View)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => playerEvents(asBlocks(log), before, after),
  // A control's words are a player's, never the typed command's ids and arrows (protocol `spokenName`; WORDS.md rule 7).
  name: (obs, key) => {
    const said = spokenName(obs, key as string), a = obs.legal.find((l) => (l.key as string) === key)?.action;
    if (a === undefined) return said;
    if (obs.screen.view !== "encounter") return nameAtStop(obs as Tried, a, key) ?? said.replace(/^Remove (.+) for (\d+)$/, "Take out $1 for $2");
    const jar = a.t === "play" ? obs.screen.rack?.find((r) => r.card.uid === a.card) : undefined;
    // Protocol's `spokenName` knows the deck's cards alone, and calls a jar "a card": Undo's list said so (a player, 2026-12-28).
    if (jar !== undefined) return said.replace(/^Play (?:a card\b)?/, `Use ${said.startsWith("Play a card") ? jar.card.name : ""}`);
    return a.t === "doneChoosing" ? (viewOf(obs.screen)?.goIn === undefined ? "Keep the rest" : "Leave it as it is") : a.t === "chooseCard" ? said.replace(/^Exhaust /, "Stuff in ") : said;
  },
  did: (_, key) => (key === MOULT_KEY ? { do: "moult", did: "moulted", done: "moulted" } : null),
  // The log a player reads says when a turn starts with a rule, not its number.
  narrate: (log, before, after) => narrate(asBlocks(log), before, after, { turns: "rule" }).map(inOurWords),
  own: (action) => OWN.has(action.t) || isMoult(action),
  // In a fight a play that showed nothing; at a stop whatever she chose there, till she sets out for the next one (core `takesBack`).
  undoable: (action, log, before) => takesBack(played(before), before, action, news(action, asBlocks(log))),
  // The cards given to a card that asks for them go back into the hand with it, at one press.
  undoSpan: (keys) => {
    let from = keys.length - 1;
    while (from > 0 && ANSWERS.test(keys[from]!)) from--;
    return { steps: keys.length - from, named: from };
  },
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(asBlocks(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(asBlocks(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  // Each fight, each card played in it and the hero's health, for `pnpm yard runs`: the chassis's events say them. A game
  // with its own fight says them from its own events.
  marks: (log, before) => coreMarks(game, asBlocks(log), before),
  // A run that opens on a fight: no step opens it, so the first observation says it.
  opening: (first) => coreOpening(first),
  seedIfOver: (state) => (state.screen.screen === "over" ? state.run.seed : null),
  profiles: {
    fresh: NEW_PROFILE,
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Kept>;
      return { runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0, coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [], ...shellsKept(r) };
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (profile, state) => withOpenStarted(profile, state.run.coldOpen),
    afterRun: (profile, state) => withShells(profileAfterRun(profile, state), state),
    left: withShells,
  },
  // No `pack`: the state is the pack's and every key is the pack's, so a player of the sim plays this engine as it is
  // (`pnpm full`). An engine that keeps a state or keys of its own (cards placed before they are played) names how the
  // pack's state sits in its own and the keys that make a turn of the pack's (packages/shell/test/bench/engine.tsx).
};
