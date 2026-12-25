// What the build does for a game's title and its story (../../node/early.ts), for the game of story-game.tsx, which has no folder
// and no manifest of its own: read by vite's runner, as a build reads a client (story-planted.touch.spec.ts).

import { storyOf } from "../../node/early-story.ts";
import type { Built, Client } from "../../node/early.ts";
import { EARLY_CSS, scriptOf, soundsFor, titlesOf, withEarlyTitle } from "../../node/early.ts";
import * as press from "../../../../tools/audio/press.ts";
import * as draw from "../../src/app/early-draw.tsx";
import client, { PICTURES } from "./story-game.tsx";

/** What each of its pictures weighs, KB. */
const KB = 60;

/** The page with its title in it, whose story's file it names and that of its sounds, and those files. */
export async function drawn(html: string): Promise<{ readonly html: string; readonly story: string; readonly sounds: Uint8Array }> {
  const game = client as unknown as Client, files = (globalThis as unknown as { storyFiles: Readonly<Record<string, string>> }).storyFiles;
  const built: Built = { urlOf: (file) => ((name) => (name === undefined ? null : `./assets/${name}.webp`))(PICTURES.find((p) => files[p] === file)), kbOf: () => KB };
  const { css } = draw.lookOf(game), titles = titlesOf(game, draw, "Tiny", built), story = (await storyOf(game, draw, built, css, [], []))!;
  const { file, clips, by } = (await soundsFor(game, titles, async () => press))!;
  const script = await scriptOf({ ...titles, story: { src: "./assets/story.js", kb: Math.ceil(story.code.length / 1024), first: story.first }, sounds: { src: "./assets/press.wav", clips, by } });
  return { html: withEarlyTitle(html, { named: [], shows: [], css, sheets: [], early: EARLY_CSS, faces: [], script }, () => null, () => KB), story: story.code, sounds: file };
}
