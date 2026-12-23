// Plays real Act 1 cases from many seeds and records, for every enemy, the
// intents it showed, what each executed action did, and what the screen said
// it would do. Independent of the wiki's own simulator (wiki/src/simulate.ts):
// it reads only `step`'s events and the observation.

import type { Action, CaseId, EnemyUid, EventBlock, Game, GameEvent, GameState } from "@yard/core";
import { createLog, enemyDef, initialRun, legalActions, observe, seed, spendAction, startEncounter, step } from "@yard/core";
import { noir } from "../verify/helpers.ts";

export type Executed = {
  readonly turn: number;
  readonly uid: number;
  readonly enemy: string;
  readonly action: string; // action name
  /** Player statuses and the actor's statuses just before its intent ran (after Block removal and Bleeding). */
  readonly before: { playerExposed: number; grit: number; shaken: number; debtors: number; enemyCounts: Record<string, number> };
  readonly hits: { amount: number; absorbed: number }[];
  readonly playerStatus: Record<string, number>; // stacks added to the player
  readonly selfBlock: number; // Block gained
  readonly selfGrit: number; // Grit gained by the actor
  readonly allGrit: number; // enemies other than the actor that gained Grit
  readonly arrived: string[];
  readonly fled: boolean;
  readonly cardsGained: string[];
  readonly meter: number;
  /** The intent the screen showed for this enemy just before the turn ended: perHit and hits. */
  readonly shown: { perHit: number; hits: number } | null;
  /** The encounter ended during this action (you reached 0 HP, or victory). */
  readonly ended: boolean;
};

export type Fight = {
  readonly caseId: string;
  readonly difficulty: "regular" | "hard";
  readonly flags: readonly string[];
  /** Per enemy uid, the intent shown at the start of each of its turns (action names, "Hesitate" for hesitate). */
  readonly shownSeq: Map<number, { enemy: string; seq: string[]; arrivedTurn: number; maxHp: number }>;
  readonly executed: Executed[];
  /** Turn at which each step filled (by step name). */
  readonly filled: Map<string, number>;
  readonly result: string;
};

