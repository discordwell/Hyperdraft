// What a beast does beside its moves: one rule each, told in one line (WORDS), done here. It stands round the moult
// (`withBeasts`), since half of the beasts answer a moult and some of them take a limb or the cast. A move a rule puts in
// is put in at once, on the screen, and every number shown is the one that lands.

import type { ActionId, EffectCtx, EncSim, EnemyDef, EnemyId, EnemyState, EnemyUid, FoeAttack, FoeTrait, IncomingHit, Json, LandedOnYou, Mechanic, Op, TraitDef, UnitRef } from "../../../packages/core/src/index.ts";
import {
  actionId, addBlock, addEnemy, applyStatus, arrivalOrigin, computeHit, dealHit, defeatEnemies, drive, emitMech, enemyByUid, enemyDef, healEnemy, loseBlock, opsIn, pushEffect, showMove,
} from "../../../packages/core/src/index.ts";
import type { Fight } from "./moult.ts";
import { LUNGE, TUNING } from "./moult.ts";
import { MOULT } from "./kinds.ts";

/** Words on a beast's hit: it goes past Shell; it is the fall, which is as deep as the Shell she wears. */
export const PAST = "past", FALL = "fall";

export type Rule =
  /** Its charge, stopped whole by Shell, puts it on its back. */
  | { readonly is: "topples"; readonly on: string }
  | { readonly is: "springs"; readonly on: string }
  | { readonly is: "bodies"; readonly n: number }
  | { readonly is: "heats"; readonly on: string; readonly n: number }
  | { readonly is: "buries"; readonly into: string; readonly count: number; readonly bite: number; readonly lunge: number }
  /** What a Sexton does not bury. */
  | { readonly is: "small" }
  | { readonly is: "stays"; readonly n: number }
  | { readonly is: "smells"; readonly n: number }
  | { readonly is: "reaches" }
  | { readonly is: "dresses" }
  | { readonly is: "pit"; readonly deep: number; readonly more: number; readonly sand: number; readonly bite: number }
  | { readonly is: "halves"; readonly wears: number }
  /** By the move of its order: what comes in its place while she is Soft. */
  | { readonly is: "either"; readonly soft: Readonly<Record<string, string>> }
  | { readonly is: "throws" }
  | { readonly is: "rasps"; readonly on: string }
  | { readonly is: "lid"; readonly shell: number; readonly heals: number; readonly then: string }
  | { readonly is: "limbs"; readonly drop: number };
type Kind = Rule["is"];
type Of<K extends Kind> = Extract<Rule, { readonly is: K }>;

/** A beast's own data, under `mech.moult`: its rules, what each of its moves grows by, and the moves in which it cannot smell. */
export type BeastData = { readonly rules: readonly Rule[]; readonly grows: Readonly<Record<string, number>>; readonly blind: readonly string[] };

