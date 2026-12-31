// Every page of the wiki, as [path, html]. Rule text is the player's (the
// game's wiki data); card, relic and intent text is the engine's; enemy
// behaviour comes from behaviour.ts; example captions from the examples'
// checks. Headings, labels and navigation are the only words written here; a
// line that tells how a game's run works is the game's own (own.ts), and a
// fight, health and a card that stays in play are named by its words table.

import type { CardId, EnemyDef, FavorDef } from "@yard/core";
import { RACK, andList, cardDef, cardTextAt, caseSlots, hasEnergyPool, mechFoeBody, orList, pluralOf, relicWord, wordsOf } from "@yard/core";
import { firstMet } from "../ask.ts";
import type { Part, Sentence } from "../behaviour.ts";
import { besides, foeHealth, healthBy, plainSentence, sameOnHard, traitLines } from "../behaviour.ts";
import type { CaseFacts, FlagFacts, FlagLine } from "../cases.ts";
import { foesOf, hasSteps, healthSaid, kitKinds, onMap, tierSaid } from "../cases.ts";
import type { CheckResult } from "../checks.ts";
import type { ExampleView } from "../examples.ts";
import type { Term } from "../glossary.ts";
import { familiarLine, slugOf, termAnchor, termPath } from "../glossary.ts";
import type { CardFacts, EnemyFacts, IntentIcon, Model, PersonFacts, RelicFacts } from "../model.ts";
import { RARITY_ORDER, relicRarity } from "../model.ts";
import type { Cite, OwnPart, OwnSign, OwnStop } from "../own.ts";
import { heldApart, placed } from "../own.ts";
import type { Question } from "../registry.ts";
import { pageOf } from "../registry.ts";
import type { Manual } from "../manual.ts";
import { chances } from "../plan/chance.ts";
import { PLAN_CSS } from "../plan/look.ts";
import { upgradeWord } from "../plan/core-words.ts";
import { said } from "../plan/met.ts";
import { endWord, planBody } from "../plan/page.ts";
import type { RunPlan, Thing } from "../plan/plan.ts";
import { PLAN_WORDS, actWord, foesSaid, ledeOf, percent } from "../plan/words.ts";
import type { Rule } from "../rules.ts";
import { rulesInForce, rulesTold } from "../manual.ts";
import { flagParts } from "../flag-words.ts";
import type { Credits } from "../../../protocol/src/credits.ts";
import type { Entity, PageSpec, RichOpts, Site } from "./html.ts";
import { a, dressOf, entityMatchers, esc, glyph, hookHtml, page as frame, picture, rel, rich, rulePath, sectionPath, spoiler, table, withSprite } from "./html.ts";
import { cap, cardFace, cardPath, chipGlyph, chipsHtml, enemyPath, enemyPicture, enemyTile, foeKind, hpSaid, intentIconPath, personTile, rarityCorner, rarityName, relicMedal, relicPath, ro, roPlay, symbolChips, upgradeShows } from "./faces.ts";

/** t title, k kind, u path from the root, x the snippet shown, m more words to match, f the only words it is found by (an old name: what looks for the new one finds the thing itself). */
export type SearchEntry = { readonly t: string; readonly k: string; readonly u: string; readonly x: string; readonly m?: string; readonly f?: string };

export type Pages = { readonly files: Map<string, string>; readonly search: SearchEntry[] };

const plain = (s: string) => s.replace(/\*\*/g, "");

let SITE: Site = { title: "", tagline: "", nav: [] };
/** The sentence on the page of each thing based on a credited work, by the thing's id (buildPages' `basedOn`), when the wiki has a credits page. */
let BASED_ON: Readonly<Record<string, BasedOn>> = {};
const page = (p: PageSpec) => frame(SITE, p);

// ---------------------------------------------------------------------------
// Rules

function examplePath(e: ExampleView): string {
  return `examples/${slugOf(e.example.id)}.html`;
}

/**
 * An example's title where its fight is of an act folded away: the rules it shows, not its words (W1 r1 p1, looker-rules
 * F22: four entries read only "Act 3 example").
 */
function spoilerTitle(v: ExampleView): string {
  const ns = v.example.teaches;
  return ns.length === 0 ? `Act ${v.act} example` : `Act ${v.act} example of rule${ns.length === 1 ? "" : "s"} ${andList(ns.map(String))}`;
}

const exampleTitle = (v: ExampleView): string => (folded(v.act) ? spoilerTitle(v) : v.example.title);

/** The questions a page answers, each with its answer; "" for none. */
function askedList(model: Model, from: string, answered: readonly Question[], self?: string): string {
  return answered.length === 0 ? "" : `<dl class="gl-asked">${answered.map((x) => `<dt>${rich(x.q, ro(model, from, self))}</dt><dd>${rich(x.a, ro(model, from, self))}</dd>`).join("")}</dl>`;
}

/** The questions of a page that is no term's, by its id (own.ts `pageQuestions`), under a heading where the page has room for one. */
function askedOf(model: Model, from: string, page: string, self?: string, heading = ""): string {
  const list = askedList(model, from, model.own.pageQuestions?.[page] ?? [], self);
  return list === "" ? "" : `${heading === "" ? "" : `\n<h2>${esc(heading)}</h2>`}${list}`;
}

function ruleBlock(model: Model, from: string, r: Rule, self?: string, idPrefix = ""): string {
  const { open: told, held } = heldApart(model.own, r);
  const order = r.order ? '<span class="badge badge-order" title="It fixes what happens first">Timing</span>' : "";
  const all = (model.covers.get(r.n) ?? []).map((id) => model.examples.find((e) => e.example.id === id)).filter((v): v is ExampleView => v !== undefined);
  // A rule shown only in the fights of an act folded away links that example by the rule, its title folded on its page
  // (W1 r1 p1, looker-rules F22: rule 4 had no "See it played").
  const open = all.filter((v) => !folded(v.act));
  const shown = open.length === 0 ? all.slice(0, 1) : open;
  // A rule's questions stand by it in its section, and not where the manual quotes it again.
  const asked = r.id === undefined || from !== sectionPath(model.book, r.section) ? "" : askedOf(model, from, `u:${r.id}`);
  const see = shown.length === 0 ? "" : `<span class="rule-see">See it played: ${shown.slice(0, 2).map((v) => a(from, examplePath(v), esc(folded(v.act) ? `an Act ${v.act} example` : v.example.title))).join("; ")}</span>`;
  return `<li class="rule${r.order ? " rule-order" : ""}" id="${idPrefix}rule-${r.n}"><span class="rule-n">${r.n}</span><div class="rule-body">${told === "" ? "" : `<p>${order} ${rich(told, ro(model, from, self))}</p>`}${held === "" || from === "manual.html" ? "" : spoiler("It tells of the game’s end.", `<p>${rich(held, ro(model, from, self))}</p>`)}${see === "" ? "" : `<p class="rule-meta">${see}</p>`}${asked}</div></li>`;
}

function inForce(model: Model, ns: readonly number[]): Rule[] {
  const live = new Set(rulesInForce(model).map((r) => r.n));
  return ns.filter((n) => live.has(n)).map((n) => model.book.rules.find((r) => r.n === n)!);
}

function ruleList(model: Model, from: string, ns: readonly number[], self?: string, idPrefix = ""): string {
  return `<ol class="rules">${inForce(model, ns).map((r) => ruleBlock(model, from, r, self, idPrefix)).join("\n")}</ol>`;
}

function ruleRefs(model: Model, from: string, ns: readonly number[]): string {
  return inForce(model, ns).map((r) => a(from, rulePath(model.book, r.n), String(r.n), "rule-ref")).join(", ");
}

/** "Rule" over one rule's number, "Rules" over more (W1 r2, looker-first-timer 7: "Rules 4" named one rule). */
const rulesWord = (model: Model, ns: readonly number[]): string => (inForce(model, ns).length === 1 ? "Rule" : "Rules");

/** The rules a game's own line cites, from the page at `from`. */
function cite(model: Model, from: string): Cite {
  return { rule: (n) => a(from, rulePath(model.book, n), `rule ${n}`, "rule-ref"), refs: (ns) => ruleRefs(model, from, ns) };
}

/** A fight as the game names it, with a capital, and several. */
const fightWord = (model: Model): string => wordsOf(model.game).fight;
const fights = (model: Model): string => `${fightWord(model)}s`;
const Fights = (model: Model): string => cap(fights(model));
/** A relic as the game names it (Words.relic: the third game's "trophy"), one and several (W1 r1, looker-screen 9). */
const relicOne = (model: Model): string => relicWord(wordsOf(model.game));
const relicsWord = (model: Model): string => pluralOf(relicOne(model));
const Relics = (model: Model): string => cap(relicsWord(model));

/** What a card made better is, inside a sentence, as the game says it (core Words.upgrade): "upgraded", "practised". */
const upgraded = (model: Model): string => upgradeWord(model.game).done.toLowerCase();
/** Whether the game has a word of its own for it. */
const ownUpgrade = (model: Model): boolean => upgraded(model) !== "upgraded";
/** The tab on a card's face that shows it made better. */
const upTab = (model: Model): string => `<button type="button" class="up-tab" aria-pressed="false" title="${esc(cap(upgraded(model)))}">+</button>`;

/** A game's own parts on a page (own.ts `OwnPart`): each a heading and its sentences, its words linked. */
function partsOf(model: Model, from: string, parts: readonly OwnPart[]): string {
  return parts.map((p) => `\n<h2>${esc(p.title)}</h2>\n${signsOf(p.signs ?? [])}${p.lines.map((l) => `<p>${rich(l, ro(model, from))}</p>`).join("")}${paintedOf(p.painted ?? [])}`).join("");
}

/** A part's paintings, each whole and with its caption. */
function paintedOf(painted: NonNullable<OwnPart["painted"]>): string {
  if (painted.length === 0) return "";
  return `<div class="paintings">${painted.map((p) => `<figure>${picture(p.art, p.says, "pic-painting")}<figcaption>${esc(p.says)}</figcaption></figure>`).join("")}</div>`;
}

/** The pictures of a part, each with its number and what it says. */
function signsOf(signs: readonly OwnSign[]): string {
  if (signs.length === 0) return "";
  return `<ul class="own-signs">${signs.map((s) => `<li><span class="own-sign">${s.glyphs.map((g) => glyph(g)).join("")}${s.n === "" ? "" : `<b>${esc(s.n)}</b>`}</span> ${esc(s.says)}</li>`).join("")}</ul>`;
}

/** A foe's traits as a part of its page; none for a foe with none. */
function traitsPart(model: Model, d: EnemyDef): readonly OwnPart[] {
  const lines = traitLines(model.game, d);
  return lines.length === 0 ? [] : [{ title: "Traits", lines }];
}

/** A foe's health as the game names it, as a heading: "HP", or the game's word with a capital (cases.ts `healthSaid`). */
function healthHead(model: Model): string {
  const w = healthSaid(model.game);
  return w === w.toUpperCase() ? w : cap(w);
}

/** Whether any card carries a symbol: the cards of a game with none show no Symbols. */
const carriesSymbols = (model: Model): boolean => model.cards.some((c) => c.symbols.length > 0);

function rulesSectionPage(model: Model, sectionId: string): string {
  const s = model.book.sections.find((x) => x.id === sectionId)!;
  const from = sectionPath(model.book, s.id);
  const defined = model.terms.filter((t) => !heldTerm(model, t) && t.rules.some((n) => s.rules.includes(n)) && s.rules.includes(t.rules[0]!));
  const i = model.book.sections.indexOf(s);
  const prev = model.book.sections[i - 1];
  const next = model.book.sections[i + 1];
  const terms = defined.length === 0 ? "" : `<p class="chips-line">${defined.map((t) => termChip(model, from, t)).join(" ")}</p>`;
  const body = `${terms}
${s.rules.map((n) => model.own.ruleTables[n]?.(model) ?? "").join("")}
${ruleList(model, from, s.rules)}
<nav class="pager">${prev === undefined ? "<span></span>" : a(from, sectionPath(model.book, prev.id), `← ${esc(prev.title)}`)}${next === undefined ? "<span></span>" : a(from, sectionPath(model.book, next.id), `${esc(next.title)} →`)}</nav>`;
  return page({ path: from, title: s.title, kind: "Rules", crumbs: [["index.html", "Wiki"], ["rules/index.html", "Rules"]], body });
}

function rulesIndex(model: Model): string {
  const from = "rules/index.html";
  const items = model.book.sections
    .map((s) => {
      const n = inForce(model, s.rules).length;
      return `<li>${a(from, sectionPath(model.book, s.id), esc(s.title))} <span class="muted small">${n} ${n === 1 ? "rule" : "rules"}</span></li>`;
    })
    .join("");
  return page({
    path: from,
    title: "Rules",
    crumbs: [["index.html", "Wiki"]],
    // The order of play is linked only where some rule is one of it (a game's modules may mark none).
    lede: `New here? Read the ${a(from, "differ.html", "quick start")}.${hasOrder(model) ? ` For <span class="badge badge-order">Timing</span> questions, check the ${a(from, "order.html", "order of play")}.` : ""}`,
    // One section is no list to choose from: its rules stand here.
    body: model.book.sections.length === 1 ? ruleList(model, from, model.book.sections[0]!.rules) : `<ol class="toc">${items}</ol>`,
  });
}

