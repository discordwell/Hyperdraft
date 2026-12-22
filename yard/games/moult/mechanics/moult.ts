// Shell, the moult, Might, limbs and the cast: the rule the whole game leans on. Shell is core's Block, kept from turn to
// turn and held to what her shell can take; Might is core's Grit. The cards say what they do in the names of kinds.ts: a
// new word is a line there and a line in DOES or COUNTS here.

import type { ActionId, CardDef, CardFace, CardUid, Effect, EffectCtx, EncSim, EnemyDef, EnemyUid, Game, Json, Mechanic, Op, Subject, UnitRef } from "../../../packages/core/src/index.ts";
import {
  addBlock, applyStatus, changeEnergy, dealHit, defOf, drive, emitMech, enemyByUid, enemyDef, evalAmount, evalCondition, fireHook, loseBlock, loseHp, opsIn, pushEffect, showMove, standingOr, staticsOf,
} from "../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does, Happened, Need, Rule, Side } from "./kinds.ts";
import { MOULT } from "./kinds.ts";
import { cardWords } from "./words.ts";

/** What a shell holds, what she walks in wearing, the Shell that makes 1 Might, how much more a shell holds after a moult, what a moult costs. */
export const TUNING = { holds: 30, wears: 12, per: 5, grows: 5, cost: 1, limbs: 4 };

/** The id of the move a foe makes when it smells her. Every foe with a quiet move has one, and no order names it. */
export const LUNGE = "lunge" as ActionId;

type Event = { readonly ev: Happened; readonly n: number; readonly foe?: EnemyUid; readonly card?: CardUid; readonly seen: number };

export type Fight = {
  /** What her shell holds now. */
  holds: number;
  /** Shell shed this turn, in the last moult and in the biggest of the fight; moults this turn and this fight; of the turn's own, how many are used. */
  shedNow: number; shedLast: number; shedMost: number; moultsNow: number; moults: number; own: number;
  /** Limbs lost; how many of them cost no card. */
  lost: number; spared: number;
  /** The cast that lies there (0: none), and the one that stands in front of her. */
  cast: number;
  stand: { hp: number; of: number } | null;
  /** Shell she gains straight after her next moult; the next hits that miss her. */
  eyes: number; slip: number;
  grips: { readonly foe: EnemyUid; readonly n: number }[];
  /** Foes that turned on her this turn, smelling a moult. */
  smelt: EnemyUid[];
  /** The next card costs nothing (Tilting Oil). The wedge: 0 unused, 1 foes do half this turn, 2 used. */
  oil: boolean; wedge: 0 | 1 | 2;
  /** Shell the card being played has cost her. */
  dropped: number;
  queue: Event[]; reacting: boolean; now: Event | null;
};

const PLAYER: UnitRef = { unit: "player" };
const SELF: EffectCtx = { source: { src: "module", id: MOULT }, target: null, subject: null, paired: false };
const own = (ev: Does, n = 1): Op => ({ op: "mech", id: MOULT, ev, n });
const s0 = (s: Fight | Json): Fight => s as unknown as Fight;

const rules = (es: EncSim, of: Rule): number[] => staticsOf(es, "mech").flatMap((s) => (s.id === MOULT && s.of === of ? [s.n] : []));
export const holdsRule = (es: EncSim, of: Rule): boolean => rules(es, of).length > 0;
const sum = (es: EncSim, of: Rule): number => rules(es, of).reduce((n, x) => n + x, 0);

const foes = (es: EncSim): EnemyUid[] => es.enc.enemies.map((e) => e.uid);
const soft = (es: EncSim): boolean => es.enc.player.block === 0;

// ---- what happened, and who answers it ------------------------------------------------------------------------------

/** Keeps what happened for whoever answers it: after the words of the card being played, or at once where none is. */
function later(es: EncSim, s: Fight, ev: Happened, n = 0, about: { foe?: EnemyUid; card?: CardUid } = {}): void {
  s.queue.push({ ev, n, ...about, seen: es.enc.piles.habits.length });
  if (es.enc.piles.resolving === null) react(es, s);
}
function react(es: EncSim, s: Fight): void {
  if (s.reacting || s.queue.length === 0) return;
  s.reacting = true;
  pushEffect(es, [own("react")], SELF, null);
}
function answer(es: EncSim, s: Fight): void {
  const next = s.queue.shift();
  s.now = next ?? null;
  if (next === undefined) {
    s.reacting = false;
    return;
  }
  pushEffect(es, [own("react")], SELF, null);
  const subject: Subject | undefined = next.foe !== undefined ? { subj: "enemy", uid: next.foe } : next.card !== undefined ? { subj: "card", uid: next.card } : undefined;
  const { habits } = es.enc.piles;
  fireHook(es, { on: "mech", id: MOULT, ev: next.ev, ...(subject === undefined ? {} : { subject }) }, (by) => by.src !== "habit" || habits.indexOf(by.card) < next.seen);
}

