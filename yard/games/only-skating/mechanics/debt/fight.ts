// The debt in a fight (docs/yard/only-skating/daemons.md; promises 23, 25 to 28, 44): who of the gods' daemons is there and for which debt, the
// tricks heard and who goes home for them, the blessings that touch the chassis, and the Oathless's Sign Here.
// Every member runs under the engine's L62 comparison of the line's state (promise 27). Unit `debt-fight`.
//
// **Where she meets them.** At the stop the gift laid for him (`road.ts`), where everybody in the room is his; and beside the act's
// boss, as long as she owes: one at a time, and the next debt's steps in as the one before him is gone. Under his mark none of them is
// there, and what hangs there is the line's (`line/marks.ts`).
//
// **How a debt ends.** With the last who came for it. Beaten, it is gone and no god says anything. Or a landing does the
// trick he wants to see, right in front of him: the line works out who goes home by it before the blow falls (`LINE_EV.sends`), this does just that,
// and when that was the last of them his god lets the debt go and says so. 2026-12-23, the owner: "having the blessings is sufficient."
//
// Chassis blessings, from the moment she holds them: Frenzy's energy after the draw (LN344: core's afterDraw), Callus's
// Block at each turn's start, Overgrowth's Block kept and its Block as a fight opens, More's cards. Regrowth is the run's
// (`hub.ts`, `run.ts`). Up the Sleeve's first card a turn costs less through core's `Mechanic.costLess`.
//
// Nothing here writes the line's state (L62): the line is read through `mechanics/state.ts` and its public events.

