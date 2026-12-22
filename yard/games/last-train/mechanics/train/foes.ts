// The foes on the train: their words to it, their hits on its cars, and what follows their falls. Pure over `TrainCtx`.
//
// - `enemyOpApply` does one word (types.ts `TrainEnemyEv`), told by its own event, then `settleFoes`. `enemyOpText` says
//   it in the intent, both ways of the Company Town's, so what the intent shows is what happens.
// - Which car a word names is `flatcarNamed`: the port brackets that car for the shown intent, and the word lands on it.
// - `carHit` (the module's `beforeBlock`): a hit flagged with a `CarFlag` lands on that car, or on Daisy with no such car.
//   Block meets it first; the car takes what gets past, up to what it holds, and Daisy the rest. Under `carHit: "loose"`
//   any of it past Block knocks the car loose; under `"hold"`, the last of its Hold. It writes what a hit does, so it runs
//   only for a hit that lands: a preview that needs it runs on a copy of the fight.
// - `hitStopped` (the module's `afterHit`): a hit Block took the whole of is heard by the train (`stopped`) once it has
//   landed. Whether it will is read before Block (`carHit`), as Block is spent by then.
// - `smoked` (the module's `intentHidden`): a foe in smoke that nothing has hit this turn, without the Headlamp.
// - `settleFoes`, after anything that can fell a foe: a boarder gone frees his car; the hook car fallen, or gone with its
//   engine, drops what it holds; a boss's helpers leave with it (the Town's models, the Hangman's hook car), which ends
//   the fight; the foe in the sight gone, the sight is loosed; no foe Ahead or Alongside, no Drag. Under the hook fork's
//   other arms the hook car leaves with what it holds, for the run's close.

import type { HitAnswer } from "../../../../packages/core/src/index.ts";
import type { FittingKey } from "../../content/keys.ts";
import type { BoardCar, CarFlag, FoeData, FoeRole, FoeView, LightCar, TrainCtx, TrainEnemyEv, TrainState } from "../types.ts";
import { CAR_FLAGS, at } from "../types.ts";
import { hear } from "./acts.ts";
import { LIT_BY_FOE, leave, light } from "./run.ts";
import { TRAIN_TUNING } from "./tuning.ts";

const HEADLAMP: FittingKey = "headlamp";

const BOARD_WORDS: Readonly<Record<`board:${BoardCar}`, BoardCar>> = { "board:rear": "rear", "board:front": "front", "board:third": "third" };

/** The car a boarding names, or null for a word that is no boarding. */
const boardsCar = (word: string): BoardCar | null => (Object.hasOwn(BOARD_WORDS, word) ? BOARD_WORDS[word as `board:${BoardCar}`] : null);

const LIGHT_WORDS: Readonly<Record<`light:${LightCar}`, string>> = {
  "light:front": "sets your front carriage alight",
  "light:hardest": "sets alight your carriage that hit hardest last pass, or your front carriage if none hit",
};
const isLight = (word: string): word is `light:${LightCar}` => Object.hasOwn(LIGHT_WORDS, word);

/** An enemy's word as the train reads it, or null for one it does not know. */
function enemyWord(ev: string): TrainEnemyEv | null {
  return ev === "drag" || ev === "hook" || ev === "pull" || ev === "town" || isLight(ev) || boardsCar(ev) !== null ? (ev as TrainEnemyEv) : null;
}

const isCarFlag = (flag: string): flag is CarFlag => (CAR_FLAGS as readonly string[]).includes(flag);

/** An enemy's word to the train. `by`: the foe that said it, or null. */
export function enemyOpApply(ctx: TrainCtx, ev: string, n: number, by: number | null): void {
  const word = enemyWord(ev);
  if (word === null) throw new Error(`the train takes no enemy word "${ev}"`);
  switch (word) {
    case "drag":
      ctx.s.drag += Math.max(0, n);
      if (n > 0) ctx.port.emit("drag", n);
      break;
    case "hook":
      hook(ctx);
      break;
    case "pull":
      pull(ctx);
      break;
    case "town":
      town(ctx, n, by);
      break;
    case "light:front":
    case "light:hardest": {
      const car = flatcarNamed(ctx.s, word, by);
      if (car !== null) light(ctx, car, LIT_BY_FOE);
      break;
    }
    default:
      board(ctx, word, by);
  }
  settleFoes(ctx);
}

