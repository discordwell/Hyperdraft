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
  // Found when the frames pass first drew the gameplay loop's real play (loops-verify, 2026-12-05,
  // notes/loops-verify.notes.md): states no spec and none of the client's own frames reached. Each is held to its frame
  // (a frame id at any size), so the same problem anywhere else still fails the loop.
  {
    check: "faces",
    match: /^(the chips of 3|a shield chip) covers \d+% of (yard_bull|mugger|pickpocket)'s face$/,
    where: /^run\/greedy\/hard\/1056612\/99@/,
    why: "Chalk on the Water Tower, a wave just in (day 11, Hard): the Pickpocket's Block chip row stands over the two waiting far back by the shed (three quarters of their faces) and over his own face (an eighth to a half).",
  },
  {
    check: "faces",
    match: /^1 covers \d+% of p:sorkin's face$/,
    where: /^run\/(greedy\/hard\/1056444\/124|expert\/hard\/1056052\/53)@/,
    why: "Sorkin Writes Everything Down with four or five in the row: Sorkin, the bystander at his desk, stands behind the first fighter (the Ragman or a Pickpocket), his face half to wholly hidden.",
  },
  {
    check: "faces",
    match: /^the chips of 1 covers 24% of sorkin's face$|^a junk chip covers 24% of sorkin's face$/,
    where: /^run\/expert\/regular\/1056059\/147@/,
    why: "Sorkin Writes Everything Down with seven in the row: the first fighter's Junk chip covers a quarter of Sorkin's face.",
  },
  {
    check: "faces",
    match: /^2 covers \d+% of t:1:[12]'s face$/,
    where: /^run\/greedy\/hard\/1056668\/51@/,
    why: "The Paddy Wagon with the tell up: the silhouettes of the wave coming next stand behind the Pickpocket, two fifths and two thirds of their faces covered.",
  },
  {
    check: "faces",
    match: /^t:1:1 covers 81% of 6's face$/,
    where: /^run\/mid\/regular\/1056010\/144@/,
    why: "The Gray Homburg, beat 2 with the tell up: the coming wave's silhouette stands in front of enemy 6, over four fifths of his face.",
  },
  {
    check: "faces",
    match: /^4 covers \d+% of w:1:1's face$/,
    where: /^run\/greedy\/regular\/(1057459\/79|1056157\/77)@/,
    why: "The Ragman's Cart and the Shell Game with four in the row: the figure waiting for the next wave stands behind the fourth fighter, a quarter to three fifths of his face covered.",
  },
  {
    check: "faces",
    match: /^(the chips of 3|a bite chip) covers \d+% of sewer_rat's face$/,
    where: /^run\/greedy\/hard\/1057928\/11@/,
    why: "Rats in the Coal Cellar, a wave just in: the third enemy's Bite chip row stands over the sewer rats' faces (two thirds to all of a face).",
  },
  {
    check: "off-line",
    match: /^"1 Goon and 1 Pickpocket come in; then Rewrite step 2 to 5 of key or book" reaches over a fighter's chips at their height$/,
    where: /^run\/greedy\/hard\/1056136\/16@/,
    why: "Dips on the Trolley with the car barn's tell: the tell's sentence (who comes in, then the Rewrite) runs over a fighter's chips at their height.",
  },
  {
    check: "staged",
    match: /^\[[\d,]*\] staged: "1 Goon and 1 Pickpocket come in; then Rewrite step 2 to 5 of key or book" reaches over a fighter's chips at their height$/,
    where: /^run\/greedy\/hard\/1056136\/16@/,
    why: "Dips on the Trolley with the car barn's tell: the same sentence over a fighter's chips with every spend staged.",
  },
  {
    check: "room",
    match: /^the room's chips \(\d+ to \d+\) stand in an enemy's column \(\d+ to \d+\)$/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    why: "The wine cellar with nine in the row (rule 185, day 10): the room's chips stand in an enemy's chip column; rows of 8 and 9 were never looked at in a browser before (notes/loops-trunk.notes.md).",
  },
  {
    check: "rows",
    match: /^the chips of \d+ touches the chips of \d+$/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    why: "The wine cellar with nine in the row: two neighbours' chip rows touch.",
  },
  {
    check: "marks",
    match: /^a by-then mark is 1[3-7]\.\d px tall$/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    why: "The wine cellar with nine in the row: the by-then marks shrink to 13 to 18 px, under stage-v2's 18.",
  },
  {
    check: "off-line",
    match: /^"The Drain: 1 Sewer Rat arrives, up to 6 Sewer Rats" stands in a fighter's column/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    why: "The wine cellar with nine in the row: the Drain's line stands in a fighter's chip column.",
  },
  {
    check: "staged",
    match: /^\[[\d,]*\] staged: "The Drain: 1 Sewer Rat arrives, up to 6 Sewer Rats" stands in a fighter's column/,
    where: /^run\/greedy\/regular\/1056227\/89@/,
    why: "The wine cellar with nine in the row: the Drain's line in a fighter's chip column with every spend staged.",
  },
  {
    check: "contrast",
    match: /^"(250|300)" at 1\.00 to 1 against what is behind it$/,
    where: /^run\/expert\/regular\/1056003\/55@1440x900-A$/,
    why: "Skin A's Fence draws two prices (250, 300) in the colour of what is behind them.",
  },
  {
    check: "words",
    match: /^a block of 5 words: Off at the car barn$/,
    where: /^run\/expert\/regular\/1056003\/98@/,
    why: "Dips on the Trolley, beat 2 with six standing: \"Off at the car barn\" is drawn as one block of five words at rest.",
  },
  {
    check: "words",
    match: /^3\d words at rest \(screen \d+ \+ cards \d+\)/,
    where: /^run\/greedy\/regular\/1056850\/81@/,
    why: "A hand of nine (the Jungle, Drunk 2): the cards' names and types alone pass the 30 words at rest.",
  },
  {
    check: "words",
    match: /^5\d words at rest \(screen \d+ \+ cards \d+\)|^a block of 16 words: At the end of your turn, Paired cards left in your hand stay in your hand\.$/,
    where: /^encounter\/greedy\/7400013\/10@/,
    why: "A hand of ten with The Fix Is In in play (a sampled Twelve Dollars): IN PLAY prints the Habit's whole sentence at rest, 16 words, and the screen reaches 53.",
  },
];

export function knownOf(check: string, problem: string, where = ""): Known | null {
  return KNOWN.find((k) => k.check === check && k.match.test(problem) && (k.where === undefined || k.where.test(where))) ?? null;
}
