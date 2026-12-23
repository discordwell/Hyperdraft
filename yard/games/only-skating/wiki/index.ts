// The wiki's data for Only Skating, on what the game declares (packages/wiki/src/pack.ts `packWiki`).
//
// - `drawn`, `pictures`: the signs are the client's (client/glyphs.tsx); each fight's place and each foe is a picture drawn
//   for the wiki alone (client/skin/render/wiki.ts), and the cards' and parts' are the art run's finals, as in the game.
// - `glyphs`, `partGlyphs`, `mechChips`, `hitGlyph`: a foe's move as the fight draws it, and what each sign means (./signs.ts).
// - `look`: the game's own colours and letters (./look.ts).
// - `own.cardType`: what kind of card one is, as its face says it.
// - `own.caseParts`: what a fight's spot has of its own (mechanics/line/spots.ts), its sign and the words said beside it, and the size of a Bailiff who belongs to its room.
// - `own.health`, `own.enemyParts`: a Bailiff's size, which the debt sets by the act and a fight's room by itself.
// - `differ`: the quick start (./start.ts). `own.runParts`: the page of debts, spots and boards (./run.ts).
// - `own.held`: what gives the end of the game away.
// - `own.strongDeck`: the deck every fourth fight of the wiki's check of the foes' pages is played with.

import type { OwnPart, OwnSign } from "../../../packages/wiki/src/own.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import type { CardId, CaseId, EnemyId, Game } from "../../../packages/core/src/index.ts";
import { signRows, thingGlyph } from "../client/place-marks.ts";
import { card } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { godOf, roomSize } from "../mechanics/debt/bailiff.ts";
import { cardLineOf, caseLineOf } from "../mechanics/line/data.ts";
import { rowOf, spotSays, spotSign } from "../mechanics/line/spots.ts";
import { IDS } from "./terms.ts";
import { LOOK } from "./look.ts";
import { bailiffByAct, bailiffHealth, paysSaid, runParts } from "./run.ts";
import { START } from "./start.ts";
import { glyphs, hitGlyph, mechChips, partGlyphs } from "./signs.ts";

/** The Bailiffs a fight has in its own room, who are smaller than one who comes for a debt: his own page has the smallest he ever is. */
function itsBailiffs(caseId: string, game: Game): readonly OwnPart[] {
  const def = game.content.cases[caseId as CaseId];
  const gods = (def?.enemies ?? []).flatMap((e) => godOf(game.content.enemies[e.enemy]) ?? []);
  if (def === undefined || gods.length === 0) return [];
  const { hp, hit } = roomSize(game, def.act, gods[0]!);
  return [{ title: gods.length === 1 ? "Its Bailiff" : "Its Bailiffs", lines: [`${gods.length === 1 ? "He" : "Each of them"} stands at ${hp} health here, whoever you owe. He waits out turn 1, then hits for ${hit}, and twice as hard every turn after.`] }];
}

/** The place's sign as the fight's page and the map show it (client/place-marks.ts): its thing with the number that counts, then each picture beside it. */
function signOf(key: string): readonly OwnSign[] {
  const [plain, hard] = [spotSign(key, false)!, spotSign(key, true)!];
  const at = (n: string, onHard: string): string => (n === onHard ? n : `${n} (Hard ${onHard})`);
  const rows = signRows(plain.figure, plain.pays), hards = signRows(hard.figure, hard.pays);
  const { kind } = plain.figure;
  return [
    { glyphs: [thingGlyph(plain.thing), ...(kind === undefined ? [] : [kind])], n: at(plain.figure.n ?? "", hard.figure.n ?? ""), says: rowOf(key)!.name },
    ...rows.map((r, i) => ({ glyphs: r.glyphs, n: at(r.n, hards[i]?.n ?? r.n), says: r.says })),
  ];
}

export function caseParts(caseId: string, game: Game): readonly OwnPart[] {
  const key = caseLineOf(game, caseId as CaseId)?.trick;
  const [plain, hard] = key === undefined ? [null, null] : [spotSays(key, false), spotSays(key, true)];
  if (plain === null || hard === null) return itsBailiffs(caseId, game);
  return [...itsBailiffs(caseId, game), { title: "The spot", signs: signOf(key!), lines: [plain.says, plain.rule, ...(plain.pays === "" ? [] : [paysSaid(plain.pays)]), ...(hard.rule === plain.rule ? [] : [`On Hard: ${hard.rule}`])] }];
}

/** The health of a god's Bailiff, which the debt sets (mechanics/debt/bailiff.ts): in a fight that has him in its room, and where he comes for a debt. */
function health(foe: string, caseId: string | null): string | null {
  const god = godOf(game.content.enemies[foe as EnemyId]);
  if (god === null) return null;
  return caseId === null ? bailiffHealth() : String(roomSize(game, game.content.cases[caseId as CaseId]!.act, god).hp);
}

function enemyParts(foe: string): readonly OwnPart[] {
  const god = godOf(game.content.enemies[foe as EnemyId]);
  return god === null ? [] : [{ title: "When he comes for a debt", lines: bailiffByAct(god) }];
}

/** The two cards that bring down the first foes of a hard fight or a boss, so that the check meets whoever comes in after them. */
const strongDeck = Array.from({ length: 10 }, (_, i) => card(i % 2 === 0 ? "tough_crowd" : "broken_record"));

/** What a card's face says it is (client/table.tsx `faceKind`): a trick prints a symbol, a plain card none. */
function cardType(id: string): string {
  const def = game.content.cards[id as CardId]!;
  if (def.type === "junk") return "Junk";
  if (def.type === "habit") return "Style";
  return (cardLineOf(game, def)?.kind ?? null) === null ? "Plain card" : "Trick";
}

/** Whose figure a foe is drawn with, where it is another's by name (client/skin/render/wiki.ts): every Bailiff's, and Velvet's by the story's name for her. */
const figure = (foe: string): string => (foe.includes("bailiff") ? "bailiff" : foe === "velvet" ? "villain" : foe);
const PICTURES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.keys(game.content.enemies).map((id) => [`char/${id}/idle`, `foe/${figure(id)}`])),
  ...Object.fromEntries(Object.values(game.content.cases).map((c) => [c.place.plate, `place/${c.id.replaceAll("_", "-")}`])),
};

export const wikiData: PackWikiData = {
  drawn: "glyphs",
  look: LOOK,
  pictures: PICTURES,
  glyphs,
  partGlyphs,
  mechChips,
  hitGlyph,
  sectionTitles: { line: "The line", debt: "Debts" },
  differ: START,
  own: {
    caseParts,
    health,
    enemyParts,
    strongDeck,
    cardType,
    runParts,
    lines: { run: { title: "Debts, spots and boards", lede: "What a debt costs and what pays it, the undercity, every spot's trick, and the boards you can ride once you have won on Hard." } },
    // The last fight's own rules, and what the run has to have done for its other end.
    held: { rules: { "line.crowd": true, "line.velvet": true, "line.receiver": true, "debt.feats": "At the Last Park" }, terms: ["skate-with-her", IDS.eightByFour] },
  },
};