/** Whether any rule is one of the order of play, so the wiki has a page of them. */
const hasOrder = (model: Model): boolean => model.book.rules.some((r) => r.order);

function orderPage(model: Model): string {
  const from = "order.html";
  return page({ path: from, title: "Order of play", crumbs: [["index.html", "Wiki"], ["rules/index.html", "Rules"]], body: ruleList(model, from, model.book.rules.filter((r) => r.order).map((r) => r.n)) });
}

// ---------------------------------------------------------------------------
// The glossary

function termChip(model: Model, from: string, t: Term): string {
  return a(from, termPath(t), `${t.glyph === undefined ? "" : glyph(t.glyph)}${esc(t.name)}`, `chip kw-${dressOf(t, t.glyph ?? null)}`, ` data-tip="t:${esc(t.id)}"`);
}

const KIND_TITLE: Readonly<Record<Term["kind"], string>> = { status: "Statuses", symbol: "Symbols", keyword: "Keywords on cards", term: "Terms" };
const KIND_ONE: Readonly<Record<Term["kind"], string>> = { status: "Status", symbol: "Symbol", keyword: "Keyword", term: "Term" };

/**
 * The legend of the rarity corners every card face prints (the owner, 2026-12-06, BRIEF 5.14: "card rarity should have a
 * visual indication").
 */
function rarityLegend(model: Model, from: string): string {
  const ink = model.look?.rarity;
  return `<section class="gl-group" id="rarity"><h2>Rarity</h2>
<p>Every card face shows its rarity in its top right corner and its frame.${model.own.lines.rarity(cite(model, from))}</p>
<dl class="glossary rarity-legend">
<dt><span class="rarity-sample" data-rarity="common"></span>Common, starter, Junk</dt><dd>No corner; the card's own frame.</dd>
<dt><span class="rarity-sample" data-rarity="uncommon">${rarityCorner(model, "uncommon")}</span>Uncommon</dt><dd>${ink === undefined ? "A small pale blue corner with a diamond, and a blue frame." : `A small ${ink.uncommon.name} corner with a diamond, and a ${ink.uncommon.name} frame.`}</dd>
<dt><span class="rarity-sample" data-rarity="rare">${rarityCorner(model, "rare")}</span>Rare</dt><dd>${ink === undefined ? "A large gold corner with a star, and a gold frame." : `A large ${ink.rare.name} corner with a star, and a ${ink.rare.name} frame.`} Offered seldom.</dd>
</dl></section>`;
}

/** Whether a term gives the game's end away (own.ts `WikiOwn.held`). */
const heldTerm = (model: Model, t: Term): boolean => model.own.held?.terms?.includes(t.id) === true;

function glossaryPage(model: Model): string {
  const from = "glossary.html";
  const entry = (t: Term) => {
    const cards = model.cards.filter((c) => c.terms.includes(t)).length;
    const fam = t.familiar === null ? "" : `<span class="fam">Familiar as <strong>${esc(t.familiar.name)}</strong>: ${esc(t.familiar.line)}.</span>`;
    const more = [
      t.rules.length === 0 ? "" : `${rulesWord(model, t.rules)} ${ruleRefs(model, from, t.rules)}`,
      cards === 0 ? "" : a(from, `cards/index.html?kw=${t.id}`, `${cards} card${cards === 1 ? "" : "s"} with it`),
    ].filter((x) => x !== "");
    // The mechanic's page, where the game's terms give one (own.ts `termPages`): its lines past the popout's own line.
    const page = (model.own.termPages?.[t.id] ?? []).filter((l) => l !== t.short);
    const lines = page.length === 0 ? "" : `<ul class="gl-page">${page.map((l) => `<li>${rich(l, ro(model, from, t.id))}</li>`).join("")}</ul>`;
    const asked = askedList(model, from, model.own.termQuestions?.[t.id] ?? [], t.id);
    return `<div class="gl-entry" id="${termAnchor(t)}"><dt>${t.glyph === undefined ? "" : glyph(t.glyph, "g gl-g")}<span class="gl-name">${esc(t.name)}</span> <span class="gl-kind">${KIND_ONE[t.kind]}</span></dt><dd><p>${rich(t.short, ro(model, from, t.id))}</p>${lines}${asked}<p class="gl-meta">${fam}${more.length === 0 ? "" : ` <span class="gl-more">${more.join(" · ")}</span>`}</p></dd></div>`;
  };
  // A kind with no term is no group and no jump (W1 r1, looker-screen 14: "Symbols" headed nothing).
  const kinds: Term["kind"][] = (["status", "symbol", "keyword", "term"] as const).filter((k) => model.terms.some((t) => t.kind === k));
  const stops = model.own.stops ?? [];
  const jump = [...kinds.map((k) => `<a href="#${k}">${KIND_TITLE[k]}</a>`), '<a href="#rarity">Rarity</a>', ...(model.own.foe !== undefined ? [] : ['<a href="#intents">Intent icons</a>']), ...(stops.length === 0 ? [] : ['<a href="#stops">Map stops</a>'])].join(" · ");
  const groups = kinds
    .map((k) => {
      const list = model.terms.filter((t) => t.kind === k && !heldTerm(model, t));
      const held = model.terms.filter((t) => t.kind === k && heldTerm(model, t));
      const sorted = k === "symbol" ? list : [...list].sort((x, y) => x.name.localeCompare(y.name));
      return `<section class="gl-group" id="${k}"><h2>${KIND_TITLE[k]}</h2><dl class="glossary">${sorted.map(entry).join("\n")}</dl>${held.map((t) => spoiler("It tells of the game’s end.", `<dl class="glossary">${entry(t)}</dl>`)).join("\n")}</section>`;
    })
    .join("\n");
  return page({
    path: from,
    title: "Glossary",
    crumbs: [["index.html", "Wiki"]],
    // The held tip is the shared tooltip's (assets.ts): the lede says how to hold one (W1 r1, looker-screen 4).
    lede: "Hover or long-press an underlined term for its definition. Right-click one to hold it open and read the terms inside it.",
    body: `<p class="jump">${jump}</p>${groups}\n${rarityLegend(model, from)}${model.own.foe !== undefined ? "" : `\n${intentKey(model, from)}`}${stops.length === 0 ? "" : `\n${stopKey(model, from, stops)}`}`,
  });
}

/** Where a map stop's entry stands in the glossary. */
const stopPath = (s: OwnStop): string => `glossary.html#stop-${s.id}`;

/** The key to the map's stops: each kind with what it holds or offers (own.ts `stops`). */
function stopKey(model: Model, from: string, stops: readonly OwnStop[]): string {
  const entry = (s: OwnStop) => `<div class="gl-entry" id="stop-${esc(s.id)}"><dt><span class="gl-name">${esc(s.name)}</span> <span class="gl-kind">Map stop</span></dt><dd><p>${rich(s.line, ro(model, from))}</p></dd></div>`;
  return `<section class="gl-group" id="stops"><h2>Map stops</h2><dl class="glossary">${stops.map(entry).join("\n")}</dl></section>`;
}

/** The map's stops as things a sentence links: each by the words the basics name it, to its entry with its tooltip. */
function stopEntities(model: Model): Entity[] {
  const e = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (model.own.stops ?? []).map((s) => ({ key: `s:${s.id}`, name: s.name, path: stopPath(s), matchers: s.said.map((w) => new RegExp(`\\b${e(w)}\\b`, "g")) }));
}

/** The key to the intent chips: every icon an enemy's intent shows, but a status's, with its meaning and who shows it. */
function intentKey(model: Model, from: string): string {
  const entry = (i: IntentIcon) => {
    const shown = i.enemies.filter((e) => !e.spoiler).length;
    const who = shown === 0 ? "" : ` <span class="gl-more">${a(from, `enemies/index.html?icon=${i.glyph}`, `${shown} ${shown === 1 ? "enemy shows" : "enemies show"} it`)}</span>`;
    return `<div class="gl-entry" id="${esc(intentIconPath(i.glyph).split("#")[1]!)}"><dt><span class="chip chip-${i.family} gl-chip">${chipGlyph(model, i.glyph, i.name, true)}</span><span class="gl-name">${esc(i.name)}</span> <span class="gl-kind">Intent icon</span></dt><dd><p>${rich(i.line, ro(model, from))}</p><p class="gl-meta">${who}</p></dd></div>`;
  };
  return `<section class="gl-group" id="intents"><h2>Intent icons</h2><p class="small">What an enemy${model.cases.some((c) => c.scene.behaviour !== null) ? " or the Scene" : ""} will do, as its chip shows it, the number beside the icon.${model.terms.some((t) => t.kind === "status" && t.glyph !== undefined) ? " A status on a chip is the status's own icon, above." : ""}</p><dl class="glossary">${model.intentIcons.map(entry).join("\n")}</dl></section>`;
}

// ---------------------------------------------------------------------------
// How this game differs

function differPage(model: Model): string {
  const from = "differ.html";
  const d = model.wiki.differ;
  // The basics name the map's stops, each linked with its tooltip (own.ts `stops`).
  const basics: RichOpts = { ...ro(model, from), entities: [...model.entities, ...stopEntities(model)] };
  const standard = d.standard.map((s) => `<li>${rich(s, basics)}</li>`).join("");
  const items = d.different
    .map((x, i) => `<section class="diff" id="d-${slugOf(x.title)}"><h3><span class="diff-n">${i + 1}</span>${esc(x.title)}</h3><p>${rich(x.text, ro(model, from))}</p>${x.rules.length === 0 ? "" : `<p class="diff-rules">${rulesWord(model, x.rules)} ${ruleRefs(model, from, x.rules)}</p>`}</section>`)
    .join("\n");
  return page({
    path: from,
    title: "Quick start",
    crumbs: [["index.html", "Wiki"]],
    lede: rich(model.own.lines.quickStart ?? d.lede, ro(model, from)),
    body: `<h2>The basics</h2><ul class="standard">${standard}</ul><h2>What’s different</h2><div class="diffs">${items}</div>`,
  });
}

// ---------------------------------------------------------------------------
// Cards

/** The symbols the card filter offers: the game's, else those its cards carry. */
function symbolOrder(model: Model): readonly string[] {
  return model.own.symbols.length > 0 ? model.own.symbols : [...new Set(model.cards.flatMap((c) => c.symbols))];
}

/** A deck's name: the game's, else its id with a capital. */
const deckName = (model: Model, id: string): string => model.own.deckNames[id] ?? cap(id);

/**
 * Whether the game's cards come in more than one deck: a game of one deck shows no deck, to filter by or on a card
 * (W1 r1, looker-rules F13: "Deck: Neutral" on every card of the third game). The starting cards are no deck of their
 * own: beside one pool they printed "Deck: Neutral" and "More Neutral cards" again (2026-12-22). Nor are the chassis's
 * marks for a card of no deck and of two (`neutral`, `bridge`), in a game that names no deck and has no other: Pelagic's
 * cards read "Deck: Neutral" (its lead, 2026-12-22).
 */
function manyDecks(model: Model): boolean {
  const decks = new Set(model.cards.flatMap((c) => (c.def.type === "junk" || c.def.archetype === "starter" ? [] : [c.def.archetype])));
  return decks.size > 1 && [...decks].some((d) => (d !== "neutral" && d !== "bridge") || model.own.deckNames[d] !== undefined);
}

/** Whether the game's module heads its cards (model.ts `CardFacts.head`): the chassis's types then say nothing, and the gallery neither filters nor sorts by them. */
const headed = (model: Model): boolean => model.cards.some((c) => c.head !== null);

function cardItem(model: Model, from: string, c: CardFacts): string {
  const d = c.def;
  const attrs = {
    "data-name": d.name.toLowerCase(),
    "data-text": `${c.head ?? ""} ${c.text} ${c.upgraded ?? ""}`.trim().toLowerCase(),
    "data-type": c.typeName,
    "data-cost": c.cost === null ? "x" : String(c.cost),
    "data-rarity": d.rarity,
    "data-rank": String(RARITY_ORDER.indexOf(d.rarity)),
    "data-deck": d.type === "junk" ? "junk" : d.archetype,
    "data-sym": c.symbols.join(" "),
    "data-kw": c.terms.map((t) => t.id).join(" "),
  };
  const at = Object.entries(attrs)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join("");
  const up = upgradeShows(c) ? cardFace(model, from, c, true, true) : "";
  const tab = up === "" ? "" : upTab(model);
  return `<li class="g-item"${at}><div class="faces${up === "" ? "" : " has-up"}">${cardFace(model, from, c, false, true)}${up}${tab}</div></li>`;
}

function select(name: string, label: string, options: readonly (readonly [string, string])[]): string {
  return `<label class="f">${esc(label)} <select data-f="${name}"><option value="">All</option>${options.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select></label>`;
}

