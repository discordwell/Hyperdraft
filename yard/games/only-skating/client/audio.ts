/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's sound: its own (audio/patches.ts; sounds.ts), each drawn in the page, over the air of the place she is in
// (audio/beds.ts) and one track (audio/track.ts), heard from where she is. What a fight sounds like is laid on its beats (heard.ts); here is what a
// page sounds like as it turns, and a card as it is picked up. The track's files are built, not committed: a checkout that
// has not built them plays no music.

import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { bedsOf, sharedAudio, soundsFrom } from "../../../packages/shell/src/audio/shared.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import type { AudioSound, GameAudio, HeardAs, ModelOf, PageKind, SoundAsk, Touch, Touched } from "../../../packages/shell/src/game.ts";
import { AIR, GATE, airOf } from "../audio/beds.ts";
import { MIX } from "../audio/mix.ts";
import type { SkateSound } from "../audio/patches.ts";
import { PATCHES } from "../audio/patches.ts";
import { FIGHTS } from "../content/keys.ts";
import { endingSounds } from "./ending-pages.tsx";
import { waitedForHere } from "./first.ts";
import { goesAt, rodeThere } from "./heard.ts";
import { onSmall, thingAt } from "./life.ts";
import type { Seen, SmallThing } from "./life.ts";
import { storyOn } from "./over.tsx";
import type { Shape, SkateObs } from "./shape.tsx";
import { isUnder, mechOf } from "./shape.tsx";
import { OWN_SOUNDS, droppedSound, offeredSound } from "./sounds.ts";
import { askedOf, pressAnswered } from "./touches.ts";
import { tuneOf } from "./tune.ts";

const shared: GameAudio<Shape> = sharedAudio(import.meta.glob<string>("../audio/built/*.{webm,m4a}", { eager: true, query: "?url", import: "default" }));
const tune = tuneOf(shared.beds, bedsOf(import.meta.glob<string>("../audio/lean/*.{webm,m4a}", { eager: true, query: "?url", import: "default" })), waitedForHere);

/** A choice or a play taken back, on the page it was made on; another page one goes back to stands there without a sound (the shell's audio/install.ts). */
const TAKEN_BACK: SoundAsk = { sound: "card.back", gain: 4 };

/**
 * Off to the next stop, and into a fight a run is dropped into, her wheels take her there; any other page is one of the
 * zine's, turned. A fight reached by the map has its own roll in and a fight won its own end (heard.ts), and START opens the
 * introduction (`over`).
 */
function turned(from: PageKind, to: PageKind, o: SkateObs | null): SoundAsk | readonly SoundAsk[] | null {
  if (rodeThere()) return null;
  const dropped = droppedSound(from, to, o);
  if (dropped !== null) return dropped;
  if (to === "fight") return from === "ending" || from === "title" ? { sound: "board.push" } : null;
  return from === "fight" ? null : { sound: from === "run" ? "board.push" : "page.turn" };
}

/** What lies over the page turns: a picture of the introduction or of a scene as a page of the zine; past the last of them she pushes off, and the page goes by with her. */
function overTurned(from: string | null, to: string | null, o: SkateObs | null, m: ModelOf<Shape> | null = null): SoundAsk | readonly SoundAsk[] | null {
  const offered = offeredSound(from, to, o);
  if (offered !== null) return offered;
  if (to !== null) return [{ sound: "page.turn" }, ...(m === null ? [] : endingSounds(storyOn(m, to)))];
  return from !== null && (from.startsWith("intro:") || from.startsWith(SCENE_OVER)) ? { sound: "board.push" } : null;
}

/** What changes on the page that no step tells and no hand is on: a play taken back, the map, the deck or the rules opened over the page and closed. */
function changed(from: ModelOf<Shape>, to: ModelOf<Shape>): SoundAsk | null {
  const was = from.shell, is = to.shell;
  goesAt(is.settings.speed);
  if (is.busy) return null;
  if (was.drawer !== is.drawer) return { sound: "page.turn", ...(is.drawer === null ? { rate: 0.88, gain: -3 } : {}) };
  return is.back === true && from.shown !== to.shown ? TAKEN_BACK : null;
}

/** A hand of cards run over is not a rattle: a fingertip is heard again this long after the last, ms. */
const TOUCHES = 60;
let touchedAt = -Infinity;

