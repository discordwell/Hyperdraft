// The foes that ask a question of their own (foe.ts, the contract), and the one place that asks them. The Work reaches
// them through its port (`FoesInWork`, types.ts), the engine through the course module's `foes` (core `FoeRules`), the
// row through `shutBlocks`. No other file names a foe.

import type { ActionId, CardUid, Effect, EffectCtx, EncSim, EnemyId, EnemyState, EnemyUid, FoeRules, Game, Json, MechEvent, PartView, SizedAttack } from "../../../../../packages/core/src/index.ts";
import { actionDef, attackNow, cloneState, computeHit, createLog, dealHit, emitMech, encSim, enemyByUid, enemyDef, evalAmount, hitFactors, loseHp, partsOf, runEffect, showMove, statusTableOf } from "../../../../../packages/core/src/index.ts";
import type { AtBlock, Built, CourseState, FoeHit, FoeRef, FoeSign, FoeState, FoesInWork, HitFlag, LaidCard, Tallied, WorkPort } from "../../types.ts";
import { COURSE } from "../../types.ts";
import { RISE } from "../../../content/statuses.ts";
import { comesForward, darkRise, drawnIn, workNoise, staysBehind, turnedTimes } from "../../noise/index.ts";
import { noiseTuning } from "../../noise/tuning.ts";
import { withBehind } from "../behind.ts";
import { caseData, courseOf, dataFn, inLamplight, workRules } from "../data.ts";
import { isDig } from "../ops/dig.ts";
import { rollHits, rollOf, rollOn } from "../ops/roll.ts";
import { atPoint } from "../keepsakes.ts";
import { takeLight } from "../ops/lights.ts";
import { falls } from "../ops/walls.ts";
import { cardName, coursePort, foeName, stateOf, rollsOff } from "../port.ts";
import { behindWalls } from "../ops/row.ts";
import { freeBlocks, lit } from "../work.ts";
import { courseTuning } from "../tuning.ts";
import { adder } from "./adder.ts";
import { badger } from "./badger.ts";
import { bear } from "./bear.ts";
import { bearer } from "./bearer.ts";
import { climber } from "./climber.ts";
import { coiled } from "./coiled.ts";
import { crawler } from "./crawler.ts";
import { dam } from "./dam.ts";
import { delver, kingsDelver } from "./delver.ts";
import { eel } from "./eel.ts";
import type { Foe, FoeCtx, Struck } from "./foe.ts";
import { struckInWork } from "./foe.ts";
import { filler } from "./filler.ts";
import { flood } from "./flood.ts";
import { foreman } from "./foreman.ts";
import { geode } from "./geode.ts";
import { gnawer } from "./gnawer.ts";
import { grazer } from "./grazer.ts";
import { hallminer } from "./hallminer.ts";
import { hod } from "./hod.ts";
import { hornblower } from "./hornblower.ts";
import { hound } from "./hound.ts";
import { household } from "./household.ts";
import { hungry } from "./hungry.ts";
import { kinghouse } from "./kinghouse.ts";
import { kinggold } from "./kinggold.ts";
import { maren } from "./maren.ts";
import { noonman } from "./noonman.ts";
import { pebble } from "./pebble.ts";
import { rider } from "./rider.ts";
import { ringstone } from "./ringstone.ts";
import { serpent } from "./serpent.ts";
import { shell } from "./shell.ts";
import { stone } from "./stone.ts";
import { bare } from "./stones.ts";
import { stowe } from "./stowe.ts";
import { elder, tender } from "./tender.ts";
import { thaw } from "./thaw.ts";
import { thief } from "./thief.ts";
import { toad } from "./toad.ts";
import { toll } from "./toll.ts";
import { veined } from "./veined.ts";
import { watch } from "./watch.ts";
import { signText } from "./words.ts";

/** Every foe with a question, by its key in the content (`delve_<key>`). */
export const FOES: { readonly [key: string]: Foe } = {
  adder,
  badger,
  bear,
  bearer,
  climber,
  crawler,
  dam,
  delver,
  eel,
  foreman,
  geode,
  gnawer,
  hallminer,
  hod,
  hornblower,
  hound,
  household,
  hungry,
  kinghouse,
  kinggold,
  maren,
  noonman,
  pebble,
  ringstone,
  serpent,
  shell,
  stone,
  stowe,
  tender,
  tender2: elder,
  delver2: kingsDelver,
  thaw,
  thief,
  toad,
  toll,
  watch,
  // What a kind asks in one fight in place of its own (types.ts `CourseCaseData.asks`).
  coiled,
  filler,
  flood,
  grazer,
  rider,
  veined,
};

/** The question a foe asks here. */
const foeOf = (me: FoeState | undefined): Foe | undefined => (me === undefined ? undefined : FOES[me.as ?? me.ask]);

const keyOf = (enemy: string): string => enemy.replace(/^delve_/, "");

/** Whose question a foe asks in this fight: its kind's, or the key of the one it has in its place. What reads a kind of foe below reads either. */
export const questionOf = (c: CourseState, e: Pick<EnemyState, "uid" | "enemy">): string => c.foes?.[e.uid]?.as ?? e.enemy;