function sortSelect(options: readonly (readonly [string, string])[]): string {
  return `<label class="f">Sort <select data-sort>${options.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select></label>`;
}

/** The kinds of card there are by name, in the chassis's order of the types they are of. */
const typesOf = (cards: readonly CardFacts[]): readonly string[] => [...new Set((["attack", "skill", "habit", "junk"] as const).flatMap((t) => cards.filter((c) => c.def.type === t)).map((c) => c.typeName))];

function cardsIndex(model: Model): string {
  const from = "cards/index.html";
  const sorted = [...model.cards].sort((x, y) => RARITY_ORDER.indexOf(x.def.rarity) - RARITY_ORDER.indexOf(y.def.rarity) || x.def.name.localeCompare(y.def.name));
  const decks = [...new Set(sorted.map((c) => (c.def.type === "junk" ? "junk" : c.def.archetype)))];
  const costs = [...new Set(sorted.flatMap((c) => (c.cost === null ? [] : [c.cost])))].sort((x, y) => x - y);
  // A game with no energy pool has no cost to filter or sort by (X4c).
  const pool = hasEnergyPool(model.game);
  const rarities = RARITY_ORDER.filter((r) => sorted.some((c) => c.def.rarity === r));
  const kws = model.terms.filter((t) => model.cards.some((c) => c.terms.includes(t))).sort((x, y) => x.name.localeCompare(y.name));
  const controls = `<form class="filters folded" data-gallery-for="cards" onsubmit="return false">
<button type="button" class="fold" aria-expanded="false">Filter and sort</button>
<label class="f f-q">Find <input type="search" data-f="q" placeholder="name or text"></label>
${manyDecks(model) ? `${select("deck", "Deck", decks.map((d) => [d, deckName(model, d)]))}\n` : ""}${headed(model) ? "" : select("type", "Type", typesOf(sorted).map((t) => [t, t]))}
${pool ? select("cost", "Cost", costs.map((c) => [String(c), String(c)])) : ""}
${symbolOrder(model).length === 0 ? "" : `${select("sym", "Symbol", symbolOrder(model).map((s) => [s, cap(s)]))}\n`}${select("rarity", "Rarity", rarities.map((r) => [r, cap(r)]))}
${select("kw", "Keyword", kws.map((t) => [t.id, t.name]))}
${sortSelect([["rank", "Rarity"], ["name", "Name"], ...(pool ? ([["cost", "Cost"]] as const) : []), ...(headed(model) ? [] : ([["type", "Type"]] as const)), ...(manyDecks(model) ? ([["deck", "Deck"]] as const) : [])])}
<label class="f f-check"><input type="checkbox" data-upgraded> ${cap(upgraded(model))}</label>
<output class="count" data-count></output>
</form>`;
  const body = `${controls}<ul class="gallery cards-grid" id="cards">${sorted.map((c) => cardItem(model, from, c)).join("\n")}</ul>`;
  const starter = model.game.content.starterDeck.length === 0 ? "" : ` ${a(from, STARTER_PATH, "The starter deck")} shows the cards every run starts with.`;
  return page({ path: from, title: "Cards", crumbs: [["index.html", "Wiki"]], body, wide: true, lede: `${ownUpgrade(model) ? `Select + to see one card ${upgraded(model)}, or tick ${cap(upgraded(model))} to see them all.` : "Select + to preview one upgrade or Upgraded to see them all."}${starter}${model.own.lines.cards}` });
}

/** The starter deck's page. */
export const STARTER_PATH = "starter.html";

/**
 * The cards a run's first choice offers (content `FirstChoice`), as the starter deck's page says them: when it comes, how
 * many it offers, which cards it offers them from, and the partners each may come with; none for a game whose run opens
 * on no choice of cards.
 */
function firstChoiceLine(model: Model): string[] {
  const first = model.game.content.firstChoice;
  const nameOf = (id: CardId): string[] => [model.game.content.cards[id]?.name ?? []].flat();
  const cards = first?.cards ?? [];
  const names = cards.flatMap(nameOf);
  if (first === undefined || names.length === 0) return [];
  const fight = wordsOf(model.game).fight;
  const when = first.at === "start" ? `Before the first ${fight}` : `After the first ${fight} is won`;
  const offered = first.draw === undefined || first.draw >= names.length ? "these cards" : `${first.draw} of these cards`;
  const line = `${when}, you are offered ${offered} and may add one to your deck: ${andList(names)}.`;
  const pairs = cards.flatMap((id) => {
    const partners = (first.partners?.[id] ?? []).flatMap((p) => nameOf(p.card));
    return partners.length === 0 ? [] : [`${nameOf(id).join("")} with ${orList(partners)}`];
  });
  if (pairs.length === 0) return [line];
  return [line, `Each comes with a partner, and you add both: ${pairs.join("; ")}.`];
}

/**
 * The starter deck (L112; W1 r2, looker-screen 11: it was a manual section and a rarity, with no page that showed its
 * cards): each card with its copies and both faces, what no reward offers, what the shop keeps, what Hard adds, and for
 * each card how many cards of the whole pool share each of its keywords, linked to the gallery that shows them.
 */
function starterPage(model: Model): string {
  const from = STARTER_PATH;
  const content = model.game.content;
  const copies = new Map<string, number>();
  for (const id of content.starterDeck) copies.set(id, (copies.get(id) ?? 0) + 1);
  const cards = [...copies].flatMap(([id, n]) => {
    const c = model.cards.find((x) => x.def.id === id);
    return c === undefined ? [] : [[c, n] as const];
  });
  const items = cards
    .map(([c, n]) => {
      const up = upgradeShows(c) ? cardFace(model, from, c, true, true) : "";
      const tab = up === "" ? "" : upTab(model);
      const kin = c.terms.map((t) => {
        const many = model.cards.filter((x) => x.terms.includes(t)).length;
        return `${termChip(model, from, t)} ${a(from, `cards/index.html?kw=${t.id}`, `${many} card${many === 1 ? "" : "s"} with it`)}`;
      });
      return `<li class="starter-card"><p class="copies">${n} ${n === 1 ? "copy" : "copies"}</p><div class="faces${up === "" ? "" : " has-up"}">${cardFace(model, from, c, false, true)}${up}${tab}</div>${kin.length === 0 ? "" : `<p class="small">${kin.join("<br>")}</p>`}</li>`;
    })
    .join("\n");
  const rarities = Object.keys(content.economy.offerOdds.normal);
  const kept = cards.filter(([c]) => "kept" in c.def && c.def.kept === true).map(([c]) => c.def.name);
  const junk = content.cards[content.hardJunk]?.name;
  const lines = [
    ...firstChoiceLine(model),
    `A card reward never offers a starter card: it offers ${andList(rarities)} cards.`,
    ...(kept.length === 0 ? [] : [`The shop never takes the last ${andList(kept)} out of your deck.`]),
    ...(junk === undefined ? [] : [`On Hard the deck also holds ${junk}.`]),
  ];
  const body = `<ul class="gallery cards-grid starter-grid">${items}</ul>\n${lines.map((l) => `<p>${rich(l, ro(model, from))}</p>`).join("")}${seeAlso(from, [...(cards.some(([c]) => c.def.rarity === "starter") ? ([["cards/index.html?rarity=starter", "the starter cards in the gallery"]] as const) : []), ["cards/index.html", "every card"]])}`;
  return page({ path: from, title: "The starter deck", crumbs: [["index.html", "Wiki"], ["cards/index.html", "Cards"]], wide: true, lede: `Every run starts with these ${content.starterDeck.length} cards.`, body });
}

/** What a card's page is headed as, and what a search says it is: "Attack card", or a card alone where its module heads it. */
const cardKind = (c: CardFacts): string => (c.head === null ? `${c.typeName} card` : "Card");

/** A card's head with its rule words linked: "4 Glow Glow, 2/5 follower". */
const headHtml = (model: Model, from: string, head: string): string => rich(head, roPlay(model, from));

/** A card's page. `plan`: what a run of the game gives, where its wiki has that page. */
export function cardPage(model: Model, c: CardFacts, plan?: RunPlan): string {
  const from = cardPath(c);
  const d = c.def;
  const facts: [string, string][] = [
    // A card its module heads says that in place of a type the module has no use of (model.ts `CardFacts.head`).
    c.head === null ? ["Type", termRefOrText(model, from, c.typeName)] : ["Cost and kind", c.upgradedHead === null || c.upgradedHead === c.head ? headHtml(model, from, c.head) : `${headHtml(model, from, c.head)} (${upgraded(model)}: ${headHtml(model, from, c.upgradedHead)})`],
    // A game with no energy pool has no cost to print (X4c).
    ...(hasEnergyPool(model.game) ? ([["Cost", c.cost === null ? "cannot be played" : c.upgradedCost !== c.cost ? `${c.cost} (${upgraded(model)} ${c.upgradedCost})` : String(c.cost)]] as [string, string][]) : []),
    ["Rarity", a(from, "glossary.html#rarity", rarityName(model, d.rarity))],
    ...(d.type === "junk" || !manyDecks(model) ? [] : ([["Deck", a(from, `cards/index.html?deck=${d.archetype}`, esc(deckName(model, d.archetype)))]] as [string, string][])),
    ...(carriesSymbols(model) ? ([["Symbols", c.symbols.length === 0 ? "none" : `<span class="syms-inline">${symbolChips(model, from, c.symbols)}</span>`]] as [string, string][]) : []),
  ];
  const termDefs = c.terms.map((t) => `<dt>${termChip(model, from, t)}</dt><dd>${rich(t.short, ro(model, from, t.id))}</dd>`).join("");
  // A game of one deck strips the cards of the card's rarity, not the whole pool under the deck's name.
  const one = !manyDecks(model);
  const kin = d.type === "junk" ? model.cards.filter((x) => x.def.type === "junk" && x !== c) : model.cards.filter((x) => x.def.type !== "junk" && (one ? x.def.rarity === d.rarity : x.def.archetype === d.archetype) && x !== c);
  const views = model.examples.filter((v) => v.played.has(d.id) && !folded(v.act));
  const body = `<div class="hero">
<div class="card-pair${upgradeShows(c) ? "" : " card-one"}">${cardFace(model, from, c, false, false)}${upgradeShows(c) ? cardFace(model, from, c, true, false) : ""}</div>
<div class="hero-side"><dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>${c.tiers === null || (ownUpgrade(model) && c.tiers.length < 3) || oneTier(c.tiers) ? "" : `
<h2>${esc(model.own.lines.tiers ?? "Tiers")}</h2>${tiersList(model, from, c.tiers)}`}
${termDefs === "" ? "" : `<h2>Keywords</h2><dl class="term-defs">${termDefs}</dl>`}</div>
</div>${askedOf(model, from, pageOf({ kind: "card", id: d.id }), `c:${c.slug}`, "Questions")}
${comesFrom(model, plan, from, `c:${d.id}`) ?? (kin.length === 0 ? "" : `<h2>${d.type === "junk" ? "Other Junk" : one ? `More ${esc(d.rarity)} cards` : `More ${esc(deckName(model, d.archetype))} cards`}</h2><ul class="strip">${kin.map((k) => `<li>${a(from, cardPath(k), `${picture(k.art, "", "pic-thumb")}<span>${esc(k.def.name)}</span>`, "thumb", ` data-tip="c:${esc(k.slug)}"`)}</li>`).join("")}</ul>`)}
${views.length === 0 ? "" : `<h2>Played in an example</h2><ul class="plain">${views.map((v) => `<li>${a(from, examplePath(v), esc(v.example.title))}</li>`).join("")}</ul>`}`;
  return page({ path: from, title: d.name, kind: cardKind(c), crumbs: [["index.html", "Wiki"], ["cards/index.html", "Cards"]], body });
}

/** Whether a card never changes: one name and one text at every tier. Its page said it reads the same "from" its name "to" its name. */
const oneTier = (tiers: NonNullable<CardFacts["tiers"]>): boolean => tiers.every((t) => t.name === tiers[0]?.name && t.text === tiers[0]?.text);

/**
 * A card's words at each tier, or one line where every tier reads the same (W1 r1 p1, looker-screen 4: Temper's page
 * printed one sentence five times). Where a game has its own word for a card made better, once, the two faces say both.
 */
function tiersList(model: Model, from: string, tiers: NonNullable<CardFacts["tiers"]>): string {
  const first = tiers[0];
  const last = tiers.at(-1);
  if (first !== undefined && last !== undefined && tiers.length > 1 && tiers.every((t) => t.text === first.text)) {
    return `<p class="tiers-same">The same words from ${esc(first.name)} to ${esc(last.name)}.</p>`;
  }
  return `<dl class="tiers">${tiers.map((t) => `<dt>${esc(t.name)}</dt><dd>${rich(t.text, roPlay(model, from))}</dd>`).join("")}</dl>`;
}

