// A made-up game whose deck is chosen from a collection: the map's fixture with a module that keeps a shelf. The run owns
// every card it takes and `size` of them fight. A card taken goes into the deck and the one played least so far goes on
// the shelf, the oldest of equals; between fights the player may set who is on it. With `size` null there is no shelf and
// the deck is an ordinary one.
//
// Every card is free, so a whole hand is played and a card that does nothing costs the place of one that does. A Strike
// and a Guard as the fixture has them; an Axe that is three Strikes and two Guards in one; a Club, half as good again as a Strike; a Stone that
// does nothing; and a Lock and a Key that do nothing but that the Key hits hard while a Lock is in the deck.

import type { CardFace, CardId, CardUid, Game, GameState, Mechanic, RunState, SettingOffer } from "@yard/core";
import { cardId, deckCards } from "@yard/core";
import { game as stub } from "../../../games/stub-map/content/index.ts";

export const [STRIKE, GUARD] = ["scaffold_strike", "scaffold_guard"].map((c) => c as CardId) as [CardId, CardId];
export const [AXE, STONE, CLUB, LOCK, KEY] = ["axe", "stone", "club", "lock", "key"].map((c) => cardId(`shelf_${c}`)) as [CardId, CardId, CardId, CardId, CardId];

type Shelf = { readonly home: readonly number[]; readonly played: Readonly<Record<string, number>> };

const ID = stub.rules.mechanics.defining.id;
const shelfOf = (run: RunState): Shelf => (run.mech?.[ID] ?? { home: [], played: {} }) as unknown as Shelf;
const hits = (amount: number): CardFace => ({ cost: 0, keywords: [], effect: [{ op: "damage", amount, times: 1, target: { sel: "chosen" } }] });
const idle: CardFace = { cost: 0, keywords: [], effect: [{ op: "block", amount: 0 }] };

const mine = (run: RunState): CardUid[] => deckCards(run).map((c) => c.uid);
const down = (run: RunState): CardUid[] => mine(run).filter((c) => !shelfOf(run).home.includes(c));
/** The cards that fight, by their ids. */
export const inDeck = (run: RunState): CardId[] => down(run).map((c) => run.deck[c]!.card).sort();

function settled(run: RunState, s: Shelf, size: number): Shelf {
  const uids = mine(run);
  const home = new Set(s.home.filter((c) => uids.includes(c as CardUid)));
  const played = Object.fromEntries(uids.map((c) => [c, s.played[c] ?? 0]));
  for (const one of uids.filter((c) => s.played[c] === undefined)) {
    const out = uids.filter((c) => c < one && !home.has(c)).sort((a, b) => played[a]! - played[b]! || a - b)[0];
    if (out !== undefined && uids.length - home.size > size) home.add(out);
  }
  return { home: [...home].sort((a, b) => a - b), played };
}