/** A kind of foe's question in one sentence (foe.ts `says`), with the number it holds this turn (`n`) and the block it is at; null for one that asks none. */
export const saysOf = (enemy: string, hard: boolean, n?: number, at?: number): string | null => FOES[keyOf(enemy)]?.says(hard, n, at) ?? null;

/** Whether a kind of foe's snap goes past any wall (foe.ts `snapsPast`). */
export const snapsPast = (enemy: string): boolean => FOES[keyOf(enemy)]?.snapsPast === true;

/** The move a kind of foe's rule puts in the place of its order's, by name, and when (foe.ts `puts`); null for one that makes its order's alone. */
export const putsOf = (enemy: string): Foe["puts"] | null => FOES[keyOf(enemy)]?.puts ?? null;

/** What a foe has of hers now, or does while the dark has drawn in, in a line; null with nothing. */
export function hasOf(es: EncSim, c: CourseState, uid: FoeRef): string | null {
  const me = c.foes?.[uid];
  return me === undefined ? null : (foeOf(me)?.has?.(me, (card) => cardName(es, card), drawnIn(es)) ?? null);
}

/** Whether a kind of foe's move is read from her row (foe.ts `blow`, `shows`, `turns`), so what is over its head changes with every card laid. */
export function countsRow(enemy: string): boolean {
  const foe = FOES[keyOf(enemy)];
  return foe?.blow !== undefined || foe?.shows !== undefined || foe?.turns === true;
}

/** A kind of foe's whole rule, as its wiki page says it: its question at each difficulty where the number differs, then the rest. */
export function ruleOf(enemy: string): readonly string[] {
  const [regular, hard] = [saysOf(enemy, false), saysOf(enemy, true)];
  if (regular === null || hard === null) return [];
  return [...(regular === hard ? [regular] : [`On Regular: ${regular}`, `On Hard: ${hard}`]), ...(FOES[keyOf(enemy)]!.more ?? [])];
}

const patternOf = (es: EncSim, e: EnemyState) => enemyDef(es.game.content, e.enemy).pattern;

/** The name of the move a foe makes in the foes' turn to come; null when it makes none, as one that came in this turn. */
function moveOf(es: EncSim, e: EnemyState | null): string | null {
  if (e === null || e.justIn || e.intent === null || e.intent.hesitate || es.enc.outcome !== null) return null;
  return actionDef(patternOf(es, e), e.intent.action).name;
}

/** A kind of foe's move by its name, as the content writes it. */
export function moveIdOf(game: Game, enemy: EnemyId, name: string): ActionId {
  const move = enemyDef(game.content, enemy).pattern.actions.find((m) => m.name === name);
  if (move === undefined) throw new Error(`${enemy} has no move ${name}`);
  return move.id;
}

/** The move the pattern last chose (core intents.ts `nextAction`), which the shown one may stand in place of; a pattern that rolls has it as its last pick. */
function orderOf(es: EncSim, e: EnemyState): string {
  const { opener, then, actions } = patternOf(es, e);
  const at = Math.max(0, e.cursor.taken - 1);
  const id = opener[at] ?? (then.kind === "cycle" ? then.order[(at - opener.length) % then.order.length] : e.cursor.lastPick);
  return (actions.find((m) => m.id === id) ?? actions[0]).name;
}

/**
 * What each move of a foe's order does, as it would land if it were the foe's next as the game stands, in its pattern's
 * order (core `MovesView`): for the row of signs of its hover, whose next one is its intent's own.
 */
export function movesNow(es: EncSim, e: EnemyState): readonly (readonly PartView[])[] {
  const { opener, then } = patternOf(es, e);
  // Its own rule reads the move it shows (`FoeCtx.move`), so each is read as shown, on a copy of the state: each part after a
  // move's first is read from that (core walk.ts `walkMove`). Regression (2026-12-26): read off the fight alone, the King's Great
  // Blow stood in the row of his moves with no hit in it while he showed another.
  const at = encSim({ game: es.game, state: cloneState(es.state, es.game), log: createLog(false) }), me = enemyByUid(at, e.uid)!;
  return [...opener, ...(then.kind === "cycle" ? then.order : then.options.map((o) => o.action))].map((action) => {
    me.intent = { action, hesitate: false };
    const def = actionDef(patternOf(es, e), action, es.run.difficulty);
    return partsOf({ es: at, ctx: { source: { src: "enemy", enemy: e.uid }, target: null, subject: null, paired: false }, how: def.how ?? null, now: null }, def.effect);
  });
}

/** Whether a foe's move shows in the dark: what it does to Wren's own things is never hidden (rule light.hall). */
export function seenInDark(es: EncSim, c: CourseState, uid: FoeRef): boolean {
  // One she has thrown a bone (2026-12-24) hides nothing from her.
  if (turnedTimes(es, uid) > 0) return true;
  const e = enemyByUid(es, uid as EnemyUid);
  const me = c.foes?.[uid], foe = foeOf(me);
  if (e === null || me === undefined || foe === undefined || e.intent === null) return false;
  const { opener, then } = patternOf(es, e);
  const order = [...opener, ...(then.kind === "cycle" ? then.order : then.options.map((o) => o.action))];
  if (foe.seen === true || !order.includes(e.intent.action)) return true;
  return typeof foe.seen === "function" ? foe.seen(me) : foe.seen?.includes(actionDef(patternOf(es, e), e.intent.action).name) === true;
}

