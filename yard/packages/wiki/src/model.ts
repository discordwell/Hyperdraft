// The wiki's model: everything the pages show, read from the Game, its wiki
// data (glossary, the player's rules, "how it differs"), the rules data and
// the examples, with no prose of its own. Card, relic and intent text comes
// from the engine's text functions; rule text is the player's (the game's
// wiki data), numbered and grouped as the bible numbers them (data/rules.json).

import type { ActNo, CardDef, CardSymbol, CaseDef, CaseTier, CastRef, EnemyDef, EnemyId, Game, RelicDef, TextCtx, WikiData } from "@yard/core";
import { answerSays, caseSlots, cardLabel, cardTextAt, enemiesOfCase, enemyMaxHp, faceSymbols, hasEnergyPool, initialRun, insteadOf, isOffered, mechCardHead, mechCardText, opsIn, relicText, seed, starterTier, tierMark, topTier, upgradeText, withVoice, wordsOf } from "@yard/core";
import type { EnemyLook, GameArt, PersonPicture } from "./art.ts";
import { foldsFrom, spoilerFoe } from "./ask.ts";
import type { Behaviour, Called } from "./behaviour.ts";
import { describeEnemy, growsBy, moveText, sizesOf } from "./behaviour.ts";
import type { AnyExample, ExampleStyle, ExampleView, ExampleWords } from "./examples.ts";
import { viewExample } from "./examples.ts";
import type { CaseFacts, FlagFacts } from "./cases.ts";
import { caseFacts, flagFacts, heldThing } from "./cases.ts";
import type { Term } from "./glossary.ts";
import { compileTerms, slugOf, termsIn } from "./glossary.ts";
import type { Chip } from "./intents.ts";
import { actionChips, growsChip } from "./intents.ts";
import type { LeftOut } from "./left-out.ts";
import { leftOutOf, shownGame } from "./left-out.ts";
import type { WikiOwn } from "./own.ts";
import type { ComesBack } from "./pack.ts";
import { moveNames } from "./registry.ts";
import type { NoExample, RuleBook } from "./rules.ts";
import type { Entity } from "./site/html.ts";
import { entityMatchers, shadeFilter } from "./site/html.ts";
import type { Letters } from "./site/letters.ts";
import type { WikiLook } from "./site/look.ts";

export type CardFacts = {
  readonly def: CardDef;
  readonly slug: string;
  readonly typeName: string;
  /** In energy; null for Junk, and for every card of a game with no energy pool (X4c). */
  readonly cost: number | null;
  readonly upgradedCost: number | null;
  /** What the upgraded face shows at its foot; most show what the card does. */
  readonly upgradedSymbols: readonly CardSymbol[];
  /**
   * What its module heads it with at the starting tier and one up, in place of its type and its energy (core
   * `Mechanic.cardHead`: "1 Glow, 1/1 follower"); null for a card no module heads.
   */
  readonly head: string | null;
  readonly upgradedHead: string | null;
  readonly symbols: readonly string[];
  /** Its words at the game's starting tier, and its name there as every screen says it (core `cardLabel`). */
  readonly text: string;
  readonly name: string;
  /** Its words one tier up, and its name there. Null for Junk, which has no upgrade (rule 9), and at the top tier. */
  readonly upgraded: string | null;
  readonly upgradedName: string | null;
  /** A card a module words (X4b `cardText`): its words at every tier from 0 to the game's top tier, each named as screens name it (X4c). Null for a card the chassis words from its face. */
  readonly tiers: readonly { readonly tier: number; readonly name: string; readonly text: string }[] | null;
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
  /** Its picture: `look.art`. */
  readonly art: string;
  readonly look: EnemyLook;
};

/** Someone the story names: a person of the picture, a voice, or a name cast over an enemy (rule 146). */
export type PersonFacts = {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  /** Their picture: portrait, else figure, else the picture of the case they are painted into; null for none. */
  readonly art: PersonPicture | null;
  /** Who they are, for one of the story's people no case lists; else null. */
  readonly line: string | null;
  /** Other names a sentence may call them by. */
  readonly also: readonly string[];
  /** The cases they appear in, by id, in act order. */
  readonly cases: readonly string[];
  /** The first act they appear in; 1 for one met nowhere yet. */
  readonly act: number;
  /** The enemies their name is shown over (rule 146). */
  readonly as: readonly EnemyId[];
};