/** The game; `rename` gives each of its cards another id and name; `passPays` is what a card passed at a reward pays. */
export function shelfGame(size: number | null, o: { readonly rename?: (id: CardId) => CardId; readonly deck?: readonly CardId[]; readonly passPays?: Game["content"]["economy"]["passPays"] } = {}): Game {
  const name = o.rename ?? ((id: CardId): CardId => id);
  const { content } = stub;
  const plain = content.cards[STRIKE]!;
  const own: Record<string, CardFace> = { [AXE]: { ...hits(18), effect: [...hits(18).effect, { op: "block", amount: 10 }] }, [STONE]: idle, [CLUB]: hits(9), [LOCK]: idle, [KEY]: idle };
  const cards = Object.fromEntries(
    [...Object.values(content.cards).map((c) => ("base" in c ? { ...c, base: { ...c.base, cost: 0 } } : c)), ...Object.entries(own).map(([id, base]) => ({ ...plain, id, name: id, base, upgraded: base }))].map((c) => {
      const id = name(c.id as CardId);
      return [id, { ...c, id, name: `${c.name}${id === c.id ? "" : ` as ${id}`}` }];
    }),
  );
  // Its hard fights and its last are with one foe that takes long and hits hard; the others with one that does neither.
  const [foe] = Object.values(content.enemies);
  const brute = { ...foe!, id: "shelf_brute", name: "Shelf Brute", hp: 150, pattern: { ...foe!.pattern, actions: foe!.pattern.actions.map((a) => ({ ...a, effect: a.effect.map((x) => (x.op === "attack" ? { ...x, amount: (x.amount as number) * 3 } : x)) })) } };
  const enemies = { ...content.enemies, [brute.id]: brute };
  const cases = Object.fromEntries(
    Object.entries(content.cases).map(([id, c]) => {
      const one = { ...c, enemies: c.enemies.slice(0, 1) };
      return [id, c.tier === "normal" ? one : (JSON.parse(JSON.stringify(one).replaceAll(foe!.id, brute.id)) as typeof one)];
    }),
  );
  const was = stub.rules.mechanics.defining as unknown as Mechanic;
  const defining: Mechanic = {
    ...was,
    face: (run, card, face) => (card === name(KEY) && down(run).some((c) => run.deck[c]!.card === name(LOCK)) ? hits(24) : face),
    ...(size === null
      ? {}
      : {
          run: { init: (_g, run) => settled(run, { home: [], played: {} }, size) as never, close: (_es, _s, r) => r, settle: (sim, r) => settled(sim.state.run, r as unknown as Shelf, size) as never },
          hooks: {
            ...was.hooks,
            cardDone: (es, s, card, target) => {
              was.hooks.cardDone?.(es, s, card, target);
              const r = shelfOf(es.run);
              es.run.mech = { ...es.run.mech, [ID]: { ...r, played: { ...r.played, [card]: (r.played[card] ?? 0) + 1 } } as never };
            },
          },
          sitsOut: (_run, r) => ((r as unknown as Shelf | null)?.home ?? []) as readonly CardUid[],
          settings: {
            menu: (_g, run, r) => {
              const { home } = r as unknown as Shelf;
              const more = down(run).length > size;
              return mine(run).flatMap((c): SettingOffer[] => (home.includes(c) ? [{ payload: `in:${c}`, name: "Take it down" }] : more ? [{ payload: `out:${c}`, name: "Put it up" }] : []));
            },
            apply: (_sim, r, payload) => {
              const s = r as unknown as Shelf;
              const [what, uid] = [payload.slice(0, payload.indexOf(":")), Number(payload.slice(payload.indexOf(":") + 1))];
              return { ...s, home: (what === "in" ? s.home.filter((c) => c !== uid) : [...s.home, uid]).sort((a, b) => a - b) } as never;
            },
          },
        }),
  };
  return {
    ...stub,
    content: { ...content, ...(o.passPays === undefined ? {} : { economy: { ...content.economy, passPays: o.passPays } }), cards, cases, enemies, starterDeck: (o.deck ?? content.starterDeck).map(name), hardJunk: name(content.hardJunk as CardId) },
    rules: { ...stub.rules, mechanics: { ...stub.rules.mechanics, defining } },
  } as unknown as Game;
}

/** `game`, which has one act, with that act once more after it: the second one's fights are the first one's under other ids. */
export function twice(game: Game): Game {
  const { content } = game;
  const second = <T>(x: T): T => {
    let text = JSON.stringify(x).replaceAll('"act":1', '"act":2');
    for (const id of [...Object.keys(content.cases), ...Object.keys(content.leads ?? {})]) text = text.replaceAll(`"${id}"`, `"${id}_2"`);
    return JSON.parse(text) as T;
  };
  const { cases, leads } = content;
  return { ...game, content: { ...content, acts: [...content.acts, second(content.acts[0])], cases: { ...cases, ...second(cases) }, ...(leads === undefined ? {} : { leads: { ...leads, ...second(leads) } }) } } as unknown as Game;
}

/** `s` on its card reward, offering `cards` in place of what was rolled. */
export function offering(s: GameState, cards: readonly CardId[]): GameState {
  if (s.screen.screen !== "reward") throw new Error("no reward");
  const [head, ...rest] = s.screen.queue;
  return { ...s, screen: { ...s.screen, queue: [{ ...head!, options: cards.map((card) => ({ card, tier: 0 })) } as unknown as NonNullable<typeof head>, ...rest] } };
}

/** `s` where the run has played its one `card` more often than any other, so the game keeps it in the deck. */
export function oftenPlayed(s: GameState, card: CardId): GameState {
  const r = shelfOf(s.run);
  const uid = mine(s.run).find((c) => s.run.deck[c]!.card === card)!;
  return { ...s, run: { ...s.run, mech: { ...s.run.mech, [ID]: { ...r, played: { ...r.played, [uid]: 99 } } as never } } };
}
