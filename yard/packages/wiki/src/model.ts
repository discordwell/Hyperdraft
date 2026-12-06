// The wiki's model: everything the pages show, read from the Game, its wiki
// data (glossary, the player's rules, "how it differs"), the rules data and
// the examples, with no prose of its own. Card, relic and intent text comes
// from the engine's text functions; rule text is the player's (the game's
// wiki data), numbered and grouped as the bible numbers them (data/rules.json).

import type { ActNo, CardDef, CaseTier, EnemyDef, EnemyId, Game, RelicDef, TextCtx, WikiData } from "@yard/core";
import { actionText, cardText, enemiesOfCase, enemyMaxHp, initialRun, inSymbolOrder, relicText, seed, upgradeText, withVoice } from "@yard/core";
import type { GameArt } from "./art.ts";
import type { Behaviour } from "./behaviour.ts";
import { describeEnemy } from "./behaviour.ts";
import type { AnyExample, ExampleView } from "./examples.ts";
import { viewExample } from "./examples.ts";
import type { CaseFacts, FlagFacts } from "./cases.ts";
import { caseFacts, flagFacts } from "./cases.ts";
import type { Term } from "./glossary.ts";
import { compileTerms, slugOf, termsIn } from "./glossary.ts";
import type { Chip } from "./intents.ts";
import { actionChips } from "./intents.ts";
import type { NoExample, RuleBook } from "./rules.ts";
import type { Entity } from "./site/html.ts";
import { entityMatchers } from "./site/html.ts";

export type CardFacts = {
  readonly def: CardDef;
  readonly slug: string;
  readonly typeName: string;
  readonly cost: number | null;
  readonly upgradedCost: number | null;
  readonly symbols: readonly string[];
  readonly text: string;
  /** Null for Junk, which has no upgrade (rule 9). */
  readonly upgraded: string | null;
  readonly terms: readonly Term[];
  readonly art: string;
};

export type RelicFacts = { readonly def: RelicDef; readonly slug: string; readonly text: string; readonly terms: readonly Term[]; readonly art: string };

export type IntentFacts = { readonly name: string; readonly text: string; readonly chips: readonly Chip[] };

export type EnemyFacts = {
  readonly def: EnemyDef;
  readonly slug: string;
  readonly behaviour: Behaviour;
  readonly intents: readonly IntentFacts[];
  readonly hpRegular: number;
  /** Hard HP by the tier of case the enemy is met in (rule 137). */
  readonly hpHard: readonly { readonly tiers: readonly CaseTier[]; readonly hp: number }[];
  readonly spoiler: boolean;
  readonly terms: readonly Term[];
  readonly art: string;
};

/** Someone the story names: a person of the picture, a voice, or a name cast over an enemy (rule 146). */
export type PersonFacts = {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly art: string | null;
  /** The cases they appear in, by id, in act order. */
  readonly cases: readonly string[];
  /** The first act they appear in; 1 for one met nowhere yet. */
  readonly act: number;
  /** For a name cast over an enemy: that enemy. */
  readonly as: EnemyId | null;
};

export type Model = {
  readonly game: Game;
  readonly wiki: WikiData;
  readonly art: GameArt;
  /** The rules as the player reads them: the bible's numbers and sections, the player's text. */
  readonly book: RuleBook;
  readonly terms: readonly Term[];
  readonly cards: readonly CardFacts[];
  readonly relics: readonly RelicFacts[];
  readonly enemies: readonly EnemyFacts[];
  readonly people: readonly PersonFacts[];
  readonly examples: readonly ExampleView[];
  /** Rule number -> ids of the examples that teach it. */
  readonly covers: ReadonlyMap<number, readonly string[]>;
  /** Rules marked as having no example, with why (data/no-example.json). */
  readonly noExample: ReadonlyMap<number, NoExample>;
  readonly cases: readonly CaseFacts[];
  readonly flags: readonly FlagFacts[];
  readonly acts: readonly ActNo[];
  /** Everything a sentence may name and link. */
  readonly entities: readonly Entity[];
};

