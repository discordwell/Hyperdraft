// The debt in a fight (synthesis 2.8, 9.2; promises 23, 25 to 28, 44, 45): the Bailiffs who come for her, their manners, the
// feats heard and settled, the Bailiffs on her side, the blessings that touch the chassis, and the Oathless's Sign Here.
// Every member runs under the engine's L62 comparison of the line's state (promise 27). Unit `debt-fight`.
//
// **They come for her.** As a fight opens (`debtInit`, before the first intents show) as many Bailiffs stand there as the
// act's number, the oldest debts' first (`atTheDoor`), and one more walks in at the end of each of her turns (`waiting`): a
// short fight in Act 1 meets one, a long one meets them all. At the Last Park the rails' Bailiffs sit down too.
// They take turns, one hit of theirs a turn (`bailiff.ts` `lineUp`). Each one's hit is set again at every turn's start (`sizeHits`). One knocked out is gone for the fight and his
// debt stands.
//
// **They come over to her.** At her turn's end the debt hears the line's `landed`, reads the bar it carries, and settles it by
// `feats.ts` `settle` on the debts whose Bailiff stood as she landed (7.1: "the bar is read before the damage, while both
// Bailiffs stand"). Each debt let go takes its Bailiff off the foes' side, the gods say the owner's line, and from that
// landing on he is hers for the run (`state.ts` `bailiffsYours`). After each landing every Bailiff on her side hits the foe
// she landed on, or if it fell the one with the most health, for `perTrick` for each trick of his god's kind she has landed
// this fight (`s.landed`). None of them ever takes Velvet's last health.
//
// Chassis blessings, from the moment she holds them: Frenzy's energy after the draw (LN344: core's afterDraw), Callus's
// Block at each turn's start, Overgrowth's Block kept and its Block as a fight opens, More's cards. Regrowth is the run's
// (`hub.ts`, `run.ts`). Up the Sleeve's first card a turn costs less through core's `Mechanic.costLess`.
//
// Nothing here writes the line's state (L62): the line is read through `mechanics/state.ts` and its public events.

