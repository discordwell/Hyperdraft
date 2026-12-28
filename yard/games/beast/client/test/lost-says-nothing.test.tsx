// A lost fight plays nothing of how a fight is won.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/lost-says-nothing.test.tsx

import { describe, expect, it, vi } from "vitest";
import { ROOM_LINES } from "../../content/room-lines.ts";
import { cues } from "../beats.tsx";
import client from "../index.tsx";
import type { BeastState } from "../shape.tsx";
import { inRoom, press, wonIn } from "./rooms.ts";

// On a page the room's words are waited for as long as they take to read; here no page is drawn, so they take two seconds.
vi.mock("../room-says.tsx", async (real) => ({ ...(await real<object>()), wonTalk: () => 2000 }));

const { engine } = client, ends = { t: "block", edge: "start", block: { block: "encounterEnd", children: [] }, within: [] } as const;
/** What the page is told to play as the fight ends between these two. */
const played = (before: BeastState, after: BeastState) => cues.beats(ends as never, { level: "normal", before: engine.observe(before), obs: engine.observe(after) } as never);
/** The room's fight with one health left and nothing done, until it is over. */
function lostIn(key: string): readonly [BeastState, BeastState] {
  let s = inRoom(key, 1) as BeastState;
  for (let i = 0; i < 12; i++) {
    const next = press(s, "endTurn:press");
    if (next.screen.screen === "over") return [s, next];
    s = next;
  }
  throw new Error(`${key} is not lost in twelve turns`);
}

// Regression (2026-12-27): in a room whose winning has words of its own a lost run ended with him getting up, laughing and saying "Congratulations! You've won a hundred days in a cell!".
describe("a room whose winning has words of its own", () => {
  it.each(Object.entries(ROOM_LINES).flatMap(([key, says]) => (says.won === undefined ? [] : [key])))("%s: lost, none of it is played", (key) => {
    const [before, after] = lostIn(key);
    expect(engine.observe(after).screen).toMatchObject({ view: "over", result: "lost" });
    expect(played(before, after)).toEqual([]);
    expect(played(inRoom(key) as BeastState, wonIn(key) as BeastState)).toContainEqual(expect.objectContaining({ beat: "hold", ms: 2000 }));
  });
});
