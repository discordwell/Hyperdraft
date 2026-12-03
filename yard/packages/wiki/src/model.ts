// The wiki's model: everything the pages show, read from the Game, the rules
// data and the examples, with no prose of its own. Card, relic and intent
// text comes from the engine's text functions; rule text from data/rules.json.

import type { ActNo, CardDef, CaseTier, EnemyDef, EnemyId, Game, RelicDef, TextCtx } from "@yard/core";
import { actionText, cardText, enemiesOfCase, enemyMaxHp, initialRun, inSymbolOrder, relicText, seed, upgradeText, withVoice } from "@yard/core";
import type { Behaviour } from "./behaviour.ts";
import { describeEnemy } from "./behaviour.ts";
import type { AnyExample, ExampleView } from "./examples.ts";
import { viewExample } from "./examples.ts";
import type { CaseFacts, FlagFacts } from "./cases.ts";
import { caseFacts, flagFacts } from "./cases.ts";
import type { NoExample, RuleBook } from "./rules.ts";
import type { Term } from "./terms.ts";
import { buildTerms, findTerms, slugOf } from "./terms.ts";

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
};

export type RelicFacts = { readonly def: RelicDef; readonly slug: string; readonly text: string; readonly terms: readonly Term[] };

export type EnemyFacts = {
  readonly def: EnemyDef;
  readonly slug: string;
  readonly behaviour: Behaviour;
  readonly intents: readonly { readonly name: string; readonly text: string }[];
  readonly hpRegular: number;
  /** Hard HP by the tier of case the enemy is met in (rule 137). */
  readonly hpHard: readonly { readonly tiers: readonly CaseTier[]; readonly hp: number }[];
  readonly spoiler: boolean;
  readonly terms: readonly Term[];
};

export type Model = {
  readonly game: Game;
  readonly book: RuleBook;
  readonly terms: readonly Term[];
  readonly cards: readonly CardFacts[];
  readonly relics: readonly RelicFacts[];
  readonly enemies: readonly EnemyFacts[];
  readonly examples: readonly ExampleView[];
  /** Rule number -> ids of the examples that teach it. */
  readonly covers: ReadonlyMap<number, readonly string[]>;
  /** Rules marked as having no example, with why (data/no-example.json). */
  readonly noExample: ReadonlyMap<number, NoExample>;
  readonly cases: readonly CaseFacts[];
  readonly flags: readonly FlagFacts[];
  readonly acts: readonly ActNo[];
};

const TYPE_NAMES: Readonly<Record<CardDef["type"], string>> = { attack: "Attack", skill: "Skill", habit: "Habit", junk: "Junk" };

export const RARITY_ORDER = ["starter", "common", "uncommon", "rare", "special", "boss", "fence"] as const;

export function textCtx(game: Game): TextCtx {
  return withVoice({ game, combat: null }, "you");
}

function termsIn(terms: readonly Term[], ...texts: readonly string[]): Term[] {
  const out: Term[] = [];
  for (const t of texts) for (const h of findTerms(terms, t)) if (!out.includes(h.term)) out.push(h.term);
  return out;
}

/** Ids are unique per table but may share a slug across tables, which never share a folder. */
function cardFacts(game: Game, terms: readonly Term[], def: CardDef): CardFacts {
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

function enemyFacts(game: Game, terms: readonly Term[], tiers: ReadonlySet<CaseTier>, def: EnemyDef): EnemyFacts {
  const behaviour = describeEnemy(game, def);
  const itc = withVoice({ game, combat: null }, "it");
  const intents = def.pattern.actions.map((act) => ({ name: act.name, text: actionText(itc, act, "enemy") }));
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
  };
}

export function buildModel(game: Game, book: RuleBook, examples: readonly AnyExample[], noExample: ReadonlyMap<number, NoExample> = new Map()): Model {
  const terms = buildTerms(book);
  const tiers = enemyTiers(game);
  const views = examples.map((e) => viewExample(game, e));
  const covers = new Map<number, string[]>();
  for (const e of examples) for (const n of e.teaches) covers.set(n, [...(covers.get(n) ?? []), e.id]);
  const tc = textCtx(game);
  return {
    game,
    book,
    terms,
    cards: Object.values(game.content.cards).map((c) => cardFacts(game, terms, c)),
    relics: Object.values(game.content.relics).map((r) => {
      const text = relicText(tc, r);
      return { def: r, slug: slugOf(r.id), text, terms: termsIn(terms, text) };
    }),
    enemies: Object.values(game.content.enemies).map((e) => enemyFacts(game, terms, tiers.get(e.id) ?? new Set(), e)),
    examples: views,
    covers,
    noExample,
    cases: caseFacts(game),
    flags: flagFacts(game),
    acts: game.content.acts.map((a) => a.act),
  };
}
