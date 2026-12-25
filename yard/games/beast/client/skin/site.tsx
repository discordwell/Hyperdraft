// The 3D Site and its cast (theatre.tsx), as the page reads them: a part of the script of its own, fetched once the cover
// has drawn (the shell's cinema/later.tsx). Until it is here the painted hall and the Beast stand on the cover, a fight
// says it is loading, a figure's small picture keeps its place, and a card wears its sign.

import { later } from "../../../../packages/shell/src/app/later.ts";
import { unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { laterPicture, laterStills, laterTheatre } from "../../../../packages/shell/src/cinema/later.tsx";
import type { Living } from "./trophies.ts";

const SITE = later(() => import("./theatre.tsx"));

export const Theatre = laterTheatre(SITE, (m) => m.Theatre);
export const Broadcast = laterPicture(SITE, (m) => m.Broadcast);
/** A floor's corridor, painted as the stage paints its wall, for a page with no fight behind it (room-behind.tsx). */
export const Corridor = laterPicture(SITE, (m) => m.Corridor);
/** The same corridor as a lost run's tape runs back through it (rewind.tsx). */
export const TapeGround = laterPicture(SITE, (m) => m.TapeGround);
export const stills = laterStills(SITE, (m) => m.stills);
/** The cards' pictures (stills.ts), by a card's key. */
export const shots = laterStills(SITE, (m) => m.shots);
/** The trophies' pictures (trophies.ts), by a trophy's id. */
export const trophies = laterStills(SITE, (m) => m.trophies);
/** One of them on a canvas of the page, to move there, once the part is here. */
export const livesOn = (relic: string, canvas: HTMLCanvasElement, around: number): Living | null => SITE.now().it?.livesOn(relic, canvas, around) ?? null;

/** What a fight is drawn with, for its page to come with (index.tsx `needs`); null once it is here, and where it will not come. */
export function siteComes(): Promise<unknown> | null {
  const { it, lost } = SITE.now();
  return it !== null || lost || unavailable() ? null : SITE.want();
}

/** The pictures to draw before their cards are shown, and the trophies' after them (queue.ts `soon`): kept until the part is here, which this does not fetch. */
let soon: readonly [next: readonly string[], rest: readonly string[]] | null = null;
/** Whose bodies are wanted next, by their art's keys (skin/body/foe-files.ts), kept the same way. */
let foes: readonly string[] | null = null;
const tellSoon = (): void => {
  const { it } = SITE.now();
  if (it === null) return;
  if (foes !== null) it.foesSoon(foes);
  foes = null;
  if (soon === null) return;
  it.shots.soon(...soon);
  it.trophies.soon();
  soon = null;
};
SITE.subscribe(tellSoon);
export function fetchFoes(arts: readonly string[]): void {
  foes = arts;
  tellSoon();
}
export function drawSoon(next: readonly string[], rest: readonly string[]): void {
  soon = [next, rest];
  tellSoon();
}
