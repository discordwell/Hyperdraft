// What the beast gives the shell's in-game wiki (packages/shell/src/game.ts `WikiParts`, `TutorialStep`; the YARD kit's
// design 2.2): its cards' faces as its own pages draw them (`cardFace`, and each card's upgraded faces, `upgradesOf`),
// the fight as a refused action's Why sends it (`why`), and the first fight's guide (`tutorial`).

import type { CardDef, CardFaceView, CardId, Game, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel, cardTextAt, tierMark, topTier } from "../../../packages/core/src/index.ts";
import type { CardFace, TutorialSeen, TutorialStep, WhyState } from "../../../packages/shell/src/game.ts";
import { compileTerms, findTerms, termsUsed } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { CORNERED, COUNTED } from "../content/keys.ts";
import { T, terms } from "../wiki/terms.ts";
import type { Model, Shape } from "./shape.tsx";
import { DRESS_TIPS } from "./dress.tsx";
import { CONTROL, TAKES_THING, besides } from "./shape.tsx";
import { freeNow } from "./cage.tsx";
import { cageOf, encounterOf, faceOf, loudNow, loudNumber, pageObs, presentedHand } from "./table.tsx";

/** A card of the pack at a tier as no fight prints it: what an offer, the deck and the wiki show. */
function faceAt(def: CardDef, tier: number, g: Game = game): CardFaceView {
  const face = def.type === "junk" ? null : tier > 0 ? def.upgraded : def.base;
  const text = cardTextAt({ game: g, combat: null }, def, tier);
  return { card: def.id, name: def.name, type: def.type, rarity: def.rarity, cost: face?.cost ?? null, symbols: [], upgraded: tier > 0, tier, tierMark: tierMark(g, def, tier), text, upgrade: null };
}

const defOf = (id: string, g: Game = game): CardDef | undefined => (g.content.cards as Readonly<Record<string, CardDef | undefined>>)[id as CardId];

/**
 * A card's face by its id, as an offer draws it (its Loud, its picture): the wiki's page `c:<id>`. It
 * asks for no picture to be drawn: the shell reads every card's face here for what it fetches ahead (art/ahead.ts).
 */
export function cardFace(id: string): CardFace | null {
  const def = defOf(id);
  if (def === undefined) return null;
  return faceOf(faceAt(def, 0), 0, null as Pick<Observation, "run"> | null);
}

/**
 * The card each upgrade makes of a card, from the pack (the owner, LN528, 2026-12-19: "right clicking on a card
 * selection should show upgrades"): the faces of every tier above the one given, up to the game's top. `upgraded` is
 * the tier the card stands at (true: 1). None for a card already at the top, or Junk.
 */
export function upgradesOf(cardId: string, upgraded: boolean | number, g: Game = game): CardFace[] {
  const def = defOf(cardId, g);
  if (def === undefined || def.type === "junk") return [];
  const from = typeof upgraded === "number" ? upgraded : upgraded ? 1 : 0;
  const out: CardFace[] = [];
  for (let tier = from + 1; tier <= topTier(g); tier++) out.push(faceOf(faceAt(def, tier, g), 0, null));
  return out;
}

/**
 * A card's upgrades by the shell's hook as kit/shell-things names it (`GameClient.upgradesOf(face, model)`; its
 * "Added" contract), for the merge of that unit into this branch: `upgradesOf: (face) => upgradesFor(face)` in
 * index.tsx. The card is the face's pack id (`id`, on every face the beast draws: table.tsx `faceOf`), else its name
 * with a trailing "+" dropped; its tier the face's `tier`, else 1 for a face marked upgraded. Null for a face the pack
 * does not hold: the shell then shows nothing. `g` is the game the run plays, whose deal may change every face.
 */
export function upgradesFor(face: CardFace, g: Game = game): readonly CardFace[] | null {
  const f = face as CardFace & { readonly id?: string; readonly tier?: number };
  const name = face.title.replace(/\+$/, "");
  const def = f.id !== undefined ? defOf(f.id, g) : Object.values(g.content.cards as Readonly<Record<string, CardDef>>).find((d) => d.name === name);
  return def === undefined ? null : upgradesOf(def.id, f.tier ?? face.upgraded, g);
}

/** The fight as a refused action's Why sends it: the hand's cards, and each thing by name, loose or in the cage. */
export function why(m: Model): WhyState | null {
  const enc = encounterOf(m.obs);
  if (enc === null) return null;
  const hand = presentedHand(m)?.hand.map((h) => (h.playable ? cardLabel(h) : `${cardLabel(h)} (not now${h.why ? `: ${h.why}` : ""})`)) ?? [];
  const things = enc.enemies.map((e) => ({ name: e.name, fright: e.maxHp - e.hp, nerve: e.maxHp }));
  return { hand, table: { things } };
}

