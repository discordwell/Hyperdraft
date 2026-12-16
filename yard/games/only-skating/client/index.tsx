/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's client: the shell (packages/shell/src/game.ts) over the chassis with the game's pack, wired from what
// each file of the client exports (the table at the end of shape.tsx; T7 r1, the architect's plan). The shell's build
// reaches this module as `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in
// (packages/shell/vite.config.ts), so changing either is one edit to game.json.

import type { Game } from "../../../packages/core/src/index.ts";
import { statusTableOf } from "../../../packages/core/src/index.ts";
import type { GameClient, GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { STATUS } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { GIFT_NAMES } from "../mechanics/debt/fight.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { spinTimes } from "../mechanics/line/landing.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { TRICK_KINDS } from "../mechanics/types.ts";
import { numberWord } from "../mechanics/line/words.ts";
import { art, stage } from "./art.tsx";
import { cues } from "./beats.tsx";
import { CREDITS } from "./credits.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import { hardLine } from "./hard.ts";
import { INTRO } from "./intro.ts";
import type { Shape } from "./shape.tsx";
import { GIFTS } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { viewsOf } from "./views.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of. A test outside a build has no env, and reads this game's id for the id and the title. */
const id = env["VITE_YARD_GAME"] ?? "only-skating";

/** "A, B or C". */
const either = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} or ${xs[xs.length - 1]}`);
/** A multiplier as the line's dial shows it: "×1.25", "×4". */
const times = (x: number): string => `×${Number(x.toFixed(2))}`;
const cardsFewer = (n: number): string => (n === 1 ? "a card fewer" : `${numberWord(n)} cards fewer`);

/**
 * The game's terms in the words a card, a part and a gift say, each with its meaning a hover away. The shell marks a
 * keyword in rules text alone (cards and things offered: packages/shell/src/ui/card/keywords.ts), any case, with a
 * plural s and no other ending. So:
 * - a term is a keyword only where that text says it (test/words.test.tsx holds it): her marks (Grabbed, Roped,
 *   Whistled, Winded), the sand and a seized trick are said by their own chips, never by rules text;
 * - each form a text says is its own key (land and landing, ridden and riding, bail and bailed);
 * - Hold is not one: any case, it would mark "the gods you hold" (Owe It, Cracked Deck) and "the line holds" (Wind Up)
 *   with Hold's meaning (ask T7-hold-word). The grab's line says what Hold does, beside every card that gives it.
 * Every number is the pack's, read from its tuning, so a tuned number never leaves a meaning behind. The meanings are
 * the game's own words to the player: plain, with no word of the voice page's list (docs/yard/only-skating/words/
 * VOICE.md) but a name's (WORDS.md rules 9 and 7).
 */
export function keywordsOf(g: Game): Readonly<Record<string, string>> {
  const t = lineTuning(g);
  const d = debtTuning(g);
  const degrees = t.seven20 * 180;
  const steps = Array.from({ length: Math.max(0, t.seven20 - 1) }, (_, i) => times(spinTimes(t, i + 1)));
  const stepsAt = steps.length === 1 ? `${steps[0]} at one` : `${steps.slice(0, -1).join(", ")} and ${steps[steps.length - 1]} at one to ${numberWord(steps.length)}`;
  const note = (status: string): string | null => statusTableOf(g).find((s) => s.id === status)?.note ?? null;
  const kinds = numberWord(TRICK_KINDS.length);
  const suits = `Every fight's spot suits one kind, and while the spot is open, a trick of that kind adds ${t.spotBonus} more.`;
  const landing = "Landing ends your turn: the line hits the foe you choose for its number. If that foe falls, the rest carries on to the next. Then the line is empty.";
  const riding = `Riding on ends your turn with the line kept open into the next. While it rides, every hit on you is ${t.closing} more for each turn it has ridden, and a hit bigger than your Block loses it.`;
  // T7 r2 (looker-rules 11): since T5 (finding 12) one Hold spent keeps the line through the rest of their turn.
  const lost = "While your line rides, a hit bigger than the Block you have left loses the whole line. A Hold on the line takes that hit instead, and the line holds for the rest of their turn.";
  const rattle = note(STATUS.rattled);
  const slow = note(STATUS.slowed);
  const breath =
    d.breath === "winded"
      ? `While you owe, a turn of theirs that takes your health leaves you ${cardsFewer(d.winded)} on your next turn.`
      : "While you owe, the Bailiff of your oldest debt comes in at every hard fight.";
  return {
    line: "Your line adds up the tricks you play. It hits nothing until you end your turn by landing it on a foe. Ride on instead, and it stays open into your next turn.",
    trick: "A trick is a card that adds to your line. It hits nothing until the line lands.",
    land: landing,
    landing,
    ridden: riding,
    riding,
    spin: `It is one of the ${kinds} kinds of trick, and it turns the line so it lands for more. ${suits}`,
    "half turn": `A half turn is 180 degrees. A landing is multiplied by the line's half turns: ${stepsAt}, and ${times(spinTimes(t, t.seven20))} at ${numberWord(t.seven20)}, which is a ${degrees}.`,
    ...(t.unwind === "half" ? { unwind: "Each time a riding line comes through their turn, its spin drops a half turn." } : {}),
    flip: `It is one of the ${kinds} kinds of trick. ${suits}`,
    grind: `It is one of the ${kinds} kinds of trick. ${suits}`,
    grab: `It is one of the ${kinds} kinds of trick, and it gives the line Hold. A hit that would lose a riding line spends one Hold instead, and the line holds for the rest of their turn. You still take the hit. ${suits}`,
    bail: lost,
    bailed: lost,
    Block: "A hit takes Block before it takes health. Yours is gone when your next turn starts.",
    ...(rattle === null ? {} : { Rattle: rattle }),
    ...(slow === null ? {} : { Slow: slow }),
    // The first-timer (T7 r1 p1, found 6): the debt's meaning said nothing of the Bailiff it brings.
    debt: `The price of the dark gods' help. ${breath} If your riding line is lost while you owe, or at the act's boss, a Bailiff comes for it. A landing of ${degrees} or more lets your oldest debt go${d.letoffWhen === "standing" ? " if its Bailiff stands" : ""}.`,
    gift: `A gift is help from the dark gods: ${either(GIFTS.map((x) => GIFT_NAMES[x]))}. Each one comes with a debt.`,
    Bailiff: `He comes for a debt: when a riding line is lost while you owe, and for every debt at the act's boss. While he stands, his debt's gift does not work and you draw ${cardsFewer(d.winded)}. Beat him and the debt is paid, and he takes the gift.`,
    Exhaust: "Once played, it is out of your deck until the fight ends.",
  };
}