// ---- the moult ------------------------------------------------------------------------------------------------------

/** The Might a moult of `n` Shell gives now. */
export function mightOf(es: EncSim, s: Fight, n: number): number {
  if (s.moults === 0 && holdsRule(es, "borrowed")) return 0;
  return Math.floor(n / TUNING.per) * Math.max(1, ...rules(es, "rate"));
}

const attacks = (def: EnemyDef, action: ActionId): boolean => {
  const move = def.pattern.actions.find((a) => a.id === action);
  return move !== undefined && opsIn(move.effect).some((op) => op.op === "attack");
};
/** The foes that would drop what they show and go for her if she moulted now. */
export function smellers(es: EncSim): EnemyUid[] {
  if (holdsRule(es, "unsmelt")) return [];
  return es.enc.enemies.flatMap((e) => {
    const def = enemyDef(es.game.content, e.enemy);
    const i = e.intent;
    return i === null || i.hesitate || attacks(def, i.action) || !def.pattern.actions.some((a) => a.id === LUNGE) ? [] : [e.uid];
  });
}
function smell(es: EncSim, s: Fight): void {
  const turned = smellers(es);
  for (const uid of turned) {
    showMove(es, uid, LUNGE);
    s.smelt.push(uid);
    emitMech(es, MOULT, "smelt", 1, () => `${enemyDef(es.game.content, enemyByUid(es, uid)!.enemy).name} smells it.`, { foe: uid });
  }
}

function moult(es: EncSim, s: Fight): void {
  const shed = es.enc.player.block;
  const might = mightOf(es, s, shed);
  const back = s.lost;
  loseBlock(es, PLAYER, shed);
  s.shedLast = shed;
  s.shedNow += shed;
  s.shedMost = Math.max(s.shedMost, shed);
  s.cast = shed;
  s.moultsNow += 1;
  s.moults += 1;
  s.holds += TUNING.grows;
  s.lost = 0;
  if (holdsRule(es, "oil")) s.oil = true;
  emitMech(es, MOULT, "moult", shed, () => (might > 0 ? `She climbs out. ${shed} Shell off, ${might} Might.` : `She climbs out. ${shed} Shell off.`));
  if (might > 0) applyStatus(es, PLAYER, "grit", might, { ...SELF, source: { src: "case" } });
  const kept = Math.min(shed, sum(es, "keeps"));
  const after = kept + s.eyes;
  s.eyes = 0;
  if (after > 0) addBlock(es, PLAYER, after, SELF.source);
  smell(es, s);
  later(es, s, "moulted", shed);
  for (let k = 0; k < back; k++) later(es, s, "regrown", 1);
}

/** The turn's own moults she has left, and what one costs now. */
export const ownMoults = (es: EncSim, s: Fight): number => 1 + sum(es, "moults") - s.own;
export const moultCost = (es: EncSim): number => (holdsRule(es, "freeMoult") ? 0 : TUNING.cost);

function whyNotMoult(es: EncSim, s: Fight): string | null {
  if (soft(es)) return "She has no Shell to climb out of.";
  if (ownMoults(es, s) <= 0) return "She has moulted this turn.";
  if (es.enc.player.energy < moultCost(es)) return `A moult costs ${moultCost(es)} energy.`;
  return null;
}

// ---- limbs, the cast ------------------------------------------------------------------------------------------------

function loseLimb(es: EncSim, s: Fight): void {
  if (s.lost >= TUNING.limbs - 1) return;
  s.lost += 1;
  if (s.spared < sum(es, "spare")) s.spared += 1;
  emitMech(es, MOULT, "limb", 1, () => "A limb is gone.");
  later(es, s, "limb", 1);
}
/** Cards fewer she draws for the limbs she lacks. */
const missing = (s: Fight): number => Math.max(0, s.lost - s.spared);

