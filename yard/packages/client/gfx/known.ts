// What the frames pass found on states no played spec looked at (2026-12-05, notes/loops-gfx.notes.md "What the
// frames found"): each is drawn so today and each is the owner's or the maintainer's call, not the graphics loop's,
// which changes no picture. A problem that matches one here is reported as known and does not fail `pnpm gfx`; a known
// finding that no frame shows any more is printed, so the list is cut when its cause is fixed.

/** A finding: its check, its problem's words, where it shows (`frame@size`, when it is that frame's alone), and why. */
export type Known = { readonly check: string; readonly match: RegExp; readonly where?: RegExp; readonly why: string };

export const KNOWN: readonly Known[] = [
  {
    check: "contrast",
    match: /^"\d+" at 2\.65 to 1/,
    why: "A price the player cannot pay (the Fence) is drawn in the act's red on the slate panel: 2.65 to 1, under 3.",
  },
  {
    check: "contrast",
    match: /^"\d" at 2\.(78|93) to 1/,
    why: "A card's cost the player cannot pay (the Fence; the hand with no energy left) dims its yellow disc to 2.8 or 2.9 to 1.",
  },
  {
    check: "contrast",
    match: /^"\d+" at 1\.61 to 1/,
    why: "Study's upgrade diff strikes the old cost in red on the card's slate name bar: 1.6 to 1.",
  },
  {
    check: "small",
    match: /^(hat|exposed) 10\.4 px$/,
    why: "At 1024 by 768 a rider's status symbol (Exposed on a Grab) and the tell's hat draw 10.4 px, under table.spec's 12 (seen on v2-tell-after and v2-crowd5, which table.spec never measured).",
  },
  {
    check: "marks",
    match: /^a by-then mark is 15\.6 px tall$/,
    why: "At 1024 by 768 on the five-enemy row (v2-crowd5) the by-then mark draws 15.6 px, under stage-v2's 18; the browser suite was not run after the retuning's merge (notes/loops-trunk.notes.md).",
  },
  {
    check: "rows",
    match: /^enemy \d+'s hits drawn 0x0; its intent says $/,
    why: "An enemy that falls before it acts (intent `nothing: falls`, every hit 0) still draws a 0 by 0 hit chip (Big Sal's office, played).",
  },
  {
    check: "faces",
    match: /^(the chips of the room|a arrive chip) covers 100% of sewer_rat's face$/,
    why: "The wine cellar's drain chip (a rat's arrival) stands on the drain, over the rat waiting in it (played turns; stage-v2 measured only the first).",
  },
  {
    check: "faces",
    match: /^plate \d+ covers 2\d% of goon's face$/,
    why: "In the wine cellar with five standing (beat 3, a lost run's day 6), a Goon behind the rats' row has a fifth of his face under a rat's plate.",
  },
  {
    check: "contrast",
    match: /^"2" at 1\.00 to 1/,
    where: /^ex\/scry-and-the-window@1@1440x900-A$/,
    why: "Skin A draws the scry tray's \"2 more to reveal\" in ink on its ink panel: unreadable.",
  },
  {
    check: "contrast",
    match: /^"0" at 2\.09 to 1/,
    where: /-A$/,
    why: "Skin A draws an arrival chip's 0 (Call the Boys, nothing this turn) in paper on its pale chip: 2.1 to 1.",
  },
];

export function knownOf(check: string, problem: string, where = ""): Known | null {
  return KNOWN.find((k) => k.check === check && k.match.test(problem) && (k.where === undefined || k.where.test(where))) ?? null;
}