/** The guide's words by the input in use: a finger taps, a mouse clicks, the keys pick. */
export const by = (s: TutorialSeen<Shape>, words: { readonly touch: string; readonly mouse: string; readonly keys: string }): string => words[s.input];

export const CAGE = "[data-open-cage]";
/**
 * Every thing and every number of the fight, the cage, his hand on its rail, and on a phone the card picked up: what the
 * guide's words speak about, and never stand on. Regression (played by finger, 2026-12-23): they lay over the words of the
 * card picked up.
 */
const FIGHT = `${CAGE}, [data-card-read], [data-figure-tip]:not([data-figure-tip="hero"]), [data-plate-of], [data-intent-of], [data-region="cage"], [data-pile-count], [data-rail], [data-zone="hand"], [data-peg]`;

/**
 * A card that can be played on a thing now, never merely the first in the hand: the first hand of most first fights
 * opens on Put Up Bars, Duck or Hello, Everybody!, which take no thing (beast-wiki verify r1, 2026-12-20). A hand with no
 * such card shows no ring, and its first play ends the step.
 */
export const AIMED_CARD = `[${TAKES_THING}] [data-card-zone="hand"], [data-card-zone="hand"][${TAKES_THING}]`;

/** The Loud of the card picked up, else of the last Loud card out this turn; null for neither. */
function loudInPlay(m: Model): number | null {
  const h = presentedHand(m);
  if (h === null) return null;
  const held = m.aim === null ? undefined : h.hand.find((c) => c.uid === m.aim);
  const n = held === undefined ? null : loudNow(pageObs(m), held);
  return n ?? h.out.reduce<number | null>((last, c) => loudNumber(pageObs(m), c) ?? last, null);
}

/** A card has been played after a Loud one this turn: what the noise did has been on the page for a whole card. */
const pastNoise = (m: Model): boolean => {
  const out = presentedHand(m)?.out ?? [];
  const first = out.findIndex((c) => loudNumber(pageObs(m), c) !== null);
  return first >= 0 && first < out.length - 1;
};

export const cageSeen = (m: Model) => cageOf(pageObs(m));

/** The first card of his hand that puts up bars as it is played now, by the plays' own previews; null for none. */
function barsCard(m: Model): number | null {
  const [turn, bars] = [pageObs(m)?.turn, cageSeen(m)?.bars ?? 0];
  const puts = (uid: number): boolean => m.legal.some((l) => l.action.t === "play" && (l.action.card as unknown as number) === uid && (turn?.previews[l.key]?.bars ?? 0) > bars);
  return presentedHand(m)?.hand.find((h) => puts(h.uid))?.uid ?? null;
}

export const END_TURN = `[data-control="${CONTROL.endTurn}"]`;
/** What the guide points at as it says what the cage pushes: END TURN once the bars hold; until then a card that puts some up, and the cage with none in the hand. */
export function doorAt(m: Model): string {
  if ((cageSeen(m)?.door.short ?? 0) <= 0) return END_TURN;
  const card = barsCard(m);
  return card === null ? CAGE : `[data-card-zone="hand"][data-card-uid="${card}"]`;
}

/** A door has shut on something, or something got out. */
const doorDone = (m: Model): boolean => {
  const c = cageSeen(m);
  return c !== null && (c.cells > 0 || c.things.some((x) => x.out > 0));
};

/**
 * The first fight's guide (the YARD kit's design 2.2): each step done by the player's own act, never a Next.
 * The shell keeps it to the first fight, lets it be skipped and never shows it again unasked.
 *
 * 2026-12-22 (the owner, BRIEF 5.99): "the odd rule is said at the start, with its number, before the first choice it
 * touches"; "every card is free, you may play the whole hand; noise frightens everything loose; what is in the cage
 * pushes on the door when you end the turn". One short line each, as it first matters.
 */
