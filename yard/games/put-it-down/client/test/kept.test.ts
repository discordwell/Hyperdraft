// The page of a run the player kept is told by the shell out of the run's own steps (packages/shell/src/kept/tell.ts), which reads what kept.ts
// hands it: without it the page had the fights' names and nothing else.

import { expect, test } from "vitest";
import type { RunLog } from "../../../../packages/protocol/src/runlog/format.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import { tellRun } from "../../../../packages/shell/src/kept/tell.ts";
import { GROUP_NAMES } from "../../content/words.ts";
import { crew } from "../../players/run.ts";
import client from "../index.tsx";

const { engine } = client;

test("a kept run has the way they took, what each stop offered, every fight with its turns and what each cost, and the deck", () => {
  const first = engine.newRun({ seed: 1, difficulty: "hard", variant: null }, engine.profiles.parse(null)), play = crew["looks"]!(1), actions: { readonly key: string }[] = [];
  let s = first;
  while (s.place?.at !== "end") {
    const key = play(s), r = engine.step(s, key as never);
    if (!r.ok) throw new Error(r.reason);
    actions.push({ key });
    s = r.state;
  }
  const log = { header: { game: client.id, build: { schema: engine.schema, contentHash: engine.contentHash(null) }, setup: { seed: 1, difficulty: "hard", profile: null }, start: stateHash(first) }, actions, footer: null } as unknown as RunLog;
  const telling = tellRun(client, log, null);
  let now = telling.next();
  while (now.done !== true) now = telling.next();
  const { story } = now.value!, parts = story.stops.flatMap((x) => x.parts), fights = parts.flatMap((p) => (p.t === "fight" ? [p] : []));
  expect([story.whole, story.acts[0]!.map.stops.filter((x) => x.been === "taken").map((x) => x.id), story.stops.flatMap((x) => (x.at === null ? [] : [x.at]))]).toEqual([true, s.path, s.path]);
  // A floor goes by who lives there, and not by the sign it has on the map.
  expect(story.stops.filter((x) => x.kind === "fight" || x.kind === "hard").every((x) => Object.values(GROUP_NAMES).includes(x.name!))).toBe(true);
  for (const f of fights) expect([f.name, f.foes.length > 0, f.turns.map((t) => t.n), f.turns.reduce((n, t) => n + t.cost, 0)]).toEqual([f.name, true, f.turns.map((_, i) => i + 1), f.cost]);
  expect(fights.at(-1)!.result).toBe("lost");
  expect(parts.some((p) => p.t === "offer" && !p.shop && p.cards.length > 0 && (p.got.cards ?? []).length === 1)).toBe(true);
  expect([story.end!.deck.reduce((n, c) => n + c.n, 0), story.end!.relics, story.end!.gold]).toEqual([s.deck.length, s.artifacts.map((a) => a.id), s.gold]);
});
