// TRIAL (think:hers, 24 Dec 2026), never to land: rules for the runs somebody else tells, and for symbols past the last step. Off unless HERS names them: "heard:3:2,keep".
import type { CardSymbol, CardUid, EncSim, StepKey, StepState } from "@yard/core";
import { dealHit, dealRule, defOf, goesFirst, runEnemyTurn, spendLimit } from "@yard/core";

const env: string = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env["HERS"] ?? "";
const rules = new Map(env.split(",").filter(Boolean).map((r) => { const [k, ...v] = r.split(":"); return [k!, v.map(Number)] as const; }));
export const hers = (k: string): readonly number[] | undefined => rules.get(k);
const dots = (es: EncSim): boolean => dealRule(es.game, "everybodyGetsUp") !== undefined;

/** heard:FREE:HIT, Dot's run: past the FREE-th card laid in a turn, each has everybody on his feet hit you for HIT, one blow each, before the symbols go anywhere. */
export function heard(es: EncSim, cards: readonly CardUid[]): void {
  const r = hers("heard");
  if (r === undefined || !dots(es)) return;
  const act = es.run.act;
  const [free, hit] = [r[0] ?? 3, (r[1] ?? 2) + (r[2] ?? 0) * (act - 1)];
  const over = cards.length - free;
  if (over <= 0) return;
  for (const e of [...es.enc.enemies]) {
    if (es.enc.outcome !== null) return;
    if (e.hp <= 0) continue;
    dealHit(es, { src: "enemy", enemy: e.uid } as never, { unit: "enemy", uid: e.uid }, { unit: "player" }, hit * over, true);
  }
}

/** keep, Dot's run: what you don't lay stays in your hand. */
export const keeps = (es: EncSim): readonly CardUid[] =>
  hers("keep") === undefined || !dots(es) ? [] : es.enc.piles.hand.map((h) => h.uid).filter((uid) => defOf(es.game, es.run, uid).type !== "junk");

/** pay:FREE, Dot's run: each card laid past the FREE-th costs an energy. */
export function payLimit(es: EncSim, n: number): number {
  if (hers("over") !== undefined && dots(es)) return 10;
  const r = hers("pay");
  return r === undefined || !dots(es) ? n : Math.min(n, (r[0] ?? 3) + es.enc.player.energy);
}

/** once: a card played with Both more than once in a turn shows its symbols once. */
export function shownOnce(both: readonly CardUid[], i: number, xs: readonly CardSymbol[]): readonly CardSymbol[] {
  return hers("once") !== undefined && both.indexOf(both[i]!) < i ? [] : xs;
}

// stay:TIMES:AUTO, any case but a boss': as the last step fills you may stay. The last step opens again and asks TIMES as
// many, any symbols, what is over goes straight on it, and each time it is full the case pays once more. `close` ends it.
// AUTO (for the quick player): stay by itself while your health is at least AUTO % of the most, and close under it.
type Stay = { readonly on: boolean; readonly times: number; readonly ask: number };
type WithStay = { stay?: Stay };
const stayOf = (es: EncSim): Stay => (es.enc.progress as WithStay).stay ?? { on: false, times: 0, ask: 0 };
const put = (es: EncSim, s: Stay): void => { (es.enc.progress as WithStay).stay = s; };
const well = (es: EncSim, auto: number): boolean => es.run.hp * 100 >= auto * es.run.maxHp;
const canStay = (es: EncSim): boolean => hers("stay") !== undefined && es.game.content.cases[es.enc.caseId]!.tier !== "boss" && es.enc.enemies.length > 0;

export function staysOn(es: EncSim): boolean {
  if (!canStay(es)) return false;
  const [times = 2, auto = 0] = hers("stay")!;
  const was = stayOf(es);
  if (!was.on && !(auto > 0 && well(es, auto))) return false;
  // The case once more: as many as all its steps asked.
  const first = was.times === 0 ? Math.max(6, es.enc.progress.beats.flatMap((b) => b.steps).flatMap((s) => s.def.goals.flatMap((g) => (g.goal === "symbols" ? [g.count] : []))).reduce((a, b) => a + b, 0)) : was.ask;
  const ask = was.times === 0 ? first * 1 : first * times;
  put(es, { ...was, times: was.times + 1, ask });
  const step: StepState = { key: `again${was.times + 1}` as StepKey, def: { name: `Stay ${was.times + 1}: the case pays once more`, goals: [{ goal: "symbols", accepts: ["boot", "lens", "lips", "key", "book"], count: ask }] as never, onFill: [], startProgress: [] as never }, placed: 0, filled: false };
  es.enc.progress.beats.push({ steps: [step] } as never);
  return true;
}
export const stayMenu = (es: EncSim): string[] => (!canStay(es) ? [] : [...(stayOf(es).on ? [] : ["stay"]), ...(stayOf(es).times > 0 ? ["close"] : [])]);
export const stayAct = (es: EncSim, payload: string): boolean => {
  if (payload !== "stay") return false;
  put(es, { ...stayOf(es), on: true });
  return true;
};
/** For the quick player: under AUTO % he takes what he has and goes. */
export const goesNow = (es: EncSim): boolean => { const auto = hers("stay")?.[1] ?? 0; return auto > 0 && stayOf(es).times > 0 && !well(es, auto); };
export const stayedTimes = (es: EncSim): number => Math.max(0, stayOf(es).times - 1);

/**
 * first:FREE:EACH, Dot's run: past the FREE-th card laid, everybody on his feet makes his move before a symbol lands (on
 * turn 1 the one he shows for the next), and once more for every EACH cards more. They make no other this turn.
 */
