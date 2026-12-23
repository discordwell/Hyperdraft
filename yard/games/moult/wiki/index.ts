// The wiki's data for Moult, on what the game declares (packages/wiki/src/pack.ts `packWiki`): its cards, relics, foes and
// fights are read from the pack, its words from terms.ts. Here is only what a person
// writes, and what its intents are drawn by.

import { cardTextAt, caseSlots } from "../../../packages/core/src/index.ts";
import type { MechChips } from "../../../packages/wiki/src/intents.ts";
import { loadTerms } from "../../../packages/wiki/src/load-terms.ts";
import type { WikiGame } from "../../../packages/wiki/src/build.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { packWiki } from "../../../packages/wiki/src/pack.ts";
import { CREDITS } from "../client/credits.ts";
import { game } from "../content/index.ts";
import { jarCards } from "../content/potions.ts";
import { CAST, MAN, OPEN, SHELLS } from "../mechanics/beasts/loy.ts";
import { MOULT } from "../mechanics/kinds.ts";
import { TUNING } from "../mechanics/moult.ts";
import { LOOK } from "./look.ts";
import { draw, glyphs, manifest } from "./pictures.ts";
import { PLACES } from "./leaves.ts";
import { LAST, foeParts, leafPart, runParts } from "./run.ts";

const { economy: eco, tuning } = game.content;

const differ: PackWikiData["differ"] = {
  lede: "Moult is a roguelike deckbuilder. You play Dame Gunnora Tull, a knight whose armour is her own shell.",
  standard: [
    `Each turn you have ${eco.energy} energy and draw ${tuning.draw} cards. When you end your turn, your hand goes to your discard pile.`,
    "Foes show what they will do before they act.",
    "A won fight pays pearls and a card. A hard fight pays a relic as well.",
    "Each act has a boss at its end. If you lose all your health the run is over.",
  ],
  different: [
    { title: "Your Shell stays on", text: `Shell stops damage, and what is left of it is still there next turn. A shell holds ${TUNING.holds} at first. What goes over is lost.`, rules: ["moult.shell"] },
    { title: "You hit harder by throwing it away", text: `Once a turn, for ${TUNING.cost} energy, you can moult. All your Shell goes, and you gain 1 Might for every ${TUNING.per} of it. Your shell holds ${TUNING.grows} more from then on.`, rules: ["moult.moult"] },
    { title: "Foes smell a moult", text: "A foe that was going to do anything but attack drops it and goes for you.", rules: ["moult.smell"] },
    { title: "Limbs come off", text: "Each one you have lost is a card fewer drawn each turn. A moult grows them all back.", rules: ["moult.limb"] },
    { title: "The old shell is still there", text: "Cards can stand it up in front of you, push it over on them, or have you eat it.", rules: ["moult.cast"] },
  ],
};

/** A foe's own deeds are drawn by their names, as the fight draws them (client/glyphs.tsx `wordGlyph`). */
const mechChips: MechChips = (op) => (op.id === MOULT ? [{ glyph: op.ev, n: typeof op.n === "number" && op.n > 0 ? String(op.n) : "", family: "board" }] : []);

export const wikiData: PackWikiData = {
  differ,
  sectionTitles: { moult: "Shell and moult" },
  // What the site has no page of: her jars.
  terms: jarCards.map((c) => ({ id: `jar-${String(c.id).slice(4)}`, name: c.name, kind: "term", short: cardTextAt({ game, combat: null }, c, 0), rules: [] })),
  // Who waits in an act you have not come to is folded away.
  foldsFrom: 2,
  partGlyphs: { hit: "hit", block: "guard", arrives: "arrive", flees: "flee", heal: "health", junk: "junk", hesitate: "still" },
  mechChips,
  glyphs: {
    ...glyphs,
    hit: { ...glyphs["hit"]!, title: "Hit", line: "It hits you for the number beside it. Your Shell stops it first." },
    guard: { ...glyphs["guard"]!, title: "Shell", line: "It gains the number beside it in Shell." },
    arrive: { ...glyphs["arrive"]!, title: "Arrives", line: "More of them come in." },
    health: { ...glyphs["health"]!, title: "Mends", line: "It heals the number beside it." },
    still: { ...glyphs["still"]!, title: "Does nothing", line: "Nothing this turn." },
  },
  credits: CREDITS,
  look: LOOK,
  own: { enemyParts: leafPart },
  // In the game a page of his comes only once he has stood there so.
  comesBack: { [SHELLS.king]: [...[...SHELLS.second, ...SHELLS.first].map((id) => `loy_${id}`), SHELLS.hers, CAST, OPEN, MAN] },
};

/** What a fight leaves is three cards to everybody who has not signed the Dealer's Contract, and that says so itself. */
const { offer: _contract, ...defining } = game.rules.mechanics.defining;
/**
 * The game as the site tells it: without its last fight, the shapes of who stands in it and the flags of the story. How it
 * ends stands on one page alone, behind a line that says so (run.ts), and that it can end two ways, nowhere.
 */
const told: typeof game = {
  ...game,
  rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } },
  content: {
    ...game.content,
    enemies: Object.fromEntries(Object.entries(game.content.enemies).filter(([id]) => !LAST.is(id))),
    // A fight that opens in two ways (content/foes/kit.ts `or`) opens here as its slots say, which is what the site reads; the other is told on each foe's page (run.ts `opensPart`).
    cases: Object.fromEntries(Object.entries(game.content.cases).filter(([id]) => id !== LAST.fight).map(([id, { mech: _or, ...c }]) => [id, c])),
    people: Object.fromEntries(Object.entries(game.content.people).filter(([id]) => id !== "loy")),
    flags: {},
    // Her jars have their words in the glossary; nobody owes her anything, and there is no page of people.
    favors: {},
  } as typeof game.content,
};
const named = await loadTerms(manifest);
/** The moult's own page has its leaf at its head. */
const terms = named === null ? undefined : { ...named, terms: named.terms.map((t) => (t.id === "moult" ? { ...t, page: [...PLACES.moult, ...t.page] } : t)) };
// Read only where the site is built: the marks are fought for.
const site: PackWikiData = { ...wikiData, comesBack: {}, own: { get runParts() { return runParts(); }, enemyParts: foeParts } };
const whole = packWiki({ title: manifest.title, ...(manifest.hook === undefined ? {} : { hook: manifest.hook }), game: told }, site, terms);
/** The whole of it, as its site is built (packages/wiki/bin/which-game.ts): with the pictures, a fight's that of the first who stands in it. */
export const wikiGame: WikiGame = {
  ...whole,
  source: () => {
    const s = whole.source();
    return { ...s, art: { ...s.art, place: (id) => `char/${String(caseSlots(game.content.cases[id as keyof typeof game.content.cases]!)[0]!.enemy)}/idle` } };
  },
  draw,
};
