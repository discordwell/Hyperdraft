// The fight's turn as the page reads it (shape.tsx `CageTurn`): the cage and the dares as the pack shows them, each end
// of the turn the pack offers with what its press does, and what each card would do to the cage if played now. Every
// answer is the pack's own: the ends are its legal end-turn actions (cage `endTurn.menu`: `press` always, `hold` while
// the cage is short and holding leaves him alive), an end's offer is core's `endTurnPlan` (the press run on a copy, its
// `mech` events) beside the cage's forecast, and a card's preview is the pack's step of it on a copy, read through the
// cage's own view. What is shown is what happens (synthesis 2.4, 2.6). Reads the state; writes nothing.

import type { CardFace, CardUid, EncSim, EnemyUid, EnemyView, EventBlock, Game, GameEvent, GameState, LegalAction, MechEvent, Observation } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, endTurnPlan, faceNow, forecastTurn, leavesUnplayed, legalActions, listOpen, observe, observeMech, planOf, runTurnEnd, step } from "../../../packages/core/src/index.ts";
import { spokenName } from "../../../packages/protocol/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import type { CageState } from "../mechanics/types.ts";
import { holdsOne } from "../mechanics/cage/deals.ts";
import { asksAt, keptFromSwap, swapsAt } from "../mechanics/cage/index.ts";
import { lightsOf } from "../mechanics/cage/lights.ts";
import { stampedeNow } from "../mechanics/cage/ops/crowd.ts";
import { fieldAhead, fieldStands } from "../mechanics/cage/field.ts";
import { outIn, signIn } from "../mechanics/cage/foes/forecast.ts";
import { doorsAhead, hearDoors } from "../mechanics/cage/gate.ts";
import type { DoorsDo } from "../mechanics/cage/gate.ts";
import { READS_USED } from "../mechanics/cage/box.ts";
import { ALONE, strikesAlone } from "../mechanics/cage/ops/dread.ts";
import { FILMED } from "../mechanics/cage/ops/show.ts";
import { frightIn } from "../mechanics/cage/lands.ts";
import { hornNow } from "../mechanics/cage/words.ts";
import type { Asked, Blow, CageThing, CageTurn, CageView, DareView, EndOffer, EndPayload, FoeSign, PlayPreview, ThingAfter, TurnOf, WithNone, ByName } from "./shape.tsx";
import { dueOf, END_PAYLOADS, handUp, isPairing, lostBy, worksOf, namesAll } from "./shape.tsx";

/** Whether a fight waits on the player's turn: in a fight, not over, not waiting on a choice from the hand, his phase. */
export function waits(state: GameState): boolean {
  const s = state.screen;
  return s.screen === "encounter" && s.enc.outcome === null && s.enc.pending === null && s.enc.phase === "player";
}

/** How many of each stacking mark a thing holds, by the mark's id: Jumpy and the cards' own marks. */
export const stacksOn = (x: CageThing): Readonly<Record<string, number>> => Object.fromEntries([...x.marks.flatMap((m) => (m.id === "spooked" ? [[m.id, m.n ?? 1] as const] : [])), ...x.family.map((m) => [m.id, m.n] as const)]);

const NO_DARE: DareView = { open: [], due: [], mat: null };

