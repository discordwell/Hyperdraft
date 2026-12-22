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
import type { ActBegun } from "./shape.tsx";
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

/**
 * What is said as an act begins, over the one picture it begins on (the owner, 2026-12-07: a scene "to cap off the
 * previous act and to provide motivation for the new act"; 2026-12-20: short, "I kinda skip through it"). The picture
 * says the rest: Broadbill left stuck above them, the whale and the pack going on down; the whale come to rest, and the
 * pack in a ring round her. Whose the yellow light is, nobody may say before she is met.
 */
export const BEGUN: Readonly<Record<ActBegun, readonly Said[]>> = {
  2: [
    { scene: "a2-open", by: "scout", text: "What's the big yellow one, right at the bottom?" },
    { scene: "a2-open", by: "player", text: "I don't know. It isn't moving." },
  ],
  3: [
    { scene: "a3-open", by: "mate", text: "Carmine got there first." },
    { scene: "a3-open", by: "player", text: "Then we'll have to move him." },
  ],
};

/** What is said on the page of a won run: Maren home in the whale's jaw, her eggs hung from the bone, Bosun on guard. */
export const HOME: readonly Said[] = [
  { scene: "a3-end", by: "mate", text: "I'll keep the crabs off them." },
  { scene: "a3-end", by: "player", text: "I know you will." },
];

/** A speaker's name as the story's cast gives it. */
function nameOf(by: string): string {
  const name = story.cast.find((c) => c.id === by)?.name;
  if (name === undefined) throw new Error(`client/intro.ts: the story's cast has no ${by}`);
  return name;
}

/** A line as a page shows it, under its speaker's name. */
export const line = (s: Said) => ({ by: nameOf(s.by), text: s.text }) satisfies IntroLine;
const screens = SAID.map((lines, i): IntroScreen => ({ picture: ART.intro(i + 1), lines: lines.map(line) }));
const [first, ...rest] = screens;
if (first === undefined) throw new Error("client/intro.ts: the intro has no screen");

const pack = game.content.intro;
if (pack === undefined) throw new Error("the pack has no intro (content `intro`): its story stage writes one from its story's opening");

/** Who the player is and what she is doing, as the pack says them: the intro question's right answers, never shown. */
export const INTRO: Intro = { screens: [first, ...rest], who: pack.who, doing: pack.doing, draw: introPage };
