// The way back, as the game says it: each stop a line with its sign from the chart, a fight by its ships, an event by its name
// (asked for so, 2026-12-24). The shell makes the list of them (packages/shell/src/session/lines.ts).

import type { Stood } from "../../../packages/shell/src/session/stood.ts";
import type { Observation } from "../rules/observe.ts";
import type { StopKind } from "../rules/types.ts";
import { groupName } from "./engine.ts";
import type { Fight } from "./fight/seam.ts";
import { signalWords } from "./say.ts";
import { ARRIVAL, CHART, FURTHER, PARTS, STOPS, WAY_BACK } from "./words.ts";

/** The glyph of a stop (`way.ts`). */
export const signOf = (kind: StopKind): string => `stop-${kind}`;

/** What comes after a fight that leaves nothing to take. */
export const nextWord = (next: Extract<Observation["page"], { at: "fight" }>["next"], act: number): string =>
  next === "aboard" || next === "arm" ? WAY_BACK[next] : next === "parts" ? PARTS.signal : next === "further" ? FURTHER.title : next === "seam" ? WAY_BACK.seam(act) : WAY_BACK.chart;

/** Where a moment of the run stood; null: it goes with what was before it. */
export function stoodOf(obs: Observation): Stood | null {
  const { page } = obs, kind = obs.chart.stops.find((x) => x.id === obs.chart.at)?.kind ?? "gate";
  /** A stop, by the day she came there: `stop` is the same for all that was done at it, though days go by. */
  const at = (k: StopKind): Stood => ({ stop: STOPS[k].name, line: WAY_BACK.on(STOPS[k].name, obs.day), sign: signOf(k) });
  if ("ask" in page) {
    // What is asked at a dock belongs to the dock; after a fight all of it is one line but whoever would come aboard and the new arm.
    if (page.ask === "wrecks" || page.ask === "arm") return { stop: WAY_BACK[page.ask], line: WAY_BACK[page.ask] };
    if (page.ask === "aboard" && (kind === "hard" || kind === "boss")) return { stop: WAY_BACK.aboard, line: WAY_BACK.aboard };
    return kind === "port" || kind === "quiet" || kind === "lifeboat" || kind === "graveyard" ? at(kind) : null;
  }
  switch (page.at) {
    case "chart": return { stop: WAY_BACK.chart, chart: true, line: CHART.act[obs.act - 1] ?? WAY_BACK.chart, sign: signOf("gate") };
    case "fight": { if (page.fight === null) return null; const name = groupName(page.group, obs.difficulty); return { turn: (page.fight as Fight).turn, fight: name, line: name, sign: signOf(page.rank) }; }
    case "signal": { const { name } = signalWords(page.id); return { stop: name, line: name, sign: signOf("signal") }; }
    case "arrival": return { stop: ARRIVAL.title, line: ARRIVAL.title, sign: signOf("boss") };
    case "seam": return { stop: WAY_BACK.seam(obs.act), line: WAY_BACK.seam(obs.act), sign: signOf("gate") };
    case "end": return null;
    default: return at(page.at);
  }
}
