// The wiki's data for Only Skating, on what the game declares (packages/wiki/src/pack.ts `packWiki`).
//
// - `drawn`, `pictures`: the signs are the client's (client/glyphs.tsx); each fight's place and each foe is a picture drawn
//   for the wiki alone (art/painted/lay.py), and the cards' and parts' are the art run's finals, as in the game.
// - `glyphs`, `partGlyphs`, `mechChips`, `hitGlyph`: a foe's move as the fight draws it, and what each sign means (./signs.ts).
// - `look`: the game's own colours and letters (./look.ts).
// - `own.cardType`: what kind of card one is, as its face says it.
// - `own.caseParts`: what a fight's spot has of its own (mechanics/line/spots.ts), its sign and the words said beside it, who comes to a daemon's own fight, and the signs The Great No puts up in his.
// - `own.health`, `own.enemyParts`: a daemon's size, which the debt sets by the act and by where he stands.
// - `differ`: the quick start (./start.ts). `own.runParts`: the page of debts, spots and boards (./run.ts).
// - `own.held`: what gives the end of the game away.
// - `own.strongDeck`: the deck every fourth fight of the wiki's check of the foes' pages is played with.

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { movesOf } from "../../../packages/wiki/src/behaviour.ts";
import type { OwnPart, OwnSign } from "../../../packages/wiki/src/own.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import type { CardId, CaseId, EnemyId, Game } from "../../../packages/core/src/index.ts";
import { andList, enemyMaxHp } from "../../../packages/core/src/index.ts";
import { CREDITS } from "../client/credits.ts";
import { signRows, thingGlyph } from "../client/place-marks.ts";
import { LIES_ON, card, fight, foe as foeId, looksLike } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { gods } from "../bible/story.ts";
import { NAMES, ONE_BAR, daemonOf, godOfFight, healthAt, lotsOf } from "../mechanics/debt/daemons.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { cardLineOf, caseLineOf } from "../mechanics/line/data.ts";
import { SIGNS } from "../mechanics/line/spots-hard.ts";
import { CLOCK, HAMMERS } from "../mechanics/line/spots-bosses.ts";
import { rowOf, spotSays, spotSign } from "../mechanics/line/spots.ts";
import { numberWord } from "../mechanics/line/words.ts";
import { letters } from "./letters.ts";
import { IDS } from "./terms.ts";
import { LOOK } from "./look.ts";
import { daemonParts, paysSaid, runParts } from "./run.ts";
import { START } from "./start.ts";
import { glyphs, hitGlyph, mechChips, partGlyphs } from "./signs.ts";

const tuned = debtTuning(game), capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Who comes to a daemon's own fight, by the act and the setting: his people first, and he last. */
function hisLots(caseId: string): readonly OwnPart[] {
  const god = godOfFight(caseId), act = Number(/^daemon_(\d)/.exec(caseId)?.[1] ?? 0);
  if (god === null) return [];
  const said = (hard: boolean): readonly string[] => lotsOf(tuned, god, act, hard).map((l) => `${l.n > 1 ? `${numberWord(l.n)} ${NAMES[l.key].many}` : NAMES[l.key].one}: ${healthAt(tuned, l.key, act, "road", hard) * (ONE_BAR.has(l.key) ? l.n : 1)} health${l.n === 1 ? "" : ONE_BAR.has(l.key) ? " in one bar" : " each"}${l.stepsIn > 0 ? `, and ${l.stepsIn} damage as he steps in` : ""}.`);
  const [plain, hard] = [said(false), said(true)];
  return [{ title: "Who comes", lines: [...plain.map((x, i) => (x === hard[i] ? capital(x) : `${capital(x)} On Hard: ${hard[i]}`)), `He has driven out whoever was there. The fight pays what theirs would have paid, and with him down you owe ${gods[god].name} nothing for that gift.`] }];
}

