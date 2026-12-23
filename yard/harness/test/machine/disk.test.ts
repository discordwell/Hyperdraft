// Whether a write fits on a volume with the floor kept free. The volume is made up, its folder in the OS temp folder.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { fits, testVolume } from "../../run/disk.ts";
import { scratch } from "./scratch.ts";

const s = scratch("disk");
afterAll(() => s.cleanup());

describe("volumes and the floor", () => {
  it("a made-up volume's free space is its size less what lies under its folder", () => {
    const root = s.dir("vol");
    writeFileSync(join(root, "a.bin"), Buffer.alloc(300_000));
    const v = testVolume(root, 1_000_000);
    expect(v.free()).toBe(700_000);
    expect(fits(v, 200_000, "a write", 400_000).ok).toBe(true);
    const no = fits(v, 400_000, "a write", 400_000);
    expect(no.ok).toBe(false);
    expect(no.lines[0]).toMatch(/refused, 100 kB short/);
  });
});
