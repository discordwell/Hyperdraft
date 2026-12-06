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
    check: "faces",
    match: /^plate \d+ covers 2\d% of goon's face$/,
    owner: "staging",
    why: "In the wine cellar with five standing (beat 3, a lost run's day 6), a Goon behind the rats' row has a fifth of his face under a rat's plate.",
  },
  {
    check: "contrast",
    match: /^"2" at 1\.00 to 1/,
    where: /^ex\/scry-and-the-window@1@1440x900-A$/,
    owner: "screen (skin A)",
    why: "Skin A draws the scry tray's \"2 more to reveal\" in ink on its ink panel: unreadable.",
  },
  {
    check: "contrast",
    match: /^"0" at 2\.09 to 1/,
    where: /-A$/,
    owner: "screen (skin A)",
    why: "Skin A draws an arrival chip's 0 (Call the Boys, nothing this turn) in paper on its pale chip: 2.1 to 1.",
  },
  // Found when the frames pass first drew the gameplay loop's real play (loops-verify, 2026-12-05,
  // notes/loops-verify.notes.md): states no spec and none of the client's own frames reached. Each is held to its frame
  // (a frame id at any size), so the same problem anywhere else still fails the loop.
  {
    check: "faces",
    match: /^1 covers \d+% of p:sorkin's face$/,
    where: /^run\/(greedy\/hard\/1056444\/124|expert\/hard\/1056052\/53)@/,
    owner: "staging",
    why: "Sorkin Writes Everything Down with four or five in the row: Sorkin, the bystander at his desk, stands behind the first fighter (the Ragman or a Pickpocket), his face half to wholly hidden.",
  },
  {
    check: "faces",
    match: /^the chips of 1 covers 24% of sorkin's face$|^a junk chip covers 24% of sorkin's face$/,
    where: /^run\/expert\/regular\/1056059\/147@/,
    owner: "staging",
    why: "Sorkin Writes Everything Down with seven in the row: the first fighter's Junk chip covers a quarter of Sorkin's face.",
  },
  {
    check: "off-line",
    match: /^"1 Goon and 1 Pickpocket come in; then Rewrite step 2 to 5 of key or book" reaches over a fighter's chips at their height$/,
    where: /^run\/greedy\/hard\/1056136\/16@/,
    owner: "screen",
    why: "Dips on the Trolley with the car barn's tell: the tell's sentence (who comes in, then the Rewrite) runs over a fighter's chips at their height.",
  },
  {
    check: "staged",
    match: /^\[[\d,]*\] staged: "1 Goon and 1 Pickpocket come in; then Rewrite step 2 to 5 of key or book" reaches over a fighter's chips at their height$/,
    where: /^run\/greedy\/hard\/1056136\/16@/,
    owner: "screen",
    why: "Dips on the Trolley with the car barn's tell: the same sentence over a fighter's chips with every spend staged.",
  },
  {
    check: "room",
    match: /^the room's chips \(\d+ to \d+\) stand in an enemy's column \(\d+ to \d+\)$/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    owner: "screen",
    why: "The wine cellar with nine in the row (rule 185, day 10): the room's chips stand in an enemy's chip column; rows of 8 and 9 were never looked at in a browser before (notes/loops-trunk.notes.md).",
  },
  {
    check: "rows",
    match: /^the chips of \d+ touches the chips of \d+$/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    owner: "screen",
    why: "The wine cellar with nine in the row: two neighbours' chip rows touch.",
  },
  {
    check: "marks",
    match: /^a by-then mark is 1[3-7]\.\d px tall$/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    owner: "screen",
    why: "The wine cellar with nine in the row: the by-then marks shrink to 13 to 18 px, under stage-v2's 18.",
  },
  {
    check: "off-line",
    match: /^"The Drain: 1 Sewer Rat arrives, up to 6 Sewer Rats" stands in a fighter's column/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    owner: "screen",
    why: "The wine cellar with nine in the row: the Drain's line stands in a fighter's chip column.",
  },
  {
    check: "staged",
    match: /^\[[\d,]*\] staged: "The Drain: 1 Sewer Rat arrives, up to 6 Sewer Rats" stands in a fighter's column/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    owner: "screen",
    why: "The wine cellar with nine in the row: the Drain's line in a fighter's chip column with every spend staged.",
  },
  {
    check: "contrast",
    match: /^"(250|300)" at 1\.00 to 1 against what is behind it$/,
    where: /^run\/expert\/regular\/1056003\/55@1440x900-A$/,
    owner: "screen (skin A)",
    why: "Skin A's Fence draws two prices (250, 300) in the colour of what is behind them.",
  },
  {
    check: "words",
    match: /^3\d words at rest \(screen \d+ \+ cards \d+\)/,
    where: /^run\/greedy\/regular\/1056850\/81@/,
    owner: "screen",
    why: "A hand of nine (the Jungle, Drunk 2): the cards' names and types alone pass the 30 words at rest.",
  },
  {
    check: "words",
    match: /^5\d words at rest \(screen \d+ \+ cards \d+\)|^a block of 16 words: At the end of your turn, Paired cards left in your hand stay in your hand\.$/,
    where: /^encounter\/greedy\/7400013\/10@/,
    owner: "screen",
    why: "A hand of ten with The Fix Is In in play (a sampled Twelve Dollars): IN PLAY prints the Habit's whole sentence at rest, 16 words, and the screen reaches 53.",
  },
];

export function knownOf(check: string, problem: string, where = ""): Known | null {
  return KNOWN.find((k) => k.check === check && k.match.test(problem) && (k.where === undefined || k.where.test(where))) ?? null;
}
