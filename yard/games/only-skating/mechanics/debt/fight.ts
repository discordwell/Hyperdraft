// The debt in a fight (unit debt-fight; 2.5, 5, 11.2; promises 12, 14 to 18, 28). `debtInit` copies the run's debts
// into the fight and, at a boss, queues every one (fork breath's other arm: the oldest at a hard fight).
// `debtTurnStart`: each bail read since its last look tells the oldest debt not yet collected; the oldest told debt's
// Bailiff comes in, and at a boss one queued a turn; Nerve's Block (core `addBlock`); Winded set when she owed at their
// turn's start and her health fell, or while a Bailiff stands. `debtAfterDraw`: Speed's energy on a turn the line came
// through (LN344: core's `hooks.afterDraw`, no new member). `debtTurnEnd(heard)`: a `spun` of the 720 or more heard
// with its `landed` while she owes lets the oldest go (fork letoff-when; fork gift-size's rising bar) and the gods say
// the owner's line once; any other Bailiff that fell is beaten and takes his gift; her health and whether she owes are
// noted. `debtDraw`: Luck's card, one fewer while Winded and never two. `debtCleared` (most 3): every Bailiff told or
// queued comes in as the room would clear. `debtCardOp` `owe` and `debtEnemyOp` `push` open a debt, and `sign` hands
// her Sign Here; in a boss fight a debt's Bailiff comes in as it is opened. A Bailiff comes in through core `addEnemy`
// at the act's health, half again for each other debt owed (Bailiff's Receipt halves it), and wears his hit past his
// face's as Dues; one sent off by a 720 leaves through core `defeatEnemies`, fled. The Bailiffs a fight places and the
// Oathless wear Dues for each debt she owes (4.1). Nothing here writes the line's state (L62; promise 18): the line is
// read through `mechanics/state.ts` alone.