/** A card type's name as a link to its glossary entry, when the glossary has one. */
function termRefOrText(model: Model, from: string, name: string): string {
  const t = model.terms.find((x) => x.name === name);
  return t === undefined ? esc(name) : termChip(model, from, t);
}

// ---------------------------------------------------------------------------
// Relics

function relicsIndex(model: Model): string {
  const from = "relics/index.html";
  const sorted = [...model.relics].sort((x, y) => RARITY_ORDER.indexOf(x.def.rarity) - RARITY_ORDER.indexOf(y.def.rarity) || x.def.name.localeCompare(y.def.name));
  const rarities = RARITY_ORDER.filter((r) => sorted.some((x) => x.def.rarity === r));
  const kws = model.terms.filter((t) => model.relics.some((r) => r.terms.includes(t))).sort((x, y) => x.name.localeCompare(y.name));
  const controls = `<form class="filters folded" data-gallery-for="relics" onsubmit="return false">
<button type="button" class="fold" aria-expanded="false">Filter and sort</button>
<label class="f f-q">Find <input type="search" data-f="q" placeholder="name or text"></label>
${select("rarity", "Rarity", rarities.map((r) => [r, cap(relicRarity(r))]))}
${select("kw", "Keyword", kws.map((t) => [t.id, t.name]))}
${sortSelect([["rank", "Rarity"], ["name", "Name"]])}
<output class="count" data-count></output>
</form>`;
  const items = sorted
    .map((r) => `<li class="g-item" data-name="${esc(r.def.name.toLowerCase())}" data-text="${esc(r.text.toLowerCase())}" data-rarity="${esc(r.def.rarity)}" data-rank="${RARITY_ORDER.indexOf(r.def.rarity)}" data-kw="${esc(r.terms.map((t) => t.id).join(" "))}">${relicMedal(model, from, r, true)}</li>`)
    .join("\n");
  return page({ path: from, title: Relics(model), crumbs: [["index.html", "Wiki"]], wide: true, lede: `All ${model.relics.length} ${relicsWord(model)}.${model.own.lines.relics}`, body: `${controls}<ul class="gallery relics-grid" id="relics">${items}</ul>` });
}

function relicPage(model: Model, r: RelicFacts, plan?: RunPlan): string {
  const from = relicPath(r);
  const kin = model.relics.filter((x) => x.def.rarity === r.def.rarity && x !== r);
  const termDefs = r.terms.map((t) => `<dt>${termChip(model, from, t)}</dt><dd>${rich(t.short, ro(model, from, t.id))}</dd>`).join("");
  const body = `<div class="hero hero-figure">${picture(r.art, r.def.name, "pic-relic pic-big")}<div class="hero-side"><p class="big-text">${rich(r.text, roPlay(model, from))}</p>
<dl class="facts"><dt>Rarity</dt><dd>${a(from, `relics/index.html?rarity=${r.def.rarity}`, esc(cap(relicRarity(r.def.rarity))))}</dd></dl>
${termDefs === "" ? "" : `<h2>Keywords</h2><dl class="term-defs">${termDefs}</dl>`}</div></div>${askedOf(model, from, pageOf({ kind: "trophy", id: r.def.id }), `r:${r.slug}`, "Questions")}${r.def.line === undefined ? "" : `\n<p>${esc(r.def.line)}</p>`}${basedOnLine(from, r.def.id)}
${comesFrom(model, plan, from, `r:${r.def.id}`) ?? (kin.length === 0 ? "" : `<h2>More ${esc(relicRarity(r.def.rarity))} ${esc(relicsWord(model))}</h2><ul class="strip">${kin.map((k) => `<li>${a(from, relicPath(k), `${picture(k.art, "", "pic-thumb pic-relic")}<span>${esc(k.def.name)}</span>`, "thumb", ` data-tip="r:${esc(k.slug)}"`)}</li>`).join("")}</ul>`)}`;
  return page({ path: from, title: r.def.name, kind: `${cap(relicRarity(r.def.rarity))} ${relicOne(model)}`, crumbs: [["index.html", "Wiki"], ["relics/index.html", Relics(model)]], body });
}

// ---------------------------------------------------------------------------
// Enemies

function partsHtml(model: Model, from: string, parts: readonly Part[]): string {
  // A move's name is a name, not a sentence: its words link no term ("Stare at the Door"; W1 r1, looker-screen 8).
  const said = (p: Exclude<Part, string>): string => (p.intent.startsWith(p.name) ? `${esc(p.name)}${rich(p.intent.slice(p.name.length), ro(model, from))}` : rich(p.intent, ro(model, from)));
  return parts.map((p) => (typeof p === "string" ? rich(p, ro(model, from)) : `<span class="intent">${said(p)}</span>`)).join("");
}

function sentencesHtml(model: Model, from: string, sentences: readonly Sentence[]): string {
  return sentences.map((s) => `<p class="behaviour">${partsHtml(model, from, s)}</p>`).join("");
}

function intentRows(model: Model, from: string, e: EnemyFacts): string {
  // The text repeats the name ("Hooked Pole 10", "Call a Debtor: 1 Debtor arrives"); the row shows the name once.
  const rest = (i: { name: string; text: string }) => (i.text.startsWith(i.name) ? i.text.slice(i.name.length).replace(/^:\s*/, "").trim() : i.text);
  return `<ul class="intents">${e.intents.map((i) => `<li>${chipsHtml(model, i.chips, from)}<span class="in-name">${esc(i.name)}</span>${rest(i) === "" || /^\d+(?:[x×]\d+)?$/.test(rest(i)) ? "" : `<span class="in-text">${rich(rest(i), ro(model, from))}</span>`}</li>`).join("")}</ul>`;
}

/** The cases an enemy is in, by act, behind spoiler folds: case pages hold what the lead board hides. */
function metIn(model: Model, from: string, e: EnemyFacts): string {
  const cases = model.cases.filter((c) => caseSlots(c.def).some((s) => s.enemy === e.def.id));
  if (cases.length === 0) return "";
  const byAct = new Map<number, CaseFacts[]>();
  for (const c of cases) byAct.set(c.def.act, [...(byAct.get(c.def.act) ?? []), c]);
  const folds = [...byAct]
    .sort((x, y) => x[0] - y[0])
    .map(([act, list]) => {
      const strip = `<ul class="strip">${list.map((c) => `<li>${caseThumb(model, from, c)}</li>`).join("")}</ul>`;
      return folded(act) ? spoiler(`Its Act ${act} ${fights(model)}.`, strip) : `<h3>Act ${act}</h3>${strip}`;
    });
  return `<h2>${Fights(model)}</h2>${folds.join("")}`;
}

/** How the fight draws it, when that needs saying: the figures it may wear, or the enemy whose figure it shares. */
function drawnAs(model: Model, from: string, e: EnemyFacts): string {
  const out: string[] = [];
  if (e.look.figures.length > 0) {
    const tiles = e.look.figures.map((f) => `<li><span class="thumb">${picture(f.art, f.label, "pic-thumb pic-figure")}<span>${rich(f.label, ro(model, from))}</span></span></li>`).join("");
    out.push(`<h2>Drawn as</h2><p class="small">${model.own.lines.drawnAs(cite(model, from))}</p><ul class="strip">${tiles}</ul>`);
  }
  const shares = model.enemies.find((x) => x.def.id === e.look.sharesWith);
  if (shares !== undefined) out.push(`<p class="small">Drawn with the ${a(from, enemyPath(shares), esc(shares.def.name.replace(/^The /, "")), "ent", ` data-tip="e:${esc(shares.slug)}"`)}'s figure.</p>`);
  const sharers = model.enemies.filter((x) => x.look.sharesWith === e.def.id);
  if (sharers.length > 0) out.push(`<p class="small">${sharers.map((x) => `The ${a(from, enemyPath(x), esc(x.def.name.replace(/^The /, "")), "ent", ` data-tip="e:${esc(x.slug)}"`)}`).join(" and ")} ${sharers.length === 1 ? "is" : "are"} drawn with this figure.</p>`);
  return out.join("");
}

/** The sentence that says what a thing is based on, linking the credits page that credits it; none for a thing based on nothing credited. */
function basedOnLine(from: string, id: string): string {
  const on = BASED_ON[id];
  if (on === undefined) return "";
  const { line, page } = typeof on === "string" ? { line: on, page: null } : on;
  return `\n<p class="muted small">${esc(line)} ${page === null ? "" : `<a href="${esc(page)}" rel="noreferrer">Its page</a> `}${a(from, CREDITS_PATH, "Credits")}</p>`;
}

function enemyPage(model: Model, e: EnemyFacts): string {
  const from = enemyPath(e);
  const d = e.def;
  const parts = model.own.enemyParts?.(d.id) ?? [];
  const own = placed(parts);
  const same = sameOnHard(model.game, d, parts);
  const body = mechFoeBody(model.game, d.id);
  const sized = model.own.health?.(d.id, null) ?? null;
  const { regular, hard, byDay } = sized === null ? foeHealth(model.game, d) : { regular: sized, hard: null, byDay: false };
  const does =
    own.moves.length > 0
      ? `${partsOf(model, from, own.moves)}${sentencesHtml(model, from, besides(model.game, d))}`
      : `<h2>What it does</h2>
${sentencesHtml(model, from, e.behaviour.sentences)}`;
  const inner = `<div class="hero hero-figure">${enemyPicture(e, d.name, "pic-figure pic-big")}<div class="hero-side">
<dl class="facts">
<dt>Act</dt><dd>${d.acts.map((n) => a(from, `enemies/index.html?act=${n}`, `Act ${n}`)).join(", ")}</dd>
<dt>Role</dt><dd>${esc(foeKind(model, e))}</dd>
${body !== null ? `<dt>Body</dt><dd>${esc(body)}</dd>` : `<dt>${healthHead(model)}</dt><dd>${regular}${hard === null ? "" : `; on Hard ${hard}`}</dd>`}
</dl>
${body === null && byDay ? `<p class="small">${healthBy(model.game, d)}</p>
` : ""}${same === null ? "" : `<p class="small">${same}</p>
`}${own.moves.length > 0 ? "" : `<h2>Intents</h2>
${intentRows(model, from, e)}
<p class="muted small">${model.own.lines.intents(cite(model, from))}${a(from, "glossary.html#intents", "Intent icon key")}</p>
`}${drawnAs(model, from, e)}
</div></div>
${partsOf(model, from, own.first)}${does}${partsOf(model, from, traitsPart(model, d))}${partsOf(model, from, own.after)}${askedOf(model, from, pageOf({ kind: "foe", id: d.id }), `e:${e.slug}`, "Questions")}
${metIn(model, from, e)}${basedOnLine(from, d.id)}`;
  return page({
    path: from,
    title: e.spoiler ? `Act ${firstMet(d)} enemy` : d.name,
    tab: e.spoiler ? `${d.name} (Act ${firstMet(d)} enemy)` : d.name,
    kind: e.spoiler ? "Enemy" : `Enemy · Act ${d.acts.join(", ")}`,
    crumbs: [["index.html", "Wiki"], ["enemies/index.html", "Enemies"]],
    body: e.spoiler ? spoiler(`This enemy is met in Act ${firstMet(d)}.`, `<h2 class="spoiler-name">${esc(d.name)}</h2>${inner}`) : inner,
  });
}

function enemiesIndex(model: Model): string {
  const from = "enemies/index.html";
  const list = [...model.enemies].sort((x, y) => Math.min(...x.def.acts) - Math.min(...y.def.acts) || x.def.name.localeCompare(y.def.name));
  // A game that tells its foes itself has kinds of its own to filter by, and no intent icon (own.ts `foe`).
  const kind = (e: EnemyFacts): string => (model.own.foe === undefined ? e.def.role : foeKind(model, e));
  const kinds = [...new Map([...list].sort((x, y) => (kind(x) < kind(y) ? -1 : 1)).map((e) => [kind(e), foeKind(model, e)] as const))];
  // A box for each act folded away, so that opening one opens no later one.
  const away = [...new Set(list.filter((e) => e.spoiler).map((e) => firstMet(e.def)))].sort((x, y) => x - y);
  const acts = [...new Set(list.flatMap((e) => e.def.acts))].sort();
  const controls = `<form class="filters folded" data-gallery-for="enemies" onsubmit="return false">
<button type="button" class="fold" aria-expanded="false">Filter and sort</button>
<label class="f f-q">Find <input type="search" data-f="q" placeholder="${model.own.foe === undefined ? "name or intent" : "name"}"></label>
${select("act", "Act", acts.map((n) => [String(n), `Act ${n}`]))}
${select("role", "Role", kinds)}
${model.own.foe !== undefined ? "" : `${select("icon", "Intent icon", model.intentIcons.map((i) => [i.glyph, i.name]))}
`}${sortSelect([["act", "Act"], ["name", "Name"], ["hp", healthHead(model)]])}
${away.map((n) => `<label class="f f-check"><input type="checkbox" data-spoilers="${n}"> Show Act ${n}</label>\n`).join("")}<output class="count" data-count></output>
</form>`;
  const items = list
    .map((e) => `<li class="g-item${e.spoiler ? " spoils" : ""}" data-name="${esc(e.def.name.toLowerCase())}" data-text="${model.own.foe !== undefined ? "" : esc(e.intents.map((i) => `${i.name} ${i.text}`).join(" ").toLowerCase())}" data-act="${esc(e.def.acts.join(" "))}"${e.spoiler ? ` data-from="${firstMet(e.def)}"` : ""} data-role="${esc(kind(e))}" data-icon="${esc(model.intentIcons.filter((i) => i.enemies.includes(e)).map((i) => i.glyph).join(" "))}" data-hp="${e.hpRegular}">${enemyTile(model, from, e)}</li>`)
    .join("\n");
  return page({ path: from, title: "Enemies", crumbs: [["index.html", "Wiki"]], wide: true, lede: `${model.own.foe !== undefined ? "" : `Filter by ${a(from, "glossary.html#intents", "intent icon")} to find enemies with a specific move.`}${away.length === 0 ? "" : ` ${andList(away.map((n) => `Act ${n}`))} ${away.length === 1 ? "is" : "are"} hidden by default.`}`, body: `${controls}<ul class="gallery enemies-grid" id="enemies">${items}</ul>` });
}

