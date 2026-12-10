// The dark, measured (notes/delve-balance/hidden.md): what a player can read of the foes at the moment he commits a
// row, and what each foe then does. Shared by hidden-owner.ts (the owner's recorded runs) and hidden.ts (the
// reference player with and without the hidden intents shown). Reads the game; changes no game file.
//
// A "foe turn" is one foe acting in the foes' turn that follows a Work. It is "hidden" when the chassis hides its intent
// (core `intentHidden`, the course's rule) on the true state as the row is committed, before the Work. Its health cost
// is what Wren loses while it acts (a dry run of the Work and the foes' turn on a copy of the true state: the engine is
// deterministic, so it is the step's own). Health lost to snaps during the Work is counted apart.

import type { ActionId, EncSim, EnemyId, EnemyUid, Game, GameState } from "../../packages/core/src/index.ts";
import { cardUid, cloneState, createLog, encSim, endTurnThroughEnemyTurn, enemyDef, intentHidden } from "../../packages/core/src/index.ts";
import type { CourseCardData, CourseState, Place } from "../../games/delve/mechanics/types.ts";
import { COURSE } from "../../games/delve/mechanics/types.ts";
import { rowOf } from "../../games/delve/mechanics/course/row.ts";

const quiet = createLog(false);

export const courseData = (game: Game, card: string): CourseCardData | undefined => {
  const def = game.content.cards[card as never] as { type?: string; mech?: Record<string, unknown> } | undefined;
  return def?.type === "junk" ? undefined : (def?.mech?.["course"] as CourseCardData | undefined);
};
export const holdsLight = (d: CourseCardData | undefined): boolean => d?.ops.some((o) => o.op === "light") === true;
export const courseOf = (es: EncSim): CourseState => es.enc.mech?.[COURSE] as unknown as CourseState;

/** One foe acting after a commit. */
export type FoeTurn = {
  readonly uid: number;
  /** The foe's id without the pack's prefix (wolf, stone, ...). */
  readonly foe: string;
  readonly hidden: boolean;
  /** Its pattern after any opener: a cycle (its next move follows from the moves it made) or a weighted pick. */
  readonly kind: "cycle" | "pick";
  /** Its intent as committed against (the true one), and whether it is a lost move (Hesitate). */
  readonly action: string;
  readonly hesitate: boolean;
  /** The move's hits as written (amount x times, before Rise): what the intent would have shown. */
  readonly nominal: number;
  /** Health Wren lost while it acted. */
  readonly lost: number;
  /** Its intent was still hidden as it acted (on the Fell: its hits passed Guard). */
  readonly darkAtAct: boolean;
};

export type Commit = {
  readonly place: Place;
  readonly caseId: string;
  readonly turn: number;
  readonly hp: number;
  /** A light stands (or the fight is lit) as the row is committed. */
  readonly litAtCommit: boolean;
  /** Lights (cards whose ops hold `light`) in the deck, in hand, and laid in this row. */
  readonly lightsInDeck: number;
  readonly lightsInHand: number;
  readonly lightLaid: boolean;
  /** Foes on the board at commit, and how many of their intents are hidden (whether or not they act). */
  readonly foesOnBoard: number;
  readonly hiddenOnBoard: number;
  readonly foes: readonly FoeTurn[];
  /** Health lost in the whole turn (Work and foes' turn), and of it while no foe acted (snaps in the Work). */
  readonly lostTurn: number;
  readonly lostOutsideFoeTurns: number;
  readonly won: boolean;
};

const shortId = (id: string): string => id.replace(/^delve_/, "");

/** The hits a move writes: each attack's amount times its hits (Rise and Guard not counted). */
export function nominalHits(game: Game, enemy: EnemyId, action: ActionId): number {
  const def = enemyDef(game.content, enemy);
  const a = def.pattern.actions.find((x) => x.id === action);
  if (a === undefined) return 0;
  let n = 0;
  const walk = (ops: readonly unknown[]): void => {
    for (const op of ops as { op: string; amount?: unknown; times?: unknown; then?: unknown[]; else?: unknown[] }[]) {
      if (op.op === "attack" && typeof op.amount === "number") n += op.amount * (typeof op.times === "number" ? op.times : 1);
      if (op.op === "if") {
        walk(op.then ?? []);
        walk(op.else ?? []);
      }
    }
  };
  walk(a.effect);
  return n;
}

