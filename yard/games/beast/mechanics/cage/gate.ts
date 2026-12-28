// The run's last fights (A4 r3, the act-three author, 2026-12-21): the Doorman at the Front Gate, and then, for one who goes
// on, SCP-3125, twice (types.ts `GateData`, `GateState`; content/act3). Until 2026-12-25 they were one fight in stages. As
// asked then (BRIEF 5.168: "two separate fights so your deck & properties are reset after each one"; 5.169) each is a fight
// of core's own, which starts as any does, with nothing paid before it (core `leadOn`).
//
// - `doorman`. LN696: he alone. When he is shut in, the room is cleared, and he unlocks his own cell
//   (cage `cleared`): his second form comes in, says his line (content/act3/script.ts `UNLOCKED_SAYS`), sits out the
//   things' turn as every arrival on his turn does (core rule 54), and so is out the turn after. It is bigger, hits
//   harder and calls things in (his moves, content/act3/things.ts; rules.ts `door` pays `allOne` for each shut in, and
//   ring.ts holds his keys). Shut that one in and it is over for good: everything still loose goes (`afterDoors`), and no
//   one else waiting at the gate comes through.
//   Then he is asked (LN697; 5.169): `goesOn` lists the two ways on the page between the fights, "Enter with Ruth" and "Take
//   the W", with what is in there and what a loss costs said beside the first (LN698: the cost is read before entering).
// - `part`. SCP-3125, his health full (2026-12-24, as asked): one limb of it, with its field. Shut in, it leads on.
// - `whole`. SCP-3125 again, his health full again. LN699, LN711, LN723: it plays by the script's turn. T2, the first, is his
//   to prepare: nothing is there but the gap something will come through (`portal`). Its field takes more now, and he has
//   Beast Mode (beast-mode.ts), both from the first moment. As T2 ends Ruth comes in, and gets the terminal to work
//   (`ruthComes`). T3 to T7 a limb of it comes in at each turn's start, each with more nerve than the last (types.ts
//   `WholeGate.nerves`), which hits as that turn ends, and so does every other one that is loose; the gap closes at T7's
//   (nothing comes at T8). T8 is free: the field is gone, and every limb still out shows Derealizing (its `fade` move); as T8
//   ends every one still loose vanishes, the terminal goes, and the run is won with the script's flag set, and with the kept
//   flag where a limb is in a cell (LN715: that is a line in the ending).
//
// The computer stands in the room through both of SCP-3125's fights (as asked, 2026-12-25): asleep until Ruth comes, awake
// under her hands, and at work from T3 on (`GateView.computer`).

import type { Arrival, EncSim, EnemyId, EnemyState, EnemyUid, FlagId, Game, GameEvent, HubOffer, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, defeatEnemies, emitMech, enemyDef, enemyId, enemyMaxHp, forecastTurn, healPlayer, hesitate, leadOn, rouse, setFlag } from "../../../../packages/core/src/index.ts";
import { ASKED, FIGHT_TURNS, LAST_TURN, LIMBS, PREPARES, RUTH_COMES, SCRIPT, TYPED } from "../../content/act3/script.ts";
import type { FightTurn, ScriptLine } from "../../content/act3/script.ts";
import type { CageEvent, CageState, DoormanGate, GateData, GateStage, GateState, WholeGate } from "../types.ts";
import { CAGE, key } from "../types.ts";
import { caseDataOf, keyStepIn, queueOf, stillLoose } from "./data.ts";
import { isLetIn } from "./let-in.ts";
import { cagePort } from "./port.ts";
import { beastMode } from "./beast-mode.ts";
import { checkBag } from "./bag.ts";
import { keyWorth, ringWorth } from "./ring.ts";
import { fieldSays } from "./field-words.ts";
import { COMES_TO, FIELD_BLOCK, LOST_THERE, TWO_FIGHTS } from "./room-words.ts";
import { sits } from "./videos.ts";
import { numberWord, scriptSaid } from "./words.ts";