const WORDS: { readonly [K in Kind]?: { readonly name: string; readonly says: (r: Of<K>) => string } } = {
  topples: { name: "Comes in hard", says: () => "If your Shell stops all of its charge, it lands on its back and loses its next turn." },
  springs: { name: "Trigger hairs", says: () => "Your first hit on it springs the jaws: it bites then, and not at the end of the turn." },
  bodies: { name: "Carries its dead", says: () => "Each hit on it knocks off one body and does nothing else." },
  heats: { name: "Boils", says: (r) => `While it shows Spray, each hit on it adds ${r.n} to the spray.` },
  buries: { name: "Buries the dead", says: () => "When another foe dies, a Sexton buries it: two turns later three grubs come up." },
  stays: { name: "Stays on", says: (r) => `If its bite reaches your health it sheds its wings and stays on: ${r.n} a turn, past Shell, until you moult.` },
  smells: { name: "One nest", says: (r) => `When one dies, the others smell it and hit ${r.n} harder.` },
  reaches: { name: "Long in the face", says: () => "After it squeaks, its next bite goes past Shell." },
  dresses: { name: "Wants a shell", says: () => "If your cast is lying there when your turn ends, he gets into it." },
  pit: { name: "The pit", says: (r) => `You slide a step each turn. Your hits deal ${r.more} more for each step; at the fourth it bites for ${r.bite}. A moult puts you back at the top.` },
  halves: { name: "Casts in halves", says: () => `It sheds as you do, the back half and then the front: 1 Might for every ${TUNING.per} Shell.` },
  either: { name: "Two blows", says: () => "She shows two blows: one if you end your turn in Shell, the other if you end it Soft." },
  throws: { name: "The fall", says: () => "When he throws you, the fall takes health equal to the Shell you are wearing." },
  rasps: { name: "Wants lime", says: () => "The Shell it rasps off you, it puts on." },
  lid: { name: "Shuts its door", says: (r) => `Once, at half its health, it goes in behind a lid of ${r.shell} Shell and heals ${r.heals} a turn. It cannot smell you in there.` },
  limbs: { name: "Takes limbs", says: () => "Each turn that it draws blood, it takes a limb. When you have none to spare it carries you off, until you moult." },
};
/** A beast's rules in words, for its plate and the wiki. */
export const traitsOf = (rules: readonly Rule[]): readonly TraitDef[] =>
  rules.flatMap((r) => {
    const w = WORDS[r.is] as { readonly name: string; readonly says: (r: Rule) => string } | undefined;
    return w === undefined ? [] : [{ id: r.is, name: w.name, says: w.says(r) }];
  });

// ---- what a beast's own moves do beside core's words ----------------------------------------------------------------

/** The beasts' operations, each with its words in an intent; `n` is what it shows now (`nowOf`). */
const SAYS = {
  winds: (n: number) => (n > 0 ? `${n} next turn` : "winds up"),
  lies: () => "does nothing",
  spent: () => "has bitten, does nothing more",
  body: (n: number) => (n === 1 ? "sticks on another body" : `sticks on ${n} bodies`),
  buries: (n: number) => (n <= 1 ? "the grubs come up after this" : "the grubs come up next turn"),
  watches: () => "watches for your cast",
  back: (n: number) => `then its back half comes off: ${n} Might`,
  front: (n: number) => `then its front half comes off, ${n} Might, and it eats it`,
  strips: (n: number) => `takes ${n} of your Shell to wear`,
  trips: () => "you draw 1 card fewer",
  shut: (n: number) => `behind its lid, heals ${n}`,
  out: () => "comes out with the dart drawn",
} satisfies Record<string, (n: number) => string>;
export type Deed = keyof typeof SAYS;
export const does = (ev: Deed, n = 1): Op => ({ op: "mech", id: MOULT, ev, n });
const isDeed = (ev: string): ev is Deed => ev in SAYS;

// ---- what is kept of each -------------------------------------------------------------------------------------------

type Own = {
  /** Times it has made each of its moves: what it grows by. */
  made: Record<string, number>;
  /** Its own count: bodies on its back, hits that have heated it, turns a grave has been dug, steps down the pit, the Shell of the cast it got into. */
  n: number;
  /** It is on her; it is in a cast; it is burying; it is behind its lid. */
  in: boolean;
  /** It has landed on its back; it has bitten early; it has had its lid; it has taken a limb this turn; it has young. */
  flat: boolean; done: boolean;
  /** What its sand has grown by. */
  more: number;
};
type Beasts = { foes: Record<string, Own>; fell: number; missed: boolean; fewer: number };
type S = Fight & { beasts: Beasts };

const SELF: EffectCtx = { source: { src: "module", id: MOULT }, target: null, subject: null, paired: false };
const PLAYER: UnitRef = { unit: "player" };
const unit = (e: Pick<EnemyState, "uid">): UnitRef => ({ unit: "enemy", uid: e.uid });

const EMPTY: BeastData = { rules: [], grows: {}, blind: [] };
const dataOf = (es: EncSim, id: EnemyId): BeastData => (enemyDef(es.game.content, id).mech?.[MOULT] as unknown as BeastData | undefined) ?? EMPTY;
const ruleOf = <K extends Kind>(es: EncSim, e: Pick<EnemyState, "enemy">, is: K): Of<K> | undefined => dataOf(es, e.enemy).rules.find((r): r is Of<K> => r.is === is);
const nameOf = (es: EncSim, e: Pick<EnemyState, "enemy">): string => enemyDef(es.game.content, e.enemy).name;

