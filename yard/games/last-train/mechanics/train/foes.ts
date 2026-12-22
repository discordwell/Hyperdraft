// The foes on the train (unit `foes`; synthesis 3.7, 3.9, 10; LN219, LN220, LN284). Pure over `TrainCtx`.
//
// - `enemyOpApply` (the module's `enemyOp.apply`), one case each of `TrainEnemyEv`, then `settleFoes`:
//   - `drag`: `s.drag` += n. A foe Ahead takes its Drag with it when it falls (`settleFoes`).
//   - `board:<car>`: the foe stands on the named car (`boarders`); with no car there, on the nearest coupled car; with
//     none, it waits aboard. One boarder a car.
//   - `hook`: the rearmost car's card goes onto the hook (`run.ts` `leave` to "hook"), and the Hangman's engine gains
//     `hangmanStep` Strength (port `strength`) for each card held. Under `hook: "flatcar"` the flatcar goes too, for the
//     fight (`s.flatcars` - 1).
//   - `pull`: the car that dealt the most in the last whole run (`s.lastRun`; the front car on a tie or none) is pulled
//     off, its card to the discard pile (`leave`).
//   - `town`: fewer than `townModels` of the Town's models standing, it builds the next (port `addFoe` at the model's
//     `hp` + `step` times `s.built`, then `s.built` + 1); else it hits Daisy for n and the rearmost car for n (a hit
//     flagged `car:rear`, through core's `dealHit` as any hit, so `carHit` meets it).
// - Each word is told (port `emit`, words.ts `TRAIN_TELLS`): `drag` with the Drag laid, `board` with the car boarded,
//   `pull` with the car pulled off, `build` with the models built, `drop` as the hook car falls, `sendOff` as the Town
//   does (the integrator's finding 5: the lines were written and nothing emitted them).
// - `enemyOpText`: each in a clause, the Town's naming both of its ways ("builds a model while fewer than 2 stand, or
//   shells you and your rear car for 8"), so what the intent shows is what happens (promise 15).
// - `carHit` (the module's `beforeBlock`): a hit flagged with a `CarFlag` lands on that car (`car:mine`: the car its
//   source stands on). With no such car it lands on Daisy as any hit. Block meets it first; what gets past falls on the
//   car, which takes at most what it holds, and Daisy takes the rest (promise 12; T5 r1 finding 3). Under
//   `carHit: "loose"` the car holds `hold` and is knocked loose if any of the hit gets past Block (`leave` to the
//   discard pile). Under `"hold"` it takes what gets past on the Hold it has left (`s.holds`, `hold` as it couples) and
//   is knocked loose at 0.
// - `hitWords`: "on your rear car", "on your front car", "on your third car", "on the car it stands on"; on a fight's
//   intent, from a foe that stands on no car, "it stands on no car, so it hits you".
// - `smoked` (the module's `intentHidden`): a foe with `smoke` whose uid is not in `turn.hitFoes`, unless Headlamp is
//   bolted on (promise 19).
// - `settleFoes`, at every module call that can follow a foe's fall (the run, a played card, the whistle, an enemy op,
//   a car knocked loose): a boarder gone frees his car; the hook car fallen drops every held card into the discard
//   pile and takes the engine's Strength back (under `hook: "flatcar"` the flatcars come back with the cards); a
//   felled Company Town sends its models off (port `sendOff`), which ends the fight (LN284); the Devil gone, nothing
//   more; a played Semaphore's foe gone, `s.aim` null; no foe Ahead or Alongside standing, `s.drag` 0.
//   Under the hook fork's other arms (`run`, `flatcar`) the engine fallen with its hook car standing sends the hook car
//   off with what it holds, which stays on `s.hook` for the run's close (12.3 F6).
//
// As built (the foes unit, 2026-12-13): Drag goes when no foe Ahead or Alongside stands, not when no foe Ahead stands.
// The Devil's hand on the brake (10.3) and the Drovers lay Drag from Alongside, and the header's rule would take their
// Drag off at the settle that follows the word. In a fight with a foe Ahead and none Alongside the two rules agree.
//

import type { HitAnswer } from "../../../../packages/core/src/index.ts";
import type { FittingKey } from "../../content/keys.ts";
import type { BoardCar, CarFlag, FoeData, FoeRole, FoeView, TrainCtx, TrainEnemyEv, TrainState } from "../types.ts";
import { CAR_FLAGS, at } from "../types.ts";
import { leave } from "./run.ts";
import { TRAIN_TUNING } from "./tuning.ts";