/** Which of the last fights this is, or undefined in any other room. */
export const gateOf = (es: EncSim): GateData | undefined => caseDataOf(es.game, es.enc.caseId).gate;
/** The Doorman's fight, or undefined in any other room. */
const doormansOf = (es: EncSim): DoormanGate | undefined => ((g) => (g?.fight === "doorman" ? g : undefined))(gateOf(es));
/** SCP-3125's second fight, or undefined in any other room. */
const wholeOf = (es: EncSim): WholeGate | undefined => ((g) => (g?.fight === "whole" ? g : undefined))(gateOf(es));

/** The things one of the last fights writes beyond the room's first: the Doorman's second form, and the limbs that come (promise 23). */
export function gateWrites(es: EncSim): number {
  const fight = gateOf(es)?.fight;
  return fight === "doorman" ? 1 : fight === "whole" ? LIMBS : 0;
}

/**
 * How one of the last fights starts: the Doorman alone; SCP-3125 with his health full, and the second time with its field
 * taking more and Beast Mode on him, each told as the fight begins.
 */
export function gateStart(es: EncSim): CageState["gate"] {
  const g = gateOf(es);
  if (g === undefined) return undefined;
  if (g.fight === "doorman") {
    for (const e of es.enc.enemies) checkBag(es, e.uid);
    return { stage: "one", since: 0 };
  }
  mended(es);
  if (g.fight === "part") return { stage: "part", since: 0 };
  const port = cagePort(es, null);
  port.emit("fieldUp", g.takes);
  port.emit("beastMode", 1);
  return { stage: "script", since: 1 - PREPARES };
}

/** The fight's next stage. His ring comes with him as he is unlocked, and goes when he does. */
const stageTo = (s: CageState, stage: GateStage, since: number): void => {
  const ring = stage === "two" ? s.gate?.ring : undefined;
  s.gate = { stage, since, ...(ring === undefined ? {} : { ring }) };
};

/** One thing comes in, as a call's does (index.ts `call`), and acts a turn later. `more`: a nerve of its own. `told`: how the log says it. */
function bring(es: EncSim, s: CageState, enemy: string, more: Pick<Arrival, "hp"> = {}, told: CageEvent = "arrived"): EnemyUid {
  const id = enemyId(enemy);
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, ...more });
  s.arrived[key(uid)] = es.enc.turn;
  checkBag(es, uid);
  cagePort(es, null).emit(told, 1, uid);
  return uid;
}

/**
 * The limb of a fight turn comes through, and it hits as this very turn ends: its 25 stands over it as it comes in.
 * 2026-12-24, as asked, in these words: "you effectively get two turns to prepare--you should only get one (the portal
 * appears right away, but what's in it doesn't come out right away, hence the delay)". So its first turn counts as one it
 * has been here for (rules.ts `turnStartRules`): 25, then 30, then 35.
 *
 * Every one that is loose hits, every turn. 2026-12-24, as asked, in these words: "a bit easy because they all politely
 * waited their turn / they should all attack at once". From 2026-12-22 until then only the first one loose reached him.
 * Whoever leaves them loose takes 25, then 55, 90, 130 and 175.
 *
 * Each has more nerve than the one before it (types.ts `WholeGate.nerves`; 2026-12-24, as asked: five times the same one is
 * a switch, for a deck that puts one away a turn does it five times, and one that cannot falls behind at once).
 */
function comesThrough(es: EncSim, s: CageState, g: WholeGate, t: FightTurn): void {
  const uid = bring(es, s, g.limb, { hp: g.nerves[es.run.difficulty === "hard" ? "hard" : "regular"][FIGHT_TURNS.indexOf(t)]! });
  s.arrived[key(uid)] = es.enc.turn - 1;
  const shows = es.enc.enemies.find((e) => e.uid === uid)?.intent;
  if (shows != null) rouse(es, uid, shows.action);
}