export const tutorial: readonly TutorialStep<Shape>[] = [
  {
    id: "free",
    says: (s) => {
      const n = freeNow(presentedHand(s.model)?.hand ?? []);
      return `All ${n} cards are free to play. ${by(s, { touch: "Tap", mouse: "Click", keys: "Pick" })} one, then what lights up.`;
    },
    at: AIMED_CARD,
    clear: FIGHT,
    done: (s) => s.model.aim !== null || s.step?.action.t === "play" || s.step?.action.t === "endTurn",
  },
  {
    // As a Loud card is picked up, beside the marks it puts on every thing not shut in; and after one was dragged out.
    id: "noise",
    says: (s) => {
      const n = loudInPlay(s.model) ?? 0;
      return `Loud ${n}: the noise frightens everything else by ${n}, in the cage too.`;
    },
    at: AIMED_CARD,
    clear: FIGHT,
    when: (s) => loudInPlay(s.model) !== null,
    done: (s) => s.step?.action.t === "endTurn" || pastNoise(s.model),
  },
  {
    id: "run",
    says: () => "Frighten a thing until it breaks, and it runs into your cage.",
    at: CAGE,
    clear: FIGHT,
    done: (s) => doorDone(s.model) || (cageSeen(s.model)?.door.heads ?? 0) > 0,
  },
  {
    id: "door",
    says: (s) => {
      const c = cageSeen(s.model)!;
      const push = `When you end the turn, what is in the cage pushes ${c.push}.`;
      const n = c.door.short;
      return n > 0 ? `${push} Put up ${n} ${c.bars > 0 ? "more " : ""}${n === 1 ? "bar" : "bars"} to shut it in.` : `${push} Your ${besides(c) === 0 ? `${c.bars} ` : ""}bars hold, and the door shuts.`;
    },
    // Regression (a fresh player on Hard, 2026-12-22, shot 0024): it said "Put up 8 bars" with its ring round END TURN.
    at: (s) => doorAt(s.model),
    clear: FIGHT,
    when: (s) => (cageSeen(s.model)?.door.heads ?? 0) > 0,
    done: (s) => doorDone(s.model),
  },
];

/**
 * A thing's wiki page by its enemy id (`e:<id>`, what wiki/ask.json holds), or null for an id the pack lacks. A thing first
 * met in the last act has its page held back until a run has come there: the shell opens no page it holds back.
 */
export const foePage = (enemy: string): string | null => (enemy in game.content.enemies ? `e:${enemy}` : null);

/** A trophy's wiki page by its id (`r:<id>`, what wiki/ask.json holds for every trophy of the pack), or null for an id the pack lacks. */
export function trophyPage(relic: string): string | null {
  return relic in game.content.relics ? `r:${relic}` : null;
}

/** The attribute that names a thing's wiki page on its anchor (`data-thing`, kit/shell-things' contract), or none. */
export const thingAttr = (page: string | null): Readonly<Record<string, string>> => (page === null ? {} : { "data-thing": page });

/** The control that opens a thing's wiki page where the game draws one of its own, in the word the shell's popouts use. */
export const TO_WIKI = "WIKI";

const COMPILED = compileTerms(terms);

/** The words the first fight teaches: every fight's page explains each at its number, so they are told where a text has no other. */
const TAUGHT: ReadonlySet<string> = new Set([T.fright, T.push, T.bars, T.cage, T.door, T.loose, T.quiet, T.block, T.prize]);

/** The game's words that `text` uses, a line each: "Chills: Whoever has them takes that much Fright …". Empty where it uses none. */
export function wordsExplained(text: string): string {
  const used = termsUsed(COMPILED, text), rare = used.filter((t) => !TAUGHT.has(t.id));
  return (rare.length > 0 ? rare : used).map((t) => `${t.name.charAt(0).toUpperCase()}${t.name.slice(1)}: ${t.short}`).join("\n");
}

/**
 * The wiki page of one of the game's own things by the words its tooltip opens with (LN496, the owner 2026-12-19:
 * "hovering over something should bring up a tooltip and clicking should bring up the wiki"): the first term its title
 * says ("Bars 4" is `t:bar`), or null where it says none. Drawn as `data-thing` (shell-things' contract).
 */
export function thingPage(title: string): string | null {
  const hit = findTerms(COMPILED, title)[0];
  return hit === undefined ? null : `t:${hit.term.id}`;
}

/** The terms of the signs on a thing whose titles say what they do and not their page's name (2026-12-23); any other's page is its title's (`thingPage`). */
const SIGN_TERMS: Readonly<Record<string, string>> = { jittery: T.jittery, guest: T.guest, [CORNERED]: T.cornered, [COUNTED]: T.counted };
export const signThing = (id: string): Readonly<Record<string, string>> => (SIGN_TERMS[id] === undefined ? {} : { "data-thing": `t:${SIGN_TERMS[id]}` });

/** What pointing at a trophy offered says. */
export function keepWords(t: { readonly name: string; readonly text: string }): { readonly title: string; readonly line: string } {
  return { title: `Keep ${t.name}`, line: "It works for the rest of the run." };
}

/**
 * The page of a tooltip the shell draws from the game's words, by its title (game.ts `WikiParts.thingPage`): the bar's
 * watchers and likes open a cell's page, which answers what they are for, and a title that is a term's word whole opens
 * the term's ("Hard", a new run's setting: its form reads the word after it, so the shell's own look at the forms misses it).
 */
export function tipPage(title: string): string | null {
  if (title === DRESS_TIPS.watching.title || title === DRESS_TIPS.liked.title) return "t:cell";
  const hit = findTerms(COMPILED, title)[0];
  return hit !== undefined && hit.start === 0 && hit.end === title.length ? `t:${hit.term.id}` : null;
}
