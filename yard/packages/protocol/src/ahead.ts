// "try <a command>": what an action would do, said as the step would say it, changing nothing. The engine's own step runs
// on copies drawn from what the player can see (core `publicSample`), up to the next turn's start: one for each kind of
// card that could lie on top of those nobody has seen (core `redrawOtherwise`), a look at the deck answered in each. What
// is said is what comes the same in all of them, so it hangs on no card and no roll that nobody knows; where one of them
// does more, that is said too. A foe whose move is hidden makes none here: what it does comes on top, and that is said
// where one is still there to act. Regression (a test player of Delve!, 2026-12-25): it was said of a foe who had just come
// in, and under a turn that wins the fight.

import type { Action, EnemyUid, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, StepResult } from "@yard/core";
import { SCREEN_SEED, andList, enemyDef, inCommon, legalActions, observe, publicSample, redrawOtherwise, step, waysUnseen } from "@yard/core";
import type { Told } from "./changes.ts";
import { changesOf, together } from "./changes.ts";
import { actionNames, nameActions, parseCommand, refusedWhy } from "./names.ts";
import { foundOutLater, narrate } from "./narrate.ts";
import { pageOf } from "./page-of.ts";
import type { Page } from "./page.ts";

type Kind = GameEvent["e"];
/** The events that `stays` keeps, each block with those of its own. */
function keeps(blocks: readonly EventBlock[], stays: (e: GameEvent) => boolean): readonly EventBlock[] {
  const keep = (xs: readonly LogEntry[]): LogEntry[] => xs.flatMap((x): LogEntry[] => ("children" in x ? [{ ...x, children: keep(x.children) }] : stays(x) ? [x] : []));
  return keep(blocks) as EventBlock[];
}
/** The events short of a new turn. */
function thisTurn(blocks: readonly EventBlock[]): readonly EventBlock[] {
  let over = false;
  return keeps(blocks, (e) => !(over ||= e.e === "turnStarted"));
}
/** What a fight pays as it is won, some of it before its end is told. */
const PAY: ReadonlySet<Kind> = new Set<Kind>(["gold", "favor", "relic", "piece", "pieceRefused"]);
/** The events of a fight that is won, short of what it pays and of all that comes after it. */
function fought(blocks: readonly EventBlock[]): readonly EventBlock[] {
  let won = false;
  return keeps(blocks, (e) => {
    const stays = !won && !PAY.has(e.e);
    won ||= e.e === "encounterEnded";
    return stays;
  });
}

/** The cards of a pile shuffled in a step: nobody knows any more how they lie. */
const shuffledIn = (xs: readonly LogEntry[]): readonly number[] => xs.flatMap((x): readonly number[] => ("children" in x ? shuffledIn(x.children) : x.e === "shuffled" ? x.order : []));

/** The cards that leave the hand in a step, but for the one that is being played. */
const outOfHand = (xs: readonly LogEntry[]): readonly number[] => xs.flatMap((x): readonly number[] => ("children" in x ? outOfHand(x.children) : x.e === "cardMoved" && x.from === "hand" && x.to !== "resolving" ? [x.card] : []));

/** Whether something in it is found out only by doing it. */
const findsOut = (xs: readonly LogEntry[]): boolean => xs.some((x) => ("children" in x ? findsOut(x.children) : foundOutLater(x)));
/** Whether something of this kind is in it. */
const comesTo = (kind: Kind, xs: readonly LogEntry[]): boolean => xs.some((x) => ("children" in x ? comesTo(kind, x.children) : x.e === kind));

/** Those who are held back from their move. */
const heldBack = (s: GameState): readonly EnemyUid[] => (s.screen.screen === "encounter" ? s.screen.enc.enemies.filter((e) => e.intent?.hesitate === true).map((e) => e.uid) : []);

/** Of a card that does nothing and is used up. Regression (2026-12-26): "Nothing would change." stood under Buffering, which is played to be rid of it. */
const GONE_ALONE = "The card is gone until the fight ends, and nothing else would change.";

/** The page of a state as whoever asks is told it (players screen.ts `pageNow`), for what is another on it after an act. */
export type PageAt = (state: GameState, obs: Observation) => Page;
const plainPage: PageAt = (_, obs) => pageOf(obs, { viewsSaid: true });

/** The fight with everything that is hidden laid in one way, and the page before the act; what is another on that page with no act done, only for the hidden being laid so; and the page that the plainest end of the turn brings. */
type Copy = { readonly state: GameState; readonly page: () => Page; readonly laid: () => readonly string[]; readonly ended: () => Page | null };