/** His health back to full, as each of SCP-3125's fights begins (2026-12-24, as asked: "you should get a heal first"; LN699). */
function mended(es: EncSim): void {
  const healed = healPlayer(es.run, es.run.maxHp);
  if (healed > 0) es.log.emit({ e: "hp", unit: { unit: "player" }, delta: healed, after: es.run.hp, cause: "heal" });
}

/** These go from the board, as things that flee do (core `defeatEnemies` "fled": no cell, no prize). */
const leave = (es: EncSim, uids: readonly EnemyUid[]): void => void defeatEnemies(es, uids, "fled");

const onBoard = (es: EncSim, enemy: string): EnemyUid[] => es.enc.enemies.filter((e) => (e.enemy as string) === enemy).map((e) => e.uid);

/** Who wins the fight for him by being shut in, whoever else is there (`afterDoors`): the Doorman, once he is unlocked. */
export function gateWonBy(es: EncSim, s: CageState): readonly EnemyUid[] {
  const g = doormansOf(es);
  return g !== undefined && s.gate?.stage === "two" ? onBoard(es, g.risen) : [];
}

/** What wins SCP-3125's second fight: that he is there as the script ends, whoever is loose. Null in every other. */
export const gateWonWhen = (s: CageState): string | null => (s.gate?.stage === "script" ? `The fight is won as turn ${LAST_TURN + s.gate.since} ends: hold out until then` : null);

/** Whether a thing of this kind has been shut in this fight (core's defeated, caged). */
const shutIn = (es: EncSim, enemy: string): boolean => es.enc.defeated.some((d) => (d.enemy as string) === enemy && d.caged !== undefined);

/** A script line said to the log, in the script's own words (content/act3/script.ts), `n` its turn. */
function say(es: EncSim, lines: readonly ScriptLine[], turn: number): void {
  for (const l of lines) emitMech(es, CAGE, "script", turn, () => scriptSaid(l));
}

/** The script's turn now, T2 the first of the fight; 0 off the script. */
export function scriptTurn(es: EncSim, s: CageState): number {
  return s.gate?.stage === "script" || s.gate?.stage === "done" ? es.enc.turn - s.gate.since : 0;
}

/**
 * The room is cleared (cage `cleared.say`): true where one of the last fights took it. The Doorman's first form shut in
 * brings his second. His second shut in (and everything with him gone) brings no one: the fight is won, and he is asked
 * whether he goes on. SCP-3125 shut in the first time leads on to the second at once.
 */
export function gateCleared(es: EncSim, s: CageState): boolean {
  const g = gateOf(es);
  if (g === undefined || s.gate === undefined) return false;
  if (g.fight === "part") leadOn(es, "now");
  if (g.fight !== "doorman") return true;
  if (s.gate.stage === "two") {
    leadOn(es, "asked");
    return true;
  }
  const uid = bring(es, s, g.risen);
  // What he opens his door to (types.ts `DoormanGate.with`; 2026-12-24).
  if (g.with !== undefined) bring(es, s, g.with);
  stageTo(s, "two", es.enc.turn);
  cagePort(es, null).emit("unlocked", 1, uid);
  return true;
}

/**
 * After a door, at a turn's end or in the middle of one (Slam the Door, A Hundred Days): once his second form is shut in,
 * everything still loose flees and nothing more comes through the gate. Its going clears the room (`gateCleared`).
 * Whoever came for a pizza (let-in.ts; 2026-12-24) goes with whoever was shut in at every other stage too, or the chain
 * would wait for him.
 */
export function afterDoors(es: EncSim, s: CageState): void {
  const g = gateOf(es);
  if (g === undefined || es.enc.outcome !== null) return;
  // Whoever stays in the cage (videos.ts) is waited for by nobody, and stays.
  const here = es.enc.enemies.map((e) => e.uid).filter((uid) => !sits(s, uid)), staying = s.inCage.filter((uid) => sits(s, uid));
  if (here.length > 0 && here.every((uid) => isLetIn(s, uid))) {
    s.inCage = staying;
    leave(es, here);
    return;
  }
  if (g.fight !== "doorman" || s.gate?.stage !== "two" || !shutIn(es, g.risen)) return;
  // Who was walked past and is shut in by now is loose no more; whoever still is, the ending names.
  es.run.flags = stillLoose(es.game, es.run.flags, new Set(s.cells.flatMap((c) => c.kinds)));
  if (queueOf(es.game, es.run.flags).length > 0) setFlag(es, g.out as FlagId);
  s.waiting = [];
  s.inCage = staying;
  if (here.length > 0) leave(es, here);
}

