// Five at Table (fights.md 69): five round a table, and three of them are dead. The dead do the same thing every turn; the
// living repeat themselves once at most. A card spent on somebody says he is dead: right, and he is gone; wrong, and he
// walks out with some of your money.

import type { ActionId, EncSim, EnemyUid } from "@yard/core";
import { defeatEnemy, inPurse, rngKeys, showEnemyIntent, shuffled } from "@yard/core";
import { didDeed } from "../../deeds.ts";
import { keep, roomOf, ruledFoes } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: how many are dead, what all of them but one do every turn, everything anybody does, and what one of the living takes with him. */
type Numbers = { readonly dead: number; readonly loud: ActionId; readonly acts: readonly ActionId[]; readonly insult: number };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** What the table has shown: who sat down, what each did last, and who has done two things, so is alive. */
type Seen = { readonly five: readonly EnemyUid[]; readonly was: { readonly [uid: string]: ActionId }; readonly living: readonly EnemyUid[] };
const seen = (es: EncSim, s: unknown): Seen => (s as Seen | null) ?? { five: ruledFoes(es).map((e) => e.uid), was: {}, living: [] };

/**
 * The five in the order they were dealt, the dead first. It is worked out when it is asked for and kept nowhere, so a test
 * player's guess at the seed is a guess at the dead; whoever has shown that he is alive is no part of the guess.
 */
function dealt(es: EncSim, s: Seen): readonly EnemyUid[] {
  const order = shuffled(es.run.seed, rngKeys.calls(es.enc.key, 0), s.five);
  return [...order.filter((u) => !s.living.includes(u)), ...order.filter((u) => s.living.includes(u))];
}

/** What he does on turn `turn`. The first of them is seen on turn 2, and by turn 4 each of the living has done two things. */
function act(es: EncSim, s: Seen, foe: EnemyUid, turn: number): ActionId {
  const { dead, loud, acts } = numbers(es);
  const at = dealt(es, s).indexOf(foe);
  if (at < dead) return s.was[foe] ?? (at > 0 ? loud : shuffled(es.run.seed, rngKeys.calls(es.enc.key, 1), acts.filter((a) => a !== loud))[0]!);
  const order = shuffled(es.run.seed, rngKeys.calls(es.enc.key, 2 + at), acts);
  const twice = shuffled(es.run.seed, rngKeys.calls(es.enc.key, 11 + at), [0, 1])[0]!;
  const k = Math.max(0, turn - 2);
  return order[(k <= twice ? k : k - 1) % order.length]!;
}

export const seanceRule: RoomRule = {
  id: "seance",
  hooks: {
    turnStart: (es, was) => {
      const s = seen(es, was);
      if (es.enc.turn < 2) {
        keep(es, s);
        // They sat down before the rule was here to ask: what each does first is shown now.
        for (const uid of s.five) showEnemyIntent(es, uid, 2);
        return;
      }
      const now = es.enc.enemies.filter((e) => s.five.includes(e.uid)).flatMap((e) => (e.intent === null ? [] : [[e.uid, e.intent.action] as const]));
      const living = now.filter(([uid, a]) => s.was[uid] !== undefined && s.was[uid] !== a && !s.living.includes(uid)).map(([uid]) => uid);
      keep(es, { five: s.five, was: { ...s.was, ...Object.fromEntries(now) }, living: [...s.living, ...living] });
    },
  },
  foes: {
    // Asked as a turn ends, for the turn to come.
    move: (es, s, foe, picked) => (seen(es, s).five.includes(foe) ? act(es, seen(es, s), foe, es.enc.turn + 1) : picked),
    answered: (es, was, foe) => {
      const s = seen(es, was);
      const dead = dealt(es, s).indexOf(foe) < numbers(es).dead;
      defeatEnemy(es, foe, "fled");
      if (dead) return didDeed(es, 1);
      const takes = Math.min(es.run.gold, numbers(es).insult);
      if (takes === 0) return;
      es.run.gold -= takes;
      es.log.emit({ e: "gold", delta: -takes, after: es.run.gold });
      inPurse(es);
    },
    traits: (es, s, foe) => (seen(es, s).living.includes(foe) ? [{ id: "alive", name: "Alive", says: "This one did something else last turn. The dead never do." }] : []),
  },
};
