// The page a session gives its player, as data (protocol page.ts) and as the text made of it: in full, or brief (card text
// already shown this encounter left out), with the words on it that nobody has told the reader yet (words.ts); or with
// everything, as `show --all` and `show --json` have it.
// Owner, 2026-12-02 (docs/yard/BRIEF.md section 1): automated play is
// fundamental and has to be efficient, so a model reads no screen line twice
// that it does not need.

import * as core from "@yard/core";
import { actionKey, createLog, economyValue, encSim, heroHealthWord, modulesOf, observe, step, wordsOf } from "@yard/core";
import type { CardUid, Game, GameState, Observation, ThingsNow, TurnLeaves } from "@yard/core";
import type { Page, PageAt, PageOptions, Unlisted } from "@yard/protocol";
import { actionNames, aheadIn, aheadText, idOf, leavesOf, leavesTold, nameActions, pageOf, parseCommand, shownCardTexts, tell } from "@yard/protocol";
import type { Shown } from "./store.ts";
import type { PageWords } from "./words.ts";
import { comesUp, namesIn, owesId, saidOf, thingsGiven, wordsIn } from "./words.ts";
import { takenAt, worksOf } from "./works.ts";

// These packages are laid over the build of a game that is live, whose core may be older than these two: their lines are
// left out there. Imported by name, a missing one would stop every command.
const { clearedOtherwise, favorLine, heldOf, intentNow, movesSaid, stopsTold }: Partial<Pick<typeof core, "clearedOtherwise" | "favorLine" | "heldOf" | "intentNow" | "movesSaid" | "stopsTold">> = core;

/** Names the encounter on screen, so the brief form forgets texts when a new one starts. */
export function encounterId(state: GameState): string | null {
  const s = state.screen;
  return s.screen === "encounter" ? `${state.run.act}/${state.run.day}/${s.enc.key}` : null;
}

export type ScreenOptions = {
  /** Card text already shown this encounter is left out. */
  readonly brief?: boolean;
  /** A last line the driver adds. */
  readonly hint?: string;
  /** The game's words (words.ts); null for a game that has no terms, whose statuses keep their notes. */
  readonly page?: PageWords | null;
  /** The lines printed above the screen, whose words are told with the screen's. */
  readonly above?: readonly string[];
  /** The relics, the deck and the piles too, and every word on it again, with the words that those are told in. */
  readonly all?: boolean;
  /** With what each act of a fight would do now: asked for, since a long hand takes seconds. */
  readonly does?: boolean;
};

/** A share of ten thousand, as one says it before "the health". */
const shareSaid = (bps: number): string => ({ 10000: "all", 7500: "three quarters of", 5000: "half" })[bps] ?? `${bps / 100}% of`;

/**
 * What the run tells beside its choice. What each won fight gives back and what the end of an act does, once (`told`), from
 * the first screen after the run's own first choice; and the end of an act once more in each, where the last fight is the
 * next stop: whether to rest before it hangs on that. At a won
 * fight's reward: that the act ends with this choice, and with it what the next one starts with; which fight that is stays
 * the game's to say. And who owes you one for the fight, who is on the page's receipt beside the cards and in the run only
 * once one is taken. Regression (test players of Delve!, 2026-12-25): health came back without a word on why, and acts 2
 * and 3 began on a fight that nobody had seen coming.
 */
function runTells(game: Game, state: GameState, told: readonly string[]): { readonly lines: readonly string[]; readonly ids: readonly string[] } {
  const { screen, legal, run } = observe(game, state);
  if (screen.view === "over" || (screen.view === "reward" && screen.opening === true)) return { lines: [], ids: [] };
  const w = wordsOf(game), { acts } = game.content, next = acts[acts.findIndex((a) => a.act === state.run.act) + 1];
  const heals = economyValue(game, state.run, "healAfterCase"), back = next === undefined ? 0 : (next.healsIn ?? game.content.economy.bossHealMissing)[state.run.difficulty];
  const last = screen.view !== "encounter" && run.map?.stops.some((s) => s.kind === core.LAST_STOP && run.map!.next.includes(s.id)) === true;
  const news = [
    ...(heals > 0 ? [{ ids: [`heals:${heals}`], line: `Each ${w.fight} ${w.passed} heals ${heals}, up to your full ${heroHealthWord(w)}.` }] : []),
    ...(back > 0 ? [{ ids: [`back:${back}`, ...(last ? [`back before the last of act ${state.run.act}`] : [])], line: `As the next act starts you get back ${shareSaid(back)} the ${heroHealthWord(w)} you have lost.` }] : []),
  ].filter((x) => x.ids.some((id) => !told.includes(id)));
  const healed = { lines: news.map((x) => x.line), ids: news.flatMap((x) => x.ids) };
  if (screen.view !== "reward") return healed;
  const choice = legal.find((l) => l.action.t === "skipCard") ?? legal.find((l) => l.action.t === "takeCard");
  const went = choice === undefined ? null : step(game, state, choice.action, { events: false });
  const owing = went?.ok === true ? (observe(game, went.state).run.favors ?? []).filter((f) => run.favors?.some((x) => x.favor === f.favor) !== true) : [];
  const then = went?.ok === true && went.state.run.act !== state.run.act ? went.state : null, gets = then === null ? 0 : then.run.hp - state.run.hp;
  return {
    lines: [
      ...healed.lines,
      ...owing.map((f) => `${f.name} owes you one, whichever you choose: ${favorLine?.(f.text, f.card.symbols) ?? f.text}`),
      ...(then === null ? [] : [`Act ${state.run.act} ends with this choice, and act ${then.run.act} starts${then.screen.screen === "encounter" ? ` at once with a ${w.fight}` : ""}${gets > 0 ? `. You get ${gets} ${heroHealthWord(w)} back as it does` : ""}.`]),
    ],
    ids: [...healed.ids, ...owing.map((f) => owesId(f.favor, state.run.act))],
  };
}