/** The blows at Wren that are said with what they land for. */
const AT_HER: ReadonlySet<FoeSign["kind"]> = new Set(["spear", "jumps", "bite", "pick", "rolls", "treads", "erupts", "stretch", "tunnels", "answers"]);

/**
 * Says what a foe does to something of Wren's: the one event of every sign. Regression (a player by hand, 2026-12-27): of a
 * Hound she had thrown a bone the block said "bites at block 2 for 17", as if at her, and it hit the front foe for 51.
 */
function say(es: EncSim, said: FoeSign): void {
  const times = said.n === undefined || !AT_HER.has(said.kind) ? 0 : turnedTimes(es, said.foe);
  const sign: FoeSign = times === 0 ? said : { ...said, n: said.n! * times, turned: true };
  const { on } = sign;
  const card = "card" in on ? on.card : "light" in on ? on.light : undefined;
  emitMech(es, COURSE, "sign", sign.n ?? 1, () => signText(sign, foeName(es, sign.foe), (uid) => cardName(es, uid), (uid) => foeName(es, uid)), {
    foe: sign.foe as EnemyUid,
    ...(card === undefined ? {} : { card: card as never }),
    ...("block" in on ? { block: on.block } : {}),
    own: sign as unknown as Json,
  });
}

/** Says a snap past any wall, on the card that drew it: what of it gets past her Guard. */
export function saysSnap(es: EncSim, foe: FoeRef, card: number, amount: number): void {
  const { block, statuses } = es.enc.player;
  const lands = computeHit(amount, null, statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
  say(es, { foe, kind: "snaps", on: { card }, n: Math.max(0, lands - block) });
}

/** Whether the fight's own list set a foe. Core's origins: `s` a slot of it, `w` one of a wave's. */
const fromList = (e: EnemyState): boolean => /^[sw]\d/.test(e.origin);

/** What a hit of hers of `n` comes to on a foe, as core deals it: her keepsakes, her Rise and its statuses in it, its Guard still to meet. */
export function meets(es: EncSim, c: CourseState | null, e: EnemyState, n: number): number {
  return computeHit(atPoint("hit", { es, c, n }), es.enc.player.statuses, e.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));
}

/** How much of `n` health that is no hit of hers a foe loses by its own rule (foe.ts `loses`): its Cracks, all at once, or one who falls on it. */
export function losesOf(es: EncSim, foe: FoeRef, n: number): number {
  const a = n <= 0 ? null : asked(es, courseOf(es), foe);
  return a?.foe.loses === undefined ? n : a.foe.loses(a.x, n);
}

/** Whether a foe is lit now (2.11): every foe is, while a light stands or the fight is lit; on the meadow (`fell`) whoever stands in the light of Wren's lamp is. */
export const foeLit = (es: EncSim, c: CourseState, foe: FoeRef): boolean => lit(c, dataFn(es.game)) || (c.place === "fell" && inLamplight(es, foe as EnemyUid));

/** A hit of a foe's of `n`, of its move or beside it, as her keepsakes leave it (keepsake point `foeSize`: Hard Hat, Leather Apron, Pocket Mirror), before its statuses. */
export const keptOff = (es: EncSim, c: CourseState, foe: FoeRef, n: number, flags: readonly string[]): number =>
  atPoint("foeSize", { es, c, n, unlit: !foeLit(es, c, foe), past: flags.includes("reach") && !behindWalls(c) });

/** The words of a blow a foe's rule sizes as it strikes it (`FoeCtx.strike`). */
const PAST_WALLS: readonly HitFlag[] = ["reach"];