/** Damage to what stands in front of her; what goes on to her. */
function onCast(es: EncSim, s: Fight, amount: number): number {
  if (s.stand === null) return amount;
  const took = Math.min(s.stand.hp, amount);
  s.stand.hp -= took;
  emitMech(es, MOULT, "castHit", took, () => `The cast takes ${took}.`);
  if (s.stand.hp > 0) return 0;
  s.stand = null;
  emitMech(es, MOULT, "castBroken", 1, () => "The cast goes to pieces.");
  later(es, s, "castBroken");
  return holdsRule(es, "stout") ? 0 : amount - took;
}

// ---- what a card's own words do -------------------------------------------------------------------------------------

/** The foe a word is aimed at: the card's, or the one the trigger is about. */
const aimOf = (es: EncSim, ctx: EffectCtx): EnemyUid | null => {
  const uid = ctx.target ?? (ctx.subject?.subj === "enemy" ? ctx.subject.uid : null);
  return uid !== null && enemyByUid(es, uid) !== null ? uid : null;
};

const DOES: { readonly [K in Does]: (es: EncSim, s: Fight, n: number, ctx: EffectCtx) => void } = {
  moult: (es, s) => void (soft(es) || moult(es, s)),
  eyes: (_es, s, n) => void (s.eyes += n),
  holds: (es, s, n) => { s.holds = Math.max(0, s.holds + n); trim(es, s); },
  holdsAtMost: (es, s, n) => { s.holds = Math.min(s.holds, n); trim(es, s); },
  strip: (es, s, n) => void (s.dropped += loseBlock(es, PLAYER, n)),
  stripAll: (es, s) => void (s.dropped += loseBlock(es, PLAYER, es.enc.player.block)),
  slip: (_es, s, n) => void (s.slip += n),
  limb: (es, s, n) => { for (let k = 0; k < n; k++) loseLimb(es, s); },
  regrow(es, s, n) {
    for (let k = 0; k < n && s.lost > 0; k++) {
      s.lost -= 1;
      later(es, s, "regrown", 1);
    }
  },
  grip(es, s, n, ctx) {
    const foe = aimOf(es, ctx) ?? standing(es)[0] ?? null;
    if (foe !== null) s.grips.push({ foe, n });
  },
  stand(es, s, n) {
    if (s.cast <= 0) return;
    const hp = Math.max(1, Math.floor(s.cast * n));
    s.stand = s.stand === null ? { hp, of: hp } : { hp: s.stand.hp + hp, of: s.stand.of + hp };
    s.cast = 0;
    emitMech(es, MOULT, "stood", hp, () => `The cast stands in front of her, ${hp} Shell in it.`);
  },
  topple(es, s, n, ctx) {
    if (s.stand === null) return;
    const falls = Math.floor(s.stand.hp * n);
    s.stand = null;
    emitMech(es, MOULT, "toppled", falls, () => "Over it goes.");
    for (const uid of foes(es)) dealHit(es, ctx.source, PLAYER, { unit: "enemy", uid }, falls, false);
    later(es, s, "toppled", falls);
  },
  eat(es, s) {
    if (s.cast <= 0) return;
    const ate = s.cast;
    s.cast = 0;
    emitMech(es, MOULT, "ate", ate, () => "She eats it.");
    later(es, s, "ate", ate);
  },
  wear(es, s) {
    if (s.cast <= 0) return;
    const back = s.cast;
    s.cast = 0;
    addBlock(es, PLAYER, back, SELF.source);
  },
  prop: (_es, s, n) => void (s.stand !== null && (s.stand = { hp: s.stand.hp + n, of: Math.max(s.stand.of, s.stand.hp + n) })),
  pierce: (es, _s, n, ctx) => { const to = aimOf(es, ctx); if (to !== null) through(es, to, n, ctx); },
  pierceAll: (es, _s, n, ctx) => foes(es).forEach((uid) => through(es, uid, n, ctx)),
  smell: (es, s) => smell(es, s),
  react: (es, s) => answer(es, s),
};
const standing = foes;

/** A blow of hers that goes past Shell: the hit as her Might and its marks make it, with the foe's Shell stepped round. */
function through(es: EncSim, uid: EnemyUid, n: number, ctx: EffectCtx): void {
  const e = enemyByUid(es, uid);
  if (e === null) return;
  const shell = e.block;
  e.block = 0;
  dealHit(es, ctx.source, PLAYER, { unit: "enemy", uid }, n, ctx.source.src === "card");
  const still = enemyByUid(es, uid);
  if (still !== null) still.block += shell;
}