const simOf = (game: Game, state: GameState): core.EncSim => encSim({ game, state, log: createLog(false) });

/**
 * The move of each foe that falls before it can act, or whose fight ends first, with its numbers as they stand. The
 * observation has it as it is written, and so without what the foe's own statuses add. Regression (told.ts beside Last
 * Train's page, 2026-12-26): a Bronc Rider with 14 Strength was told with 9 damage where the page has 23, and who thinks of
 * letting him live reckons with that number.
 */
function struckOf(game: Game, state: GameState, { screen }: Observation): ReadonlyMap<number, string> {
  if (screen.view !== "encounter" || intentNow === undefined) return new Map();
  const es = simOf(game, state);
  return new Map(screen.enemies.flatMap((e) => ((e.intent?.nothing === "falls" || e.intent?.nothing === "closes") && e.intentHidden !== true ? [[e.uid as number, intentNow(es, e.uid)?.text ?? e.intent.text] as const] : [])));
}

/** What each end of the turn leaves when the player next acts, for a game that foretells it (core `EndTurnPayloads.leaves`): of those that lay no card, or of all, by its key. */
function endsLeave(game: Game, state: GameState, { screen, legal }: Observation, all: boolean): ReadonlyMap<string, TurnLeaves> {
  const { endTurn } = game.rules.mechanics.defining;
  if (screen.view !== "encounter" || endTurn?.leaves === undefined) return new Map();
  const es = simOf(game, state);
  return new Map(legal.flatMap(({ key, action }) => {
    if (action.t !== "endTurn") return [];
    const lays = endTurn.cards(action.payload).length > 0, left = lays && !all ? null : endTurn.leaves!(es, action.payload);
    if (left === null) return [];
    // What the next turn starts with is told of the plain ends, and by `try` of the others: it is long, and nearly the same.
    const { opens, ...rest } = left;
    return [[key, lays || opens === undefined ? rest : { ...rest, opens }] as const];
  }));
}

/**
 * What `try` says: what comes as the engine plays it, up to the next turn's start (protocol ahead.ts), and beneath an end of
 * the turn what it leaves when the player next acts. Regression (told.ts beside Last Train's page, 2026-12-26): a carriage
 * works as the turn ends and again as the next one starts, and `try` told half of it, of a Highball that wins the fight.
 */
export function tryText(game: Game, state: GameState, typed: string, book: PageWords | null): readonly string[] {
  const obs = observe(game, state), said = aheadText(game, state, typed, pageNow(game, book)), { screen } = obs;
  const parsed = screen.view === "encounter" ? parseCommand(typed, actionNames(obs), obs, game) : null;
  if (parsed?.ok !== true || parsed.legal.action.t !== "endTurn") return said;
  const left = game.rules.mechanics.defining.endTurn?.leaves?.(simOf(game, state), parsed.legal.action.payload) ?? null, { at, calls } = pageOf(obs);
  return left === null || at.place !== "fight" ? said : [...said, ...leavesTold(leavesOf(left, at.foes), at.foes, calls, true).map((l) => `  ${l}`)];
}

/** Each module's lines about the fight (core mechanic.ts `narrate`), under its id. */
function linesOf(game: Game, state: GameState, { screen }: Observation): Readonly<Record<string, readonly string[]>> {
  if (screen.view !== "encounter") return {};
  const { mech } = screen, es = simOf(game, state);
  return Object.fromEntries(modulesOf(game).flatMap((m) => (m.narrate === undefined || mech?.[m.id] === undefined ? [] : [[m.id, m.narrate(mech[m.id]!, wordsOf(game), es)]])));
}

