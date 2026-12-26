// The foes on the train: their words to it, and what follows their falls and arrivals. Pure over `TrainCtx`. Their hits are
// hits.ts's, each word's row foe-words/'s.
//
// - `enemyOpApply` does one word (types.ts `TrainEnemyEv`), told by its own event, then `settleFoes`. `enemyOpText` says
//   it in the intent, both ways of the Company Town's, so what the intent shows is what happens.
// - `smoked` (the module's `intentHidden`): a foe in smoke that nothing has hit this turn, unless something sees through it.
// - `settleFoes`, after anything that can fell a foe: a boarder gone frees his car; the hook car fallen, or gone with its
//   engine, drops what it holds, and so does a foe with a hook of its own (`keeps`); a boss's helpers leave with it (the
//   Town's models, the Hangman's hook car), which ends the fight; the foe in the sight gone, the sight is loosed; no foe
//   Ahead or Alongside, no Drag; and one that bursts has the Strength the discard pile's Cinders give it (foe-words/bursts.ts). Under the hook fork's other arms the hook car leaves with what it holds, for the run's
//   close.
// - `kinFell`, in `settleFoes` and after each hit that fells a foe: what the fall of one of its kind sets off (`mad`,
//   `herd`), and the fight won once only a herd stands. A herd nobody needs to fell is so gone before the next carriage of
//   the pass can hit it.
// - `throwsAtHalf`, after each hit on a foe and after what the Town pays: a foe at half its health or less throws the one
//   its data names (`throws`), once a fight. `comesDown`, once the next turn's opening pass has run (turn.ts `handDrawn`):
//   it is down on the line, and until then nothing reaches it (aim.ts `foesThere`). It must not come down sooner: a train
//   alight from Wide open would fell it in that pass, before its player had done a thing.
//   Those left with no hit of their own leave, too (`FoeData.flees`).
// - `makesRoom`, once the hit that set it off is over: the line has two places, and with a model on each the front one leaves.
// - `roomEmpties`, as no foe stands and the fight would be won (core `cleared`): a herd felled with the last foe
//   stampedes first, one that has not thrown what it `throws` does, and one that becomes another (`then`).

import type { WordHit } from "../../../../packages/core/src/index.ts";
import type { FoeData, FoeRole, FoeView, TrainCtx } from "../types.ts";
import { feed } from "./foe-words/bursts.ts";
import { foeWordOf, foeWordRow } from "./foe-words/table.ts";
import { holdsNow } from "./holds.ts";
import { laidStand } from "./who.ts";

/** An enemy's word to the train. `by`: the foe that said it, or null. */
export function enemyOpApply(ctx: TrainCtx, ev: string, n: number, by: number | null): void {
  const said = foeWordOf(ev);
  if (said === null) throw new Error(`the train takes no enemy word "${ev}"`);
  laidStand(ctx);
  foeWordRow(said.word).does(ctx, { n, by, car: said.car });
  settleFoes(ctx);
}

/** The number a word shows now, `n` as its move is written. */
export function enemyOpNow(ctx: TrainCtx, ev: string, n: number, by: number): number {
  const said = foeWordOf(ev);
  return said === null ? n : (foeWordRow(said.word).now?.(ctx, { n, by, car: said.car }) ?? n);
}

/** What a word's number lands for as a hit on Daisy, as things stand; null for one that deals none. */
export function enemyOpHit(ctx: TrainCtx, ev: string, n: number, by: number): WordHit | null {
  const said = foeWordOf(ev);
  return said === null ? null : (foeWordRow(said.word).hit?.(ctx, { n, by, car: said.car }) ?? null);
}

/** Its words in an intent, a clause. `lands`: what a word whose number is a hit's lands for now. */
export function enemyOpText(ev: string, n: number, lands?: number): string {
  const said = foeWordOf(ev);
  if (said === null) throw new Error(`the train has no words for the enemy word "${ev}"`);
  return foeWordRow(said.word).says(n, said.car, lands);
}

/** Whether this foe's intent is hidden now (the smoke). */
export function smoked(ctx: TrainCtx, foe: number): boolean {
  if (ctx.s.turn.hitFoes.includes(foe) || foeOwn(ctx, foe)?.smoke !== true) return false;
  return !holdsNow(ctx, "noSmoke");
}