// ---------------------------------------------------------------------------
// Cases, flags and people. One spoiler policy across the wiki: an act from `foldsFrom` on (ask.ts: the last act, or an
// earlier one the game names) is hidden until you ask, and a case's own page, which says what the lead board hides (rule
// 112), is folded.

/** The first act the wiki hides until asked (model.ts `Model.foldsFrom`); Infinity for none. */
let FOLDS_FROM = Infinity;

/** Whether the wiki folds away what is of this act alone. */
const folded = (act: number | null): boolean => act !== null && act >= FOLDS_FROM;

function casePath(c: CaseFacts): string {
  return `cases/${c.slug}.html`;
}

/**
 * A case's name, with its act when another case has the same name, and its own id in words when one of the same act
 * does too, or the kit's kinds for a form of the last boss ("The Ashworth House (Act 3, the bell and the chant)").
 */
function caseLabel(model: Model, c: CaseFacts): string {
  const same = model.cases.filter((x) => x !== c && x.def.name === c.def.name);
  if (same.length === 0) return c.def.name;
  const twin = same.some((x) => x.def.act === c.def.act);
  // The last boss's forms, one a kit (rule 193), are told apart by the kit's kinds: "the bell and the chant".
  const kinds = kitKinds(model.game, c.def.id);
  const own = kinds === null ? c.def.id.replace(/_/g, " ") : andList(kinds.map((k) => `the ${k}`));
  return `${c.def.name} (Act ${c.def.act}${twin ? `, ${own}` : ""})`;
}

function caseThumb(model: Model, from: string, c: CaseFacts): string {
  return a(from, casePath(c), `${picture(model.art.place(c.def.id), "", "pic-thumb pic-place")}<span>${esc(caseLabel(model, c))}</span>`, "thumb");
}

/** "See also" and the pages named, on a line of its own; nothing for none. */
function seeAlso(from: string, pages: readonly (readonly [string, string])[]): string {
  return pages.length === 0 ? "" : `\n<p class="muted small">See also ${pages.map(([to, label]) => a(from, to, label)).join(" and ")}.</p>`;
}

/** The flags page's title, in the game's words. */
const flagsTitle = (model: Model): string => model.own.lines.flags ?? "Flags";

function flagsPath(f?: FlagFacts): string {
  return f === undefined ? "flags.html" : `flags.html#flag-${f.slug}`;
}

/** A case's sentence with its terms, names and rules linked, and each flag said as the screen says it, linked to the flags page. */
function richFlags(model: Model, from: string, text: string): string {
  return flagParts(model.game, text)
    .map((p) => {
      if ("text" in p) return rich(p.text, ro(model, from));
      const f = model.flags.find((x) => x.id === p.flag);
      return f === undefined ? esc(p.said) : a(from, flagsPath(f), `<em>${esc(p.said)}</em>`);
    })
    .join("");
}

/** Everyone a case shows: its people, the speakers of its lines, and the names cast over its enemies. */
function casePeople(model: Model, c: CaseFacts): PersonFacts[] {
  return model.people.filter((p) => p.cases.includes(c.def.id));
}

function caseBody(model: Model, from: string, c: CaseFacts): string {
  const d = c.def;
  // `data-step` and `on-fill` let checks.ts checkOnFill read each step's on-fill sentence back from the page.
  const steps = c.steps
    .map(
      (s) =>
        `<li data-step="${esc(s.key)}"><strong>${esc(s.name)}</strong>: ${rich(s.text, ro(model, from))}${s.onFill === null ? "" : `<br><span class="on-fill">${richFlags(model, from, s.onFill)}<!--/on-fill--></span>`}${s.hardOnFill === undefined ? "" : `<br><span>On Hard: ${richFlags(model, from, s.hardOnFill)}</span>`}${s.opens === undefined ? "" : `<br><span>${esc(s.opens)}</span>`}${s.startsWith.length === 0 ? "" : `<br><span class="muted small">It ${rich(s.startsWith.join("; it "), ro(model, from))}.</span>`}${s.together.length === 0 ? "" : `<br><span class="muted small">${s.any ? `This or ${esc(s.together.map((t) => `“${t}”`).join(" or "))}: any one is enough.` : `Open together with ${esc(s.together.map((t) => `“${t}”`).join(" and "))}, in any order.`}</span>`}</li>`,
    )
    .join("");
  const enemyIds = [...new Set(caseSlots(d).map((s) => s.enemy))];
  const enemies = enemyIds.map((id) => model.enemies.find((e) => e.def.id === id)).filter((e): e is EnemyFacts => e !== undefined);
  const enemyName = (id: string, name: string) => {
    const e = model.enemies.find((x) => x.def.id === id);
    return e === undefined ? esc(name) : a(from, enemyPath(e), esc(name), "ent", ` data-tip="e:${esc(e.slug)}"`);
  };
  // With the health this fight gives them, which its tile below does not say of one that has more in some fights (Mothlight,
  // 2026-12-22: "61 to 86"); where one goes by another name or may not come, each by itself with that beside it.
  const starts = c.enemies.length === 0
    ? "nobody"
    : c.enemies.every((e) => e.note === null)
      ? foesSaid("", foesOf(model.game, d, model.own.health).slice(0, 1), { health: healthSaid(model.game), named: (f) => enemyName(f.page!.slice(2), f.name), say: esc }).slice(0, -1)
      : c.enemies.map((e) => `${enemyName(e.enemy, e.name)}${e.note === null ? "" : ` <span class="muted small">(${rich(e.note, ro(model, from))})</span>`}`).join(", ");
  const people = casePeople(model, c);
  const scene = c.scene.behaviour;
  const sceneHtml = scene === null ? '<p class="behaviour">It does nothing.</p>' : sentencesHtml(model, from, scene.sentences);
  const facts = `<dl class="facts">
<dt>Act</dt><dd>${d.act}</dd>
<dt>Kind</dt><dd>${esc(tierSaid(model.game, d.tier, d.street))}</dd>
${c.hint === null ? "" : `<dt>Hint symbol</dt><dd>${symbolChips(model, from, [c.hint])}</dd>
`}<dt>Pays</dt><dd>${rich(model.own.pays?.(c.def.id) ?? c.pays, ro(model, from))}</dd>
<dt>Starts with</dt><dd>${starts}</dd>
</dl>`;
  const waves = c.waves.length === 0 ? "" : `<h2>More come in</h2><ul>${c.waves.map((w) => `<li>${richFlags(model, from, w)}</li>`).join("")}</ul>`;
  return `<div class="hero hero-place"><div class="place">${picture(model.art.place(d.id), d.name, "pic-place")}</div><div class="hero-side">${facts}</div></div>
${enemies.length === 0 ? "" : `<h2>Enemies</h2><ul class="gallery enemies-grid small-grid">${enemies.map((e) => `<li>${enemyTile(model, from, e, d.id)}</li>`).join("")}</ul>`}
${people.length === 0 ? "" : `<h2>People</h2><ul class="strip people-strip">${people.map((p) => `<li>${personTile(from, p, true)}</li>`).join("")}</ul>`}
${hasSteps(model.game) ? `<h2>Steps</h2>
<ol class="steps">${steps}</ol>${d.goesOn === undefined ? "" : `
<p>${rich(d.goesOn, ro(model, from))}</p>`}` : ""}${partsOf(model, from, model.own.caseParts?.(d.id, model.game) ?? [])}
${waves}
${c.optional === null ? "" : `<h2>Optional step</h2><p><strong>${esc(c.optional.name)}</strong>: ${rich(c.optional.text, ro(model, from))}. When it fills: ${richFlags(model, from, c.optional.reward)}.</p>`}
${c.rival === null ? "" : `<h2>Rival</h2><p><strong>${esc(c.rival.name)}</strong>: a meter of ${c.rival.meter} boxes, filled by the Advance intents of ${esc(c.rival.advancedBy)}. When it fills: ${richFlags(model, from, c.rival.result)}.</p>`}
${scene === null && !hasSteps(model.game) ? "" : `<h2 id="scene">The Scene: ${esc(c.scene.name)}</h2>
${sceneHtml}`}
${c.onClose === null ? "" : `<h2>${closesHead(model)}</h2><p>${richFlags(model, from, c.onClose)}.</p>`}
${c.followUps.length === 0 ? "" : `<p>Closing it brings the follow-up ${c.followUps.length === 1 ? "lead" : "leads"} ${c.followUps.map((t) => `“${esc(t)}”`).join(", ")}.</p>`}
${c.reachedBy.length === 0 ? "" : `<h2>How you reach it</h2>
<ul>${c.reachedBy.map((r) => `<li>${rich(r, ro(model, from, `k:${c.slug}`))}</li>`).join("")}</ul>`}`;
}

/** The heading of what winning a fight does, by the game's verb: the first game's case closes, another's fight is won. */
function closesHead(model: Model): string {
  const w = wordsOf(model.game);
  return w.pass === "close" ? "When it closes" : `When it is ${w.passed}`;
}

function casePage(model: Model, c: CaseFacts): string {
  const from = casePath(c);
  const views = model.examples.filter((v) => v.cases.has(c.def.id) && !folded(v.act));
  const ex = views.length === 0 ? "" : `<h2>Played in an example</h2><ul class="plain">${views.map((v) => `<li>${a(from, examplePath(v), esc(v.example.title))}</li>`).join("")}</ul>`;
  // On a map the kinds of stop are shown from the act's start, so a fight's page is folded only in an act every page
  // hides (W1 r1, looker-screen 5: every fight page opened on a closed fold whose title hid the fight's name).
  if (onMap(model.game) && !folded(c.def.act)) {
    return page({ path: from, title: caseLabel(model, c), kind: `${tierSaid(model.game, c.def.tier, c.def.street)} · Act ${c.def.act}`, crumbs: [["index.html", "Wiki"], ["cases/index.html", Fights(model)]], body: `${caseBody(model, from, c)}${ex}` });
  }
  const inner = `<h2 class="spoiler-name">${esc(caseLabel(model, c))}</h2>${caseBody(model, from, c)}${ex}`;
  return page({
    path: from,
    title: `An Act ${c.def.act} ${fightWord(model)}`,
    tab: `${caseLabel(model, c)} (Act ${c.def.act} ${fightWord(model)})`,
    kind: tierSaid(model.game, c.def.tier, c.def.street),
    crumbs: [["index.html", "Wiki"], ["cases/index.html", Fights(model)]],
    body: spoiler(model.own.lines.caseFold(c.def.act), inner),
  });
}

/** The foes of a fight with their health, on its tile, which leads to its page and so holds no other link; nothing for one with nobody in it. */
function foesLine(model: Model, c: CaseFacts): string {
  const foes = foesOf(model.game, c.def, model.own.health);
  return foes.length === 0 ? "" : `<span class="tc-foes">${foesSaid(c.def.name, foes, { health: healthSaid(model.game), named: (f) => esc(f.name), say: esc })}</span>`;
}

function casesIndex(model: Model): string {
  const from = "cases/index.html";
  const acts = [...new Set(model.cases.map((c) => c.def.act))].sort();
  const order = { boss: 3, elite: 2, normal: 1 } as const;
  const folds = acts
    .map((act) => {
      const list = model.cases.filter((c) => c.def.act === act).sort((x, y) => Number(x.def.street) - Number(y.def.street) || order[x.def.tier] - order[y.def.tier] || x.def.name.localeCompare(y.def.name));
      const tiles = list
        .map((c) => `<li>${a(from, casePath(c), `${picture(model.art.place(c.def.id), "", "pic-place pic-tile")}<span class="tc-name">${esc(caseLabel(model, c))}</span><span class="tc-meta">${esc(tierSaid(model.game, c.def.tier, c.def.street))}${hasSteps(model.game) ? ` · ${c.steps.length} steps` : ""}</span>${foesLine(model, c)}`, "tile-case")}</li>`)
        .join("");
      const grid = `<ul class="gallery cases-grid">${tiles}</ul>`;
      return folded(act) ? spoiler(`Act ${act}: ${list.length} ${fights(model)}.`, grid) : `<h2>Act ${act}</h2>${grid}`;
    })
    .join("\n");
  return page({
    path: from,
    title: Fights(model),
    crumbs: [["index.html", "Wiki"]],
    wide: true,
    lede: model.own.lines.cases(cite(model, from)),
    body: `${folds}${seeAlso(from, [...(model.flags.length > 0 ? ([[flagsPath(), flagsTitle(model)]] as const) : []), ...(model.people.length > 0 ? ([["people.html", "People"]] as const) : [])])}`,
  });
}