/** Its words in an intent, a clause. */
export function enemyOpText(ev: string, n: number): string {
  const word = enemyWord(ev);
  if (word === null) throw new Error(`the train has no words for the enemy word "${ev}"`);
  // Ask T7-cold-words: the cold read (T7 r1, words.cold-read-list) found "lays 2 Drag", "boards your rear car" and
  // "hooks your rear car" did not read; each is said as the client's intent tooltip says it (client/table.tsx).
  switch (word) {
    case "drag":
      return `adds ${n} Drag to your train`;
    case "hook":
      // T5 r1 finding 7: three seats learned the hook's price from "Strength +4" after it was paid.
      return `takes your back carriage off the train, and the Hangman Express gains ${TRAIN_TUNING.hangmanStep} Strength for each carriage taken, until the Hook Car falls`;
    case "pull":
      // With no car's hit last run the reach takes the front car, and says so (T4 r1 verifier, finding 9).
      return "pulls off your carriage that hit hardest last pass, or your front carriage if none hit";
    case "town":
      // The Town's move is one word: the rule's number is read from the draft tuning, as an intent's words take no game.
      return `builds a model out of its own health, while it can and fewer than ${TRAIN_TUNING.townModels} stand, or shells you and your back carriage for ${n}`;
    case "light:front":
    case "light:hardest":
      return LIGHT_WORDS[word];
    default:
      // With no such car, or another boarder there, he boards the car nearest it (T5 r1 finding 13).
      return `climbs onto your ${BOARD_WORDS[word] === "rear" ? "back" : BOARD_WORDS[word]} carriage, or the carriage nearest it`;
  }
}

/**
 * A hit on Daisy at the step before Block: what passes on, and whether Block meets it. `block`: her Block now.
 * `source`: the foe that hit, or null. On a car: Block takes what it can, the car what gets past up to what it holds,
 * and Daisy the rest. `pass` is Block's share and Daisy's, so Block (which meets `pass` first) takes its own and she
 * the rest; the car's share is what core tells as taken (T5 r1 finding 3: a 1-energy car took a 26 whole).
 */
export function carHit(ctx: TrainCtx, hit: { readonly amount: number; readonly flags: readonly string[]; readonly source: number | null }, block: number): HitAnswer {
  ctx.s.turn.stops = hit.amount > 0 && block >= hit.amount;
  const flag = hit.flags.find(isCarFlag);
  const flatcar = flag === undefined ? null : flatcarNamed(ctx.s, flag, hit.source);
  if (flatcar === null) return { pass: hit.amount, block: true };
  const blocked = Math.min(hit.amount, Math.max(0, block));
  const over = hit.amount - blocked;
  if (over <= 0) return { pass: hit.amount, block: true };
  const { held, loose } = carTakes(ctx, flatcar, over);
  if (loose) {
    leave(ctx, flatcar, "discard");
    settleFoes(ctx);
  }
  return { pass: hit.amount - held, block: true };
}

/** The hit `carHit` met has landed: one Block took the whole of is heard. */
export function hitStopped(ctx: TrainCtx): void {
  const stopped = ctx.s.turn.stops;
  ctx.s.turn.stops = false;
  if (stopped) hear(ctx, "stopped", null);
}

/**
 * What a car hit for `over` past Block takes of it, and whether it is knocked loose. Under `loose` it takes up to `hold`
 * and is knocked loose at once; under `hold` it takes up to the Hold it has left, and is knocked loose once that is spent.
 */
function carTakes(ctx: TrainCtx, flatcar: number, over: number): { readonly held: number; readonly loose: boolean } {
  if (ctx.t.carHit === "loose") return { held: Math.min(over, ctx.t.hold), loose: true };
  const k = at(flatcar);
  const had = ctx.s.holds[k] ?? ctx.t.hold;
  const left = had - over;
  if (left > 0) {
    ctx.s.holds[k] = left;
    return { held: over, loose: false };
  }
  delete ctx.s.holds[k];
  return { held: had, loose: true };
}

/**
 * The train's words for a car flag on an attack, or null for a word it does not read. `mine`: on a fight's intent, the
 * flatcar the hitting foe stands on, null when it stands on none (undefined: not on a fight). A hit on the car it
 * stands on, from a foe on no car, lands on Daisy, and says so (T5 r1 finding 8: a decoy laid where the words pointed
 * took nothing).
 */
export function hitWords(flag: string, mine?: number | null): string | null {
  if (flag === "car:mine" && mine === null) return "it stands on no carriage, so it hits you";
  switch (flag) {
    case "car:rear":
      return "on your back carriage";
    case "car:front":
      return "on your front carriage";
    case "car:third":
      return "on your third carriage";
    case "car:mine":
      return "on the carriage it stands on";
    default:
      return null;
  }
}