import type { ActionCardDef, Amount, CardFace, CardUid, EncSim, EnemyUid, Game, HitAnswer, IncomingHit, MechEvent, MechFault, TurnEnd } from "../../../../packages/core/src/index.ts";
import { addBlock, cardId, createCard, dealHit, emitMech, gainPlace, loseBlock, opsIn, statusTableOf, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { featName, settle } from "../feats.ts";
import { blessingWorks, debtRunOf, featsInput } from "../state.ts";
import type { BlessingId, Debt, DebtFrom, DebtState, Kind } from "../types.ts";
import { DEBT, DEBT_EV, DEBT_FOE_EVS, KINDS, LINE, LINE_EV, dueFlag, emptyBar, unpackBar } from "../types.ts";
import { away, awayWords } from "./away.ts";
import { DUES, DUES_STATUS, SIGNED_GOD, atTheDoor, bailiffName, bailiffOf, bringBailiff, faceHit, godOf, leastHit, lineAtDoor, lineUp, markOut, seatRails, sendOff, sizeHits, sizePlaced, standsBy, waitsFirst, walkIn, yoursHits } from "./bailiff.ts";
import { hurtable } from "../line/effects.ts";
import { blessingNumbers } from "./blessings.ts";
import { foeLabel } from "../line/payload.ts";
import { partDid } from "../line/parts.ts";
import { part } from "../../content/keys.ts";
import { OWNER_LINE } from "./observe.ts";
import { debtTuning } from "./tuning.ts";
import { numberWord } from "../line/say.ts";

export { DUES, DUES_STATUS };

// ---- Sign Here (2.12) ------------------------------------------------------------------------------------------------

/** The debt's card operation: `call`, a Bailiff who walks in for this fight and collects nothing (types.ts `DebtCardAct`). */
export const CALL = "call";

/**
 * Sign Here, the Oathless's card (2.12): dealt into her hand for the fight by their `sign`, played once (it exhausts), and
 * gone with the fight (core's temporary card). A Bailiff walks in for this fight, and she draws 2: the session attempt's
 * 5.5, where no card opens a debt. Its words open on the Bailiff, so it never reads as Scout (`page.look-alike`). It is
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

/** The debt as a fight opens: the run's state copied, the Bailiffs at the door in (`atTheDoor`), the oldest debts' first, the park's rails' Bailiffs seated, Overgrowth's Block. */
export function debtInit(es: EncSim): DebtState {
  const r = debtRunOf(es.run);
  const s: DebtState = {
    blessings: (r?.blessings ?? []).map((b) => ({ ...b })),
    owed: (r?.owed ?? []).map((d) => ({ ...d })),
    letGo: [...(r?.letGo ?? [])],
    seen: [...(r?.seen ?? [])],
    nextId: r?.nextId ?? 1,
    standing: [],
    out: [],
    arrived: false,
    said: [],
    landed: emptyBar(),
  };
  // Promise 44: a debt's Bailiff comes to every fight until it goes. Promise 28 follows: none outlives the run.
  sizePlaced(es);
  for (const debt of s.owed.slice(0, atTheDoor(es.game, es.run.act))) bringBailiff(es, s, debt);
  lineAtDoor(es, s);
  seatRails(es, s);
  s.arrived = true;
  if (blessingWorks(es, "overgrowth")) addBlock(es, { unit: "player" }, sized(es.game, "overgrowth", "block"));
  return s;
}

/** Opens a debt in a fight. No card or foe opens one as built (Sign Here calls a Bailiff for no debt): the screen's count does (observe.ts). */
export function openDebt(es: EncSim, s: DebtState, god: Kind, blessing: BlessingId | null, from: DebtFrom): Debt {
  const debt: Debt = { id: s.nextId, god, blessing, act: es.run.act, from };
  s.nextId += 1;
  s.owed.push(debt);
  emitMech(es, DEBT, DEBT_EV.owed, s.owed.length);
  return debt;
}

/** Her turn's start: Bailiffs knocked out are marked out (promise 45); the one who had his turn goes to the back of the line; the one a fight opens with waits turn 1 out; every Bailiff's hit is set for this turn, doubling (promise 45); Callus's Block. */
export function debtTurnStart(es: EncSim, s: DebtState): void {
  markOut(es, s);
  lineUp(es, s);
  waitsFirst(es, s);
  sizeHits(es, s);
  if (blessingWorks(es, "callus")) addBlock(es, { unit: "player" }, sized(es.game, "callus", "block"));
}

/** After the draw: Frenzy's energy (LN344: core's `afterDraw`, which runs after the turn's energy is set). */
export function debtAfterDraw(es: EncSim, s: DebtState): void {
  if (!blessingWorks(es, "frenzy")) return;
  const n = sized(es.game, "frenzy", "energy");
  if (n <= 0) return;
  es.enc.player.energy += n;
  es.log.emit({ e: "energy", delta: n, after: es.enc.player.energy });
}

/** The turn's end: hears `landed`, settles by `feats.ts` `settle` on `state.ts` `featsInput`, lets each debt go (his Bailiff comes over to her, the owner's line once; promises 19 to 23, 44), says "we've seen that"; the Bailiffs on her side hit; then the next who is after her walks in. */
export function debtTurnEnd(es: EncSim, s: DebtState, end: TurnEnd): void {
  debtHears(es, s, end.heard);
  markOut(es, s);
  const next = waiting(s)[0];
  // None walks in on a fight already won.
  if (next !== undefined && es.enc.outcome === null && es.enc.enemies.some((e) => e.hp > 0)) bringBailiff(es, s, next);
}

/** The debts whose Bailiffs have not come to this fight yet, oldest first. */
function waiting(s: DebtState): readonly Debt[] {
  return s.owed.filter((d) => !s.out.includes(d.id) && !s.standing.some((b) => b.debt === d.id));
}

/** What the gods do of a landing they hear, at her turn's end or from a card in the middle of it. */
export function debtHears(es: EncSim, s: DebtState, heard: readonly MechEvent[]): void {
  const landed = heard.find((e) => e.by === LINE && e.ev === LINE_EV.landed);
  if (landed === undefined) return;
  const bar = unpackBar(landed.n);
  if (s.owed.length > 0) {
    const unpaid = away(es, bar)[0];
    // `featsInput` reads the debt's own list of who stood, so a Bailiff the landing felled still takes his feat (7.1).
    const settlement = settle(featsInput(es, bar));
    for (const seen of settlement.seen) if (!s.seen.includes(seen)) s.seen.push(seen);
    for (const { debt: id, feat } of settlement.letGo) letGo(es, s, id, featName(feat));
    if (settlement.refused.length > 0) emitMech(es, DEBT, DEBT_EV.seen, 1, () => "“We've seen that.”");
    else if (unpaid !== undefined) emitMech(es, DEBT, DEBT_EV.away, KINDS.indexOf(unpaid.god), () => awayWords(unpaid.god));
  }
  for (const k of KINDS) s.landed[k] += bar[k];
  yoursHit(es, landed.about?.foe ?? null);
}

/**
 * Every Bailiff on her side hits once: the foe she landed on, or if it is down the one with the most health of those it
 * was landed among. One they fell is felled by the landing (line/habits.ts `getUp`). Who steps in as a landing clears the room was not there for it, so nothing of it carries on to them.
 */
function yoursHit(es: EncSim, on: EnemyUid | null): void {
  for (const { hits: n, ...his } of yoursHits(es, emptyBar())) {
    if (es.enc.outcome !== null) return;
    const open = es.enc.enemies.filter((e) => hurtable(es, e.uid) > 0);
    const foe = open.find((e) => e.uid === on) ?? open.filter((e) => !e.justIn || standsBy(es, e)).sort((a, b) => b.hp - a.hp)[0];
    if (n <= 0 || foe === undefined) continue;
    emitMech(es, DEBT, DEBT_EV.helps, his.debt, () => `${capital(bailiffName(his.god))} hits ${foeLabel(es, foe.uid)} for you.`, { foe: foe.uid });
    dealHit(es, { src: "module", id: DEBT }, null, { unit: "enemy", uid: foe.uid }, Math.min(n, hurtable(es, foe.uid) + foe.block), false);
    if (es.run.relics.includes(part("crossed_ledger"))) partDid(es, "crossed_ledger", n);
  }
}

/** A debt let go by a feat, or by a place (line/spots2.ts, the Bought): owed no more, the owner's line said once with the feat that paid it named, and its Bailiff on her side from now on. */
export function letGo(es: EncSim, s: DebtState, id: number, feat: string): void {
  const debt = s.owed.find((d) => d.id === id);
  if (debt === undefined) return;
  s.owed = s.owed.filter((d) => d.id !== id);
  if (!s.letGo.includes(id)) s.letGo.push(id);
  const his = s.standing.find((b) => b.debt === id);
  // 2026-12-13, LN264: the owner's line, built as given, said once for each debt a feat lets go (promise 23).
  if (!s.said.includes(id)) {
    s.said.push(id);
    emitMech(es, DEBT, DEBT_EV.letGo, id, () => `${capital(gods[debt.god].name)} lets the debt go for ${feat}. “${OWNER_LINE}”`, his === undefined ? undefined : { foe: his.uid as EnemyUid });
  }
  if (his !== undefined) sendOff(es, s, his.uid as EnemyUid);
  if (s.blessings.some((b) => b.debt === id)) emitMech(es, DEBT, DEBT_EV.turned, id, () => `${capital(bailiffName(debt.god))} fights for you now.`, { own: { god: debt.god } });
}

/** Up the Sleeve: the first card she plays each turn costs less (core `playCost` reads it). Reads, never writes. */
export function debtCostLess(es: EncSim, _s: DebtState, _card: CardUid, _face: CardFace): number {
  return blessingWorks(es, "upTheSleeve") && es.enc.turnState.played === 0 ? sized(es.game, "upTheSleeve", "less") : 0;
}

/** The turn's draw: More's cards. */
export function debtDraw(es: EncSim, _s: DebtState, chassis: number): number {
  return chassis + (blessingWorks(es, "more") ? sized(es.game, "more", "cards") : 0);
}

/** Before Block: the Scab's Bailiff rots half her Block before his hit (promise 26). Nothing else of a hit is the debt's. */
export function debtBeforeBlock(es: EncSim, _s: DebtState, hit: IncomingHit): HitAnswer {
  if (hit.flags.includes(dueFlag("grind"))) {
    const rot = Math.round(es.enc.player.block * debtTuning(es.game).manners.rot);
    if (rot > 0) loseBlock(es, { unit: "player" }, rot);
  }
  return { pass: hit.amount, block: true };
}

/** Block kept: Overgrowth keeps all of it. */
export function debtKeepsBlock(es: EncSim, s: DebtState): number {
  return blessingWorks(es, "overgrowth") ? es.enc.player.block : 0;
}

/** Bailiffs told and not yet in: one for each debt whose Bailiff has still to walk in. */
export const debtComing = (_es: EncSim, s: DebtState): number => waiting(s).length;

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

/** The debt's card operation (`call`, Sign Here's): a Bailiff walks in for this fight. */
export const debtCardOp: {
  readonly apply: (es: EncSim, s: DebtState, ev: string, n: number, at: { readonly card: CardUid; readonly target: EnemyUid | null }) => void;
  readonly text: (ev: string, n: Amount, said: (noun: (n: number) => string) => string) => string;
} = {
  apply(es, s, ev, n) {
    if (ev !== CALL) throw new Error(`debt: no card operation ${ev} (debt.check)`);
    for (let k = 0; k < Math.max(1, Math.round(n)); k++) walkIn(es, s);
  },
  text(ev, n) {
    if (ev !== CALL) return `speak to the gods (${ev})`;
    return typeof n !== "number" || n === 1 ? `${gods[SIGNED_GOD].name}'s Bailiff walks in for this fight` : `${numberWord(n)} of ${gods[SIGNED_GOD].name.replace(/^The /, "the ")}'s Bailiffs walk in for this fight`;
  },
};

/** What the debt needs of the game (its `check`): a Bailiff for each god with `mech.debt.god`, Sign Here, the park's foes. */
export function debtCheck(game: Game): readonly MechFault[] {
  const out: MechFault[] = [];
  const t = debtTuning(game);
  const path = "tuning.mech.debt";
  const fault = (code: string, at: string, message: string) => out.push({ code, path: at, message });
  for (const k of ["hp", "hit"] as const) {
    const xs = t.bailiff[k];
    if (xs.length !== 4 || !xs.every((x) => Number.isInteger(x) && x >= 1)) fault("tuning", `${path}.bailiff.${k}`, `bailiff.${k} is [${xs.join(", ")}]: Acts 1 to 4, each a whole number of 1 or more`);
  }
  if (!(t.bailiff.perBlessing >= 0)) fault("tuning", `${path}.bailiff.perBlessing`, `bailiff.perBlessing is ${t.bailiff.perBlessing}: 0 or more`);
  if (!(t.bailiff.times >= 1)) fault("tuning", `${path}.bailiff.times`, `bailiff.times is ${t.bailiff.times}: 1 or more, so his hit never shrinks`);
  if (!(t.manners.cut >= 1)) fault("tuning", `${path}.manners.cut`, `manners.cut is ${t.manners.cut}: 1 or more`);
  if (!(t.manners.rot >= 0 && t.manners.rot <= 1)) fault("tuning", `${path}.manners.rot`, `manners.rot is ${t.manners.rot}: a share of her Block from 0 to 1`);
  if (t.yours.per.length !== 4 || !t.yours.per.every((x) => Number.isInteger(x) && x >= 0)) fault("tuning", `${path}.yours.per`, `yours.per is [${t.yours.per.join(", ")}]: Acts 1 to 4, each a whole number, 0 or more`);
  if (!(Number.isInteger(t.park.rails) && t.park.rails >= 0 && t.park.hp >= 1 && t.park.hit >= 0)) fault("tuning", `${path}.park`, "park: rails a whole number from 0, hp 1 or more, hit 0 or more");

  // A Bailiff for each god, wearing his god's flag on his hits, his face's hit no more than the debt's least size.
  for (const god of KINDS) {
    const least = leastHit(game, god);
    const id = bailiffOf(game, god);
    if (id === null) {
      fault("bailiff", "enemies", `no foe is ${gods[god].name}'s Bailiff (\`mech.debt.god\` "${god}"): every debt of that god comes in as one`);
      continue;
    }
    const attacks = (game.content.enemies[id]?.pattern.actions ?? []).flatMap((a) => opsIn(a.effect)).filter((op) => op.op === "attack");
    if (attacks.length === 0 || !attacks.every((op) => op.op === "attack" && (op.flags ?? []).includes(dueFlag(god)))) fault("bailiff", `enemies.${id}`, `${gods[god].name}'s Bailiff has a hit without \`${dueFlag(god)}\`: he collects in his god's coin (2.8)`);
    if (faceHit(game, id) > least) fault("bailiff", `enemies.${id}`, `${gods[god].name}'s Bailiff's face hits for ${faceHit(game, id)}, more than his least size (${least}): the debt sizes his hit as Dues on top of his face`);
  }
  const dues = statusTableOf(game).find((d) => d.id === DUES);
  if (dues === undefined || dues.behaviour !== "hitBonus") fault("dues", "statuses", `the pack states no \`${DUES}\` status that adds to hits (DUES_STATUS): a Bailiff wears his size as it`);

  let signs = false;
  for (const e of Object.values(game.content.enemies))
    for (const a of e.pattern.actions)
      for (const op of opsIn(a.effect)) {
        if (op.op !== "mech" || op.id !== DEBT) continue;
        if (!(DEBT_FOE_EVS as readonly string[]).includes(op.ev)) fault("enemy-op", `enemies.${e.id}.${a.id}`, `${e.name}'s ${a.name} asks the debt for ${op.ev}: it does ${DEBT_FOE_EVS.join(" and ")}`);
        if (op.ev === "sign") signs = true;
      }
  for (const c of Object.values(game.content.cards)) {
    if (c.type === "junk") continue;
    for (const face of [c.base, c.upgraded]) for (const op of opsIn(face.effect)) if (op.op === "mech" && op.id === DEBT && op.ev !== CALL) fault("card-op", `cards.${c.id}`, `${c.name} asks the debt for ${op.ev}: a card's word to it is ${CALL}`);
  }
  if (signs && game.content.cards[SIGN_HERE] === undefined) fault("sign-here", "cards", "a foe hands her Sign Here, and the pack's cards hold no sign_here (SIGN_HERE_DEF)");
  // Every foe that names a god is one of the four Bailiffs' kind of foe: no other foe collects.
  for (const e of Object.values(game.content.enemies)) if (godOf(e) === null && e.mech?.[DEBT] !== undefined) fault("bailiff", `enemies.${e.id}`, `${e.name}'s mech.debt names no god of ${KINDS.join(", ")}`);
  return out;
}