/** What each module says of single cards and foes as the fight stands (core mechanic.ts `things`). */
function thingsOf(game: Game, state: GameState, { screen }: Observation): readonly ThingsNow[] {
  if (screen.view !== "encounter") return [];
  const { mech } = screen, es = simOf(game, state);
  return modulesOf(game).flatMap((m) => (m.things === undefined || mech?.[m.id] === undefined ? [] : [m.things(mech[m.id]!, es)]));
}

/**
 * What the map says of the stops ahead (core `stopsTold`): with `all` of every one, and else, where the way is chosen, of
 * those you may go to next, of the last one, and of one at whose end a side road holds something, each once. `ids`: what was told.
 */
function thereOf(game: Game, state: GameState, { screen, run: { map } }: Observation, all: boolean, told: readonly string[]): { readonly there: ReadonlyMap<string, string>; readonly ids: readonly string[] } {
  if (map === undefined || stopsTold === undefined || (!all && screen.view !== "board")) return { there: new Map(), ids: [] };
  const id = (stop: string, says: string): string => `stop:${state.run.act}:${stop}:${says}`;
  const near = new Set<string>([...map.next, ...map.stops.filter((s) => s.kind === core.LAST_STOP || s.holds !== undefined).map((s) => s.id)]);
  const there = [...stopsTold(game, state.run, map)].filter(([stop, says]) => all || (near.has(stop) && !told.includes(id(stop, says))));
  return { there: new Map(there), ids: there.map((x) => id(...x)) };
}

/** Why a move is hidden: a relic of yours that hides them all, by its name and its words; else what the game's word for it says. */
function hidesOf(game: Game, { run }: Observation, book: PageWords | null): string | undefined {
  const by = run.relics.find((r) => game.content.relics[r.relic]?.passives.statics.some((s) => s.mod === "hideIntents") === true);
  return by === undefined ? (book?.hides ?? undefined) : `${by.name}: ${by.text}`;
}

/**
 * What a fight takes that its list may leave out: a play or an act that the game reads as it is typed, listed or not (core
 * mechanic.ts `read`); an end of the turn to which more can be added (`search.grow`: without it every one is listed); and
 * any order of the cards for an answer to a look at the pile.
 */
function unlistedIn(game: Game, { screen: s }: Observation): readonly Unlisted[] {
  if (s.view !== "encounter") return [];
  if (s.pending !== null) return s.pending.choice === "scryPlace" && s.pending.take !== 1 ? ["answer"] : [];
  const { plays, acts, endTurn } = game.rules.mechanics.defining;
  return [...(plays?.read === undefined ? [] : ["play" as const]), ...(acts?.read === undefined ? [] : ["act" as const]), ...(endTurn?.read === undefined || endTurn.search.grow === undefined ? [] : ["end" as const])];
}

/**
 * That the hand can be laid another way as the turn ends, where the end goes along it (core mechanic.ts `readsHand`: which
 * card stays, which tools act first), with such ends of this very hand as they are typed. Null where nothing goes by it.
 */
function ownOrder(game: Game, state: GameState, { screen: s, legal }: Observation): string | null {
  const { readsHand } = game.rules.mechanics.defining.endTurn ?? {};
  if (readsHand === undefined || s.view !== "encounter" || s.pending !== null || s.hand.length < 2) return null;
  const es = simOf(game, state), end = legal.flatMap(({ action: a }) => (a.t === "endTurn" && readsHand(es, a.payload) ? [a] : []))[0];
  if (end === undefined) return null;
  const last = s.hand.slice(-2).reverse().map((h) => h.uid as CardUid);
  const [one, both] = nameActions(game, state, [last.slice(0, 1), last].map((hand) => ((action) => ({ key: actionKey(action), action }))({ ...end, hand }))).map((n) => n.name);
  return `You can lay your hand in another order as the turn ends: "${one}" lays that card first, and "${both}" lays both.`;
}

/** What each act would do now, by its id (protocol ahead.ts, the step that `try` takes). */
function doesOf(game: Game, state: GameState, obs: Observation, book: PageWords | null): ReadonlyMap<string, readonly string[]> {
  if (obs.screen.view !== "encounter") return new Map();
  const ahead = aheadIn(game, state, obs, pageNow(game, book));
  return new Map(obs.legal.map(({ key, action }) => [idOf(key), ((would) => ("refused" in would ? [`It would be refused: ${would.refused}`] : would))(ahead(action))]));
}