import type { ActionCardDef, Amount, CardFace, CardUid, EncSim, EnemyId, EnemyUid, Game, MechEvent, MechFault, RunState, StatusDef, TurnEnd } from "../../../../packages/core/src/index.ts";
import { addBlock, addEnemy, arrivalOrigin, cardId, changeStacks, createCard, defeatEnemies, emitMech, gainPlace, opsIn, statusTableOf, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import { lineTuning } from "../line/tuning.ts";
import { bailiffsStanding, debtRunOf, giftSizes, giftWorks, lineOf } from "../state.ts";
import type { Bailiff, Debt, DebtFrom, DebtState, Gift, PartyId } from "../types.ts";
import { DEBT, DEBT_EV, DEBT_FOE_EVS, LINE, LINE_EV } from "../types.ts";
import { OWNER_LINE } from "./observe.ts";
import { debtTuning } from "./tuning.ts";

// ---- what the debt adds to the pack ----------------------------------------------------------------------------------

/**
 * The status a foe wears for what she owes: a `hitBonus` that lasts the fight. A Bailiff the debt brings wears his hit
 * past his face's, his size by the act and by what she owes as he comes in (2.5, promise 16); a foe of a party whose
 * hit grows with her debts wears `DUES_PER_DEBT` for each debt she owes, as the count stands (4.1). The intent shows the
 * hit with them, and the chip says why. The pack's status table states it (`debtCheck`).
 */
export const DUES = "dues";
export const DUES_STATUS: StatusDef = { id: DUES, behaviour: "hitBonus", ticks: "never", name: "Dues", note: "Dues: each of its hits deals 1 more for each Dues, sized by what you owe." };

/**
 * 4.1's parties whose hits grow with what she owes, by the story's party id: the Bailiffs a fight places (not those
 * collecting a debt) 2 harder a hit for each debt, the Oathless 3 harder (sim7.py's party table: `2 * len(s.debts)`,
 * `3 * len(s.debts)`).
 */
export const DUES_PER_DEBT: Readonly<Partial<Record<PartyId, number>>> = { collectors: 2, turncoats: 3 };

/**
 * Sign Here, the Oathless's card (4.1; 11.3 item 8): dealt into her hand for the fight by their `sign`, played once
 * (it exhausts), and gone with the fight (core `addCard`'s temporary lifetime). It is not one of the 31 kinds: the pack
 * adds it to `content.cards` so the engine can make it, at rarity "special", so no reward or shop deals it.
 */
export const SIGN_HERE = cardId("sign_here");
const SIGN_FACE: CardFace = {
  cost: 0,
  keywords: ["exhaust"],
  effect: [
    { op: "draw", n: 2 },
    { op: "mech", id: DEBT, ev: "owe", n: 1 },
  ],
};
export const SIGN_HERE_DEF = {
  id: SIGN_HERE,
  name: "Sign Here",
  rarity: "special",
  archetype: "neutral",
  type: "skill",
  symbols: [],
  base: SIGN_FACE,
  upgraded: SIGN_FACE,
} as unknown as ActionCardDef;

// ---- the content the debt reads ------------------------------------------------------------------------------------------

/** The Bailiff: the content's enemy whose `mech.line.role` is "bailiff" (`FoeLine`), or null for content with none. */
export function bailiffOf(game: Game): EnemyId | null {
  for (const def of Object.values(game.content.enemies)) {
    const data = def.mech?.[LINE];
    if (data !== null && typeof data === "object" && !Array.isArray(data) && (data as { readonly role?: unknown }).role === "bailiff") return def.id;
  }
  return null;
}

/** The hit on the Bailiff's own face: the largest number an attack of his pattern deals (his Dues are what he hits past it). */
function faceHit(game: Game, id: EnemyId): number {
  let most = 0;
  for (const a of game.content.enemies[id]?.pattern.actions ?? [])
    for (const op of opsIn(a.effect)) if (op.op === "attack" && typeof op.amount === "number") most = Math.max(most, op.amount);
  return most;
}

/**
 * A Bailiff's size as he comes in (2.5; promise 16): the act's health and hit, both half again for each other debt she
 * owes (`bailiff.perOwed`), at `bailiff.scale` per cent (fork gift-size's round 1 arm); Bailiff's Receipt brings him in
 * at `receipt` of his health.
 */
export function bailiffSize(game: Game, run: RunState, others: number): { readonly hp: number; readonly hit: number } {
  const t = debtTuning(game).bailiff;
  const at = Math.min(3, Math.max(1, run.act)) - 1;
  const grow = ((1 + t.perOwed * Math.max(0, others)) * t.scale) / 100;
  const receipt = run.relics.includes(part("bailiffs_receipt")) ? debtTuning(game).receipt : 1;
  return { hp: Math.max(1, Math.round(t.hp[at]! * grow * receipt)), hit: Math.max(0, Math.round(t.hit[at]! * grow)) };
}

// ---- small readings of the fight -----------------------------------------------------------------------------------------

const onBoard = (es: EncSim, uid: number): boolean => es.enc.enemies.some((e) => (e.uid as number) === uid);
const standsFor = (s: DebtState, debt: number): Bailiff | undefined => s.standing.find((b) => b.debt === debt);
const drop = (xs: readonly number[], id: number): number[] => xs.filter((x) => x !== id);

/** The debt a 720 would let go now (fork letoff-when): the oldest owed, or with `standing` the oldest whose Bailiff stands or fell to this landing. Reads only. */
function letOffPick(es: EncSim, s: DebtState): Debt | undefined {
  if (debtTuning(es.game).letoffWhen === "owes") return s.owed[0];
  return s.owed.find((d) => standsFor(s, d.id) !== undefined);
}

/** Whether the line's events of a turn end hold a landing of 720 or more (the bar rises a half turn a let-off under fork gift-size's `rise`). */
function landed720(es: EncSim, s: DebtState, heard: readonly MechEvent[]): boolean {
  return spun720(es, s, heard) > 0;
}

/** The half turns of the turn end's landing when it is 720 or more (`landed720`), else 0. */
function spun720(es: EncSim, s: DebtState, heard: readonly MechEvent[]): number {
  const bar = lineTuning(es.game).seven20 + (debtTuning(es.game).bar === "rise" ? s.letOff : 0);
  if (!heard.some((e) => e.by === LINE && e.ev === LINE_EV.landed)) return 0;
  return heard.reduce((most, e) => (e.by === LINE && e.ev === LINE_EV.spun && e.n >= bar ? Math.max(most, e.n) : most), 0);
}

/** A foe's party, as its `mech.line` names it, or null. */
function partyOf(game: Game, id: EnemyId): PartyId | null {
  const data = game.content.enemies[id]?.mech?.[LINE];
  const party = data !== null && typeof data === "object" && !Array.isArray(data) ? (data as { readonly party?: unknown }).party : undefined;
  return typeof party === "string" ? (party as PartyId) : null;
}

/** 4.1: each foe of a party whose hit grows with her debts, collecting none itself, wears its Dues for each debt she owes now. */
export function refreshDues(es: EncSim, s: DebtState): void {
  for (const e of es.enc.enemies) {
    if (s.standing.some((b) => b.uid === (e.uid as number))) continue;
    const party = partyOf(es.game, e.enemy);
    const per = party === null ? 0 : (DUES_PER_DEBT[party] ?? 0);
    if (per === 0) continue;
    const has = (e.statuses as unknown as Record<string, number>)[DUES] ?? 0;
    const want = per * s.owed.length;
    if (has !== want) changeStacks(es, { unit: "enemy", uid: e.uid }, DUES, want - has);
  }
}

// ---- debts opened, collected, paid and let go --------------------------------------------------------------------------

/** Opens a debt in the fight (a gift's, or bare): the newest crack; in a boss fight its Bailiff comes in at once (promise 14). */
export function openDebt(es: EncSim, s: DebtState, gift: Gift | null, from: DebtFrom): Debt {
  const debt: Debt = { id: s.nextId, gift, from };
  s.nextId += 1;
  s.owed.push(debt);
  emitMech(es, DEBT, DEBT_EV.owed, s.owed.length);
  if (s.boss && es.enc.outcome === null) bringBailiff(es, s, debt.id);
  refreshDues(es, s);
  return debt;
}

/** Brings in the Bailiff of a debt: the act's size, half again for each other debt owed (promise 16), Bailiff's Receipt. */
export function bringBailiff(es: EncSim, s: DebtState, debt: number): EnemyUid {
  const id = bailiffOf(es.game);
  if (id === null) throw new Error('debt: the content has no Bailiff, an enemy whose mech.line.role is "bailiff" (debt.check)');
  const size = bailiffSize(es.game, es.run, s.owed.filter((d) => d.id !== debt).length);
  // T5 r2 (looker-first-timer 4): no foe row said whose debt a Bailiff collects, and beating Luck's loses Luck; a gift's
  // Bailiff is named by it on the board.
  const gift = s.owed.find((d) => d.id === debt)?.gift ?? null;
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: gift === null ? "Debt's Bailiff" : `${GIFT_NAMES[gift]}'s Bailiff`, ownStep: null, from: null, hp: size.hp });
  const dues = size.hit - faceHit(es.game, id);
  if (dues > 0) changeStacks(es, { unit: "enemy", uid }, DUES, dues);
  s.told = drop(s.told, debt);
  s.queued = drop(s.queued, debt);
  s.standing.push({ uid: uid as number, debt });
  emitMech(es, DEBT, DEBT_EV.bailiff, debt, undefined, { foe: uid });
  return uid;
}