/** The player's own hand: a fingertip on a card or a control, a card picked up and put back, a control pressed, and one that will not go. */
function handled(what: Touch, on: Touched): SoundAsk | null {
  const own = askedOf(on);
  if (own !== null) return own;
  switch (what) {
    case "over": {
      const now = performance.now();
      if (now - touchedAt < TOUCHES) return null;
      touchedAt = now;
      return { sound: "card.over", ...(on.kind === "card" ? {} : { rate: 0.8, gain: -6 }) };
    }
    case "down":
      return null;
    case "press":
      if (pressAnswered()) return null;
      // One pressed that is not in her hand is picked up to be looked at, or taken.
      return { sound: on.kind === "card" ? "card.lift" : "ui.press" };
    case "lift":
      return { sound: "card.lift" };
    case "back":
      return { sound: "card.back" };
    case "refused":
      return { sound: "ui.no" };
  }
}

/** What the first minute asks for, in its order: the sounds are drawn one after another from the first press on. */
const FIRST: readonly SkateSound[] = ["page.turn", "ui.press", "card.over", "board.push", "card.draw", "card.lift", "card.play", "line.note", "board.pop", "board.down", "board.roll", "card.back", "trick.flip", "trick.spin", "trick.grind", "trick.hands", "block.up", "card.slide", "foes.boots", "foe.comes.1", "foe.swing.1", "foe.comes.2", "foe.swing.2", "foe.step.man", "her.hurt.1", "her.block.1", "land.breath"];
const drawn = soundsFrom(PATCHES);
/** What her hand on the page makes is the interface's, which the shell draws before the first press; it stands so much lower as a bus. */
const HAND = ["ui.press", "ui.no", "page.turn", "card.over", "card.lift", "card.back"] as const satisfies readonly SkateSound[];
const UNDER = 16;
const sounds = { ...drawn, ...Object.fromEntries(HAND.map((id): [string, AudioSound] => [id, { ...drawn[id], bus: "ui", level: drawn[id].level + UNDER }])), ...OWN_SOUNDS };

/** Each small thing of the city as it is heard (life.ts). */
const SMALL: Readonly<Record<SmallThing, SoundAsk>> = { light: { sound: "city.light" }, tail: { sound: "board.down", gain: -13, rate: 1.12 }, lamp: { sound: "city.lamp" } };
/** What of it goes on over a page; undefined for none. */
const seenOn = (page: PageKind): Seen | undefined => (page === "fight" || page === "rest" || page === "reward" ? page : undefined);

/** Out on the road, at a Shop, a Stash or a Rest the song comes out of a small radio somebody has standing there. */
const RADIO: HeardAs = { from: 300, to: 2500, gain: -2 };
/** The pages that hear it as it is: hers, and before and after a run. */
const OPEN: readonly PageKind[] = ["title", "newRun", "fight", "ending"];

/** She is at a boss's gate: no other way leads on from where she stands, or he is riding in and nothing is dealt yet. */
function atGate(o: SkateObs): boolean {
  const v = o.screen;
  if (v.view === "encounter") return FIGHTS[v.case.id.replace(/_/g, "-")]?.tier === "boss" && v.turn <= 1 && v.hand.length === 0 && v.discard.length === 0 && (mechOf(o)?.line.cards.length ?? 0) === 0;
  const map = o.run.map;
  return map !== undefined && map.next.length > 0 && map.next.every((id) => map.stops.find((s) => s.id === id)?.kind === LAST_STOP);
}

export const audio: GameAudio<Shape> = {
  sounds: { ...Object.fromEntries(FIRST.map((id) => [id, sounds[id]!])), ...sounds },
  beds: { ...AIR, ...GATE, ...tune.beds },
  // `part`: below the city's streets, where the act's own air does not reach.
  at: (o) => ({ act: o.run.act, boss: atGate(o), part: isUnder(o) || (o.screen.view === "encounter" && FIGHTS[o.screen.case.id.replace(/_/g, "-")]?.under === true) ? 1 : 0 }),
  // `boss`: at his gate the song has stopped, and it begins from its first bar as he is there.
  bed: (page, at) => {
    const plays = tune.plays(page, at.boss || !OPEN.includes(page));
    return [airOf(at.act, at.part === 1), ...(at.boss ? ["drum.gate"] : plays === null ? [] : [plays])];
  },
  fetches: tune.fetches,
  soon: () => ["drum.gate"],
  heard: (page, at) => (at.boss || OPEN.includes(page) ? null : RADIO),
  mix: MIX,
  byItself: (play, now) => void onSmall((n) => {
    const { page, busy } = now(), seen = seenOn(page);
    if (!busy && seen !== undefined) play(SMALL[thingAt(n, seen)]);
  }),
  page: turned,
  over: overTurned,
  model: changed,
  touch: handled,
  blow: { sound: "land.hit.2" },
  early: true,
};