/** What follows the foes' falls and arrivals since the last call, as the header lists it. */
export function settleFoes(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  let foes = port.foes();
  const town = foes.find((f) => f.role === "town");
  const engine = foes.find((f) => f.role === "hangman");
  const boss = town ?? engine;
  if (boss !== undefined) s.boss = boss.uid;
  const hookCar = byRole(foes, "hook");
  const alone = [...(town === undefined ? byRole(foes, "model") : []), ...(engine === undefined ? hookCar : [])];
  const drops = t.hook === "fight" ? engine === undefined || hookCar.length === 0 : engine !== undefined && hookCar.length === 0;
  if (s.hook.some((card) => holderOf(ctx, card) === null) && drops) dropHook(ctx, engine);
  settleHeld(ctx);
  feed(ctx);
  if (alone.length > 0) sendOff(ctx, alone);
  makesRoom(ctx);
  kinFell(ctx);
  foes = port.foes();
  // Regression (2026-12-24): the Fence with no Wire-Stringer behind it, and the Mail Van with the engine and the guns gone,
  // stood there and hit nobody, and a train could be mended and built for the next fight in as many turns as one liked.
  if (foes.length > 0 && !port.over() && foes.every((f) => f.flees === true)) {
    port.emit("flees", foes.length);
    port.sendOff(foes.map((f) => f.uid));
    foes = port.foes();
  }
  const stands = (uid: number): boolean => foes.some((f) => f.uid === uid);
  for (const k of Object.keys(s.boarders)) if (!stands(s.boarders[k]!)) delete s.boarders[k];
  if (s.aim !== null && !stands(s.aim)) s.aim = null;
  if (s.drag > 0 && !foes.some((f) => f.at === "ahead" || f.at === "alongside")) s.drag = 0;
}

/** A felled boss's helpers leave with it, told before they go. */
function sendOff(ctx: TrainCtx, helpers: readonly FoeView[]): void {
  if (helpers.length === 0) return;
  ctx.port.emit("sendOff", helpers.length, ctx.s.boss === undefined ? undefined : { foe: ctx.s.boss });
  ctx.port.sendOff(helpers.map((f) => f.uid));
}

/** Whether a foe that moves `twice` moves again now: once a turn. Asked after each of its moves. */
export function movesAgain(ctx: TrainCtx, foe: number): boolean {
  const { used } = ctx.s.turn;
  const key = `twice:${foe}`;
  if (foeOwn(ctx, foe)?.twice !== true || used[key] !== undefined) return false;
  used[key] = 1;
  return true;
}

/** A foe will do again what it does this turn, on its next n turns (language.ts `again`): kept until it has made its moves. */
export function doesAgain(ctx: TrainCtx, foe: number, n: number): void {
  const again = (ctx.s.again ??= {});
  again[String(foe)] = Math.max(again[String(foe)] ?? 0, n);
  ctx.port.emit("again", n, { foe });
}

/** A foe begins the move it shows: from here on it has had its turn. */
export function beginsMove(ctx: TrainCtx, foe: number): void {
  const move = ctx.port.move(foe);
  if (move !== null) ((ctx.s.turn.moves ??= {})[String(foe)] ??= []).push(move);
}

/**
 * Every foe has acted, and none shows yet what is next: each that is to do its moves again has them before it, all of the
 * turn's in their order. Regression (the order for the card, 2026-12-24): put before the Devil as he made the first of his
 * two moves, a Ride held was made twice in the same turn, 84 damage. One that has made none keeps the word until it has.
 */
export function movesHeld(ctx: TrainCtx): void {
  const { s, port } = ctx;
  if (s.again === undefined) return;
  const foes = port.foes();
  for (const [foe, n] of Object.entries(s.again)) {
    const moves = s.turn.moves?.[foe];
    if (moves !== undefined) port.showsNext(Number(foe), moves, n);
    if (moves !== undefined || !foes.some((f) => String(f.uid) === foe)) delete s.again[foe];
  }
  if (Object.keys(s.again).length === 0) delete s.again;
}

/** Whether what was thrown is on its way or on the line. */
export const thrownStands = (ctx: TrainCtx): boolean => ctx.s.thrown !== undefined && ctx.port.foes().some((f) => f.uid === ctx.s.thrown!.foe);

/**
 * A foe with so much health left (`left`, what it has unless said) throws what it `throws` where that is half of its health
 * or less: the one thrown comes in, and its health goes off the thrower's, which may fall of it. Returns whether it threw.
 * The one thrown is on the board before the fight reads who has fallen, so a hit that takes the thrower from over half to
 * nothing does not win.
 */
