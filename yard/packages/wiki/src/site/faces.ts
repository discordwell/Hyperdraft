// The pictures pages are made of: a card's face as the game draws it, an
// intent's chips, a relic's medal, an enemy's and a person's portrait tile,
// and the rich-text options every page passes. Each is HTML built from the
// model; the art itself is filled in by the game's client (html.ts picture).

import { mechFoeBody, relicWord, wordsOf } from "@yard/core";
import { foeHealth } from "../behaviour.ts";
import type { Term } from "../glossary.ts";
import { termPath } from "../glossary.ts";
import type { Chip } from "../intents.ts";
import { healthSaid, roleSaid } from "../cases.ts";
import type { CardFacts, EnemyFacts, Model, PersonFacts, RelicFacts } from "../model.ts";
import { relicRarity } from "../model.ts";
import type { RichOpts } from "./html.ts";
import { a, esc, glyph, picture, rel, rich } from "./html.ts";

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function ro(model: Model, from: string, self?: string): RichOpts {
  const glyphOf = (t: Term) => t.glyph ?? null;
  return self === undefined ? { from, terms: model.terms, book: model.book, entities: model.entities, glyphOf } : { from, terms: model.terms, book: model.book, entities: model.entities, glyphOf, self };
}

/** As `ro`, for a card's or a relic's own text, where a thing named as the game is the thing (model.ts `playEntities`). */
export function roPlay(model: Model, from: string, self?: string): RichOpts {
  return { ...ro(model, from, self), entities: model.playEntities };
}

export const cardPath = (c: CardFacts) => `cards/${c.slug}.html`;
export const relicPath = (r: RelicFacts) => `relics/${r.slug}.html`;
export const enemyPath = (e: EnemyFacts) => `enemies/${e.slug}.html`;
export const personPath = (p: PersonFacts) => `people.html#${p.slug}`;

/** A card's symbols as the face shows them: each glyph on its chip, with its name for a screen reader and the tooltip. */
export function symbolChips(model: Model, from: string, symbols: readonly string[]): string {
  if (symbols.length === 0) return "";
  return symbols
    .map((s) => {
      const t = model.terms.find((x) => x.kind === "symbol" && x.id === s);
      return t === undefined ? `<span class="sym">${glyph(s)}<span class="vh">${esc(s)}</span></span>` : a(from, `glossary.html#t-${t.id}`, `${glyph(t.glyph ?? s)}<span class="vh">${esc(t.name)}</span>`, `sym sym-${esc(s)}`, ` data-tip="t:${esc(t.id)}"`);
    })
    .join("");
}

/**
 * A card's rarity mark as the game prints it on every face (the client's shared/ui/card/rarity.tsx; the owner,
 * 2026-12-06, BRIEF 5.14: "Also card rarity should have a visual indication"): an uncommon's small pale blue corner
 * with a diamond, a rare's large gold corner with a star. A common, a starter or a special card is plain.
 */
const RARITY_MARK: Readonly<Record<string, { readonly size: string; readonly ink: string; readonly sign: string; readonly glyph: string; readonly path: string }>> = {
  uncommon: { size: "small", ink: "blue", sign: "diamond", glyph: "◆", path: "M5 0.7L9.3 5L5 9.3L0.7 5Z" },
  rare: { size: "large", ink: "gold", sign: "star", glyph: "★", path: "M5 0.2L6.08 3.52L9.57 3.52L6.74 5.57L7.82 8.88L5 6.83L2.18 8.88L3.26 5.57L0.43 3.52L3.92 3.52Z" },
};

/** The words for a rarity's corner, its ink named as the game's look has it (look.ts): "Uncommon: a small blue corner, a diamond". */
function rarityTitle(model: Model, rarity: string, m: (typeof RARITY_MARK)[string]): string {
  return `${cap(rarity)}: a ${m.size} ${model.look?.rarity[rarity as "uncommon" | "rare"].name ?? m.ink} corner, a ${m.sign}`;
}

/** The printed corner, for a face's top right; nothing for an unmarked rarity. */
export function rarityCorner(model: Model, rarity: string): string {
  const m = RARITY_MARK[rarity];
  if (m === undefined) return "";
  const title = esc(rarityTitle(model, rarity, m));
  return `<span class="rarity-corner" data-rarity-mark="${rarity}" role="img" aria-label="${title}" title="${title}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M0 0H10V10Z"/><path class="g" d="${m.path}" transform="translate(5.1 0.9) scale(0.4)"/></svg></span>`;
}

