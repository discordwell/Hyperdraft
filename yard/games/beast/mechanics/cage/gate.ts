// The front gate's chain (A4 r3, the act-three author, 2026-12-21): Act 3's boss fight and the optional last fight after
// it, played in the one case (content/act3 `a3_gate`, its `mech.cage.gate`; types.ts `GateData`, `GateState`).
//
// - LN696: the first fight is the Doorman alone. When he is shut in, the room is cleared, and he unlocks his own cell
//   (cage `cleared`): his second form comes in, says his line (content/act3/script.ts `UNLOCKED_SAYS`), sits out the
//   things' turn as every arrival on his turn does (core rule 54), and so is out the turn after. It is bigger, hits
//   harder and calls things in (his moves, content/act3/things.ts; rules.ts `door` pays `allOne` for each shut in, and
//   ring.ts holds his keys). Shut that one in and it is over for good: everything
//   still loose goes (`afterDoors`), and no one else waiting at the gate comes through.
// - LN697: then the door of SCP-3125's room stands open, a figure that stands aside (types.ts `ThingData.aside`), and the
//   turn's end is the choice: press walks away (the fight is won, and the act's ending is the one that does not read the
//   script's flag), and `enter` goes in (his health back to full, 2026-12-24, as asked; then SCP-3125's part comes in, with
//   its field: the integrator's rule, LN741). Each end's words say what it does, the door's trait what is behind it (LN698:
//   the cost is read before entering).
// - LN699, LN711, LN723: once the part is shut in, the terminal comes in, and the script plays by the script's turn: T1 is
//   the end of the turn that shuts it in, Ruth at the computer and nothing to play (2026-12-24, as asked: it was a turn of
//   its own, so he had two to prepare); T2 his health back to full and his Block gone (his state reset, the one turn to
//   prepare) and the portal; T3 to T7 a spider entity at each turn's start, which hits as that turn ends, the portal gone at
//   T7's (nothing comes at T8), of which only the one in front reaches him (`inLine`); T8 every spider still out shows Derealizing (its `fade` move), and as T8 ends every
//   spider still loose vanishes, the terminal goes, and the fight is won with the script's flag set, and with the kept
//   flag where a spider is in a cell (LN715: that is a line in the ending).
//
// Core lets a module hold a cleared room open CLEARED_MOST (three) times a fight: his second form, the door, and the
// terminal. The part comes in at the choice, before the door goes, so the room is never cleared there.

import type { Arrival, EncSim, EnemyId, EnemyState, EnemyUid, FlagId, GameEvent } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, defeatEnemies, emitMech, enemyDef, enemyId, forecastTurn, healPlayer, hesitate, loseBlock, resume, rouse, setFlag } from "../../../../packages/core/src/index.ts";
import { FIGHT_TURNS, LAST_TURN, SCRIPT, SPIDERS } from "../../content/act3/script.ts";
import type { FightTurn, ScriptLine } from "../../content/act3/script.ts";
import type { CageState, GateData, GateStage, GateState } from "../types.ts";
import { CAGE, key } from "../types.ts";
import { caseDataOf, keyStepIn } from "./data.ts";
import { cagePort } from "./port.ts";
import { checkBag } from "./bag.ts";
import { keyWorth, ringWorth } from "./ring.ts";
import { REACHES } from "./room-words.ts";
import { scriptSaid } from "./words.ts";

/** The front gate's chain in this fight's room, or undefined in any other. */
export const gateOf = (es: EncSim): GateData | undefined => caseDataOf(es.game, es.enc.caseId).gate;

/** The things the chain writes beyond the room's first: his second form, SCP-3125's part and the five spiders (promise 23). */
export const GATE_WRITTEN = 2 + SPIDERS;

/** The chain's state as the fight starts: the Doorman alone. */
export function gateStart(es: EncSim): CageState["gate"] {
  if (gateOf(es) === undefined) return undefined;
  for (const e of es.enc.enemies) checkBag(es, e.uid);
  return { stage: "one", since: 0 };
}

/** The chain's next stage. His ring comes with him as he is unlocked, and goes when he does. */
const stageTo = (s: CageState, stage: GateStage, since: number): void => {
  const ring = stage === "two" ? s.gate?.ring : undefined;
  s.gate = { stage, since, ...(ring === undefined ? {} : { ring }) };
};

/** One thing comes in, as a call's does (index.ts `call`), and acts a turn later. `more`: where its moves begin. */
function bring(es: EncSim, s: CageState, enemy: string, more: Pick<Arrival, "skip"> = {}): EnemyUid {
  const id = enemyId(enemy);
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null, ...more });
  s.arrived[key(uid)] = es.enc.turn;
  checkBag(es, uid);
  cagePort(es, null).emit("arrived", 1, uid);
  return uid;
}

