// The run's introduction (packages/shell/src/game.ts `Intro`; B5.24-intro-pictured, L109), the T7 words unit, round 1,
// 2026-12-20: three pictured screens before the first fight, so the player knows who Maren is and what she is doing.
// The title has said the hook already ("You are an octopus fighting your way down to a dead whale.", game.json), so the
// screens show the whale going down, why she follows it, and the villain as he first comes to her.
//
// Every line is the bible's own (bible/story.ts), said by its speaker there; the first two screens' are cut (LN2045,
// LN2061a: the bible's intro was 63 words; this is 48, read in a breath a screen) and keep the bible's sentences whole,
// so each is said as its speaker says it (client/test/intro.test.tsx holds it). The pack's own intro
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

/** All that is said in a scene of the bible. */
function linesIn(scene: string): readonly Said[] {
  return (story.scenes.find((s) => s.key === scene)?.lines ?? []).map(({ by, text }) => ({ scene, by, text }));
}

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
  linesIn("a1-call"),
];

/**
 * What is said as an act begins, over the one picture it begins on (the owner, 2026-12-07: a scene "to cap off the
 * previous act and to provide motivation for the new act"; 2026-12-20: short, "I kinda skip through it"). The picture
 * says the rest: Act 1's boss above them, as they left him (Broadbill without his sword, and that in the rock), the whale and the pack going on down; the whale come to rest, and the
 * pack in a ring round her. Whose the yellow light is, nobody may say before she is met.
 */
export const BEGUN: Readonly<Record<ActBegun, readonly Said[]>> = {
  2: linesIn("a2-open"),
  3: linesIn("a3-open"),
};

/** What is said on the page of a won run: Maren home in the whale's jaw, her eggs hung from the bone, Bosun on guard. */
export const HOME: readonly Said[] = linesIn("a3-end");

/** What is said as a fight of the bible is won. */
function closeOf(scene: string): Said {
  const close = story.scenes.find((s) => s.key === scene)?.close;
  if (close === undefined || close.text === "") throw new Error(`client/intro.ts: nothing is said as ${scene} is won`);
  return { scene, by: close.by, text: close.text };
}

/** A speaker's name as the cast of a run's story gives it. */
export function nameOf(by: string, of = story): string {
  const name = of.cast.find((c) => c.id === by)?.name;
  if (name === undefined) throw new Error(`client/intro.ts: the story's cast has no ${by}`);
  return name;
}

/** A line as a page shows it, under its speaker's name. */
export const line = (s: Said) => ({ by: nameOf(s.by), text: s.text }) satisfies IntroLine;

/** What Old Hollis says of Carmine beaten, in the won run's picture. */
export const TAKEN = line(closeOf("a3-boss"));

const screens = SAID.map((lines, i): IntroScreen => ({ picture: ART.intro(i + 1), lines: lines.map(line) }));
const [first, ...rest] = screens;
if (first === undefined) throw new Error("client/intro.ts: the intro has no screen");

const pack = game.content.intro;
if (pack === undefined) throw new Error("the pack has no intro (content `intro`): its story stage writes one from its story's opening");

/** Who the player is and what she is doing, as the pack says them: the intro question's right answers, never shown. */
export const INTRO: Intro = { screens: [first, ...rest], who: pack.who, doing: pack.doing, draw: introPage };
