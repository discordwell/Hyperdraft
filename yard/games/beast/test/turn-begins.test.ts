// A real bug (a reader, 2026-12-25): Devil's Nightlight did nothing for the thing Echo Chamber's Loud had run in as a turn began, where it
// had worked the turn before. Whatever a trophy does for each turn's first thing to run in, it does for that one, and for no later one.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { LOUD_AGAIN, PLAIN } from "../content/relics.ts";
import type { PlainUse } from "../content/relics.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { cageEvents, edit, endTurn, fightOf, frighten, inHand, play, thingAt } from "./helpers/cage-fixture.ts";

const FIRST_IN = (Object.entries(PLAIN) as [TrophyKey, PlainUse][]).filter(([, u]) => u.on === "runIn" && u.once === "turn").map(([k]) => k);

/** The things by their places, each a point short of its nerve. */
const nearly = (s: GameState, ...places: readonly number[]): GameState => edit(s, (es) => places.forEach((i) => frighten(es, thingAt(s, i), es.enc.enemies[i]!.maxHp - 1)));

for (const again of LOUD_AGAIN)
  for (const k of FIRST_IN)
    for (const worked of [true, false])
      it(`${k} is given for the thing ${again} has run in as a turn begins, and once, ${worked ? "having" : "not having"} worked the turn before`, () => {
        const given = (events: Parameters<typeof cageEvents>[0]): number => cageEvents(events).filter((e) => e.startsWith(`plain:${k}:`)).length;
        const hello = (s: GameState) => play(s, inHand(s, "hello")[0]!);
        let s = fightOf("three", Array(12).fill("hello"), { trophies: [again, k] });
        if (worked) {
          const first = hello(nearly(s, 0));
          expect(given(first.events)).toBe(1);
          s = first.state;
        }
        // A loud turn: its noise runs the second of them in as the next begins, and a card the third.
        const loud = edit(nearly(s, 1), (es, c) => {
          c.bars = 99;
          c.noise = 4;
          es.enc.enemies[2]!.hp = es.enc.enemies[2]!.maxHp;
        });
        const begins = endTurn(loud, "press");
        expect(given(begins.events)).toBe(1);
        const last = begins.state;
        expect(given(hello(nearly(last, worked ? 1 : 2)).events)).toBe(0);
      });