const TYPE_NAMES: Readonly<Record<CardDef["type"], string>> = { attack: "Attack", skill: "Skill", habit: "Habit", junk: "Junk" };

export const RARITY_ORDER = ["starter", "common", "uncommon", "rare", "special", "boss", "fence"] as const;

export function textCtx(game: Game): TextCtx {
  return withVoice({ game, combat: null }, "you");
}

/** Ids are unique per table but may share a slug across tables, which never share a folder. */
function cardFacts(game: Game, art: GameArt, terms: readonly Term[], def: CardDef): CardFacts {
  const tc = textCtx(game);
  const text = cardText(tc, def, false);
  const upgraded = def.type === "junk" ? null : upgradeText(tc, def);
  return {
    def,
    slug: slugOf(def.id),
    typeName: TYPE_NAMES[def.type],
    cost: def.type === "junk" ? null : def.base.cost,
    upgradedCost: def.type === "junk" ? null : def.upgraded.cost,
    symbols: def.type === "junk" ? [] : inSymbolOrder(def.symbols),
    text,
    upgraded,
    terms: termsIn(terms, text, upgraded ?? ""),
    art: art.card(def.id),
  };
}

function enemyTiers(game: Game): Map<EnemyId, Set<CaseTier>> {
  const out = new Map<EnemyId, Set<CaseTier>>();
  for (const c of Object.values(game.content.cases)) {
    for (const e of enemiesOfCase(game.content, c)) {
      const s = out.get(e) ?? new Set<CaseTier>();
      s.add(c.tier);
      out.set(e, s);
    }
  }
  return out;
}

function enemyFacts(game: Game, art: GameArt, terms: readonly Term[], tiers: ReadonlySet<CaseTier>, def: EnemyDef): EnemyFacts {
  const behaviour = describeEnemy(game, def);
  const itc = withVoice({ game, combat: null }, "it");
  const intents = def.pattern.actions.map((act) => ({ name: act.name, text: actionText(itc, act, "enemy"), chips: actionChips(game.content, act) }));
  const hard = initialRun(game, { seed: seed(0), difficulty: "hard", forced: {} });
  const met: CaseTier[] = tiers.size === 0 ? ["normal"] : (["normal", "elite", "boss"] as const).filter((t) => tiers.has(t));
  const byHp = new Map<number, CaseTier[]>();
  for (const t of met) {
    const hp = enemyMaxHp(game, hard, def);
    byHp.set(hp, [...(byHp.get(hp) ?? []), t]);
  }
  const sentences = behaviour.sentences.map((s) => s.map((p) => (typeof p === "string" ? p : p.intent)).join(""));
  return {
    def,
    slug: slugOf(def.id),
    behaviour,
    intents,
    hpRegular: def.hp,
    hpHard: [...byHp].map(([hp, ts]) => ({ hp, tiers: ts })),
    spoiler: def.acts.length > 0 && Math.min(...def.acts) === 3,
    terms: termsIn(terms, ...intents.map((i) => i.text), ...sentences),
    art: art.enemy(def.id),
  };
}

/** The bible's rules, numbers and sections, with the player's text of each rule in force; a retired rule keeps its bible text. */
export function playerBook(bible: RuleBook, wiki: WikiData): RuleBook {
  return {
    source: bible.source,
    sections: bible.sections.map((s) => ({ ...s, title: wiki.sectionTitles[s.id] ?? s.title })),
    rules: bible.rules.map((r) => ({ ...r, text: wiki.rules[r.n] ?? r.text })),
  };
}