const fresh = (es: EncSim, e: EnemyState): Own => ({ made: {}, n: ruleOf(es, e, "bodies")?.n ?? 0, in: false, flat: false, done: false, more: 0 });
const read = (es: EncSim, s: S, e: EnemyState): Own => s.beasts.foes[e.uid] ?? fresh(es, e);
const own = (es: EncSim, s: S, e: EnemyState): Own => (s.beasts.foes[e.uid] ??= fresh(es, e));

const yourTurn = (es: EncSim): boolean => es.enc.phase === "player";
const soft = (es: EncSim): boolean => es.enc.player.block === 0;
const shows = (e: EnemyState): string | null => (e.intent === null || e.intent.hesitate ? null : (e.intent.action as string));
const say = (es: EncSim, ev: string, n: number, foe: EnemyUid, words: string | null): void => emitMech(es, MOULT, ev, n, () => words, { foe });

// ---- the move it makes, and how hard --------------------------------------------------------------------------------

/** The move its order stands at, `ahead` turns from the one it shows. */
function ordered(def: EnemyDef, e: EnemyState, ahead = 0): string {
  const { then, opener } = def.pattern;
  if (then.kind !== "cycle") throw new Error("a beast's moves go round in order");
  const i = e.cursor.taken - 1 + ahead;
  return (opener[i] ?? then.order[(((i - opener.length) % then.order.length) + then.order.length) % then.order.length]!) as string;
}

/** What it does in place of `picked`, the move its order has for this turn. Changes nothing. */
function put(es: EncSim, s: S, e: EnemyState, picked: string): string {
  const mine = read(es, s, e);
  for (const r of dataOf(es, e.enemy).rules) {
    if (r.is === "topples" && mine.flat) return "back";
    if (r.is === "stays" && mine.in) return "drinks";
    if (r.is === "buries" && mine.in) return "buries";
    if (r.is === "dresses" && mine.in) return "swings";
    if (r.is === "pit" && mine.n >= r.deep) return "jaws";
    if (r.is === "either" && soft(es)) return r.soft[picked] ?? picked;
    if (r.is === "limbs" && s.lost >= TUNING.limbs - 1) return "carries";
    if (r.is === "lid" && mine.in) return "shut";
  }
  return picked;
}

/** Shows the move each foe makes as what has happened this turn leaves it. One that smelled her goes on with its lunge. */
function show(es: EncSim, s: S): void {
  if (es.enc.outcome !== null) return;
  for (const e of es.enc.enemies) {
    opens(es, s, e);
    if (shows(e) === null || s.smelt.includes(e.uid) || !dataOf(es, e.enemy).rules.some((r) => ["either", "pit", "limbs", "stays", "buries"].includes(r.is))) continue;
    showMove(es, e.uid, actionId(put(es, s, e, ordered(enemyDef(es.game.content, e.enemy), e))));
  }
}

/** What one hit of this move comes to by the beast's own rules, before statuses. */
function sized(es: EncSim, s: S, e: EnemyState, move: string, amount: number): number {
  const { rules, grows } = dataOf(es, e.enemy), mine = read(es, s, e);
  let n = amount + (grows[move] ?? 0) * (mine.made[move] ?? 0);
  for (const r of rules) {
    if (r.is === "heats" && move === r.on) n += r.n * mine.n;
    if (r.is === "buries" && move === "bite" && mine.done) n = r.bite;
    if (r.is === "buries" && move === (LUNGE as string) && mine.in) n = r.lunge;
    if (r.is === "pit" && move === "sand") n += mine.more;
    if (r.is === "throws" && move === "throws") n = es.enc.player.block;
  }
  return n;
}
/** The hits of a move as they would land now, statuses and all; 0 for a move that does not strike. */
function hitsOf(es: EncSim, s: S, e: EnemyState, move: string): { readonly n: number; readonly times: number } {
  const op = enemyDef(es.game.content, e.enemy).pattern.actions.filter((a) => (a.id as string) === move).flatMap((a) => opsIn(a.effect)).find((o) => o.op === "attack");
  if (op === undefined || op.op !== "attack" || typeof op.amount !== "number" || typeof op.times !== "number") return { n: 0, times: 0 };
  return { n: computeHit(sized(es, s, e, move, op.amount), e.statuses, es.enc.player.statuses, true, undefined, es.game.statuses), times: op.times };
}

