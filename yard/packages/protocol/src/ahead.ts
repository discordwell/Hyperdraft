// "try <a command>": what an action would do, said as the step would say it, changing nothing. The engine's own step runs
// on copies drawn from what the player can see (core `publicSample`), up to the next turn's start: one for each kind of
// card that could lie on top of those nobody has seen (core `redrawOtherwise`), a look at the deck answered in each. What
// is said is what comes the same in all of them, so it hangs on no card and no roll that nobody knows; where one of them
// does more, that is said too. A foe whose move is hidden makes none here: what it does comes on top, and that is said
// where one is still there to act. Regression (a test player of Delve!, 2026-12-25): it was said of a foe who had just come
// in, and under a turn that wins the fight.

import type { Action, EventBlock, Game, GameEvent, GameState, LogEntry, Observation } from "@yard/core";
import { SCREEN_SEED, inCommon, legalActions, observe, publicSample, redrawOtherwise, step, waysUnseen } from "@yard/core";
import { actionNames, nameActions, parseCommand, refusedWhy } from "./names.ts";
import { foundOutLater, narrate } from "./narrate.ts";

/** The events short of a new turn. */
function thisTurn(blocks: readonly EventBlock[]): readonly EventBlock[] {
  let over = false;
  const keep = (xs: readonly LogEntry[]): LogEntry[] =>
    xs.flatMap((x): LogEntry[] => {
      if (over) return [];
      if ("children" in x) return [{ ...x, children: keep(x.children) }];
      over = (x as GameEvent).e === "turnStarted";
      return over ? [] : [x];
    });
  return keep(blocks) as EventBlock[];
}

/** The cards of a pile shuffled in a step: nobody knows any more how they lie. */
const shuffledIn = (xs: readonly LogEntry[]): readonly number[] => xs.flatMap((x): readonly number[] => ("children" in x ? shuffledIn(x.children) : x.e === "shuffled" ? x.order : []));

/** Whether something in it is found out only by doing it. */
const findsOut = (xs: readonly LogEntry[]): boolean => xs.some((x) => ("children" in x ? findsOut(x.children) : foundOutLater(x)));

/** One way it could go: its lines, no card named that nobody has seen, whether a foe acted whose move is hidden, and whether it finds something out; or why the engine refuses it. */
type Way = { readonly lines: readonly string[]; readonly hiddenActs: boolean; readonly finds: boolean };

function wayOf(game: Game, state: GameState, obs: Observation, action: Action, way: number): Way | { readonly refused: string } {
  const unseen = state.screen.screen === "encounter" ? new Set(state.screen.enc.piles.unseen.map(Number)) : new Set<number>();
  const hidden = new Set(obs.screen.view === "encounter" ? obs.screen.enemies.filter((e) => e.intentHidden === true).map((e) => e.uid) : []);
  const sample = publicSample(game, state, SCREEN_SEED);
  redrawOtherwise(sample, way);
  const out: string[] = [];
  let [hiddenActs, finds] = [false, false];
  let [at, before, next]: [GameState, Observation, Action | undefined] = [sample, obs, action];
  while (next !== undefined) {
    const r = step(game, at, next, { events: true, betweenTurns: (es) => es.enc.enemies.forEach((e) => {
      if (!hidden.has(e.uid)) return;
      hiddenActs ||= es.enc.outcome === null && !e.justIn && e.hp > 0;
      e.intent = null;
    }) });
    if (!r.ok) return { refused: r.rejected.reason === "illegal" ? (r.rejected.why ?? refusedWhy(next, before) ?? "illegal") : r.rejected.reason };
    const after = observe(game, r.state);
    finds ||= findsOut(thisTurn(r.events));
    out.push(...narrate(thisTurn(r.events), before, after, { unseen, content: game.content, asListed: true }));
    for (const uid of shuffledIn(r.events)) unseen.add(uid);
    [at, before] = [r.state, after];
    // A look at the deck is hers to answer: another card in each way.
    const looks = at.screen.screen === "encounter" && at.screen.enc.pending?.choice.choice === "scryPlace" ? legalActions(game, at) : [];
    next = looks[way % Math.max(1, looks.length)]?.action;
  }
  return { lines: out, hiddenActs, finds };
}

/** What an act of the fight on the screen would do now, a line for each thing; or why the engine refuses it. */
export function aheadOf(game: Game, state: GameState, obs: Observation, action: Action): readonly string[] | { readonly refused: string } {
  const all: Way[] = [];
  for (let way = 0; way < waysUnseen(state); way++) {
    const went = wayOf(game, state, obs, action, way);
    if ("refused" in went) return went;
    all.push(went);
  }
  const ways = all.map((w) => w.lines), sure = inCommon(ways);
  return [
    ...(sure.length === 0 ? [ways.every((w) => w.length === 0) ? "Nothing would change." : "All of it turns on cards you have not seen."] : sure),
    ...(sure.length > 0 && ways.some((w) => w.length > sure.length) ? ["What else comes turns on cards you have not seen."] : []),
    // Regression (a test player of Harrow, 2026-12-25): "Case: foundOut 0."
    ...(all.some((w) => w.finds) ? ["You find out more as you do it, and it can change this."] : []),
    ...(all.some((w) => w.hiddenActs) ? ["A foe whose intent is hidden acts too, and what it does is not told here."] : []),
  ];
}

export function aheadText(game: Game, state: GameState, typed: string): string[] {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") return ["There is no fight on the screen to try it in."];
  const parsed = parseCommand(typed, actionNames(obs), obs, game);
  if (!parsed.ok) return [parsed.error];
  const would = aheadOf(game, state, obs, parsed.legal.action);
  return "refused" in would ? [`rejected: ${would.refused}`] : [`It would go so (nothing has changed): ${nameActions(game, state, [parsed.legal])[0]?.name ?? typed}`, ...would.map((l) => `  ${l}`)];
}