/** Each Bailiff collecting a debt who is no longer on the board was beaten: the debt is paid, and his gift goes with him (promise 15). */
function payFallen(es: EncSim, s: DebtState): void {
  for (const b of [...s.standing]) {
    if (onBoard(es, b.uid)) continue;
    const debt = s.owed.find((d) => d.id === b.debt);
    s.standing = s.standing.filter((x) => x !== b);
    if (debt === undefined) continue;
    s.owed = s.owed.filter((d) => d.id !== debt.id);
    s.told = drop(s.told, debt.id);
    s.queued = drop(s.queued, debt.id);
    s.paid.push(debt.id);
    // T5 r2 (looker-screen S13): a debt with no gift has no gift for him to take.
    const said = debt.gift === null ? "The Bailiff is beaten. The debt is paid." : `${GIFT_NAMES[debt.gift]}'s Bailiff is beaten. The debt is paid, and he takes ${GIFT_NAMES[debt.gift]} with him.`;
    emitMech(es, DEBT, DEBT_EV.paid, debt.id, () => said, { foe: b.uid as EnemyUid });
  }
}

/** A 720 lets a debt go (promise 12): its gift hers for good, its Bailiff walks off if he stands (or stays fallen), and if he had not come he never does. `half`: the landing's half turns. */
function letGo(es: EncSim, s: DebtState, half: number): void {
  const debt = letOffPick(es, s);
  if (debt === undefined) return;
  s.owed = s.owed.filter((d) => d.id !== debt.id);
  s.told = drop(s.told, debt.id);
  s.queued = drop(s.queued, debt.id);
  if (debt.gift !== null) s.free.push(debt.gift);
  s.letOff += 1;
  s.letOffNow += 1;
  const his = standsFor(s, debt.id);
  if (his !== undefined) s.standing = s.standing.filter((b) => b !== his);
  // T5 r2 (looker-first-timer 4, looker-rules 12): the let-off named no debt, and said "A 720." of a 900.
  const what = debt.gift === null ? "a debt with no gift" : `${GIFT_NAMES[debt.gift]}'s debt`;
  emitMech(es, DEBT, DEBT_EV.letOff, debt.id, () => `A ${half * 180}. The dark gods let ${what} go: "${OWNER_LINE}"`, his === undefined ? undefined : { foe: his.uid as EnemyUid });
  if (his !== undefined && onBoard(es, his.uid)) defeatEnemies(es, [his.uid as EnemyUid], "fled");
}