/**
 * A spider comes through, and it hits as this very turn ends: its 25 stands over it as it comes in. 2026-12-24, as asked, in
 * these words: "you effectively get two turns to prepare--you should only get one (the portal appears right away, but what's
 * in it doesn't come out right away, hence the delay)". So its first turn counts as one it has been here for (rules.ts
 * `turnStartRules`): 25, then 30, then 35.
 */
function comesThrough(es: EncSim, s: CageState, spider: string): void {
  const uid = bring(es, s, spider);
  s.arrived[key(uid)] = es.enc.turn - 1;
  const shows = es.enc.enemies.find((e) => e.uid === uid)?.intent;
  if (shows != null) rouse(es, uid, shows.action);
}

/** His health back to full: as he goes in (2026-12-24, as asked: "you should get a heal first"), and at the script's T2 (LN699). */
function mended(es: EncSim): void {
  const healed = healPlayer(es.run, es.run.maxHp);
  if (healed > 0) es.log.emit({ e: "hp", unit: { unit: "player" }, delta: healed, after: es.run.hp, cause: "heal" });
}

/** These go from the board, as things that flee do (core `defeatEnemies` "fled": no cell, no prize). */
const leave = (es: EncSim, uids: readonly EnemyUid[]): void => void defeatEnemies(es, uids, "fled");

const onBoard = (es: EncSim, enemy: string): EnemyUid[] => es.enc.enemies.filter((e) => (e.enemy as string) === enemy).map((e) => e.uid);

/** Whether a thing of this kind has been shut in this fight (core's defeated, caged). */
const shutIn = (es: EncSim, enemy: string): boolean => es.enc.defeated.some((d) => (d.enemy as string) === enemy && d.caged !== undefined);

/** A script line said to the log, in the script's own words (content/act3/script.ts), `n` its turn. */
function say(es: EncSim, lines: readonly ScriptLine[], turn: number): void {
  for (const l of lines) emitMech(es, CAGE, "script", turn, () => scriptSaid(l));
}

/** The script's turn now, T1 the one SCP-3125's part was shut in on; 0 off the script. A fight saved before 2026-12-24 may stand a turn behind. */
export function scriptTurn(es: EncSim, s: CageState): number {
  return s.gate?.stage === "script" || s.gate?.stage === "done" ? es.enc.turn - s.gate.since : 0;
}

/**
 * The room is cleared (cage `cleared.say`): true where the gate took it. His first form shut in brings his second; his
 * second shut in (and everything with him gone) brings the open door; the part shut in brings the terminal, and with it the
 * script's T1, a cutscene at the end of that turn. Anything else brings no one, and the fight is won.
 */
export function gateCleared(es: EncSim, s: CageState): boolean {
  const g = gateOf(es);
  if (g === undefined || s.gate === undefined) return false;
  const turn = es.enc.turn;
  switch (s.gate.stage) {
    case "one": {
      const uid = bring(es, s, g.risen);
      // What he opens his door to (types.ts `GateData.with`; 2026-12-24).
      if (g.with !== undefined) bring(es, s, g.with);
      stageTo(s, "two", turn);
      cagePort(es, null).emit("unlocked", 1, uid);
      return true;
    }
    case "two":
      bring(es, s, g.door);
      stageTo(s, "door", turn);
      return true;
    case "part":
      // T1 is over with this turn, so the terminal opens on T2's word.
      bring(es, s, g.terminal, { skip: 1 });
      stageTo(s, "script", turn - 1);
      say(es, SCRIPT[1] ?? [], 1);
      return true;
    default:
      return true;
  }
}

/**
 * After a door, at a turn's end or in the middle of one (Slam the Door, A Hundred Days): once his second form is shut in,
 * everything still loose flees and nothing more comes through the gate. Its going clears the room (`gateCleared`).
 */
export function afterDoors(es: EncSim, s: CageState): void {
  const g = gateOf(es);
  if (g === undefined || s.gate?.stage !== "two" || es.enc.outcome !== null || !shutIn(es, g.risen)) return;
  s.waiting = [];
  s.inCage = [];
  if (es.enc.enemies.length > 0) leave(es, es.enc.enemies.map((e) => e.uid));
}

/**
 * A turn's end before the cage's door (`hooks.turnEnd`): at the open door, `enter` puts his health back to full and brings
 * SCP-3125's part in, and the door goes; any other end walks away, and the door's going wins the fight.
 */