/** Every name a player learns by meeting whose it is, a foe's, a fight's or a person's, with the first act he may. */
function namesMet(model: Model): readonly { readonly act: number; readonly matchers: readonly RegExp[] }[] {
  const by = new Map<string, number>();
  const met = (name: string, act: number): void => void by.set(name, Math.min(act, by.get(name) ?? act));
  for (const e of model.enemies) met(e.def.name, firstMet(e.def));
  for (const c of model.cases) met(c.def.name, c.def.act);
  for (const p of model.people) for (const name of [p.name, ...p.also]) met(name, p.act);
  return [...by].map(([name, act]) => ({ act, matchers: entityMatchers(name, true) }));
}

/**
 * The flags, each under the first act it is of. What the wiki folds away stays folded here too: a flag whose own words
 * name somebody met only in an act folded away stands in that act's fold, and so does what an earlier flag does there.
 * Regression (2026-12-22, a reader who planned a run from the wiki): "You have the King's horn" and "SCP-3125's room after
 * the Doorman" stood in the open, and the page a run is planned from keeps both last bosses behind a press.
 */
function flagsPage(model: Model): string {
  const from = flagsPath();
  const names = namesMet(model);
  const actOf = (f: FlagFacts): number => {
    const words = `${f.name ?? ""} ${f.meaning}`;
    const named = names.flatMap((n) => (folded(n.act) && n.matchers.some((m) => words.search(m) >= 0) ? [n.act] : []));
    return Math.max(model.own.flagActs?.[f.id] ?? f.acts[0] ?? 1, ...named);
  };
  const later = (f: FlagFacts, act: number): number[] => f.acts.filter((n) => folded(n) && n > act);
  // Headed by its name, or by what it records where it has none, never by its id (4d item 2: the page headed each
  // flag "letter_found", a word from the workshop). Its record is a sentence, with its capital, and each flag is
  // one entry, its heading over its lines (W1 r2, looker-screen 10).
  const entry = (f: FlagFacts, at: string, lines: string): string => `<div class="gl-entry flag-entry"><dt id="${esc(at)}">${rich(f.name ?? cap(f.meaning), ro(model, from, `f:${f.slug}`))}</dt><dd>${lines}</dd></div>`;
  const doneIn = (f: FlagFacts, has: (l: FlagLine) => boolean): string => {
    const [set, changes] = [f.setBy, f.changes].map((all) => all.filter(has).map((l) => l.says));
    const said = [...(set!.length === 0 ? [] : [`Set by ${set!.join("; or by ")}.`]), ...(changes!.length === 0 ? [] : [`It changes this: ${changes!.join("; ")}.`])];
    return said.length === 0 ? "" : `<p>${rich(said.join(" "), ro(model, from))}</p>`;
  };
  const inAct = (f: FlagFacts, act: number): string => `flag-${f.slug}-act-${act}`;
  const at = new Map(model.flags.map((f) => [f, actOf(f)]));
  const acts = [...new Set(model.flags.flatMap((f) => [at.get(f)!, ...later(f, at.get(f)!)]))].sort();
  const folds = acts
    .map((act) => {
      const own = model.flags
        .filter((f) => at.get(f) === act)
        .map((f) => {
          const rest = later(f, act);
          const said = f.name === undefined ? "" : `<p>${rich(cap(f.meaning), ro(model, from, `f:${f.slug}`))}</p>`;
          const more = rest.length === 0 ? "" : `<p>What it does in ${andList(rest.map((n) => a(from, `${from}#${inAct(f, n)}`, `Act ${n}`)))} is folded away below.</p>`;
          return entry(f, `flag-${f.slug}`, `${said}${doneIn(f, (l) => l.act === null || !rest.includes(l.act))}${more}`);
        });
      const before = model.flags.filter((f) => at.get(f)! < act && later(f, at.get(f)!).includes(act)).map((f) => entry(f, inAct(f, act), doneIn(f, (l) => l.act === act)));
      const list = `<dl class="glossary">${[...own, ...before].join("")}</dl>`;
      return folded(act) ? spoiler(`${flagsTitle(model)} in Act ${act}: what sets each one and what it changes.`, list) : `<h2>Act ${act}</h2>${list}`;
    })
    .join("\n");
  const said = model.book.rules.find((r) => r.n === model.own.flagsRule);
  return page({
    path: from,
    title: flagsTitle(model),
    crumbs: [["index.html", "Wiki"], ["cases/index.html", Fights(model)]],
    lede: said === undefined ? undefined : rich(said.text, ro(model, from)),
    body: `${folds}\n<p class="muted small">See also ${a(from, "cases/index.html", Fights(model))}.</p>`,
  });
}

/** More fights than this, and a person's tile on People spans its row. */
const MANY_FIGHTS = 8;

/**
 * The fights a person is in, by name, but the fights of an act folded away after the one they are first met in only by
 * their count, as the fights page folds them (W1 r2, looker-screen 8: Ruth's tile named all 17 of Act 3's fights in the
 * open). A person first met in an act folded away stands in its fold, their fights of that act beside them.
 */
function inCases(model: Model, from: string, p: PersonFacts, cases: readonly CaseFacts[]): string {
  const shut = (c: CaseFacts): boolean => folded(c.def.act) && c.def.act > p.act;
  const open = cases.filter((c) => !shut(c)).map((c) => a(from, casePath(c), esc(caseLabel(model, c))));
  const later = [...new Set(cases.filter(shut).map((c) => c.def.act))]
    .sort((x, y) => x - y)
    .map((act) => {
      const n = cases.filter((c) => c.def.act === act).length;
      return a(from, "cases/index.html", `${n} Act ${act} ${n === 1 ? fightWord(model) : fights(model)}`);
    });
  return andList([...open, ...later]);
}

/** What each favor does, act by act where the acts differ. */
function favorText(model: Model, f: FavorDef): string {
  const says = f.cards.map((c) => cardTextAt({ game: model.game, combat: null }, cardDef(model.game.content, c), 0));
  return new Set(says).size === 1 ? says[0]! : says.map((t, i) => `Act ${i + 1}: ${t}`).join(" ");
}

/** Who may come to owe you one, and what each does when you ask. */
function owedList(model: Model, from: string): string {
  const all = Object.values(model.game.content.favors ?? {});
  if (all.length === 0) return "";
  const rows = all.map((f) => `<li id="owes-${esc(slugOf(f.id))}"><b>${esc(f.name)}</b> ${rich(favorText(model, f), ro(model, from))}</li>`).join("");
  return `<h2>Who may owe you one</h2><p>Up to ${RACK} people can owe you at once. In a fight, on your turn, each does this once, for no energy.</p><ul class="owed">${rows}</ul>`;
}

function peoplePage(model: Model): string {
  const from = "people.html";
  const acts = [...new Set(model.people.map((p) => p.act))].sort();
  const card = (p: PersonFacts) => {
    const cases = p.cases.map((id) => model.cases.find((c) => c.def.id === id)).filter((c): c is CaseFacts => c !== undefined);
    const as = p.as.map((id) => model.enemies.find((x) => x.def.id === id)).filter((e): e is EnemyFacts => e !== undefined);
    const lines = [
      p.line === null ? "" : `<p class="small">${rich(p.line, ro(model, from, `p:${p.slug}`))}</p>`,
      as.length === 0 ? "" : `<p class="small">Shown over ${as.map((e) => a(from, enemyPath(e), esc(e.def.name), "ent", ` data-tip="e:${esc(e.slug)}"`)).join(" and ")} in a fight.</p>`,
      cases.length === 0 ? "" : `<p class="small">In ${inCases(model, from, p, cases)}.</p>`,
    ];
    // A person in many fights takes the row's width, so the list does not squeeze to a word a line (W1 r1, looker-screen 18).
    return `<li class="person${cases.length > MANY_FIGHTS ? " person-wide" : ""}" id="${esc(p.slug)}">${personTile(from, p, false)}<div class="person-body">${lines.join("")}</div></li>`;
  };
  const groups = acts
    .map((act) => {
      const list = model.people.filter((p) => p.act === act);
      const inner = `<ul class="gallery people-grid">${list.map(card).join("")}</ul>`;
      return folded(act) ? spoiler(`Met first in Act ${act}: ${list.length} ${list.length === 1 ? "person" : "people"}.`, inner) : `<h2>Met in Act ${act}</h2>${inner}`;
    })
    .join("\n");
  return page({ path: from, title: "People", crumbs: [["index.html", "Wiki"]], wide: true, lede: model.own.lines.people, body: `${owedList(model, from)}${groups}` });
}

// ---------------------------------------------------------------------------
// The manual

function manualPage(model: Model, manual: Manual): string {
  const from = "manual.html";
  const toc = `<ol class="toc">${manual.sections.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.title)}</a></li>`).join("")}</ol>`;
  const body = manual.sections
    .map((s) => {
      const blocks = s.blocks
        .map((b) => {
          switch (b.kind) {
            case "p":
              return `<p>${rich(b.text, ro(model, from))}</p>`;
            case "h3":
              return `<h3>${esc(b.text)}</h3>`;
            case "rules":
              return ruleList(model, from, b.rules.map((r) => r.n), undefined, s.id === "order-of-play" ? "order-" : "");
            case "terms":
              return `<dl class="facts">${b.items.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${rich(d, ro(model, from))}</dd>`).join("")}</dl>`;
            case "table":
              return table(`manual-${s.id}-${b.head.length}-${b.rows.length}`, b.head, b.rows.map((row) => row.map((cell, i) => rich(cell, { ...ro(model, from), ...(b.foes === true && i === 0 ? { foe: true } : {}) }))), { wide: b.head.length > 4 });
          }
        })
        .join("\n");
      return `<section class="manual-section" id="${esc(s.id)}"><h2>${esc(s.title)}</h2>${blocks}</section>`;
    })
    .join("\n");
  return page({ path: from, title: "The manual", crumbs: [["index.html", "Wiki"]], lede: `${esc(manual.lede)} Also as one Markdown file: ${a(from, "manual.md", "manual.md")}.`, body: `${toc}\n${body}` });
}

// ---------------------------------------------------------------------------
// Examples

function examplePage(model: Model, v: ExampleView): string {
  const from = examplePath(v);
  const r = (t: string) => rich(t, ro(model, from));
  // The last check is the example's result, shown under Result, not twice.
  const last = v.steps[v.steps.length - 1];
  const shown = last?.kind === "check" ? v.steps.slice(0, -1) : v.steps;
  const steps = shown
    .map((st) => {
      if (st.kind === "act") return `<li class="ex-act"><p class="ex-action">${r(st.text)}</p>${st.narration.length === 0 ? "" : `<ul class="narration">${st.narration.map((l) => `<li>${r(l)}</li>`).join("")}</ul>`}</li>`;
      return `<li class="ex-check"><span class="ex-label">${st.when === "now" ? "Now" : "After the enemy turn"}</span> ${st.sentences.map(r).join(" ")}</li>`;
    })
    .join("\n");
  const cases = [...v.cases].map((id) => model.cases.find((c) => c.def.id === id)).filter((c): c is CaseFacts => c !== undefined);
  const place = cases[0];
  const enemyIds = [...new Set(cases.flatMap((c) => caseSlots(c.def).map((x) => x.enemy)))];
  const enemies = enemyIds.map((id) => model.enemies.find((e) => e.def.id === id)).filter((e): e is EnemyFacts => e !== undefined);
  const played = model.cards.filter((c) => v.played.has(c.def.id));
  const head = place === undefined ? "" : `<div class="hero hero-place"><div class="place">${picture(model.art.place(place.def.id), place.def.name, "pic-place")}</div><div class="hero-side"><dl class="facts"><dt>${cap(fightWord(model))}</dt><dd>${cases.map((c) => a(from, casePath(c), esc(caseLabel(model, c)), "ent", ` data-tip="k:${esc(c.slug)}"`)).join(", ")}</dd><dt>${rulesWord(model, v.example.teaches)}</dt><dd>${ruleRefs(model, from, v.example.teaches)}</dd></dl>${enemies.length === 0 ? "" : `<ul class="gallery enemies-grid small-grid">${enemies.map((e) => `<li>${enemyTile(model, from, e)}</li>`).join("")}</ul>`}</div></div>`;
  const cardsUsed = played.length === 0 ? "" : `<h3>Cards it plays or spends</h3><ul class="strip">${played.map((k) => `<li>${a(from, cardPath(k), `${picture(k.art, "", "pic-thumb")}<span>${esc(k.def.name)}</span>`, "thumb", ` data-tip="c:${esc(k.slug)}"`)}</li>`).join("")}</ul>`;
  const inner = `${head === "" ? `<p>Shows ${rulesWord(model, v.example.teaches).toLowerCase()} ${ruleRefs(model, from, v.example.teaches)}.</p>` : head}
<h2>Setup</h2>
<p><strong>${r(v.where)}</strong></p>
<ul class="setup">${v.setup.map((l) => `<li>${r(l)}</li>`).join("")}</ul>
${cardsUsed}${steps === "" ? "" : `
<h2>Play</h2>
<ol class="script">${steps}</ol>`}
<h2>Result</h2>
<p class="caption">${v.caption.map(r).join(" ")}</p>`;
  return page({
    path: from,
    title: exampleTitle(v),
    tab: v.example.title,
    kind: "Example",
    crumbs: [["index.html", "Wiki"], ["examples/index.html", "Examples"]],
    body: folded(v.act) ? spoiler(`This example plays an Act ${v.act} ${fightWord(model)}.`, `<h2>${esc(v.example.title)}</h2>${inner}`) : inner,
  });
}

