// WHAT ONE RUN'S PAGES HAVE SHOWN (docs/yard/players/SEARCH.md 5, `knows: page`; 2026-12-25), for the two tools of somebody who never
// saw this game. `look` and `weigh` else go by all that the wiki tells: every foe's order from its first turn, and the real fights
// that can still come. That is right for a player who knows the game and too much for one who does not.
//
//   a look      a foe's marks, switches and reactions as this run has found them out (first-meeting.ts). Its later moves: in their
//               order where the page itself tells it; else what this run has seen it do at that point of its round, and any of
//               those it has shown where the run has not seen that yet
//   a weighing  the fights this run has met, as they were, and made bigger for what has not come yet
//
// It is made from a run's screens, every one that was decided on, in order. One thing it cannot leave out: somebody who comes in later in
// a fight and whom this run has never met does what it does, for nothing that was shown could stand in its place.

import type { Amount, CaseId, Effect, EnemyDef, Game, GameState, Op, PatternDef } from "@yard/core";
import { caseDef, observe } from "@yard/core";
import { Meetings } from "./first-meeting.ts";
import { mix, mixString } from "./model.ts";
import type { Bigger, Trial } from "./trials.ts";

/** The games whose page tells a foe's moves in their order. In the others only the wiki does. */
const ORDER_TOLD: ReadonlySet<string> = new Set(["last-train", "delve", "beast"]);

/** How much bigger a fight is that nobody has met yet, from a plain one of its act; the starting numbers of BALANCE.md. */
const HARD: Bigger = { health: 1.3, blows: 1.2 }, BOSS: Bigger = { health: 3, blows: 1.2 }, NEXT_ACT: Bigger = { health: 2.2, blows: 1.5 };
const times = (a: Bigger, b: Bigger): Bigger => ({ health: a.health * b.health, blows: a.blows * b.blows });
/** Fights of a rank that a weighing goes by, the last met. */
const LAST = 3;

type Move = PatternDef["actions"][number]["id"];
type Met = { readonly caseId: CaseId; readonly act: number; readonly tier: "normal" | "elite" | "boss" };

/** Guesses at what the run has not seen, one for a deal: a line is then played against all of them. */
const GUESSES = 8;

export class Shown {
  private readonly game: Game;
  private readonly ordered: boolean;
  private readonly meetings: Meetings;
  /** What each foe did, by its place in its round. */
  private readonly did = new Map<string, Map<number, Move>>();
  private readonly met: Met[] = [];

  constructor(game: Game, id: string) {
    this.game = game;
    this.ordered = ORDER_TOLD.has(id);
    this.meetings = new Meetings(game);
  }

  /** Takes in one screen of the run. */
  see(state: GameState): void {
    const obs = observe(this.game, state), { screen } = obs;
    this.meetings.see(obs);
    if (screen.view !== "encounter" || state.screen.screen !== "encounter") return;
    const { caseId, enemies } = state.screen.enc, { act, tier } = caseDef(this.game.content, caseId);
    if (!this.met.some((m) => m.caseId === caseId)) this.met.push({ caseId, act, tier });
    for (const e of screen.enemies) {
      const { cursor, intent } = enemies.find((x) => x.uid === e.uid)!, { pattern } = this.game.content.enemies[e.enemy]!;
      if (intent === null || e.intent === null || e.intentHidden === true || cursor.first !== undefined || cursor.taken < 1) continue;
      let its = this.did.get(e.enemy);
      if (its === undefined) this.did.set(e.enemy, (its = new Map()));
      its.set(placeOf(pattern, cursor.taken - 1), moveAt(pattern, cursor.taken - 1) ?? intent.action);
    }
  }

  /** A foe as somebody expects it who has seen so much of it. `n`: which guess. */
  private asSeen(def: EnemyDef, n: number): EnemyDef {
    const { pattern } = def, its = this.did.get(def.id);
    if (its === undefined || pattern.ruled === true) return def;
    const shown = [...new Set(its.values())];
    if (pattern.then.kind === "pick") {
      const [first, ...rest] = pattern.then.options.filter((o) => shown.includes(o.action)).map((o) => (shown.length === 1 ? { ...o, notTwice: false } : o));
      return first === undefined ? def : { ...def, pattern: { ...pattern, then: { kind: "pick", options: [first, ...rest] } } };
    }
    const at = (_: Move, i: number): Move => its.get(i) ?? shown[mix(0x5417, n, mixString(def.id), i) % shown.length]!;
    const [first, ...rest] = pattern.then.order.map((move, i) => at(move, pattern.opener.length + i));
    return { ...def, pattern: { ...pattern, opener: pattern.opener.map(at), then: { kind: "cycle", order: [first!, ...rest] } } };
  }

