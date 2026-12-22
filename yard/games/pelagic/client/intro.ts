// The run's introduction (packages/shell/src/game.ts `Intro`; B5.24-intro-pictured, L109), the T7 words unit, round 1,
// 2026-12-20: three pictured screens before the first fight, so the player knows who Maren is and what she is doing.
// The title has said the hook already ("You are an octopus fighting your way down to a dead whale.", game.json), so the
// screens show the whale going down, why she follows it, and the villain as he first comes to her.
//
// Every line is the bible's own (bible/story.ts), said by its speaker there, cut to a line or two a screen (LN2045,
// LN2061a: the bible's intro was 63 words; this is 48, read in a breath a screen). A line here keeps the bible's
// sentences whole, so it is said as its speaker says it (client/test/intro.test.tsx holds it). The pack's own intro
// (content/index.ts, what the text game prints) is all of a1-intro and no villain: ask T7-intro-lines asks gameplay to
// make it these screens, so the two games open alike.
//
// Each picture is a drawing made in code (LN2035, LN2038; art.tsx answers `panel/intro_<n>`). What each shows:
// 1. the shelf's edge, and a whale sinking past it, the gang on the ledge (a1-intro's first picture);
// 2. shapes rising toward the whale from all over the blue, and close by a huge grey shark, very slow (its second);
// 3. squid all round the gang, hundreds of them, flashing red and white, the biggest close (a1-call's picture, not
//    a1-intro's third: the villain's screen).

import type { Intro, IntroLine, IntroScreen } from "../../../packages/shell/src/game.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { introPage } from "./scenes.tsx";
import { ART } from "./shape.tsx";

/** A line of the bible's as a screen shows it: the scene it is from, its speaker's id in the cast, and its words. */
export type Said = { readonly scene: string; readonly by: string; readonly text: string };

/** The screens' lines, in order. */
export const SAID: readonly (readonly Said[])[] = [
  [
    { scene: "a1-intro", by: "scout", text: "Is it asleep?" },
    { scene: "a1-intro", by: "player", text: "No, Whisk, it's dead. It's going all the way to the bottom." },
  ],
  [
    { scene: "a1-intro", by: "elder", text: "One of those feeds the bottom for years." },
    { scene: "a1-intro", by: "player", text: "Then that's where I'm laying my eggs." },
  ],
  [
    { scene: "a1-call", by: "villain", text: "That whale is for my pack, every bit of it." },
    { scene: "a1-call", by: "player", text: "It's a big whale." },
    { scene: "a1-call", by: "villain", text: "It's a big pack." },
  ],
];

/** A speaker's name as the story's cast gives it. */
function nameOf(by: string): string {
  const name = story.cast.find((c) => c.id === by)?.name;
  if (name === undefined) throw new Error(`client/intro.ts: the story's cast has no ${by}`);
  return name;
}

const line = (s: Said): IntroLine => ({ by: nameOf(s.by), text: s.text });
const screens = SAID.map((lines, i): IntroScreen => ({ picture: ART.intro(i + 1), lines: lines.map(line) }));
const [first, ...rest] = screens;
if (first === undefined) throw new Error("client/intro.ts: the intro has no screen");

const pack = game.content.intro;
if (pack === undefined) throw new Error("the pack has no intro (content `intro`): its story stage writes one from its story's opening");

/** Who the player is and what she is doing, as the pack says them: the intro question's right answers, never shown. */
export const INTRO: Intro = { screens: [first, ...rest], who: pack.who, doing: pack.doing, draw: introPage };