/** A gift as the story names it. */
export const GIFT_NAMES: Readonly<Record<Gift, string>> = { speed: "Speed", air: "Air", grip: "Grip", nerve: "Nerve", luck: "Luck" };

// ---- the members --------------------------------------------------------------------------------------------------------

export function debtInit(es: EncSim): DebtState {
  const r = debtRunOf(es.run);
  const owed = (r?.owed ?? []).map((d) => ({ ...d }));
  const boss = es.enc.tier === "boss";
  const hardFight = debtTuning(es.game).breath === "hardFight" && es.enc.tier === "elite";
  const s: DebtState = {
    owed,
    free: [...(r?.free ?? [])],
    letOff: r?.letOff ?? 0,
    nextId: r?.nextId ?? 1,
    boss,
    told: [],
    // At a boss every debt she owes comes in, one a turn from the first turn (promise 14); fork breath's other arm sends
    // the oldest one's Bailiff at every hard fight.
    queued: boss ? owed.map((d) => d.id) : hardFight && owed.length > 0 ? [owed[0]!.id] : [],
    standing: [],
    paid: [],
    bailsSeen: lineOf(es)?.bails ?? 0,
    hpAtEnd: es.run.hp,
    owedAtEnd: owed.length > 0,
    winded: false,
    letOffNow: 0,
  };
  refreshDues(es, s);
  return s;
}

export function debtTurnStart(es: EncSim, s: DebtState): void {
  payFallen(es, s);
  // A bail while she owes tells the oldest debt not yet collected (promise 14), one for each bail since the last look.
  const bails = lineOf(es)?.bails ?? 0;
  for (let k = s.bailsSeen; k < bails; k++) {
    const next = s.owed.find((d) => !s.told.includes(d.id) && standsFor(s, d.id) === undefined);
    if (next === undefined) break;
    s.queued = drop(s.queued, next.id);
    s.told.push(next.id);
    emitMech(es, DEBT, DEBT_EV.told, s.told.length);
  }
  s.bailsSeen = Math.max(s.bailsSeen, bails);
  // The oldest told debt's Bailiff comes in, and at a boss one queued a turn.
  const told = s.told[0];
  if (told !== undefined) bringBailiff(es, s, told);
  const queued = s.queued[0];
  if (queued !== undefined && es.enc.outcome === null) bringBailiff(es, s, queued);
  // Nerve's Block, while it works (a gift is off while its Bailiff stands: promise 15).
  if (giftWorks(es, "nerve")) addBlock(es, { unit: "player" }, giftSizes(es.game).nerve.block);
  // Breath (promise 28): their turn took her health while she owed, or a Bailiff stands. One status, never two cards.
  const hit = debtTuning(es.game).breath === "winded" && s.owedAtEnd && es.run.hp < s.hpAtEnd;
  s.winded = hit || bailiffsStanding(es) > 0;
  if (s.winded) emitMech(es, DEBT, DEBT_EV.winded, 1);
  refreshDues(es, s);
}