/** Whether this foe's intent is hidden now (the smoke). */
export function smoked(ctx: TrainCtx, foe: number): boolean {
  if (ctx.port.fittings().has(HEADLAMP) || ctx.s.turn.hitFoes.includes(foe)) return false;
  return foeData(ctx, foe)?.smoke === true;
}

/** What follows the foes' falls and arrivals since the last call, as the header lists it. */
export function settleFoes(ctx: TrainCtx): void {
  const { s, port, t } = ctx;
  const town = byRole(port.foes(), "town")[0];
  const engine = byRole(port.foes(), "hangman")[0];
  const boss = town ?? engine;
  if (boss !== undefined) s.boss = boss.uid;
  if (town === undefined) sendOff(ctx, byRole(port.foes(), "model"));
  const hookCar = byRole(port.foes(), "hook");
  const drops = t.hook === "fight" ? engine === undefined || hookCar.length === 0 : engine !== undefined && hookCar.length === 0;
  if (s.hook.length > 0 && drops) dropHook(ctx, engine);
  if (engine === undefined) sendOff(ctx, hookCar);
  const foes = port.foes();
  const standing = new Set(foes.map((f) => f.uid));
  for (const k of Object.keys(s.boarders)) if (!standing.has(s.boarders[k]!)) delete s.boarders[k];
  if (s.aim !== null && !standing.has(s.aim)) s.aim = null;
  if (!foes.some((f) => f.at === "ahead" || f.at === "alongside")) s.drag = 0;
}

/** A felled boss's helpers leave with it, told before they go. */
function sendOff(ctx: TrainCtx, helpers: readonly FoeView[]): void {
  if (helpers.length === 0) return;
  ctx.port.emit("sendOff", helpers.length, ctx.s.boss === undefined ? undefined : { foe: ctx.s.boss });
  ctx.port.sendOff(helpers.map((f) => f.uid));
}

/** The part of each boss's helpers, and of a boss that has none. */
const HELPERS: Readonly<Partial<Record<FoeRole, FoeRole | null>>> = { town: "model", hangman: "hook", devil: null };

/** The bosses whose fall alone ends the fight now: each one every other foe standing is a helper of. */
export function endsTheFight(foes: readonly FoeView[]): FoeView[] {
  return foes.filter((b) => {
    const helper = b.role === null ? undefined : HELPERS[b.role];
    return helper !== undefined && foes.every((f) => f === b || (helper !== null && f.role === helper));
  });
}

/** The hook car is down: what it held drops into the discard pile, the engine's Strength for it goes, and under `flatcar` the flatcars come back. */
function dropHook(ctx: TrainCtx, engine: FoeView | undefined): void {
  const held = ctx.s.hook.length;
  if (engine !== undefined) ctx.port.strength(engine.uid, -ctx.t.hangmanStep * held);
  for (const uid of ctx.s.hook) ctx.port.toDiscard(uid);
  if (ctx.t.hook === "flatcar") ctx.s.flatcars += held;
  ctx.s.hook = [];
  ctx.port.emit("drop", held);
}

// ---- the words, one at a time --------------------------------------------------------------------------------------

function board(ctx: TrainCtx, word: `board:${BoardCar}`, by: number | null): void {
  if (by === null) return;
  const flatcar = flatcarNamed(ctx.s, word, by);
  for (const k of Object.keys(ctx.s.boarders)) if (ctx.s.boarders[k] === by) delete ctx.s.boarders[k];
  if (flatcar === null) return;
  ctx.s.boarders[at(flatcar)] = by;
  ctx.port.emit("board", 0, { flatcar, foe: by });
}

function hook(ctx: TrainCtx): void {
  const rear = flatcarNamed(ctx.s, "hook", null);
  if (rear === null) return;
  leave(ctx, rear, "hook");
  const engine = byRole(ctx.port.foes(), "hangman")[0];
  if (engine !== undefined) ctx.port.strength(engine.uid, ctx.t.hangmanStep);
  if (ctx.t.hook === "flatcar") ctx.s.flatcars -= 1;
}

function pull(ctx: TrainCtx): void {
  const hardest = flatcarNamed(ctx.s, "pull", null);
  if (hardest !== null) leave(ctx, hardest, "discard", undefined, "pull");
}