export function gateTurnEndBefore(es: EncSim, s: CageState, payload: string): void {
  const g = gateOf(es);
  if (g === undefined || s.gate?.stage !== "door") return;
  const door = onBoard(es, g.door);
  if (payload === GATE_ENTER) {
    mended(es);
    const uid = bring(es, s, g.part);
    stageTo(s, "part", es.enc.turn);
    cagePort(es, null).emit("entered", 1, uid);
  } else stageTo(s, "left", es.enc.turn);
  leave(es, door);
}

/**
 * A turn's end after the cage's door (`hooks.turnEnd`): the doors' aftermath (`afterDoors`), and the script's end: T8's,
 * where every spider still loose vanishes, the terminal goes, and the script's
 * flags are set.
 */
export function gateTurnEndAfter(es: EncSim, s: CageState): void {
  afterDoors(es, s);
  const g = gateOf(es);
  if (g === undefined || s.gate?.stage !== "script" || es.enc.outcome !== null) return;
  const t = scriptTurn(es, s);
  inLine(es, s);
  if (t < LAST_TURN) return;
  const spiders = onBoard(es, g.spider);
  if (spiders.length > 0) cagePort(es, null).emit("derealized", spiders.length);
  setFlag(es, g.won as FlagId);
  if (s.cells.some((c) => c.kinds.includes(g.spider))) setFlag(es, g.kept as FlagId);
  stageTo(s, "done", s.gate.since);
  // The last in the line goes first, and the one that would have reached him goes last; Ruth is there until they are gone.
  leave(es, [...spiders.reverse(), ...onBoard(es, g.portal), ...onBoard(es, g.terminal)]);
}

/**
 * A turn's start, after the cage's own (`hooks.turnStart`): the script's turn begins. T2 says its lines, puts his health back
 * to full, takes his Block and opens the portal; T3 to T7 each bring a spider, T7 closes the portal; T8 turns every spider
 * still out to Derealizing.
 */
export function gateTurnStart(es: EncSim, s: CageState): void {
  afterDoors(es, s);
  const g = gateOf(es);
  if (g !== undefined && s.gate?.stage === "two") {
    turnKey(es, g, s.gate);
    takeTurns(es, g, s.gate);
  }
  if (g === undefined || s.gate?.stage !== "script" || es.enc.outcome !== null) return;
  const t = scriptTurn(es, s);
  // T6 opens on the scene that ends T5, and T8 on the close: both once he has come through the turn before.
  // What the machine says of a fight turn comes before its spider (2026-12-23, as asked), so each is looked at alone.
  say(es, SCRIPT[t] ?? [], t);
  if (t === 2) {
    mended(es);
    loseBlock(es, { unit: "player" }, es.enc.player.block);
    bring(es, s, g.portal);
  }
  if ((FIGHT_TURNS as readonly number[]).includes(t)) {
    comesThrough(es, s, g.spider);
    if (t === (FIGHT_TURNS[FIGHT_TURNS.length - 1] as FightTurn)) leave(es, onBoard(es, g.portal));
  }
  delete s.gate.behind;
  if (t === LAST_TURN) derealize(es, g);
  else inLine(es, s);
}

/**
 * Only the first of the spiders loose reaches him (2026-12-22; room-words.ts): the others wait behind it and make no move,
 * though each still counts the turn (rules.ts `turnStartRules`), so one left waiting hits harder when it is the first.
 * Loose together they hit for 25, 55, 90 and 130, which no hand answered. Read again as each card is done and as the
 * turn's doors have shut, so the next steps up as the first goes into the cage, and its sign says so at once: with nobody
 * hitting on the turn the first went in, a blind player lasted 16 of 40.
 */
export function inLine(es: EncSim, s: CageState): void {
  const g = gateOf(es);
  if (g === undefined || s.gate?.stage !== "script" || es.enc.outcome !== null || scriptTurn(es, s) >= LAST_TURN) return;
  const waits = new Set(s.gate.behind);
  const line = es.enc.enemies.filter((e) => (e.enemy as string) === g.spider && s.arrived[key(e.uid)] !== es.enc.turn && !s.inCage.includes(e.uid as number));
  for (const [i, { uid }] of line.entries()) {
    if (i >= REACHES) {
      if (!waits.has(uid as number)) hesitate(es, uid);
      waits.add(uid as number);
    } else if (waits.delete(uid as number) && !s.prized.includes(uid as number)) resume(es, uid);
  }
  if (waits.size > 0) s.gate.behind = [...waits];
  else delete s.gate.behind;
}

