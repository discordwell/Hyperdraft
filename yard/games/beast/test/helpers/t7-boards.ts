// The pack's fights as the T7 probes build them (probes-t7.test.ts, fight-ends.soak.test.ts): a fight by its case's key
// and card ids, and the board of T5 r4's S21, built from its numbers.

import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cardId, enemyDef, relicId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { thingId, trophyId } from "../../content/keys.ts";
import { kindId } from "../../mechanics/pen/cards.ts";
import type { KindKey } from "../../mechanics/pen/cards.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import { edit } from "./pen-fixture.ts";

/** A fight of the real pack: the case by its key, the deck by card id, the run's trophies, on a seed. */
export function packFight(key: string, deck: readonly string[], opts: { readonly trophies?: readonly TrophyKey[]; readonly seed?: number; readonly hp?: number; readonly difficulty?: "regular" | "hard" } = {}): GameState {
  return encounterState(
    pack,
    {
      caseId: caseId(`beast_${key}`), difficulty: opts.difficulty ?? "regular", soured: false,
      deck: deck.map((c) => ({ card: cardId(c), upgraded: false, tier: 0 })),
      relics: (opts.trophies ?? []).map((k) => relicId(trophyId(k))), flags: [], hp: opts.hp ?? 70,
    },
    opts.seed ?? 1,
  );
}

const kinds = (ks: readonly KindKey[]): string[] => ks.map((k) => kindId(k));

/** The run's deck at Cell Nine on Hard seed 1001515, in its uid order, Dead Air (Hard's junk) among them. */
const S21_DECK: readonly string[] = [
  ...kinds(["surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "lean", "lean", "duck", "hello"]),
  "beast_dead_air",
  ...kinds(["week", "week", "read_rules", "take_cover", "wait_for_it", "read_rules", "read_rules", "read_rules"]),
];

/**
 * The board after step [123] of the reference player's run on Hard seed 1001515 (T5 r4, looker-screen S21; scratch
 * board of this unit, read at the lane's base): Cell Nine's second turn, the Hall Moth caged at the first press, the Rat
 * Swarm at Fright 20 of 19 and the Drain Hands at 10 of 10, 18 bars up against a push of 19, seven cards played, the
 * hand Surprise!, Read Me the Rules and two more Surprise!, Block 26, health 60 of 70, the Stunt Mat.
 */
export function s21Board(): GameState {
  const s0 = packFight("cell_nine", S21_DECK, { trophies: ["stunt_mat"], seed: 1001515, hp: 60, difficulty: "hard" });
  return edit(s0, (es, p) => {
    const uids = Object.keys(es.run.deck).map(Number).sort((a, b) => a - b) as CardUid[];
    const at = (i: number): CardUid => uids[i]!;
    const moth = es.enc.enemies.find((e) => e.enemy === thingId("moth"))!;
    es.enc.enemies = es.enc.enemies.filter((e) => e !== moth);
    es.enc.defeated.push({ enemy: moth.enemy, cast: null, caged: moth.uid } as never);
    p.cells = [{ heads: 1, kinds: [moth.enemy], days: 0 }];
    es.enc.turn = 2;
    for (const e of es.enc.enemies) {
      e.hp = 0;
      (e.statuses as unknown as Record<string, number>)["shaken"] = 1;
      e.intent = { action: enemyDef(pack.content, e.enemy).pattern.actions[1]!.id, hesitate: false } as never;
    }
    p.past[String(es.enc.enemies.find((e) => e.enemy === thingId("rats"))!.uid)] = 1;
    p.bars = 18;
    p.hype = 4;
    es.enc.player.block = 26;
    // In uid order (S21_DECK): 0-2 Surprise!, 3-4 Put Up Bars, 5-6 Lean on It, 7 Duck, 8 Hello, 9 Dead Air, 10-11 A
    // Week Goes By, 12 Read Me the Rules, 13 Take Cover, 14 Wait For It, 15-17 Read Me the Rules.
    const out = [5, 6, 10, 4, 13, 15, 3].map(at);
    es.enc.piles.hand = [2, 16, 1, 0].map((i) => ({ uid: at(i), paired: false }));
    es.enc.piles.discard = [...out];
    es.enc.piles.unseen = [12, 7, 17, 8, 14, 9, 11].map(at);
    es.enc.piles.window = [];
    es.enc.turnState.played = 7;
    (es.enc.turnState as { out: CardUid[] }).out = [...out];
  }, pack);
}
