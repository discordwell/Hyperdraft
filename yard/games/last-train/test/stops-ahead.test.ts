// What a run is told of the Unknown stops ahead (mechanics/road/stops.ts `stopsAhead`), and what the wiki says of the same
// (wiki/road.ts, wiki/pages.ts): every choice of every happening in one wording. Whole runs hold what is told to what is
// there (test/road-runs.test.ts); the map that draws it is client/test/known.test.tsx's.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, standOnStop } from "../../../packages/core/src/index.ts";
import { ownPage } from "../../../packages/wiki/src/registry.ts";
import { EVENTS, EVENT_KEYS } from "../content/events/index.ts";
import type { ActNo } from "../content/keys.ts";
import { game } from "../content/index.ts";
import type { Standing } from "../mechanics/road/chart.ts";
import type { WayWords } from "../mechanics/road/index.ts";
import { stopNow, stopsAhead } from "../mechanics/road/index.ts";
import { TRAIN } from "../mechanics/types.ts";
import { stops } from "../wiki/events.ts";
import { PAGES, eventPage } from "../wiki/pages.ts";
import { HAPPENINGS } from "../wiki/road.ts";
import { runTrain } from "./helpers/chart-walk.ts";
import type { Run } from "./helpers/road-stops.ts";
import { asks, between } from "./helpers/road-stops.ts";

const STANDS: readonly (readonly [Standing, ActNo])[] = [...EVENT_KEYS.map((k) => [k, EVENTS[k].act] as const), ["deal", 1], ["deal", 2]];
const RICH: Run = { cards: ["steam_hammer", "cowhand", "coal_shovel", "dead_mans_switch"], fittings: ["cab_lantern"] };

/** The start of an act, one thing standing at all its Unknown stops, with what the run has done (`met`) and who rides. */
function before(key: Standing, act: ActNo, x: { readonly run?: Run; readonly riders?: readonly string[]; readonly road?: object } = {}): GameState {
  const s = between({ ...RICH, ...x.run, act });
  const r = runTrain(s);
  const stands = Object.fromEntries(s.run.map!.stops.filter((o) => o.kind === "unknown").map((o) => [o.id, key]));
  s.run.mech = { ...s.run.mech, [TRAIN]: { ...r, riders: x.riders ?? ["ezra"], road: { ...r.road, ...x.road, act, stands } } } as never;
  return s;
}
const at = (s: GameState): GameState => {
  const there = cloneState(s);
  standOnStop({ game, state: there, log: createLog(false) }, "unknown");
  return there;
};
const words = (s: GameState): WayWords[] => stopNow(game, s.run)!.ways.slice(0, -1).map(({ payload: _p, worth: _w, ...w }) => w);

describe("the stops ahead, told by Ezra", () => {
  it.each(STANDS)("%s, act %i: each choice as the stop itself says it, for a run that can pay and one that can't", (key, act) => {
    for (const run of [{}, { hp: 5, money: 0 }]) {
      const s = before(key, act, { run });
      const there = at(s);
      expect(stopsAhead(game, s.run)![there.run.map!.at!]).toEqual({ kind: asks(there).kind, key, ways: words(there) });
    }
  });
});

/** What only a run knows: which fitting lies there, which card his bill goes on, how much all her money is. */
const ofNoRun = (x: string): string =>
  x
    .replace(new RegExp(`^(?:${Object.values(game.content.relics).map((r) => r.name).join("|")}): .*?\\. (?=The foes in the next fight)`), "A common fitting. ")
    .replace(/^a bill of sale on .+$/, "a bill of sale")
    .replace(/ He takes .+ as Act 3 starts\.$/, "")
    .replace(/^(all your money), \d+(?: at the least)?$/, "$1");

const page = (key: string) => PAGES.find((p) => ownPage(p) === eventPage(key));
describe("the wiki's page of what stands at a stop", () => {
  it.each(STANDS)("%s, act %i: says each choice there is as the map and the stop say it", (key, act) => {
    const it = HAPPENINGS.find((h) => h.key === key)!;
    // The Devil makes two of his offers at a time, and a choice may turn on what the run has done: each is read where it stands.
    const roads: readonly object[] = key === "deal" ? [{}] : [{}, ...EVENTS[key].choices.flatMap((c): readonly object[] => (c.was === undefined ? [] : c.was.startsWith("left/") ? [{ left: [c.was.slice(5)] }] : [{ met: [c.was] }]))];
    const seen = new Set<string>();
    for (const road of roads)
      for (const w of Object.values(stopsAhead(game, before(key, act, { road }).run)!).flatMap((x) => x.ways)) {
        const said = it.ways.find((x) => x.name === w.name);
        expect(said && [ofNoRun(said.costs), ofNoRun(said.gives)], `${key}: ${w.name}`).toEqual([ofNoRun(w.asks), ofNoRun(w.gives)]);
        expect(page(key)!.text, `${key}: ${w.name}`).toContain(`${w.name}${said!.costs === "" ? "" : ` (${said!.costs})`}: ${said!.gives}`);
        seen.add(w.name);
      }
    if (key !== "deal") expect([...seen].sort()).toEqual(it.ways.map((w) => w.name).sort());
  });
});
