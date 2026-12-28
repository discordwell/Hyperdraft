// Hearing: a thing that happens is counted for the turn and the fight as it does, and once it has happened every listener
// of it answers (language.ts `Hears`, `Which`): the carriages front to back, then what cards played have left, then the
// fittings.
//
// - A carriage that sits out the pass under way hears nothing in it but its own loss, which `leave` (run.ts) asks of it
//   with the side it had as it went; and one a foe climbs onto hears that foe climb. One that Drag holds hears what
//   happens before the pass, the turn's first hand among it.
// - Each answer has a chain of its own, in the pass it is heard in: it counts to that pass, and what it activates it may
//   activate once. While an answer is under way its listener is deaf, so nothing it sets off comes round to it.
// - An answer of a carriage that dealt damage is itself heard, as damage a carriage dealt.
// - Each answer is told, for the page: `reply` before a carriage does it and `replied` once it has, whatever it sets off
//   between the two, and `works` and `worked` around what is bolted on. They are quiet, and change nothing.

import type { Act, Bolted, Hears, Lasting, Listen, TrainCtx } from "../types.ts";
import { at, hearsOf } from "../types.ts";
import type { ActAt, Doing } from "./acts.ts";
import { doActs, holdsTrue } from "./acts.ts";
import type { Fell } from "./hire.ts";
import type { Chain } from "./run.ts";
import { newChain, sitsOut } from "./run.ts";
import { IN_THE_PASS, sideOf } from "./side.ts";
import { carAt, coupledFlatcars, flatcarOf } from "./who.ts";
import { runRules, tellsTheirs } from "./whose.ts";

/** What a thing heard is about: the card of a carriage and the flatcar it stands on (or stood on), a foe, and how much it came to. `tier`: what a carriage destroyed worked at as it stood. `by`: that it burned up. `fell`: the foe as it fell. `spoken`: as a fight starts, the places and the cards that something else has already. */
export type About = { readonly by?: "fire"; readonly card?: number | null; readonly flatcar?: number | null; readonly foe?: number | null; readonly n?: number; readonly tier?: 0 | 1; readonly fell?: Fell; readonly spoken?: Spoken };
/** What is spoken for as a fight starts: the Berth's place and its card, which couples there once the hand is drawn, and a card promised to the first hand. */
export type Spoken = { readonly places: readonly number[]; readonly cards: readonly number[] };

/** Which time this is that it has happened, from the turn's start and from the fight's. */
export type Nth = { readonly turn: number; readonly fight: number };

/** A thing has happened `n` times more: counted now, heard later. Returns which times they were, the first of them. */
export function tallied(ctx: TrainCtx, what: Hears, n = 1): Nth {
  const { turn, fight } = ctx.s;
  const nth = { turn: (turn.count[what] ?? 0) + 1, fight: (fight.count[what] ?? 0) + 1 };
  turn.count[what] = nth.turn + n - 1;
  fight.count[what] = nth.fight + n - 1;
  return nth;
}

/** A thing has happened once: counted, and heard. */
export function happens(ctx: TrainCtx, what: Hears, about: About, chain: Chain): void {
  hear(ctx, what, about, tallied(ctx, what), chain);
}

/** Every listener of a thing answers it, the `nth` time it happened. */
export function hear(ctx: TrainCtx, what: Hears, about: About, nth: Nth, chain: Chain): void {
  const { s, port } = ctx;
  if (!port.uses(what)) return;
  const how = chain.how === "start" && !IN_THE_PASS.has(what) ? "hand" : chain.how;
  // By its card, as it stood when the thing happened: what one car does as it hears can move or take off the next.
  for (const uid of coupledFlatcars(ctx).map((f) => s.cars[at(f)]!)) {
    if (port.over()) return;
    const f = flatcarOf(ctx, uid);
    if (f === null || (sitsOut(ctx, f, how) && !(what === "boarded" && about.card === uid))) continue;
    const side = sideOf(ctx, uid);
    if (side === null) continue;
    const dealt = answer(ctx, side, { face: "coupled", card: uid, flatcar: f, activated: false, by: null, root: uid, heard: true }, String(uid), what, about, nth, chain);
    if (dealt > 0 && what !== "dealt") happens(ctx, "dealt", { card: uid, flatcar: flatcarOf(ctx, uid), n: dealt }, chain);
  }
  for (const l of [...s.lasting]) if (l.rule.do === "on" && s.lasting.includes(l) && l.left !== 0) answerLasting(ctx, l, l.rule, what, about, nth, chain);
  for (const b of port.bolted()) answer(ctx, b.rules, boltedAt(b), b.key, what, about, nth, chain);
}

/** Where a rule of what the run carries is done. */
const boltedAt = ({ key, card }: Bolted): ActAt => ({ face: "bolted", key, ...(card === undefined ? {} : { card }) });

/** The fight is won: what the run carries hears it, though every act of the fight has stopped. */
export function hearWon(ctx: TrainCtx): void {
  if (!ctx.port.uses("won")) return;
  const after: TrainCtx = { ...ctx, port: { ...ctx.port, over: () => false } };
  const nth = tallied(after, "won");
  for (const b of after.port.bolted()) answer(after, b.rules, boltedAt(b), b.key, "won", {}, nth, newChain("hand"));
  // The carriages the win is counted by (couple.ts `noteFirst`), each with its card of the first turn still on it.
  for (const card of ctx.s.fight.firstOn ?? []) {
    const flatcar = flatcarOf(ctx, card), whose = flatcar === null ? undefined : ctx.s.whose?.[at(flatcar)];
    if (whose !== undefined && runRules(whose.rider).length > 0) ctx.port.emit("theirs", 0, { card, flatcar: flatcar! });
  }
}