/**
 * The health of the model the Town builds on its move, which it pays out of its own; null when it shells instead: `most`
 * stand, or the model would take the last of it. Paid for, a model felled is always a step towards the Town's fall:
 * built free, a train whose every hit a model met fought models for thirty turns.
 */
export function townBuilds(town: { readonly hp: number; readonly step: number }, built: number, standing: number, health: number, most: number): number | null {
  const next = town.hp + town.step * built;
  return standing < most && next < health ? next : null;
}

function town(ctx: TrainCtx, n: number, by: number | null): void {
  const own = by === null ? undefined : foeData(ctx, by)?.town;
  if (by === null || own === undefined) throw new Error(`the Company Town's word from foe ${by}, which has no town data`);
  const foes = ctx.port.foes();
  const next = townBuilds(own, ctx.s.built, byRole(foes, "model").length, foes.find((f) => f.uid === by)?.hp ?? 0, ctx.t.townModels);
  if (next !== null) {
    ctx.port.pay(by, next);
    ctx.port.addFoe(own.model, next);
    ctx.s.built += 1;
    ctx.port.emit("build", ctx.s.built);
    return;
  }
  ctx.port.foeHit(by, n, []);
  ctx.port.foeHit(by, n, ["car:rear"]);
}

// ---- reading the train and the foes --------------------------------------------------------------------------------

/** The coupled cars' flatcars, from the locomotive. */
function coupled(s: TrainState): number[] {
  return Object.keys(s.cars)
    .map(Number)
    .filter((n) => s.cars[at(n)] !== undefined)
    .sort((a, b) => a - b);
}

/**
 * The flatcar a foe's word names now, or null when it names none. A car hit's flag: `car:rear`, `car:front`,
 * `car:third` (the third car from the locomotive) or `car:mine` (the car `foe` stands on); with no such car the hit
 * lands on Daisy. `hook`: the rear car. `light:front`: the front car. `pull` and `light:hardest`: the car that dealt the
 * most in the last whole run (`s.lastRun`), the front one of those tied, so the front car when none dealt any. A
 * boarding (`board:<car>`): the car so named, or, when there is none or another boarder stands there, the nearest
 * coupled car with none (the one nearer the locomotive on a tie); with none, he waits aboard.
 *
 * In the foes' turn a word that names a car by its place (every one but `car:mine` and a boarding) reads the train as
 * the turn began (`turn.lineup`): the car so named then, wherever it stands while it is still coupled, else none. Read on
 * the train now, a second hit on "your rear car" landed on the car ahead once the first knocked the rear one loose, a
 * car no intent had bracketed (T4 r1 verifier, finding 7).
 */
export function flatcarNamed(s: TrainState, word: string, foe: number | null): number | null {
  const cars = coupled(s);
  const index = (car: BoardCar, n: number): number => (car === "front" ? 0 : car === "third" ? 2 : n - 1);
  const placed = s.turn.lineup ?? cars.map((f) => s.cars[at(f)]!);
  const still = (card: number | undefined): number | null => cars.find((f) => s.cars[at(f)] === card) ?? null;
  if (word === "car:mine") return cars.find((n) => s.boarders[at(n)] === foe) ?? null;
  if (word === "car:rear" || word === "car:front" || word === "car:third") return still(placed[index(word.slice("car:".length) as BoardCar, placed.length)]);
  if (word === "hook") return still(placed.at(-1));
  if (word === "light:front") return still(placed[0]);
  if (word === "pull" || word === "light:hardest") {
    const dealt = (card: number): number => s.lastRun[String(card)] ?? 0;
    return still(placed.reduce<number | undefined>((best, card) => (best === undefined || dealt(card) > dealt(best) ? card : best), undefined));
  }
  const car = boardsCar(word);
  if (car === null || cars.length === 0) return null;
  const free = (i: number): boolean => {
    const on = s.boarders[at(cars[i]!)];
    return on === undefined || on === foe;
  };
  const from = Math.min(index(car, cars.length), cars.length - 1);
  for (let d = 0; d < cars.length; d++) {
    if (from - d >= 0 && free(from - d)) return cars[from - d]!;
    if (from + d < cars.length && free(from + d)) return cars[from + d]!;
  }
  return null;
}

const byRole = (foes: readonly FoeView[], role: FoeRole): FoeView[] => foes.filter((f) => f.role === role);

/** A standing foe's train data; null for a foe gone. */
function foeData(ctx: TrainCtx, foe: number): FoeData | null {
  const view = ctx.port.foes().find((f) => f.uid === foe);
  return view === undefined ? null : ctx.foe(view.key);
}