/** The commit's record: the true state as the row is committed and a dry run of the Work and the foes' turn. */
export function commitRecord(game: Game, state: GameState, payload: string): Commit {
  const es = encSim({ game, state, log: quiet });
  const c = courseOf(es);
  const lightOf = (uid: number): boolean => holdsLight(courseData(game, es.run.deck[cardUid(uid)]?.card ?? ""));
  const lit = c.litAlways || c.built.some((b) => holdsLight(courseData(game, b.card)));
  const hidden = new Map<number, boolean>();
  const meta = new Map<number, { foe: string; kind: "cycle" | "pick"; action: string; hesitate: boolean; nominal: number; enemy: EnemyId }>();
  for (const e of es.enc.enemies) {
    hidden.set(e.uid, intentHidden(es, e.uid));
    const def = enemyDef(game.content, e.enemy);
    const action = e.intent?.action ?? ("" as ActionId);
    meta.set(e.uid, { foe: shortId(e.enemy), kind: def.pattern.then.kind === "cycle" ? "cycle" : "pick", action: shortId(action), hesitate: e.intent?.hesitate === true, nominal: e.intent === null ? 0 : nominalHits(game, e.enemy, action), enemy: e.enemy });
  }
  const row = rowOf(payload) ?? [];
  const dry = encSim({ game, state: cloneState(state), log: quiet });
  const hp0 = dry.run.hp;
  let before = 0;
  const lost = new Map<number, number>();
  const dark = new Map<number, boolean>();
  const order: number[] = [];
  endTurnThroughEnemyTurn(dry, payload, (x, actor, at) => {
    if (actor.actor !== "enemy") return;
    if (at === "runs") {
      before = x.run.hp;
      if (!order.includes(actor.uid)) order.push(actor.uid);
      dark.set(actor.uid, intentHidden(x, actor.uid as EnemyUid));
    }
    if (at === "ran") lost.set(actor.uid, (lost.get(actor.uid) ?? 0) + Math.max(0, before - x.run.hp));
  });
  const foes: FoeTurn[] = order.map((uid) => {
    const m = meta.get(uid);
    // A foe that acts but was not on the board at commit came in during the Work (a wave): its intent was not on the screen.
    if (m === undefined) {
      const e = dry.enc.enemies.find((x) => x.uid === uid);
      return { uid, foe: e === undefined ? "?" : shortId(e.enemy), hidden: true, kind: "pick", action: "?", hesitate: false, nominal: 0, lost: lost.get(uid) ?? 0, darkAtAct: dark.get(uid) ?? false };
    }
    return { uid, foe: m.foe, hidden: hidden.get(uid) ?? false, kind: m.kind, action: m.action, hesitate: m.hesitate, nominal: m.nominal, lost: lost.get(uid) ?? 0, darkAtAct: dark.get(uid) ?? false };
  });
  const lostTurn = Math.max(0, hp0 - dry.run.hp);
  const inFoes = foes.reduce((a, f) => a + f.lost, 0);
  return {
    place: c.place,
    caseId: es.enc.caseId,
    turn: es.enc.turn,
    hp: es.run.hp,
    litAtCommit: lit,
    lightsInDeck: Object.values(es.run.deck).filter((d) => d.lifetime === "run" && holdsLight(courseData(game, d.card))).length,
    lightsInHand: es.enc.piles.hand.filter((h) => lightOf(h.uid)).length,
    lightLaid: row.some((l) => lightOf(l.uid)),
    foesOnBoard: es.enc.enemies.length,
    hiddenOnBoard: [...hidden.values()].filter(Boolean).length,
    foes,
    lostTurn,
    lostOutsideFoeTurns: Math.max(0, lostTurn - inFoes),
    won: dry.enc.outcome === "victory",
  };
}
