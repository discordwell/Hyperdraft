// The debt in a fight (synthesis 2.8, 3, 9.2; promises 23, 25 to 28, 43 to 46): the session arm's Bailiffs in every
// fight until paid, their manners, the feats heard and settled, the blessings that touch the chassis, and the Oathless's
// Sign Here. Every member runs under the engine's L62 comparison of the line's state (promise 27). Unit `debt-fight`.
//
// Session arm. As a fight opens (`debtInit`, before the first intents show) each owed debt's Bailiff comes in, oldest
// first, so he hits in their first turn as the case's foes do (7.1). At the Last Park the rails' Bailiffs sit down too.
// His hit is set again at every turn's start (`bailiff.ts` `sizeHits`). At her turn's end the debt hears the line's
// `landed`, reads the bar it carries, and settles it by `feats.ts` `settle` on the debts whose Bailiff stood as she
// landed (7.1: "the bar is read before the damage, while both Bailiffs stand"). Each debt let go leaves with its
// Bailiff, its blessing wakes, and the gods say the owner's line. A Bailiff knocked out is gone for the fight and his
// debt stands. The codex arm brings no Bailiff into a fight: its Bailiff's line waits on ask T3-judge-line.
//
// Chassis blessings, read awake (session) or held (codex): Frenzy's energy after the draw (LN344: core's afterDraw),
// Callus's and Nerve's Block at each turn's start, Shelter's on a fight's first turn, Overgrowth's Block kept and its
// Block as a fight opens, More's and Luck's cards. Regrowth is
// the run's (`run.ts`). Up the Sleeve's first card a turn costs less through core's `Mechanic.costLess` (ask
// T4-cost-less, built in this lane at T4 r4).
//
// Nothing here writes the line's state (L62): the line is read through `mechanics/state.ts` and its public events.

import type { ActionCardDef, Amount, CardFace, CardUid, EncSim, EnemyUid, Game, HitAnswer, IncomingHit, MechEvent, MechFault, TurnEnd } from "../../../../packages/core/src/index.ts";
import { addBlock, cardId, createCard, emitMech, gainPlace, loseBlock, opsIn, statusTableOf, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import { featName, settle } from "../feats.ts";
import { armOf, blessingWorks, debtRunOf, featsInput } from "../state.ts";
import type { BlessingId, Debt, DebtFrom, DebtState, Kind } from "../types.ts";
import { DEBT, DEBT_EV, DEBT_FOE_EVS, KINDS, LINE, LINE_EV, dueFlag, unpackBar } from "../types.ts";
import { DUES, DUES_STATUS, SIGNED_GOD, bailiffOf, bringBailiff, faceHit, godOf, leastHit, markOut, seatRails, sendOff, sizeHits, sizePlaced, walkIn } from "./bailiff.ts";
import { blessingNumbers } from "./blessings.ts";
import { OWNER_LINE } from "./observe.ts";
import { debtTuning } from "./tuning.ts";
import { numberWord } from "../line/say.ts";

export { DUES, DUES_STATUS };

// ---- Sign Here (2.12; the session attempt's 5.5) -------------------------------------------------------------------------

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

/** A blessing's number by key, at the game's tuning in its arm (the codex arm's own where the tuning names none). */
const sized = (game: Game, id: BlessingId, key: string): number => {
  const t = debtTuning(game);
  return blessingNumbers(t.bargain, id, t)[key] ?? 0;
};

const capital = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

// ---- the members ------------------------------------------------------------------------------------------------------------

/** The debt as a fight opens: the run's state copied; in the session arm each owed debt's Bailiff in, the park's rails' Bailiffs seated, Overgrowth's Block. */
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
  };
  // A debt's Bailiff comes to every fight until it goes: the oldest debt's as it opens, then one more at each turn's end
  // (`nextIn`), so a short fight meets one and a long one meets them all.
  sizePlaced(es);
  if (armOf(es.game) === "session" && s.owed[0] !== undefined) bringBailiff(es, s, s.owed[0]);
  seatRails(es, s);
  s.arrived = true;
  if (blessingWorks(es, "overgrowth")) addBlock(es, { unit: "player" }, sized(es.game, "overgrowth", "block"));
  return s;
}

/** Opens a debt in a fight. No card or foe opens one in either arm as built (Sign Here calls a Bailiff for no debt): kept for the arms' asks. */
export function openDebt(es: EncSim, s: DebtState, god: Kind, blessing: BlessingId | null, from: DebtFrom): Debt {
  const debt: Debt = { id: s.nextId, god, blessing, act: es.run.act, from };
  s.nextId += 1;
  s.owed.push(debt);
  emitMech(es, DEBT, DEBT_EV.owed, s.owed.length);
  return debt;
}

/** Her turn's start: Bailiffs knocked out are marked out (promise 45); every Bailiff's hit is set for this turn, doubling (promise 45); Callus's and Nerve's Block, and Shelter's on a fight's first turn. */
export function debtTurnStart(es: EncSim, s: DebtState): void {
  markOut(es, s);
  sizeHits(es, s);
  if (blessingWorks(es, "callus")) addBlock(es, { unit: "player" }, sized(es.game, "callus", "block"));
  if (blessingWorks(es, "nerve")) addBlock(es, { unit: "player" }, sized(es.game, "nerve", "block"));
  if (es.enc.turn === 1 && blessingWorks(es, "shelter")) addBlock(es, { unit: "player" }, sized(es.game, "shelter", "block"));
}