export function debtAfterDraw(es: EncSim, _s: DebtState): void {
  // LN344: Speed's energy after the turn's energy is set; on a turn the line came through (round 1's: every turn).
  if (!giftWorks(es, "speed")) return;
  const speed = giftSizes(es.game).speed;
  if (speed.energy <= 0 || (!speed.everyTurn && lineOf(es)?.cameThrough !== true)) return;
  es.enc.player.energy += speed.energy;
  es.log.emit({ e: "energy", delta: speed.energy, after: es.enc.player.energy });
}

export function debtTurnEnd(es: EncSim, s: DebtState, end: TurnEnd): void {
  // The 720 first, whether its Bailiff stands or has just fallen to it (5); then the rest that fell are beaten.
  const half = s.owed.length > 0 ? spun720(es, s, end.heard) : 0;
  if (half > 0) letGo(es, s, half);
  payFallen(es, s);
  s.hpAtEnd = es.run.hp;
  s.owedAtEnd = s.owed.length > 0;
  s.winded = false;
  if (es.enc.outcome === null) refreshDues(es, s);
}

export function debtDraw(es: EncSim, s: DebtState, chassis: number): number {
  let n = chassis;
  if (giftWorks(es, "luck")) n += giftSizes(es.game).luck.cards;
  if (s.winded) n -= debtTuning(es.game).winded;
  return Math.max(0, n);
}

export const debtCleared = {
  most: 3,
  say(es: EncSim, s: DebtState, heard: readonly MechEvent[]): void {
    // Every Bailiff told or queued comes in together (2.5), but the one a 720 of this turn end lets go: he never comes.
    const spared = s.owed.length > 0 && landed720(es, s, heard) ? letOffPick(es, s)?.id : undefined;
    for (const debt of [...s.told, ...s.queued]) if (debt !== spared && es.enc.outcome === null) bringBailiff(es, s, debt);
  },
};

/** Bailiffs told or queued that have not come in. */
export function debtComing(_es: EncSim, s: DebtState): number {
  return s.told.length + s.queued.length;
}

export const debtEnemyOp = {
  apply(es: EncSim, s: DebtState, ev: string, n: number, by: EnemyUid | null): void {
    const times = Math.max(1, Math.round(n));
    if (ev === "push") {
      // The Owing: one more debt, unless she landed on that one this turn.
      if (by !== null && (lineOf(es)?.landedOn ?? []).includes(by as number)) return;
      for (let k = 0; k < times; k++) openDebt(es, s, null, "foe");
      return;
    }
    if (ev === "sign") {
      // The Oathless: Sign Here into her hand for the fight (core addCard's temporary card, 11.3 item 8).
      for (let k = 0; k < times; k++) {
        const uid = createCard(es.run, SIGN_HERE, 0, "encounter", gainPlace(es.state));
        es.log.emit({ e: "cardGained", card: uid, def: SIGN_HERE, tier: 0, lifetime: "encounter" });
        toHandOrDiscard(es, uid);
      }
      return;
    }
    throw new Error(`debt: no enemy operation ${ev} (debt.check)`);
  },
  text(ev: string, n: number): string {
    const times = Math.max(1, Math.round(n));
    if (ev === "push") return `${times === 1 ? "puts a debt" : `puts ${times} debts`} on you unless you landed on it this turn`;
    if (ev === "sign") return `hands you ${times === 1 ? "Sign Here" : `${times} Sign Heres`} for this fight`;
    return `speaks to the gods (${ev})`;
  },
};

export const debtCardOp = {
  apply(es: EncSim, s: DebtState, ev: string, n: number, _at: { readonly card: CardUid; readonly target: EnemyUid | null }): void {
    if (ev !== "owe") throw new Error(`debt: no card operation ${ev} (debt.check)`);
    for (let k = 0; k < Math.max(1, Math.round(n)); k++) openDebt(es, s, null, "card");
  },
  text(ev: string, n: Amount, said: (noun: (n: number) => string) => string): string {
    if (ev !== "owe") return `speak to the gods (${ev})`;
    if (n === 1) return "you owe one more debt";
    return `you owe ${said((k) => (k === 1 ? "debt" : "debts"))} more`;
  },
};