/** What a hook is given; `was` is the foe as it stood, for one that has just fallen and is off the board. */
function ctxOf(es: EncSim, c: CourseState, foe: FoeRef, me: FoeState, was: EnemyState | null = null): FoeCtx {
  const line = es.enc.enemies;
  const e = enemyByUid(es, foe as EnemyUid) ?? was;
  const by: EffectCtx = { source: { src: "enemy", enemy: foe as EnemyUid }, target: null, subject: null, paired: false };
  const lands = (amount: number): number => (e === null ? 0 : computeHit(amount, was === null ? e.statuses : null, es.enc.player.statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game)));
  /** The attacks of the move it shows, or of another of its own, before its statuses; what a piece of the kit takes out of it is out. */
  const blows = (move?: ActionId): { readonly amount: number; readonly times: number }[] => {
    if (e === null || e.intent === null) return [];
    const { effect } = actionDef(patternOf(es, e), move ?? e.intent.action, es.run.difficulty);
    const made = (ops: Effect): Effect => ops.flatMap((op) => (op.op === "if" && op.cond.cond === "flag" ? made(es.run.flags.includes(op.cond.flag) === op.cond.set ? op.then : op.else) : [op]));
    return made(effect).flatMap((op) => {
      if (op.op !== "attack") return [];
      const now = attackNow(es, op, by);
      return [{ amount: evalAmount(es, now.amount, by), times: evalAmount(es, now.times, by) }];
    });
  };
  const asks = foeOf(me)?.beside, flags = asks?.flags ?? [];
  const beside = (): number => (asks === undefined ? 0 : keptOff(es, c, foe, asks.n[es.run.difficulty === "hard" ? 1 : 0], flags));
  /** One hit at Wren as a move's, of a foe that stands or has just fallen. */
  const hits = (amount: number, words: readonly string[], most?: number): void =>
    void dealHit(es, by.source, { unit: "enemy", uid: foe as EnemyUid }, { unit: "player" }, amount, true, words, most);
  const stands = (): boolean => was !== null || enemyByUid(es, foe as EnemyUid) !== null;
  const throws: FoeCtx["throwDown"] = (uid, as = "throws") => {
    const at = c.built.findIndex((b) => b.uid === uid);
    if (at < 0) return;
    const [thing] = c.built.splice(at, 1);
    sign(as, { card: uid });
    falls(c, dataFn(es.game), coursePort(es), thing!);
  };
  const sign: FoeCtx["sign"] = (kind, on, n, by, gold) => say(es, { foe, kind, on, ...(n === undefined ? {} : { n }), ...(by === undefined ? {} : { by }), ...gold });
  return {
    es,
    c,
    foe,
    me,
    hard: es.run.difficulty === "hard",
    move: moveOf(es, e),
    order: e === null ? "" : orderOf(es, e),
    written: e !== null && fromList(e),
    data: dataFn(es.game),
    open: () => freeBlocks(c, es.enc.turn, workRules(es.game, c.place)).flatMap((free, b) => (free && !c.built.some((t) => t.at <= b && b < t.at + t.width) ? [b] : [])),
    nth: line.slice(0, Math.max(0, line.findIndex((e) => e.uid === foe))).filter((e) => c.foes?.[e.uid]?.ask === me.ask).length,
    sign,
    steps: (who, block, by) => say(es, { foe: who, kind: "steps", on: { block }, ...(by === undefined ? {} : { by }) }),
    beside: () => lands(beside()),
    strike: (kind, on, amount) => {
      if ((asks === undefined && amount === undefined) || !stands()) return;
      const words = amount === undefined ? flags : PAST_WALLS, n = amount === undefined ? beside() : keptOff(es, c, foe, amount, words);
      sign(kind, on, lands(n));
      hits(n, was === null ? withBehind(es, words) : words);
    },
    strikeOver: (amount, most) => {
      if (amount <= 0 || !stands()) return;
      c.unmet = c.built.map((b) => b.uid);
      hits(amount, withBehind(es, []), most);
      delete c.unmet;
    },
    strikeUp: (amount, most) => {
      if (amount <= 0 || enemyByUid(es, foe as EnemyUid) === null) return;
      c.below = true;
      dealHit(es, by.source, { unit: "enemy", uid: foe as EnemyUid }, { unit: "player" }, amount, true, [], most);
      delete c.below;
    },
    first: () => blows()[0]?.amount ?? null,
    strikeWall: (uid, amount) => {
      const stands = () => c.built.find((b) => b.uid === uid && !b.flat && b.health > 0);
      for (const b of amount === undefined ? blows() : [{ amount, times: 1 }])
        for (let i = 0; i < b.times; i++) {
          const w = stands();
          if (w === undefined || enemyByUid(es, foe as EnemyUid) === null) return;
          // The hit is what the wall can take of it: the rest comes down on nobody.
          c.onto = uid;
          dealHit(es, by.source, { unit: "enemy", uid: foe as EnemyUid }, { unit: "player" }, b.amount, true, [], w.health);
          delete c.onto;
        }
    },
    throwDown: throws,
    pushes: (uid) => {
      const thing = c.built.find((b) => b.uid === uid);
      if (thing === undefined) return;
      const off = thing.at + thing.width >= c.len, roll = rollOf(dataFn(es.game)(thing.card));
      if (off && roll === undefined) return throws(uid);
      sign("pushes", { card: uid });
      if (roll === undefined) return void thing.at++;
      const from = thing.at;
      rollOn(c, thing, off ? null : from + 1);
      if (off) rollsOff(es, c, thing, from, rollHits(thing, roll, courseTuning(es.game)));
    },
    fall: () => {
      if (e === null || enemyByUid(es, e.uid) === null) return;
      // One more foe she has felled, as the Work counts them.
      c.fallen = (c.fallen ?? 0) + 1;
      loseHp(es, { unit: "enemy", uid: e.uid }, e.hp, by.source);
    },
    wounds: (n, card) => {
      if (n <= 0 || e === null || enemyByUid(es, e.uid) === null) return;
      loseHp(es, { unit: "enemy", uid: e.uid }, n, { src: "card", card: card as CardUid, attack: false });
      if (enemyByUid(es, e.uid) === null) c.fallen = (c.fallen ?? 0) + 1;
    },
    topple: (onto) => {
      if (e === null || enemyByUid(es, onto as EnemyUid) === null) return;
      sign("topples", { foe: onto }, e.maxHp);
      const n = losesOf(es, onto, e.maxHp);
      if (n > 0) dealHit(es, by.source, null, { unit: "enemy", uid: onto as EnemyUid }, n, false);
    },
    blast: (it, her, flags) => {
      if (e === null || enemyByUid(es, e.uid) === null) return;
      dealHit(es, by.source, null, { unit: "enemy", uid: e.uid }, it, false);
      if (enemyByUid(es, e.uid) !== null) dealHit(es, by.source, null, { unit: "player" }, her, false, flags);
      // One more foe she has felled, as the Work counts them.
      else if (es.enc.phase === "player") c.fallen = (c.fallen ?? 0) + 1;
    },
    lands: (amount) => (amount !== undefined ? lands(amount) : blows().reduce((sum, b) => sum + lands(b.amount) * b.times, 0)),
    wouldLand: (move, more) => (e === null ? 0 : blows(moveIdOf(es.game, e.enemy, move)).reduce((sum, b) => sum + lands(b.amount + more) * b.times, 0)),
    meets: (amount) => (e === null ? amount : meets(es, c, e, amount)),
    rise: e?.statuses[RISE] ?? 0,
    drawn: drawnIn(es),
    darkRise: darkRise(es),
    show: (name) => {
      if (e !== null) showMove(es, e.uid, moveIdOf(es.game, e.enemy, name));
    },
    make: (named, unmet) => {
      if (e === null || e.intent === null || enemyByUid(es, e.uid) === null) return;
      const move = named === undefined ? e.intent.action : moveIdOf(es.game, e.enemy, named);
      const { name, effect } = actionDef(patternOf(es, e), move, es.run.difficulty);
      const [blow = { amount: 0, times: 0 }] = blows(move);
      const inWork: Struck = { turn: es.enc.turn, move: name, amount: lands(blow.amount), times: blow.times };
      if (unmet !== undefined) c.unmet = unmet;
      runEffect(es, effect, by, null);
      delete c.unmet;
      me.own = { ...me.own, inWork };
    },
    stone: (block) => {
      if (!bare(c, block) || shutBlocks(c).has(block)) return false;
      (c.stones ??= {})[block] = foe;
      sign("stone", { block });
      return true;
    },
  };
}