/** One way it could go: its lines, no card named that nobody has seen, and those of them that tell the `fight`; what is another on the page `after` it (changes.ts); whether the next turn started; whether the card played is used up; whether a foe acted whose move is hidden, whether it finds something out, and who was held back from a move and is no more. Or why the engine refuses it. */
type Way = { readonly lines: readonly string[]; readonly fight: readonly string[]; readonly changes: readonly string[]; readonly after: Page; readonly over: boolean; readonly gone: boolean; readonly hiddenActs: boolean; readonly finds: boolean; readonly freed: readonly string[] };
type Refused = { readonly refused: string };

/** What an act of the fight on the screen would do now, a line for each thing; or why the engine refuses it. For several acts of one moment, which are tried on the same copies. */
export function aheadIn(game: Game, state: GameState, obs: Observation, pageAt: PageAt = plainPage): (action: Action) => readonly string[] | Refused {
  const known = state.screen.screen === "encounter" ? state.screen.enc.piles.unseen.map(Number) : [];
  const hidden = new Set(obs.screen.view === "encounter" ? obs.screen.enemies.filter((e) => e.intentHidden === true).map((e) => e.uid) : []);
  const plainEnd = obs.legal.flatMap((l) => (l.action.t === "endTurn" ? [l.action] : [])).sort((a, b) => a.payload.length - b.payload.length)[0];
  /** The engine's step, in which a foe whose move is hidden makes none; `acts` is called where one would have. */
  const stepOf = (at: GameState, action: Action, acts: () => void): StepResult =>
    step(game, at, action, { events: true, betweenTurns: (es) => es.enc.enemies.forEach((e) => {
      if (!hidden.has(e.uid)) return;
      if (es.enc.outcome === null && !e.justIn && e.hp > 0) acts();
      e.intent = null;
    }) });
  // The first way has its own page before the act, for what a page has of a thing that nobody can know yet is then the same after it.
  // The others are held against the page that is on the screen, so that "(was 12)" is what stands there.
  let shown: Page | undefined;
  const onScreen = (): Page => (shown ??= pageAt(state, obs));
  const copies = new Map<number, Copy>();
  const copyOf = (way: number): Copy => {
    const had = copies.get(way);
    if (had !== undefined) return had;
    const sample = publicSample(game, state, SCREEN_SEED);
    redrawOtherwise(sample, way);
    // Which move a foe is held back from no page shows, and a card can let it go again: another one in each way. Regression
    // (counted over Santa Claude's runs, 2026-12-26): "now Gives under you 9" of a foe that then slipped for 8.
    if (sample.screen.screen === "encounter") for (const e of sample.screen.enc.enemies) if (e.intent?.hesitate === true) {
      const { actions } = enemyDef(game.content, e.enemy).pattern;
      e.intent = { ...e.intent, action: actions[way % actions.length]!.id };
    }
    let page: Page | undefined, laid: readonly string[] | undefined, ended: Page | null | undefined;
    const pageOfIt = (s: GameState): Page => pageAt(s, observe(game, s));
    const end = (): Page | null => {
      const r = plainEnd === undefined ? undefined : stepOf(sample, plainEnd, () => {});
      return r?.ok === true ? pageOfIt(r.state) : null;
    };
    const copy: Copy = { state: sample, page: () => (way > 0 ? onScreen() : (page ??= pageOfIt(sample))), laid: () => (laid ??= way > 0 ? changesOf(onScreen(), pageOfIt(sample), { lines: [] }) : []), ended: () => (ended === undefined ? (ended = end()) : ended) };
    copies.set(way, copy);
    return copy;
  };

  const wayOf = (action: Action, way: number): Way | Refused => {
    const copy = copyOf(way), unseen = new Set(known), out: string[] = [], fight: string[] = [], left: number[] = [];
    let [over, hiddenActs, finds] = [false, false, false];
    let [at, before, next]: [GameState, Observation, Action | undefined] = [copy.state, obs, action];
    while (next !== undefined) {
      const r = stepOf(at, next, () => (hiddenActs = true));
      if (!r.ok) return { refused: r.rejected.reason === "illegal" ? (r.rejected.why ?? refusedWhy(next, before) ?? "illegal") : r.rejected.reason };
      const after = observe(game, r.state), now = thisTurn(r.events);
      over ||= comesTo("turnStarted", r.events);
      finds ||= findsOut(now);
      left.push(...outOfHand(now));
      const linesOf = (events: readonly EventBlock[]): readonly string[] => narrate(events, before, after, { unseen, content: game.content, asListed: true }), said = linesOf(now);
      out.push(...said);
      fight.push(...(comesTo("encounterEnded", now) ? linesOf(fought(now)) : said));
      for (const uid of shuffledIn(r.events)) unseen.add(uid);
      [at, before] = [r.state, after];
      // A look at the deck is hers to answer: another card in each way.
      const looks = at.screen.screen === "encounter" && at.screen.enc.pending?.choice.choice === "scryPlace" ? legalActions(game, at) : [];
      next = looks[way % Math.max(1, looks.length)]?.action;
    }
    const told: Told = { lines: out, unseen: [...unseen], left, over, ...(action.t === "play" ? { card: action.card } : "payload" in action ? { named: (action.payload.match(/\d+/g) ?? []).map(Number) } : {}) };
    // Every end of the turn brings the next turn with it. This one's own doing is what the plainest would not have brought.
    // What the first way has left of it the others need only have too.
    const ended = over && way === 0 ? copy.ended() : null, anyway = ended === null ? [] : changesOf(copy.page(), ended, told);
    // A foe that was held back from a move nobody sees would have made this another page.
    const after = pageAt(at, before), changes = hiddenActs ? [] : changesOf(copy.page(), after, told).filter((c) => !anyway.includes(c));
    const still = heldBack(at), freed = over || after.at.place !== "fight" ? [] : after.at.foes.filter((f) => heldBack(copy.state).some((uid) => uid === f.id) && !still.some((uid) => uid === f.id)).map((f) => f.name);
    const gone = action.t === "play" && at.screen.screen === "encounter" && at.screen.enc.piles.exhausted.includes(action.card);
    return { lines: out, fight, changes, after, over, gone, hiddenActs, finds, freed };
  };

  return (action) => {
    const all: Way[] = [];
    for (let way = 0; way < waysUnseen(state); way++) {
      const went = wayOf(action, way);
      if ("refused" in went) return went;
      all.push(way > 0 && went.over ? { ...went, changes: went.changes.filter((c) => all[0]!.changes.includes(c)) } : went);
    }
    const lines = inCommon(all.map((w) => w.lines)), changes = all[0]!.changes.filter((c) => all.every((w) => w.changes.includes(c)));
    // One of them does more than that. What is another there with no act done does not count: the page of Santa Claude names
    // who sleeps in the house, and that comes from the seed, so every act seemed to turn on a card (2026-12-26). It takes a page more, so it is asked last.
    const beyond = (w: Way, way: number): boolean => {
      const own = w.changes.filter((c) => !changes.includes(c));
      return own.length > 0 && !own.every((c) => copyOf(way).laid().includes(c));
    };
    // What a won fight pays is rolled and hangs on no card, and whoever wins knows that it pays. Regression (a check of these
    // words, 2026-12-26): "What else comes turns on cards you have not seen" stood under nearly every act that wins a fight.
    const fight = inCommon(all.map((w) => w.fight)), more = all.some((w) => w.fight.length > fight.length) || all.some(beyond);
    const sure = [...lines, ...together(changes, all[0]!.after)], freed = all[0]!.freed, some = freed.length === 0 && more;
    return [
      ...(sure.length > 0 || freed.length > 0 ? sure : [more ? "All of it turns on cards you have not seen." : all.some((w) => w.over) ? "Your turn ends, and nothing is done to you before the next one." : all.every((w) => w.gone) ? GONE_ALONE : "Nothing would change."]),
      ...(freed.length === 0 ? [] : [`${andList(freed)} ${freed.length === 1 ? "makes its move" : "make their moves"} after all. You see which once you have done it.`]),
      ...(sure.length > 0 && some ? ["What else comes turns on cards you have not seen."] : []),
      // Regression (a test player of Harrow, 2026-12-25): "Case: foundOut 0."
      ...(all.some((w) => w.finds) ? ["You find out more as you do it, and it can change this."] : []),
      ...(all.some((w) => w.hiddenActs) ? ["A foe whose intent is hidden acts too, and what it does is not told here."] : []),
    ];
  };
}

/** The same of one act. */
export const aheadOf = (game: Game, state: GameState, obs: Observation, action: Action, pageAt?: PageAt): readonly string[] | Refused => aheadIn(game, state, obs, pageAt)(action);

export function aheadText(game: Game, state: GameState, typed: string, pageAt?: PageAt): string[] {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") return ["There is no fight on the screen to try it in."];
  const parsed = parseCommand(typed, actionNames(obs), obs, game);
  if (!parsed.ok) return [parsed.error];
  const would = aheadOf(game, state, obs, parsed.legal.action, pageAt);
  return "refused" in would ? [`rejected: ${would.refused}`] : [`It would go so (nothing has changed): ${nameActions(game, state, [parsed.legal])[0]?.name ?? typed}`, ...would.map((l) => `  ${l}`)];
}
