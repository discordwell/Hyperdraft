// The parts of the client that come behind the title (the shell's app/later.ts), the nearest first: the story's first
// picture, which the build has drawn; the pages between two hunts; the story's other pictures; what the pages are drawn with; and the
// fight with every picture of the game. Each is fetched once the one before it is here, so on a slow line it has the line to itself. A page come to
// before its part says it is on its way, and a picture's frame stands bare until what draws it is here. Nothing else of the
// title's may import what these do, or the title waits for it again (packages/shell/test/first-script.test.ts).

import { useState } from "react";
import type { CueTable, Drawn, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import type { Later } from "../../../packages/shell/src/app/later.ts";
import { later, useLater } from "../../../packages/shell/src/app/later.ts";
import { laterTheatre } from "../../../packages/shell/src/cinema/later.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Settings } from "../../../packages/shell/src/ui/Settings.tsx";
import type { Shape } from "./shape.tsx";

export const FIRST = later(() => import("./first.made.ts"));
export const PAGES = later(() => import("./pages.tsx"));
export type Pages = typeof import("./pages.tsx");
export const STORY = later(() => import("./story.ts"));
export const DRAWINGS = later(() => import("./drawn.ts"));
export type Drawings = typeof import("./drawn.ts");
export const DEEP = later(async () => {
  for (const first of [FIRST, PAGES, STORY, DRAWINGS]) await first.want();
  return import("./deep.ts");
});

export const WaterStage = laterTheatre(DEEP, (m) => m.WaterStage);

/** The drawing made in code for an art key. */
export const drawing = (key: string): Drawn => (size) => DEEP.now().it?.drawing(key)(size) ?? `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"/>`;

/** In place of a page whose part of the script was given up on: a way to ask for it again. */
export const Again = (props: { readonly part: Later<unknown> }) => (
  <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
    <UiButton onClick={() => void props.part.want()}>TRY AGAIN</UiButton>
  </div>
);

/** A page drawn with the last of them. */
const page = (which: "Fight" | "Won") => function Deep(props: ViewProps<Shape>) {
  const It = useLater(DEEP).it?.[which];
  return It === undefined ? <Again part={DEEP} /> : <It {...props} />;
};
/** The fight's page. */
export const Fight = page("Fight");
/** The page after a hunt, which stands in the hunt's own water (reward.tsx). */
export const Won = page("Won");

/** The settings, a patch of sea floor (bed.tsx). Opened before the pages are here they are the shell's own page, till they are shut. */
export function SettingsPage(props: ViewProps<Shape>) {
  const [pages] = useState(PAGES.now);
  return pages.it === null ? <Settings /> : <pages.it.SeaBed {...props} />;
}

export const fightKeys: NonNullable<Views<Shape>["keys"]> = (e, m, send) => DEEP.now().it?.fightKeys(e, m, send) ?? false;

export const sceneOf: Views<Shape>["stage"] = (m, box) => DEEP.now().it?.sceneOf(m, box) ?? null;

/** What a step looks and sounds like (beats.tsx). None is taken before the page it is taken on is here. */
export const cues: CueTable<Shape> = {
  beats: (cue, at) => PAGES.now().it?.cues.beats(cue, at) ?? [],
  panels: (step) => PAGES.now().it?.cues.panels(step) ?? [],
};