export function throwsAtHalf(ctx: TrainCtx, f: Pick<FoeView, "uid" | "key" | "hp" | "maxHp">, left = f.hp): boolean {
  const { s, port } = ctx;
  const own = s.thrown === undefined ? ctx.foe(f.key)?.throws : undefined;
  if (own === undefined || 2 * left > f.maxHp) return false;
  throwIt(ctx, own, f.uid);
  if (f.hp > 0) port.pay(f.uid, Math.min(f.hp, own.hp));
  return true;
}

function throwIt({ s, port }: TrainCtx, own: NonNullable<FoeData["throws"]>, by: number | undefined): void {
  port.emit("throw", own.hp, by === undefined ? undefined : { foe: by });
  s.thrown = { foe: port.addFoe(own.foe, own.hp), turn: port.turn(), down: false };
}

/** What was thrown in the turn before comes down on the line, and the sight goes to it. */
export function comesDown(ctx: TrainCtx): void {
  const { s, port } = ctx;
  if (s.thrown === undefined || s.thrown.down || s.thrown.turn >= port.turn() || port.over()) return;
  s.thrown.down = true;
  s.aim = s.thrown.foe;
  port.emit("lands", 0, { foe: s.thrown.foe });
}

/** With both places on the line taken while something is on its way down, the front model drives off to make room. Once the Town has fallen they all leave with it (`settleFoes`). */
export function makesRoom(ctx: TrainCtx): void {
  if (ctx.s.thrown === undefined || ctx.s.thrown.down) return;
  const foes = ctx.port.foes();
  const [front, ...more] = byRole(foes, "model");
  if (front === undefined || more.length + 1 < ctx.t.townModels || byRole(foes, "town").length === 0) return;
  ctx.port.emit("makeWay", 0, { foe: front.uid });
  ctx.port.sendOff([front.uid]);
}

/** What `fight.notes` calls a foe whose kind's falls set something off, while it stands: "stood:coyote:101". */
const STOOD = "stood:";

/**
 * What the fall of one of its kind sets off, read against the foes that stood at the last look: each one left goes `mad`
 * for each that fell, and a `herd` that fell runs Daisy down. Then the herd that is left, once no other foe stands: it is
 * spared, and goes.
 */
export function kinFell(ctx: TrainCtx): void {
  const { port } = ctx;
  const { notes } = ctx.s.fight;
  const foes = port.foes();
  // The notes are true before anything follows: a loss of health can settle the fight, and this is asked again.
  const fell = Object.keys(notes).flatMap((k) => {
    const [kind, uid] = k.startsWith(STOOD) ? k.slice(STOOD.length).split(":") : [];
    if (kind === undefined || foes.some((f) => f.uid === Number(uid))) return [];
    delete notes[k];
    return [{ kind, uid: Number(uid) }];
  });
  for (const f of foes) {
    const own = ctx.foe(f.key);
    if (own?.mad !== undefined || own?.herd !== undefined) notes[`${STOOD}${f.key}:${f.uid}`] = 1;
  }
  for (const { kind, uid } of fell) {
    const own = ctx.foe(kind);
    if (own?.mad !== undefined) for (const f of foes) if (f.key === kind) port.strength(f.uid, own.mad);
    if (own?.herd !== undefined) {
      port.emit("stampede", own.herd.stampede, { foe: uid });
      port.loseHp(own.herd.stampede, { foe: uid });
    }
  }
  if (foes.length === 0 || port.over() || foes.some((f) => f.role !== "herd")) return;
  const cows = foes.reduce((n, f) => n + (ctx.foe(f.key)?.herd?.spared ?? 0), 0);
  notes["spared"] = (notes["spared"] ?? 0) + cows;
  for (const f of foes) delete notes[`${STOOD}${f.key}:${f.uid}`];
  port.emit("spared", cows);
  port.sendOff(foes.map((f) => f.uid));
}

/** The part of each boss's helpers, and of a boss that has none. */
const HELPERS: Readonly<Partial<Record<FoeRole, FoeRole | null>>> = { town: "model", hangman: "hook", devil: null };

/**
 * The foes whose fall ends the fight now while others stand: a boss every other foe standing is a helper of, and that
 * becomes no other and has thrown what it `throws`; what it threw too, while that stands; or beside a herd or one that `flees`, every foe but those.
 */
export function endsTheFight(ctx: TrainCtx): FoeView[] {
  const foes = ctx.port.foes();
  const needed = foes.filter((f) => f.role !== "herd" && f.flees !== true);
  if (needed.length < foes.length) return needed;
  const house = ctx.s.thrown?.foe;
  const boss = foes.find((b) => {
    const helper = b.role === null ? undefined : HELPERS[b.role];
    const own = ctx.foe(b.key);
    return helper !== undefined && own?.then === undefined && (own?.throws === undefined || ctx.s.thrown !== undefined) && foes.every((f) => f === b || f.uid === house || (helper !== null && f.role === helper));
  });
  return boss === undefined ? [] : foes.filter((f) => f === boss || f.uid === house);
}