/** The module's `check`: a Bailiff foe with `mech.line.role` "bailiff" in the content; every `debt` operation's event is one it does. */
export function debtCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const t = debtTuning(game);
  const path = "tuning.mech.debt";
  for (const k of ["hp", "hit"] as const) {
    const xs = t.bailiff[k];
    if (xs.length !== 3 || !xs.every((x) => Number.isInteger(x) && x >= 1)) out.push({ code: "tuning", path: `${path}.bailiff.${k}`, message: `bailiff.${k} is [${xs.join(", ")}]: Acts 1 to 3, each a whole number of 1 or more` });
  }
  if (!(t.bailiff.perOwed >= 0)) out.push({ code: "tuning", path: `${path}.bailiff.perOwed`, message: `bailiff.perOwed is ${t.bailiff.perOwed}: 0 or more` });
  if (!(t.bailiff.scale > 0)) out.push({ code: "tuning", path: `${path}.bailiff.scale`, message: `bailiff.scale is ${t.bailiff.scale}: a per cent above 0` });
  if (!(Number.isInteger(t.winded) && t.winded >= 0)) out.push({ code: "tuning", path: `${path}.winded`, message: `winded is ${t.winded}: a whole number of cards, 0 or more` });
  if (!(t.receipt > 0 && t.receipt <= 1)) out.push({ code: "tuning", path: `${path}.receipt`, message: `receipt is ${t.receipt}: a share of a Bailiff's health above 0 and at most 1` });

  const bailiff = bailiffOf(game);
  if (bailiff === null) out.push({ code: "bailiff", path: "enemies", message: 'no enemy is the Bailiff (`mech.line.role` "bailiff"): every debt lands as one' });
  else {
    const least = Math.round((Math.min(...t.bailiff.hit) * t.bailiff.scale) / 100);
    if (faceHit(game, bailiff) > least) out.push({ code: "bailiff", path: `enemies.${bailiff}`, message: `the Bailiff's face hits for ${faceHit(game, bailiff)}, more than his least size (${least}): the debt sizes his hit by Dues on top of his face` });
  }
  const dues = statusTableOf(game).find((d) => d.id === DUES);
  if (dues === undefined || dues.behaviour !== "hitBonus") out.push({ code: "dues", path: "statuses", message: `the pack states no \`${DUES}\` status that adds to hits (DUES_STATUS): a Bailiff wears his size as it` });

  let signs = false;
  for (const e of Object.values(game.content.enemies))
    for (const a of e.pattern.actions)
      for (const op of opsIn(a.effect)) {
        if (op.op !== "mech" || op.id !== DEBT) continue;
        if (!(DEBT_FOE_EVS as readonly string[]).includes(op.ev)) out.push({ code: "enemy-op", path: `enemies.${e.id}.${a.id}`, message: `${e.name}'s ${a.name} asks the debt for ${op.ev}: it does ${DEBT_FOE_EVS.join(" and ")}` });
        if (op.ev === "sign") signs = true;
      }
  for (const c of Object.values(game.content.cards)) {
    if (c.type === "junk") continue;
    for (const face of [c.base, c.upgraded])
      for (const op of opsIn(face.effect))
        if (op.op === "mech" && op.id === DEBT && op.ev !== "owe") out.push({ code: "card-op", path: `cards.${c.id}`, message: `${c.name} asks the debt for ${op.ev}: a card's word to it is owe` });
  }
  if (signs && game.content.cards[SIGN_HERE] === undefined) out.push({ code: "sign-here", path: "cards", message: "an enemy hands her Sign Here, and the pack's cards hold no sign_here (SIGN_HERE_DEF)" });
  return out;
}

/**
 * Its run state as the run is between fights (for `run.close`): the fight's debts, free gifts and let-offs. A won fight
 * has no foe standing, so a Bailiff still listed as collecting fell with the room, and his debt is paid; a lost fight
 * leaves its debts as they stood.
 */
export function debtRunOfFight(s: DebtState, run: RunState): Pick<DebtState, "owed" | "free" | "letOff" | "nextId"> {
  const won = run.hp > 0;
  return { owed: s.owed.filter((d) => !won || standsFor(s, d.id) === undefined).map((d) => ({ ...d })), free: [...s.free], letOff: s.letOff, nextId: s.nextId };
}
