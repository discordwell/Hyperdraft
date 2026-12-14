// The figure band in two parts (ask T7-band-under-feet): the third game's slice failed its band on every screen, and
// the fault named only the whole band, so four rounds blamed the figures' cages when the page's furniture under their
// feet carried it. With a screen's figure mask, the band is read in two parts at the lowest figure's feet (screen.py
// `band_split`), the two add up to the whole, and a fault names each part in points.

import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { measureScreens } from "./pixels.ts";
import { referencesFor } from "./check.ts";
import { screens } from "./rules.ts";

let dir = "";
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "yard-band-"));
  mkdirSync(join(dir, "masks"));
  // A 1920 by 1080 screen: a figure standing to row 600 on a flat ground, and busy furniture from row 700 down.
  const py = `
import sys
from PIL import Image, ImageDraw
d = sys.argv[1]
s = Image.new("RGB", (1920, 1080), (40, 60, 120)); dr = ImageDraw.Draw(s)
dr.rectangle((800, 300, 1000, 600), fill=(200, 80, 60))
for x in range(0, 1920, 8): dr.line((x, 700, x, 880), fill=(240, 230, 200), width=2)
s.save(f"{d}/fight.png")
m = Image.new("L", (1920, 1080), 0); ImageDraw.Draw(m).rectangle((800, 300, 1000, 599), fill=255); m.save(f"{d}/masks/fight.png")
`;
  const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, dir], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("the figure band in two parts", () => {
  it("reads the band above and under the figures' feet, adding up to the whole", () => {
    const [m] = measureScreens([{ path: join(dir, "fight.png"), mask: join(dir, "masks", "fight.png") }], 1);
    if (m === undefined || "error" in m) throw new Error("unreadable control");
    expect(m.band?.feet).toBe(600);
    expect(m.band!.under).toBeGreaterThan(m.band!.figures * 5);
    expect(m.band!.figures + m.band!.under).toBeCloseTo(m.edges.edge_share_band, 3);
    const [bare] = measureScreens([{ path: join(dir, "fight.png") }], 1);
    expect(bare !== undefined && !("error" in bare) && bare.band).toBe(undefined);
  });

  it("names each part in a fault of the band", () => {
    const refs = referencesFor("four-dollars")!;
    const r = screens([{ file: "fight.png", width: 1920, hues: 9, edgeBand: 0.163, strong: 0.9, band: { feet: 635, figures: 0.102, under: 0.061 } }], { ...refs, picked: { ...refs.picked!, screens: { what: "toy", method: "toy", files: [], strong: 0.1 } } });
    expect(r.faults.map((f) => f.message).join("\n")).toMatch(/16\.3% edges, over the accepted screens' .*: 10\.2 points where the figures stand \(rows 430 to 635\), 6\.1 under their feet \(rows 635 to 880\)/);
  });

  // Regression (ask last-train T6-screen-readings, 2026-12-13): before a game records an accepted line, the screens
  // reading said only "undecided", and each style judge ran screen.py by hand to rank the drafts.
  it("prints each screen's readings, deciding nothing, where no line is recorded", () => {
    const refs = referencesFor("four-dollars")!;
    const shot = { file: "fight.png", width: 1920, hues: 4.2, edgeBand: 0.083, strong: 0.31, chroma: 18.4, lead: { band: "violet" as const, share: 0.42 }, outline: 12.5, band: { feet: 600, figures: 0.01, under: 0.073 } };
    const r = screens([shot], { ...refs, accepted: { ...refs.accepted!, screens: undefined } } as never);
    expect(r.state).toBe("undecided");
    expect(r.printed).toEqual(["fight.png: chroma 18.4, strong colour 31.0%, led by violet (42.0% of its strong colour), 4.20 hues, figure band 8.3% at 1920 wide: 1.0 points where the figures stand (rows 430 to 600), 7.3 under their feet (rows 600 to 880), weakest outline 12.5"]);
    const noFloor = screens([shot], { ...refs, picked: { ...refs.picked!, screens: undefined } } as never);
    expect([noFloor.state, noFloor.printed.length]).toEqual(["undecided", 1]);
  });
});
