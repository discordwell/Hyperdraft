/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// What is heard. Every fight is about a noise: it is there for as long as the fight is, and when the last of them has
// signed it stops, and one hears the birds (letters 699 and 700, 2026-12-27). A noise is a loop in ../audio/ under the
// name its fight has in fight/people.ts `GROUPS`, `lawn.webm` and `lawn.m4a`, and the birds are `birds.*`. While a file
// is not there its place is silent.

import type { AudioBed, GameAudio } from "../../../packages/shell/src/game.ts";
import { bedsOf, sharedAudio } from "../../../packages/shell/src/audio/shared.ts";
import type { Shape } from "./engine.ts";

const BIRDS = "birds";
const files = import.meta.glob<string>("../audio/*.{webm,m4a}", { eager: true, query: "?url", import: "default" });
// None of them is music, so it is the volume of the sounds that moves them.
const beds: Readonly<Record<string, AudioBed>> = Object.fromEntries(Object.entries(bedsOf(files)).map(([name, bed]) => [name, { ...bed, bus: "effects" }]));

export const audio: GameAudio<Shape> = {
  ...sharedAudio<Shape>({}),
  beds,
  at: (o) => ("at" in o.page && o.page.at === "fight" ? { act: o.act, boss: o.page.group === o.chart.boss, who: o.page.group } : { act: o.act, boss: false }),
  bed: (page, { who }) => ((name) => (name !== undefined && beds[name] !== undefined ? name : null))(page === "fight" ? who : page === "reward" ? BIRDS : undefined),
};
