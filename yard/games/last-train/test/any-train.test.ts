// The language itself: trains of random cards (helpers/any-train.ts), each played for a few turns. No word, in any company,
// throws or goes round, spoils the fight, or does other than the page said it would. Some thirty faults of 22 to 24 December
// were found so. After a change to the engine or the language, more of them, from another seed:
//
//   TRAINS=20000 FROM=5000 node_modules/.bin/vitest run games/last-train/test/any-train.test.ts

import { expect, it } from "vitest";
import { RIDERS } from "../content/riders.ts";
import type { Act } from "../mechanics/types.ts";
import { countsOf, flatActs, hearsOf } from "../mechanics/types.ts";
import type { AnyTrain } from "./helpers/any-train.ts";
import { WORDS, anyTrain, drawn, runTrain, smallest } from "./helpers/any-train.ts";

const TRAINS = Number(process.env["TRAINS"] ?? 150);
const FROM = Number(process.env["FROM"] ?? 1);

/** Every word a train says, its riders' carriages too. */
const wordsOf = (t: AnyTrain): string[] =>
  flatActs([...t.cards.flatMap((c) => [...c.played.flat(), ...c.coupled.flat()]), ...t.fittings.flat(), ...Object.values(t.riders).flatMap((k) => RIDERS[k].carriage?.rules ?? [])] as Act[]).flatMap((a) => [a.do, ...countsOf(a), ...(a.do === "on" ? hearsOf(a) : []), ...(a.do === "while" ? [a.what] : []), ..."who" in a && typeof a.who === "string" ? [a.who] : []]);

/** So many trains, drawn and not played, say every word there is. */
const DRAWN = 500;

it("a train of any cards the language can say does what the page says of it, and leaves the fight whole", () => {
  const said = new Set(Array.from({ length: DRAWN }, (_, i) => wordsOf(anyTrain(FROM + i))).flat());
  const wrong = new Map<string, { n: number; readonly first: ReturnType<typeof runTrain> }>();
  let turns = 0;
  let sure = 0;
  let slow = { ms: 0, seed: 0 };
  for (let seed = FROM; seed < FROM + TRAINS; seed++) {
    const from = performance.now();
    const train = anyTrain(seed);
    const r = runTrain(train);
    const ms = performance.now() - from;
    if (ms > slow.ms) slow = { ms, seed };
    turns += r.turns;
    sure += r.sure;
    if (r.wrong === null) continue;
    const was = wrong.get(r.wrong.kind);
    if (was === undefined) wrong.set(r.wrong.kind, { n: 1, first: r });
    else was.n++;
  }
  const bad = [...wrong.values()].reduce((k, w) => k + w.n, 0);
  const least = [...wrong.values()].sort((a, b) => b.n - a.n).slice(0, Number(process.env["SHOW"] ?? 3)).map((w) => `${w.n} x ${drawn(smallest(w.first.train, w.first.wrong!))}`);
  process.stderr.write(`${TRAINS} trains, ${turns} turns, ${sure} of them sure in every number; the slowest took ${Math.round(slow.ms)} ms (${slow.seed}); ${bad} went wrong in ${wrong.size} ways\n${least.join("\n")}\n`);
  expect(least).toEqual([]);
  expect(WORDS.filter((w) => !said.has(w))).toEqual([]);
  expect(sure).toBeGreaterThan(turns / 4);
}, 600_000);