type Asked = { readonly foe: Foe; readonly x: FoeCtx };

/** The foe's question with what its hooks are given; null for a foe that asks none. */
function asked(es: EncSim, c: CourseState, uid: FoeRef, was?: EnemyState): Asked | null {
  const me = c.foes?.[uid];
  const foe = foeOf(me);
  return me === undefined || foe === undefined ? null : { foe, x: ctxOf(es, c, uid, me, was) };
}

/** Every foe standing that asks a question and has the hook `k`, front to back, each read as its turn in the line comes. */
function each<K extends keyof Foe>(es: EncSim, c: CourseState, k: K, ask: (hook: NonNullable<Foe[K]>, x: FoeCtx) => void): void {
  if (c.foes === undefined) return;
  for (const uid of es.enc.enemies.map((e) => e.uid)) {
    if (es.enc.outcome !== null) return;
    if (enemyByUid(es, uid) === null) continue;
    const a = asked(es, c, uid);
    const hook = a?.foe[k];
    if (a !== null && hook !== undefined) ask(hook as NonNullable<Foe[K]>, a.x);
  }
}

/** Gives a foe its state as it comes in, if its kind asks a question and it has none. */
function enter(es: EncSim, c: CourseState, uid: FoeRef): void {
  const e = enemyByUid(es, uid as EnemyUid);
  const ask = e === null ? "" : keyOf(e.enemy);
  // The fight's own foes alone, but for a question that is the room's: one the noise brings asks what its kind asks.
  const here = caseData(es.game, es.enc.caseId)?.asks?.[ask];
  const as = e === null || here === undefined || !(fromList(e) || FOES[here]?.wholeKind === true) ? undefined : here;
  if (FOES[as ?? ask] === undefined || c.foes?.[uid] !== undefined) return;
  (c.foes ??= {})[uid] = { ask, ...(as === undefined ? {} : { as }) };
  const a = asked(es, c, uid)!;
  a.foe.enters?.(a.x);
  shade(c);
}

/** Every foe standing has its state: as the fight opens, and as Wren's turn starts, for a fight saved before its foe had one. */
export function foesEnter(es: EncSim, c: CourseState): void {
  for (const e of es.enc.enemies) enter(es, c, e.uid);
}

/** Wren's turn starts: every foe standing takes its place on the course as it now is. */
export function foesReady(es: EncSim, c: CourseState): void {
  each(es, c, "readies", (hook, x) => hook(x));
  shade(c);
}

/** The course as a foe's blow finds it: without the light it puts out first (foe.ts `snuffs`). */
export function asItStrikes(es: EncSim, c: CourseState, foe: FoeRef): CourseState {
  const a = asked(es, c, foe), light = a?.foe.snuffs?.(a.x);
  if (light === undefined) return c;
  const then = { ...c, built: c.built.map((b) => ({ ...b })) };
  takeLight(then, a!.x.data, then.built.find((b) => b.uid === light.uid)!);
  return then;
}

/** The walls of hers that do not meet a foe's blow now, by its own rule (foe.ts `unmet`). */
export const wallsUnmet = (es: EncSim, c: CourseState, foe: FoeRef): readonly number[] => {
  const a = asked(es, c, foe);
  return a?.foe.unmet?.(a.x) ?? [];
};