function examplesIndex(model: Model): string {
  const from = "examples/index.html";
  const rows = model.examples.map((v) => [[a(from, examplePath(v), esc(exampleTitle(v))), v.example.title] as const, [ruleRefs(model, from, v.example.teaches), v.example.teaches[0] ?? 0] as const]);
  return page({ path: from, title: "Examples", crumbs: [["index.html", "Wiki"]], lede: model.own.lines.examples, body: table("examples", ["Example", "Rules it shows"], rows) });
}

// ---------------------------------------------------------------------------
// The build's report (not linked from the player's pages) and home

export function checksPage(model: Model, checks: readonly CheckResult[], notes: readonly string[] = []): string {
  const from = "checks.html";
  const rows = checks
    .map((c) => `<section class="check ${c.ok ? "ok" : "bad"}" id="check-${esc(c.id)}"><h2><span class="stamp">${c.ok ? "Holds" : "Fails"}</span> ${esc(c.title)}</h2><p>${esc(c.summary)}</p>${c.details.length === 0 ? "" : `<ul class="small">${c.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>`}</section>`)
    .join("\n");
  const exempt = model.book.rules.filter((r) => !model.covers.has(r.n) && model.noExample.has(r.n));
  const exemptRows = exempt.map((r) => [[model.noExample.get(r.n)?.kind === "retired" ? `Rule ${r.n}` : a(from, rulePath(model.book, r.n), `Rule ${r.n}`, "rule-ref"), r.n] as const, esc(plain(r.text)), esc(model.noExample.get(r.n)!.why)]);
  return withSprite(
    page({
      path: from,
      title: "How this wiki is checked",
      crumbs: [["index.html", "Wiki"]],
      lede: "The build's own report: the wiki is built only when all of these hold.",
      body: `${rows}${notes.length === 0 ? "" : `\n<h2 id="notes">Notes</h2>${notes.map((n) => `<p class="note">${esc(n)}</p>`).join("")}`}\n<h2 id="no-example">Rules without an example</h2>${table("no-example", ["Rule", "Text", "Why"], exemptRows)}`,
    }),
    model.art.glyphs,
  );
}

/**
 * What a run's record holds, as the game's Settings says it (@yard/protocol RECORD_NOTE). 2026-12-06, the owner (BRIEF
 * 5.13): "Are you tracking analytics for the game, tracking to see what players do?" The player is told what is
 * recorded and can turn it off; the wiki says the same. 2026-12-08: the maintainer's words, awaiting the owner's (as
 * RECORD_NOTE's, whose last sentence its own follows).
 */
export const RECORDING = "Each run is recorded without a name, to tune the game: the cards, the choices, the times and the size of the window. A random id is kept in this browser. Settings' RECORD RUNS turns it off; off, nothing of a run leaves this browser.";

/** The path of the credits page (asks T2-credit-wiki, T1-credits; B5.26-licence). */
export const CREDITS_PATH = "credits.html";

/**
 * The credits page: what the game takes from elsewhere, part by part, each line in whole sentences with a link to the
 * page that states it and its licence, the same list the game's own credits page draws (packages/protocol credits.ts).
 */
export function creditsPage(credits: Credits): string {
  const body = credits
    .map((part) => `<h2>${esc(part.title)}</h2>\n${part.lines.map((l) => `<p data-credit="">${esc(l.line)}${l.page === null ? "" : ` <a href="${esc(l.page)}" rel="noreferrer">Its page</a>`}</p>`).join("\n")}`)
    .join("\n");
  return page({ path: CREDITS_PATH, title: "Credits", crumbs: [["index.html", "Wiki"]], body, lede: "What this game takes from elsewhere, who made it, and its licence." });
}

/**
 * The fights tile's pictures: Act 1's, each once, then a later act's short of the acts folded away where Act 1 shows fewer
 * than four (W1 r1 p1, looker-rules F22: every Act 1 fight of the fourth game shares one plate, and the tile showed it
 * four times).
 */
function fightPictures(model: Model, pick: <T>(xs: readonly T[], n: number) => T[]): string[] {
  const place = (c: CaseFacts) => model.art.place(c.def.id);
  const open = model.cases.filter((c) => !c.def.street);
  const first = [...new Set(pick(open.filter((c) => c.def.act === 1), 4).map(place))];
  const later = open.filter((c) => c.def.act > 1 && !folded(c.def.act)).map(place);
  return [...new Set([...first, ...later])].slice(0, 4);
}

function home(model: Model, credited: boolean): string {
  const from = "index.html";
  const pics = (keys: readonly string[], cls: string) => `<span class="tile-pics">${keys.map((k) => picture(k, "", cls)).join("")}</span>`;
  const pick = <T,>(xs: readonly T[], n: number) => xs.filter((_, i) => i % Math.max(1, Math.floor(xs.length / n)) === 0).slice(0, n);
  const act1 = model.enemies.filter((e) => e.def.acts.includes(1));
  const rare = model.cards.filter((c) => c.def.rarity === "rare" || c.def.rarity === "uncommon");
  // A row of the glyphs the game draws by these names; a game that shares one name with them has no row.
  const glyphRow = (names: readonly string[]) => {
    const drawn = names.filter((g) => model.art.glyphs[g] !== undefined);
    return `<span class="tile-glyphs">${drawn.length < 2 ? "" : drawn.map((g) => glyph(g)).join("")}</span>`;
  };
  const tiles: (readonly [string, string, string, string])[] = [
    ["cards/index.html", "Cards", ownUpgrade(model) ? `Compare cards, plain and ${upgraded(model)}` : "Compare cards and upgrades", pics(pick(rare, 4).map((c) => c.art), "pic-thumb")],
    ...(model.game.content.starterDeck.length === 0 ? [] : [[STARTER_PATH, "Starter deck", "See the cards every run starts with", pics([...new Set(model.game.content.starterDeck)].slice(0, 4).map((id) => model.cards.find((c) => c.def.id === id)?.art ?? `card/${id}`), "pic-thumb")] as const]),
    ["enemies/index.html", "Enemies", "Check health and possible moves", pics(pick(act1, 4).map((e) => e.art), "pic-thumb pic-figure")],
    ["relics/index.html", Relics(model), "Look up effects and rarities", pics(pick(model.relics, 4).map((r) => r.art), "pic-thumb pic-relic")],
    ["glossary.html", "Glossary", "Decode keywords, statuses and icons", `<span class="tile-glyphs">${model.terms.filter((t) => t.glyph !== undefined).slice(0, 8).map((t) => glyph(t.glyph!)).join("")}</span>`],
    ["rules/index.html", "Rules", "Check timing and rule numbers", glyphRow(["chevron", "or", "ko", "folder", "arrive", "spend", "eye", "link"])],
    ...(model.people.length === 0 ? [] : [["people.html", "People", "Find who appears where", pics(pick(model.people.filter((p) => p.act === 1 && p.art?.kind === "portrait"), 4).map((p) => p.art!.art), "pic-thumb pic-bust")] as const]),
    ["cases/index.html", Fights(model), "Preview enemies and rewards by act", pics(fightPictures(model, pick), "pic-thumb")],
    ["manual.html", "Manual", "Read the full guide or download it", ""],
    ...(model.examples.length === 0 ? [] : [["examples/index.html", "Examples", "Follow a turn step by step", ""] as const]),
    ...(credited ? [[CREDITS_PATH, "Credits", "Who made what the game takes, and its licence", ""] as const] : []),
  ];
  const body = `<a class="lead-tile" href="${esc(rel(from, "differ.html"))}"><span class="lt-kicker">First run</span><span class="lt-title">Quick start</span><span class="lt-sub">${esc(model.own.lines.quickStart ?? model.wiki.differ.lede)}</span>${model.look?.front === undefined ? "" : picture(model.look.front, "", "lt-pic")}</a>
<div class="tiles">${tiles.map(([to, title, sub, art]) => `<a class="tile" href="${esc(rel(from, to))}">${art}<span class="tile-title">${esc(title)}</span><span class="tile-sub">${esc(sub)}</span></a>`).join("")}</div>
<section class="home-note">
<h2>Recording</h2>
<p>${esc(RECORDING)}</p>
</section>`;
  return page({ path: from, title: model.wiki.title, crumbs: [], body, lede: hookHtml(model.wiki.tagline) });
}

// ---------------------------------------------------------------------------

/** The sections every page's bar links, the fights by the game's word and the people when the story has any. */
/** The run's own page: what lies between the fights, as the game's `runParts` tell it. */
const RUN_PATH = "run.html";

/** The run page's title: what lies between the game's fights, by its word for one. */
const runTitle = (model: Model): string => model.own.lines.run?.title ?? `Between ${Fights(model).toLowerCase()}`;

/**
 * The run between fights as its own page (own.ts `runParts`; W1 r1 p1, looker-rules F10): each part a section, the
 * acts folded away folded as their fights are.
 */
function runPage(model: Model): string {
  const from = RUN_PATH;
  const body = (model.own.runParts ?? [])
    .map((p) => {
      const inner = partsOf(model, from, [p]);
      return p.act !== undefined && folded(p.act) ? spoiler(`${p.title}.`, inner) : inner;
    })
    .join("\n");
  return page({ path: from, title: runTitle(model), crumbs: [["index.html", "Wiki"]], lede: esc(model.own.lines.run?.lede ?? `What lies between the ${Fights(model).toLowerCase()}: the map, what each stop holds, and what a fight pays.`), body });
}

/** The page of whatever a plan names, by its id there: a card, a relic, a foe, or the fight one stands for (core.ts `Who.page`). */
function pathOf(model: Model, id: string): string | null {
  const [kind, name] = [id.slice(0, 2), id.slice(2)];
  const on = <T extends { readonly def: { readonly id: string } }>(all: readonly T[], path: (x: T) => string): string | null => ((x) => (x === undefined ? null : path(x)))(all.find((x) => x.def.id === name));
  return kind === "c:" ? on(model.cards, cardPath) : kind === "r:" ? on(model.relics, relicPath) : kind === "e:" ? on(model.enemies, enemyPath) : kind === "k:" ? on(model.cases, casePath) : null;
}

/**
 * How often a run meets a thing by the end of each act and what can bring it, from the game's plan, on the thing's own page:
 * it stands where a strip of others of its rarity stood, which said nothing of it (asked by Delve!'s builder, 2026-12-22,
 * addendum 174). Null without a plan, and for one that no plan lists, which keep the strip.
 */
function comesFrom(model: Model, plan: RunPlan | undefined, from: string, id: string): string | null {
  const thing = plan?.things.find((t) => t.id === id);
  if (plan === undefined || thing === undefined) return null;
  const W = PLAN_WORDS.own;
  const own = thing.from === undefined ? "" : `<p>${rich(thing.from, ro(model, from))}</p>`;
  const link = a(from, `${PLAN_PAGE}#${encodeURIComponent(id)}`, esc(PLAN_WORDS.title));
  // One the story brings is a surprise on the plan's page too.
  if (thing.hidden === true) return `<h2>${W.comes}</h2>${own === "" ? `<p>${W.story}</p>` : spoiler(W.story, own)}`;
  const chance = chances(plan).get(id);
  if (chance === undefined) return `<h2>${W.comes}</h2>${own === "" ? `<p>${W.none}</p>` : own}`;
  const named = ({ name, page }: { readonly name: string; readonly page?: string }): string => ((path) => (path === null ? esc(name) : a(from, path, esc(name))))(page === undefined ? null : pathOf(model, page));
  const rows = chance.from.map((s) => `<tr><th scope="row">${named(s)}</th><td>${PLAN_WORDS.how[s.how]}</td>${s.acts.map((c) => `<td class="n">${c === 0 ? "" : percent(c)}</td>`).join("")}</tr>`);
  return `<h2>${W.often}</h2>
<dl class="odds-ends">${chance.ends.map((c, i) => `<div><dt>${esc(endWord(plan, i))}</dt><dd>${esc(said(c))}</dd></div>`).join("")}</dl>
<p>${chance.sold ? W.sale : W.free} ${link} ${W.yours}</p>
${rows.length === 0 ? "" : `<table class="odds"><caption>${PLAN_WORDS.sources}</caption><thead><tr><th></th><th></th>${plan.acts.map((_, i) => `<th scope="col" class="n">${esc(actWord(plan, i))}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`}${own}`;
}

/** The page a run is planned from (plan/page.ts), in the wiki's frame: its rule words linked, its things with the wiki's pictures and pages. */
const PLAN_PAGE = "plan.html";
function planOnSite(model: Model, plan: RunPlan): string {
  const from = PLAN_PAGE;
  const cards = new Map(model.cards.map((c) => [`c:${c.def.id}`, c]));
  const relics = new Map(model.relics.map((r) => [`r:${r.def.id}`, r]));
  const art = (t: Thing): string => {
    const key = cards.get(t.id)?.art ?? relics.get(t.id)?.art;
    return key === undefined ? "" : picture(key, "", "pic-plan");
  };
  const body = planBody(plan, { rich: (text) => rich(text, roPlay(model, from)), art, href: (id) => ((path) => (path === null ? null : rel(from, path)))(pathOf(model, id)) });
  return page({ path: from, title: PLAN_WORDS.title, crumbs: [["index.html", "Wiki"]], lede: esc(ledeOf(plan)), body: `<style>${PLAN_CSS}</style>\n${body}`, wide: true });
}

function navOf(model: Model, planned: boolean): readonly (readonly [string, string])[] {
  return [
    ["differ.html", "Quick start"],
    ...(planned ? [[PLAN_PAGE, PLAN_WORDS.title] as const] : []),
    ["cards/index.html", "Cards"],
    ["enemies/index.html", "Enemies"],
    ["relics/index.html", Relics(model)],
    ["glossary.html", "Glossary"],
    ["rules/index.html", "Rules"],
    ["cases/index.html", Fights(model)],
    ...((model.own.runParts ?? []).length === 0 ? [] : [[RUN_PATH, runTitle(model)] as const]),
    ...(model.people.length === 0 ? [] : [["people.html", "People"] as const]),
    ...(model.examples.length === 0 ? [] : [["examples/index.html", "Examples"] as const]),
    ["manual.html", "Manual"],
  ];
}

/** What a game's wiki adds to its pages beside its credits: its licence line at every page's foot, what its things are based on, and what a run gives (plan/plan.ts). */
/** What a thing is based on, in a sentence, and the page of it where that stands somewhere else. */
export type BasedOn = string | { readonly line: string; readonly page: string };
export type PagesExtra = { readonly licence?: string; readonly basedOn?: Readonly<Record<string, BasedOn>>; readonly plan?: RunPlan };

export function buildPages(model: Model, manual: Manual, credits: Credits = [], extra: PagesExtra = {}): Pages {
  const credited = credits.some((p) => p.lines.length > 0);
  // The licence line and the based-on sentences each link the credits page, so they are shown only when it is built.
  SITE = { title: model.wiki.title, ...(model.own.titleAsWritten === true ? { titleAsWritten: true } : {}), tagline: model.wiki.tagline, nav: navOf(model, extra.plan !== undefined), ...(credited && extra.licence !== undefined ? { foot: { line: extra.licence, to: CREDITS_PATH, label: "Credits" } } : {}), ...(model.look === null && model.letters === null ? {} : { ownFaces: true }) };
  BASED_ON = credited ? (extra.basedOn ?? {}) : {};
  FOLDS_FROM = model.foldsFrom;
  const files = new Map<string, string>();
  const search: SearchEntry[] = [], { was = {} } = model.own;
  /** A thing of the search and, where it was called something else before, that name beside it (own.ts `Was`). */
  const finds = (e: SearchEntry, old: string | undefined): void => void search.push(e, ...(old === undefined ? [] : [{ t: `${old}: now ${e.t}`, k: e.k, u: e.u, x: e.x, f: old }]));
  const add = (path: string, html: string) => {
    if (files.has(path)) throw new Error(`two pages at ${path}`);
    files.set(path, withSprite(html, model.art.glyphs, model.shades));
  };
  add("index.html", home(model, credited));
  if (credited) add(CREDITS_PATH, creditsPage(credits));
  add("differ.html", differPage(model));
  search.push({ t: "Quick start", k: "Start here", u: "differ.html", x: model.own.lines.quickStart ?? model.wiki.differ.lede, m: model.wiki.differ.different.map((d) => d.title).join(" ") });
  if (extra.plan !== undefined) {
    add(PLAN_PAGE, planOnSite(model, extra.plan));
    search.push({ t: PLAN_WORDS.title, k: "The run", u: PLAN_PAGE, x: ledeOf(extra.plan), m: "odds chance chances drop rates upgrades upgraded rare likely elites hard fights shops offers route map" });
  }
  add("manual.html", manualPage(model, manual));
  search.push({ t: "The manual", k: "Manual", u: "manual.html", x: manual.lede, m: manual.sections.map((x) => x.title).join(" ") });
  add("cases/index.html", casesIndex(model));
  for (const c of model.cases) add(casePath(c), casePage(model, c));
  if (model.flags.length > 0) add(flagsPath(), flagsPage(model));
  if (model.people.length > 0) add("people.html", peoplePage(model));
  if (model.people.length > 0) for (const f of Object.values(model.game.content.favors ?? {})) search.push({ t: `${f.name} owes you one`, k: "People", u: `people.html#owes-${slugOf(f.id)}`, x: favorText(model, f), m: "favor owes ask" });
  if ((model.own.runParts ?? []).length > 0) {
    add(RUN_PATH, runPage(model));
    search.push({ t: runTitle(model), k: "The run", u: RUN_PATH, x: "", m: (model.own.runParts ?? []).map((p) => p.title).join(" ") });
  }
  add("cards/index.html", cardsIndex(model));
  if (model.game.content.starterDeck.length > 0) {
    add(STARTER_PATH, starterPage(model));
    search.push({ t: "The starter deck", k: "Cards", u: STARTER_PATH, x: `Every run starts with these ${model.game.content.starterDeck.length} cards.`, m: "starter deck start" });
  }
  for (const c of model.cards) {
    add(cardPath(c), cardPage(model, c, extra.plan));
    finds({ t: c.def.name, k: cardKind(c), u: cardPath(c), x: c.text, m: `${c.upgraded ?? ""} ${c.symbols.join(" ")} ${c.def.rarity} ${c.def.type === "junk" ? "" : c.def.archetype}` }, was.cards?.[c.def.id]);
  }
  add("relics/index.html", relicsIndex(model));
  for (const r of model.relics) {
    add(relicPath(r), relicPage(model, r, extra.plan));
    finds({ t: r.def.name, k: `${cap(relicRarity(r.def.rarity))} ${relicOne(model)}`, u: relicPath(r), x: r.text }, was.relics?.[r.def.id]);
  }
  add("enemies/index.html", enemiesIndex(model));
  for (const e of model.enemies) {
    add(enemyPath(e), enemyPage(model, e));
    if (!e.spoiler) search.push({ t: e.def.name, k: `Enemy · Act ${e.def.acts.join(", ")}`, u: enemyPath(e), x: model.own.foe?.(e.def.id)?.line ?? e.behaviour.sentences.map(plainSentence).join(" "), m: `${e.def.role} ${e.intents.map((i) => i.text).join(" ")}${(e.def.traits ?? []).map((t) => ` ${t.name}: ${t.says}`).join("")}` });
  }
  add("glossary.html", glossaryPage(model));
  for (const t of model.terms) if (!heldTerm(model, t)) finds({ t: t.name, k: t.kind === "status" ? "Status" : t.kind === "symbol" ? "Symbol" : "Keyword", u: termPath(t), x: t.short }, was.terms?.[t.id]);
  add("rules/index.html", rulesIndex(model));
  for (const s of model.book.sections) {
    add(sectionPath(model.book, s.id), rulesSectionPage(model, s.id));
    search.push({ t: s.title, k: "Rules", u: sectionPath(model.book, s.id), x: "" });
  }
  for (const r of rulesTold(model)) search.push({ t: `Rule ${r.n}`, k: r.order ? "Rule · timing" : "Rule", u: rulePath(model.book, r.n), x: plain(r.text) });
  if (hasOrder(model)) add("order.html", orderPage(model));
  if (model.examples.length > 0) add("examples/index.html", examplesIndex(model));
  for (const v of model.examples) {
    add(examplePath(v), examplePage(model, v));
    if (!folded(v.act)) search.push({ t: v.example.title, k: "Example", u: examplePath(v), x: v.caption.join(" ") });
  }
  return { files, search };
}

/** The tooltip table: every term's and entity's few words, keyed as the links' `data-tip` names them. */
export function tipsJs(model: Model): string {
  const tips: Record<string, { n: string; k: string; d: string; f?: string; g?: string; h?: string }> = {};
  // A tip's words with the rule words and names in them linked, from the site's root (site.js prefixes the page's way
  // there), so a held explanation nests and leads to the wiki (LN537); none where nothing in it links.
  const linked = (text: string, self?: string, play = false): { h?: string } => {
    const h = rich(text, (play ? roPlay : ro)(model, "index.html", self));
    return h.includes("<a ") ? { h } : {};
  };
  for (const t of model.terms) {
    tips[`t:${t.id}`] = { n: t.name, k: t.kind === "status" ? "Status" : t.kind === "symbol" ? "Symbol" : t.kind === "keyword" ? "Keyword" : "Term", d: plain(t.short), f: familiarLine(t), ...(t.glyph === undefined ? {} : { g: t.glyph }), ...linked(t.short, t.id) };
  }
  for (const c of model.cards) tips[`c:${c.slug}`] = { n: c.def.name, k: c.head ?? `${c.typeName}${c.cost === null ? "" : ` · ${c.cost} energy`}`, d: c.text, ...linked(c.text, `c:${c.slug}`, true) };
  for (const r of model.relics) tips[`r:${r.slug}`] = { n: r.def.name, k: `${cap(relicRarity(r.def.rarity))} ${relicOne(model)}`, d: r.text, ...linked(r.text, `r:${r.slug}`, true) };
  const fight = fightWord(model);
  for (const e of model.enemies) tips[`e:${e.slug}`] = e.spoiler ? { n: `Act ${firstMet(e.def)} enemy`, k: "Enemy", d: `Met in Act ${firstMet(e.def)}.` } : { n: e.def.name, k: `${foeKind(model, e)} · ${hpSaid(model, e)}`, d: model.own.foe?.(e.def.id)?.line ?? e.intents.map((i) => i.text).join(" · ") };
  for (const p of model.people) tips[`p:${p.slug}`] = { n: p.name, k: "Person", d: p.line ?? `In ${p.cases.length} ${fight}${p.cases.length === 1 ? "" : "s"}.` };
  for (const c of model.cases) tips[`k:${c.slug}`] = { n: folded(c.def.act) ? `An Act ${c.def.act} ${fight}` : c.def.name, k: `Act ${c.def.act} · ${tierSaid(model.game, c.def.tier, c.def.street)}`, d: folded(c.def.act) ? `Met in Act ${c.def.act}.` : `${hasSteps(model.game) ? `${c.steps.length} steps. ` : ""}Pays ${plain(model.own.pays?.(c.def.id) ?? c.pays).replace(/ \(rules? .*\)$/, "")}.` };
  // An icon's words link their terms, so a held icon tip nests (W1 r1 p1, looker-screen 8: the Hit tip's Guard and walls).
  for (const i of model.intentIcons) tips[`i:${i.glyph}`] = { n: i.name, k: "Intent icon", d: i.line, g: i.glyph, ...linked(i.line) };
  for (const f of model.flags) {
    // Nothing of an act folded away, unless the flag is of that act itself and only a page of it can name it.
    const changes = f.changes.filter((l) => l.act === null || !folded(l.act) || folded(f.acts[0]!)).map((l) => l.says);
    tips[`f:${f.slug}`] = { n: f.name ?? cap(f.meaning), k: flagsTitle(model), d: [cap(f.meaning), ...(changes.length === 0 ? [] : [`It changes this: ${changes.join("; ")}.`])].join(" ") };
  }
  for (const s of model.own.stops ?? []) tips[`s:${s.id}`] = { n: s.name, k: "Map stop", d: plain(s.line), ...linked(s.line) };
  const glyphs: Record<string, string> = {};
  for (const t of model.terms) if (t.glyph !== undefined) glyphs[t.glyph] = model.art.glyphs[t.glyph] ?? "";
  for (const i of model.intentIcons) glyphs[i.glyph] = model.art.glyphs[i.glyph] ?? "";
  return `window.YARD_TIPS=${JSON.stringify(tips)};\nwindow.YARD_GLYPHS=${JSON.stringify(glyphs)};\n`;
}
