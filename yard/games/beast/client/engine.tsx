// Beast's engine as the browser sees it (packages/shell/src/game.ts `Engine`): the harness's chassis (packages/core) with
// beast's pack (../content/index.ts) and @yard/protocol's names and narration, as the client template's. The state is
// the pack's own and every key is the pack's (shape.tsx): a fight's turn is cards played one at a time, then one of the
// pack's ends of the turn, `endTurn:press` or `endTurn:hold`, each its own control. The observation is the pack's, with
// the client's reads beside it: the fight's turn (turn.tsx), his block, the heads in his cells, the fight just won, the
// forfeits owed and the fallen on this room's floor. The session in the shell is the only holder of the state, and it
// records the run from the setup and the keys, so `newRun` and `step` are deterministic.
//
// Round 1's engine (the pen, tag beast-v0.5) kept a door of its own beside the pack's state, under schema SCHEMA * 100 +
// 1. Its saves are the pen's game and are refused, not migrated: the pinned shelf build still plays them (LN186).

import type { Action, CardUid, EnemyUid, EventBlock, Game, GameEvent, GameState, LogEntry, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, actionKey, withHand, caseGold, contentHash, continueRetired, createLog, dealTable, dealtAct, encSim, encounterKey, faceOf, foldEvents, gameForRun, goldRange, knownVariant, legalAction, mechFoePuts, newRun, observe, parseDealBook, playerEvents, playerView, profileAfterRun, runBegins, seed, statusTableOf, step, takesBack, variantsOf, withOpenStarted } from "../../../packages/core/src/index.ts";
import { coreMarks, coreOpening, narrate, spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey, Engine, Log, Variant } from "../../../packages/shell/src/game.ts";
import { offeredAs } from "../../../packages/shell/src/game.ts";
import { fallenIn } from "../art/fallen.ts";
import { game } from "../content/index.ts";
import { TROPHIES } from "../content/relics.ts";
import { roomOf, runRow } from "../mechanics/cage/data.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import { famsFilled } from "../mechanics/cage/ops/index.ts";
import { firstPick } from "../mechanics/cage/ops/picks.ts";
import { stepOf } from "../mechanics/cage/steps.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { cellPay, paidHeads } from "../mechanics/cage/value.ts";
import { picksVideo, videosShot, videoView } from "../mechanics/cage/videos.ts";
import { unwished, wishing } from "./video-wish.ts";
import { cageAmounts } from "../mechanics/cage/words.ts";
import type { CageRun, CageState, DareRun } from "../mechanics/types.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import { gameAt, gameOf, runOf } from "./acts.ts";
import { STORY_STARTS } from "./story-starts.ts";
import { GATE_STARTS } from "./gate.ts";
import { POOL_STARTS } from "./try-pool.ts";
import { outOfTheOneFight } from "./older.ts";
import { ROOM_STARTS, TRY_STARTS } from "./try-cards.ts";
import { LOCKER_STARTS } from "./try-lockers.ts";
import { MEET_STARTS } from "./meet.ts";
import { TROPHY_STARTS } from "./try-trophies.ts";
import type { BeastObs, BeastState, BlockCell, CageView, Fallen, Paid, Shape } from "./shape.tsx";
import { wordsNow } from "./card-now.ts";
import { asTaken, byName, toTake, turnFrom, withNone } from "./turn.tsx";

/** The template's tests import these two from here. */
export type { Model, Shape } from "./shape.tsx";

const asBlocks = (log: Log<GameEvent>): EventBlock[] => log as unknown as EventBlock[];

function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/**
 * Undo in a fight (SPEC §6.9; between fights, core's `takesBack`): a play or a hand choice is undoable when its events revealed nothing: no card out of the unseen
 * pile or into `revealed`, no shuffle, no new move of a thing's, no hiding thing found, no card taken at random out of `left` of his hand, no arrival, no new turn, no end of the fight or the run.
 * Regression (2026-12-24): a card aimed at a hiding thing showed its move and could be taken back, and so could one the field answered.
 * A move lost shows nothing, and nor does one it has back.
 * A move its own rule puts in at a card (SCP-096 runs at him once he aims at it) is what the card's preview showed.
 */