/**
 * A turn's end after the cage's door (`hooks.turnEnd`): the doors' aftermath (`afterDoors`); as the turn to prepare is over
 * Ruth comes in; and the script's end, T8's, where every limb still loose vanishes, the terminal goes, and the script's
 * flags are set.
 */
export function gateTurnEnd(es: EncSim, s: CageState): void {
  afterDoors(es, s);
  const g = wholeOf(es);
  if (g === undefined || s.gate?.stage !== "script" || es.enc.outcome !== null) return;
  const t = scriptTurn(es, s);
  if (t === PREPARES) ruthComes(es, s, g);
  if (t < LAST_TURN) return;
  const limbs = onBoard(es, g.limb);
  if (limbs.length > 0) cagePort(es, null).emit("derealized", limbs.length);
  setFlag(es, g.won as FlagId);
  if (s.cells.some((c) => c.kinds.includes(g.limb))) setFlag(es, g.kept as FlagId);
  stageTo(s, "done", s.gate.since);
  // The last to come goes first; Ruth is there until they are gone.
  leave(es, [...es.enc.enemies.filter((e) => isLetIn(s, e.uid)).map((e) => e.uid), ...limbs.reverse(), ...onBoard(es, g.portal), ...onBoard(es, g.terminal)]);
}

/**
 * Ruth comes in at the machine (2026-12-25, as asked: "Ruth comes in after the first end-turn of phase 2"): the two of them
 * talk, it wakes, she types, and she asks. She is there already in a fight an older build saved on this very turn.
 */
function ruthComes(es: EncSim, s: CageState, g: WholeGate): void {
  if (onBoard(es, g.terminal).length > 0) return;
  const she = bring(es, s, g.terminal, {}, "ruthComes");
  say(es, RUTH_COMES, PREPARES);
  cagePort(es, null).emit("terminalWakes", 1, she);
  say(es, [...TYPED, ...ASKED], PREPARES);
}

/**
 * A turn's start, after the cage's own (`hooks.turnStart`). At the gate, his keys and whose turn it is. In SCP-3125's second
 * fight the script's turn begins: T3 to T7 each bring a limb of it, T7 closes the gap; T8 ends its field and turns every one
 * still out to Derealizing.
 */
export function gateTurnStart(es: EncSim, s: CageState): void {
  afterDoors(es, s);
  const his = doormansOf(es);
  if (his !== undefined && s.gate?.stage === "two") {
    turnKey(es, his, s.gate);
    takeTurns(es, his, s, s.gate);
  }
  const g = wholeOf(es);
  if (g === undefined || s.gate?.stage !== "script" || es.enc.outcome !== null) return;
  const t = scriptTurn(es, s);
  // T6 opens on the scene that ends T5, and T8 on the close: both once he has come through the turn before.
  // What the machine says of a fight turn comes before its limb (2026-12-23, as asked), so each is looked at alone.
  if (t !== PREPARES) say(es, SCRIPT[t] ?? [], t);
  const fights = FIGHT_TURNS.find((x) => x === t);
  if (fights !== undefined) comesThrough(es, s, g, fights);
  if (t === FIGHT_TURNS[FIGHT_TURNS.length - 1]) leave(es, onBoard(es, g.portal));
  if (t === LAST_TURN) {
    cagePort(es, null).emit("fieldGone", 1);
    derealize(es, g);
  }
}

/** The uid of one who is not here yet: nobody's. */
const NOBODY = -1 as EnemyUid;