/** A glyph an enemy's intent chips draw, other than a status's, with the game's words for it and the enemies that show it. */
export type IntentIcon = { readonly glyph: string; readonly name: string; readonly line: string; readonly family: Chip["family"]; readonly enemies: readonly EnemyFacts[] };

export type Model = {
  /** The game as the site shows it: without what it leaves out (`leftOut`). */
  readonly game: Game;
  /** The last act's own foes and fights where the wiki leaves them out (left-out.ts), else null: they stand folded away. */
  readonly leftOut: LeftOut | null;
  /** The first act the site folds away until asked (ask.ts `foldsFrom`); Infinity for none. */
  readonly foldsFrom: number;
  /** By a foe's id, the foes it comes back as when it falls (pack.ts `PackWikiData.comesBack`); null where the game names none. */
  readonly comesBack: ComesBack | null;
  /** The game's own look (site/look.ts); null, the site's own. */
  readonly look: WikiLook | null;
  /** The game's own letter files (site/letters.ts); null where it brings none. */
  readonly letters: Letters | null;
  readonly wiki: WikiData;
  readonly art: GameArt;
  /** What the game's wiki says in its own words: its manual and the lines of its pages (own.ts). */
  readonly own: WikiOwn;
  /** The rules as the player reads them: the bible's numbers and sections, the player's text. */
  readonly book: RuleBook;
  readonly terms: readonly Term[];
  readonly cards: readonly CardFacts[];
  readonly relics: readonly RelicFacts[];
  readonly enemies: readonly EnemyFacts[];
  /** The key to the intent chips: every glyph but a status's, harm first; none for a game that tells its foes itself (own.ts `foe`). */
  readonly intentIcons: readonly IntentIcon[];
  /** The filters of the shades enemies are drawn with, by filter id. */
  readonly shades: Readonly<Record<string, string>>;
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
  /**
   * The entities a card's or a relic's text names: every entity, and a card, relic or person that shares the game's title
   * too, for in such a text the name can only be the thing's (W1 r2, looker-rules F11: Name Tags' "Everybody Back In"
   * was the only card name left unlinked, and read as the game's title).
   */
  readonly playEntities: readonly Entity[];
};

/** A card type's name: the chassis's, and a card that stays in play by the game's word for it (core Words.power). */
export function typeNames(game: Game): Readonly<Record<CardDef["type"], string>> {
  return { attack: "Attack", skill: "Skill", habit: wordsOf(game).power, junk: "Junk" };
}

export const RARITY_ORDER = ["starter", "common", "uncommon", "rare", "special", "boss", "fence"] as const;

/** A relic's rarity as the game says it: one only the shop sells is a shop relic (the content's word for the shop is the older `fence`). */
export const relicRarity = (rarity: string): string => (rarity === "fence" ? "shop" : rarity);

export function textCtx(game: Game): TextCtx {
  return withVoice({ game, combat: null }, "you");
}

