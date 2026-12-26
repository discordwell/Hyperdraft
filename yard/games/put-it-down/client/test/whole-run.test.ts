// One run, played from its street to its end: what the map, the way back and the page of a kept run say of it.

import { expect, test } from "vitest";
import type { RunLog } from "../../../../packages/protocol/src/runlog/format.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import { tellRun } from "../../../../packages/shell/src/kept/tell.ts";
import { linesOf } from "../../../../packages/shell/src/session/lines.ts";
import type { Stood } from "../../../../packages/shell/src/session/stood.ts";
import type { Fight } from "../../fight/beam.ts";
import { crew } from "../../players/run.ts";
import client from "../index.tsx";
import { audio } from "../music.ts";
import { stood } from "../way-back.ts";
import { RUN } from "./drawn.tsx";

const { engine } = client;
type State = ReturnType<typeof engine.newRun>;
const first = engine.newRun({ seed: 1, difficulty: "hard", variant: null }, engine.profiles.parse(null));
const steps = ((s: State, play = crew["looks"]!(1)) => {
  const all: { readonly key: string; readonly was: State; readonly is: State; readonly log: readonly unknown[] }[] = [];
  while (s.place?.at !== "end") {
    const key = play(s), r = engine.step(s, key as never);
    if (!r.ok) throw new Error(r.reason);
    all.push({ key, was: s, is: r.state, log: r.log });
    s = r.state;
  }
  return all;
})(first), last = steps.at(-1)!.is;

// In the last moment before the page turned, the two on the map were back on the floor they had come from (12-24).
test("where they have climbed to they stand, whatever waits there, until the map is asked again", () => {
  let climbed = 0;
  for (const { key, was, is, log } of steps) {
    const { climbs } = (log as readonly Parameters<typeof engine.fold>[1][]).reduce(engine.fold, engine.present(was)), on = is.place.at === "chart" && is.asks.length === 0;
    if (on) expect(climbs, key).toBeUndefined();
    else if (key.startsWith("go:")) climbed++, expect(`go:${climbs}`).toBe(key);
  }
  expect(climbed).toBeGreaterThan(3);
});

// BRIEF 5.145. The game named no place, so after nine floors the list said "Now" and nothing else (12-24). It goes back to where they came in (5.196).
test("UNDO held ends with the place they came to and its floor, on every floor gone through", () => {
  const goes = steps.flatMap(({ key }, i) => (key.startsWith("go:") ? [i] : []));
  goes.forEach((from, n) => {
    const way: (Stood | null)[] = steps.slice(from, goes[n + 1]).map(({ is }) => stood(engine.observe(is)));
    expect(linesOf(way, way.length - 1).at(-1)!.says).toContain(`on floor ${n + 1}:`);
  });
  expect(goes.length).toBeGreaterThan(3);
});

// BRIEF 5.147: a run is kept when the player asks for it. The page of one had the fights' names and nothing else (12-24).
test("a kept run has the way they took, what was offered, every fight with its turns and what each cost, and the deck", () => {
  const log = { header: { game: client.id, build: { schema: engine.schema, contentHash: engine.contentHash(null) }, setup: { seed: 1, difficulty: "hard", profile: null }, start: stateHash(first) }, actions: steps.map(({ key }) => ({ key })), footer: null } as unknown as RunLog;
  const telling = tellRun(client, log, null);
  let now = telling.next();
  while (now.done !== true) now = telling.next();
  const { story } = now.value!, parts = story.stops.flatMap((x) => x.parts), fights = parts.flatMap((p) => (p.t === "fight" ? [p] : []));
  expect([story.whole, story.stops.flatMap((x) => (x.at === null ? [] : [x.at]))]).toEqual([true, last.path]);
  expect(fights.length).toBeGreaterThan(2);
  for (const f of fights) expect([f.name, f.foes.length > 0, f.turns.length > 0, f.turns.reduce((n, t) => n + t.cost, 0)]).toEqual([f.name, true, true, f.cost]);
  expect([fights.at(-1)!.result, parts.some((p) => p.t === "offer" && p.cards.length > 0 && (p.got.cards ?? []).length === 1)]).toEqual(["lost", true]);
  expect([story.end!.deck.reduce((n, c) => n + c.n, 0), story.end!.relics, story.end!.gold]).toEqual([last.deck.length, last.artifacts.map((a) => a.id), last.gold]);
});

// The fight's own leaves off as the last one goes home, and the page of keys had to wait for its own to be drawn: 4.75 s of nothing (12-24).
test("while a fight goes on the music of the page after it is made ready, however many rungs are broken", () => {
  for (const reach of [[8, 8], [2, 1]] as const) {
    const s = RUN.fight(), during = { ...s, place: { ...s.place, fight: { ...(s.place as unknown as { fight: Fight }).fight, reach } } } as typeof s, after = { ...RUN.offer(), tally: s.tally, health: reach[0] + reach[1] } as typeof s;
    const next = [audio.bed!("reward", audio.at!(engine.observe(after) as never)) ?? []].flat();
    expect(next.length).toBeGreaterThan(0);
    expect(audio.soon!("fight", audio.at!(engine.observe(during) as never))).toEqual(expect.arrayContaining([...next]));
  }
});