/**
 * He and what he let in take turns (2026-12-22): on a turn the Doorman Unlocked hits, each of them waits and makes no move,
 * so a turn asks one thing. On the turn between, each of them counts as high as he does: they move half as often as they
 * did, and what comes in has to be felt.
 */
function takeTurns(es: EncSim, g: GateData, at: GateState): void {
  delete at.hits;
  const him = es.enc.enemies.find((e) => (e.enemy as string) === g.risen);
  if (him?.intent == null || him.intent.hesitate) return;
  const guests = es.enc.enemies.filter((e) => e.uid !== him.uid);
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
  const g = gateOf(es);
  if (g === undefined || (s.gate?.stage !== "one" && s.gate?.stage !== "two") || es.enc.outcome !== null || keyStepIn(es.game, es.enc.caseId) === 0) return;
  const { hung = 0, turned = 0 } = s.gate.ring ?? {};
  s.gate.ring = { hung: hung + 1, turned };
  const him = doorman(es, g);
  if (him !== undefined) cagePort(es, null).emit("keyHung", hung + 1, him.uid);
}

/** The Doorman, in whichever of his forms stands at the gate: his second, or alone in the room his first. */
const doorman = (es: EncSim, g: GateData): EnemyState | undefined => es.enc.enemies.find((e) => (e.enemy as string) === g.risen) ?? es.enc.enemies[0];

/**
 * What the end of the turn does to the Doorman (2026-12-22): all the Fright it brings him, `swings` of it his own door's,
 * whether that door shuts on him, and whether he unlocks his cell and comes back changed, whichever door it is.
 * Regression (a fresh player, 2026-12-22): blocking his whole hit gave him 65 Fright and brought in his second form, and
 * END TURN said only that Block stopped the hit.
 */
export type DoorsDo = { readonly on: number; readonly gives: number; readonly swings: number; readonly shuts: boolean; readonly back: boolean; /** What he comes back as, by its id, where he does. */ readonly as?: EnemyId };

/** Hears a turn's end on a copy for what it does to the Doorman; null off his fight. `said`: null where it does nothing to him. */
export function hearDoors(es: EncSim): { readonly hear: (e: GameEvent) => void; readonly said: () => DoorsDo | null } | null {
  const g = gateOf(es);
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
function turnKey(es: EncSim, g: GateData, at: GateState): void {
  const him = es.enc.enemies.find((e) => (e.enemy as string) === g.risen);
  if (him === undefined || at.ring === undefined || at.ring.turned >= at.ring.hung) return;
  const { hung, turned } = at.ring;
  const n = keyWorth(keyStepIn(es.game, es.enc.caseId), turned + 1);
  at.ring = { hung, turned: turned + 1 };
  const port = cagePort(es, null);
  port.count(him.uid as number, n);
  port.emit("keyTurned", n, him.uid);
}

/** Each spider still out shows Derealizing (its move that says `fade`): it does not attack, and vanishes as the turn ends. */
function derealize(es: EncSim, g: GateData): void {
  const fade = enemyDef(es.game.content, enemyId(g.spider)).pattern.actions.find((a) => a.effect.some((o) => o.op === "mech" && o.id === CAGE && o.ev === "fade"));
  if (fade === undefined) return;
  for (const e of es.enc.enemies) if ((e.enemy as string) === g.spider) e.intent = { action: fade.id, hesitate: false };
}

/** The end-turn payload that goes into SCP-3125's room (cage `endTurn`), offered only at the open door. */
export const GATE_ENTER = "enter";

/** Whether the turn's end now is the choice at the open door: press walks away, `enter` goes in. */
export const atDoor = (es: EncSim, s: CageState | null): boolean => s?.gate?.stage === "door" && gateOf(es) !== undefined;

/**
 * What the screen reads of the chain (cage `observe`): its stage, and the turn of it, from 1 (the fight's turn for the
 * Doorman's first form; for each later stage, the turns since it began, so the stage's first turn shown is 1; the
 * script's turn in the script). The fight's captions read the lines by them (client/dress.tsx). Absent off the gate.
 */
export type GateView = { readonly stage: GateStage; readonly turn: number; /** The cards the field in SCP-3125's room has taken from his hand, while it stands. */ readonly taken?: readonly number[] };

export function gateView(es: EncSim, s: CageState): { readonly gate?: GateView } {
  if (s.gate === undefined || gateOf(es) === undefined) return {};
  const turn = s.gate.stage === "one" ? es.enc.turn : es.enc.turn - s.gate.since;
  return { gate: { stage: s.gate.stage, turn, ...(s.gate.taken === undefined ? {} : { taken: s.gate.taken }) } };
}
