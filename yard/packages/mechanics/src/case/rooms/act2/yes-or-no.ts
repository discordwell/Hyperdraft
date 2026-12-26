// Yes or No, Mr. Sloane (fights.md 33): in the witness box a card that shows one symbol counts twice, and counsel swings
// for every different symbol you pitched and for nothing else. Once he has asked, on turn 1, saying nothing is an answer too.

import type { EncSim, EnemyId } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who asks the questions, and what he hits for, for each different symbol. */
type Data = { readonly enemy: EnemyId; readonly each: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How many different symbols the turn's cards were pitched for. */
type Said = { readonly kinds: number };

export const yesOrNoRule: RoomRule<Said | null> = {
  id: "yes_or_no",
  hooks: { turnStart: (es) => keep(es, null) },
  pitched: (es, _s, symbols) => keep(es, { kinds: new Set(symbols.filter((x) => x !== "wild")).size }),
  symbolsOf: (_es, _s, _card, shows) => (shows.length === 1 ? [shows[0]!, shows[0]!] : shows),
  foes: {
    // In place of the number that is printed on his move.
    attack: (es, s, foe, as) => {
      const { enemy, each } = dataOf(es);
      const he = es.enc.enemies.some((e) => e.uid === foe && e.enemy === enemy);
      // Silence is the least he asks for, or the first symbol: whatever you say past it adds to it.
      return he ? { amount: each * Math.max(s?.kinds ?? 0, es.enc.turn > 1 ? 1 : 0), times: as.times, more: `${each} for each different symbol after the first you spend` } : null;
    },
    traits: (es, _s, foe) => {
      const { enemy, each } = dataOf(es);
      return es.enc.enemies.some((e) => e.uid === foe && e.enemy === enemy) ? [{ id: "hates_long_answers", name: "Hates a long answer", says: `His swing is ${each} for each different symbol you spend.` }] : [];
    },
  },
};