/** What a page has of a state beside the observation: each game's own lines and rules. */
const besideOf = (game: Game, state: GameState, obs: Observation, book: PageWords | null): PageOptions => ({
  viewsSaid: true,
  wordsTold: book !== null,
  hides: hidesOf(game, obs, book),
  lines: linesOf(game, state, obs),
  things: thingsOf(game, state, obs),
  struck: struckOf(game, state, obs),
  ...(book?.foes == null ? {} : { foesOwn: new Map([...book.foes.of(game, state, obs)].map(([uid, x]) => [uid, x.now])) }),
  ...(movesSaid === undefined ? {} : { moves: movesSaid(game, state) }),
  clearedOtherwise: clearedOtherwise?.(game, state),
});

/** The page that `try` compares before an act and after it: as the screen tells it, with nothing left out for having been told. */
export const pageNow = (game: Game, book: PageWords | null): PageAt => (state, obs) => pageOf(obs, besideOf(game, state, obs, book));

/**
 * The cards that may still be drawn. Whoever saw the others leave the deck knows which these are, and every page shows them
 * by name; one that the fight is played without (core `undealt`) is among them, for no page tells of it.
 */
function toDraw({ screen: s }: GameState): ReadonlySet<number> | undefined {
  return s.screen === "encounter" ? new Set([...s.enc.piles.window, ...s.enc.piles.unseen, ...(s.enc.undealt ?? [])]) : undefined;
}

export const NOTHING_SHOWN: Shown = { encounter: null, texts: [], words: [] };

/** The page after log line `line`, its text, and what was shown updated with what it tells. */
export function sessionScreen(game: Game, state: GameState, line: number, shown: Shown, o: ScreenOptions = {}): { readonly page: Page; readonly text: string; readonly shown: Shown } {
  const obs = observe(game, state), id = encounterId(state), all = o.all === true, book = o.page ?? null, draw = all ? toDraw(state) : undefined;
  const before = shown.encounter === id ? shown.texts : [], was = all ? [] : shown.words;
  const tells = runTells(game, state, was), named = book === null ? [] : thingsGiven(game, state);
  const holds = heldOf?.(game, state.run, obs.screen.view === "encounter" ? simOf(game, state) : undefined) ?? [];
  // A relic tells what it does where it is won, and these too: but a run is not always read from its start.
  const beside = besideOf(game, state, obs, book), here = (beside.things ?? []).flatMap((t) => t.here ?? []).map((says) => ({ id: `here:${id}:${says}`, word: { says } }));
  const held = book === null || all ? [] : [...holds.map((x) => ({ id: `holds:${x.name ?? x.says}`, word: x })), ...here].filter((x) => !was.includes(x.id));
  const stops = thereOf(game, state, obs, all, was), order = book === null || was.includes("hand-order") ? null : ownOrder(game, state, obs);
  const made = pageOf(obs, {
    line,
    all,
    ...beside,
    ...(draw === undefined ? {} : { toDraw: draw }),
    more: unlistedIn(game, obs),
    holds,
    there: stops.there,
    leaves: endsLeave(game, state, obs, all),
    ...(book === null ? {} : { works: worksOf(book, obs), takes: takenAt(game, state, obs) }),
    ...(o.brief === true && id !== null ? { known: new Set(before) } : {}),
  });
  const does = o.does === true ? doesOf(game, state, obs, book) : null;
  const bare: Page = {
    ...made,
    ...(does === null ? {} : { acts: made.acts.map((a) => ((would) => (would === undefined ? a : { ...a, does: would }))(does.get(a.id))) }),
    ...(tells.lines.length === 0 ? {} : { tells: tells.lines }),
    ...(o.hint === undefined ? {} : { hint: o.hint }),
    ...(named.length === 0 ? {} : { named }),
  };
  const none = { words: [], ids: [] }, comes = book === null ? none : comesUp(book, game, state, was);
  const laid = order === null ? [] : [{ id: "hand-order", word: { says: order } }];
  const up = { words: [...[...held, ...laid].map((x) => x.word), ...comes.words], ids: [...[...held, ...laid].map((x) => x.id), ...comes.ids] };
  // Without the heading: its "line" is the log's, and Only Skating has a word Line.
  const read = tell(bare).split("\n").slice(1), names = book === null ? none : namesIn(game, state, read.join("\n"), [...was, ...tells.ids]);
  const own = book === null ? none : wordsIn(book, [...(o.above ?? []), ...read, ...[...up.words, ...names.words].map(saidOf)].join("\n"), was, o.all);
  const words = [...up.words, ...names.words, ...own.words], page: Page = words.length === 0 ? bare : { ...bare, words };
  return {
    page,
    text: tell(page),
    shown: { encounter: id, texts: id === null ? [] : [...new Set([...before, ...shownCardTexts(obs)])], words: [...new Set([...shown.words, ...up.ids, ...names.ids, ...own.ids, ...stops.ids, ...tells.ids])] },
  };
}