/** Shell over what her shell holds now is gone. */
function trim(es: EncSim, s: Fight): void {
  const over = es.enc.player.block - s.holds;
  if (over > 0) loseBlock(es, PLAYER, over);
}

const COUNTS: { readonly [K in CountOf]: (es: EncSim, s: Fight, ctx: EffectCtx) => number } = {
  might: (es) => es.enc.player.statuses.grit,
  holds: (_es, s) => s.holds,
  room: (es, s) => Math.max(0, s.holds - es.enc.player.block),
  shedNow: (_es, s) => s.shedNow,
  shedLast: (_es, s) => s.shedLast,
  shedMost: (_es, s) => s.shedMost,
  dropped: (_es, s) => s.dropped,
  moultsNow: (_es, s) => s.moultsNow,
  moults: (_es, s) => s.moults,
  limbsLost: (_es, s) => s.lost,
  limbsLeft: (_es, s) => TUNING.limbs - s.lost,
  cast: (_es, s) => s.cast,
  standing: (_es, s) => s.stand?.hp ?? 0,
  soft: (es) => (soft(es) ? 1 : 0),
  shelled: (es) => (soft(es) ? 0 : 1),
  slips: (_es, s) => s.slip,
  grips: (_es, s) => s.grips.length,
  came: (_es, s) => s.now?.n ?? 0,
};

// ---- the cards' own data --------------------------------------------------------------------------------------------

const sideOf = (es: EncSim, card: CardUid): Side => {
  const def: CardDef = defOf(es.game, es.run, card);
  if (def.type === "junk") return {};
  return (def.mech?.[MOULT] as unknown as CardData | undefined)?.sides[es.run.deck[card]!.tier > 0 ? 1 : 0] ?? {};
};
const cardCtx = (card: CardUid): EffectCtx => ({ source: { src: "card", card, attack: false }, target: null, subject: null, paired: false });
const met = (es: EncSim, need: Need, card: CardUid): boolean => evalCondition(es, need.is, cardCtx(card));

function costLess(es: EncSim, s: Fight, card: CardUid, face: CardFace): number {
  if (s.oil) return face.cost;
  const { less } = sideOf(es, card);
  const mine = less === undefined ? 0 : "by" in less ? evalAmount(es, less.by, cardCtx(card)) : evalCondition(es, less.free, cardCtx(card)) ? face.cost : 0;
  return mine + (soft(es) && defOf(es.game, es.run, card).type === "attack" ? sum(es, "softCheap") : 0);
}

// ---- the module -----------------------------------------------------------------------------------------------------

/** What the fight's page shows of it (client). */
export type MoultView = {
  readonly holds: number; readonly shell: number; readonly soft: boolean;
  /** The turn's own moult: why it cannot be done now, or null; what it costs; what it would give; who would smell it. */
  readonly moult: { readonly why: string | null; readonly cost: number; readonly might: number; readonly left: number; readonly smells: readonly EnemyUid[]; readonly after: number };
  readonly limbs: number; readonly lost: number; readonly fewer: number;
  readonly cast: number; readonly stand: { readonly hp: number; readonly of: number } | null;
  readonly eyes: number; readonly slip: number; readonly grips: readonly { readonly foe: EnemyUid; readonly n: number }[];
  readonly moults: number; readonly moultsNow: number; readonly shedMost: number; readonly smelt: readonly EnemyUid[]; readonly halved: boolean;
};
export const viewOf = (enc: { readonly mech?: Readonly<Record<string, Json>> | undefined }): MoultView | null => (enc.mech?.[MOULT] as unknown as MoultView | undefined) ?? null;

export const RULES = [
  { id: "moult.shell", text: `What is left of your Shell stays on from turn to turn. A shell holds ${TUNING.holds}; what goes over is lost.` },
  { id: "moult.moult", text: `Once a turn, for ${TUNING.cost} energy, moult: shed all your Shell. Gain 1 Might for every ${TUNING.per} Shell shed, your shell holds ${TUNING.grows} more, and lost limbs grow back.` },
  { id: "moult.smell", text: "Foes smell a moult. One that was going to do anything but attack goes for you instead." },
  { id: "moult.limb", text: "Each limb you have lost is one card fewer drawn each turn. You have four and can lose three." },
  { id: "moult.cast", text: "The cast is the last shell you shed. It lies there until a card uses it. A standing cast takes the hits before you do." },
] as const;