const HEADLAMP: FittingKey = "headlamp";

const BOARD_WORDS: Readonly<Record<`board:${BoardCar}`, BoardCar>> = { "board:rear": "rear", "board:front": "front", "board:third": "third" };

/** The car a boarding names, or null for a word that is no boarding. */
const boardsCar = (word: string): BoardCar | null => (Object.hasOwn(BOARD_WORDS, word) ? BOARD_WORDS[word as `board:${BoardCar}`] : null);

/** An enemy's word as the train reads it, or null for one it does not know. */
function enemyWord(ev: string): TrainEnemyEv | null {
  return ev === "drag" || ev === "hook" || ev === "pull" || ev === "town" || boardsCar(ev) !== null ? (ev as TrainEnemyEv) : null;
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
      return `builds a model while fewer than ${TRAIN_TUNING.townModels} stand, or shells you and your back carriage for ${n}`;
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
  const town = byRole(port.foes(), "town");
  const models = byRole(port.foes(), "model");
  if (town.length === 0 && models.length > 0) {
    port.emit("sendOff", models.length);
    port.sendOff(models.map((f) => f.uid));
  }
  const engine = byRole(port.foes(), "hangman")[0];
  const hookCar = byRole(port.foes(), "hook");
  if (s.hook.length > 0 && hookCar.length === 0 && (t.hook === "fight" || engine !== undefined)) dropHook(ctx, engine);
  if (t.hook !== "fight" && engine === undefined && hookCar.length > 0 && s.hook.length > 0) port.sendOff(hookCar.map((f) => f.uid));
  const foes = port.foes();
  const standing = new Set(foes.map((f) => f.uid));
  for (const k of Object.keys(s.boarders)) if (!standing.has(s.boarders[k]!)) delete s.boarders[k];
  if (s.aim !== null && !standing.has(s.aim)) s.aim = null;
  if (!foes.some((f) => f.at === "ahead" || f.at === "alongside")) s.drag = 0;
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

function town(ctx: TrainCtx, n: number, by: number | null): void {
  const own = by === null ? undefined : foeData(ctx, by)?.town;
  if (by === null || own === undefined) throw new Error(`the Company Town's word from foe ${by}, which has no town data`);
  if (byRole(ctx.port.foes(), "model").length < ctx.t.townModels) {
    ctx.port.addFoe(own.model, own.hp + own.step * ctx.s.built);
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
 * lands on Daisy. `hook`: the rear car. `pull`: the car that dealt the most in the last whole run (`s.lastRun`), the
 * front one of those tied, so the front car when none dealt any. A boarding (`board:<car>`): the car so named, or, when
 * there is none or another boarder stands there, the nearest coupled car with none (the one nearer the locomotive on a
 * tie); with none, he waits aboard. What the port brackets for a foe's word is this car, so what is shown is what
 * happens.
 *
 * In the foes' turn a word that names a car by its place (every one but `car:mine` and a boarding) reads the train as
 * the turn began (`turn.lineup`): the car so named then, while it is still coupled, else none. Read on the train now,
 * a second hit on "your rear car" landed on the car ahead once the first knocked the rear one loose, a car no intent
 * had bracketed (T4 r1 verifier, finding 7).
 */
export function flatcarNamed(s: TrainState, word: string, foe: number | null): number | null {
  const cars = coupled(s);
  const index = (car: BoardCar, n: number): number => (car === "front" ? 0 : car === "third" ? 2 : n - 1);
  const placed = s.turn.lineup ?? cars;
  const still = (f: number | undefined): number | null => (f !== undefined && s.cars[at(f)] !== undefined ? f : null);
  if (word === "car:mine") return cars.find((n) => s.boarders[at(n)] === foe) ?? null;
  if (word === "car:rear" || word === "car:front" || word === "car:third") return still(placed[index(word.slice("car:".length) as BoardCar, placed.length)]);
  if (word === "hook") return still(placed.at(-1));
  if (word === "pull") {
    const dealt = (f: number): number => s.lastRun[at(f)] ?? 0;
    return still(placed.reduce<number | undefined>((best, f) => (best === undefined || dealt(f) > dealt(best) ? f : best), undefined));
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