/**
 * What the script has yet to do to him, as the page shows it: what comes in as his next turn starts (while the gap stands
 * there), and in how many more of the things' turns whoever is loose hits. Null off the script. The cage's worth reads it
 * (value.ts).
 */
export function scriptAhead(es: EncSim, s: CageState): { readonly comes: EnemyState | null; readonly hits: number } | null {
  const g = wholeOf(es);
  if (g === undefined || s.gate?.stage !== "script") return null;
  const gap = es.enc.enemies.find((e) => (e.enemy as string) === g.portal), limb = enemyId(g.limb), { hp } = enemyDef(es.game.content, limb);
  const comes = gap === undefined ? null : { ...gap, uid: NOBODY, enemy: limb, hp, maxHp: hp, block: 0, intent: null };
  return { comes, hits: Math.max(0, FIGHT_TURNS[FIGHT_TURNS.length - 1]! - Math.max(PREPARES, scriptTurn(es, s))) };
}
/** SCP-3125's field as it fills the room of its second fight (field.ts), until the free turn; null in any other fight. */
export function roomsField(es: EncSim): Pick<WholeGate, "takes" | "block"> | null {
  const g = wholeOf(es);
  const s = es.enc.mech?.[CAGE] as unknown as CageState | undefined;
  return g === undefined || s?.gate?.stage !== "script" || scriptTurn(es, s) >= LAST_TURN ? null : g;
}

/**
 * He and what he let in take turns (2026-12-22): on a turn the Doorman Unlocked hits, each of them waits and makes no move,
 * so a turn asks one thing. On the turn between, each of them counts as high as he does: they move half as often as they
 * did, and what comes in has to be felt.
 */
function takeTurns(es: EncSim, g: DoormanGate, s: CageState, at: GateState): void {
  delete at.hits;
  const him = es.enc.enemies.find((e) => (e.enemy as string) === g.risen);
  if (him?.intent == null || him.intent.hesitate) return;
  const guests = es.enc.enemies.filter((e) => e.uid !== him.uid && !isLetIn(s, e.uid));
  const move = enemyDef(es.game.content, him.enemy).pattern.actions.find((a) => a.id === him.intent!.action);
  if (move?.effect.some((o) => o.op === "attack") === true) {
    at.hits = true;
    for (const e of guests) hesitate(es, e.uid);
    return;
  }
  const port = cagePort(es, null);
  // His keys are his own: what he let in counts the turns with him, and no key of his.
  const own = port.counted(him.uid as number) - ringWorth(keyStepIn(es.game, es.enc.caseId), at.ring?.turned ?? 0);
  for (const e of guests) port.count(e.uid as number, own - port.counted(e.uid as number));
}

/** A card he played stays at work for the fight, so a key goes on the Doorman's ring (ring.ts), in either of his forms. */
export function hangKey(es: EncSim, s: CageState): void {
  const g = doormansOf(es);
  if (g === undefined || (s.gate?.stage !== "one" && s.gate?.stage !== "two") || es.enc.outcome !== null || keyStepIn(es.game, es.enc.caseId) === 0) return;
  const { hung = 0, turned = 0 } = s.gate.ring ?? {};
  s.gate.ring = { hung: hung + 1, turned };
  const him = doorman(es, g);
  if (him !== undefined) cagePort(es, null).emit("keyHung", hung + 1, him.uid);
}

/** The Doorman, in whichever of his forms stands at the gate: his second, or alone in the room his first. */
const doorman = (es: EncSim, g: DoormanGate): EnemyState | undefined => es.enc.enemies.find((e) => (e.enemy as string) === g.risen) ?? es.enc.enemies[0];

/**
 * What the end of the turn does to the Doorman (2026-12-22): all the Fright it brings him, `swings` of it his own door's,
 * whether that door shuts on him, and whether he unlocks his cell and comes back changed, whichever door it is.
 * Regression (a fresh player, 2026-12-22): blocking his whole hit gave him 65 Fright and brought in his second form, and
 * END TURN said only that Block stopped the hit.
 */