  /** The game as this run knows it, for a look ahead: one, or several that differ in what it can only guess. */
  known(): readonly Game[] {
    const known = this.meetings.known();
    if (this.ordered) return [known];
    return Array.from({ length: GUESSES }, (_, n) => ({ ...known, content: { ...known.content, enemies: Object.fromEntries(Object.entries(known.content.enemies).map(([id, def]) => [id, this.asSeen(def, n)])) } }));
  }

  /** The fights to weigh by in this act, the bosses it has met left out: none before the first fight. */
  fights(act: number): Trial[] {
    const of = (tier: Met["tier"], at: number): Met[] => this.met.filter((m) => m.tier === tier && m.act === at).slice(-LAST);
    const here = of("normal", act), before = here.length > 0 ? [] : this.met.filter((m) => m.tier === "normal").slice(-LAST);
    // At the beginning of an act its fights are those of the act before, as much bigger as the next act's are.
    const plain = here.length > 0 ? here.map((m) => ({ ...m, by: { health: 1, blows: 1 } })) : before.map((m) => ({ ...m, by: NEXT_ACT }));
    if (plain.length === 0) return [];
    const hard = of("elite", act), last = plain[plain.length - 1]!, later = act < this.game.content.acts[this.game.content.acts.length - 1]!.act;
    return [
      ...plain.map(({ caseId, by }) => ({ role: "plain" as const, caseId, bigger: by })),
      ...(hard.length > 0 ? hard.map(({ caseId }) => ({ role: "hard" as const, caseId })) : [{ role: "hard" as const, caseId: last.caseId, bigger: times(last.by, HARD) }]),
      { role: "boss", caseId: last.caseId, bigger: times(last.by, BOSS) },
      ...(later ? [{ role: "ready" as const, caseId: last.caseId, bigger: times(last.by, NEXT_ACT) }] : []),
    ];
  }
}

/** Where in its round a foe stands that has made `i` moves: its opening, then its order over and over. */
const placeOf = ({ opener, then }: PatternDef, i: number): number => (i < opener.length || then.kind === "pick" ? i : opener.length + ((i - opener.length) % then.order.length));
/** The move its order has there, before any rule of its own changes it; none where it picks. */
const moveAt = (p: PatternDef, i: number): Move | undefined => p.opener[i] ?? (p.then.kind === "cycle" ? p.then.order[placeOf(p, i) - p.opener.length] : undefined);

const sized = (n: Amount, by: number): Amount => (typeof n === "number" ? Math.round(n * by) : { ...n, base: Math.round(n.base * by), per: n.per * by });
const harder = (effect: Effect, by: number): Effect => effect.map((op): Op => (op.op === "if" ? { ...op, then: harder(op.then, by), else: harder(op.else, by) } : op.op === "attack" ? { ...op, amount: sized(op.amount, by) } : op));

/** The game with everybody's health and blows so much bigger. */
export function madeBigger(game: Game, { health, blows }: Bigger): Game {
  if (health === 1 && blows === 1) return game;
  const hp = (n: number): number => Math.round(n * health);
  const enemies = Object.fromEntries(Object.values(game.content.enemies).map((def): [string, EnemyDef] => {
    const [first, ...rest] = def.pattern.actions.map((a) => ({ ...a, effect: harder(a.effect, blows), ...(a.hardEffect === undefined ? {} : { hardEffect: harder(a.hardEffect, blows) }) }));
    return [def.id, { ...def, hp: hp(def.hp), ...(def.hardBaseHp === undefined ? {} : { hardBaseHp: hp(def.hardBaseHp) }), pattern: { ...def.pattern, actions: [first!, ...rest] } }];
  }));
  return { ...game, content: { ...game.content, enemies } };
}
