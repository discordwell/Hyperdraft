// Cards and fittings of a test's own in a real fight: a kind of the game with other sides, a fitting with other rules, and
// a fight that starts with the cards where the test wants them. For a word that no card of the game says yet, and for a
// rule read alone.

import type { CardDef, CardUid, Content, Game, GameState, RelicDef } from "../../../../packages/core/src/index.ts";
import { createCard, gainPlace, observe } from "../../../../packages/core/src/index.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { CARDS, CINDER, card, fight, fitting } from "../../content/keys.ts";
import { KINDS, cardOf } from "../../mechanics/train/cards.ts";
import { cardData } from "../../mechanics/train/data.ts";
import type { Act, ByTier, Rule, TrainRun } from "../../mechanics/types.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import type { FightKey as FixtureFight } from "./train-fixture.ts";
import { FIGHTS, edit, fightOf, fixture, withContent } from "./train-fixture.ts";

/** What a test gives a kind of card: what it costs, and what its two sides do. What it leaves out stays the kind's own. */
export type Sides = { readonly cost?: number; readonly played?: readonly Act[]; readonly coupled?: readonly Act[] };

const both = (acts: readonly Act[]): ByTier<readonly Act[]> => [acts, acts];

/** A kind of the game with other sides, made as the game makes its own: aimed where its Play side is. A side of the test's own says its acts in the language's words. */
function ownCardDef(key: CardKey, o: Sides): CardDef {
  const { own, ...row } = CARDS[key];
  const kept = Object.fromEntries(Object.entries(own ?? {}).filter(([side]) => o[side as keyof typeof own] === undefined));
  const def = cardOf(key, {
    ...row,
    ...(o.cost === undefined ? {} : { cost: [o.cost, o.cost] }),
    ...(o.played === undefined ? {} : { played: both(o.played) }),
    ...(o.coupled === undefined ? {} : { coupled: both(o.coupled) }),
    ...(Object.keys(kept).length === 0 ? {} : { own: kept }),
  });
  // A card whose words the language refuses (train/shape.ts) does nothing in a fight, and a test of it would pass.
  if (cardData(def) === null) throw new Error(`a test's own ${key} says what no card can say`);
  return def;
}

/** The game with these kinds' sides and these fittings' rules in place of its own. */
export function gameWith(cards: Readonly<Partial<Record<CardKey, Sides>>>, fittings: Readonly<Partial<Record<FittingKey, readonly Rule[]>>> = {}, game: Game = fixture): Game {
  return withContent((c: Content): Content => {
    const changed = Object.entries(cards).map(([k, o]) => [card(k as CardKey), ownCardDef(k as CardKey, o)]);
    const bolted = Object.entries(fittings).map(([k, rules]) => {
      const def = c.relics[fitting(k as FittingKey)]!;
      return [def.id, { ...def, mech: { rules } as unknown as NonNullable<RelicDef["mech"]> } satisfies RelicDef];
    });
    return { ...c, cards: { ...c.cards, ...Object.fromEntries(changed) }, relics: { ...c.relics, ...Object.fromEntries(bolted) } };
  }, game);
}

/** Where the cards of a fight stand as it is handed to the test. */
export type Stands = {
  /** The hand, in order. `cinder` is a Cinder. */
  readonly hand: readonly (CardKey | "cinder")[];
  /** The cards coupled, from the front carriage. */
  readonly cars?: readonly CardKey[];
  /** The top of the draw pile, the next card first; under it ten Braces. */
  readonly draw?: readonly (CardKey | "cinder")[];
  readonly energy?: number;
  readonly fittings?: readonly FittingKey[];
  /** One of the fixture's fights, "first" unless said, or one of the game's own, on Hard. */
  readonly foes?: FixtureFight | FightKey;
  /** The run's train before the fight starts, for one of the fixture's. */
  readonly run?: (r: TrainRun) => TrainRun;
};
export type Stood = { readonly s: GameState; readonly hand: readonly CardUid[]; readonly cars: readonly CardUid[]; readonly draw: readonly CardUid[] };

/** Whether a kind couples by itself as a fight starts (Carry On), so it is in no hand on the first turn. */
export const couplesItself = (k: CardKey): boolean => KINDS[k].inDeck?.[0].some((r) => r.hears === "fight") === true;

const ofFixture = (k: FixtureFight | FightKey): k is FixtureFight => k in FIGHTS;

/** A fight on its first turn with the cards where the test wants them, nothing discarded, and the uids of each. */
export function fightWith(game: Game, o: Stands): Stood {
  const cars = o.cars ?? [];
  const draw = o.draw ?? [];
  const kinds: (CardKey | "cinder")[] = [...o.hand, ...cars, ...draw];
  const deck: CardKey[] = [...kinds.filter((k): k is CardKey => k !== "cinder"), ...Array.from({ length: 10 }, (): CardKey => "brace")];
  // One that couples by itself comes into the deck once this fight has started: it stands where the test says.
  const dealt = deck.map((k) => (couplesItself(k) ? "brace" : k));
  const { foes = "first", fittings = [] } = o;
  const fresh = ofFixture(foes)
    ? fightOf(foes, dealt, { game, fittings, ...(o.run === undefined ? {} : { run: o.run }) })
    : fightStart(game, { caseId: fight(foes), deck: dealt.map((k) => ({ card: card(k), tier: 0 })), relics: fittings.map(fitting), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const out = { hand: [] as CardUid[], cars: [] as CardUid[], draw: [] as CardUid[] };
  const s = edit(
    fresh,
    (es, t) => {
      const left = Object.values(es.run.deck).map((c) => c.uid);
      const take = (k: CardKey | "cinder"): CardUid => {
        if (k === "cinder") return createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state));
        const i = left.findIndex((u) => es.run.deck[u]!.card === card(couplesItself(k) ? "brace" : k));
        const [uid] = left.splice(i, 1);
        es.run.deck[uid!] = { ...es.run.deck[uid!]!, card: card(k) };
        return uid!;
      };
      out.hand = o.hand.map(take);
      out.cars = cars.map(take);
      out.draw = draw.map(take);
      const { piles } = es.enc;
      piles.hand = out.hand.map((uid) => ({ uid, paired: false }));
      piles.exhausted = [...out.cars];
      piles.discard = [];
      piles.unseen = [];
      piles.window = [...out.draw, ...left];
      t.cars = Object.fromEntries(out.cars.map((uid, i) => [at(i + 1), uid]));
      t.order = [...out.cars];
      if (o.energy !== undefined) es.enc.player.energy = o.energy;
    },
    game,
  );
  return { s, ...out };
}

/** What the player sees of a fight: the foes, Daisy, the hand. */
export function seen(game: Game, s: GameState) {
  const { screen } = observe(game, s);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen;
}
/** A card in the hand as the player sees it. */
export const inHand = (game: Game, s: GameState, uid: number) => seen(game, s).hand.find((h) => (h.uid as number) === uid)!;