/** Whether any foe stops this hit, whichever foe it was for. */
const stopped = (es: EncSim, c: CourseState, hit: FoeHit): boolean =>
  c.foes !== undefined &&
  es.enc.enemies.some((e) => {
    const a = asked(es, c, e.uid);
    return a?.foe.stops?.(a.x, hit) === true;
  });

/** What the engine asks of a foe (core `FoeRules`), answered by the table. */
export const FOE_RULES: FoeRules = {
  came: (es, s, foe) => {
    enter(es, stateOf(s), foe);
    staysBehind(es);
  },
  gone: (es, s, foe, was) => {
    const c = stateOf(s);
    const a = asked(es, c, foe, was.was);
    if (a !== null) {
      a.foe.falls?.(a.x);
      delete c.foes![foe];
      shade(c);
    }
    each(es, c, "sees", (hook, x) => hook(x, was));
    shade(c);
  },
  move: (es, s, foe, picked) => {
    const a = asked(es, stateOf(s), foe);
    if (a?.foe.shows === undefined) return picked;
    const { enemy } = enemyByUid(es, foe)!;
    return moveIdOf(es.game, enemy, a.foe.shows(a.x, actionDef(enemyDef(es.game.content, enemy).pattern, picked).name));
  },
  attack: (es, s, foe, as) => {
    const a = asked(es, stateOf(s), foe);
    const struck = a === null ? undefined : struckInWork(a.x);
    const own: SizedAttack | null = struck !== undefined && struck.move === a?.x.move ? { amount: struck.amount, times: struck.times, landed: true } : (a?.foe.blow?.(a.x, as) ?? null);
    const words = a?.foe.over?.(a.x) === true && !as.flags.includes("reach") ? [...as.flags.filter((f) => f !== "batter"), "reach"] : as.flags;
    const flags = a?.foe.past?.(a.x) === true ? words : withBehind(es, words);
    return flags === as.flags ? own : { ...(own ?? { amount: as.amount, times: as.times }), flags };
  },
  bleeds: (es, _s, foe, n) => losesOf(es, foe, n),
  acts: (es, s, foe) => {
    const a = asked(es, stateOf(s), foe);
    return a !== null && a.x.move !== null && a.foe.acts?.(a.x) === true;
  },
  acted: (es, s, foe) => {
    const c = stateOf(s);
    const a = asked(es, c, foe);
    if (a === null || a.x.move === null) return;
    a.foe.after?.(a.x);
    shade(c);
  },
};

/** The foes' part of one Work, through its port; it keeps the Work's tally. */
export function foesInWork(es: EncSim, state: () => CourseState | null): FoesInWork {
  const tally: Tallied[] = [];
  const on = (foe: FoeRef): Asked | null => {
    const c = state();
    return c === null ? null : asked(es, c, foe);
  };
  const atBlock = (k: "before" | "fired", at: AtBlock): void => {
    const c = state();
    if (c !== null) each(es, c, k, (hook, x) => (x.move === null ? undefined : hook(x, at)));
  };
  return {
    tally,
    line: (who, from, to) => {
      const all = es.enc.enemies.map((e) => e.uid as FoeRef);
      const c = state();
      if (c === null || c.foes === undefined) return all;
      return all.reduce<readonly FoeRef[]>((line, uid) => {
        const a = asked(es, c, uid);
        return a?.foe.line === undefined ? line : a.foe.line(a.x, line, who, from, to);
      }, all);
    },
    starts: (laid) => {
      const c = state();
      if (c !== null) each(es, c, "starts", (hook, x) => (x.move === null ? undefined : hook(x, laid)));
    },
    before: (at) => atBlock("before", at),
    fired: (at) => atBlock("fired", at),
    passed: (block) => {
      const c = state();
      if (c !== null) each(es, c, "passed", (hook, x) => (x.move === null ? undefined : hook(x, block)));
    },
    swings: (at) => {
      const c = state();
      if (c !== null) each(es, c, "swings", (hook, x) => hook(x, at));
    },
    lights: (at) => {
      const c = state();
      if (c !== null) each(es, c, "lights", (hook, x) => hook(x, at));
    },
    dug: (at, n) => {
      const c = state();
      if (c !== null) each(es, c, "dug", (hook, x) => hook(x, at, n));
    },
    broke: (stones, card, spent) => {
      for (const s of stones) {
        const a = on(s.foe);
        const n = a === null || a.x.move === null ? undefined : a.foe.spares?.(a.x);
        say(es, { foe: s.foe, kind: "breaks", on: { block: s.block }, ...(n === undefined ? {} : { n }) });
      }
      if (spent) say(es, { foe: stones[0]!.foe, kind: "breaks", on: { card } });
    },
    stilled: (foe, card) => say(es, { foe, kind: "stops", on: { card }, n: 0 }),
    lets: (foe, hit: FoeHit) => {
      const c = state();
      if (c !== null && stopped(es, c, hit)) return 0;
      const a = on(foe);
      return a?.foe.lets === undefined ? hit.amount : a.foe.lets(a.x, hit);
    },
    most: (foe, hit) => {
      const a = on(foe);
      return a?.foe.most?.(a.x, hit) ?? Infinity;
    },
    pieces: (foe, from, to, every) => {
      const a = on(foe);
      return a?.foe.pieces?.(a.x, from, to, every) ?? null;
    },
    landed: (foe, hit, dealt) => {
      if (dealt.lost > 0 || (dealt.guard ?? 0) > 0) tally.push({ foe, card: hit.card, block: hit.block, width: hit.width, health: dealt.lost, guard: dealt.guard ?? 0 });
      const a = enemyByUid(es, foe as EnemyUid) === null ? null : on(foe);
      if (a?.foe.landed !== undefined) {
        a.foe.landed(a.x, hit, dealt, tally);
        shade(a.x.c);
      }
      // After whom the foe calls in himself, so he who waited stands in front of them all.
      comesForward(es);
    },
    snapsPast: (foe) => on(foe)?.foe.snapsPast === true,
    stripped: (foe, by, guard) => {
      if (guard > 0) tally.push({ foe, ...by, health: 0, guard });
    },
  };
}