import type { ActionCardDef, Amount, CardFace, CardUid, CaseDef, EncSim, EnemySlot, EnemyUid, FallenFoe, Game, HitAnswer, IncomingHit, MechEvent, MechFault, Op, RunState, TurnEnd, WaveDef } from "../../../../packages/core/src/index.ts";
import { addBlock, cardId, createCard, emitMech, gainPlace, opsIn, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { blessingWorks, debtRunOf, goesHomeNow } from "../state.ts";
import type { BlessingId, DebtRun, DebtState, Sends } from "../types.ts";
import { DEBT, DEBT_EV, DEBT_FOE_EVS, KINDS, LINE, LINE_EV } from "../types.ts";
import { foe } from "../../content/keys.ts";
import type { DaemonLot } from "./daemons.ts";
import { DAEMONS, HALF, NAMES, ONE_BAR, SIGNED_GOD, SIZES, bringNext, callIn, comesApart, daemonCame, daemonOf, fightOf, forget, godOfFight, healthAt, lotsOf, nameIn, numbersOf, ofDebt, roomIsHis, sendOff, sitsOut, timesAt, toCome } from "./daemons.ts";
import { blessingNumbers } from "./blessings.ts";
import { LAST_GATE, hereOf } from "./road.ts";
import { saidAsItWent } from "./said.ts";
import { debtTuning } from "./tuning.ts";
import { numberWord } from "../line/say.ts";

// ---- Sign Here (2.12) ------------------------------------------------------------------------------------------------

/** The debt's card operation: `call`, one of the gods' daemons walks in for this fight and for no debt (types.ts `DebtCardAct`). */
export const CALL = "call";

/**
 * Sign Here, the Oathless's card (2.12): dealt into her hand for the fight by their `sign`, played once (it exhausts), and
 * gone with the fight (core's temporary card). A Two-for-One walks in for this fight, and she draws 2: the session attempt's
 * 5.5, where no card opens a debt. Its words open on him, so it never reads as Scout (`page.look-alike`). It is
 * at rarity "special", so no reward or shop deals it; the pack adds it to its cards so the engine can make it.
 */
export const SIGN_HERE = cardId("sign_here");
const SIGN_FACE: CardFace = {
  cost: 0,
  keywords: ["exhaust"],
  effect: [
    { op: "mech", id: DEBT, ev: CALL, n: 1 },
    { op: "draw", n: 2 },
  ],
};
export const SIGN_HERE_DEF: ActionCardDef = { id: SIGN_HERE, name: "Sign Here", rarity: "special", archetype: "neutral", type: "skill", symbols: [], base: SIGN_FACE, upgraded: SIGN_FACE };

// ---- small readings ----------------------------------------------------------------------------------------------------------

/** A blessing's number by key, at the game's tuning. */
const sized = (game: Game, id: BlessingId, key: string): number => blessingNumbers(id, debtTuning(game))[key] ?? 0;

const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

// ---- the members ------------------------------------------------------------------------------------------------------------

/** The debt as a fight opens: the run's state copied; at his own stop the room is his, and at the act's boss the first debt's daemon stands there already, the others wait behind him; Overgrowth's Block. */
export function debtInit(es: EncSim): DebtState {
  const r = debtRunOf(es.run), act = Number(es.run.act), owed = (r?.owed ?? []).map((d) => ({ ...d }));
  const boss = es.enc.tier === "boss" && act <= LAST_GATE && owed.length > 0, here = boss ? null : hereOf(es.run);
  const s: DebtState = {
    blessings: (r?.blessings ?? []).map((b) => ({ ...b })),
    owed,
    letGo: [...(r?.letGo ?? [])],
    freed: [...(r?.freed ?? [])],
    nextId: r?.nextId ?? 1,
    here: boss ? { is: "gate", debt: owed[0]!.id, god: owed[0]!.god } : here,
    standing: [],
    waiting: boss ? owed.map((d) => d.id) : [],
    said: [],
    dice: Number(es.run.seed),
  };
  // The map says whose fight this is, and its case says whose people are in it: both, or it is nobody's.
  if (here?.is === "him" && es.enc.caseId === fightOf(here.god, act)) roomIsHis(es, s, here.debt);
  if (boss) bringNext(es, s);
  if (blessingWorks(es, "overgrowth")) addBlock(es, { unit: "player" }, sized(es.game, "overgrowth", "block"));
  return s;
}

/** His own fights as they have been met already, by how many times himself he was. */
const MET = new WeakMap<CaseDef, Map<number, CaseDef>>();
/** His own fight as this run meets it (core `run.meets`): he who comes last is as much bigger as what she held when she took his blessing makes him, and his people before him are as ever. */
export function hisFightMet(game: Game, r: DebtRun, run: RunState, kase: CaseDef): CaseDef {
  const god = godOfFight(kase.id as string), debt = god === null ? undefined : r.owed.find((d) => d.god === god && d.road.his !== null && d.road.his === run.map?.at), t = debtTuning(game), times = timesAt(t, debt?.held);
  if (god === null || times === 1) return kase;
  const known = MET.get(kase) ?? new Map<number, CaseDef>(), had = known.get(times);
  if (had !== undefined) return had;
  const act = Number(run.act), he = (hard: boolean): DaemonLot => lotsOf(t, god, act, hard, times).at(-1)!, { key, n } = he(false), hp = (hard: boolean): number => healthAt(t, key, act, "road", hard, times) * (ONE_BAR.has(key) ? n : 1);
  const slot = (x: EnemySlot): EnemySlot => ({ ...x, hp: hp(false), hardHp: hp(true) });
  const blow = (ops: readonly Op[] | undefined, hard: boolean): readonly Op[] | undefined => ops?.map((op) => (op.op === "attack" && typeof op.amount !== "number" ? { ...op, amount: { ...op.amount, per: he(hard).stepsIn } } : op));
  const last = kase.waves.length - 1;
  const met: CaseDef = last < 0
    ? { ...kase, enemies: kase.enemies.map(slot) as unknown as CaseDef["enemies"] }
    : { ...kase, waves: kase.waves.map((w, i): WaveDef => (i < last ? w : { ...w, enemies: w.enemies.map(slot) as unknown as WaveDef["enemies"], ...(w.onIn === undefined ? {} : { onIn: blow(w.onIn, false)! }), ...(w.hardOnIn === undefined ? {} : { hardOnIn: blow(w.hardOnIn, true)! }) })) };
  known.set(times, met);
  MET.set(kase, known);
  return met;
}

/** Her turn's start: whoever is only just in sits it out; Callus's Block. */
export function debtTurnStart(es: EncSim, s: DebtState): void {
  ends(es, s);
  sitsOut(es, s);
  if (blessingWorks(es, "callus")) addBlock(es, { unit: "player" }, sized(es.game, "callus", "block"));
}

/** After the draw: Frenzy's energy (LN344: core's `afterDraw`, which runs after the turn's energy is set). */
export function debtAfterDraw(es: EncSim, _s: DebtState): void {
  if (!blessingWorks(es, "frenzy")) return;
  const n = sized(es.game, "frenzy", "energy");
  if (n <= 0) return;
  es.enc.player.energy += n;
  es.log.emit({ e: "energy", delta: n, after: es.enc.player.energy });
}

/** The turn's end: whoever a landing sends home goes, and the debts nobody is there for any more are gone with them (promises 19 to 23, 44). */
export const debtTurnEnd = (es: EncSim, s: DebtState, end: TurnEnd): void => debtHears(es, s, end.heard);

/** What the gods do of a landing they hear, at her turn's end or from a card in the middle of it. */
export function debtHears(es: EncSim, s: DebtState, heard: readonly MechEvent[]): void {
  for (const e of heard) if (e.by === LINE && e.ev === LINE_EV.sends) for (const { id, feat } of (e.about?.own as unknown as Sends).who) homeWith(es, s, id, feat);
  ends(es, s);
}

/** A feat sends one home: a body of him, or him; and with the last who came for his debt the debt goes. In the last fight it is the debt itself. */
function homeWith(es: EncSim, s: DebtState, id: number, feat: string): void {
  if (Number(es.run.act) > LAST_GATE) return letGo(es, s, id, feat);
  const his = s.standing.find((x) => x.uid === id);
  if (his === undefined) return;
  if (his.bodies > 1) {
    his.bodies -= 1;
    return sent(es, his.debt, id, feat);
  }
  const debt = s.owed.find((d) => d.id === his.debt), last = ofDebt(es, s, his.debt).every((x) => x === his) && !toCome(es, s, his.debt);
  if (debt !== undefined && last) return letGo(es, s, debt.id, feat);
  if (his.down === true) return;
  sent(es, his.debt, id, feat);
  sendOff(es, id);
}
const sent = (es: EncSim, debt: number, uid: number, feat: string): void => emitMech(es, DEBT, DEBT_EV.sent, debt, () => `${capital(feat)}: ${nameIn(es, uid)} goes home.`, { foe: uid as EnemyUid });

/** A debt let go by a feat, or by a place (line/spots2.ts, the Bought): owed no more, what its god says to it said once with the feat that did it named, and whoever came for it gone. */
export function letGo(es: EncSim, s: DebtState, id: number, feat: string): void {
  const debt = s.owed.find((d) => d.id === id);
  if (debt === undefined) return;
  rid(s, id);
  const his = ofDebt(es, s, id), one = s.standing.find((x) => x.debt === id);
  // What its god says to it, once (promise 23): the owner's line to the first of a run (said.ts).
  if (!s.said.includes(id)) {
    s.said.push(id);
    s.freed.push(id);
    emitMech(es, DEBT, DEBT_EV.letGo, id, () => `${capital(gods[debt.god].name)} lets the debt go for ${feat}. “${saidAsItWent(s, id, Number(es.run.seed))}”`, one === undefined ? undefined : { foe: one.uid as EnemyUid });
  }
  for (const x of his) sendOff(es, x.uid);
}
function rid(s: DebtState, id: number): void {
  s.owed = s.owed.filter((d) => d.id !== id);
  s.waiting = s.waiting.filter((x) => x !== id);
  if (!s.letGo.includes(id)) s.letGo.push(id);
}

/** The debts whose last daemon has gone and was not sent home: beaten, and gone without a word. Asked wherever a landing has been heard, as her turn starts and as the fight closes. */
export function ends(es: EncSim, s: DebtState): void {
  for (const d of [...s.owed]) {
    const came = s.standing.filter((x) => x.debt === d.id);
    if (came.length === 0 || ofDebt(es, s, d.id).length > 0 || toCome(es, s, d.id)) continue;
    rid(s, d.id);
    emitMech(es, DEBT, DEBT_EV.beaten, d.id, () => `You owe ${gods[d.god].name} nothing any more.`, { foe: came.at(-1)!.uid as EnemyUid });
  }
  forget(es, s);
}

/** The fight is won or lost: every debt whose daemon it was about is gone with a win, his own fight's or a boss's, and nobody leaves an act owing. */
export function closes(es: EncSim, s: DebtState): void {
  ends(es, s);
  if (es.enc.outcome !== "victory") return;
  for (const d of [...s.owed]) if (es.enc.tier === "boss" || (s.here?.is === "him" && s.here.debt === d.id)) rid(s, d.id);
}

/**
 * One of them has left the board. A Two-for-One she has felled leaves two halves where he stood; and beside a boss the next debt's
 * daemon steps in the moment the one before him is gone, whoever else stands there. Both before the room counts as cleared, or the fight would be over.
 */
export function debtGone(es: EncSim, s: DebtState, uid: EnemyUid, fallen: FallenFoe): void {
  const his = s.standing.find((x) => x.uid === (uid as number));
  // Up again at once, by the line's own rule (Encore): he has not gone.
  if (his === undefined || es.enc.outcome !== null || es.enc.enemies.some((e) => e.uid === uid)) return;
  his.down = true;
  // One whom the landing's trick sends home goes in one piece, whatever its blow does to him.
  if (fallen.was.enemy === foe(DAEMONS.hands.small) && !fallen.left && !goesHomeNow(es, uid as number)) {
    const at = es.enc.enemies.findIndex((e) => fallen.behind.includes(e.uid));
    comesApart(es, s, his, at < 0 ? es.enc.enemies.length : at);
  }
  if (s.waiting.length > 0 && ofDebt(es, s, his.debt).length === 0) bringNext(es, s);
}

/** Up the Sleeve: the first card she plays each turn costs less (core `playCost` reads it). Reads, never writes. */
export function debtCostLess(es: EncSim, _s: DebtState, _card: CardUid, _face: CardFace): number {
  return blessingWorks(es, "upTheSleeve") && es.enc.turnState.played === 0 ? sized(es.game, "upTheSleeve", "less") : 0;
}

/** The turn's draw: More's cards. */
export function debtDraw(es: EncSim, _s: DebtState, chassis: number): number {
  return chassis + (blessingWorks(es, "more") ? sized(es.game, "more", "cards") : 0);
}

/** Before Block: a blow she could have kept off altogether goes past it (types.ts `HitFlag` "past"). Nothing else of a hit is the debt's. */
export const debtBeforeBlock = (_es: EncSim, _s: DebtState, hit: IncomingHit): HitAnswer => ({ pass: hit.amount, block: !hit.flags.includes("past") });

/** Block kept: Overgrowth keeps all of it. */
export const debtKeepsBlock = (es: EncSim, _s: DebtState): number => (blessingWorks(es, "overgrowth") ? es.enc.player.block : 0);

/** Those who are still to step in beside this boss, each once the one before him is gone. */
export const debtOnFall = (_es: EncSim, s: DebtState): number => s.waiting.length;

/** The debt's enemy operation (`sign`): Sign Here into her hand for the fight. */
export const debtEnemyOp: { readonly apply: (es: EncSim, s: DebtState, ev: string, n: number, by: EnemyUid | null) => void; readonly text: (ev: string, n: number) => string } = {
  apply(es, _s, ev, n) {
    if (ev !== "sign") throw new Error(`debt: no enemy operation ${ev} (debt.check)`);
    for (let k = 0; k < Math.max(1, Math.round(n)); k++) {
      const uid = createCard(es.run, SIGN_HERE, 0, "encounter", gainPlace(es.state));
      es.log.emit({ e: "cardGained", card: uid, def: SIGN_HERE, tier: 0, lifetime: "encounter" });
      toHandOrDiscard(es, uid);
    }
  },
  text(ev, n) {
    const times = Math.max(1, Math.round(n));
    if (ev === "sign") return times === 1 ? "hands you Sign Here for this fight" : `hands you ${times} Sign Heres for this fight`;
    return `speaks to the gods (${ev})`;
  },
};

/** The debt's card operation (`call`, Sign Here's): one of the gods' daemons walks in for this fight. */
export const debtCardOp: {
  readonly apply: (es: EncSim, s: DebtState, ev: string, n: number, at: { readonly card: CardUid; readonly target: EnemyUid | null }) => void;
  readonly text: (ev: string, n: Amount, said: (noun: (n: number) => string) => string) => string;
} = {
  apply(es, s, ev, n) {
    if (ev !== CALL) throw new Error(`debt: no card operation ${ev} (debt.check)`);
    for (let k = 0; k < Math.max(1, Math.round(n)); k++) callIn(es, s);
  },
  text(ev, n) {
    if (ev !== CALL) return `speak to the gods (${ev})`;
    const who = NAMES[DAEMONS[SIGNED_GOD].small];
    return typeof n !== "number" || n === 1 ? `a ${who.one} walks in for this fight` : `${numberWord(n)} ${who.many} walk in for this fight`;
  },
};

/** What the debt needs of the game (its `check`): every daemon with his numbers, each god's fight in each act, Sign Here. */
export function debtCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const t = debtTuning(game);
  const fault = (code: string, at: string, message: string) => out.push({ code, path: at, message });
  for (const god of KINDS) {
    for (const size of SIZES) {
      const key = DAEMONS[god][size], his = daemonOf(game.content.enemies[foe(key)]);
      if (his?.god !== god || his.size !== size) fault("daemon", `enemies.${key}`, `${key} is not stated as ${gods[god].name}'s ${size} one (mech.debt)`);
      if (numbersOf(t, key) === undefined) fault("tuning", `tuning.mech.debt.daemons.${key}`, `${key} has no numbers`);
    }
    for (const act of [1, 2, 3]) if (game.content.cases[fightOf(god, act)] === undefined) fault("fight", `cases.${fightOf(god, act)}`, `${gods[god].name}'s daemon has no fight of his own in Act ${act}`);
  }
  if (daemonOf(game.content.enemies[foe(HALF)])?.god !== SIGNED_GOD) fault("daemon", `enemies.${HALF}`, "what climbs out of a Two-for-One is none of the Catch's");

  let signs = false;
  for (const e of Object.values(game.content.enemies)) {
    if (daemonOf(e) === null && e.mech?.[DEBT] !== undefined) fault("daemon", `enemies.${e.id}`, `${e.name}'s mech.debt names no god of ${KINDS.join(", ")} or no rank`);
    for (const a of e.pattern.actions)
      for (const op of opsIn(a.effect)) {
        if (op.op !== "mech" || op.id !== DEBT) continue;
        if (!(DEBT_FOE_EVS as readonly string[]).includes(op.ev)) fault("enemy-op", `enemies.${e.id}.${a.id}`, `${e.name}'s ${a.name} asks the debt for ${op.ev}: it does ${DEBT_FOE_EVS.join(" and ")}`);
        if (op.ev === "sign") signs = true;
      }
  }
  for (const c of Object.values(game.content.cards)) {
    if (c.type === "junk") continue;
    for (const face of [c.base, c.upgraded]) for (const op of opsIn(face.effect)) if (op.op === "mech" && op.id === DEBT && op.ev !== CALL) fault("card-op", `cards.${c.id}`, `${c.name} asks the debt for ${op.ev}: a card's word to it is ${CALL}`);
  }
  if (signs && game.content.cards[SIGN_HERE] === undefined) fault("sign-here", "cards", "a foe hands her Sign Here, and the pack's cards hold no sign_here (SIGN_HERE_DEF)");
  return out;
}
