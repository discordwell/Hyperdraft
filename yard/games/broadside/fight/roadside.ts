// The verbs of what the roadside hands over: souvenirs that act in a fight in a way no other thing does.

import type { AtFight } from "./verbs.ts";
import type { Verb } from "../../../packages/run/src/verbs.ts";
import type { CardInDeck, Rules } from "../../../packages/run/src/types.ts";
import { r3, RAD } from "./geo.ts";
import type { Fight } from "./state.ts";

export type RoadsideWords = {
  coneEach(hit: number): string;
  strange(): string;
  quiet(): string;
  bull(times: number): string;
  cups(n: number): string;
};

const verb = <P extends object>(v: Verb<P, AtFight>): Verb<P, AtFight> => v;
/** How far before a driver its cone stands. */
const AHEAD = 2;
const cards = (s: Fight): Record<string, CardInDeck> => s.cards as Record<string, CardInDeck>;

export const roadsideVerbs = (say: RoadsideWords) => ({
  coneEach: verb<{ readonly hit: number }>({
    run(c, p) {
      for (const f of c.s.foes) c.s.mines.push({ x: r3(f.x + Math.cos(f.h * RAD) * AHEAD), y: r3(f.y + Math.sin(f.h * RAD) * AHEAD), hit: p.hit, mine: 1 });
    },
    words: (p) => say.coneEach(p.hit),
    worth: (p) => p.hit * 0.8,
  }),
  /** One of these that the deck does not have is in your hand, tuned up, for this fight. */
  strange: verb<{ readonly of: readonly string[] }>({
    run(c, p) {
      const { s } = c;
      const owned = new Set(Object.values(s.cards).map((x) => x.id));
      const pool = p.of.filter((id) => !owned.has(id));
      const from = pool.length > 0 ? pool : p.of;
      const id = from[(s.rng >>> 0) % from.length] as string;
      const uid = `guest${s.n++}`;
      cards(s)[uid] = { uid, id, level: 1 };
      s.hand.push(uid);
    },
    words: () => say.strange(),
    worth: () => 7,
  }),
  quiet: verb<Record<never, never>>({ rule: (r: Rules) => void (r["quiet"] = 1), words: () => say.quiet(), worth: () => 60 }),
  bull: verb<{ readonly times: number }>({ rule: (r: Rules, p) => void (r["bull"] = Math.max(r["bull"] ?? 0, p.times)), words: (p) => say.bull(p.times), worth: (p) => p.times * 20, reads: ["speed"] }),
  /** `id`: the souvenir that keeps the count of it. */
  cups: verb<{ readonly n: number; readonly id: string }>({
    run(c, p) {
      const { s } = c;
      const held = s.artifacts.find((h) => h.id === p.id);
      if (!held) return;
      const { counts } = held;
      if (s.turn === 1) counts["louder"] = 0;
      else if (s.hp < (counts["hull"] ?? 0)) {
        s.drill -= counts["louder"] ?? 0;
        counts["louder"] = 0;
      } else {
        s.drill += p.n;
        counts["louder"] = (counts["louder"] ?? 0) + p.n;
      }
      counts["hull"] = s.hp;
    },
    words: (p) => say.cups(p.n),
    worth: (p) => p.n * 4,
    makes: ["loud"],
  }),
});
