// A sound strength measure for any game, and the planted ones made from it (`bold.far-stronger`'s plants). The result
// names the game's own cards, every one a player can hold, so a plant runs on whatever game it is given: two strong
// cards close together and the rest ordinary, which passes; each plant makes one card far stronger than the rest with
// nothing arranged.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import { rng } from "../../../packages/discover/src/stats.ts";
import type { CardStrength, StrengthMeasured, Worth } from "../../../packages/discover/src/strength.ts";
import { STRENGTH_SHAPE } from "../../../packages/discover/src/strength.ts";
import { heldCards } from "../../checks/bold/strength-result.ts";
import type { Ctx, Game } from "../../checks/types.ts";

const FIGHTS = 100;
const HP = 60;

/** A card's worth fight by fight: `mean` and a spread of 6 health, from the seed. */
export function worth(mean: number, seed: number): Worth {
  const draw = rng(seed);
  const fights = Array.from({ length: FIGHTS }, () => mean + 6 * (draw() + draw() + draw() - 1.5));
  return { fights, won: mean / 100, dealt: mean / 5 };
}

/** The sound result's worths, strongest first: a top whose rivals climb to it (7, 6, 5 health a fight), the rest ordinary. */
export const SOUND = [7, 6, 5, 4, 3, 2.5, 2, 1.5, 1, 0.5, 0, -0.5, -1, -1.5];

export type StrengthFixture = { readonly result: StrengthMeasured; readonly starter: readonly string[]; readonly pool: readonly string[] };

/** The sound result on the game's cards, each card given `of(card, i)` health a fight in both decks (default: SOUND in order). */
export async function soundStrength(game: Game, gameId: string, of?: (card: string, i: number) => number): Promise<StrengthFixture> {
  const { startOf } = await import("../../../packages/discover/src/index.ts");
  const ids = await heldCards(game);
  const starter = startOf(game, "hard").build.deck.map(([c]) => c);
  const inStarter = new Set(starter);
  const defs = game.content.cards as Readonly<Record<string, { readonly name: string; readonly type: string; readonly rarity: string }>>;
  const cards: CardStrength[] = ids.map((c, i) => {
    const mean = of?.(c, i) ?? SOUND[i % SOUND.length]!;
    return { card: c, name: defs[c]?.name ?? c, kind: defs[c]?.type ?? "?", rarity: defs[c]?.rarity ?? "?", inStarter: inStarter.has(c), starter: worth(mean, 11 + i), drafts: worth(mean, 101 + i) };
  });
  const result: StrengthMeasured = {
    tool: "discover:strength",
    game: gameId,
    contentHash: contentHash(game.content),
    engineHash: "planted",
    difficulty: "hard",
    pilot: "t2",
    shape: STRENGTH_SHAPE,
    seed: 1,
    cases: ["a case"],
    hp: HP,
    starter,
    pool: ids.filter((c) => !inStarter.has(c)),
    drafts: [starter],
    cards,
    work: { fights: 0, dealt: [], effort: [], cards: [] },
    spent: { fights: 0, threadHours: 0 },
  };
  return { result, starter: [...inStarter], pool: ids.filter((c) => !inStarter.has(c)) };
}

/** Writes a result where `bold.far-stronger` reads it, in a plant's own runs folder, and points the context there. */
export function plantStrength(ctx: Ctx, plant: string, result: StrengthMeasured): Ctx {
  const runs = join(ctx.root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const file = join(runs, ctx.gameId, "lab", "strength.json");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(result));
  return { ...ctx, plant, runs };
}