const PAYLOAD = "moult";
const options = (): readonly string[] => [""];

const mechanic: Mechanic<Fight & Json> = {
  id: MOULT, role: "defining", secondWay: false, writes: ["statuses", "block", "hp", "energy"], tuning: {}, rules: RULES, check: () => [],
  init: (es) => ({
    holds: TUNING.holds + staticsOf(es, "mech").reduce((n, x) => n + (x.id === MOULT && x.of === "holds" ? x.n : 0), 0),
    shedNow: 0, shedLast: 0, shedMost: 0, moultsNow: 0, moults: 0, own: 0, lost: 0, spared: 0, cast: 0, stand: null, eyes: 0, slip: 0, grips: [], smelt: [], oil: false, wedge: 0, dropped: 0, queue: [], reacting: false, now: null,
  } satisfies Fight) as unknown as Fight & Json,
  acts: {
    menu: (es, s) => (whyNotMoult(es, s) === null ? [PAYLOAD] : []),
    problem: (es, s, payload) => (payload === PAYLOAD ? whyNotMoult(es, s) : "There is no such thing to do."),
    name: (es, s) => `moult: ${es.enc.player.block} Shell for ${mightOf(es, s, es.enc.player.block)} Might`,
    apply(es, s) {
      s.own += 1;
      changeEnergy(es, -moultCost(es));
      moult(es, s);
    },
    play: true,
  },
  ownOp: { apply: (es, s, ev, n, ctx) => (DOES[ev as Does](es, s, n, ctx), true), text: (ev) => ev },
  counter: (es, s, of, ctx) => COUNTS[of as CountOf](es, s, ctx),
  costLess: (es, s, card, face) => costLess(es, s, card, face),
  canPlay: (es, _s, card) => {
    const { needs } = sideOf(es, card);
    return needs === undefined || met(es, needs, card) ? null : needs.why;
  },
  cardText: cardWords,
  keepsBlock: (es) => es.enc.player.block,
  draw: (_es, s, chassis) => Math.max(1, chassis - missing(s)),
  beforeBlock(es, s, hit) {
    let { amount } = hit;
    if (hit.attack && s.slip > 0) {
      s.slip -= 1;
      emitMech(es, MOULT, "missed", amount, () => "It misses.", hit.source.src === "enemy" ? { foe: hit.source.enemy } : undefined);
      later(es, s, "missed", amount, hit.source.src === "enemy" ? { foe: hit.source.enemy } : {});
      return { pass: 0, block: true, amount: 0 };
    }
    if (hit.attack && soft(es)) amount += sum(es, "softHurt");
    if (hit.attack && s.wedge === 1) amount = Math.floor(amount / 2);
    return { pass: hit.attack ? onCast(es, s, amount) : amount, block: true, amount };
  },
  afterHit(es, s, hit) {
    const foe = hit.source.src === "enemy" ? { foe: hit.source.enemy } : {};
    if ((hit.absorbed ?? 0) > 0 && soft(es)) later(es, s, "broken", hit.absorbed ?? 0, foe);
    if ((hit.lost ?? 0) > 0) later(es, s, "hurt", hit.lost ?? 0, foe);
  },
  foeFell(_es, s, foe) {
    s.grips = s.grips.filter((g) => g.foe !== foe.uid);
  },
  playing(_es, s, _card, _cost, effect: Effect) {
    s.oil = false;
    s.dropped = 0;
    return effect;
  },
  hooks: {
    turnStart(es, s) {
      Object.assign(s, { shedNow: 0, moultsNow: 0, own: 0, smelt: [], oil: false, dropped: 0, wedge: s.wedge === 1 ? 2 : s.wedge });
      if (es.enc.turn === 1) addBlock(es, PLAYER, TUNING.wears, SELF.source);
    },
    blockComing(es, s, n) {
      const room = Math.max(0, s.holds - es.enc.player.block);
      if (n > room) later(es, s, "over", n - room);
      return Math.min(n, room);
    },
    blockGained: (es, s, n) => later(es, s, "shell", n),
    cardDone: (es, s) => react(es, s),
    turnEnd(es, s) {
      if (soft(es) && s.wedge === 0 && holdsRule(es, "wedge")) {
        s.wedge = 1;
        emitMech(es, MOULT, "wedge", 1, () => "The wedge goes under the door.");
      }
      for (const { foe, n } of [...s.grips]) {
        if (es.enc.outcome !== null) return;
        const to = enemyByUid(es, foe);
        if (to === null) continue;
        emitMech(es, MOULT, "pinch", n, () => null, { foe });
        dealHit(es, SELF.source, PLAYER, { unit: "enemy", uid: foe }, n, false);
      }
      fireHook(es, { on: "mech", id: MOULT, ev: "dusk" satisfies Happened });
      drive(es);
      fireHook(es, { on: "turnEnd" });
      drive(es);
    },
  },
  value: (es, s) => leftStanding(es, s0(s)),
  wonValue: () => 0,
  turnsLeft: (es) => Math.min(6, Math.max(1, es.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0) / ([20, 38, 65][es.run.act - 1] ?? 65))),
  observe: (es, s): Json => ({
    holds: s.holds, shell: es.enc.player.block, soft: soft(es),
    moult: { why: whyNotMoult(es, s), cost: moultCost(es), might: mightOf(es, s, es.enc.player.block), left: ownMoults(es, s), smells: smellers(es), after: Math.min(es.enc.player.block, sum(es, "keeps")) + s.eyes },
    limbs: TUNING.limbs - s.lost, lost: s.lost, fewer: missing(s), cast: s.cast, stand: s.stand, eyes: s.eyes, slip: s.slip, grips: s.grips,
    moults: s.moults, moultsNow: s.moultsNow, shedMost: s.shedMost, smelt: s.smelt, halved: s.wedge === 1,
  } satisfies MoultView) as unknown as Json,
  narrate: (view) => {
    const v = view as unknown as MoultView;
    return [
      `Shell ${v.shell} of ${v.holds}${v.lost > 0 ? `, ${v.lost} ${v.lost === 1 ? "limb" : "limbs"} lost` : ""}${v.cast > 0 ? `, a cast of ${v.cast} lies there` : ""}${v.stand === null ? "" : `, a cast stands in front with ${v.stand.hp}`}${v.slip > 0 ? `, the next ${v.slip} hits miss` : ""}`,
      v.moult.why ?? `A moult now: ${v.moult.might} Might for ${v.shell} Shell${v.moult.smells.length > 0 ? `; ${v.moult.smells.length} will smell it` : ""}`,
    ];
  },
  counts: [
    { id: "holds", name: "Shell", on: "fight", says: RULES[0].text, read: (es: EncSim) => es.enc.player.block, set: (es: EncSim, _s: Json, n: number) => void (es.enc.player.block = n), claims: { raisedBy: ["card"], loweredBy: ["turn", "card"], does: [{ move: "guards", when: "foes" }] } },
  ],
  endTurn: {
    none: () => "", menu: options, cards: () => [], search: { seeds: options, reorder: true },
    problem: (_es, payload) => (payload === "" ? null : "Nothing is spent as a turn ends."),
    name: () => "end turn",
  },
};