/** What of a hit made outside the Work gets in on a foe, by the same hooks (a Bounce Back's hit back in the foes' turn, Get Behind the Wall's as Wren's turn starts): 0 where it does not find the foe from its block, or is stopped. */
export function getsIn(es: EncSim, c: CourseState, foe: FoeRef, hit: FoeHit): number {
  const ask = foesInWork(es, () => c);
  return ask.line("front", hit.block, hit.block + hit.width - 1).includes(foe) ? ask.lets(foe, hit) : 0;
}

/** The Cracks a card laid on a foe this Work, or the health it made them take at once (`now`: Split the Stone). */
type Cracked = { readonly foe: FoeRef; readonly card: number; readonly n: number; readonly now?: true };

/** The Work's port, listening for what each card does by Cracks: they are no hit, so the tally does not hear them (2026-12-22, the critic's ruling: a deck of Cracks is asked too). */
export function hearsCracks(es: EncSim, port: WorkPort): { readonly port: WorkPort; readonly cracked: readonly Cracked[] } {
  const cracked: Cracked[] = [];
  return {
    cracked,
    port: {
      ...port,
      status: (unit, status, n, card) => {
        port.status(unit, status, n, card);
        if (status === "cracks" && unit !== "wren") cracked.push({ foe: unit, card, n });
      },
      lose: (foe, n, card) => {
        const hp = (): number => enemyByUid(es, foe as EnemyUid)?.hp ?? 0, was = hp();
        port.lose(foe, n, card);
        cracked.push({ foe, card, n: was - hp(), now: true });
      },
    },
  };
}

/** The harm of Cracks for the tally, each from its card's own block: a point laid this Work takes 1 health as the foe's turn starts, and nothing past its last. */
function crackHarm(es: EncSim, c: CourseState, laid: readonly LaidCard[], cracked: readonly Cracked[]): Tallied[] {
  const left = new Map(es.enc.enemies.map((e) => [e.uid as number, e.hp]));
  return cracked.flatMap(({ foe, card, n, now }) => {
    const health = now === true ? n : Math.min(n, left.get(foe) ?? 0);
    if (now !== true) left.set(foe, (left.get(foe) ?? 0) - health);
    const at = laid.find((l) => l.uid === card) ?? c.built.find((b) => b.uid === card);
    return health <= 0 ? [] : [{ foe, card, block: at?.at ?? -1, width: Math.max(1, at?.width ?? 1), health, guard: 0 }];
  });
}

/** The Work has ended: every foe with a move to make reads the row, the noise and the tally, the harm of its Cracks in it. */
export function foesCount(es: EncSim, c: CourseState, laid: readonly LaidCard[], heard: readonly MechEvent[], hits: readonly Tallied[], cracked: readonly Cracked[]): void {
  const t = noiseTuning(es.game);
  const dug = new Set(heard.flatMap((ev) => (ev.by === COURSE && isDig(ev.ev) ? [ev.about?.card as number | undefined] : [])));
  const tally = [...hits, ...crackHarm(es, c, laid, cracked)];
  const loud = heard.flatMap((ev) => (ev.by === COURSE && ev.n > 0 && (ev.ev === "dug" || ev.ev === "rang") && ev.about?.card !== undefined ? [ev.about.card as number] : [])).at(-1);
  const at = loud === undefined ? undefined : (laid.find((l) => l.uid === loud) ?? c.built.find((b) => b.uid === loud))?.at;
  const done = { loud: loud === undefined ? undefined : { card: loud, block: at ?? -1 }, laid: laid.map((l) => ({ uid: l.uid, at: l.at, width: l.width, dug: dug.has(l.uid) })), noise: Math.max(0, workNoise(es, t, heard).units / t.unit), tally };
  each(es, c, "counted", (hook, x) => (x.move === null ? undefined : hook(x, done)));
  each(es, c, "ends", (hook, x) => hook(x, done));
}

