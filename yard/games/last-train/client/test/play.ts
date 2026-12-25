// A fight begun and played by its keys, as the game's client plays it, and a store that has it on the page: the helpers
// the page tests share (not a test file itself).

import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Clock, Speed } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { CARD_KEYS, FITTING_KEYS, STARTER, card, fight, fitting } from "../../content/keys.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";

/** A fight as it opens, on Hard unless said otherwise. A card's `+` is its better form. */
export function begun(key: FightKey, deck: readonly string[], how: { readonly fittings?: readonly FittingKey[]; readonly hp?: number; readonly flatcars?: number; readonly seed?: number; readonly gold?: number; readonly difficulty?: "regular" | "hard" } = {}): LtState {
  const inner = fightStart(game, { caseId: fight(key), deck: deck.map((k) => ({ card: card(k.replace("+", "") as CardKey), tier: k.endsWith("+") ? 1 : 0 })), relics: (how.fittings ?? []).map(fitting), hp: how.hp ?? 70, maxHp: Math.max(80, how.hp ?? 0), flatcars: how.flatcars ?? 5, seed: how.seed ?? 11, difficulty: how.difficulty ?? "hard" });
  return { inner: { ...inner, run: { ...inner.run, gold: how.gold ?? 0 } }, seam: [] };
}

/** The keys the page may press now. */
export const keysOf = (s: LtState): string[] => client.engine.legal(client.engine.observe(s)).map((l) => String(l.key));
export function press(s: LtState, key: string): LtState {
  const r = client.engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
}
export const encOf = (s: LtState) => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc : null);
/** The fight with something of it other than it came. */
export const changed = (s: LtState, change: Parameters<typeof edit>[1]): LtState => ({ ...s, inner: edit(s.inner as GameState, change, game) });

/** A store with this on its page. */
export function storeOn(s: LtState, how: { readonly clock?: Clock; readonly speed?: Speed } = {}): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: how.clock ?? new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.setSettings({ speed: how.speed ?? "normal" });
  store.loadFixture(s);
  return store;
}

/** A stream of numbers below n, the same for a seed. */
export function dice(seed: number): (n: number) => number {
  let x = seed;
  return (n) => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) % n;
  };
}

/** A fight with a hand and fittings out of the dice: some of the starter, eight cards of the pack, one fitting in six and those `has`. */
export function rolled(key: FightKey, roll: (n: number) => number, has: readonly FittingKey[] = []): LtState {
  const deck = [...STARTER.slice(roll(8)), ...Array.from({ length: 8 }, () => CARD_KEYS[roll(CARD_KEYS.length)]!)].map((k) => `${k}${roll(2) === 1 ? "+" : ""}`);
  return begun(key, deck, { fittings: FITTING_KEYS.filter((k) => !k.startsWith("berth") && (roll(6) === 0 || has.includes(k))), hp: 60 + roll(160), flatcars: 4, seed: 1 + roll(1000), gold: 40 });
}
