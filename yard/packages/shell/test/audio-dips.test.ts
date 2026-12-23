// How far the page's beds stand down, and when (audio/dips.ts): under the deepest of the blows that are on and of what
// the page asks for, coming back to what is left as each is over; and one taken back leaves nothing of itself.

import { describe, expect, it } from "vitest";
import type { Dip } from "../src/audio/dips.ts";
import { DIP, turns } from "../src/audio/dips.ts";

const dip = (dB: number, at: number, until: number): Dip => ({ dB, at, until });

describe("the beds", () => {
  it("sink under a blow and come back after it, to nothing or to the quiet the page asks for", () => {
    expect(turns([dip(6, 1, 1.12)], 1, 0)).toEqual([{ at: 1, dB: 6, tc: DIP.down }, { at: 1.12, dB: 0, tc: DIP.up }]);
    expect(turns([dip(6, 1, 1.12)], 1, 4)).toEqual([{ at: 1, dB: 6, tc: DIP.down }, { at: 1.12, dB: 4, tc: DIP.up }]);
    expect(turns([dip(3, 1, 1.12)], 1, 4), "a blow the quiet covers moves nothing").toEqual([]);
  });

  it("go no higher under a light blow while a heavy one is on, and back to a long one once a short is over", () => {
    expect(turns([dip(12, 1, 1.12), dip(4, 1.05, 1.17)], 1.05, 0)).toEqual([{ at: 1.12, dB: 4, tc: DIP.up }, { at: 1.17, dB: 0, tc: DIP.up }]);
    expect(turns([dip(5, 1, 4), dip(9, 2, 2.12)], 2, 0)).toEqual([{ at: 2, dB: 9, tc: DIP.down }, { at: 2.12, dB: 5, tc: DIP.up }, { at: 4, dB: 0, tc: DIP.up }]);
  });

  it("follow the quiet a page asks for from now on, once the blow that has them lower is over", () => {
    expect(turns([], 3, 8, 0)).toEqual([{ at: 3, dB: 8, tc: DIP.hush }]);
    expect(turns([], 3, 0, 8)).toEqual([{ at: 3, dB: 0, tc: DIP.up }]);
    expect(turns([dip(12, 2.95, 3.07)], 3, 8, 0)).toEqual([{ at: 3.07, dB: 8, tc: DIP.up }]);
  });
});
