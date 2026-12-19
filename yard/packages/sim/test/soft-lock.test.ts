// The soft-lock reading (soft-lock.ts; ask beast T7-abandoned-run, row LN154) and the reading of a log a game's own client
// wrote (fight-ends-recorded.ts `shellLog`): the third game's logs name the game by its manifest id and their state schema
// is the client's (1301 over core 13), so not one was ever read, and the owner's soft-locked run among them.

import { describe, expect, it } from "vitest";
import { SCHEMA } from "@yard/core";
import type { FightPlay, Played } from "../src/index.ts";
import { shellLog, stillHealthy, trapOf } from "../src/index.ts";

const game = { content: { name: "beast-probe" } } as never;
const log = (h: object) => ({ file: "f", converted: false, log: { header: { game: "beast", build: { commit: "c", contentHash: "h", schema: SCHEMA * 100 + 1, tuning: null }, setup: { seed: 1, difficulty: "hard", coldOpen: "" }, ...h }, actions: [], footer: null } });

describe("a log a game's own client wrote", () => {
  it("is read as the engine's: the content's name, the core schema it carries, and no cold open for an empty one", () => {
    const got = shellLog(game, log({}), ["beast"]);
    expect(got.log.header.game).toBe("beast-probe");
    expect(got.log.header.build.schema).toBe(SCHEMA);
    expect("coldOpen" in got.log.header.setup).toBe(false);
  });

  it("is left as it is when its header names another game, or a schema of another core", () => {
    expect(shellLog(game, log({}), ["delve"]).log.header.game).toBe("beast");
    const other = log({ build: { commit: "c", contentHash: "h", schema: 1201, tuning: null } });
    expect(shellLog(game, other, ["beast"]).log.header.build.schema).toBe(1201);
  });
});

const played = (end: FightPlay["end"], turns: number): Played => ({ play: { turns, end, hpLost: 0, foeHpLost: 0 }, log: [], last: null as never });

describe("a state played on from", () => {
  it("is no trap when either player wins from it", () => {
    expect(trapOf(played("won", 3), played("lost", 4)).fault).toBe("none");
  });
  it("is a soft lock when the fight goes on to the cap", () => {
    expect(trapOf(played("capped", 100), played("capped", 100)).fault).toBe("soft-lock");
  });
  it("is a soft lock when both lose a fight the strongest player wins from its start, the hero still healthy", () => {
    expect(trapOf(played("lost", 4), played("lost", 4), played("won", 5), true).fault).toBe("soft-lock");
  });
  // Ask beast T5-lock-healthy: The Gym, begun at 13 of 70 and lost in two turns to a hit of 14, read as a soft lock.
  it("reads the hero healthy at half the health he began it with and half his most, never at half of a fight begun near death", () => {
    const at = (hp: number) => ({ run: { hp, maxHp: 70 } }) as never;
    expect(stillHealthy(at(13), at(13))).toBe(false);
    expect(stillHealthy(at(35), at(40))).toBe(true);
    expect(stillHealthy(at(30), at(70))).toBe(false);
  });
  it("is a lost position when both lose, nothing repeats, and the hero was already down or the fight is lost from its start", () => {
    expect(trapOf(played("lost", 4), played("lost", 4), played("won", 5), false).fault).toBe("lost");
    expect(trapOf(played("lost", 4), played("lost", 4), played("lost", 6), true).fault).toBe("lost");
  });
});