/** What a deed comes to now, for its intent. */
function nowOf(es: EncSim, s: S, ev: string, n: number, e: EnemyState): number {
  const mine = read(es, s, e);
  switch (ev as Deed) {
    case "winds":
      return hitsOf(es, s, e, ordered(enemyDef(es.game.content, e.enemy), e, 1)).n;
    case "body":
      return s.beasts.fell > 0 ? 2 : n;
    case "buries":
      return 2 - mine.n;
    case "back":
      return Math.floor(Math.floor(e.block / 2) / TUNING.per);
    case "front":
      return Math.floor(e.block / TUNING.per);
    case "strips":
      return Math.min(n, es.enc.player.block);
    default:
      return n;
  }
}

const might = (es: EncSim, e: EnemyState, n: number): void => {
  if (n > 0) applyStatus(es, unit(e), "grit", n, { ...SELF, source: { src: "enemy", enemy: e.uid } });
};

function deed(es: EncSim, s: S, ev: Deed, n: number, e: EnemyState): void {
  const now = nowOf(es, s, ev, n, e), mine = own(es, s, e);
  switch (ev) {
    case "body":
      mine.n += now;
      return say(es, "body", now, e.uid, null);
    case "back": {
      loseBlock(es, unit(e), Math.floor(e.block / 2));
      say(es, "halfCast", now, e.uid, "The back half comes off.");
      return might(es, e, now);
    }
    case "front": {
      const half = loseBlock(es, unit(e), e.block);
      const eats = half + Math.floor(s.cast / 2);
      s.cast = 0;
      say(es, "halfCast", now, e.uid, "The front half comes off, and it eats it.");
      healEnemy(es, e.uid, eats);
      return might(es, e, now);
    }
    case "strips":
      return addBlock(es, unit(e), loseBlock(es, PLAYER, now));
    case "trips":
      s.beasts.fewer = 1;
      return;
    case "shut":
      healEnemy(es, e.uid, n);
      return say(es, ev, n, e.uid, null);
    // Said, so that a quiet move is seen to be made: one that says nothing is shown as a move that comes to nothing.
    default:
      return say(es, ev, now, e.uid, null);
  }
}

// ---- what happens to it, and what it does then ----------------------------------------------------------------------

const comeIn = (es: EncSim, enemy: string): EnemyUid => addEnemy(es, enemy as EnemyId, { origin: arrivalOrigin(es, enemy as EnemyId), cast: null, ownStep: null, from: null });

/** She has climbed out: what the beasts make of it beside the smell. */
function climbed(es: EncSim, s: S): void {
  const off = es.enc.enemies.filter((e) => ruleOf(es, e, "stays") !== undefined && read(es, s, e).in).map((e) => e.uid);
  for (const uid of off) say(es, "shedOff", 1, uid, "It is still holding the empty shell.");
  for (const e of es.enc.enemies) {
    const pit = ruleOf(es, e, "pit"), mine = own(es, s, e);
    if (pit === undefined || mine.n === 0) continue;
    mine.n = 0;
    mine.more += pit.sand;
    say(es, "climbs", 0, e.uid, "She is back at the lip.");
  }
  if (off.length > 0) defeatEnemies(es, off, "fled");
  show(es, s);
}

/** Runs what may be a moult: what cannot smell her is passed over, and the beasts hear of it. */
function hearing<T>(es: EncSim, s: S, body: () => T): T {
  const before = s.moults;
  const shut = es.enc.enemies.flatMap((e) => (e.intent !== null && !e.intent.hesitate && dataOf(es, e.enemy).blind.includes(e.intent.action as string) ? [e.intent] : []));
  for (const i of shut) i.hesitate = true;
  try {
    return body();
  } finally {
    for (const i of shut) i.hesitate = false;
    if (s.moults > before) climbed(es, s);
  }
}