export type DoorsDo = { readonly on: number; readonly gives: number; readonly swings: number; readonly shuts: boolean; readonly back: boolean; /** What he comes back as, by its id, where he does. */ readonly as?: EnemyId };

/** Hears a turn's end on a copy for what it does to the Doorman; null off his fight. `said`: null where it does nothing to him. */
export function hearDoors(es: EncSim): { readonly hear: (e: GameEvent) => void; readonly said: () => DoorsDo | null } | null {
  const g = doormansOf(es);
  const { stage } = (es.enc.mech?.[CAGE] as unknown as CageState | null)?.gate ?? {};
  const him = g === undefined || (stage !== "one" && stage !== "two") ? undefined : doorman(es, g);
  if (him === undefined) return null;
  const on = him.uid as number;
  let [gives, swings, shuts, back] = [0, 0, false, false];
  const hear = (e: GameEvent): void => {
    if (e.e !== "mech" || e.by !== CAGE) return;
    const his = (e.about?.foe as number | undefined) === on;
    if (his && (e.ev === "swung" || e.ev === "allOne")) gives += e.n;
    if (his && e.ev === "swung") swings += e.n;
    if (his && e.ev === "locked") shuts = true;
    if (e.ev === "unlocked") back = true;
  };
  return { hear, said: () => (gives === 0 && !back ? null : { on, gives, swings, shuts, back, ...(back ? { as: enemyId(g!.risen) } : {}) }) };
}

/** What ending the turn on `payload` now does to the Doorman. */
export function doorsAhead(es: EncSim, payload: string): DoorsDo | null {
  const doors = hearDoors(es);
  if (doors === null) return null;
  forecastTurn(es, { payload, listen: doors.hear });
  return doors.said();
}

/**
 * Unlocked, he turns one key at each turn's start, and his hits are harder by it for the rest of the fight: it goes on his
 * count, so his sign says one number, and what takes a count off (Lose Count) answers it.
 */
function turnKey(es: EncSim, g: DoormanGate, at: GateState): void {
  const him = es.enc.enemies.find((e) => (e.enemy as string) === g.risen);
  if (him === undefined || at.ring === undefined || at.ring.turned >= at.ring.hung) return;
  const { hung, turned } = at.ring;
  const n = keyWorth(keyStepIn(es.game, es.enc.caseId), turned + 1);
  at.ring = { hung, turned: turned + 1 };
  const port = cagePort(es, null);
  port.count(him.uid as number, n);
  port.emit("keyTurned", n, him.uid);
}

/** Each limb still out shows Derealizing (its move that says `fade`): it does not attack, and vanishes as the turn ends. */
function derealize(es: EncSim, g: WholeGate): void {
  const fade = enemyDef(es.game.content, enemyId(g.limb)).pattern.actions.find((a) => a.effect.some((o) => o.op === "mech" && o.id === CAGE && o.ev === "fade"));
  if (fade === undefined) return;
  for (const e of es.enc.enemies) if ((e.enemy as string) === g.limb) e.intent = { action: fade.id, hesitate: false };
}

/**
 * Since which of `turn` the computer in SCP-3125's room sleeps, is awake (Ruth sits down at it), and works: the last of them
 * that is there is what it does now.
 */
export type Computer = { readonly sleeps: number; readonly wakes?: number; readonly works?: number };

/**
 * What the screen reads of the last fights (cage `observe`): the stage, and the turn of it, from 1 (the fight's turn for the
 * Doorman's first form and for SCP-3125's first fight; for his second form, the turns since it came, so its first turn shown
 * is 1; the script's own turn in SCP-3125's second, from 2). The fight's captions read the lines by them
 * (client/dress.tsx). Absent off them.
 */
export type GateView = {
  readonly stage: GateStage;
  readonly turn: number;
  /** The cards SCP-3125's field has taken from his hand in its first fight, while it stands. */
  readonly taken?: readonly number[];
  /** The computer in the room, in both of SCP-3125's fights. */
  readonly computer?: Computer;
  /** He has Beast Mode (beast-mode.ts). */
  readonly beastMode?: true;
};

