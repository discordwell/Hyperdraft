// The events of the road as the wiki lists them (packages/wiki/src/entries.ts `EventEntry`): each happening of the Unknown
// stops, a Wreck, the Devil's offer and the riders, with every choice as the road itself words it (mechanics/road/steps.ts),
// and the stops of the map. `wiki/events.ts`, where the game has one, stands in place of all three.

import type { RunState } from "../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../packages/core/src/index.ts";
import type { EventEntry, EventKind, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import { story } from "../bible/story.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import { OFFERS, OFFER_KEYS } from "../content/events/offers.ts";
import type { Choice } from "../content/events/rows.ts";
import { WRECK } from "../content/events/wreck.ts";
import { game } from "../content/index.ts";
import type { ActNo } from "../content/keys.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import type { At } from "../mechanics/road/steps.ts";
import { asksWords, givesWords } from "../mechanics/road/steps.ts";
import { trainRunOf } from "../mechanics/road/state.ts";
import { riderWords } from "../mechanics/road/terms.ts";
import { STOPS } from "./parts.ts";
import { OWN } from "./road.ts";

/** A new run, at the start of an act, that has met no stop. */
function at(act: ActNo): At {
  const run: RunState = { ...newRun(game, { seed: seed(1), difficulty: "regular" }).run, act };
  return { game, run, r: trainRunOf(run)!, stop: null, choice: "" };
}

const PEOPLE = new Map<string, string>(story.cast.map((p) => [p.id, p.name]));
const sceneAt = (key: string) => {
  const s = story.scenes.find((x) => x.key === key);
  if (s === undefined) throw new Error(`wiki/happenings.ts: the story has no scene ${key}`);
  return s;
};
/** What is said as one comes to it: the first of its lines that has words, for a picture may come with none. */
function says(key: string): Pick<EventEntry, "says"> {
  const s = sceneAt(key);
  const line = [...(s.opening === undefined ? [] : [s.opening]), ...(s.lines ?? [])].find((x) => x.text.trim() !== "");
  if (line === undefined) return {};
  const by = PEOPLE.get(line.by);
  return { says: { ...(by === undefined ? {} : { by }), text: line.text } };
}

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
function way(act: ActNo, c: Pick<Choice, "name" | "steps" | "was">): Way {
  const asks = asksWords(at(act), c.steps);
  return { name: c.name, ...(asks === "" ? {} : { asks: cap(asks) }), gives: cap(givesWords(at(act), c.steps)) };
}

export const eventKinds: readonly EventKind[] = [
  { id: "unknown", name: "At an Unknown", line: "You see what it is when you get there. None comes twice in a run.", stop: "unknown", pic: "glyph:unknown" },
  { id: "rider", name: "At a Pick-up", line: `Two riders wait, and you take one. ${OWN ? "The one you take brings one more carriage, with a rule of its own for the card on it." : "The one you take brings one more carriage and helps you for the rest of the run."}`, stop: "pick-up", pic: "glyph:flatcar" },
  { id: "wreck", name: "At a Wreck", stop: "wreck", pic: "glyph:relic" },
  { id: "deal", name: "The Devil's offer", line: "He stands at an Unknown now and then, and he may come back with another.", stop: "unknown" },
];

export const events: readonly EventEntry[] = [
  ...EVENT_KEYS.map((k): EventEntry => {
    const { act, choices } = EVENTS[k];
    return { id: k, name: sceneAt(k).title, kind: "unknown", act, ...(act > 1 ? { waits: { act } } : {}), ...says(k), ways: choices.map((c) => way(act, c)), note: "Or keep rolling, and nothing happens." };
  }),
  ...RIDER_KEYS.map((k): EventEntry => {
    const r = RIDERS[k];
    return { id: `rider-${k}`, name: r.name, kind: "rider", act: r.act, ...(r.act > 1 ? { waits: { act: r.act } } : {}), ...says(r.scene), text: riderWords(game, k), ...(r.health === undefined ? {} : { note: `Slowing down for her costs ${r.health} health.` }) };
  }),
  { id: "wreck", name: "Wreck", kind: "wreck", ways: WRECK.map((c) => way(1, c)) },
  { id: "devils-offer", name: "The Devil's offer", kind: "deal", ways: OFFER_KEYS.map((k) => way(2, OFFERS[k])) },
];

/** The sign the map draws a stop by (client/chart.tsx `mapGlyphs`), where it has another name than the stop. */
const SIGN_OF: Readonly<Record<string, string>> = { fight: "hit", "hard-fight": "elite", "pick-up": "flatcar", wreck: "relic" };
export const stops: readonly StopEntry[] = STOPS.map((s) => ({ id: s.id, name: s.name, line: s.line, pic: `glyph:${SIGN_OF[s.id] ?? s.id}`, word: s.id }));
