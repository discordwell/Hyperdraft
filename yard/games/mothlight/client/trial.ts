// A boss opened directly by the page's address, `?trial&start=buoy-king` (asked for so, 2026-12-24): on Hard, with a deck,
// relics and health as runs bring them to the end of that act. Each is one of the engine's `starts` (packages/shell/src/engine.ts),
// so nothing of it is saved, counted or recorded, and a run that waits stays as it was left. The pages round it are trial-pages.tsx.

import type { GameState, RelicId } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, cardId, caseId, contentHash, gameForRun, initialRun, makeMap, seed as seedOf } from "../../../packages/core/src/index.ts";
import { game as plain } from "../content/index.ts";
import { WICK } from "../mechanics/kinds.ts";
import { LIGHT_TRIAL, lanternOf } from "../mechanics/wick.ts";
import { lightSpent } from "./light-trial.ts";

type Act = 1 | 2 | 3;
type Comes = { readonly hp: number; readonly most: number; readonly cards: readonly string[]; readonly relics: readonly string[] };
const comes = (hp: number, most: number, cards: string, relics: string): Comes => ({ hp, most, cards: cards.split(" "), relics: relics.split(" ") });

/** Three for each act, as three runs on Hard came to its boss (2026-12-24; the last of them had 14 health left, and is given 45). Which one it is lies with the seed, so Again may bring another. */
const COMES: Readonly<Record<Act, readonly Comes[]>> = {
  1: [
    comes(51, 64, "beam beam beam comet drift dusk dust firefly fold fold fold fold keelhaul moult soot sparkle squid+ wake wake wave+", "flint owl fireflyjar"),
    comes(54, 64, "beam beam beam dust fold fold fold fold letters match round salt+ soot swoop+ wake wake", "flint wick plimsoll"),
    comes(62, 64, "beam beam beam current dust everlamp fold fold fold fold hush shells shoal soot spines+ trim wake wake", "port fee owl spyglass"),
  ],
  2: [
    comes(65, 68, "anchor beam beam beam diver+ dust firefly fold fold fold+ fold+ kindling moult nest openjar pilotlight pilotlight+ prism round+ sandbar sandbar sandflies shells soot stump wake wake", "flint fireflyjar spyglass wreck whale"),
    comes(41, 72, "beam beam beam comet drift dusk+ dust firefly foam fold fold fold fold highwater keelhaul+ kiln moult rocksalt shells soot sparkle spines squid+ updraft wake wake wave+", "flint owl fireflyjar grate wick kite"),
    comes(60, 66, "beam beam beam chorus comet cover diver dust fold fold fold+ fold+ hush kindling pilotlight+ pour prism round round sandbar soot sootfall+ spark+ third wake wake", "flint owl grate tide"),
  ],
  3: [
    comes(68, 68, "beam beam beam boats+ bonfire dusk dust ember everlamp firefly firefly fold fold fold fold kiln kiln kiln openjar pilotlight reef+ ripples rocksalt sandbar sandflies soot spark sparkle spray sunrise swarm swell third tonight vigil+ wake wake wall", "storm vane rope shell star chime plimsoll grate fireflyjar spyglass"),
    comes(49, 72, "beam beam beam comet comet comet dust elmo firefly fold fold fold fold glass hush kiln letters match pilotlight+ round round+ sandflies shark soot sparkle squid+ sting third tonight tonight twins vigil+ wake wake wave+", "port lens owl crown shell spyglass doublewick vane ballast kite stone"),
    comes(45, 76, "beam beam beam boat boats+ bonfire dust elmo everlamp feed firefly fold fold fold fold kiln kindling moult pilot pilotlight round rust salt+ sandbar sandflies shells sluice soot spark stream+ sunrise swell tonight updraft wake wake", "flint trimmer table owl grate rope wreck fireflyjar"),
  ],
};

/** Each by the name it is asked for: what it is called on the page, its act and its room (content/coasts.ts). */
export const BOSSES: Readonly<Record<string, { readonly name: string; readonly act: Act; readonly room: string }>> = {
  "buoy-king": { name: "The Buoy King", act: 1, room: "beacon" },
  "harbour-master": { name: "The Harbour Master", act: 1, room: "quay" },
  "grey-whiskers": { name: "Grey Whiskers", act: 1, room: "fog" },
  "mother-of-bells": { name: "Mother of Bells", act: 2, room: "beacon" },
  "drowned-organ": { name: "The Drowned Organ", act: 2, room: "organ" },
  "two-choirs": { name: "The Two Choirs", act: 2, room: "choirs" },
  "last-eclipse": { name: "The Eclipse", act: 3, room: "beacon" },
  "walking-eclipse": { name: "The Walking Eclipse", act: 3, room: "light" },
  "eclipses-whale": { name: "The Eclipse's Whale", act: 3, room: "whale" },
};

/** The run as it stands before that boss: at the last stop but one of its act, with only the boss ahead. */
export function doorOf(boss: string, from: number): GameState {
  const { act, room } = BOSSES[boss]!, it = COMES[act][from % COMES[act].length]!, light = lightSpent(), game = light ? gameForRun(plain, { tuning: LIGHT_TRIAL }) : plain;
  const run = initialRun(game, {
    seed: seedOf(from >>> 0),
    difficulty: "hard",
    deal: { places: { [act]: { boss: caseId(`moth_${act}_${room}`) } }, last: [] },
    deck: it.cards.map((c) => ({ card: cardId(`moth_${c.replace("+", "")}`), upgraded: c.endsWith("+"), tier: c.endsWith("+") ? 1 : 0 })),
    relics: it.relics.map((r) => `moth_${r}` as RelicId),
    hp: it.hp,
  });
  run.act = act;
  if (light) Object.assign(run, { tuning: LIGHT_TRIAL, mech: { ...run.mech, [WICK]: { ...lanternOf(run), lit: 3 + (from % 3), last: "lit" } } });
  run.maxHp = it.most;
  const map = makeMap(game, run, act), last = map.stops.find((s) => s.kind === LAST_STOP)!, before = map.stops.find((s) => s.to.includes(last.id))!;
  // A stop that asks nothing: a cove or a dark water there would be answered first.
  run.map = { ...map, stops: map.stops.map((s) => (s === before ? { ...s, kind: "fight" } : s)), at: before.id, taken: [before.id] };
  return { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
}

export const BOSS_STARTS: Readonly<Record<string, (seed: number) => GameState>> = Object.fromEntries(Object.keys(BOSSES).map((name) => [name, (seed: number) => doorOf(name, seed)]));

/** The boss the page's address names, or null. */
export function triedNow(): string | null {
  const asked = new URLSearchParams(globalThis.location?.search ?? ""), name = asked.has("trial") ? asked.get("start") : null;
  return name !== null && Object.hasOwn(BOSSES, name) ? name : null;
}