/** Ids are unique per table but may share a slug across tables, which never share a folder. */
export function cardFacts(game: Game, art: GameArt, terms: readonly Term[], def: CardDef, typeOf?: WikiOwn["cardType"]): CardFacts {
  const tc = textCtx(game);
  const start = starterTier(game);
  const named = (tier: number) => cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) });
  // A card a module fires has the module's words at each tier (core Mechanic.cardText, X4b), every one to the top (X4c).
  const worded = mechCardText(game, def, start) !== null;
  const tiers = worded ? Array.from({ length: topTier(game) + 1 }, (_, tier) => tier).slice(start).map((tier) => ({ tier, name: named(tier), text: mechCardText(game, def, tier) ?? "" })) : null;
  const text = cardTextAt(tc, def, start);
  const up = def.type === "junk" || (worded && start >= topTier(game)) ? null : start + 1;
  const upgraded = up === null ? null : (mechCardText(game, def, up) ?? upgradeText(tc, def));
  // A game with no energy pool prints no cost (X4c; core chassis.ts `unusedParts`).
  const pool = hasEnergyPool(game) && def.type !== "junk";
  return {
    def,
    slug: slugOf(def.id),
    typeName: typeOf?.(def.id) ?? typeNames(game)[def.type],
    cost: pool ? def.base.cost : null,
    upgradedCost: pool ? def.upgraded.cost : null,
    head: mechCardHead(game, def, start),
    upgradedHead: up === null ? null : mechCardHead(game, def, up),
    symbols: faceSymbols(def, start),
    upgradedSymbols: up === null ? [] : faceSymbols(def, up),
    text,
    name: named(start),
    upgraded,
    upgradedName: up === null ? null : named(up),
    tiers,
    terms: termsIn(terms, text, upgraded ?? "", ...(tiers ?? []).map((t) => t.text)),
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

function enemyFacts(game: Game, art: GameArt, terms: readonly Term[], tiers: ReadonlySet<CaseTier>, def: EnemyDef, from: number, called: Called | undefined): EnemyFacts {
  const behaviour = describeEnemy(game, def, called);
  const intents = sizesOf(game, def.pattern).map((all) => ({ act: all[0]!, all })).map(({ act, all }) => ({ name: act.name, text: `${moveText(game, all)}${act.answer === undefined ? "" : ` (${answerSays(act.answer, wordsOf(game))})`}${insteadOf(game, null, def.pattern, act, "enemy")}`, chips: actionChips(game.content, act, art.mechChips, art.hitGlyph, def.id).concat((growsBy(game, all) ?? 0) > 0 ? [growsChip(growsBy(game, all)!)] : []) }));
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
    spoiler: spoilerFoe(game, def, from),
    terms: termsIn(terms, ...intents.map((i) => i.text), ...sentences),
    art: art.enemy(def.id).art,
    look: art.enemy(def.id),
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

/** The names a cast shows (rule 146): a fixed one, or each a roll may choose and its fallback. */
function castNames(cast: CastRef | null | undefined): string[] {
  if (cast === null || cast === undefined) return [];
  return cast.cast === "fixed" ? [cast.name] : [...cast.choices.map((c) => c.name), cast.fallback];
}

/** Every name a case shows over an enemy (rule 146): its slots' and waves' casts, and those its enemies' and Scene's arrivals give. */
function castsOfCase(game: Game, c: CaseDef): { name: string; enemy: EnemyId }[] {
  const out: { name: string; enemy: EnemyId }[] = [];
  for (const slot of caseSlots(c)) for (const name of castNames(slot.cast)) out.push({ name, enemy: slot.enemy });
  const actors = [...new Set(caseSlots(c).map((s) => s.enemy))].map((id) => game.content.enemies[id]?.pattern.actions ?? []);
  for (const actions of [...actors, c.scene.pattern?.actions ?? []]) {
    for (const a of actions) for (const op of opsIn(a.effect)) if (op.op === "summon") for (const name of castNames(op.cast)) out.push({ name, enemy: op.enemy });
  }
  return out;
}

/**
 * Everyone the story names: the people no case lists (the game's wiki data), the content's people, the lines'
 * speakers, and the names cast over enemies that have a portrait. Each with their picture: portrait, else figure, else
 * the picture of the case they are painted into.
 */
function peopleFacts(game: Game, wiki: WikiData, art: GameArt): PersonFacts[] {
  const content = game.content;
  type P = { id: string; name: string; art: PersonPicture | null; line: string | null; also: readonly string[]; cases: string[]; act: number; as: EnemyId[] };
  const out = new Map<string, P>();
  const add = (id: string, name: string, caseId: string, act: number, artKey: PersonPicture | null, as: EnemyId | null) => {
    const p = out.get(id) ?? { id, name, art: artKey, line: null, also: [], cases: [], act, as: [] };
    if (!p.cases.includes(caseId)) p.cases.push(caseId);
    if (as !== null && !p.as.includes(as)) p.as.push(as);
    p.act = Math.min(p.act, act);
    const at = art.paintedIn[id];
    if (p.art === null && at !== undefined) p.art = { art: art.place(caseId), kind: "place", focus: at };
    out.set(id, p);
  };
  for (const w of wiki.people) out.set(w.id, { id: w.id, name: w.name, art: art.person(w.id), line: w.line, also: w.also, cases: [], act: 0, as: [] });
  const cases = Object.values(content.cases).sort((x, y) => x.act - y.act);
  for (const c of cases) {
    const person = (id: string) => {
      const def = content.people[id as keyof typeof content.people];
      if (def !== undefined) add(id, def.name, c.id, c.act, art.person(id), null);
    };
    for (const p of c.people) person(p.who);
    const lines = [c.opening, ...c.beats.map((b) => b.line ?? null)];
    for (const b of c.beats) for (const p of b.people ?? []) person(p.who);
    for (const l of lines) if (l !== null && l.who.by === "person") person(l.who.person);
    for (const cast of castsOfCase(game, c)) {
      const castBust = art.castBust(cast.name);
      if (castBust === null) continue;
      const bust: PersonPicture = { art: castBust, kind: "portrait" };
      // One of the content's people under their own name is the same person.
      const own = Object.values(content.people).find((p) => p.name === cast.name);
      add(own?.id ?? slugOf(cast.name), cast.name, c.id, c.act, own === undefined ? bust : (art.person(own.id) ?? bust), cast.enemy);
    }
  }
  const order = (p: P) => (p.act === 0 ? -1 : p.act);
  return [...out.values()]
    .map((p) => ({ ...p, act: Math.max(1, p.act), slug: slugOf(p.id) }))
    .sort((x, y) => order(out.get(x.id)!) - order(out.get(y.id)!) || (x.line === null ? 1 : 0) - (y.line === null ? 1 : 0) || x.name.replace(/^The /, "").localeCompare(y.name.replace(/^The /, "")));
}

const FAMILY_ORDER: readonly Chip["family"][] = ["harm", "hurt", "self", "help", "board", "case"];

function intentIcons(art: GameArt, terms: readonly Term[], enemies: readonly EnemyFacts[]): IntentIcon[] {
  const out = new Map<string, { glyph: string; name: string; line: string; family: Chip["family"]; enemies: EnemyFacts[] }>();
  const byAct = [...enemies].sort((x, y) => Math.min(...x.def.acts) - Math.min(...y.def.acts) || x.def.name.localeCompare(y.def.name));
  for (const e of byAct) {
    for (const c of e.intents.flatMap((i) => i.chips)) {
      const p = c.part;
      if (p.part === "status" && terms.some((t) => t.kind === "status" && t.id === p.status)) continue;
      const glyph = art.partGlyph(p);
      const words = art.glyphWords(glyph) ?? { name: glyph, line: "" };
      const icon = out.get(glyph) ?? { glyph, ...words, family: c.family, enemies: [] };
      if (!icon.enemies.includes(e)) icon.enemies.push(e);
      out.set(glyph, icon);
    }
  }
  return [...out.values()].sort((x, y) => FAMILY_ORDER.indexOf(x.family) - FAMILY_ORDER.indexOf(y.family));
}

/** The game without the foes its wiki says no fight sends (own.ts `foe`), and without the cards nothing gives: those that left it (core `Content.notOffered`) and those its wiki names (own.ts `gone`). Only a run begun before holds one. */
function metGame(game: Game, own: WikiOwn): Game {
  const { content } = game, { foe } = own, gone = new Set<string>([...(content.notOffered ?? []), ...(own.gone ?? [])]);
  if (foe === undefined && gone.size === 0) return game;
  return { ...game, content: {
    ...content,
    ...(foe === undefined ? {} : { enemies: Object.fromEntries(Object.entries(content.enemies).filter(([id]) => foe(id) !== null)) }),
    ...(gone.size === 0 ? {} : { cards: Object.fromEntries(Object.entries(content.cards).filter(([id]) => !gone.has(id))) }),
  } };
}

export function buildModel(source: { readonly game: Game; readonly wiki: WikiData; readonly art: GameArt; readonly own: WikiOwn; readonly exampleWords?: ExampleWords; readonly exampleStyle?: ExampleStyle; readonly lastAct?: "left out"; readonly foldsFrom?: number; readonly comesBack?: ComesBack; readonly look?: WikiLook; readonly letters?: Letters }, bible: RuleBook, examples: readonly AnyExample[], noExample: ReadonlyMap<number, NoExample> = new Map()): Model {
  const { wiki, art } = source;
  const leftOut = source.lastAct === "left out" ? leftOutOf(source.game) : null;
  const game = metGame(leftOut === null ? source.game : shownGame(source.game, leftOut), source.own);
  // A wiki that leaves its last act out holds nothing of it to fold.
  const from = leftOut === null ? foldsFrom(source.game, source.foldsFrom) : (source.foldsFrom ?? Infinity);
  const own = leftOut === null || source.own.runParts === undefined ? source.own : { ...source.own, runParts: source.own.runParts.filter((p) => p.act !== leftOut.act) };
  const terms = compileTerms(wiki.terms, wiki.title);
  const tiers = enemyTiers(game);
  // An example is played on the whole game, a left-out fight's told with its foe unnamed.
  const unnamed = source.exampleStyle?.unnamed === true ? leftOutOf(source.game) : leftOut;
  const views = examples.map((e) => viewExample(source.game, e, source.exampleWords ?? null, source.exampleStyle ?? {}, unnamed));
  const covers = new Map<number, string[]>();
  for (const e of examples) for (const n of e.teaches) covers.set(n, [...(covers.get(n) ?? []), e.id]);
  const tc = textCtx(game);
  // A card a favor is thrown as is no card of a deck: people.html tells what each does. One no run is offered is kept for the
  // runs saved with it, and nobody can find it.
  const cards = Object.values(game.content.cards).filter((c) => isOffered(game, c.id)).filter((c) => c.type === "junk" || c.favor !== true).map((c) => cardFacts(game, art, terms, c, source.own.cardType));
  const relics = Object.values(game.content.relics).map((r) => {
    const text = relicText(tc, r);
    return { def: r, slug: slugOf(r.id), text, terms: termsIn(terms, text), art: art.relic(r.id) };
  });
  const enemies = Object.values(game.content.enemies).map((e) => enemyFacts(game, art, terms, tiers.get(e.id) ?? new Set(), e, from, own.lines.called));
  const cases = caseFacts(game, own);
  const people = peopleFacts(game, wiki, art);
  const flags = flagFacts(game, own);
  const shades: Record<string, string> = {};
  for (const e of enemies) if (e.look.shade !== null) shades[`shade-${e.slug}`] = shadeFilter(`shade-${e.slug}`, e.look.shade.color, e.look.shade.k);
  // Longer names first, so "Little Black Book" wins over a shorter name inside it.
  const named: Entity[] = [
    ...cards.map((c) => ({ key: `c:${c.slug}`, name: c.def.name, path: `cards/${c.slug}.html`, matchers: entityMatchers(c.def.name, false) })),
    ...relics.map((r) => ({ key: `r:${r.slug}`, name: r.def.name, path: `relics/${r.slug}.html`, matchers: entityMatchers(r.def.name, false) })),
    ...enemies.map((e) => ({ key: `e:${e.slug}`, name: e.def.name, path: `enemies/${e.slug}.html`, matchers: entityMatchers(e.def.name, true) })),
    // A case is named in a sentence as a place ("the Ashworth study"); two cases of one name are linked by neither.
    ...cases.filter((c) => cases.filter((x) => x.def.name === c.def.name).length === 1).map((c) => ({ key: `k:${c.slug}`, name: c.def.name, path: `cases/${c.slug}.html`, matchers: entityMatchers(c.def.name, false, true) })),
    // A person named by what they are ("The landlady") is not linked: "the landlady" in a sentence may be anyone's.
    ...people.filter((p) => !/^The [a-z]/.test(p.name)).map((p) => ({ key: `p:${p.slug}`, name: p.name, path: `people.html#${p.slug}`, matchers: [p.name, ...p.also].flatMap((n) => entityMatchers(n, false)) })),
    // A foe's move of two words or more is a name, never a term's word (W1 r1 p1, looker-rules F15: "Face In" said no face).
    ...moveNames(game).map((name) => ({ key: `m:${slugOf(name)}`, name, path: "", matchers: entityMatchers(name, false) })),
    ...flags.flatMap((f) => {
      const held = heldThing(f.meaning);
      return held === null ? [] : [{ key: `f:${f.slug}`, name: held, path: `flags.html#flag-${f.slug}`, matchers: entityMatchers(held, false) }];
    }),
  ].sort((x, y) => y.name.length - x.name.length);
  // The game's own title, should a card, relic or person share its name, is the game wherever a sentence says it, but in
  // a card's or a relic's own text (`playEntities`).
  const entities = named.filter((e) => e.name !== wiki.title);
  return {
    game,
    leftOut,
    foldsFrom: from,
    look: source.look ?? null,
    letters: source.letters ?? null,
    comesBack: source.comesBack ?? null,
    wiki,
    art,
    own,
    book: playerBook(bible, wiki),
    terms,
    cards,
    relics,
    enemies,
    intentIcons: own.foe === undefined ? intentIcons(art, terms, enemies) : [],
    shades,
    people,
    examples: views,
    covers,
    noExample,
    cases,
    flags,
    acts: game.content.acts.map((a) => a.act),
    entities,
    playEntities: named,
  };
}
