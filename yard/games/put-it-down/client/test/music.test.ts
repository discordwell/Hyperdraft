// The music from one page to the next: what a page will want is drawn before it comes.

import { expect, test } from "vitest";
import type { ObsOf } from "../../../../packages/shell/src/game.ts";
import type { Fight } from "../../fight/beam.ts";
import { type Shape, engine } from "../engine.ts";
import { audio } from "../music.ts";
import { RUN } from "./drawn.tsx";

const list = (beds: string | readonly string[] | null | undefined): readonly string[] => (beds == null ? [] : typeof beds === "string" ? [beds] : beds);

// The fight's own leaves off as the last one goes home, and the page of keys had to wait for its own to be drawn: 4.75 s of nothing (12-24).
test("while a fight goes on the music of the page after it is made ready, however many rungs are broken", () => {
  for (const reach of [[8, 8], [6, 5], [2, 1]] as const) {
    const s = RUN.fight(), fight = { ...((s.place as unknown as { fight: Fight }).fight), reach } as Fight, health = reach[0] + reach[1];
    const during = engine.observe({ ...s, place: { ...s.place, fight } } as typeof s) as ObsOf<Shape>, after = engine.observe({ ...RUN.offer(), tally: s.tally, health } as typeof s) as ObsOf<Shape>;
    const next = list(audio.bed!("reward", audio.at!(after)));
    expect(next.length).toBeGreaterThan(0);
    for (const id of next) expect(audio.soon!("fight", audio.at!(during))).toContain(id);
  }
});
