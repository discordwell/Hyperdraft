// What the frames pass found on states no played spec looked at (2026-12-05, notes/loops-gfx.notes.md "What the
// frames found"): each is drawn so today and each is the owner's or the maintainer's call, not the graphics loop's,
// which changes no picture. A problem that matches one here is reported as known and does not fail `pnpm gfx`; a known
// finding that no frame shows any more is printed, so the list is cut when its cause is fixed.

/** A finding: its check, its problem's words, where it shows (`frame@size`, when it is that frame's alone), whose it is to fix (screen look 5's verdicts, 2026-12-05), and why. */
export type Known = { readonly check: string; readonly match: RegExp; readonly where?: RegExp; readonly owner: "screen" | "screen (skin A)" | "staging" | "art"; readonly why: string };

export const KNOWN: readonly Known[] = [
  {
    check: "contrast",
    match: /^"\d+" at 2\.65 to 1/,
    owner: "screen",
    why: "A price the player cannot pay (the Fence) is drawn in the act's red on the slate panel: 2.65 to 1, under 3.",
  },
  {
    check: "small",
    match: /^(hat|exposed) 10\.4 px$/,
    owner: "screen",
    why: "At 1024 by 768 a rider's status symbol (Exposed on a Grab) and the tell's hat draw 10.4 px, under table.spec's 12 (seen on v2-tell-after and v2-crowd5, which table.spec never measured).",
  },
  {
    check: "marks",
    match: /^a by-then mark is 15\.6 px tall$/,
    owner: "screen",
    why: "At 1024 by 768 on the five-enemy row (v2-crowd5) the by-then mark draws 15.6 px, under stage-v2's 18; the browser suite was not run after the retuning's merge (notes/loops-trunk.notes.md).",
  },
  {
    check: "faces",
    match: /^(the chips of the room|a arrive chip) covers 100% of sewer_rat's face$/,
    owner: "screen",
    why: "The wine cellar's drain chip (a rat's arrival) stands on the drain, over the rat waiting in it (played turns; stage-v2 measured only the first).",
  },
  {
    check: "contrast",
    match: /^"0" at (2\.(09|52)|1\.00) to 1/,
    where: /-A$/,
    owner: "screen (skin A)",
    why: "Skin A draws a chip's 0 for a move that does nothing (Call the Boys with nobody to call; a Sandhog that falls to Bleeding before he acts, the Steward in the Footing) in paper on its pale chip: 1.0 to 2.5 to 1.",
  },
  {
    check: "contrast",
    match: /^"(250|300)" at 1\.00 to 1 against what is behind it$/,
    where: /^(run\/expert\/regular\/1056003\/(42|21)@(1440x900-A))$/,
    owner: "screen (skin A)",
    why: "Skin A's Fence draws two prices (250, 300) in the colour of what is behind them.",
  },
  {
    check: "contrast",
    match: /^"\+\d+" at 2\.(2|4)\d to 1/,
    where: /-A$/,
    owner: "screen (skin A)",
    why: "Skin A draws a stage chip's +N (a Pour's, a Grit's) in paper on its pale chip, 2.25 to 2.48 to 1: Acts 2 and 3's first turns in the skin A sample.",
  },
  // Re-keyed to the record of 2026-12-11 (Her Mark 4d; the integrator, the maintainer's opening of this file for item
  // 6): each kept only where the picture at its new id, looked at, still shows the finding it names. The rest of the
  // old record's entries printed "not seen in any frame" and went (the report, her-mark-4d.md, lists each with its
  // class); the Spur's and the Long Stair's went with their cases.
  {
    check: "faces",
    match: /^the chips of 2 covers \d+% of bouncer's face$|^a pour chip covers \d+% of bouncer's face$|^3 covers \d+% of w:1:1's face$/,
    where: /^run\/newcomer\/regular\/1056017\/487@/,
    owner: "staging",
    why: "The Bag Man (Lantern Row): the Bouncer waits right behind the Bootlegger, whose chips and body cover his face; the wave's waiting spot is content's.",
  },
  {
    check: "faces",
    match: /^augie covers \d+% of t:1:0's face$/,
    where: /^run\/expert\/regular\/1056003\/424@/,
    owner: "screen",
    why: "Rats in the Coal Cellar in Act 3 with the tell up: the told Pale Crawler, stood clear of the fighters beside Augie, lies along the floor with its head under his coat.",
  },
];

export function knownOf(check: string, problem: string, where = ""): Known | null {
  return KNOWN.find((k) => k.check === check && k.match.test(problem) && (k.where === undefined || k.where.test(where))) ?? null;
}