/** The rarity in a fact: its glyph in its ink, then its name. */
export function rarityName(model: Model, rarity: string): string {
  const m = RARITY_MARK[rarity];
  return m === undefined ? esc(cap(rarity)) : `<span class="rarity-glyph" data-rarity="${rarity}" title="${esc(rarityTitle(model, rarity, m))}" aria-hidden="true">${m.glyph}</span> ${esc(cap(rarity))}`;
}

/**
 * Whether a card's upgraded face reads differently from its face: its words, its cost or its head. A face that differs only by its
 * tier's name gets no + and no second face (W1 r1 p1, looker-screen 4: on 63 of the fourth game's cards the + changed
 * nothing but the metal in the title).
 */
export function upgradeShows(c: Pick<CardFacts, "text" | "upgraded" | "cost" | "upgradedCost" | "head" | "upgradedHead" | "symbols" | "upgradedSymbols">): boolean {
  return c.upgraded !== null && (c.upgraded !== c.text || c.upgradedCost !== c.cost || c.upgradedHead !== c.head || c.upgradedSymbols.join() !== c.symbols.join());
}

/**
 * A card's face, as the game's skin draws it: the type's colour on the name bar, the cost on its disc, the art, the
 * type, the text and the symbols, and its rarity's frame and corner. `link`: the face links to the card's page.
 */
export function cardFace(model: Model, from: string, c: CardFacts, upgraded: boolean, link: boolean): string {
  const text = upgraded ? (c.upgraded ?? c.text) : c.text;
  const cost = upgraded ? c.upgradedCost : c.cost;
  const head = upgraded ? c.upgradedHead : c.head;
  // Named as every screen names it at that tier (core cardLabel, X4c): "Jab+", "Pick (bluesilver)".
  // The owner, 2026-12-24, for every game: "cards should show if they have an upgrade or not. Little + next to the card
  // title!" An exact wish: the + is heavier than the name, in a colour of its own, and stays at the last word's end.
  const name = esc(upgraded && c.upgradedName !== null ? c.upgradedName : c.name).replace(/\++$/, (plus) => `<b class="cf-plus">${plus}</b>`);
  const title = link ? a(from, cardPath(c), name, "cf-title") : `<span class="cf-title">${name}</span>`;
  return `<article class="cardface cf-${c.def.type}${upgraded ? " cf-up" : ""}" data-rarity="${esc(c.def.rarity)}">${rarityCorner(model, c.def.rarity)}
<div class="cf-bar">${cost === null ? "" : `<span class="cf-cost" title="Energy">${cost}</span>`}${title}</div>
${picture(c.art, "", "cf-art")}
<div class="cf-type">${head === null ? esc(c.typeName) : rich(head, roPlay(model, from))}${c.def.type === "junk" ? "" : ` · ${esc(cap(c.def.rarity))}`}</div>
<p class="cf-text">${rich(text, roPlay(model, from))}</p>
<div class="cf-syms">${symbolChips(model, from, upgraded ? c.upgradedSymbols : c.symbols)}</div>
</article>`;
}

/** Where a chip's meaning is: a status's glossary entry, or the intent icons' key for any other glyph. */
export function chipMeaning(model: Model, c: Chip): { readonly tip: string; readonly path: string; readonly name: string } {
  const p = c.part;
  const status = p.part === "status" ? model.terms.find((t) => t.kind === "status" && t.id === p.status) : undefined;
  if (status !== undefined) return { tip: `t:${status.id}`, path: termPath(status), name: status.name };
  const g = model.art.partGlyph(p);
  const icon = model.intentIcons.find((i) => i.glyph === g);
  return { tip: `i:${g}`, path: intentIconPath(g), name: icon?.name ?? g };
}

/**
 * One intent chip as the fight screen draws it: the glyph on its family's colour, the number beside it, its meaning on
 * hover, and a link to it. `from` null: the chip sits inside another link (an enemy's tile), so it only shows the tooltip.
 */
export function chipHtml(model: Model, c: Chip, from: string | null): string {
  const g = model.art.partGlyph(c.part);
  const n = c.n === "" ? "" : `<b>${esc(c.n)}</b>`;
  const m = chipMeaning(model, c);
  const inner = `${chipGlyph(model, g, m.name)}${n}`;
  const tip = ` data-tip="${esc(m.tip)}"`;
  return from === null ? `<span class="chip chip-${c.family}"${tip}>${inner}</span>` : a(from, m.path, inner, `chip chip-${c.family}`, tip);
}