/** Whether anything hears a thing now: a carriage, what a card played left, or what is bolted on. */
export function listens(ctx: TrainCtx, what: Hears): boolean {
  if (!ctx.port.uses(what)) return false;
  const rules = [...coupledFlatcars(ctx).map((f) => sideOf(ctx, ctx.s.cars[at(f)]!) ?? []), ctx.s.lasting.map((l) => l.rule), ...ctx.port.bolted().map((b) => b.rules)].flat();
  return rules.some((a) => a.do === "on" && hearsOf(a).includes(what));
}

/** The listening acts of one side answer a thing; returns the health their hits took. `by`: whose they are, for their keys. */
export function answer(ctx: TrainCtx, side: readonly Act[], here: ActAt, by: string, what: Hears, about: About, nth: Nth, chain: Chain): number {
  let dealt = 0;
  side.forEach((a, i) => {
    if (a.do !== "on" || ctx.port.over() || !answers(ctx, a, `${by}/${i}`, here, what, about, nth, chain)) return;
    const does = (): void => void (dealt += doActs(ctx, a.then, here, answering(chain, `${by}/${i}`), about));
    if (here.face === "coupled") {
      tellsTheirs(ctx, a, here.card, here.flatcar);
      replies(ctx, here, does);
    }
    else if (here.face === "bolted") {
      ctx.port.emit("works", ctx.port.bolted().findIndex((b) => b.key === here.key), {});
      const promised = promisedBy(ctx, does);
      ctx.port.emit("worked", promised, {});
    } else does();
  });
  return dealt;
}

/** What a carriage does as it answers, or as its rule has a Cinder played do it, told from its `reply` to its `replied`. */
export function replies(ctx: TrainCtx, { card, flatcar }: { readonly card: number; readonly flatcar: number }, does: () => void): void {
  ctx.port.emit("reply", 0, { card, flatcar });
  const promised = promisedBy(ctx, does);
  ctx.port.emit("replied", promised, { card, flatcar });
}

/** What an answer promises her for the next turn, done: the cards, the energy, the Block and each card that comes back, of which nothing else is told then. */
function promisedBy({ s }: TrainCtx, does: () => void): number {
  const promised = (): readonly number[] => [s.next.draw, s.next.energy, s.next.block, s.next.back.length, s.next.hand.length];
  const before = promised();
  does();
  // Each by itself: a card promised to the hand and now to the train is one more of these and one less of those.
  return promised().reduce((sum, n, i) => sum + Math.max(0, n - before[i]!), 0);
}

/** A listener a card played has left answers, and has an answer less. */
function answerLasting(ctx: TrainCtx, l: Lasting, rule: Listen, what: Hears, about: About, nth: Nth, chain: Chain): void {
  const here: ActAt = { face: "played", card: l.by, target: null };
  if (ctx.port.over() || !answers(ctx, rule, l.key, here, what, about, nth, chain)) return;
  if (l.left !== undefined) l.left -= 1;
  doActs(ctx, rule.then, here, answering(chain, l.key), about);
}

/** An answer's own chain: the pass it is heard in, nothing activated in it yet, and its listener deaf to what it sets off. */
const answering = (chain: Chain, key: string): Chain => ({ ...chain, pairs: new Set(), deaf: new Set([...chain.deaf, key]) });

/** Whether a listener answers this time (language.ts `Which`). One that answers only some of the times counts those it was asked. */
function answers(ctx: TrainCtx, a: Listen, key: string, here: ActAt, what: Hears, about: About, nth: Nth, chain: Chain): boolean {
  if (!hearsOf(a).includes(what) || chain.deaf.has(key)) return false;
  if (a.who !== undefined && !isAbout(ctx, a.who, here, about)) return false;
  if (a.by !== undefined && about.by !== a.by) return false;
  if (a.atLeast !== undefined && (about.n ?? 0) < a.atLeast) return false;
  const d: Doing = { at: here, chain, about, dealt: 0, took: 0 };
  if (a.when !== undefined && !holdsTrue(ctx, d, a.when)) return false;
  if (a.first === undefined && a.nth === undefined && a.every === undefined) return true;
  const span = a.inFight === true ? ctx.s.fight : ctx.s.turn;
  let k = a.inFight === true ? nth.fight : nth.turn;
  if (a.who !== undefined || a.by !== undefined || a.atLeast !== undefined || a.when !== undefined || hearsOf(a).length > 1) {
    k = (span.asked[key] ?? 0) + 1;
    span.asked[key] = k;
  }
  return (a.first === undefined || k <= a.first) && (a.nth === undefined || a.nth.includes(k)) && (a.every === undefined || k % a.every === 0);
}

/** Whether a thing heard is about the carriage a listener asks for. */
function isAbout(ctx: TrainCtx, who: NonNullable<Listen["who"]>, here: ActAt, about: About): boolean {
  if (here.face !== "coupled") return who === "others";
  if (who === "self") return about.card === here.card;
  if (who === "others") return about.card !== here.card;
  return about.flatcar !== null && about.flatcar !== undefined && about.flatcar === carAt(ctx, "ahead", here.flatcar);
}