/** The place's sign as the fight's page and the map show it (client/place-marks.ts): its thing with the number that counts, then each picture beside it. */
function signOf(key: string): readonly OwnSign[] {
  const [plain, hard] = [spotSign(key, false)!, spotSign(key, true)!];
  const at = (n: string, onHard: string): string => (n === onHard ? n : `${n} (Hard ${onHard})`);
  // The price tag hangs on Hard alone: it is a row of its own, and none that stands against one of Regular's.
  const { priced, ...other } = hard.figure;
  const rows = signRows(plain.figure, plain.pays), hards = signRows(other, hard.pays);
  const { kind } = plain.figure;
  return [
    { glyphs: [thingGlyph(plain.thing), ...(kind === undefined ? [] : [kind])], n: at(plain.figure.n ?? "", hard.figure.n ?? ""), says: rowOf(key)!.name },
    ...rows.map((r, i) => ({ glyphs: r.glyphs, n: hards[i] === undefined ? `(Regular ${r.n})` : at(r.n, hards[i].n), says: r.says })),
    ...(priced === undefined ? [] : [{ glyphs: [priced.own, "health"], n: `(Hard \u2212${priced.costs})`, says: priced.rule }]),
  ];
}

/** The Great No's fight, and the signs he puts up in it: his place brings them (mechanics/line/spots-hard.ts), so no list of who is in the fight has them. */
const HIS = fight("a1-under-last");
const signs = Object.values(SIGNS).map((k) => foeId(k));
function itsSigns(caseId: string, game: Game): readonly OwnPart[] {
  const def = game.content.cases[caseId as CaseId];
  if (def === undefined || def.id !== HIS) return [];
  const [regular, hard] = (["regular", "hard"] as const).map((difficulty) => [...new Set(signs.map((id) => enemyMaxHp(game, { difficulty, day: 1 }, game.content.enemies[id]!, def)))].join(" or "));
  return [{ title: "His signs", lines: [`${andList(signs.map((id) => game.content.enemies[id]!.name))}: ${regular} health each, ${hard} on Hard. One of them stands in front of him as the fight starts.`] }];
}

export function caseParts(caseId: string, game: Game): readonly OwnPart[] {
  const key = caseLineOf(game, caseId as CaseId)?.trick;
  const [plain, hard] = key === undefined ? [null, null] : [spotSays(key, false), spotSays(key, true)];
  const its = [...hisLots(caseId), ...itsSigns(caseId, game)];
  if (plain === null || hard === null) return its;
  const { passes } = rowOf(key!)!;
  return [...its, { title: "The spot", signs: signOf(key!), lines: [plain.says, plain.rule, ...(plain.pays === "" ? [] : [paysSaid(plain.pays)]), ...(hard.rule === plain.rule || hard.rule === "" ? [] : [`On Hard: ${hard.rule}`]), ...(hard.tag === null ? [] : [`${hard.rule === "" ? "On Hard, in its place" : "And on Hard"}: ${hard.tag}`]), ...(passes === undefined ? [] : [`A daemon beside them for a debt is not one of them. ${passes}`])] }];
}

/** The health of one of the gods' daemons, which the debt sets by the act and by where he stands (mechanics/debt/daemons.ts): from the least to the most. */
function health(foe: string, caseId: string | null): string | null {
  const his = daemonOf(game.content.enemies[foe as EnemyId]);
  if (his === null) return null;
  const act = /^daemon_(\d)/.exec(caseId ?? "")?.[1];
  const all = (act !== undefined ? [healthAt(tuned, foe, Number(act), "road", false)] : [1, 2, 3].flatMap((a) => (["road", "gate"] as const).map((at) => healthAt(tuned, foe, a, at, false)))).filter((n) => n > 0);
  return all.length === 0 ? null : Math.min(...all) === Math.max(...all) ? String(all[0]) : `${Math.min(...all)} to ${Math.max(...all)}`;
}

/** Who else is painted of a foe, and what becomes of it. */
const PAINTED: Readonly<Record<string, readonly OwnPart[]>> = {
  town_clock: [{ title: "Who strikes it, and the way out", lines: [], painted: [{ art: "painted/town_clock/man", says: "The iron man under the face" }, { art: "felled/town_clock", says: "The face, once it is down" }] }],
};