/** One of her hits has met it. */
function struck(es: EncSim, s: S, e: EnemyState): void {
  const mine = own(es, s, e);
  for (const r of dataOf(es, e.enemy).rules) {
    if (r.is === "bodies" && mine.n > 0) {
      mine.n -= 1;
      say(es, "bodyOff", 1, e.uid, "A body comes off.");
    }
    if (r.is === "heats" && shows(e) === r.on) mine.n += 1;
    if (r.is === "springs" && shows(e) === r.on && yourTurn(es) && !e.justIn && e.hp > 0) {
      const op = opsIn(enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => (a.id as string) === r.on)!.effect).find((o) => o.op === "attack");
      if (op === undefined || op.op !== "attack" || typeof op.amount !== "number") continue;
      const bite = sized(es, s, e, r.on, op.amount);
      mine.made[r.on] = (mine.made[r.on] ?? 0) + 1;
      showMove(es, e.uid, actionId("spent"));
      say(es, "springs", bite, e.uid, "The jaws go off.");
      dealHit(es, { src: "enemy", enemy: e.uid }, unit(e), PLAYER, bite, true);
    }
  }
}

/** At half its health, once, it goes in behind its lid. */
function shuts(es: EncSim, s: S, e: EnemyState): void {
  const r = ruleOf(es, e, "lid");
  if (r === undefined || e.hp <= 0 || e.hp * 2 > e.maxHp || read(es, s, e).done) return;
  Object.assign(own(es, s, e), { done: true, in: true });
  addBlock(es, unit(e), r.shell);
  say(es, "shuts", r.shell, e.uid, "It goes in and shuts the door.");
  s.smelt = s.smelt.filter((uid) => uid !== e.uid);
  showMove(es, e.uid, actionId("shut"));
}
/** The lid gone, it comes out with the dart drawn. Asked between hits: one that goes past Shell lifts the Shell off for as long as it lands. */
function opens(es: EncSim, s: S, e: EnemyState): void {
  const r = ruleOf(es, e, "lid"), { then } = enemyDef(es.game.content, e.enemy).pattern;
  if (r === undefined || then.kind !== "cycle" || e.block > 0 || !read(es, s, e).in) return;
  own(es, s, e).in = false;
  say(es, "opens", 1, e.uid, "The lid is off.");
  showMove(es, e.uid, actionId("out"));
  e.cursor.taken = then.order.length + then.order.indexOf(actionId(r.then));
}

function fell(es: EncSim, s: S, foe: EnemyState): void {
  const was = read(es, s, foe);
  delete s.beasts.foes[foe.uid];
  const nest = ruleOf(es, foe, "smells");
  if (nest !== undefined) for (const e of es.enc.enemies) if (e.enemy === foe.enemy) might(es, e, nest.n);
  if (ruleOf(es, foe, "dresses") !== undefined && was.in && foe.block > 0) s.cast = foe.block;
  if (ruleOf(es, foe, "small") !== undefined) return;
  s.beasts.fell += 1;
  const digger = es.enc.enemies.find((e) => ruleOf(es, e, "buries") !== undefined);
  if (digger === undefined || es.enc.enemies.some((e) => ruleOf(es, e, "buries") !== undefined && read(es, s, e).in)) return;
  Object.assign(own(es, s, digger), { in: true, n: 0 });
  if (yourTurn(es)) show(es, s);
}

/** Its move is made. */
function acted(es: EncSim, s: S, e: EnemyState): void {
  const move = shows(e), mine = own(es, s, e);
  if (move === null) return;
  const either = ruleOf(es, e, "either");
  const twin = either === undefined ? undefined : (either.soft[move] ?? Object.keys(either.soft).find((k) => either.soft[k] === move));
  for (const m of [move, ...(twin === undefined ? [] : [twin])]) mine.made[m] = (mine.made[m] ?? 0) + 1;
  // A wind-up she broke is begun again.
  if (move === (LUNGE as string)) e.cursor.taken -= 1;
  for (const r of dataOf(es, e.enemy).rules) {
    if (r.is === "topples" && move === "back") mine.flat = false;
    if (r.is === "heats") mine.n = 0;
    if (r.is === "limbs") mine.done = false;
    if (r.is === "pit" && move === "sand") mine.n += 1;
    if (r.is === "pit" && move === "jaws") Object.assign(mine, { n: 0, more: mine.more + r.sand });
    if (r.is === "buries" && move === "buries") {
      mine.n += 1;
      if (mine.n < 2) continue;
      Object.assign(mine, { in: false, n: 0, done: true });
      say(es, "grubs", r.count, e.uid, "The grubs come up.");
      for (let i = 0; i < r.count; i++) comeIn(es, r.into);
    }
  }
}