/** What a trick is, on its face's kind tag. Every attack card of the pack is a trick (test/words.test.tsx holds it). */
const TRICK = "It is a trick: played, it joins your line and hits nothing until the line lands.";

/**
 * Every string here is a player's, held to docs/yard/harness/WORDS.md and the game's voice page, in the pack's names.
 * The title and the hook are the manifest's; the introduction is the pack's (intro.ts).
 */
export const words: GameWords = {
  intro: INTRO,
  title: env["VITE_YARD_TITLE"] ?? id,
  hook: env["VITE_YARD_HOOK"] ?? null,
  // The map is "Map", never the zine (VOICE.md: a control's words stay plain).
  drawers: { deck: "Deck", map: "Map" },
  keywords: keywordsOf(game),
  block: { word: "Block", line: "A hit takes Block before it takes health." },
  // A face's kind tag, by the kind its face shows (table.tsx `faceOf`: the card's type); "trick" where a face says it.
  kinds: { attack: TRICK, trick: TRICK, skill: "It is not a trick: it does what it says when played.", junk: "It takes a place in your hand, and nothing plays it." },
  credits: CREDITS,
  hard: hardLine(game.content),
};

/**
 * The client with its pages dressed as `dress` says (dress.tsx): the views drawn in its window and under its bar, and the
 * window handed to the shell (`GameClient.frame`). This game has none (DRESS is null).
 */
export const clientWith = (dress: Dress | null): GameClient<Shape> => ({
  ...client,
  views: viewsOf(dress),
  ...(dress === null ? {} : { frame: dress.frame }),
});

const client: Omit<GameClient<Shape>, "views" | "frame"> = {
  id,
  ns: namespaceOf(id),
  words,
  engine,
  skin: skins,
  art,
  glyphs,
  slice,
  cues,
  stage,
  // The gesture table (gestures.tsx): a card dragged onto the stage or its foe, the line dragged onto a foe to land,
  // the kicktail sticker clicked to ride on or end the turn, every other action clicked.
  gestures,
  frames,
  facts,
  // No sound yet: the audio stage writes the table and hands `at: bedAt(game)` (audio.ts) with it.
  audio: null,
  hooks: null,
};

export default defineGame<Shape>(clientWith(DRESS));