/** After the draw: Frenzy's energy (LN344: core's `afterDraw`, which runs after the turn's energy is set). */
export function debtAfterDraw(es: EncSim, s: DebtState): void {
  if (!blessingWorks(es, "frenzy")) return;
  const n = sized(es.game, "frenzy", "energy");
  if (n <= 0) return;
  es.enc.player.energy += n;
  es.log.emit({ e: "energy", delta: n, after: es.enc.player.energy });
}

/** The turn's end: hears `landed`, settles by `feats.ts` `settle` on `state.ts` `featsInput`, lets each debt go (his Bailiff leaves, the blessing wakes, the owner's line once; promises 19 to 23, 44), says "we've seen that". */
export function debtTurnEnd(es: EncSim, s: DebtState, end: TurnEnd): void {
  debtHears(es, s, end.heard);
  markOut(es, s);
  const next = waiting(es, s)[0];
  // None walks in on a fight already won.
  if (next !== undefined && es.enc.outcome === null && es.enc.enemies.some((e) => e.hp > 0)) bringBailiff(es, s, next);
}

/** The debts whose Bailiffs have not come to this fight yet, oldest first. */
function waiting(es: EncSim, s: DebtState): readonly Debt[] {
  return armOf(es.game) === "session" ? s.owed.filter((d) => !s.out.includes(d.id) && !s.standing.some((b) => b.debt === d.id)) : [];
}

/** What the gods do of a landing they hear, at her turn's end or from a card in the middle of it. */
export function debtHears(es: EncSim, s: DebtState, heard: readonly MechEvent[]): void {
  const landed = heard.find((e) => e.by === LINE && e.ev === LINE_EV.landed);
  if (landed !== undefined && s.owed.length > 0) {
    // `featsInput` reads the debt's own list of who stood, so a Bailiff the landing felled still takes his feat (7.1).
    const settlement = settle(featsInput(es, unpackBar(landed.n)));
    for (const seen of settlement.seen) if (!s.seen.includes(seen)) s.seen.push(seen);
    for (const { debt: id, feat } of settlement.letGo) letGo(es, s, id, featName(feat));
    if (settlement.refused.length > 0) emitMech(es, DEBT, DEBT_EV.seen, 1, () => "“We've seen that.”");
  }
}

/**
 * A debt let go by a feat: owed no more, its blessing awake for good, the owner's line said once with the feat that paid
 * it named, and its Bailiff gone. Only the session arm says a blessing wakes: a codex blessing works from the taking (T5
 * r7 finding 14).
 */
function letGo(es: EncSim, s: DebtState, id: number, feat: string): void {
  const debt = s.owed.find((d) => d.id === id);
  if (debt === undefined) return;
  s.owed = s.owed.filter((d) => d.id !== id);
  if (!s.letGo.includes(id)) s.letGo.push(id);
  const blessing = s.blessings.find((b) => b.debt === id);
  if (blessing !== undefined) blessing.awake = true;
  const his = s.standing.find((b) => b.debt === id);
  // 2026-12-13, LN264: the owner's line, built as given, said once for each debt a feat lets go (promise 23).
  if (!s.said.includes(id)) {
    s.said.push(id);
    emitMech(es, DEBT, DEBT_EV.letGo, id, () => `${capital(gods[debt.god].name)} lets the debt go for ${feat}. “${OWNER_LINE}”`, his === undefined ? undefined : { foe: his.uid as EnemyUid });
  }
  if (his !== undefined) sendOff(es, s, his.uid as EnemyUid);
}

/** Up the Sleeve: the first card she plays each turn costs less (core `playCost` reads it). Reads, never writes. */
export function debtCostLess(es: EncSim, _s: DebtState, _card: CardUid, _face: CardFace): number {
  return blessingWorks(es, "upTheSleeve") && es.enc.turnState.played === 0 ? sized(es.game, "upTheSleeve", "less") : 0;
}

/** The turn's draw: More's cards, and Luck's (the codex arm's). */
export function debtDraw(es: EncSim, _s: DebtState, chassis: number): number {
  const more = blessingWorks(es, "more") ? sized(es.game, "more", "cards") : 0;
  const luck = blessingWorks(es, "luck") ? sized(es.game, "luck", "cards") : 0;
  return chassis + more + luck;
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
export const debtComing = (es: EncSim, s: DebtState): number => waiting(es, s).length;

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

/** The debt's card operation (`call`, Sign Here's): a Bailiff walks in for this fight. The codex arm's Call rule waits on its numbers (left in the T4 result). */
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
  if (!(Number.isInteger(t.cut.maxHp) && t.cut.maxHp >= 0)) fault("tuning", `${path}.cut.maxHp`, `cut.maxHp is ${t.cut.maxHp}: a whole number, 0 or more`);
  if (!(Number.isInteger(t.cut.floor) && t.cut.floor >= 1)) fault("tuning", `${path}.cut.floor`, `cut.floor is ${t.cut.floor}: a whole number, 1 or more`);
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
