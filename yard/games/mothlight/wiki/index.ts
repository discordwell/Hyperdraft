// The wiki's data for Mothlight, on what the game declares (packages/wiki/src/pack.ts `packWiki`).
//
// - `foldsFrom`: what waits in Act 2 is a surprise too, since its boss comes back as something else when it falls. Its
//   foes and fights stand folded away until a reader asks, as Act 3's do in every wiki.
// - `comesBack`: and each shape one of those bosses rises as. The boss's own page says that it comes back from the start,
//   as its plate does; a shape's page, with its health and moves, opens once it has stood in front of the player.
// - `differ`: the front page's word on what this game does that others do not.
// - `drawn`, `files`: its waters and most of its cards are drawn in code (client/art.tsx); its foes, lanterns and finds stand in files of their own.
// - `look`: the game's own inks and letters (look.ts).
// - `own.caseParts`: who comes into a fight once its first foes have fallen (foes.ts).
// - `own.enemyParts`: the moves of a foe whose next one hangs on what you do, by its rule (foes.ts).

import { readdirSync } from "node:fs";
import type { ComesBack, PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { GONE } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { WICK_TUNING, darkRule, flameOf } from "../mechanics/wick.ts";
import type { Trait } from "../mechanics/foes.ts";
import { caseParts, enemyParts } from "./foes.ts";
import { FRONT, LOOK } from "./look.ts";

const PICTURES = "yard/games/mothlight/client/pictures";
/** The game's own files of a kind, by the keys its content names them with. */
const own = (kind: "card" | "relic", folder: string): Record<string, string> => Object.fromEntries(readdirSync(new URL(`../client/pictures/${folder}/`, import.meta.url)).map((file) => [`${kind}/moth_${file.slice(0, -5)}`, `${PICTURES}/${folder}/${file}`]));
/** Each foe as it stands in the fights, lit, from the file the last page shows it by (export-panels.mjs draws them), the cards that are painted, every lantern and find, and the opening's first picture. */
const files: Readonly<Record<string, string>> = {
  [FRONT]: `${PICTURES}/harbour.webp`,
  ...Object.fromEntries(Object.keys(game.content.enemies).map((id) => [`char/${id}/idle`, `${PICTURES}/cast/foe-${id}.webp`])),
  ...own("card", "card"),
  ...own("relic", "find"),
};

const comesBack: ComesBack = Object.fromEntries(
  Object.values(game.content.enemies).flatMap((foe) =>
    ((foe.mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? []).flatMap((t) => (t.is === "returns" ? [[foe.id, t.then.flatMap((rise) => ("held" in rise ? [...rise.held, ...rise.spent] : rise))]] : [])),
  ),
);

const { economy: eco, tuning } = game.content;
const { spark } = WICK_TUNING;

const differ: PackWikiData["differ"] = {
  lede: "Mothlight is a roguelike deckbuilder. You play Pip, a moth with a lantern, and cross a dark sea to light its three beacons.",
  standard: [
    `Each turn you have ${eco.energy} energy and draw ${tuning.draw} cards. When you end your turn, your hand goes to your discard pile.`,
    "Foes show what they will do before they act. Block takes a hit before you do.",
    "A won fight pays buttons and a card. Hard fights and beacons pay a relic as well.",
    "There are three acts, each with a boss at its end. If you lose all your health the run is over.",
  ],
  different: [
    {
      title: "The last energy is worth keeping",
      text: `End a turn with exactly 1 energy left and you gain ${spark} Flame. Each Flame adds 1 damage to every hit for the rest of the fight.`,
      rules: ["wick.spark"],
    },
    {
      title: "Your lantern remembers how you won",
      text: `Win with exactly 1 energy left and a light is lit in your lantern. The next fight starts with ${flameOf(1)} Flame, and ${WICK_TUNING.more} more for each light after the first. Win any other way and they go out, and each heals you ${WICK_TUNING.warm}. ${darkRule}`,
      rules: ["wick.carry", "wick.dark"],
    },
    {
      title: "Cards burn",
      text: "Some cards burn when you play them and some burn others. A burned card is gone for this fight and back in your deck for the next, and many cards do more for each one burned.",
      rules: [],
    },
    {
      title: "Foes answer you",
      text: "Most foes have a rule of their own, on a mark under them: one steps in front of your first attack, another hits harder for each energy you hold. From Act 2 on some fights hold more foes than you see, and a mark says who comes next.",
      rules: [],
    },
    {
      title: "The sea is dark",
      text: "The chart shows every stop from the start. Only a lit lantern shows what waits in the dark water.",
      rules: [],
    },
  ],
};

export const wikiData: PackWikiData = { drawn: "client", files, look: LOOK, foldsFrom: 2, comesBack, differ, own: { enemyParts, caseParts, gone: GONE } };