const UNDOABLE: ReadonlySet<Action["t"]> = new Set(["play", "chooseCard", "doneChoosing"]);
const PUT_IN: ReadonlySet<string> = new Set(Object.values(game.content.enemies).flatMap((e) => mechFoePuts(game, e.id)?.move ?? []));
/** `named`: the card his own step named. Taken from his draw pile's page, it told him nothing he had not seen there; what lay on Free Samples' page did. */
const reveals = (left: number, named: number | null) => (e: GameEvent): boolean => {
  switch (e.e) {
    case "mech":
      return e.about?.news === true || (e.by === CAGE && (e.ev === "found" || (e.ev === "field" && left > 1)));
    case "cardMoved":
      return (e.from === "unseen" && e.card !== named) || e.to === "revealed";
    case "intent":
      return !e.hesitate && e.again !== true && !PUT_IN.has(e.action);
    case "shuffled":
    case "arrived":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
};

/**
 * Whether a choice at a stop ends in the same state whatever the run's rolls are: then it showed nothing. Core's `takesBack`
 * comes to the same by drawing eight pages, which held every card taken up for 30 ms (2026-12-24); this goes when it asks so itself.
 */
function endsAlike(before: GameState, action: Action): boolean {
  const ends = Array.from({ length: 8 }, (_, k) => {
    const r = step(played(before), { ...before, run: { ...before.run, seed: seed(k + 1) } }, action);
    return r.ok && r.state.screen.screen !== "encounter" ? JSON.stringify({ ...r.state, run: { ...r.state.run, seed: 0 } }) : null;
  });
  return ends[0] !== null && ends.every((x) => x === ends[0]);
}

/** The player's own steps: a press during their replay ends it; any other replay a press skips. */
const OWN: ReadonlySet<Action["t"]> = new Set(["play", "scryPlace", "chooseCard", "doneChoosing"]);

/** The game a state is played against: the pack under the run's tuning (acts.ts `gameOf`). */
const played = gameOf;

const VARIANTS: readonly Variant[] = variantsOf(game).map((v) => ({ name: v.name, title: v.title, isDefault: v.isDefault }));

/** A thing's name for the log, as the cage's own lines and signs give it (words.ts `thingName`): the page of the step on which it has its number, where a twin came or went in between. */
function calledIn(pages: readonly BeastObs[], uid: number): string | null {
  const things = (o: BeastObs): CageView["things"] => (o.screen.view === "encounter" ? (o.screen.mech?.[CAGE] as CageView | undefined)?.things : undefined) ?? [];
  const names = pages.flatMap((o) => things(o).filter((t) => t.uid === uid).map((t) => t.name));
  return names.sort((a, b) => b.length - a.length)[0] ?? null;
}

// ---- the client's reads beside the observation ---------------------------------------------------------------------

/** The plan's row he stands on: the stop's row plus one, the bible's row; 0 off the plan. The fallen's room reads it. */
function planRow(state: GameState): number {
  const map = state.run.map;
  const at = map?.at ?? null;
  const stop = at === null ? undefined : map!.stops.find((x) => x.id === at);
  return stop === undefined ? 0 : stop.row + 1;
}

/**
 * His block (synthesis 5, 12.2): every cell shut in an earlier fight, in order, each with a chalk mark for each row of
 * the run climbed since it was shut, across the acts' seams (ask G2-cell-act), and the hundred (`CageTuning.hundred`,
 * the owner's number, LN7) more for a cell A Hundred Days shut.
 */
function blockOf(state: GameState): BlockCell[] {
  const run = state.run.mech?.[CAGE] as unknown as CageRun | undefined;
  const now = runRow(played(state), state.run);
  const hundred = cageTuning(played(state)).hundred;
  return (run?.cells ?? []).map((c) => ({ heads: c.heads, kinds: [...c.kinds], classes: [...c.classes], days: Math.max(0, now - c.row) + (c.hundred ? hundred : 0), hundred: c.hundred, ...(c.came === undefined ? {} : { came: [...c.came] }), ...(c.with === undefined ? {} : { with: c.with.enemy }) }));
}

/**
 * The heads in his cells (the dress's bell): every cell of his block, and this fight's caught while it runs (the block
 * takes them as the fight closes, `run.close`, so a fight over counts them there once).
 */
function inCellsOf(state: GameState, o: Observation, block: readonly BlockCell[]): number {
  const kept = block.reduce((a, c) => a + c.heads, 0);
  const s = state.screen;
  if (s.screen !== "encounter" || s.enc.outcome !== null || o.screen.view !== "encounter") return kept;
  return kept + ((o.screen.mech?.[CAGE] as unknown as CageView | undefined)?.caged ?? 0);
}

/**
 * How many things each cell shut in this fight holds, in the order shut (the cage's fight state, `cells`): the things a door
 * shut together stand in one cell (table.tsx `cellGroups`). Empty off a fight. Regression (2026-12-24): it was their heads,
 * and a Special Guest counts as two or three, so everybody shut in after one stood in the guest's cell.
 */
function cellSizesOf(state: GameState): readonly number[] {
  return (cageIn(state)?.cells ?? []).map((c) => c.kinds.length);
}

/** The cage's fight state, or null off a fight. */
function cageIn(state: GameState): CageState | null {
  const s = state.screen;
  return s.screen === "encounter" ? ((s.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null) : null;
}

/**
 * The fight just won, by its case id, on the reward page after it (core `run.lastEncounter`); null elsewhere, and on the
 * Lockers' trophy, which follows no fight. Regression (photographs of a whole run, 2026-12-22): the Lockers' page said
 * "BONUS -5 = +-5", the prize money given back at the fight before them.
 */
function wonLastOf(state: GameState, o: Observation): string | null {
  if (o.screen.view !== "reward" || (o.screen.choice.choice === "prizeRelic" && o.screen.opening !== true)) return null;
  const last = state.run.lastEncounter;
  return last !== null && last.result === "victory" ? (last.case as string) : null;
}

/**
 * What the fight just won paid for its cells, on the reward pages after it (not the opening's, which follows the first
 * fight's own): the cells the run's close added, at the end of his block on the run's row he stands on (a won fight adds
 * at least one, and the run's rows only climb), each paid as the cage pays it (value.ts `cellPay`). Absent where none
 * paid. Regression (G2 r2 p0, the looker-rules 1 and the first-timer 8, 2026-12-17): the pay and its reason were told
 * only to a screen reader, and the money rose on the reward page with no word of how much or why.
 */
function paidOf(state: GameState, o: Observation): Paid | undefined {
  if (wonLastOf(state, o) === null || (o.screen.view === "reward" && o.screen.opening === true)) return undefined;
  const block = state.run.mech?.[CAGE] as unknown as CageRun | undefined;
  const cells = block?.cells ?? [];
  const now = runRow(played(state), state.run);
  let at = cells.length;
  while (at > 0 && cells[at - 1]!.row === now) at--;
  const shut = cells.slice(at).map((c) => ({ heads: c.heads, pays: cellPay(c), ...(c.letIn === undefined ? {} : { paid: paidHeads(c) }) }));
  const pay = shut.reduce((n, c) => n + c.pays, 0);
  // A Hard fight's and an act's boss's own pay (core rewards.ts `closeCase`, the pack's `economy.gold`; LN540): the
  // number its close drew from the tier's range (`caseGold`), on the fight's key, as the plan entered it (run/map.ts
  // `travel`: an act's boss by its case alone, any other fight by the act and the day, which the reward pages keep).
  // Regression (A5): this read the range's middle, so a Hard fight that drew 7 said it paid 6, and the money rose by 1
  // more than the page said.
  const g = played(state);
  const last = state.run.lastEncounter!.case;
  const of = g.content.cases[last]?.tier;
  const own = of === "elite" || of === "boss" ? caseGold(g, state.run, of, encounterKey(last, of === "boss" ? null : { act: state.run.act, day: state.run.day })) : 0;
  const tier = (of === "elite" || of === "boss") && own > 0 ? { n: own, of, ...goldRange(g.content.economy, of) } : undefined;
  // Every other coin of the fight. Regression (the first player, shot 0087, 2026-12-22): the page said "+3" while the purse
  // went from 23 to 31, for the room's bonus had paid 5.
  const dares = (state.run.mech?.[DARE] as unknown as DareRun | undefined)?.paid ?? 0;
  const extra = [
    ...(dares === 0 ? [] : [{ name: "Dares won", n: dares, glyph: "dare" as const }]),
    ...(block?.extra ?? []).filter((x) => x.from !== "rung").map((x) => (x.from === "video" ? { name: "Video", n: x.n, glyph: "videos" as const } : x.from === "back" ? { name: "Coughed up by SCP-1779", n: x.n, glyph: "prize" as const } : x.from === "trophy" ? { name: x.by === undefined ? "Trophies" : TROPHIES[x.by].name, n: x.n, glyph: "trophy" as const } : { name: stepOf(g, last)?.name ?? "Bonus", n: x.n, glyph: "liked" as const })),
  ];
  // A one-hand room pays by its signs and no cell's square (mechanics/cage/one-hand.ts).
  if (oneHandOf(g, last) !== null) {
    const signs = (block?.extra ?? []).reduce((n, x) => n + (x.from === "rung" ? x.n : 0), 0);
    return signs === 0 && extra.length === 0 ? undefined : { rungs: true, pay: signs, cells: [], ...(extra.length === 0 ? {} : { extra }) };
  }
  return pay === 0 && tier === undefined && extra.length === 0 ? undefined : { pay, cells: shut, ...(tier === undefined ? {} : { tier }), ...(extra.length === 0 ? {} : { extra }) };
}

/** The video the act is shot as (mechanics/cage/videos.ts), and before he has picked it those he can't pick again: nothing in a run without them. */
function videoOf(state: GameState): Pick<BeastObs, "video" | "shot"> {
  const kept = (state.run.mech?.[CAGE] as unknown as CageRun | undefined) ?? null;
  if (kept?.video !== undefined && picksVideo.menu(state.run, kept).length > 0) return { shot: videosShot(kept.video, state.run.act) };
  const video = videoView(state.run, (state.run.mech?.[CAGE] as unknown as CageRun | undefined) ?? null, cageIn(state), state.screen.screen === "encounter" ? encSim({ game: gameOf(state), state, log: createLog(false) }) : null);
  return video === null ? {} : { video };
}

/** The bonus taken in place of the prize money of the fight just won (`BeastObs.bonusTaken`): the pay the block notes as given back for it (steps.ts). */
function bonusTakenOf(state: GameState, o: Observation): BeastObs["bonusTaken"] {
  if (wonLastOf(state, o) === null) return undefined;
  const back = (state.run.mech?.[CAGE] as unknown as CageRun | undefined)?.extra?.find((x) => x.from === "step" && x.n < 0);
  return back === undefined ? undefined : { name: stepOf(played(state), state.run.lastEncounter!.case)?.name ?? "Bonus", gave: -back.n };
}

/** The fallen on this fight's floor (LN203 to LN208: dress, read by no rule), from the run's seed, the act, the plan's row and the case; none off a fight, nor where somebody waits at the side door (content/hard.ts): it stands where they would lie. */
function fallenOf(state: GameState): readonly Fallen[] {
  const s = state.screen;
  if (s.screen !== "encounter" || (state.run.difficulty === "hard" && played(state).content.cases[s.enc.caseId]!.hardWaves !== undefined)) return [];
  return fallenIn(state.run.seed as number, state.run.act, planRow(state), s.enc.caseId as string);
}

/** The state behind each page seen, for the pages behind its ways on. */
const seen = new WeakMap<BeastObs, GameState>();

/** The numbers the cards of his hand make now (`BeastObs.numbers`), on the thing named where one is. */
function numbersIn(state: GameState, on: number | null = null): NonNullable<BeastObs["numbers"]> {
  if (state.screen.screen !== "encounter") return {};
  const es = encSim({ game: played(state), state, log: createLog(false) });
  return Object.fromEntries(es.enc.piles.hand.map(({ uid }) => [String(uid), cageAmounts(es, uid, on as unknown as EnemyUid | null)] as const).filter(([, all]) => all.length > 0));
}

/** Each page's hand as it reads on each thing he has pointed at on it. */
const pointed = new WeakMap<BeastObs, Map<number, BeastObs>>();

/**
 * The page while he points at a thing: the numbers on the cards he can aim at it are what lands on that one (as asked, 2026-12-24).
 * A card for every loose thing says the same wherever he points, as does one he cannot aim there. Regression (two players,
 * 2026-12-25): over the cage, where such a card is let go, Hello, Everybody! said "every loose thing 2" and landed 4.
 * The page itself with none, with the pointer on himself, and where the hand waits on a choice.
 */
export function pointedAt(o: BeastObs, on: number | null): BeastObs {
  const state = seen.get(o);
  if (on === null || state === undefined || o.screen.view !== "encounter" || o.screen.pending !== null) return o;
  // Regression (2026-12-24): with the pointer on him Hello, Everybody! said that it frightens every loose thing 0.
  if (state.screen.screen !== "encounter" || !state.screen.enc.enemies.some((e) => (e.uid as unknown as number) === on)) return o;
  const known = pointed.get(o) ?? new Map<number, BeastObs>();
  pointed.set(o, known);
  let then = known.get(on);
  if (then === undefined) {
    const there = numbersIn(state, on), numbers = { ...o.numbers }, onThis: string[] = [];
    for (const { action: a } of o.legal) {
      if (a.t !== "play" || (a.target as unknown) !== on) continue;
      const uid = String(a.card);
      delete numbers[uid];
      if (there[uid] !== undefined) numbers[uid] = there[uid]!;
      if (JSON.stringify(there[uid]) !== JSON.stringify(o.numbers?.[uid])) onThis.push(uid);
    }
    const page = { ...o, numbers, onThis };
    then = { ...page, screen: { ...o.screen, hand: o.screen.hand.map((c) => ({ ...c, text: wordsNow(page, c, numbers[String(c.uid)] ?? []) ?? c.text })) } };
    known.set(on, then);
  }
  return then;
}

/** Each page with another card the first of his hand. */
const laid = new WeakMap<BeastObs, Map<number, BeastObs>>();

/**
 * The page with this card laid the first of his hand, where the turn's end goes along it (Butler's Hand Bell; BRIEF 5.182,
 * 2026-12-25): all it says is worked out on the fight as the hand lies then, and its ends name the card (`EndOffer.sends`).
 */
export function laidWith(o: BeastObs, first: number | null): BeastObs {
  const state = seen.get(o);
  if (first === null || state === undefined) return o;
  const known = laid.get(o) ?? new Map<number, BeastObs>();
  laid.set(o, known);
  let then = known.get(first);
  if (then === undefined) {
    const hand = [first as unknown as CardUid], page = observed(withHand(state, hand)), { turn } = page;
    then = turn === null ? page : { ...page, turn: { ...turn, ends: turn.ends.map((e) => ({ ...e, sends: actionKey({ t: "endTurn", payload: e.payload, hand }) as string as ActionKey })) } };
    seen.set(then, seen.get(page)!);
    known.set(first, then);
  }
  return then;
}

/**
 * The pages one press away that hold cards he does not have: the shops behind the ways on from the plan, and in a fight
 * the page of Free Samples in his hand. Each is stepped to only when it is called: the pictures of what stands there are
 * drawn before he comes (cards-next.ts). Nothing is saved or recorded.
 */
export function pagesNext(o: BeastObs): readonly (() => BeastObs | null)[] {
  const state = seen.get(o);
  if (state === undefined) return [];
  const g = played(state), kinds = g.content.map?.kinds, stops = state.run.map?.stops ?? [];
  const lays = (uid: CardUid): boolean => firstPick(faceOf(g, state.run, uid))?.ev.startsWith("pickNew") === true;
  const ways = o.legal.filter(({ action: a }) => (a.t === "travel" ? kinds?.[stops.find((x) => x.id === a.stop)?.kind ?? ""]?.does.does === "fence" : a.t === "play" && lays(a.card)));
  return ways.map((l) => () => {
    const r = step(g, state, l.action);
    return r.ok ? engine.observe(r.state) : null;
  });
}

/** Whoever stands in the room he is in, those who run in later among them, then whoever stands in the rooms he can go to next, by their ids: whose bodies are fetched before he meets them (skin/body/foe-files.ts). Before a run, whoever a first day may open on. */
export function foesNext(o: BeastObs | null): readonly string[] {
  if (o === null || !seen.has(o)) return [...new Set((game.content.acts[0]?.coldOpens ?? []).flatMap((id) => roomOf(game, game.content.cases[id]!)))];
  const { now, ahead } = fightsNext(o);
  return [...new Set([now, ...ahead].flatMap((f) => f?.stand ?? []))];
}

/** A fight by its case, and whoever stands in its room, by their ids, as often as each is there. */
export type Meets = { readonly fight: string; readonly stand: readonly string[] };
/** The fight he is in, and those behind the stops he can go to next: what each is drawn with is fetched before he comes (next.ts). None before a run. */
export function fightsNext(o: BeastObs): { readonly now: Meets | null; readonly ahead: readonly Meets[] } {
  const state = seen.get(o);
  if (state === undefined) return { now: null, ahead: [] };
  const g = played(state), { screen, run: { map } } = state, stops = map?.stops ?? [], at = stops.find((s) => s.id === map?.at);
  const next = at === undefined ? stops.filter((s) => s.row === 0) : stops.filter((s) => at.to.includes(s.id));
  const meets = (id: (typeof stops)[number]["case"] | null): readonly Meets[] => {
    const c = id === null ? undefined : g.content.cases[id];
    return c === undefined ? [] : [{ fight: String(c.id), stand: roomOf(g, c) }];
  };
  return { now: meets(screen.screen === "encounter" ? screen.enc.caseId : null)[0] ?? null, ahead: next.flatMap((s) => meets(map?.dealt?.[s.id] ?? s.case)) };
}

// ---- the engine ------------------------------------------------------------------------------------------------------

/**
 * A run an earlier build saved, on this build's content under its own deal, or null where this build cannot play it on
 * (core's `continueRetired`). Core fills in what the cage did not keep yet; what a family of its card words did not, one
 * level down, is filled in here. Regression (the harness's reader, 2026-12-22): every new build refused the run its player
 * was in the middle of, and of 144 runs of that morning's build 127 lacked a field of a family's. One saved while the last
 * three fights were one goes on in the one it stood in (older.ts).
 */
export function goesOn(saved: GameState): GameState | null {
  const state = outOfTheOneFight(saved);
  const s = state.screen;
  const cage = s.screen === "encounter" ? (s.enc.mech?.[CAGE] as unknown as CageState | undefined) : undefined;
  if (s.screen !== "encounter" || cage?.fam === undefined) return continueRetired(game, state);
  const filled = { ...cage, fam: famsFilled(cage.fam) } as unknown as NonNullable<typeof s.enc.mech>[string];
  return continueRetired(game, { ...state, screen: { ...s, enc: { ...s.enc, mech: { ...s.enc.mech, [CAGE]: filled } } } });
}

/** Each act's last fight as this run was dealt it (core run/deal.ts), in the acts' order: a map says from the first act on how the Doorman comes. */
const bossesDealt = (g: Game, run: GameState["run"]): BeastObs["bosses"] => g.content.acts.map((a) => dealtAct(a, run).boss.fallback);

/** The page's observation of a state; `ahead` as `turnFrom` takes it. */
function observed(state: BeastState, ahead = true): BeastObs {
  const g = played(state);
  const o = observe(g, state);
  const block = blockOf(state);
  const dares = state.run.mech?.[DARE] as unknown as DareRun | undefined;
  const owed = (dares?.owed ?? []).slice();
  const page: BeastObs = { ...o, bosses: bossesDealt(g, state.run), turn: turnFrom(g, state, o, ahead), ...(state.screen.screen === "encounter" ? { out: (state.screen.enc.turnState.out ?? []).map((u) => u as unknown as number) } : {}), block, inCells: inCellsOf(state, o, block), wonLast: wonLastOf(state, o), owed, fallen: fallenOf(state), cellSizes: cellSizesOf(state), ...(cageIn(state) === null ? {} : { hype: cageIn(state)!.hype, numbers: numbersIn(state) }), ...((w) => (w === null ? {} : { withNone: w }))(withNone(g, state)), ...((b) => (b === null ? {} : { byName: b }))(ahead ? byName(g, state, o.legal) : null), ...((t) => (t === null ? {} : { asTaken: t }))(ahead ? asTaken(g, state) : null), ...((n) => (n === null ? {} : { toTake: n }))(toTake(g, state)), ...((p) => (p === undefined ? {} : { paid: p }))(paidOf(state, o)), ...((b) => (b === undefined ? {} : { bonusTaken: b }))(bonusTakenOf(state, o)), ...videoOf(state) };
  seen.set(page, state);
  return page;
}

/** A state's counts as the page gives them, for a check that steps through many: nothing of what each play would do from there. */
export const counted = (state: BeastState): BeastObs => observed(state, false);

/**
 * The run each case was last met in: an act ends on a boss not met yet (core `dealFor`). Regression (2026-12-24): a page
 * opened again forgot them all. One who played while every act had one boss has met those.
 */
function metOf(r: Partial<Profile>): Readonly<Record<string, number>> {
  if (typeof r.met === "object" && r.met !== null) return Object.fromEntries(Object.entries(r.met).filter(([, run]) => typeof run === "number"));
  return typeof r.runsPlayed === "number" && r.runsPlayed > 0 ? Object.fromEntries(game.content.acts.map((a) => [a.boss.fallback, 1])) : {};
}

export const engine: Engine<Shape> = {
  schema: SCHEMA,
  contentHash: (variant) => (variant === null ? contentHash(gameForRun(game, {}).content) : knownVariant(game, variant) === null ? null : contentHash(gameForRun(game, { tuning: variant }).content)),
  variants: VARIANTS,
  deals: dealTable(game),
  starts: { ...STORY_STARTS, ...GATE_STARTS, ...POOL_STARTS, ...TRY_STARTS, ...ROOM_STARTS, ...TROPHY_STARTS, ...MEET_STARTS, ...LOCKER_STARTS },
  migrateSave: (state) => goesOn(state as GameState),
  newRun: (setup, profile) => newRun(game, runOf(setup, profile)),
  begins: (setup, profile) => {
    const { before, log } = runBegins(game, runOf(setup, profile));
    return { before, log: log as unknown as Log<GameEvent> };
  },
  variantOf: (state) => state.run.tuning ?? null,
  observe: (state) => observed(state),
  counted,
  // Every action the pack offers, both ends of the turn among them: `endTurn:press` always in a fight's turn, and
  // `endTurn:hold` while the cage is short (synthesis 2.6), each drawn as its own control (fight.tsx, cage.tsx `Ends`).
  // Regression (unit-1-engine, T7 r10, 2026-12-15): the template's filter kept only the end with payload "", which the
  // cage never offers, so the fight had no end of the turn at all.
  legal: (obs) => obs.legal.map((l) => ({ key: l.key as string as ActionKey, action: l.action })),
  step: (state, key) => {
    const g = played(state);
    const l = legalAction(g, state, key);
    if (l === null) return { ok: false, reason: "That is no longer possible." };
    const r = step(g, state, l.action);
    if (!r.ok) return { ok: false, reason: "That is no longer possible." };
    return { ok: true, state: r.state, action: l.action, log: r.events };
  },
  present: (state) => playerView(state),
  // Beast's statuses: a fight's start and a thing coming in fold with every one of them at 0, as the pack holds them (X4c).
  fold: (view, event) => foldEvents(view, [{ block: "play", label: "", children: [event] }], statusTableOf(game)),
  differ: (a: View, b: View) => {
    const keys = (Object.keys(a) as (keyof View)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
    return keys.length === 0 ? null : `the presented ${keys.join(", ")} differ`;
  },
  shown: (log, before, after) => playerEvents(asBlocks(log), before, after),
  // A control's words are a player's, never the typed command's ids and arrows (protocol `spokenName`; WORDS.md rule 7).
  // Each end of the turn is named by the pack's own `endTurnNames` entry ("End turn: shut the door on two", "End turn:
  // hold the door (take 4)", "End turn: the cage bursts (2 get out)"), which `spokenName` reads, whichever card he has laid first.
  name: (obs, key) => spokenName(obs, offeredAs(key), (uid) => calledIn([obs as BeastObs], uid)),
  // The log a player reads says when a turn starts with a rule, not its number (the owner: "I don't want a timer").
  narrate: (log, before, after) => narrate(asBlocks(log), before, after, { turns: "rule", foeName: (uid) => calledIn([after, before], uid) }),
  own: (action) => OWN.has(action.t),
  // Between fights whatever he chose at a stop, until he sets out for the next one, but for what showed him something he
  // could not know: the next prize, what a gamble came to (asked for so, 2026-12-24).
  undoable: (action, log, before) => (before.screen.screen === "encounter" ? UNDOABLE.has(action.t) && !walk(asBlocks(log), reveals(before.screen.enc.piles.hand.length - (action.t === "play" ? 1 : 0), action.t === "chooseCard" ? action.card : null)) : (action.t !== "travel" && endsAlike(before, action)) || takesBack(played(before), before, action, asBlocks(log))),
  ended: (log) => {
    let out: "won" | "lost" | null = null;
    walk(asBlocks(log), (e) => {
      if (e.e === "runEnded") out = e.result;
      return out !== null;
    });
    return out;
  },
  closesChunk: (log) => walk(asBlocks(log), (e) => e.e === "encounterEnded" || e.e === "day" || e.e === "runEnded"),
  // Each fight, each card played in it and the hero's health, for `pnpm yard runs`: the pack's events say them.
  marks: (log, before) => coreMarks(gameAt(before), asBlocks(log), before),
  // A run opens on a cold open fight: no step opens it, so the first observation says it.
  opening: (first) => coreOpening(first),
  seedIfOver: (state) => (state.screen.screen === "over" ? state.run.seed : null),
  profiles: {
    fresh: wishing(NEW_PROFILE),
    parse: (raw) => {
      const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Profile>;
      return wishing({
        runsPlayed: typeof r.runsPlayed === "number" ? r.runsPlayed : 0,
        coldOpensSeen: Array.isArray(r.coldOpensSeen) ? r.coldOpensSeen : [],
        ...(r.deals === undefined ? {} : { deals: parseDealBook(r.deals) }),
        met: metOf(r),
      }, raw);
    },
    // A cold open counts as seen once started, so abandoning the run for a new one does not deal it again (rule 150).
    started: (profile, state) => withOpenStarted(unwished(profile), state.run.coldOpen),
    afterRun: (profile, state) => profileAfterRun(unwished(profile), state, game),
  },
  // No `pack`: the state is the pack's and every key is the pack's, so a player of the sim plays this engine as it is
  // (`pnpm full`), and the generated sweep enters the pack's states as they are (packages/shell/node/sweep.tsx).
};