/** Everyone the story names, from the content's people, the lines' speakers and the names cast over enemies. */
function peopleFacts(game: Game, art: GameArt): PersonFacts[] {
  const content = game.content;
  const out = new Map<string, { id: string; name: string; art: string | null; cases: string[]; act: number; as: EnemyId | null }>();
  const add = (id: string, name: string, caseId: string, act: number, artKey: string | null, as: EnemyId | null) => {
    const p = out.get(id) ?? { id, name, art: artKey, cases: [], act, as };
    if (!p.cases.includes(caseId)) p.cases.push(caseId);
    p.act = Math.min(p.act, act);
    out.set(id, p);
  };
  const cases = Object.values(content.cases).sort((x, y) => x.act - y.act);
  for (const c of cases) {
    const person = (id: string) => {
      const def = content.people[id as keyof typeof content.people];
      if (def !== undefined) add(id, def.name, c.id, c.act, art.bust(id), null);
    };
    for (const p of c.people) person(p.who);
    const lines = [c.opening, ...c.beats.map((b) => b.line ?? null)];
    for (const b of c.beats) for (const p of b.people ?? []) person(p.who);
    for (const l of lines) if (l !== null && l.who.by === "person") person(l.who.person);
    for (const slot of [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]) {
      const cast = slot.cast;
      if (cast?.cast !== "fixed") continue;
      const bust = art.castBust(cast.name);
      if (bust === null) continue;
      add(slugOf(cast.name), cast.name, c.id, c.act, bust, slot.enemy);
    }
  }
  return [...out.values()].map((p) => ({ ...p, slug: slugOf(p.id) })).sort((x, y) => x.act - y.act || x.name.replace(/^The /, "").localeCompare(y.name.replace(/^The /, "")));
}

export function buildModel(source: { readonly game: Game; readonly wiki: WikiData; readonly art: GameArt }, bible: RuleBook, examples: readonly AnyExample[], noExample: ReadonlyMap<number, NoExample> = new Map()): Model {
  const { game, wiki, art } = source;
  const terms = compileTerms(wiki.terms);
  const tiers = enemyTiers(game);
  const views = examples.map((e) => viewExample(game, e));
  const covers = new Map<number, string[]>();
  for (const e of examples) for (const n of e.teaches) covers.set(n, [...(covers.get(n) ?? []), e.id]);
  const tc = textCtx(game);
  const cards = Object.values(game.content.cards).map((c) => cardFacts(game, art, terms, c));
  const relics = Object.values(game.content.relics).map((r) => {
    const text = relicText(tc, r);
    return { def: r, slug: slugOf(r.id), text, terms: termsIn(terms, text), art: art.relic(r.id) };
  });
  const enemies = Object.values(game.content.enemies).map((e) => enemyFacts(game, art, terms, tiers.get(e.id) ?? new Set(), e));
  const cases = caseFacts(game);
  const people = peopleFacts(game, art);
  // Longer names first, so "Little Black Book" wins over a shorter name inside it.
  const entities: Entity[] = [
    ...cards.map((c) => ({ key: `c:${c.slug}`, name: c.def.name, path: `cards/${c.slug}.html`, matchers: entityMatchers(c.def.name, false) })),
    ...relics.map((r) => ({ key: `r:${r.slug}`, name: r.def.name, path: `relics/${r.slug}.html`, matchers: entityMatchers(r.def.name, false) })),
    ...enemies.map((e) => ({ key: `e:${e.slug}`, name: e.def.name, path: `enemies/${e.slug}.html`, matchers: entityMatchers(e.def.name, true) })),
    // A person named by what they are ("The landlady") is not linked: "the landlady" in a sentence may be anyone's.
    ...people.filter((p) => !/^The [a-z]/.test(p.name)).map((p) => ({ key: `p:${p.slug}`, name: p.name, path: `people.html#${p.slug}`, matchers: entityMatchers(p.name, false) })),
  ]
    // The game's own title ("Four Dollars" is also a card's name) is the game wherever a sentence says it.
    .filter((e) => e.name !== wiki.title)
    .sort((x, y) => y.name.length - x.name.length);
  return {
    game,
    wiki,
    art,
    book: playerBook(bible, wiki),
    terms,
    cards,
    relics,
    enemies,
    people,
    examples: views,
    covers,
    noExample,
    cases,
    flags: flagFacts(game),
    acts: game.content.acts.map((a) => a.act),
    entities,
  };
}
