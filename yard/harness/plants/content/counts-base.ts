// The fixture the checks of counts are planted on (rows LN172, LN174, LN177; harness unit HV-b): the scaffold's pack with
// a risk module, the watch, that keeps one count, heat. Six cards raise it (Stoke, of six kinds, each a card of its own
// with the watch's word `heat`), and as each turn starts every foe loses as much health as there is heat: a count a card
// makes and a turn shows. Its sentence says so, and play shows it, so the checks of counts pass it; each plant adds the
// defect it is about.

import type { ActionCardDef, CardFace, CountDef, EncSim, Game, Json, Mechanic, Op } from "../../../packages/core/src/index.ts";
import { cardId, loseHp } from "../../../packages/core/src/index.ts";

/** The watch's state in a fight: its counts by name. */
type Watch = Record<string, number>;
const watchOf = (s: Json): Watch => s as unknown as Watch;

/** A count of the watch: read and set on its state, with its sentence and claims. */
export function watchCount(id: string, says: string, claims: CountDef["claims"], mechanic?: string): CountDef {
  return {
    id,
    name: id,
    on: "fight",
    read: (_es, s) => watchOf(s)[id] ?? 0,
    set: (_es, s, n) => void (watchOf(s)[id] = n),
    says,
    claims,
    ...(mechanic === undefined ? {} : { mechanic }),
  };
}

/** Heat, as the fixture states it: cards raise it, and each turn's start takes as much from every foe. */
export const HEAT = watchCount("heat", "As each turn starts, every foe loses as much health as there is heat.", { raisedBy: ["card"], loweredBy: [], does: [{ move: "hurts", when: "turn-start" }] }, "heat");

/** What the watch does as a turn starts, for each count named: every foe loses that much health. */
export type Burn = readonly string[];

/** The watch: its counts, and the counts whose value every foe loses as each turn starts; `tick` counts rise by 1 each turn. */
export function watchModule(counts: readonly CountDef[], burn: Burn, tick: readonly string[] = []): Mechanic {
  return {
    id: "watch",
    role: "risk",
    secondWay: false,
    writes: ["watch"],
    tuning: {},
    rules: [{ id: "watch.burn", text: "As each turn starts, every foe loses as much health as there is heat." }],
    check: () => [],
    init: () => Object.fromEntries(counts.map((c) => [c.id, 0])) as unknown as Json,
    hooks: {
      turnStart: (es: EncSim, s: Json) => {
        const w = watchOf(s);
        for (const k of tick) w[k] = (w[k] ?? 0) + 1;
        for (const k of burn) {
          const n = w[k] ?? 0;
          if (n > 0) for (const e of [...es.enc.enemies]) loseHp(es, { unit: "enemy", uid: e.uid }, n);
        }
      },
    },
    // What its counts are worth at a search's leaf: each foe loses the burning counts' health at every turn's start, so a
    // point of them is worth a point of health on each foe standing (the players play the stokers for it).
    value: (es: EncSim, s: Json) => burn.reduce((n, k) => n + (watchOf(s)[k] ?? 0), 0) * es.enc.enemies.length,
    cardOp: { apply: (_es, s, ev, n) => void (watchOf(s)[ev] = (watchOf(s)[ev] ?? 0) + n), text: (ev, _n, said) => `add ${said((k) => `${k} ${ev}`)}` },
    counts,
  };
}

const face = (effect: Op[]): CardFace => ({ cost: 1, keywords: [], effect });

/** Six kinds of card that raise a count of the watch by 2 (3 upgraded). */
export function stokers(count: string, n = 6): ActionCardDef[] {
  return Array.from({ length: n }, (_, i) => ({
    id: cardId(`scaffold_stoke_${count}_${i}`),
    name: `Stoke ${count} ${i + 1}`,
    rarity: "common" as const,
    archetype: "neutral" as const,
    type: "skill" as const,
    symbols: [],
    base: face([{ op: "mech", id: "watch", ev: count, n: 2 } as unknown as Op]),
    upgraded: face([{ op: "mech", id: "watch", ev: count, n: 3 } as unknown as Op]),
  }));
}

/** `game` with the watch as its risk module and the stokers in its pool and starting deck (one of each). */
export function withWatch(game: Game, counts: readonly CountDef[], burn: Burn, cards: readonly ActionCardDef[], tick: readonly string[] = []): Game {
  const pool = Object.fromEntries(cards.map((c) => [c.id, c]));
  const content = { ...game.content, cards: { ...game.content.cards, ...pool }, starterDeck: [...game.content.starterDeck, ...cards.map((c) => c.id)] };
  return { ...game, content, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: watchModule(counts, burn, tick) } } } as Game;
}

/** The fixture: heat, raised by six stokers and taken from every foe as each turn starts. */
export const heatGame = (game: Game): Game => withWatch(game, [HEAT], ["heat"], stokers("heat"));