/** What a foe does by the place it stands in and not by a move: the Gatehouse Clock's hour, the Giant's two hammers, the Pay Wagon's gun for each trick of her line, the signs The Great No nails up. */
const BY_ITS_PLACE: Readonly<Record<string, string>> = { town_clock: "a1-clock", giant: "a1-giant", pay_wagon: "a1-boss", old_no: "a1-under-last" };
/** The Block the Pay Wagon's doors put up as they shut, on Regular and on Hard. */
const DOORS = ((a) => [a.effect, a.hardEffect ?? a.effect].map((ops) => ops.flatMap((o) => (o.op === "gainBlock" ? [o.amount] : []))[0]))(game.content.enemies[foeId("pay_wagon")]!.pattern.actions[0]);
/** And when it does it, where its place's rule goes on for long. */
const WHEN: Readonly<Record<string, string>> = {
  town_clock: `From turn ${CLOCK.from} on it strikes as each of your turns ends.`,
  pay_wagon: `As your first turn ends its doors slam shut and put up ${DOORS[0]} Block, ${DOORS[1]} on Hard, which stays. Each time it fires it calls the next men up, more of them than the last time.`,
};
/** What its move does before anything has changed it, where the place makes more of it from then on. */
const BEGINS: Readonly<Record<string, string>> = { giant: `${HAMMERS.least} damage at first. ` };

function enemyParts(foe: string): readonly OwnPart[] {
  const place = BY_ITS_PLACE[foe];
  if (place !== undefined) {
    const [plain, hard] = [spotSays(place, false)!.rule, spotSays(place, true)!.rule], other = hard.split(/(?<=\.) /).filter((x) => !plain.includes(x));
    return [{ title: "What it does", place: "moves", lines: [`${andList(movesOf(game.content.enemies[foe as EnemyId]!.pattern).map((m) => m.name))}: ${BEGINS[foe] ?? ""}${plain}`, ...(WHEN[foe] === undefined ? [] : [WHEN[foe]]), ...(other.length === 0 ? [] : [`On Hard: ${other.join(" ")}`])] }, ...(PAINTED[foe] ?? [])];
  }
  if (signs.some((id) => id === foe)) return [{ title: "Where it stands", lines: [`${game.content.enemies[foeId("old_no")]!.name} puts it up in his fight, at the end of the undercity.`] }];
  return daemonParts(foe);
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

/** Whose figure a foe is drawn with, where it is another's by name (art/painted/lay.py), and Velvet's by the story's name for her. */
const figure = (foe: string): string => (foe === "velvet" ? "villain" : looksLike(foe));
const PICTURES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.keys(game.content.enemies).map((id) => [`char/${id}/idle`, `foe/${figure(id)}`])),
  ...Object.fromEntries(Object.values(game.content.cases).map((c) => [c.place.plate, `place/${c.id.replaceAll("_", "-")}`])),
};

/** Where the art run's finals are, from the repository's root. */
const FINALS = "art-runs/yard-only-skating/final/vigil";
const painted = (key: string): boolean => existsSync(fileURLToPath(new URL(`../../../../${FINALS}/card.${key}.webp`, import.meta.url)));
/** The picture of a card that is not painted yet, as its face has it; none in a copy without the art run, where no card has one. */
const files = Object.fromEntries(Object.entries(LIES_ON).flatMap(([key, on]) => (painted(key) || !painted(on) ? [] : [[`card/${key}`, `${FINALS}/card.${on}.webp`]])));

export const wikiData: PackWikiData = {
  files,
  drawn: "glyphs",
  look: LOOK,
  letters,
  pictures: PICTURES,
  glyphs,
  partGlyphs,
  mechChips,
  hitGlyph,
  sectionTitles: { line: "The line", debt: "Debts" },
  // What the game takes from elsewhere, the same list its own credits page draws.
  credits: CREDITS,
  differ: START,
  own: {
    caseParts,
    // On Hard the next ones step in beside the last who stands, in the places that say so (mechanics/line/spots.ts `spotBeside`).
    nextLot: (caseId, on) => (on === "hard" && rowOf(caseLineOf(game, caseId as CaseId)?.trick ?? "")?.beside === true ? "as soon as only one still stands" : null),
    health,
    enemyParts,
    strongDeck,
    cardType,
    runParts,
    lines: { run: { title: "Debts, spots and boards", lede: "What a debt costs and what pays it, the undercity, every spot's trick, and the boards you can ride once you have won on Hard." } },
    // The last fight's own rules, and what the run has to have done for its other end.
    held: { rules: { "line.crowd": true, "line.velvet": true, "line.receiver": true, "debt.feats": "In the last fight" }, terms: ["skate-with-her", IDS.eightByFour] },
  },
};