function rng(seedN: number): () => number {
  let a = seedN >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Node = GameEvent | EventBlock;
const isBlock = (n: Node): n is EventBlock => (n as EventBlock).block !== undefined;

export function playFight(game: Game, caseId: string, n: number, opts: { difficulty: "regular" | "hard"; policy: "passive" | "random" | "duck"; flags?: string[] }): Fight {
  const run = initialRun(game, { seed: seed(n), difficulty: opts.difficulty, forced: {}, flags: (opts.flags ?? []) as never });
  let state: GameState = { schema: 13, contentHash: "", run, screen: { screen: "board" } } as GameState;
  const log = createLog(true);
  startEncounter({ game, state, log }, { caseId: caseId as CaseId, soured: false, street: null });
  // contentHash: copy from a fresh newRun-like state so step accepts it.
  state = { ...state, contentHash: (observeHash(game)) };
  const r = rng(n * 7919 + 13);
  const shownSeq: Fight["shownSeq"] = new Map();
  const executed: Executed[] = [];
  const filled = new Map<string, number>();
  const enc = () => (state.screen.screen === "encounter" ? state.screen.enc : null);

  // `onlyNew`: an enemy that came in during your turn (a wave the room's clearing brought, rule 180) shows its first intent at once (rule 54).
  // It is just in, so that intent is its move in the enemy turn after the next, and rule 53 keeps it: the intents shown
  // after that enemy turn hold it again, not a new one (`heldOver`, 2026-12-06, BRIEF 5.8).
  const heldOver = new Set<number>();
  const recordShown = (onlyNew = false) => {
    const e = enc();
    if (e === null) return;
    for (const x of e.enemies) {
      if (onlyNew && shownSeq.has(x.uid)) continue;
      if (!onlyNew && heldOver.delete(x.uid)) continue;
      if (onlyNew && x.justIn) heldOver.add(x.uid);
      const def = enemyDef(game.content, x.enemy);
      const name = x.intent === null ? "(none)" : x.intent.hesitate ? "Hesitate" : def.pattern.actions.find((a) => a.id === x.intent!.action)?.name ?? "?";
      const rec = shownSeq.get(x.uid) ?? { enemy: x.enemy as string, seq: [], arrivedTurn: e.turn, maxHp: x.maxHp };
      rec.seq.push(name);
      shownSeq.set(x.uid, rec);
    }
  };
  recordShown();
  let turns = 0;
  while (enc() !== null && enc()!.outcome === null && turns < 30) {
    const e = enc()!;
    const legal = legalActions(game, state);
    if (legal.length === 0) break;
    let action: Action;
    if (e.pending !== null) action = legal[Math.floor(r() * legal.length)]!.action;
    else if (opts.policy === "random") action = legal[Math.floor(r() * legal.length)]!.action;
    else {
      // passive: end the turn spending nothing; "duck": also play Ducks first.
      const duck = opts.policy === "duck" ? legal.find((l) => l.action.t === "play" && (e.piles.hand.find((h) => h.uid === (l.action as { card: number }).card) !== undefined) && game.content.cards[state.run.deck[(l.action as { card: number }).card as never]!.card]!.id === "duck") : undefined;
      action = duck?.action ?? spendAction([]);
    }
    if (action.t === "endTurn") {
      turns++;
      const shown = new Map<number, { perHit: number; hits: number } | null>();
      const v = observe(game, state).screen as unknown as { enemies: { uid: number; intent: { attack: { perHit: number; hits: number } | null } | null }[] };
      for (const ev of v.enemies) shown.set(ev.uid, ev.intent?.attack ?? null);
      const before = JSON.parse(JSON.stringify(e)) as typeof e;
      const res = step(game, state, action);
      if (!res.ok) throw new Error(`rejected ${JSON.stringify(action)}`);
      // An enemy that came in during the end of your turn (a wave a step's on-fill effect brought, rules 138, 180) showed its first intent then,
      // the move it makes in the enemy turn after this one (rule 54: it is just in), which rule 53 keeps.
      for (const b of res.events.filter((x) => x.block === "endTurn")) {
        for (const ev of flat([b])) {
          if (ev.e !== "intent" || ev.actor === null || shownSeq.has(ev.actor) || before.enemies.some((x) => x.uid === ev.actor)) continue;
          const arrived = flat([b]).find((x) => x.e === "arrived" && x.enemy === ev.actor);
          if (arrived === undefined || arrived.e !== "arrived") continue;
          const def = enemyDef(game.content, arrived.def);
          shownSeq.set(ev.actor, { enemy: arrived.def as string, seq: [ev.hesitate ? "Hesitate" : (def.pattern.actions.find((a) => a.id === ev.action)?.name ?? "?")], arrivedTurn: before.turn, maxHp: arrived.hp });
          heldOver.add(ev.actor);
        }
      }
      parseEnemyTurn(game, before, res.events, executed, shown);
      for (const ev of flat(res.events)) if (ev.e === "stepFilled") filled.set(stepName(before, ev.step as string), before.turn);
      state = res.state;
      recordShown();
    } else {
      const res = step(game, state, action);
      if (!res.ok) throw new Error(`rejected ${JSON.stringify(action)}`);
      for (const ev of flat(res.events)) if (ev.e === "stepFilled") filled.set(stepName(e, ev.step as string), e.turn);
      state = res.state;
      recordShown(true);
    }
  }
  const result = state.screen.screen === "encounter" ? (state.screen.enc.outcome ?? "cap") : state.screen.screen;
  return { caseId, difficulty: opts.difficulty, flags: opts.flags ?? [], shownSeq, executed, filled, result };
}

function stepName(e: { progress: { beats: { steps: { key: string; def: { name: string } }[] }[] } }, key: string): string {
  return e.progress.beats.flatMap((b) => b.steps).find((s) => s.key === key)?.def.name ?? key;
}

let hashCache: string | null = null;
function observeHash(game: Game): string {
  if (hashCache !== null) return hashCache;
  const s = initialRun(game, { seed: seed(0), difficulty: "regular", forced: {} });
  void s;
  // newRun stamps the content hash; borrow it.
  hashCache = (newRunHash(game));
  return hashCache;
}
import { newRun } from "@yard/core";
function newRunHash(game: Game): string {
  return newRun(game, { seed: seed(0), difficulty: "regular", forced: {} }).contentHash;
}

export function flat(blocks: readonly Node[]): (GameEvent & Record<string, unknown>)[] {
  const out: (GameEvent & Record<string, unknown>)[] = [];
  const walk = (n: Node) => {
    if (isBlock(n)) n.children.forEach(walk);
    else out.push(n as GameEvent & Record<string, unknown>);
  };
  blocks.forEach(walk);
  return out;
}

type EncSnap = Extract<GameState["screen"], { screen: "encounter" }>["enc"];

function parseEnemyTurn(game: Game, before: EncSnap, blocks: readonly Node[], out: Executed[], shown: Map<number, { perHit: number; hits: number } | null>): void {
  // Running statuses for the player and each enemy, seeded from the state before endTurn.
  const pl: Record<string, number> = { ...(before.player.statuses as Record<string, number>) };
  const en = new Map<number, { enemy: string; st: Record<string, number> }>();
  for (const e of before.enemies) en.set(e.uid, { enemy: e.enemy, st: { ...(e.statuses as Record<string, number>) } });
  const intents = new Map<number, string>();
  for (const e of before.enemies) {
    const def = enemyDef(game.content, e.enemy);
    intents.set(e.uid, e.intent === null ? "(none)" : e.intent.hesitate ? "Hesitate" : def.pattern.actions.find((a) => a.id === e.intent!.action)?.name ?? "?");
  }
  let order: number[] | null = null;
  let actIdx = 0;
  // Rule 54: an enemy just in, on the board before the turn ended or brought in as it ended, sits the enemy turn out.
  const justIn = new Set<number>(before.enemies.filter((e) => e.justIn).map((e) => e.uid));
  let enemyTurn = false;
  const apply = (ev: GameEvent & Record<string, unknown>) => {
    if (ev.e === "status") {
      const u = ev["unit"] as { unit: string; uid?: number };
      if (u.unit === "player") pl[ev["status"] as string] = ev["after"] as number;
      else { const x = en.get(u.uid!); if (x) x.st[ev["status"] as string] = ev["after"] as number; }
    } else if (ev.e === "arrived") {
      en.set(ev["enemy"] as number, { enemy: ev["def"] as string, st: {} });
      if (!enemyTurn) justIn.add(ev["enemy"] as number);
    } else if (ev.e === "defeated") {
      en.delete(ev["enemy"] as number);
    } else if (ev.e === "intent" && ev["actor"] !== null && (!enemyTurn || !intents.has(ev["actor"] as number))) {
      // An enemy that came in at the end of your turn (a wave, rules 138, 180) shows its intent then, for the turn after
      // (rule 54); one whose act your spend changed or stopped shows the new one.
      const who = en.get(ev["actor"] as number);
      if (who !== undefined) intents.set(ev["actor"] as number, ev["hesitate"] === true ? "Hesitate" : (enemyDef(game.content, who.enemy as never).pattern.actions.find((a) => a.id === ev["action"])?.name ?? "?"));
    }
  };
  const walk = (n: Node) => {
    if (!isBlock(n)) { apply(n as GameEvent & Record<string, unknown>); return; }
    if (n.block === "enemyTurn") {
      enemyTurn = true;
      order = [...en.keys()].filter((uid) => !justIn.has(uid));
    }
    if (n.block !== "enemyAct") { n.children.forEach(walk); return; }
    const uid = order![actIdx++]!;
    const me = en.get(uid);
    const name = intents.get(uid)!;
    const rec = {
      turn: before.turn, uid, enemy: me?.enemy ?? "?", action: name,
      before: { playerExposed: 0, grit: 0, shaken: 0, debtors: 0, enemyCounts: {} as Record<string, number> },
      hits: [] as { amount: number; absorbed: number }[], playerStatus: {} as Record<string, number>, selfBlock: 0, selfGrit: 0, allGrit: 0,
      arrived: [] as string[], fled: false, cardsGained: [] as string[], meter: 0, shown: shown.get(uid) ?? null, ended: false,
    };
    let intentStarted = false;
    const startIntent = () => {
      intentStarted = true;
      rec.before.playerExposed = pl["exposed"] ?? 0;
      rec.before.grit = en.get(uid)?.st["grit"] ?? 0;
      rec.before.shaken = en.get(uid)?.st["shaken"] ?? 0;
      for (const x of en.values()) rec.before.enemyCounts[x.enemy] = (rec.before.enemyCounts[x.enemy] ?? 0) + 1;
      rec.before.debtors = rec.before.enemyCounts["debtor"] ?? 0;
    };
    const inner = (m: Node) => {
      if (isBlock(m)) { m.children.forEach(inner); return; }
      const ev = m as GameEvent & Record<string, unknown>;
      const u = ev["unit"] as { unit: string; uid?: number } | undefined;
      const preIntent = !intentStarted && ((ev.e === "block" && (ev["delta"] as number) < 0 && u?.uid === uid) || (ev.e === "hp" && ev["cause"] === "bleeding") || (ev.e === "status" && ev["status"] === "bleeding" && u?.uid === uid && (ev["delta"] as number) < 0));
      if (!preIntent && !intentStarted) startIntent();
      if (intentStarted) {
        if (ev.e === "hit" && (ev["target"] as { unit: string }).unit === "player") rec.hits.push({ amount: ev["amount"] as number, absorbed: ev["absorbed"] as number });
        if (ev.e === "status" && u?.unit === "player" && (ev["delta"] as number) > 0) rec.playerStatus[ev["status"] as string] = (rec.playerStatus[ev["status"] as string] ?? 0) + (ev["delta"] as number);
        if (ev.e === "block" && u?.uid === uid && (ev["delta"] as number) > 0) rec.selfBlock += ev["delta"] as number;
        if (ev.e === "status" && ev["status"] === "grit" && u?.unit === "enemy" && (ev["delta"] as number) > 0) { if (u.uid === uid) rec.selfGrit += ev["delta"] as number; else rec.allGrit += ev["delta"] as number; }
        if (ev.e === "arrived") rec.arrived.push(ev["def"] as string);
        if (ev.e === "defeated" && ev["enemy"] === uid && ev["how"] === "fled") rec.fled = true;
        if (ev.e === "cardGained") rec.cardsGained.push(ev["def"] as string);
        if (ev.e === "meter") rec.meter += ev["delta"] as number;
        if (ev.e === "encounterEnded" || (ev.e === "hp" && u?.unit === "player" && (ev["after"] as number) <= 0)) rec.ended = true;
      }
      apply(ev);
    };
    n.children.forEach(inner);
    if (!intentStarted) startIntent();
    out.push(rec);
  };
  blocks.forEach(walk);
}

export const game = noir;