/** What only the foes' own states know of the fight to come, for the player's leaf (value.ts `foesHold`): what they strike for a turn by what they hold, the health they have left that is as good as gone, and the health each can still get up. */
export function foesOwn(es: EncSim, c: CourseState): { readonly blows: number; readonly owes: number; readonly spent: number; readonly raises: readonly { readonly by: EnemyState; readonly health: number }[] } {
  let blows = 0;
  let owes = 0;
  let spent = 0;
  const raises: { by: EnemyState; health: number }[] = [];
  each(es, c, "blows", (hook, x) => void (blows += hook(x)));
  each(es, c, "owes", (hook, x) => void (owes += hook(x)));
  each(es, c, "spent", (hook, x) => void (spent += hook(x)));
  each(es, c, "raises", (hook, x) => void raises.push({ by: enemyByUid(es, x.foe as EnemyUid)!, health: hook(x) }));
  return { blows, owes, spent, raises };
}

/** The Works each thing on the course has before a foe that stands has it down (`Foe.works`); null where no foe does so. */
export function worksLeft(es: EncSim, c: CourseState): ((thing: Built) => number) | null {
  const by: ((thing: Built) => number)[] = [];
  each(es, c, "works", (hook, x) => void by.push((thing) => hook(x, thing)));
  return by.length === 0 ? null : (thing) => Math.min(...by.map((f) => f(thing)));
}

/** The blocks a foe holds shut now: no card may be laid there. */
export function shutBlocks(c: CourseState): ReadonlySet<number> {
  return new Set(Object.values(c.foes ?? {}).flatMap((me) => foeOf(me)?.shuts?.(me, c.len) ?? []));
}

/** The foe whose shield is over any of `width` blocks from `at` (foe.ts `covers`); null for none, and for what is beside the course or in the hand. */
export function shieldOver(c: CourseState, at: number, width: number): FoeRef | null {
  if (at < 0) return null;
  for (const uid in c.foes) {
    const me = c.foes[uid]!;
    const span = foeOf(me)?.covers?.(me) ?? null;
    if (span !== null && at <= span[1] && span[0] < at + width) return Number(uid);
  }
  return null;
}

/** Whether a foe covers any block now. */
export const covered = (c: CourseState): boolean => Object.values(c.foes ?? {}).some((me) => (FOES[me.ask]?.covers?.(me) ?? null) !== null);

/** Marks what stands under a shield now, and unmarks the rest (types.ts `Built.under`): whenever a shield comes, turns or goes, and as a Work starts. */
export function shade(c: CourseState): void {
  for (const b of c.built) {
    if (shieldOver(c, b.at, b.width) !== null) b.under = true;
    else delete b.under;
  }
}

/** Who holds a block shut, for the words of a refused row; null where no foe does. */
export function shutBy(c: CourseState, block: number): FoeRef | null {
  const by = Object.entries(c.foes ?? {}).find(([, me]) => foeOf(me)?.shuts?.(me, c.len).includes(block));
  return by === undefined ? null : Number(by[0]);
}

/** A number of a foe's own, as its question and the page have it: as it lands on Wren where it is what a hit of its move strikes for (foe.ts `strikesFor`). */
const numberNow = (es: EncSim, c: CourseState, uid: FoeRef, me: FoeState, n: number | undefined): number | undefined =>
  n === undefined || foeOf(me)?.strikesFor !== true ? n : ctxOf(es, c, uid, me).lands(keptOff(es, c, uid, n, []));
/** What its blow beside its move lands for now (foe.ts `beside`); undefined for a foe with none. */
const besideNow = (es: EncSim, c: CourseState, uid: FoeRef, me: FoeState): number | undefined => (foeOf(me)?.beside === undefined ? undefined : ctxOf(es, c, uid, me).beside());

/** The question a foe of the fight asks, whole and in one sentence for its hover, with the numbers it has now (foe.ts `says`, `brief`, `beside`, `strikesFor`); nothing for a foe that asks none. */
export function saysNow(es: EncSim, c: CourseState, e: Pick<EnemyState, "uid" | "enemy">): { readonly says?: string; readonly brief?: string } {
  const me = c.foes?.[e.uid], foe = FOES[keyOf(questionOf(c, e))], hard = es.run.difficulty === "hard";
  if (foe === undefined) return {};
  const uid = e.uid as unknown as FoeRef, n = me === undefined ? undefined : (besideNow(es, c, uid, me) ?? numberNow(es, c, uid, me, me.n));
  return { says: foe.says(hard, n, me?.at, me), ...(foe.brief === undefined ? {} : { brief: foe.brief(hard, n, me?.at, me) }) };
}

/** What the page sees of a foe's question (types.ts `FoeAsk`); nothing for a foe that asks none. */
export function askOf(es: EncSim, c: CourseState, uid: FoeRef): (Omit<FoeState, "own"> & { readonly beside?: number }) | Record<string, never> {
  const me = c.foes?.[uid];
  if (me === undefined) return {};
  const { own: _own, ...seen } = me, n = numberNow(es, c, uid, me, me.n), feetFor = numberNow(es, c, uid, me, me.feetFor), beside = besideNow(es, c, uid, me);
  return { ...seen, ...(n === undefined ? {} : { n }), ...(feetFor === undefined ? {} : { feetFor }), ...(beside === undefined ? {} : { beside }) };
}