export function gateView(es: EncSim, s: CageState): { readonly gate?: GateView } {
  const g = gateOf(es);
  if (s.gate === undefined || g === undefined) return {};
  const { stage, since, taken } = s.gate;
  const turn = stage === "one" ? es.enc.turn : es.enc.turn - since;
  const works = PREPARES + 1;
  const computer: Computer | null = g.fight === "part" ? { sleeps: 1 } : g.fight === "whole" ? { sleeps: PREPARES, ...(onBoard(es, g.terminal).length > 0 ? { wakes: PREPARES } : {}), ...(turn >= works ? { works } : {}) } : null;
  return { gate: { stage, turn, ...(taken === undefined ? {} : { taken }), ...(computer === null ? {} : { computer }), ...(beastMode(s) ? { beastMode: true as const } : {}) } };
}

// ---- the page between the fights --------------------------------------------------------------------------------------------

/** The two ways once the Doorman is shut in for good, as the board's acts (core `HubActs`; `RunState.onward`): `mech:cage:enter` and `mech:cage:leave`. */
export const ENTER = "enter";
export const LEAVE = "leave";

/**
 * What it takes to break SCP-3125 in the setting he plays and how hard it hits, in the first of its fights and in the second.
 * Regression (a reader, 2026-12-25): two took the W because nothing told them before they went in.
 */
export function inThere(game: Game, run: Pick<RunState, "difficulty">): string {
  const gates = Object.values(game.content.cases).flatMap((c) => caseDataOf(game, c.id).gate ?? []);
  const [first, second] = gates.reduce<[string, WholeGate | null]>(([part, whole], g) => (g.fight === "part" ? [g.part, whole] : g.fight === "whole" ? [part, g] : [part, whole]), ["", null]);
  const { limb, nerves } = second!, each = nerves[run.difficulty === "hard" ? "hard" : "regular"];
  const defOf = (id: string) => enemyDef(game.content, enemyId(id));
  const hits = (id: string): number => Math.max(...defOf(id).pattern.actions.map((a) => a.effect.reduce((n, op) => n + (op.op === "attack" ? Number(op.amount) * Number(op.times) : 0), 0)));
  return `It breaks at ${enemyMaxHp(game, run, defOf(first))} Fright and hits for up to ${hits(first)}. In the second fight ${numberWord(each.length)} limbs break at ${each[0]} to ${each.at(-1)} Fright, and each hits for ${hits(limb)} or more.`;
}

export const goesOn = {
  /**
   * What he is asked. The players that search weigh neither: a run that is won is theirs, so they take it (`worth`), and only
   * who means to go on goes on.
   */
  menu: (game: Game, run: RunState): readonly HubOffer[] =>
    run.onward === undefined
      ? []
      : [
          // 2026-12-25, BRIEF 5.169, the owner's exact words: "Take the W"
          { payload: LEAVE, name: "Take the W", price: "", gives: `${COMES_TO.leave.won}. ${COMES_TO.leave.stays}.`, forced: true, worth: 1 },
          // 2026-12-25, BRIEF 5.169, the owner's words: "enter with Ruth"
          { payload: ENTER, name: "Enter with Ruth", price: LOST_THERE, gives: `${TWO_FIGHTS} ${inThere(game, run)} ${fieldSays(1, "it", FIELD_BLOCK)} ${COMES_TO.enter.won}. ${COMES_TO.enter.lost}.`, forced: true, worth: 0 },
        ],
  /** Takes one, or null for a payload that is not one of them. Going on starts the fight the run was asked about (core `HubActs.starts`); the run is won once nothing asks any more. */
  apply: (sim: Sim, payload: string): boolean => {
    if (sim.state.run.onward === undefined || (payload !== ENTER && payload !== LEAVE)) return false;
    if (payload === LEAVE) delete sim.state.run.onward;
    return true;
  },
};