/** A hit of a beast's has landed on her. */
function landed(es: EncSim, s: S, hit: LandedOnYou): void {
  if (hit.source.src !== "enemy" || !hit.attack) return;
  const e = enemyByUid(es, hit.source.enemy);
  if (e === null) return;
  const mine = own(es, s, e), move = shows(e), lost = hit.lost ?? 0;
  for (const r of dataOf(es, e.enemy).rules) {
    if (r.is === "topples" && move === r.on && lost === 0 && !s.beasts.missed) {
      mine.flat = true;
      say(es, "topples", 1, e.uid, "It goes over on its back.");
    }
    if (r.is === "stays" && move === "bite" && lost > 0) {
      mine.in = true;
      say(es, "staysOn", r.n, e.uid, "It sheds its wings. It is on.");
    }
    if (r.is === "rasps" && move === r.on) addBlock(es, unit(e), hit.absorbed ?? 0);
    if (r.is === "limbs" && lost > 0 && !mine.done && s.lost < TUNING.limbs - 1) {
      mine.done = true;
      say(es, "takesLimb", 1, e.uid, "It has a limb.");
      pushEffect(es, [{ op: "mech", id: MOULT, ev: "limb", n: 1 }], SELF, null);
    }
  }
}

/** Her turn is over: whoever wants a shell gets into the cast that lies there. */
function dress(es: EncSim, s: S): void {
  for (const e of [...es.enc.enemies]) {
    const mine = own(es, s, e);
    if (ruleOf(es, e, "dresses") === undefined || s.cast <= 0 || e.justIn || (mine.in && s.cast <= mine.n)) continue;
    const left = loseBlock(es, unit(e), e.block), cast = s.cast;
    Object.assign(mine, { in: true, n: cast });
    s.cast = left;
    addBlock(es, unit(e), cast);
    say(es, "dresses", cast, e.uid, "He gets into it.");
  }
}

// ---- what stands on it now ------------------------------------------------------------------------------------------

/** From which turn an ordinary fight and a hard one drag on, and what that gives every foe as each turn starts. */
export const DRAGS = { from: 6, might: 2 };
const drags = (es: EncSim): boolean => es.game.content.cases[es.enc.caseId]?.tier !== "boss";

/** What it carries of its own rule now, beside the rule itself. */
function marks(es: EncSim, s: S, e: EnemyState): FoeTrait[] {
  const mine = read(es, s, e);
  const said = (move: string): string => {
    const def = enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => (a.id as string) === move)!, { n, times } = hitsOf(es, s, e, move);
    return n === 0 ? def.name : `${def.name} ${n}${times > 1 ? `, ${times} times` : ""}`;
  };
  const out = dataOf(es, e.enemy).rules.flatMap((r): FoeTrait[] => {
    if (r.is === "bodies" && mine.n > 0) return [{ id: "bodiesLeft", name: "Bodies", n: mine.n, says: mine.n === 1 ? "One body left on it." : `${mine.n} bodies on its back.` }];
    if (r.is === "stays" && mine.in) return [{ id: "on", name: "On you", n: r.n, says: "A moult takes it off for good." }];
    if (r.is === "pit") return [{ id: "steps", name: "Steps down", n: mine.n, says: `Your hits on it deal ${r.more * mine.n} more.` }];
    if (r.is === "dresses" && mine.in) return [{ id: "cast", name: "In your cast", says: "When he dies it lies there again with what is left in it." }];
    if (r.is === "buries" && mine.in) return [{ id: "grave", name: "Grave", n: 2 - mine.n, says: "A moult stops the burying for this turn." }];
    if (r.is === "either") {
      const picked = ordered(enemyDef(es.game.content, e.enemy), e);
      return [{ id: "ways", name: "This turn", says: `In Shell: ${said(picked)}. Soft: ${said(r.soft[picked] ?? picked)}.` }];
    }
    return [];
  });
  return drags(es) && es.enc.turn >= DRAGS.from - 2 ? [...out, { id: "drags", name: "Dragging on", says: `From turn ${DRAGS.from} every foe gains ${DRAGS.might} Might as each turn starts.` }] : out;
}

