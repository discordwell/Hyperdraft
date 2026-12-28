// The fight's turn as the page reads it (shape.tsx `CageTurn`): the cage and the dares as the pack shows them, each end
// of the turn the pack offers with what its press does, and what each card would do to the cage if played now. Every
// answer is the pack's own: the ends are its legal end-turn actions (cage `endTurn.menu`: `press` always, `hold` while
// the cage is short and holding leaves him alive), an end's offer is core's `endTurnPlan` (the press run on a copy, its
// `mech` events) beside the cage's forecast, and a card's preview is the pack's step of it on a copy, read through the
// cage's own view. What is shown is what happens (synthesis 2.4, 2.6). Reads the state; writes nothing.

import type { CardFace, CardUid, EncSim, EnemyUid, EnemyView, EventBlock, Game, GameEvent, GameState, LegalAction, MechEvent, Observation } from "../../../packages/core/src/index.ts";
import { callWave, cloneState, createLog, encSim, faceNow, forecastTurn, leavesUnplayed, legalActions, listOpen, observe, observeMech, planOf, step } from "../../../packages/core/src/index.ts";
import { spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import type { CageState } from "../mechanics/types.ts";
import { holdsOne } from "../mechanics/cage/deals.ts";
import { asksAt, keptFromSwap, swapsAt } from "../mechanics/cage/index.ts";
import { lightsOf } from "../mechanics/cage/lights.ts";
import { stampedeNow } from "../mechanics/cage/ops/crowd.ts";
import { fieldAhead, fieldStands } from "../mechanics/cage/field.ts";
import { burstOnly, signIn, signsUnseen } from "../mechanics/cage/foes/forecast.ts";
import { hearDoors } from "../mechanics/cage/gate.ts";
import type { DoorsDo } from "../mechanics/cage/gate.ts";
import { shotsAhead } from "../mechanics/cage/moves.ts";
import { READS_USED } from "../mechanics/cage/box.ts";
import { hatWaits } from "../mechanics/cage/trophies.ts";
import { cageOps, ruleCtx } from "../mechanics/cage/data.ts";
import { ALONE, strikesAlone } from "../mechanics/cage/ops/dread.ts";
import { frightIn } from "../mechanics/cage/lands.ts";
import { leftToTake } from "../mechanics/cage/ops/picks.ts";
import { fewerNext } from "../mechanics/cage/ops/turn.ts";
import { endsSaid } from "../mechanics/cage/tells.ts";
import type { MoveShown } from "../mechanics/cage/turn-end.ts";
import { turnEnd } from "../mechanics/cage/turn-end.ts";
import { hornNow } from "../mechanics/cage/words.ts";
import type { Arrival, Asked, BeastObs, Blow, CageThing, CageTurn, CageView, DareView, EndOffer, EndPayload, FoeSign, PlayPreview, RunsAfter, TakenBack, ThingAfter, TurnOf, WithNone, ByName } from "./shape.tsx";
import { dueOf, END_PAYLOADS, handUp, isPairing, lostBy, worksOf, namesAll } from "./shape.tsx";

/** Whether a fight waits on the player's turn: in a fight, not over, not waiting on a choice from the hand, his phase. */
export function waits(state: GameState): boolean {
  const s = state.screen;
  return s.screen === "encounter" && s.enc.outcome === null && s.enc.pending === null && s.enc.phase === "player";
}

/** How many of each stacking mark a thing holds, by the mark's id: Jumpy and the cards' own marks. */
export const stacksOn = (x: CageThing): Readonly<Record<string, number>> => Object.fromEntries([...x.marks.flatMap((m) => (m.id === "spooked" ? [[m.id, m.n ?? 1] as const] : [])), ...x.family.map((m) => [m.id, m.n] as const)]);

const NO_DARE: DareView = { open: [], due: [], mat: false };

/** The cage's own state in a fight (its run-in order), or null off one. */
function cageStateOf(state: GameState): CageState | null {
  const s = state.screen;
  return s.screen === "encounter" ? ((s.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null) : null;
}

/** A module's events of a plan, by module and event, each its number. */
const said = (mech: readonly MechEvent[], by: string, ev: string): number[] => mech.flatMap((m) => (m.by === by && m.ev === ev ? [m.n] : []));

/** What he is shown of each thing's next move, as an end of the turn needs it (mechanics/cage/turn-end.ts `MoveShown`). */
const shownIn = (o: Observation): MoveShown[] =>
  o.screen.view !== "encounter"
    ? []
    : o.screen.enemies.map((e) => ({ uid: e.uid as unknown as number, idle: e.intent === null && e.intentHidden !== true, cuts: (e.intent?.parts ?? []).reduce((n, p) => n + (p.part === "mech" && p.ev === "cut" ? p.n : 0), 0) }));

/** One end of the turn, as its press would play it (mechanics/cage/turn-end.ts), under the pack's key and name for it. Null when the pack does not take this end now. */
export function offerOf(game: Game, state: GameState, o: Observation, l: LegalAction, cage: CageView): EndOffer | null {
  if (l.action.t !== "endTurn" || !(END_PAYLOADS as readonly string[]).includes(l.action.payload)) return null;
  const end = turnEnd(game, state, l.action.payload as EndPayload, cage, shownIn(o)), key = l.key as string as ActionKey;
  // The name as the engine's `name` says it: the disc's words and its tooltip agree.
  return end === null ? null : { ...end, key, name: spokenName(o, key) };
}

/** The ends the pack offers now, `press` first (cage `endTurn.menu`). `now`: what the things' rules do as the turn ends. */
function endsOf(game: Game, state: GameState, o: Observation, cage: CageView, now: Pick<Ahead, "signs" | "held">): EndOffer[] {
  const ends = o.legal.flatMap((l) => {
    const offer = offerOf(game, state, o, l, cage);
    if (offer === null) return [];
    const own = offer.payload === "hold" ? endsSaid(encSim({ game, state, log: createLog(false) }), cage, now.signs, now.held).hold : [];
    return [own.length === 0 ? offer : { ...offer, own }];
  });
  return ends.sort((a, b) => END_PAYLOADS.indexOf(a.payload) - END_PAYLOADS.indexOf(b.payload));
}

/** The words that give a thing, as Fright, all its move would hit for (mechanics/cage/ops/aims.ts). */
const GIVES_BACK: ReadonlySet<string> = new Set(["prizeBack", "scareByBlow"]);

/** A card's face at its tier, or null for Hard's junk, which has none. */
function faceIn(game: Game, state: GameState, card: number): CardFace | null {
  const held = state.run.deck[card as CardUid];
  const def = held === undefined ? undefined : game.content.cards[held.card];
  return def === undefined || def.type === "junk" ? null : held!.tier > 0 ? def.upgraded : def.base;
}

/** The dares that lie open in a fight as the page is shown them. */
const daresIn = (o: Observation): DareView["open"] => (o.screen.view === "encounter" ? ((o.screen.mech?.[DARE] as unknown as DareView | undefined)?.open ?? []) : []);
/** Whether a dare on an empty hand is among them, which every card that leaves his hand changes. */
const onHand = (open: DareView["open"]): boolean => open.some((d) => d.empty !== undefined && d.now === "open");

/** The words that have an end of the turn pay or give Hype (mechanics/cage/ops/show.ts), and the one that scares things as it ends (ops/dread.ts `strikesAlone`). */
const ENDS_HYPE: ReadonlySet<string> = new Set(["hypeByHits", "hypeHolds"]), ENDS_SCARE = "alone";

/**
 * The ends as a card would leave them, once it lies there (`PlayPreview.ends`): those that lose the dare it takes, whose
 * cost stood under END TURN only when the card was down and could not be taken back (a first-time player lost 7 health so,
 * 2026-12-24); those that pay or give Hype by it; and every end of one that changes what the door does, or who runs in as the turn ends, or puts him in the cage;
 * in a room one hand long every end of every card, since the button there says what the turn's end is (cage.tsx `endWords`);
 * of one whose own door judges a dare that lies there (`judged`); and of one that puts a boss's name out, who then makes no move.
 * `moved`: what the door gives what is loose is another then, or each card that leaves his hand is Block he will not have (Oven Mitts, 2026-12-28).
 * `open`: the dares that lie there now. With one on an empty hand among them every card changes the ends, and what that dare's own sign says.
 */
function endsAfter(game: Game, state: GameState, card: number, r: { readonly state: GameState; readonly events: readonly (GameEvent | EventBlock)[] }, open: DareView["open"], next: Ahead, moved: boolean): Pick<PlayPreview, "ends" | "dares"> {
  const face = faceIn(game, state, card), said = face?.effect.flatMap((op) => (op.op === "mech" ? [op.id === DARE ? DARE : op.ev] : [])) ?? [];
  const now = cageStateOf(state), hides = now?.heHides !== true && cageStateOf(r.state)?.heHides === true;
  const after = chosen(game, r).state, dares = open.length === 0 ? [] : daresIn(observe(game, after));
  const lies = onHand(open) || open.some((d, i) => dares[i]?.now !== d.now), dark = now?.air?.off !== true && cageStateOf(r.state)?.air?.off === true;
  const everyEnd = lies || moved || hides || dark || now?.oneHand !== undefined || (face !== null && lightsOf(face).door !== null) || said.includes(ENDS_SCARE);
  if (!everyEnd && !said.some((ev) => ev === DARE || ENDS_HYPE.has(ev))) return {};
  const o = observe(game, after);
  const cage = o.screen.view === "encounter" ? (o.screen.mech?.[CAGE] as unknown as CageView | undefined) : undefined;
  const ends = cage === undefined ? [] : endsOf(game, after, o, cage, next).filter((e) => everyEnd || e.dare.lost.length + e.dare.owed.length > 0 || e.hype.pays + e.hype.gets > 0);
  return { ...(ends.length === 0 ? {} : { ends }), ...(lies ? { dares } : {}) };
}

/**
 * The dares that lay `open` as a play that is over with the fight leaves them, which the dare tells in its order; absent
 * where it does not tell each: those the run's last door loses cost nothing.
 */
function settledIn(open: DareView["open"], events: readonly (GameEvent | EventBlock)[]): Pick<PlayPreview, "dares"> {
  const told = flat(events).flatMap((e) => (e.e === "mech" && e.by === DARE && (e.ev === "won" || e.ev === "lost" || e.ev === "owed") ? [e] : []));
  return open.length === 0 || told.length !== open.length ? {} : { dares: open.map((d, i) => (told[i]!.ev === "won" ? { ...d, now: "won", pays: told[i]!.n } : { ...d, now: "lost" })) };
}

/**
 * The state a play is tried on, and the things whose move it would give away (2026-12-22). A card that turns a thing's
 * move into Fright is tried with each hidden move as one that hits for none, so nothing the page shows before the play
 * tells what he has not seen: those things' numbers are the least the play does (`atLeast`). Under One More Crisp a play
 * is tried with no card left to come up, so holding one never shows that the next is Buffering.
 */
function triedOn(game: Game, state: GameState, card: number, cage: CageView | undefined): { readonly state: GameState; readonly unseen: ReadonlySet<number> } {
  const face = faceIn(game, state, card);
  const unseen = new Set(face?.effect.some((op) => op.op === "mech" && GIVES_BACK.has(op.ev)) === true ? (cage?.things ?? []).filter((x) => x.marks.some((m) => m.id === "hiding")).map((x) => x.uid) : []);
  const blind = holdsOne(game);
  if (unseen.size === 0 && !blind) return { state, unseen };
  const copy = cloneState(state);
  if (blind && copy.screen.screen === "encounter") Object.assign(copy.screen.enc.piles, { window: [], unseen: [], discard: [] });
  if (copy.screen.screen === "encounter") for (const e of copy.screen.enc.enemies) if (unseen.has(e.uid) && e.intent !== null) e.intent = { ...e.intent, hesitate: true };
  return { state: copy, unseen };
}

/** What ending the turn now plays, as core's forecast plays it on a copy: each thing's next move and its statuses as its intent reads them (a move the cage hides is left out), every sign of the things' own rules, the Fright a noise typed again gives each thing (`CageTurn.typed`), the vents give whoever he left alone (`CageTurn.alone`) and the door gives what is loose (`CageTurn.doorGives`), and what it does to the Doorman (`CageTurn.doors`). `held`: the signs of the door he may hold in the press's place, null where he may not. */
type Ahead = { readonly moves: ReadonlyMap<number, Omit<NonNullable<ThingAfter["move"]>, "lost">>; readonly signs: readonly FoeSign[]; readonly typed: Readonly<Record<string, number>>; readonly alone: Readonly<Record<string, number>>; readonly doorGives: Readonly<Record<string, number>>; readonly tramples: Readonly<Record<string, number>>; readonly runs: readonly RunsAfter[]; readonly held: readonly FoeSign[] | null; readonly kept: readonly number[]; readonly doors: DoorsDo | null };

/** Who runs in, in the things' own turn, as a turn's end is told: once one of them has frightened another there, whoever runs in does so for that. */
function hearRuns(): { readonly hear: (e: GameEvent, signs: readonly FoeSign[]) => void; readonly runs: readonly number[] } {
  const runs: number[] = [];
  let frightened = false;
  return {
    runs,
    hear: (e, signs) => {
      if (signs.some((s) => s.kind === "explodes" || s.kind === "shoots")) frightened = true;
      else if (frightened && e.e === "mech" && e.by === CAGE && e.ev === "ran") runs.push(e.about?.foe as unknown as number);
    },
  };
}

/** The door he may hold, played in the press's place: every sign of the things' rules, and who runs in after it. */
function heldAhead(es: EncSim): { readonly signs: readonly FoeSign[]; readonly runs: readonly number[] } {
  const signs: FoeSign[] = [], after = hearRuns(), signOf = signsUnseen();
  forecastTurn(es, {
    payload: "hold",
    listen: (e) => {
      const now = [signOf(e)].filter((s) => s !== null);
      signs.push(...now);
      after.hear(e, now);
    },
  });
  return { signs, runs: after.runs };
}

/** `holds`: he may hold the door, so what only the cage that bursts brings is marked so (mechanics/cage/foes/forecast.ts `burstOnly`). */
function aheadOf(game: Game, state: GameState, holds = false): Ahead {
  const es = encSim({ game, state, log: createLog(false) });
  const signs: FoeSign[] = [], signOf = signsUnseen();
  const typed: Record<string, number> = {};
  const alone: Record<string, number> = {};
  const doorGives: Record<string, number> = {};
  // From a Sound Man's sign, or the vents', until what it scared runs in, all the Fright there is is that one's.
  let into: Record<string, number> | null = null;
  // From the burst that Stampede waits for until what got out is stopped, all the Fright there is is that burst's.
  const tramples: Record<string, number> = {};
  let bursting = false;
  const after = hearRuns();
  const doors = hearDoors(es), now = cageStateOf(state), wild = now !== null && (stampedeNow(now) > 0 || ruleCtx(es).r.baby_monitor);
  const nerve = new Map(es.enc.enemies.map((e) => [e.uid, e.maxHp]));
  const listen = (e: GameEvent): void => {
    doors?.hear(e);
    const now = [signOf(e)].filter((s) => s !== null);
    signs.push(...now);
    after.hear(e, now);
    if (now.length > 0) into = now.at(-1)!.kind === "types" ? typed : null;
    else if (e.e === "mech" && e.by === CAGE && (e.ev === "ran" || e.ev === "shut" || e.ev === "burst")) into = null;
    else if (e.e === "mech" && e.by === CAGE && e.ev === ALONE) into = alone;
    // From Baby Monitor's word until the things' turn, all the Fright there is is the door's.
    else if (e.e === "mech" && e.by === CAGE && e.ev === "trophies:baby_monitor") into = doorGives;
    else if (into === doorGives && e.e === "intent") into = null;
    if (e.e === "mech" && e.by === CAGE && e.ev === "crowd:tramples") bursting = true;
    else if (e.e === "intent") bursting = false;
    else if (bursting && e.e === "hp" && e.unit.unit === "enemy") tramples[String(e.unit.uid)] = (nerve.get(e.unit.uid) ?? 0) - e.after;
    const got = into === null ? null : frightIn(e);
    if (into !== null && got !== null) into[String(got.on)] = (into[String(got.on)] ?? 0) + got.n;
  };
  const turn = forecastTurn(es, now === null || (now.foes === undefined && !strikesAlone(now) && doors === null && !wild) ? {} : { listen });
  const plan = planOf(es, turn);
  const moves = new Map(plan.actors.flatMap((a) => (a.uid === null || a.statuses === null || a.arrival !== null || a.unknown ? [] : [[a.uid as unknown as number, { intent: a.intent, statuses: a.statuses }] as const])));
  // A hand that stays whole says nothing of any one card.
  const hand = es.enc.piles.hand.length;
  const held = holds && now?.foes !== undefined ? heldAhead(es) : null;
  const runs = after.runs.map((uid): RunsAfter => (held === null || held.runs.includes(uid) ? { uid } : { uid, burst: true }));
  return { moves, signs: burstOnly(signs, held?.signs ?? null), typed, alone, doorGives, tramples, runs, held: held?.signs ?? null, kept: turn.kept.length > 1 && turn.kept.length >= hand ? [] : turn.kept.map((u) => u as unknown as number), doors: doors?.said() ?? null };
}

/** The cards a field took from his hand among some events. */
const takenIn = (events: readonly (GameEvent | EventBlock)[]): number => events.reduce((n, e) => n + ("block" in e ? takenIn(e.children) : e.e === "mech" && e.by === CAGE && e.ev === "field" ? e.n : 0), 0);

/** Some events with those of their blocks in their places. */
const flat = (events: readonly (GameEvent | EventBlock)[]): GameEvent[] => events.flatMap((e) => ("block" in e ? flat(e.children) : [e]));

/** What a card whose spare Fright goes on (mechanics/cage/ops/clean.ts `passOn`) had over for each thing, by uid (`ThingAfter.spare`): its own each time, and its noise's too under Newton's Cradle, which says whose and how much. */
function spareIn(events: readonly (GameEvent | EventBlock)[], things: CageView["things"]): Readonly<Record<string, NonNullable<ThingAfter["spare"]>>> {
  const out: { readonly on: number; readonly n: number; readonly to: CageThing | null; readonly whole: boolean }[] = [];
  let on = -1, whole: number | null = null;
  for (const e of flat(events)) {
    on = frightIn(e)?.on ?? on;
    if (e.e !== "mech" || e.by !== CAGE) continue;
    const to = e.about?.foe as unknown as number | undefined;
    if (e.ev === "trophies:newton") [on, whole] = [to!, e.n];
    if (e.ev !== "clean:over" && e.ev !== "clean:spare") continue;
    out.push({ on, n: whole ?? e.n, to: e.ev === "clean:spare" ? null : (things.find((t) => t.uid === to) ?? null), whole: whole !== null });
    whole = null;
  }
  // The one it goes to may have no need of all of it either, and what is over there was over here too.
  const all = out.reduceRight<typeof out>((rest, x) => [{ ...x, n: x.n + (!x.whole && x.to !== null && rest[0]?.on === x.to.uid ? rest[0].n : 0) }, ...rest], []);
  const by: Record<string, NonNullable<ThingAfter["spare"]>> = {};
  for (const { on: uid, n, to } of all) {
    const was = by[String(uid)] ?? { n: 0, to: [] }, old = was.to.find((x) => x.uid === to?.uid)?.n ?? 0;
    by[String(uid)] = { n: was.n + n, to: to === null ? was.to : [...was.to.filter((x) => x.uid !== to.uid), { uid: to.uid, name: to.name, n: old + n }] };
  }
  return by;
}

/**
 * The blow a thing brings down on him as a card is done (`PlayPreview.strikes`), whole as its sign says it and what of it
 * gets past his Block, or null. Exact, as asked (2026-12-24): it is the play's own, so Block the card gives counts.
 */
function strikeIn(events: readonly (GameEvent | EventBlock)[]): NonNullable<PlayPreview["strikes"]> | null {
  const all = flat(events), kinds = all.map((e) => signIn(e)?.kind), at = kinds.findIndex((k) => k === "strikes" || k === "snaps");
  if (at < 0) return null;
  const { foe, n } = signIn(all[at]!)!;
  return { kind: kinds[at] as Blow["kind"], by: foe, n: n ?? 0, left: all.slice(at).reduce((sum, e) => sum + (e.e === "hit" && e.target.unit === "player" ? e.amount - e.absorbed - (e.taken ?? 0) : 0), 0) };
}

/** A play that waits on a choice, with the first there is made for it: what a thing does once the card is done comes after that. */
function chosen(game: Game, r: { readonly state: GameState; readonly events: readonly (GameEvent | EventBlock)[] }): { readonly state: GameState; readonly events: readonly (GameEvent | EventBlock)[] } {
  let { state, events } = r;
  for (let k = 0; k < 12 && state.screen.screen === "encounter" && state.screen.enc.pending !== null; k++) {
    const next = observe(game, state).legal[0];
    const s = next === undefined ? null : step(game, state, next.action, { events: true });
    if (s === null || !s.ok) break;
    state = s.state;
    events = [...events, ...s.events];
  }
  return { state, events };
}

/** Whether a state waits on which card of his hand goes back on his draw pile. */
const putsBack = (state: GameState): boolean => state.screen.screen === "encounter" && state.screen.enc.pending?.choice.choice === "topdeck";

/** Whether a state waits on the page a card opened, with nothing of the card done yet (core engine/pick.ts). */
const opensPage = (state: GameState): boolean => state.screen.screen === "encounter" && leavesUnplayed(state.screen.enc);

/** A card that opens such a page, done with the first card there taken and no more. */
function withOne<R extends { readonly state: GameState; readonly events: readonly (GameEvent | EventBlock)[] }>(game: Game, opened: R): { readonly state: GameState; readonly events: R["events"] } {
  const take = legalActions(game, opened.state).find((l) => l.action.t === "chooseCard");
  const took = take === undefined ? null : step(game, opened.state, take.action, { events: true });
  if (took === null || !took.ok) return opened;
  const left = took.state.screen.screen === "encounter" && listOpen(took.state.screen.enc) !== null ? step(game, took.state, { t: "doneChoosing" }, { events: true }) : null;
  return left === null || !left.ok ? took : { state: left.state, events: [...took.events, ...left.events] };
}

/**
 * What a card that counts the cards used up gives where he picks no more, and with one more, while it waits for his pick
 * (`BeastObs.withNone`): the step itself on a copy. Its face says what it gives with none.
 */
export function withNone(game: Game, state: GameState): WithNone | null {
  const frame = state.screen.screen === "encounter" ? state.screen.enc.pending?.stack.at(-1) : undefined;
  const reads = frame?.effect.slice(frame.next).flatMap((op) => (op.op === "mech" && READS_USED.has(op.ev) ? [op.ev] : []))[0];
  if (reads !== "scareByUsed") return null;
  const on = frame!.ctx.target as unknown as number | null;
  const lands = (events: readonly (GameEvent | EventBlock)[]): number => flat(events).reduce((n, e) => { const got = frightIn(e); return got !== null && got.on === on ? n + got.n : n; }, 0);
  const none = step(game, state, { t: "doneChoosing" }, { events: true });
  return none.ok ? { glyph: "scare", n: lands(none.events), one: lands(withOne(game, { state, events: [] }).events) } : null;
}

/** The cards used up in a fight's state, and his Block. */
const goneAndBlock = (state: GameState): ByName => (state.screen.screen === "encounter" ? { cards: state.screen.enc.piles.exhausted.length, block: state.screen.enc.player.block } : { cards: 0, block: 0 });

/** What picking each card of his hand uses up, and the Block of it, while a card waits for a name (`BeastObs.byName`): each pick stepped on a copy. */
export function byName(game: Game, state: GameState, legal: readonly LegalAction[]): Readonly<Record<number, ByName>> | null {
  const by = state.screen.screen === "encounter" ? state.screen.enc.pending?.choice : undefined;
  if (by?.choice !== "exhaustFromHand" || !namesAll(by.by?.ev)) return null;
  const now = goneAndBlock(state);
  return Object.fromEntries(
    legal.flatMap((l) => {
      if (l.action.t !== "chooseCard") return [];
      const r = step(game, state, l.action);
      if (!r.ok) return [];
      const then = goneAndBlock(r.state);
      return [[l.action.card as unknown as number, { cards: then.cards - now.cards, block: then.block - now.block }] as const];
    }),
  );
}

/** The signs among a play's events, in order, told before it is made. */
const signsIn = (events: readonly (GameEvent | EventBlock)[]): FoeSign[] => ((signOf) => flat(events).flatMap((e) => signOf(e) ?? []))(signsUnseen());

/** What a fight holds after a play, all but its things: the cage's numbers, his Block and his health, and what the turn's end then does. */
const numbersOf = (state: GameState, cage: CageView, ahead: Ahead) => ({
  bars: cage.bars,
  ...(cage.counted === undefined ? {} : { counted: cage.counted }),
  ...(cage.pull === undefined ? {} : { pull: cage.pull }),
  ...(cage.braced === undefined ? {} : { braced: cage.braced }),
  push: cage.push,
  pays: cage.pays,
  ...(cage.oneHand === undefined ? {} : { oneHand: cage.oneHand }),
  ...(cage.offer === undefined ? {} : { offer: cage.offer }),
  door: cage.door,
  ...(cage.stored === undefined ? {} : { stored: cage.stored }),
  block: state.screen.screen === "encounter" ? state.screen.enc.player.block : 0,
  hp: state.run.hp,
  hype: cageStateOf(state)?.hype ?? null,
  noise: cage.noise,
  ...(cage.air === undefined ? {} : { air: cage.air }),
  chalk: (cage as CageView & { readonly chalk?: number }).chalk ?? 0,
  signs: ahead.signs,
  typed: ahead.typed,
  alone: ahead.alone,
  doorGives: ahead.doorGives,
  tramples: ahead.tramples,
  runs: ahead.runs,
  ...(cage.stampede === true ? { stampede: true as const } : {}),
  ...(cage.heHides === true ? { heHides: true as const } : {}),
  kept: ahead.kept,
  doors: ahead.doors,
});
/** Whom a card that swaps two would swap, aimed at this thing (`PlayPreview.swaps`). */
function swapIn(es: EncSim, card: CardUid, target: EnemyUid | null): Pick<PlayPreview, "swaps"> {
  const face = faceNow(es, card), s = cageStateOf(es.state);
  const swaps = target === null || s === null || face === null || !lightsOf(face).swaps ? null : swapsAt(es, s, card, target);
  return swaps === null ? {} : { swaps };
}
/** What each loose thing asks of each card of his hand that pays, and which of them a card that swaps two can't bring in (`CageTurn.asked`). */
function askedIn(es: EncSim): CageTurn["asked"] {
  const s = cageStateOf(es.state);
  if (s === null) return {};
  return Object.fromEntries(es.enc.piles.hand.flatMap(({ uid }) => {
    const face = faceNow(es, uid), lit = face === null ? null : lightsOf(face);
    if (lit === null || !(lit.pays || lit.swaps)) return [];
    const by = es.enc.enemies.flatMap((e): (readonly [string, Asked])[] => {
      const kept = lit.swaps && !s.inCage.includes(e.uid) ? keptFromSwap(es, s, uid, e.uid) : null;
      const a: Asked | null = s.inCage.includes(e.uid) ? null : kept !== null ? { of: kept, price: 0, not: "kept" } : asksAt(es, s, uid, e.uid);
      return a === null ? [] : [[String(e.uid), a]];
    });
    return [[String(uid), Object.fromEntries(by)] as const];
  }));
}
/** The cards played this turn that a play brings back to his hand (`PlayPreview.comesBack`); a card it draws is not told. */
function comesBackIn(game: Game, was: GameState, then: GameState): Pick<PlayPreview, "comesBack"> {
  if (was.screen.screen !== "encounter" || then.screen.screen !== "encounter") return {};
  const { turnState, piles } = was.screen.enc, hand = new Set(then.screen.enc.piles.hand.map((h) => h.uid));
  const back = (turnState.out ?? []).filter((uid, i, all) => all.indexOf(uid) === i && piles.discard.includes(uid) && hand.has(uid));
  if (back.length === 0) return {};
  const es = encSim({ game, state: then, log: createLog(false) });
  return {
    comesBack: back.map((uid) => {
      const { n, hushed } = hornNow(es, uid);
      return { uid: uid as unknown as number, loud: n, ...(hushed === undefined ? {} : { hushed }), ...(then.run.deck[uid]!.tier > was.run.deck[uid]!.tier ? { better: true as const } : {}) };
    }),
  };
}
/** Each card that the page a rehearsal opens would give back, with what it is then: every pick stepped on a copy. */
const eachBack = (game: Game, was: GameState, opened: GameState): readonly { readonly then: GameState; readonly back: TakenBack }[] =>
  legalActions(game, opened).flatMap((l) => {
    const took = l.action.t === "chooseCard" ? step(game, opened, l.action) : null;
    const back = took !== null && took.ok ? comesBackIn(game, was, took.state).comesBack?.[0] : undefined;
    return back === undefined ? [] : [{ then: (took as { readonly state: GameState }).state, back }];
  });
/** The cards a rehearsal's page can give back, in the order he played them, and how many of them he may take. */
function picksIn(game: Game, was: GameState, opened: GameState): Pick<PlayPreview, "comesBack" | "picks"> {
  const picks = toTake(game, opened), out = was.screen.screen === "encounter" ? (was.screen.enc.turnState.out ?? []).map(Number) : [];
  const back = eachBack(game, was, opened).map((x) => x.back).sort((a, b) => out.indexOf(a.uid) - out.indexOf(b.uid));
  return picks === null || back.length === 0 ? {} : { comesBack: back, picks };
}
/** How many cards he can still take off the page that is open (`BeastObs.toTake`). Null with none open, and where no count of them is kept. */
export function toTake(game: Game, state: GameState): number | null {
  const s = cageStateOf(state), ask = state.screen.screen === "encounter" ? listOpen(state.screen.enc) : null;
  return s === null || ask === null ? null : leftToTake(encSim({ game, state, log: createLog(false) }), s, { ev: ask.by.ev, n: ask.n, taken: ask.taken, laid: ask.laid });
}
/** The cards on the page a rehearsal opened, each as it would be in his hand (`BeastObs.asTaken`). Null with no such page open. */
export function asTaken(game: Game, state: GameState): NonNullable<BeastObs["asTaken"]> | null {
  if (state.screen.screen !== "encounter" || listOpen(state.screen.enc) === null) return null;
  const each = eachBack(game, state, state).flatMap(({ then, back }) => {
    const { screen } = observe(game, then), card = screen.view === "encounter" ? screen.hand.find((c) => (c.uid as unknown as number) === back.uid) : undefined;
    return card === undefined ? [] : [[back.uid, { card, back }] as const];
  });
  return each.length === 0 ? null : Object.fromEntries(each);
}
/** What a card takes that is no number of the cage (`PlayPreview.gold`, `fewer`). It comes after the card's choice, so the first there is is made for it. */
function priceIn(game: Game, state: GameState, r: { readonly state: GameState; readonly events: readonly (GameEvent | EventBlock)[] }, face: Pick<CardFace, "effect"> | null): Pick<PlayPreview, "gold" | "fewer"> {
  const asks = face === null ? [] : cageOps(face.effect).filter((o) => o.ev === "giveMoney" || o.ev === "drawFewer");
  if (asks.length === 0) return {};
  const then = chosen(game, r).state, s = cageStateOf(then), fewer = s === null ? 0 : fewerNext(s);
  return { ...(then.run.gold === state.run.gold ? {} : { gold: then.run.gold }), ...(fewer === 0 ? {} : { fewer }) };
}
/** Whom a play lets into the room (`PlayPreview.arrives`): as asked, 2026-12-24, the places where they will stand are lit while the card is held. */
function arrivesIn(was: GameState, then: GameState, cage: CageView): Pick<PlayPreview, "arrives"> {
  if (was.screen.screen !== "encounter" || then.screen.screen !== "encounter") return {};
  const here = new Set(was.screen.enc.enemies.map((e) => e.uid as unknown as number)), now = then.screen.enc.enemies;
  const arrives = cage.things.flatMap((x) => (x.letIn !== true || x.inCage || here.has(x.uid) ? [] : [{ uid: x.uid, enemy: now.find((e) => (e.uid as unknown as number) === x.uid)!.enemy as string, name: x.name, x }]));
  return arrives.length === 0 ? {} : { arrives };
}
/**
 * Who comes in next, each as it will stand there (`CageTurn.comes`): the next wave let in on a copy. Regression (a player's
 * first fight, 2026-12-27): somebody stood in the dark with no plate, and when the last one was behind 24 bars he woke as a
 * second enemy, and the bars were gone.
 */
function comesIn(game: Game, state: GameState): readonly Arrival[] {
  if (state.screen.screen !== "encounter" || !state.screen.enc.waves.some((w) => w.came === 0)) return [];
  const es = encSim({ game, state: cloneState(state), log: createLog(false) }), came = new Set<unknown>(callWave(es));
  const cage = observeMech(es)?.[CAGE] as unknown as CageView | undefined;
  return es.enc.enemies.flatMap((e) => {
    const x = came.has(e.uid) ? cage?.things.find((t) => t.uid === (e.uid as unknown as number)) : undefined;
    return x === undefined ? [] : [{ uid: x.uid, enemy: e.enemy as string, name: x.name, x }];
  });
}
/** Everything shut in so far in a state's fight, by uid. */
const cagedIn = (state: GameState): readonly number[] => (state.screen.screen === "encounter" ? state.screen.enc.defeated.flatMap((d) => (d.caged ?? []) as readonly unknown[] as readonly number[]) : []);
/** Whom a card sends on to his next fight, among a play's events: the one it lands on, whoever steps in front (`PlayPreview.moves`). */
function movesIn(events: readonly (GameEvent | EventBlock)[], to: "loose" | "caged" | null): Pick<PlayPreview, "moves"> {
  const uid = to === null ? undefined : flat(events).flatMap((e) => (e.e === "mech" && e.by === CAGE && e.ev === "crowd:movesOut" && e.about?.foe !== undefined ? [e.about.foe as unknown as number] : []))[0];
  return uid === undefined ? {} : { moves: { uid, caged: to === "caged" } };
}
/** What the cells pay after a play that empties some of them, and which wears the offered cards: by the cells that stand shut now, for they are what the page draws. */
function asTheyStand(was: GameState, left: ReadonlySet<number>, then: CageView): Pick<PlayPreview, "pays" | "offer"> {
  let at = 0, next = 0;
  const all = cagedIn(was);
  const goesOnAs = (cageStateOf(was)?.cells ?? []).map((c) => (all.slice(at, (at += c.kinds.length)).some((u) => left.has(u)) ? next++ : null));
  const { offer } = then;
  return {
    pays: { ...then.pays, shut: [...goesOnAs.map((i) => (i === null ? 0 : then.pays.shut[i]!)), ...then.pays.shut.slice(next)] },
    ...(offer === undefined || offer.on === "cage" ? {} : { offer: { ...offer, on: goesOnAs.indexOf(offer.on) } }),
  };
}
/** What a play makes of the room's bonus (`PlayPreview.bonus`): `then` is how it stands after it. */
const bonusBy = (was: CageView | undefined, then: NonNullable<CageView["step"]>["now"] | undefined): Pick<PlayPreview, "bonus"> =>
  was?.step === undefined || then === undefined || (was.step.now === "lost") === (then === "lost") ? {} : { bonus: then === "lost" ? "lost" : "back" };
/** The steps a thing still has to go in a state, or the cards it still lets pass (`ThingAfter.away`, `lets`). */
const awayIn = (state: GameState | null, uid: number): Pick<ThingAfter, "away" | "lets"> => {
  const foe = state === null ? undefined : cageStateOf(state)?.foes?.[uid as EnemyUid];
  return { ...(foe?.away === undefined ? {} : { away: foe.away }), ...(foe?.lets === undefined ? {} : { lets: foe.lets }) };
};

/**
 * What each legal play would do to the cage (2.4: the push a thing will have is on the screen before the play that
 * pushes it past its nerve): the play stepped on a copy, and the cage's view and his Block after it, with his Hype as
 * the cage holds it and the Stick of Chalk's Fright still waiting. Nothing else of the step is read, so a card that
 * draws shows nothing of what it would draw. A play that ends the fight (the room's last thing locked in) leaves no cage
 * to read, and has no preview.
 * Regression (LN675, the Mac's browser check of the hosted build, 2026-12-20): a card that adds Hype showed none of it,
 * for the preview read Hype off the cage's view, which holds none until a card in the deck reads it.
 */
function previewsOf(game: Game, state: GameState, legal: readonly LegalAction[], now: Ahead): Record<string, PlayPreview> {
  const out: Record<string, PlayPreview> = {};
  const wasIn = new Set(cageStateOf(state)?.inCage ?? []);
  const asIs = observeMech(encSim({ game, state, log: createLog(false) }))?.[CAGE] as unknown as CageView | undefined;
  const seen = asIs === undefined ? undefined : shotsAhead(asIs, now.signs);
  const asks = cageStateOf(state)?.foes !== undefined || fieldStands(encSim({ game, state, log: createLog(false) }));
  const steps = Object.values(cageStateOf(state)?.foes ?? {}).some((f) => f.away !== undefined || f.lets !== undefined);
  const fight = state.screen.screen === "encounter" ? state.screen.enc.key : null;
  const open = daresIn(observe(game, state));
  const es = encSim({ game, state, log: createLog(false) }), was = cageStateOf(state);
  // Newton's Cradle sends every card's spare Fright on; Top Hat draws for the play that leaves his hand empty; Oven Mitts counts the hand as the turn ends.
  const { newton: cradle, oven_mitts: mitts } = ruleCtx(es).r, hat = was !== null && hatWaits(es, was);
  /** What a sign draws of a move, or of why it is lost: its words' reasons (`byThen`, `burst`) change with no number of it changing. */
  const drawn = (i: EnemyView["intent"] | ReturnType<typeof lostBy>): string => JSON.stringify(i, (k, v: unknown) => (k === "byThen" || k === "text" || k === "burst" ? undefined : v));
  for (const l of legal) {
    if (l.action.t !== "play") continue;
    const tried = triedOn(game, state, l.action.card, seen);
    const face = faceIn(game, state, l.action.card) ?? { effect: [] }, lit = lightsOf(face);
    const goesOn = cradle || face.effect.some((op) => op.op === "mech" && op.ev === "passOver");
    const played = step(game, tried.state, l.action, { events: asks || goesOn || hat || lit.moves !== null || open.length > 0 });
    if (!played.ok) continue;
    const moves = movesIn(played.events, lit.moves);
    // A card he puts back on his draw pile changes nothing of what comes after the choice, so the rest of its card is done here too. Regression (a
    // player, 2026-12-28): the cage in dashes said nothing of Triple Dog Dare's noise, which comes after it.
    const opens = opensPage(played.state), r = opens ? withOne(game, played) : putsBack(played.state) ? chosen(game, played) : played;
    // Whoever counts his cards has counted this one once it is done, its choice made too.
    const end = !steps ? null : r.state.screen.screen === "encounter" && r.state.screen.enc.pending !== null ? chosen(game, r) : r;
    const strikes = end === null ? null : strikeIn(end.events);
    // Another fight has begun where the card won this one and it leads on to it (SCP-3125 shut in by a card).
    if (r.state.screen.screen !== "encounter" || r.state.screen.enc.key !== fight) {
      // A last step that ends the run is said before it is taken: the fight as it stands, and the blow. So is what the last door does to his dares.
      const ends = { ...(strikes !== null && r.state.run.hp <= 0 ? { hp: 0, strikes } : {}), ...settledIn(open, r.events) };
      if (Object.keys(ends).length > 0 && seen !== undefined) out[l.key as string] = { ...numbersOf(state, seen, now), ...ends, runsIn: [], shutsIn: [], does: signsIn(r.events), takes: 0, things: Object.fromEntries(seen.things.map((t) => [String(t.uid), { fright: t.fright, panic: t.panic, push: t.push, inCage: t.inCage }])) };
      continue;
    }
    const left = observeMech(encSim({ game, state: r.state, log: createLog(false) }))?.[CAGE] as unknown as CageView | undefined;
    if (left === undefined) continue;
    const next = aheadOf(game, r.state, left.door.hold !== null), cage = shotsAhead(left, next.signs), later = end === null || end === r ? next : aheadOf(game, end.state);
    const does = signsIn(r.events), spare = goesOn ? spareIn(r.events, seen?.things ?? []) : {};
    const walks = new Map(does.flatMap((s) => (s.kind === "walksOut" && "thing" in s.on ? [[s.on.thing, s.n ?? 0] as const] : [])));
    // A card that finds a hider shows its move only once it is played: `now` holds no move of it.
    const moved = (t: CageThing): Pick<ThingAfter, "move"> => {
      const was = now.moves.get(t.uid), then = (t.foe?.away === undefined ? next : later).moves.get(t.uid);
      // One that shoots another and not him shows the same move for both.
      const same = was !== undefined && then !== undefined && drawn(was.intent) === drawn(then.intent) && drawn(lostBy(t)) === drawn(lostBy(seen?.things.find((x) => x.uid === t.uid) ?? null));
      // One that runs in has no move there; one that the card lets out has the sign it would have out there.
      return was === undefined || then === undefined || (t.inCage && !wasIn.has(t.uid)) || same ? {} : { move: { ...then, lost: lostBy(t) } };
    };
    const wild = lit.door === "burst" ? next.tramples : {};
    const hatDraws = flat(r.events).flatMap((e) => (e.e === "mech" && e.by === CAGE && e.ev === "trophies:top_hat" ? [e.n] : []))[0];
    const still = new Set(cagedIn(r.state)), returns = cagedIn(state).filter((u) => !still.has(u));
    out[l.key as string] = {
      ...numbersOf(r.state, cage, next),
      ...(opens ? { opens: true as const, hype: cageStateOf(state)?.hype ?? null } : {}),
      ...(strikes === null ? {} : { hp: end!.state.run.hp, strikes }),
      ...(hatDraws === undefined ? {} : { hat: hatDraws }),
      ...endsAfter(game, state, l.action.card, r, open, next, mitts || JSON.stringify(next.doorGives) !== JSON.stringify(now.doorGives)),
      runsIn: (cageStateOf(r.state)?.inCage ?? []).filter((u) => !wasIn.has(u)),
      // Whoever is off the board then, but the one that moves out (`moves`), and the pins that fall over as the ball runs in (mechanics/cage/foes/king.ts).
      shutsIn: (seen?.things ?? []).map((t) => t.uid).filter((u) => u !== moves.moves?.uid && !cage.things.some((t) => t.uid === u) && !does.some((s) => s.kind === "topples" && "thing" in s.on && s.on.thing === u)),
      ...(returns.length === 0 ? {} : { returns, ...asTheyStand(state, still, cage) }),
      ...moves,
      ...bonusBy(seen, cage.step?.now),
      ...swapIn(encSim({ game, state: tried.state, log: createLog(false) }), l.action.card, l.action.target),
      ...(r.state.screen.enc.piles.hand.some((h) => h.uid === (l.action as { readonly card: CardUid }).card) ? { back: true as const } : {}),
      ...(opens ? picksIn(game, tried.state, played.state) : comesBackIn(game, tried.state, r.state)),
      ...priceIn(game, tried.state, r, faceIn(game, state, l.action.card)),
      ...arrivesIn(tried.state, r.state, cage),
      does,
      takes: takenIn(r.events),
      things: Object.fromEntries(cage.things.map((t) => [String(t.uid), { ...((to) => (to === undefined ? { fright: t.fright, panic: t.panic } : { fright: to, panic: 0, burst: true as const }))(wild[String(t.uid)]), push: t.push, inCage: t.inCage, ...(spare[String(t.uid)] === undefined ? {} : { spare: spare[String(t.uid)]! }), ...awayIn(end?.state ?? null, t.uid), ...(t.foe?.snaps === undefined ? {} : { snaps: t.foe.snaps }), marks: stacksOn(t), ...(t.family.length === 0 ? {} : { titles: Object.fromEntries(t.family.map((m) => [m.id, m.title])) }), ...(handUp(t) ? { waits: true as const } : {}), ...(dueOf(t) === null ? {} : { due: dueOf(t)! }), ...(t.leans === true ? { leans: true as const } : {}), ...(t.pulls === undefined ? {} : { pulls: t.pulls }), ...(t.idle === true ? { idle: true as const } : {}), ...(t.foe?.card === undefined ? {} : { works: worksOf(t, next.signs)! }), ...(tried.unseen.has(t.uid) ? { atLeast: true as const } : {}), ...(walks.has(t.uid) ? { walks: walks.get(t.uid)! } : {}), ...((pair) => (pair === undefined ? {} : { pair }))(t.marks.find(isPairing)), ...moved(t) }])),
    };
  }
  return out;
}

/**
 * The turn from an observation already made of `state` (engine.tsx `observe` makes it once). `ahead` false: without what
 * each play would do, which is most of the work and read only by a page that is drawn.
 */
export function turnFrom(game: Game, state: GameState, o: Observation, ahead = true): CageTurn | null {
  if (!waits(state) || o.screen.view !== "encounter" || state.screen.screen !== "encounter") return null;
  const seen = o.screen.mech?.[CAGE] as unknown as CageView | undefined;
  if (seen === undefined) return null;
  const now = aheadOf(game, state, seen.door.hold !== null), cage = shotsAhead(seen, now.signs);
  return {
    cage,
    signs: now.signs,
    field: fieldAhead(encSim({ game, state, log: createLog(false) })),
    typed: now.typed,
    alone: now.alone,
    doorGives: now.doorGives,
    tramples: now.tramples,
    runs: now.runs,
    kept: now.kept,
    doors: now.doors,
    dare: (o.screen.mech?.[DARE] as unknown as DareView | undefined) ?? NO_DARE,
    ...(o.legal.every((l) => l.action.t === "endTurn") ? { stuck: true as const } : {}),
    ends: endsOf(game, state, o, cage, now),
    comes: comesIn(game, state),
    previews: ahead ? previewsOf(game, state, o.legal, now) : {},
    played: (state.screen.enc.turnState.out ?? []).map((u) => u as unknown as number),
    asked: askedIn(encSim({ game, state, log: createLog(false) })),
    // Ask T5-chalk-shown: the Stick of Chalk's waiting Fright, once the module's view carries it.
    chalk: (cage as CageView & { readonly chalk?: number }).chalk ?? 0,
  };
}

export const turnOf: TurnOf = (game, state) => turnFrom(game, state, observe(game, state));