/**
 * What a turn that has ended leaves standing, in health, for the players that measure the game: the Shell she still wears
 * (worth most of what it will stop), a standing cast, limbs she lacks, what her shell holds, hits that will miss and
 * limbs that hold on. Core counts the health, the foes and her Might, of which a long fight makes more.
 */
function leftStanding(es: EncSim, s: Fight): number {
  if (es.enc.outcome !== null) return 0;
  const left = es.enc.enemies.reduce((n, e) => n + e.hp + e.block, 0);
  const turns = Math.min(5, Math.max(0.5, left / ([20, 38, 65][es.run.act - 1] ?? 65)));
  const shell = es.enc.player.block;
  return (
    0.75 * Math.min(shell, 18 * es.run.act) + 0.35 * Math.max(0, shell - 18 * es.run.act) + 0.6 * (s.stand?.hp ?? 0) - 3 * missing(s) * Math.min(2, turns)
    + 0.05 * s.holds + 0.35 * s.eyes + 6 * Math.min(3, s.slip) + s.grips.reduce((n, g) => n + 0.6 * g.n * turns, 0) + es.enc.player.statuses.grit * (1.1 * turns - 1) + (s.cast > 0 ? 0.04 * s.cast : 0)
  );
}
void loseHp;
void standingOr;

export const moultRule = mechanic as unknown as Mechanic;
/** The deck's worth is by the card's own numbers until a table is measured (HOW, section 3). */
export const relicWorthless = (_game: Game): number => 0;