/** What a beast's rule leaves for the turns to come, in health, for the players that measure the game. */
function standing(es: EncSim, s: S): number {
  if (es.enc.outcome !== null) return 0;
  return es.enc.enemies.reduce((sum, e) => {
    const mine = read(es, s, e);
    return sum + dataOf(es, e.enemy).rules.reduce((n, r) => {
      if (r.is === "bodies") return n - 5 * mine.n;
      if (r.is === "topples" && mine.flat) return n + 9;
      if (r.is === "stays" && mine.in) return n - 2 * r.n;
      if (r.is === "buries" && mine.in) return n - 8 - 8 * mine.n;
      if (r.is === "dresses" && mine.in) return n - 6;
      if (r.is === "pit" && mine.n >= r.deep) return n - 6;
      return n;
    }, 0);
  }, 0);
}

// ---- round the moult ------------------------------------------------------------------------------------------------

const foeAt = (es: EncSim, uid: EnemyUid | null): EnemyState | null => (uid === null ? null : enemyByUid(es, uid));

function doneBy(es: EncSim, s: S, ev: Deed, n: number, by: EnemyUid | null): true {
  const e = foeAt(es, by);
  if (e !== null) deed(es, s, ev, n, e);
  return true;
}

/** The moult with the beasts round it: what the moult's own module does comes first, then what a beast makes of it. */
export function withBeasts(moult: Mechanic): Mechanic {
  const m = moult as unknown as Mechanic<S & Json>;
  const mechanic: Mechanic<S & Json> = {
    ...m,
    writes: [...m.writes, "enemies", "arrivals"],
    rules: [...m.rules, { id: "moult.drags", text: `From turn ${DRAGS.from} of a fight every foe gains ${DRAGS.might} Might as each turn starts. Bosses do not.` }],
    init: (es, run) => ({ ...(m.init!(es, run) as unknown as Fight), beasts: { foes: {}, fell: 0, missed: false, fewer: 0 } satisfies Beasts }) as unknown as S & Json,
    acts: { ...m.acts!, apply: (es, s, payload) => hearing(es, s, () => m.acts!.apply(es, s, payload)) },
    ownOp: {
      apply: (es, s, ev, n, ctx) => (isDeed(ev) ? doneBy(es, s, ev, n, ctx.source.src === "enemy" ? ctx.source.enemy : null) : hearing(es, s, () => m.ownOp!.apply(es, s, ev, n, ctx))),
      // A beast's words are said with the number they come to now (`enemyOp`).
      text: (ev, n) => (isDeed(ev) ? (null as unknown as string) : m.ownOp!.text(ev, n)),
    },
    enemyOp: {
      apply: (es, s, ev, n, by) => void (isDeed(ev) && doneBy(es, s, ev, n, by)),
      text: (ev, n) => (isDeed(ev) ? SAYS[ev](n) : ev),
      now: (es, s, ev, n, by) => { const e = foeAt(es, by); return e === null ? n : nowOf(es, s, ev, n, e); },
    },
    foes: {
      ...m.foes,
      move: (es, s, uid, picked) => { const e = foeAt(es, uid); return e === null ? picked : turned(es, s, e, picked); },
      attack: (es, s, uid, as: FoeAttack) => { const e = foeAt(es, uid); return e === null || shows(e) === null ? null : { amount: sized(es, s, e, shows(e)!, as.amount), times: as.times }; },
      takes: (es, s, uid, amount) => { const e = foeAt(es, uid); return e !== null && ruleOf(es, e, "bodies") !== undefined && read(es, s, e).n > 0 ? 0 : amount; },
      struck: (es, s, uid) => { const e = foeAt(es, uid); if (e !== null) struck(es, s, e); },
      traits: (es, s, uid) => { const e = foeAt(es, uid); return [...(m.foes?.traits?.(es, s, uid) ?? []), ...(e === null ? [] : marks(es, s, e))]; },
      acted: (es, s, uid) => { const e = foeAt(es, uid); if (e !== null) acted(es, s, e); },
    },
    hitBonus: (es, s, uid, source) => {
      const e = foeAt(es, uid), pit = e === null ? undefined : ruleOf(es, e, "pit");
      return (m.hitBonus?.(es, s, uid, source) ?? 0) + (pit === undefined ? 0 : pit.more * read(es, s, e!).n);
    },
    hitWords: (game, flag, at) => (flag === PAST || flag === FALL ? "past Shell" : (m.hitWords?.(game, flag, at) ?? null)),
    beforeBlock: (es, s, hit: IncomingHit) => {
      const slips = s.slip;
      // Nothing stands between her and the ground.
      const answer = hit.flags.includes(FALL) && slips === 0 ? { pass: hit.amount, block: false } : m.beforeBlock!(es, s, hit);
      s.beasts.missed = s.slip < slips;
      return hit.flags.includes(PAST) || hit.flags.includes(FALL) ? { ...answer, block: false } : answer;
    },
    afterHit: (es, s, hit) => { m.afterHit?.(es, s, hit); landed(es, s, hit); },
    afterFoeHit: (es, s, hit) => { m.afterFoeHit?.(es, s, hit); const e = foeAt(es, hit.foe); if (e !== null) shuts(es, s, e); },
    foeFell: (es, s, foe) => { m.foeFell?.(es, s, foe); fell(es, s, foe); },
    foesKeepBlock: () => true,
    draw: (es, s, chassis) => Math.max(1, (m.draw?.(es, s, chassis) ?? chassis) - s.beasts.fewer),
    hooks: {
      ...m.hooks,
      turnStart: (es, s) => {
        m.hooks.turnStart?.(es, s);
        for (const e of [...es.enc.enemies]) {
          const halves = ruleOf(es, e, "halves");
          if (es.enc.turn === 1 && halves !== undefined) addBlock(es, unit(e), halves.wears);
          if (es.enc.turn >= DRAGS.from && drags(es)) might(es, e, DRAGS.might);
          // What Leaking took of it as it was about to act.
          shuts(es, s, e);
        }
        show(es, s);
      },
      afterDraw: (es, s) => { m.hooks.afterDraw?.(es, s); s.beasts.fewer = 0; },
      blockGained: (es, s, n, by) => { m.hooks.blockGained?.(es, s, n, by); show(es, s); },
      cardDone: (es, s, card, target) => { m.hooks.cardDone?.(es, s, card, target); show(es, s); },
      turnEnd: (es, s, end) => {
        m.hooks.turnEnd?.(es, s, end);
        if (es.enc.outcome !== null) return;
        dress(es, s);
        show(es, s);
        drive(es);
      },
    },
    value: (es, s, worth) => (m.value?.(es, s, worth) ?? 0) + standing(es, s),
    observe: (es, s) => {
      const view = m.observe!(es, s) as { readonly moult: { readonly smells: readonly EnemyUid[] } };
      const smells = view.moult.smells.filter((uid) => { const e = foeAt(es, uid); return e !== null && !dataOf(es, e.enemy).blind.includes(shows(e) ?? ""); });
      return { ...view, moult: { ...view.moult, smells } } as unknown as Json;
    },
  };
  return mechanic as unknown as Mechanic;
}

/** The move it shows for the turn to come: its order's, or its rule's. One on its back lies there Cracked. */
function turned(es: EncSim, s: S, e: EnemyState, picked: ActionId): ActionId {
  const move = put(es, s, e, picked as string);
  if (move === "back") applyStatus(es, unit(e), "exposed", 2, SELF);
  return actionId(move);
}