export function theyGoFirst(es: EncSim, cards: readonly CardUid[], own: number): void {
  const r = hers("first"), every = hers("every")?.[0], over = hers("over");
  if ((r === undefined && every === undefined && over === undefined) || !dots(es)) return;
  const [free = 3, each = 0] = r ?? [];
  // every:N, one move of theirs for every N-th card laid, before the cards land.
  // over:LIMIT:EACH, past her spend limit (cards played with Both are no spends) once, and again for each EACH more.
  const past = own - spendLimit(es);
  // byone (with over): past her limit ONE of them goes first for each card, the first in the row, then the next.
  if (over !== undefined && hers("byone") !== undefined) {
    for (let i = 0; i < past && es.enc.outcome === null; i++) { const next = firstUp(es); if (next === undefined) return; goesFirst(es, next.uid); }
    return;
  }
  const times = over !== undefined ? (past <= 0 ? 0 : over[1] === undefined ? 1 : Math.ceil(past / over[1])) : every !== undefined ? Math.floor(cards.length / every) : cards.length <= free ? 0 : each > 0 ? 1 + Math.floor((cards.length - free - 1) / each) : 1;
  if (times === 0) return;
  const { enc } = es;
  if (enc.turn === 1) for (const e of enc.enemies) if (/^(s\d+|joined|sent)$/.test(e.origin)) e.justIn = false; // whoever comes in later never acts as he comes
  for (let i = 0; i < times && enc.outcome === null; i++) runEnemyTurn(es);
  if (enc.outcome !== null) return;
  enc.phase = "player";
  (enc.turnState as { wentFirst?: true }).wentFirst = true;
}

/**
 * burstall:FREE:ACT:MOST, every run from Act ACT on: past the FREE-th step filled in one turn, everybody on his feet makes his move
 * first (on turn 1 the one he shows for the next), MOST times a turn (1); they make no other as this turn ends. Whether the
 * step may still fill: a move may have taken symbols off it, or made it longer.
 */
export const wentFor = (es: EncSim): number => (es.enc.turnState as { wentFor?: readonly string[] }).wentFor?.length ?? 0;
export function roomFirst(es: EncSim, key: string, still: () => boolean): boolean {
  const pr = es.enc.progress as { brought?: number };
  if ((es.enc.turnState as { brought?: true }).brought === true) { pr.brought = (pr.brought ?? 0) + 1; return true; }
  if (hers("burst") !== undefined || hers("go") !== undefined) return nearFirst(es, key, still);
  const r = hers("burstall");
  if (r === undefined || es.run.act < (r[1] ?? 1) || es.enc.phase !== "player") return true;
  const t = es.enc.turnState as { fills?: number; wentFirst?: true; wentFor?: readonly string[] };
  const fills = t.fills ?? 0, was = t.wentFor ?? [];
  // Once a step: one they went first for, and held open, fills as it is full after all.
  if (fills < (r[0] ?? 1) || was.includes(key) || was.length >= (r[2] ?? 1)) { t.fills = fills + 1; return true; }
  const { enc } = es;
  if (enc.turn === 1 && t.wentFirst === undefined) for (const e of enc.enemies) if (/^(s\d+|joined|sent)$/.test(e.origin)) e.justIn = false; // whoever comes in later never acts as he comes
  delete t.wentFirst;
  const stack = es.stack.splice(0, es.stack.length);
  runEnemyTurn(es);
  es.stack.length = 0; es.stack.push(...stack);
  if (enc.outcome !== null) return false;
  enc.phase = "player";
  const now = enc.turnState as { fills?: number; wentFirst?: true; wentFor?: readonly string[] };
  now.wentFirst = true; now.wentFor = [...was, key];
  if (!still()) return false;
  now.fills = fills + 1;
  return true;
}

/** The first in the row who still has a move this turn (on turn 1: whoever the room began with). */
const firstUp = (es: EncSim) => es.enc.enemies.find((e) => e.hp > 0 && e.intent !== null && (!e.justIn || (es.enc.turn === 1 && /^(s\d+|joined|sent)$/.test(e.origin))));

/** burst:FREE:ACT, every run: for each step past the FREE-th filled in one turn ONE of them makes his move first, the nearest who has not, on turn 1 the one he shows for the next; he has no other that turn. */
function nearFirst(es: EncSim, key: string, still: () => boolean): boolean {
  // go:FREE:ACT, the same, but the free ones are counted over the whole case and not in the turn: from its second step on, the nearest goes first as a step fills.
  const go = hers("go"), r = go ?? hers("burst")!, { enc } = es;
  if (es.run.act < (r[1] ?? 1) || enc.phase !== "player") return true;
  if (go !== undefined && es.game.content.cases[enc.caseId]!.tier === "boss") return true; // a boss moves every turn as it is
  type T = { fills?: number; wentFor?: readonly string[] };
  const t = enc.turnState as T, was = t.wentFor ?? [];
  const steps = enc.progress.beats.flatMap((b) => b.steps).filter((s) => s.def.goals.some((g) => g.goal === "symbols"));
  if (!steps.some((s) => s.key === key)) return true; // a man down is no step of this kind
  const fills = go === undefined ? (t.fills ?? 0) : steps.filter((s) => s.filled).length - ((enc.progress as { brought?: number }).brought ?? 0);
  const next = firstUp(es);
  if (fills < (r[0] ?? 1) || was.includes(key) || next === undefined) { t.fills = fills + 1; return true; }
  const stack = es.stack.splice(0, es.stack.length);
  goesFirst(es, next.uid);
  es.stack.length = 0; es.stack.push(...stack);
  if (enc.outcome !== null) return false;
  const now = enc.turnState as T;
  now.wentFor = [...was, key];
  if (!still()) return false;
  now.fills = fills + 1;
  return true;
}