/**
 * No foe stands: a herd felled with the last of them stampedes, and if Daisy is still up the foe that one of the fallen
 * becomes comes in, at its health and Strength, on her back carriage. `fallen`: the foes felled so far, by kind. One that
 * fell without a hit, and so has not thrown what it `throws`, throws it now: core's reading of what beating everybody
 * brings (observe.ts `ifCleared`) takes the foes away with none.
 */
export function roomEmpties(ctx: TrainCtx, fallen: readonly string[]): void {
  kinFell(ctx);
  if (ctx.port.health() <= 0) return;
  const throws = ctx.s.thrown === undefined ? fallen.flatMap((key) => ctx.foe(key)?.throws ?? [])[0] : undefined;
  if (throws !== undefined) throwIt(ctx, throws, ctx.s.boss);
  const then = fallen.flatMap((key) => ctx.foe(key)?.then ?? [])[0];
  if (then === undefined) return;
  const came = ctx.port.addFoe(then.foe, then.hp);
  ctx.port.strength(came, then.strength ?? 0);
  foeWordRow("board").does(ctx, { n: 0, by: came, car: "rear" });
}

/** The hook car is down: what it held drops into the discard pile, the engine's Strength for it goes, and under `flatcar` the flatcars come back. */
function dropHook(ctx: TrainCtx, engine: FoeView | undefined): void {
  const held = ctx.s.hook.filter((card) => holderOf(ctx, card) === null);
  if (engine !== undefined) ctx.port.strength(engine.uid, -ctx.t.hangmanStep * held.length);
  for (const uid of held) ctx.port.toDiscard(uid);
  if (ctx.t.hook === "flatcar") ctx.s.flatcars += held.length;
  ctx.s.hook = ctx.s.hook.filter((card) => !held.includes(card));
  ctx.port.emit("drop", held.length);
}

/** What `fight.notes` calls a card that a foe's own hook holds (`keeps`), with the foe that holds it; and the Strength a foe has for all that is held for it. */
const HELD = { by: (card: number): string => `held:${card}`, gives: (foe: number): string => `heldFor:${foe}` } as const;

/** The foe whose own hook holds a card (`keeps`); null for a card the Hook Car holds. */
export const holderOf = (ctx: Pick<TrainCtx, "s">, card: number): number | null => ctx.s.fight.notes[HELD.by(card)] ?? null;

/** A foe's own hook (`keeps`) has just taken this card, and holds it: `settleHeld` gives the Strength. A boxcar is no card, and nothing of it is held. */
export function holds(ctx: TrainCtx, card: number, by: number): void {
  if (ctx.s.hook.includes(card)) ctx.s.fight.notes[HELD.by(card)] = by;
}

/** What the foes' own hooks hold: what one that has fallen held drops into the discard pile, and each foe that carriages are kept for has Strength for the ones held now, and no more. */
function settleHeld(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  const { notes } = s.fight;
  if (s.hook.every((card) => holderOf(ctx, card) === null)) return;
  const fell = s.hook.filter((card) => {
    const by = holderOf(ctx, card);
    return by !== null && foeOwn(ctx, by) === null;
  });
  s.hook = s.hook.filter((card) => !fell.includes(card));
  for (const card of fell) {
    delete notes[HELD.by(card)];
    port.toDiscard(card);
  }
  if (fell.length > 0) port.emit("drop", fell.length);
  for (const f of port.foes()) {
    const gives = t.hangmanStep * s.hook.filter((card) => foeOwn(ctx, holderOf(ctx, card) ?? 0)?.keeps === f.key).length;
    const more = gives - (notes[HELD.gives(f.uid)] ?? 0);
    if (more === 0) continue;
    notes[HELD.gives(f.uid)] = gives;
    port.strength(f.uid, more);
  }
}

export const byRole = (foes: readonly FoeView[], role: FoeRole): FoeView[] => foes.filter((f) => f.role === role);

/** A standing foe's own data; null for a foe gone. */
export function foeOwn(ctx: TrainCtx, foe: number): FoeData | null {
  const view = ctx.port.foes().find((f) => f.uid === foe);
  return view === undefined ? null : ctx.foe(view.key);
}