/** The cage's own state in a fight (its run-in order), or null off one. */
function cageStateOf(state: GameState): CageState | null {
  const s = state.screen;
  return s.screen === "encounter" ? ((s.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null) : null;
}

/** A module's events of a plan, by module and event, each its number. */
const said = (mech: readonly MechEvent[], by: string, ev: string): number[] => mech.flatMap((m) => (m.by === by && m.ev === ev ? [m.n] : []));

/**
 * The bars that stand once an end's door has played: the modules' own turn end (core `runTurnEnd`) run on a copy, so
 * the cell takes what the rules make it take (every bar; only those it needs under Scaffolding; all but half the rest
 * under The Perfect Lock; none for a burst, which leaves none). Regression (T7 r10 p1, looker-first-timer 2,
 * 2026-12-15): with The Old Padlock, END TURN said "The cell takes every bar" where the door left 8 of 12 standing.
 */
export function barsAfterEnd(game: Game, state: GameState, payload: EndPayload): number {
  const copy = cloneState(state);
  runTurnEnd(encSim({ game, state: copy, log: createLog(false) }), payload);
  return cageStateOf(copy)?.bars ?? 0;
}

/**
 * The bars an end leaves standing on his next turn where no door is shut, `most` of them at the most: its press stepped on
 * a copy, so a move that cuts the bars has taken its own. A move he cannot see is not told: they are then `most` less the
 * cuts he is shown. Regression (2026-12-25): where the cage burst beside SCP-106, the bars he then cuts were said to stay.
 */
function barsStanding(game: Game, state: GameState, o: Observation, l: LegalAction, unknown: boolean, most: number): number {
  if (most === 0) return 0;
  if (unknown) {
    const shown = o.screen.view === "encounter" ? o.screen.enemies.flatMap((e) => e.intent?.parts ?? []) : [];
    return Math.max(0, most - shown.reduce((a, p) => a + (p.part === "mech" && p.ev === "cut" ? p.n : 0), 0));
  }
  const r = step(game, state, l.action, { events: false });
  return r.ok ? Math.min(most, cageStateOf(r.state)?.bars ?? 0) : most;
}

/**
 * One end of the turn, as its press would play it (core `endTurnPlan` on a copy): what the door does (the cage's `shut`
 * or `burst` event, nothing on an empty cage), the health a held door takes (its `held` event) and all this end takes, who it shuts in or lets
 * out (everything in the cage as the door is judged), whether it clears the room, the hits after
 * it, the bars left standing, whether it ends the run, and the dares it judges. Null when the pack does not take this
 * end now.
 */
export function offerOf(game: Game, state: GameState, o: Observation, l: LegalAction, cage: CageView): EndOffer | null {
  if (l.action.t !== "endTurn" || !(END_PAYLOADS as readonly string[]).includes(l.action.payload)) return null;
  const payload = l.action.payload as EndPayload;
  const p = endTurnPlan(game, state, payload);
  if (p === null) return null;
  const mech = p.mech ?? [];
  // Who gets out as the door shuts, by a thing's own rule (mechanics/cage/foes): a door that shuts on nobody left is one.
  const outs = mech.flatMap((e) => outIn(e) ?? []);
  // What stays in the cage whatever the door does (SCP-2317 on its chains, 2026-12-24), and what this end has it do.
  const huge = cage.things.find((x) => x.uid === cage.door.stays?.uid);
  const breaksIn = mech.some((e) => signIn(e)?.kind === "breaksIn");
  const does = said(mech, CAGE, "burst").length > 0 || breaksIn ? "burst" : said(mech, CAGE, "shut").length > 0 || (outs.length > 0 && cage.door.press !== "none") ? "shut" : said(mech, CAGE, "build:waits").length > 0 ? "open" : huge !== undefined ? "holds" : "none";
  // Who is in the cage as the door is judged: what walks in by itself then too (mechanics/cage/foes).
  const now = cageStateOf(state)?.inCage ?? [];
  const inside = (cage.door.then?.inside ?? now).filter((uid) => uid !== huge?.uid);
  const key = l.key as string as ActionKey;
  const takes = said(mech, CAGE, "held").reduce((a, n) => a + n, 0);
  const unknown = p.unknown.length > 0;
  // A4 r3 (LN704, LN719): what got out breaks the bars first on the things' turn, the only share any module of the pack
  // takes of a hit before Block (cage index.ts `beforeBlock`).
  // And what stays in the cage breaks them as they give, before anybody moves.
  const up = cage.door.then?.bars ?? cage.bars;
  const broken = huge === undefined || does === "shut" ? 0 : Math.min(up, does === "holds" && payload === "hold" ? up : huge.push);
  const bars = (p.taken ?? 0) + (breaksIn ? broken : 0);
  /** The bars up behind the hits of a burst; with the fight over, nobody cuts them. */
  const behind = Math.max(0, up - bars);
  // What hits him before they move is his to lose too: the Fox Breacher's ram as the door shuts (mechanics/cage/foes; 2026-12-22).
  const [total, afterBlock] = [p.total + (p.early?.total ?? 0), p.afterBlock + (p.early?.afterBlock ?? 0)];
  const tramples = said(mech, CAGE, "crowd:tramples")[0];
  const stuns = tramples !== undefined || said(mech, CAGE, "stunned").length > 0;
  // One that does nothing on its own turn (SCP-173).
  const idle = new Set(o.screen.view !== "encounter" ? [] : o.screen.enemies.filter((e) => e.intent === null && e.intentHidden !== true).map((e) => e.uid as unknown as number));
  const dare = { won: said(mech, DARE, "won"), lost: said(mech, DARE, "lost"), owed: said(mech, DARE, "owed") };
  // As asked, 2026-12-24: a dare this press loses is in its price also where the same door clears the room, whose plan ends before the forfeit lands.
  const later = dare.owed.reduce((a, n) => a + n, 0);
  return {
    payload,
    key,
    // The pack's own name for it (`endTurnNames`), as the engine's `name` says it: the disc's words and its tooltip agree.
    name: spokenName(o, key),
    does,
    takes,
    hype: hypeAt(game, state, payload),
    ...(tramples === undefined ? {} : { tramples }),
    ...(stuns ? { stuns: true as const } : {}),
    ...(payload === "hold" && cage.door.foot === true ? { footOut: true as const } : {}),
    costs: Math.max(0, p.lost) + later,
    ...(later === 0 ? {} : { later }),
    caught: does === "shut" ? inside.filter((uid) => !outs.includes(uid)) : [],
    out: does === "burst" ? inside : [],
    walksIn: inside.filter((uid) => !now.includes(uid)),
    slips: does === "shut" ? inside.filter((uid) => outs.includes(uid)).length : 0,
    clears: p.closes,
    // Any part that cannot be known (a hidden intent, a card not yet seen): the numbers are then the known part.
    hits: { total, bars, afterBlock, unknown },
    barsLeft: does === "shut" ? barsAfterEnd(game, state, payload) : does !== "burst" ? barsStanding(game, state, o, l, unknown, cageStateOf(state)?.bars ?? 0) : p.falls || p.closes ? behind : barsStanding(game, state, o, l, unknown, behind),
    cellBars: does === "shut" ? cellBarsOf(cage, mech) : NO_CELL_BARS,
    ...(huge === undefined ? {} : { stays: { name: huge.name, breaks: broken, hits: breaksIn ? cage.door.stays!.hits : 0, loosens: breaksIn && (huge.foe?.chains?.off ?? 0) < (huge.foe?.chains?.of ?? 0) } }),
    doors: doorsAhead(encSim({ game, state, log: createLog(false) }), payload),
    ...sinksIn(mech, cage),
    endsRun: p.falls,
    ...(cage.things.every((x) => (x.inCage || inside.includes(x.uid) ? does === "open" || stuns || (does === "shut" && !outs.includes(x.uid)) : false) || idle.has(x.uid)) ? { still: true as const } : {}),
    dare,
    ...(cage.oneHand === undefined ? {} : { oneHand: { walks: cage.oneHand.walks && does === "none", pays: cage.oneHand.rungs.filter((r) => r.now === "got" || (r.now === "held" && does === "shut")) } }),
  };
}

/** What an end does to his Hype by the cards that lie there for it (`EndOffer.hype`), heard on the forecast's own copy. */
function hypeAt(game: Game, state: GameState, payload: EndPayload): EndOffer["hype"] {
  const show = cageStateOf(state)?.fam?.show;
  if (show?.shots === undefined && show?.holds === undefined) return { pays: 0, gets: 0 };
  const es = encSim({ game, state, log: createLog(false) });
  const by = new Map<number, number>();
  let pays = 0;
  const turn = forecastTurn(es, {
    payload,
    listen: (e) => {
      if (e.e !== "mech" || e.by !== CAGE) return;
      if (e.ev === "hypeSpent") pays += e.n;
      const foe = e.ev === FILMED ? e.about?.foe : undefined;
      if (typeof foe === "number") by.set(foe, (by.get(foe) ?? 0) + e.n);
    },
  });
  for (const a of planOf(es, turn).actors) if (a.unknown && a.uid !== null) by.delete(a.uid as unknown as number);
  return { pays, gets: [...by.values()].reduce((n, x) => n + x, 0) };
}

/** The card SCP-106 takes with him in an end's plan: the one he is behind now. */
function sinksIn(mech: readonly MechEvent[], cage: CageView): Pick<EndOffer, "sinks"> {
  const on = mech.flatMap((e) => signIn(e) ?? []).find((s) => s.kind === "sinks")?.on;
  const at = cage.things.flatMap((x) => x.foe?.behind ?? []).find((b) => on !== undefined && "card" in on && b.card === on.card);
  return at === undefined ? {} : { sinks: { card: at.card, name: at.name } };
}

const NO_CELL_BARS: EndOffer["cellBars"] = { spare: 0, kept: 0, taken: 0 };

/**
 * What the cell a door shuts takes of the bars standing (`EndOffer.cellBars`): the bars past the push, and those it
 * leaves, as the plan's own `taken` says it (rules.ts `door`). The bars and the push are those the door is judged on
 * (`DoorForecast.then`).
 */
function cellBarsOf(cage: CageView, mech: readonly MechEvent[]): EndOffer["cellBars"] {
  const taken = said(mech, CAGE, "taken").reduce((a, n) => a + n, 0);
  const { bars, push } = cage.door.then ?? cage;
  return { spare: Math.max(0, bars - push), kept: Math.max(0, bars - taken), taken };
}

/** The ends the pack offers now, `press` first (cage `endTurn.menu`). */
export function endsOf(game: Game, state: GameState, o: Observation, cage: CageView): EndOffer[] {
  const ends = o.legal.flatMap((l) => {
    const offer = offerOf(game, state, o, l, cage);
    return offer === null ? [] : [offer];
  });
  return ends.sort((a, b) => END_PAYLOADS.indexOf(a.payload) - END_PAYLOADS.indexOf(b.payload));
}

/** The words that give a thing, as Fright, all its move would hit for (mechanics/cage/ops/aims.ts). */
const GIVES_BACK: ReadonlySet<string> = new Set(["prizeBack", "scareByBlow"]);

/** A card's face at its tier, or null for one never played. */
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
 * and of one whose own door judges a dare that lies there (`judged`).
 * `open`: the dares that lie there now. With one on an empty hand among them every card changes the ends, and what that dare's own sign says.
 */
function endsAfter(game: Game, state: GameState, card: number, r: { readonly state: GameState; readonly events: readonly (GameEvent | EventBlock)[] }, open: DareView["open"]): Pick<PlayPreview, "ends" | "dares"> {
  const face = faceIn(game, state, card), said = face?.effect.flatMap((op) => (op.op === "mech" ? [op.id === DARE ? DARE : op.ev] : [])) ?? [];
  const now = cageStateOf(state), hides = now?.heHides !== true && cageStateOf(r.state)?.heHides === true;
  const after = chosen(game, r).state, dares = open.length === 0 ? [] : daresIn(observe(game, after));
  const lies = onHand(open) || open.some((d, i) => dares[i]?.now !== d.now);
  const everyEnd = lies || hides || now?.oneHand !== undefined || (face !== null && lightsOf(face).door !== null) || said.includes(ENDS_SCARE);
  if (!everyEnd && !said.some((ev) => ev === DARE || ENDS_HYPE.has(ev))) return {};
  const o = observe(game, after);
  const cage = o.screen.view === "encounter" ? (o.screen.mech?.[CAGE] as unknown as CageView | undefined) : undefined;
  const ends = cage === undefined ? [] : endsOf(game, after, o, cage).filter((e) => everyEnd || e.dare.lost.length + e.dare.owed.length > 0 || e.hype.pays + e.hype.gets > 0);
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

/** What ending the turn now plays, as core's forecast plays it on a copy: each thing's next move and its statuses as its intent reads them (a move the cage hides is left out), every sign of the things' own rules, the Fright a noise typed again gives each thing (`CageTurn.typed`) and the vents give whoever he left alone (`CageTurn.alone`), and what it does to the Doorman (`CageTurn.doors`). */
type Ahead = { readonly moves: ReadonlyMap<number, Omit<NonNullable<ThingAfter["move"]>, "lost">>; readonly signs: readonly FoeSign[]; readonly typed: Readonly<Record<string, number>>; readonly alone: Readonly<Record<string, number>>; readonly tramples: Readonly<Record<string, number>>; readonly runs: readonly number[]; readonly kept: readonly number[]; readonly doors: DoorsDo | null };

function aheadOf(game: Game, state: GameState): Ahead {
  const es = encSim({ game, state, log: createLog(false) });
  const signs: FoeSign[] = [];
  const typed: Record<string, number> = {};
  const alone: Record<string, number> = {};
  // From a Sound Man's sign, or the vents', until what it scared runs in, all the Fright there is is that one's.
  let into: Record<string, number> | null = null;
  // From the burst that Stampede waits for until what got out is stopped, all the Fright there is is that burst's.
  const tramples: Record<string, number> = {};
  let bursting = false;
  // Once one of them has frightened another in their own turn, whoever runs in does so for that.
  let frightened = false;
  const runs: number[] = [];
  const doors = hearDoors(es), now = cageStateOf(state), wild = now !== null && stampedeNow(now) > 0;
  const nerve = new Map(es.enc.enemies.map((e) => [e.uid, e.maxHp]));
  const listen = (e: GameEvent): void => {
    doors?.hear(e);
    const now = signsIn([e]);
    signs.push(...now);
    if (now.some((s) => s.kind === "explodes" || s.kind === "shoots")) frightened = true;
    else if (frightened && e.e === "mech" && e.by === CAGE && e.ev === "ran") runs.push(e.about?.foe as unknown as number);
    if (now.length > 0) into = now.at(-1)!.kind === "types" ? typed : null;
    else if (e.e === "mech" && e.by === CAGE && (e.ev === "ran" || e.ev === "shut" || e.ev === "burst")) into = null;
    else if (e.e === "mech" && e.by === CAGE && e.ev === ALONE) into = alone;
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
  return { moves, signs, typed, alone, tramples, runs, kept: turn.kept.length > 1 && turn.kept.length >= hand ? [] : turn.kept.map((u) => u as unknown as number), doors: doors?.said() ?? null };
}

/**
 * The cage's view with whom each SCP-3198 shoots (mechanics/cage/foes `shoots`) as the turn's end plays it, `signs`, and not as the row stands
 * now. Regression (played, 2026-12-24): the first squad's shot broke the man in front of both, and the second still said it would shoot him; and
 * with him in a cage that was going to burst it showed a fist with 0, and then shot him.
 */
function shotsAhead(cage: CageView, signs: readonly FoeSign[]): CageView {
  const shots = new Map(signs.flatMap((s) => (s.kind === "shoots" && "thing" in s.on ? [[s.foe, { on: s.on.thing, n: s.n ?? 0 }] as const] : [])));
  if (shots.size === 0 && cage.things.every((x) => x.foe?.shoots === undefined)) return cage;
  return {
    ...cage,
    things: cage.things.map((x) => {
      if (x.foe === undefined) return x;
      const { shoots: _now, ...foe } = x.foe, shot = shots.get(x.uid);
      return { ...x, foe: shot === undefined ? foe : { ...foe, shoots: shot } };
    }),
  };
}

/** The cards a field took from his hand among some events. */
const takenIn = (events: readonly (GameEvent | EventBlock)[]): number => events.reduce((n, e) => n + ("block" in e ? takenIn(e.children) : e.e === "mech" && e.by === CAGE && e.ev === "field" ? e.n : 0), 0);

/** Some events with those of their blocks in their places. */
const flat = (events: readonly (GameEvent | EventBlock)[]): GameEvent[] => events.flatMap((e) => ("block" in e ? flat(e.children) : [e]));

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

/** The signs among some events, in order. */
const signsIn = (events: readonly (GameEvent | EventBlock)[]): FoeSign[] => events.flatMap((e) => ("block" in e ? signsIn(e.children) : [signIn(e)].filter((x) => x !== null)));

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
  chalk: (cage as CageView & { readonly chalk?: number }).chalk ?? 0,
  signs: ahead.signs,
  typed: ahead.typed,
  alone: ahead.alone,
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
/** Whom a play lets into the room (`PlayPreview.arrives`): as asked, 2026-12-24, the places where they will stand are lit while the card is held. */
function arrivesIn(was: GameState, then: GameState, cage: CageView): Pick<PlayPreview, "arrives"> {
  if (was.screen.screen !== "encounter" || then.screen.screen !== "encounter") return {};
  const here = new Set(was.screen.enc.enemies.map((e) => e.uid as unknown as number)), now = then.screen.enc.enemies;
  const arrives = cage.things.flatMap((x) => (x.letIn !== true || x.inCage || here.has(x.uid) ? [] : [{ uid: x.uid, enemy: now.find((e) => (e.uid as unknown as number) === x.uid)!.enemy as string, name: x.name, x }]));
  return arrives.length === 0 ? {} : { arrives };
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
export function previewsOf(game: Game, state: GameState, legal: readonly LegalAction[], now: Ahead = aheadOf(game, state)): Record<string, PlayPreview> {
  const out: Record<string, PlayPreview> = {};
  const wasIn = new Set(cageStateOf(state)?.inCage ?? []);
  const asIs = observeMech(encSim({ game, state, log: createLog(false) }))?.[CAGE] as unknown as CageView | undefined;
  const seen = asIs === undefined ? undefined : shotsAhead(asIs, now.signs);
  const asks = cageStateOf(state)?.foes !== undefined || fieldStands(encSim({ game, state, log: createLog(false) }));
  const steps = Object.values(cageStateOf(state)?.foes ?? {}).some((f) => f.away !== undefined || f.lets !== undefined);
  const fight = state.screen.screen === "encounter" ? state.screen.enc.key : null;
  const open = daresIn(observe(game, state));
  /** What a sign draws of a move: its words' reasons (`byThen`) change with no number of it changing. */
  const drawn = (i: EnemyView["intent"]): string => JSON.stringify(i, (k, v: unknown) => (k === "byThen" || k === "text" ? undefined : v));
  for (const l of legal) {
    if (l.action.t !== "play") continue;
    const tried = triedOn(game, state, l.action.card, seen);
    const lit = lightsOf(faceIn(game, state, l.action.card) ?? { effect: [] });
    const played = step(game, tried.state, l.action, { events: asks || lit.moves !== null || open.length > 0 });
    if (!played.ok) continue;
    const moves = movesIn(played.events, lit.moves);
    const opens = opensPage(played.state), r = opens ? withOne(game, played) : played;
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
    const next = aheadOf(game, r.state), cage = shotsAhead(left, next.signs), later = end === null || end === r ? next : aheadOf(game, end.state);
    const does = signsIn(r.events);
    const walks = new Map(does.flatMap((s) => (s.kind === "walksOut" && "thing" in s.on ? [[s.on.thing, s.n ?? 0] as const] : [])));
    // A card that finds a hider shows its move only once it is played: `now` holds no move of it.
    const moved = (t: CageThing): Pick<ThingAfter, "move"> => {
      const was = now.moves.get(t.uid), then = (t.foe?.away === undefined ? next : later).moves.get(t.uid);
      // One that shoots another and not him shows the same move for both.
      const same = was !== undefined && then !== undefined && drawn(was.intent) === drawn(then.intent) && JSON.stringify(lostBy(t)) === JSON.stringify(lostBy(seen?.things.find((x) => x.uid === t.uid) ?? null));
      // One that runs in has no move there; one that the card lets out has the sign it would have out there.
      return was === undefined || then === undefined || (t.inCage && !wasIn.has(t.uid)) || same ? {} : { move: { ...then, lost: lostBy(t) } };
    };
    const wild = lit.door === "burst" ? next.tramples : {};
    const still = new Set(cagedIn(r.state)), returns = cagedIn(state).filter((u) => !still.has(u));
    out[l.key as string] = {
      ...numbersOf(r.state, cage, next),
      ...(opens ? { opens: true as const, hype: cageStateOf(state)?.hype ?? null } : {}),
      ...(strikes === null ? {} : { hp: end!.state.run.hp, strikes }),
      ...endsAfter(game, state, l.action.card, r, open),
      runsIn: (cageStateOf(r.state)?.inCage ?? []).filter((u) => !wasIn.has(u)),
      // Whoever is off the board then, but the one that moves out (`moves`), and the pins that fall over as the ball runs in (mechanics/cage/foes/king.ts).
      shutsIn: (seen?.things ?? []).map((t) => t.uid).filter((u) => u !== moves.moves?.uid && !cage.things.some((t) => t.uid === u) && !does.some((s) => s.kind === "topples" && "thing" in s.on && s.on.thing === u)),
      ...(returns.length === 0 ? {} : { returns, ...asTheyStand(state, still, cage) }),
      ...moves,
      ...bonusBy(seen, cage.step?.now),
      ...swapIn(encSim({ game, state: tried.state, log: createLog(false) }), l.action.card, l.action.target),
      ...(r.state.screen.enc.piles.hand.some((h) => h.uid === (l.action as { readonly card: CardUid }).card) ? { back: true as const } : {}),
      ...comesBackIn(game, tried.state, r.state),
      ...arrivesIn(tried.state, r.state, cage),
      does,
      takes: takenIn(r.events),
      things: Object.fromEntries(cage.things.map((t) => [String(t.uid), { ...((to) => (to === undefined ? { fright: t.fright, panic: t.panic } : { fright: to, panic: 0, burst: true as const }))(wild[String(t.uid)]), push: t.push, inCage: t.inCage, ...awayIn(end?.state ?? null, t.uid), ...(t.foe?.snaps === undefined ? {} : { snaps: t.foe.snaps }), marks: stacksOn(t), ...(t.family.length === 0 ? {} : { titles: Object.fromEntries(t.family.map((m) => [m.id, m.title])) }), ...(handUp(t) ? { waits: true as const } : {}), ...(dueOf(t) === null ? {} : { due: dueOf(t)! }), ...(t.leans === true ? { leans: true as const } : {}), ...(t.pulls === undefined ? {} : { pulls: t.pulls }), ...(t.idle === true ? { idle: true as const } : {}), ...(t.foe?.card === undefined ? {} : { works: worksOf(t, next.signs)! }), ...(tried.unseen.has(t.uid) ? { atLeast: true as const } : {}), ...(walks.has(t.uid) ? { walks: walks.get(t.uid)! } : {}), ...((pair) => (pair === undefined ? {} : { pair }))(t.marks.find(isPairing)), ...moved(t) }])),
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
  const now = aheadOf(game, state), cage = shotsAhead(seen, now.signs);
  return {
    cage,
    signs: now.signs,
    field: fieldAhead(encSim({ game, state, log: createLog(false) })),
    typed: now.typed,
    alone: now.alone,
    tramples: now.tramples,
    runs: now.runs,
    kept: now.kept,
    doors: now.doors,
    dare: (o.screen.mech?.[DARE] as unknown as DareView | undefined) ?? NO_DARE,
    ...(o.legal.every((l) => l.action.t === "endTurn") ? { stuck: true as const } : {}),
    ends: endsOf(game, state, o, cage),
    previews: ahead ? previewsOf(game, state, o.legal, now) : {},
    played: (state.screen.enc.turnState.out ?? []).map((u) => u as unknown as number),
    asked: askedIn(encSim({ game, state, log: createLog(false) })),
    // Ask T5-chalk-shown: the Stick of Chalk's waiting Fright, once the module's view carries it.
    chalk: (cage as CageView & { readonly chalk?: number }).chalk ?? 0,
  };
}

export const turnOf: TurnOf = (game, state) => turnFrom(game, state, observe(game, state));