/**
 * A chip's glyph, its name kept for a screen reader unless its name stands beside it (`named`: the glossary's key); a
 * glyph the game gives no drawing is its name in words, never an empty circle (W1 r2, looker-rules F3, looker-screen 3:
 * every intent chip was a bare pill and a number).
 */
export function chipGlyph(model: Model, g: string, name: string, named = false): string {
  if ((model.art.glyphs[g] ?? "") === "") return `<span class="chip-word">${esc(name)}</span>`;
  return named ? glyph(g) : `${glyph(g)}<span class="vh">${esc(name)}</span>`;
}

export function chipsHtml(model: Model, chips: readonly Chip[], from: string | null): string {
  return `<span class="chips">${chips.map((c) => chipHtml(model, c, from)).join("")}</span>`;
}

/** An intent glyph's entry in the glossary's key of intent icons. */
export function intentIconPath(glyphName: string): string {
  return `glossary.html#i-${glyphName}`;
}

/** An enemy's picture as the fight draws it, its shade included. */
export function enemyPicture(e: EnemyFacts, alt: string, cls: string): string {
  return picture(e.look.art, alt, cls, e.look.shade === null ? undefined : `shade-${e.slug}`);
}

/**
 * An enemy's health as its tile and tooltip say it: its full figure, and its figure on Hard where that differs ("29 nerve,
 * 32 on Hard"; W1 r2, looker-first-timer 3: a Hard fight's tile gave only the Regular figure). `caseId`: the fight whose page it is on.
 */
export function hpSaid(model: Model, e: EnemyFacts, caseId: string | null = null): string {
  // A creature with a body of its own is said by it (core mechanic.ts `foeBody`: Pelagic's "1/5").
  const body = mechFoeBody(model.game, e.def.id);
  if (body !== null) return body;
  const own = model.own.health?.(e.def.id, caseId) ?? null;
  if (own !== null) return `${own} ${healthSaid(model.game)}`;
  const { regular, hard } = foeHealth(model.game, e.def);
  return `${regular} ${healthSaid(model.game)}${hard === null ? "" : `, ${hard} on Hard`}`;
}

/** What kind of foe it is, in the game's own words where it has them (own.ts `foe`), else its role. */
export const foeKind = (model: Model, e: EnemyFacts): string => model.own.foe?.(e.def.id)?.role ?? roleSaid(model.game, e.def.role);

/** An enemy's portrait tile: its figure, name, role and HP, and the chips of every intent it can show. */
export function enemyTile(model: Model, from: string, e: EnemyFacts, caseId: string | null = null): string {
  return `<a class="tile-enemy" href="${esc(rel(from, enemyPath(e)))}" data-tip="e:${esc(e.slug)}">
${enemyPicture(e, e.def.name, "pic-figure")}
<span class="te-name">${esc(e.def.name)}</span>
<span class="te-meta">${esc(foeKind(model, e))} · ${esc(hpSaid(model, e, caseId))}</span>${model.own.foe !== undefined ? "" : `
<span class="te-chips">${e.intents.map((i) => chipsHtml(model, i.chips, null)).join("")}</span>`}
</a>`;
}

export function relicMedal(model: Model, from: string, r: RelicFacts, link: boolean): string {
  const name = link ? a(from, relicPath(r), esc(r.def.name), "rm-name") : `<span class="rm-name">${esc(r.def.name)}</span>`;
  return `<article class="relic rm-${esc(r.def.rarity)}">${picture(r.art, "", "pic-relic")}<div class="rm-body">${name}<span class="rm-rarity">${esc(cap(relicRarity(r.def.rarity)))} ${esc(relicWord(wordsOf(model.game)))}</span><p class="rm-text">${rich(r.text, roPlay(model, from))}</p></div></article>`;
}

export function personTile(from: string, p: PersonFacts, link: boolean): string {
  const inner = `${p.art === null ? '<span class="pic pic-bust pic-none"></span>' : picture(p.art.art, p.name, `pic-bust pic-as-${p.art.kind}`, undefined, p.art.focus)}<span class="tp-name">${esc(p.name)}</span>`;
  return link ? `<a class="tile-person" href="${esc(rel(from, personPath(p)))}" data-tip="p:${esc(p.slug)}">${inner}</a>` : `<span class="tile-person">${inner}</span>`;
}

