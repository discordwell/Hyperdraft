// The cards and the relics of a wiki, read from the game's content: every tier with its cost and its words, what each is
// asked for by, what it costs in a shop and how many of it one starts with.

import type { CardDef, Game, RelicDef } from "@yard/core";
import { cardLabel, cardTextAt, hasEnergyPool, mechCardHead, opsIn, relicText, starterTier, statusTableOf, tierMark, topTier } from "@yard/core";
import type { Address, CardEntry, Group, RelicEntry, Side, Tier } from "../entries.ts";
import type { OwnEntries } from "../entries-own.ts";
import { standsIn } from "../entries-own.ts";
import { typeNames } from "../model.ts";
import { wikiVoice } from "../said.ts";
import type { Marker } from "./mark.ts";

/** What a card's face says it costs at a tier: its energy, or what its module writes there. */
function costAt(game: Game, def: CardDef, tier: number): string | undefined {
  const own = mechCardHead(game, def, tier);
  if (own !== null) return own;
  if (def.type === "junk" || !hasEnergyPool(game)) return undefined;
  return String((tier > 0 ? def.upgraded : def.base).cost);
}

const sidesOf = (own: OwnEntries, text: string): readonly Side[] => own.sides?.(text) ?? [{ text }];

/** The tier a run gives a card at first (core `starterTier`): nobody ever holds one under it. */
const firstTier = (game: Game, def: CardDef): number => (def.type === "junk" ? 0 : starterTier(game));

/** Every tier of a card from its first; one that changes nothing is left out. */
function tiersOf(game: Game, own: OwnEntries, def: CardDef, mark: (s: string) => string): readonly [Tier, ...Tier[]] {
  const tc = wikiVoice(game);
  const from = firstTier(game, def), top = def.type === "junk" ? 0 : topTier(game);
  const all = Array.from({ length: top + 1 - from }, (_, i): Tier => {
    const tier = from + i;
    const name = cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) });
    const cost = costAt(game, def, tier), worth = own.worth?.(def.id, tier);
    return { ...(name === def.name ? {} : { name }), ...(cost === undefined ? {} : { cost }), ...(worth === undefined ? {} : { worth }), text: sidesOf(own, cardTextAt(tc, def, tier)).map((s) => ({ ...s, text: mark(s.text) })) };
  });
  const [first, ...more] = all as [Tier, ...Tier[]];
  const says = (t: Tier): string => JSON.stringify([t.cost, t.text]);
  return [first, ...more.filter((t, i) => says(t) !== says(all[i]!))];
}

/** What a card of core's own words does, as one looks for it. What a game's mechanic does has the game to say it (`OwnEntries.does`). */
function doesBy(game: Game, def: CardDef): string[] {
  if (def.type === "junk") return [];
  const word = new Map(statusTableOf(game).map((s) => [s.id as string, s.name.toLowerCase()] as const));
  const block = (game.words?.block ?? "Block").toLowerCase();
  return [...new Set([def.base, def.upgraded].flatMap((side) => opsIn(side.effect)).flatMap((o): string[] => {
    if (o.op === "attack" || o.op === "damage") return ["damage"];
    if (o.op === "block" || o.op === "gainBlock") return [block];
    if (o.op === "draw" || o.op === "drawUntil") return ["draw"];
    if (o.op === "gainEnergy" || o.op === "nextEnergy") return ["energy"];
    if (o.op === "heal") return ["heal"];
    return o.op === "applyStatus" ? (word.get(o.status) === undefined ? [] : [word.get(o.status)!]) : [];
  }))];
}

const groupOfKind = (kind: string): string => kind.toLowerCase().replace(/[^a-z0-9]+/g, "-");
/** The cards by the word on their face, where nobody says what they are about. */
export const groupsBy = (cards: readonly CardEntry[]): readonly Group[] => [...new Set(cards.map((c) => c.kind))].map((kind) => ({ id: groupOfKind(kind), name: kind, line: `Every card that says ${kind}.` }));

export function cardsOf(game: Game, own: OwnEntries, m: Marker, typeOf?: (id: never) => string): CardEntry[] {
  const c = game.content;
  const tc = wikiVoice(game);
  const names = typeNames(game);
  const price = c.economy.cardPrice as Readonly<Record<string, number>> | undefined;
  return Object.values(c.cards).filter((d) => standsIn(own, `c:${d.id}`)).map((def): CardEntry => {
    const to = `c:${def.id}` as Address;
    const kind = typeOf?.(def.id as never) ?? names[def.type];
    const group = own.groups === undefined ? groupOfKind(kind) : own.groupOf?.(def.id);
    const face = [...new Set(own.signsOn?.(def.id) ?? [])];
    const words = [...new Set([...m.words(cardTextAt(tc, def, firstTier(game, def))), ...face])];
    const starts = c.starterDeck.filter((x) => x === def.id).length;
    const does = own.does?.(def.id) ?? doesBy(game, def);
    const goes = own.goes?.(to) ?? [];
    const cost = price?.[def.rarity];
    return {
      id: def.id, name: def.name, kind, rarity: def.rarity, ...(group === undefined ? {} : { group }),
      tiers: tiersOf(game, own, def, (s) => m.mark(s, to)),
      ...(does.length === 0 ? {} : { does }), ...(words.length === 0 ? {} : { words }), ...(face.length === 0 ? {} : { face }), ...(goes.length === 0 ? {} : { goes }), ...(starts === 0 ? {} : { starts }), ...(own.cardsFrom?.[def.id] === undefined ? {} : { from: own.cardsFrom[def.id]! }), ...(cost === undefined || def.type === "junk" ? {} : { price: String(cost) }),
    };
  });
}

export function relicsOf(game: Game, own: OwnEntries, m: Marker): RelicEntry[] {
  const c = game.content;
  const tc = wikiVoice(game);
  // A shop with no shelf for them sells none.
  const price = (c.economy.fence.relics === 0 ? {} : c.economy.relicPrice) as Readonly<Record<string, number>>;
  return Object.values(c.relics).filter((d) => standsIn(own, `r:${d.id}`)).map((def: RelicDef): RelicEntry => {
    const to = `r:${def.id}` as Address;
    const text = relicText(tc, def);
    const words = m.words(text);
    const from = def.acts?.[0];
    const goes = own.goes?.(to) ?? [];
    const cost = def.found === true ? c.economy.finds?.price : price[def.early === true ? "rare" : def.rarity];
    const { told, source } = own.relics?.[def.id] ?? {};
    return {
      id: def.id, name: def.name, text: m.mark(text, to), rarity: def.rarity, ...(cost === undefined || cost === 0 ? {} : { price: String(cost) }), ...(from === undefined || from === 1 ? {} : { from }),
      ...(words.length === 0 ? {} : { words }), ...(goes.length === 0 ? {} : { goes }),
      ...(told === undefined ? {} : { told: told.map((line) => m.mark(line, to, 1)) }), ...(source === undefined ? {} : { source }),
    };
  });
}
