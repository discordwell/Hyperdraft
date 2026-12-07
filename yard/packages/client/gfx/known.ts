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
    match: /^"0" at (2\.(09|52)|1\.00) to 1/,
    where: /-A$/,
    owner: "screen (skin A)",
    why: "Skin A draws a chip's 0 for a move that does nothing (Call the Boys with nobody to call; a Sandhog that falls to Bleeding before he acts, the Steward in the Footing) in paper on its pale chip: 1.0 to 2.5 to 1.",
  },
  // Found when the frames pass first drew the gameplay loop's real play (loops-verify, 2026-12-05,
  // notes/loops-verify.notes.md): states no spec and none of the client's own frames reached. Each is held to its frame
  // (a frame id at any size), so the same problem anywhere else still fails the loop.
  {
    check: "faces",
    match: /^1 covers \d+% of p:sorkin's face$/,
    where: /^(run\/expert\/hard\/1056052\/41|run\/expert\/hard\/1056052\/43|run\/expert\/hard\/1056108\/92)@/,
    owner: "staging",
    why: "Sorkin Writes Everything Down with four or five in the row: Sorkin, the bystander at his desk, stands behind the first fighter (the Ragman or a Pickpocket), his face half to wholly hidden.",
  },
  {
    check: "faces",
    match: /^the chips of 1 covers 24% of sorkin's face$|^a junk chip covers 24% of sorkin's face$/,
    where: /^(run\/expert\/regular\/1056059\/122)@/,
    owner: "staging",
    why: "Sorkin Writes Everything Down with seven in the row: the first fighter's Junk chip covers a quarter of Sorkin's face.",
  },
  {
    check: "off-line",
    match: /^"1 Goon and 1 Pickpocket come in; then Rewrite step 2 to 5 of key or book" reaches over a fighter's chips at their height$/,
    where: /^(run\/greedy\/hard\/1056136\/14)@/,
    owner: "screen",
    why: "Dips on the Trolley with the car barn's tell: the tell's sentence (who comes in, then the Rewrite) runs over a fighter's chips at their height.",
  },
  {
    check: "staged",
    match: /^\[[\d,]*\] staged: "1 Goon and 1 Pickpocket come in; then Rewrite step 2 to 5 of key or book" reaches over a fighter's chips at their height$/,
    where: /^(run\/greedy\/hard\/1056136\/14)@/,
    owner: "screen",
    why: "Dips on the Trolley with the car barn's tell: the same sentence over a fighter's chips with every spend staged.",
  },
  {
    check: "room",
    match: /^the room's chips \(\d+ to \d+\) stand in an enemy's column \(\d+ to \d+\)$/,
    where: /^run\/greedy\/hard\/1058068\/97@/,
    owner: "screen",
    why: "The wine cellar with nine in the row (rule 185, day 10): the room's chips stand in an enemy's chip column; rows of 8 and 9 were never looked at in a browser before (notes/loops-trunk.notes.md).",
  },
  {
    check: "rows",
    match: /^the chips of \d+ touches the chips of \d+$/,
    where: /(?:^run\/(greedy\/hard\/1058068\/97|greedy\/regular\/1058789\/322)@)|^(?:run\/greedy\/regular\/1058789\/331)@/,
    owner: "screen",
    why: "The wine cellar with nine in the row: two neighbours' chip rows touch.",
  },
  {
    check: "marks",
    match: /^a by-then mark is 1[3-7]\.\d px tall$/,
    where: /(?:^(run\/greedy\/hard\/1058068\/97|run\/greedy\/regular\/1056318\/77|run\/mid\/regular\/1056094\/358)@)|^(?:run\/greedy\/hard\/1057060\/43)@/,
    owner: "screen",
    why: "The wine cellar with eight or nine in the row: the by-then marks shrink to 13 to 18 px, under stage-v2's 18.",
  },
  {
    check: "off-line",
    match: /^"The Drain: 1 Sewer Rat arrives, up to 6 Sewer Rats" stands in a fighter's column/,
    where: /^run\/greedy\/hard\/1058068\/97@/,
    owner: "screen",
    why: "The wine cellar with nine in the row: the Drain's line stands in a fighter's chip column.",
  },
  {
    check: "staged",
    match: /^\[[\d,]*\] staged: "The Drain: 1 Sewer Rat arrives, up to 6 Sewer Rats" stands in a fighter's column/,
    where: /^run\/greedy\/hard\/1058068\/97@/,
    owner: "screen",
    why: "The wine cellar with nine in the row: the Drain's line in a fighter's chip column with every spend staged.",
  },
  {
    check: "contrast",
    match: /^"(250|300)" at 1\.00 to 1 against what is behind it$/,
    where: /^(run\/expert\/regular\/1056003\/(42|21)@(1440x900-A))$/,
    owner: "screen (skin A)",
    why: "Skin A's Fence draws two prices (250, 300) in the colour of what is behind them.",
  },
  {
    check: "words",
    match: /^3\d words at rest \(screen \d+ \+ cards \d+\)/,
    where: /^(run\/greedy\/regular\/1057767\/501)@/,
    owner: "screen",
    why: "A hand of nine (the Reading Room in Act 3, a card to put back on top, at 1024 by 768): the cards' names and types alone pass the 30 words at rest.",
  },
  {
    check: "words",
    match: /^5\d words at rest \(screen \d+ \+ cards \d+\)|^a block of 16 words: At the end of your turn, Paired cards left in your hand stay in your hand\.$/,
    where: /^encounter\/greedy\/7400013\/10@/,
    owner: "screen",
    why: "A hand of ten with The Fix Is In in play (a sampled Twelve Dollars): IN PLAY prints the Habit's whole sentence at rest, 16 words, and the screen reaches 53.",
  },
  {
    check: "contrast",
    match: /^"\+\d+" at 2\.(2|4)\d to 1/,
    where: /-A$/,
    owner: "screen (skin A)",
    why: "Skin A draws a stage chip's +N (a Pour's, a Grit's) in paper on its pale chip, 2.25 to 2.48 to 1: Acts 2 and 3's first turns in the skin A sample.",
  },
  // Acts 2 and 3 on the screen (yard-acts, 2026-12-06; notes/acts-screen.notes.md): the first pass's frames, each looked
  // at; what is left is the content's staging or a class the screen already holds for Act 1.
  {
    check: "words",
    match: /^3\d words at rest \(screen 1[13] \+ cards \d+\)/,
    where: /^run\/greedy\/regular\/(1057277\/194|1057074\/716|1057074\/727)@/,
    owner: "staging",
    why: "Hands of nine or ten under a long step name (The Steward in the Footing's \"The men who won't say his name\", seven words; Under Crown Hill's \"Read the working backwards\"): the names and the cards' names and types alone pass 30 at rest. A shorter step name is content's.",
  },
  {
    check: "faces",
    match: /^the chips of 2 covers \d+% of bouncer's face$|^a pour chip covers \d+% of bouncer's face$|^3 covers \d+% of w:1:1's face$/,
    where: /(?:^(run\/expert\/regular\/1056003\/(197|229))@)|^(?:run\/expert\/regular\/1056003\/213)@/,
    owner: "staging",
    why: "The Bag Man (Lantern Row): the Bouncer waits right behind the Bootlegger, whose chips and body cover his face; the wave's waiting spot is content's.",
  },
  {
    check: "faces",
    match: /^3 covers \d+% of w:1:[01]'s face$/,
    where: /(?:^(run\/greedy\/regular\/1056185\/263|run\/expert\/regular\/1056003\/229)@)|^(?:run\/expert\/regular\/1056003\/213)@/,
    owner: "staging",
    why: "The Shell Game in Act 3 and the Policy Writer in Act 2: the next wave waits behind the third fighter, his body over their faces; the waiting spot is content's.",
  },
  {
    check: "faces",
    match: /^the chips of 4 covers \d+% of pale_crawler's face$|^a (shield|hidden) chip covers \d+% of pale_crawler's face$/,
    where: /^(run\/expert\/regular\/1056017\/396)@/,
    owner: "screen",
    why: "Rats in the Coal Cellar in Act 3: the Pale Crawler lies along the floor, its head low, under the Lamplighter's Block chip; the chip column takes a standing figure's head height (the wine cellar's rats, same class).",
  },
  {
    check: "faces",
    match: /^3 covers \d+% of p:chairman's face$/,
    where: /(?:^(run\/expert\/regular\/1056003\/149|run\/expert\/regular\/1056010\/351)@)|^(?:run\/expert\/regular\/1056003\/173)@/,
    owner: "staging",
    why: "Union Hall, beat 1: the chairman on the dais at x 0.9 stands behind the third fighter (a picket captain), half his face hidden; his spot is content's.",
  },
  {
    check: "faces",
    match: /^3 covers \d+% of t:1:\d's face$/,
    where: /(?:^(run\/expert\/regular\/1056045\/212|run\/expert\/hard\/1056024\/527)@)|^(?:run\/expert\/hard\/1056024\/508)@/,
    owner: "staging",
    why: "The Raid Wagon, beat 2: the told wave of three stands at the wagon's way, behind the third fighter (the flatfoot); the way's spot is content's.",
  },
  {
    check: "room",
    match: /^the room's chips reach over an enemy's chips at their height$/,
    where: /(?:^(run\/expert\/regular\/1056038\/572|run\/expert\/regular\/1056045\/(359|366|807|897))@)|^(?:run\/expert\/regular\/1056010\/773)@/,
    owner: "staging",
    // The trunk (2026-12-07): seen in both of Under Crown Hill's forms, the Spur and the Long Stair, at beats 1, 3 and 4.
    why: "Under Crown Hill (the Spur, the Long Stair): the Landlord acts from the mirror at x 0.84 (content's `landlord.at`, one spot for the case), so its chips stand among the Tenants' at their height, the reverse shot included. A Scene's spot that follows the shot is content's (or the engine's: a beat cannot move it).",
  },
  {
    check: "off-line",
    match: /^"The Landlord: /,
    where: /(?:^(run\/expert\/regular\/1056038\/572|run\/expert\/regular\/1056045\/(359|366|807|897))@)|^(?:run\/expert\/regular\/1056010\/773)@/,
    owner: "staging",
    why: "The same: the Landlord's line at x 0.84, among the Tenants' chips.",
  },
  {
    check: "staged",
    match: /staged: "The Landlord: /,
    where: /^(run\/expert\/regular\/1056045\/(366|807))@/,
    owner: "staging",
    why: "The same, with each spend staged.",
  },
  // Found when the frames were recorded again after the one-panel scry (2026-12-06, BRIEF 5.12; notes/scry.notes.md):
  // the scry rule re-rolled random play, so the named skills reached states no frame held before. Each is the stage's
  // or the content's, not the scry's, and each is held to its frame.
  {
    check: "rows",
    match: /^the chips of [123] touches the line$/,
    where: /^run\/(expert\/regular\/1056038\/304|expert\/hard\/1056052\/265|expert\/regular\/1056045\/796)@/,
    owner: "screen",
    why: "A tell up over three in the row (Union Hall's beat 1, the chairman on the dais; the Deacon's Furnace's beat 1, an elite): the Scene's line runs at the height of a fighter's chips and touches them.",
  },
  {
    check: "staged",
    match: /^\[[\d,]*\] staged: the line crosses (the chips of [123]|the tell)$/,
    where: /^run\/(expert\/regular\/1056038\/304|expert\/hard\/1056052\/265|expert\/regular\/1056094\/266|expert\/regular\/1056045\/796)@/,
    owner: "screen",
    why: "The same, with each spend staged: the line crosses those chips and the tell (and Rosa Hears Things' beat 3, Hale's voice over the tell of three at the left).",
  },
  {
    check: "contrast",
    match: /^"(0|IN PLAY)" at 1\.00 to 1 against what is behind it$/,
    where: /^run\/(expert\/regular\/1056038\/304|expert\/hard\/1056052\/223|expert\/regular\/1056031\/338)@/,
    owner: "screen",
    why: "Text drawn under another part where they meet (an arrival chip's 0 under the tell in Union Hall's beat 1; IN PLAY under a plate at Drunk 8 in Rosa Hears Things; IN PLAY under the line in Glass Plates): the photograph reads the part over it, 1 to 1.",
  },
  {
    check: "faces",
    match: /^(the chips of 3|a fist chip) covers \d+% of coyle's face$/,
    where: /^run\/expert\/hard\/1056052\/265@1024x768$/,
    owner: "staging",
    why: "The Deacon's Furnace's beat 1 at 1024 by 768 with the tell up: the third fighter's chips stand over a sixth of Coyle's face behind him.",
  },
  // The trunk (2026-12-07; notes/trunk.notes.md): the frames recorded on the merged game, each looked at. The screen's
  // tell placement (screen look 5, defect 4) stands a told wave clear of the fighters where a stretch is free; these
  // are where none is, or the spot is the content's.
  {
    check: "faces",
    match: /^4 covers \d+% of t:1:[012]'s face$/,
    where: /^run\/greedy\/hard\/1057844\/57@/,
    owner: "screen",
    why: "Rats in the Coal Cellar on Hard with four in the row and the tell up: the told rats stand at the coal heap behind the bull and the fourth fighter, up to four fifths of a face hidden; no stretch of the row is free for them.",
  },
  {
    check: "faces",
    match: /^augie covers \d+% of t:1:0's face$/,
    where: /^run\/expert\/regular\/1056045\/322@/,
    owner: "screen",
    why: "Rats in the Coal Cellar in Act 3 with the tell up: the told Pale Crawler, stood clear of the fighters beside Augie, lies along the floor with its head under his coat.",
  },
  {
    check: "faces",
    match: /^the band covers \d+% of hale's face$/,
    where: /(?:^run\/expert\/regular\/(1056066\/400|1056010\/888)@)|^(?:run\/expert\/regular\/1056010\/717)@/,
    owner: "staging",
    why: "The Spur, beat 2 with the tell up: Hale waits at the top of the stairs, his way's spot, under the case band.",
  },
  {
    check: "faces",
    match: /^(the chips of the room|a arrive chip) covers \d+% of guest_from_below's face$/,
    where: /(?:^run\/expert\/regular\/(1056038\/526|1056087\/505)@)|^(?:run\/expert\/regular\/1056010\/570)@/,
    owner: "screen",
    why: "The Spur, beat 3: the Landlord's arrival chip stands at the mirror over the Guest from Below waiting in it, a third of his face (the wine cellar's drain chip over its rat, same class).",
  },
  {
    check: "off-line",
    match: /^"2 Sewer Rats come in" reaches over a fighter's chips at their height$/,
    where: /^run\/(greedy\/regular\/1056297\/361|expert\/regular\/1056031\/352)@1280x720$/,
    owner: "screen",
    why: "Coffee in the Jungle in Act 3 at 1280 by 720 with the tell up: the tell's chip stands at the Hollow Man's chip height, against his.",
  },
  {
    check: "words",
    match: /^[34]\d words at rest \(screen \d+ \+ cards \d+\)/,
    where: /(?:^(encounter\/greedy\/the_roofs\/7610035\/31|run\/expert\/hard\/1056024\/527|run\/expert\/hard\/1056080\/165|run\/expert\/hard\/1056080\/295|run\/expert\/regular\/1056010\/254|run\/expert\/regular\/1056010\/332|run\/expert\/regular\/1056010\/447|run\/expert\/regular\/1056010\/537|run\/expert\/regular\/1056010\/583|run\/expert\/regular\/1056010\/662|run\/expert\/regular\/1056010\/684|run\/expert\/regular\/1056010\/805|run\/expert\/regular\/1056010\/871|run\/expert\/regular\/1056045\/378|run\/expert\/regular\/1056045\/796|run\/expert\/regular\/1056045\/807|run\/expert\/regular\/1056045\/897|run\/expert\/regular\/1056087\/505|run\/greedy\/regular\/1058789\/322|run\/newcomer\/regular\/1056003\/159)@)|^(?:run\/expert\/regular\/1056010\/318|run\/expert\/regular\/1056038\/416|run\/expert\/regular\/1056010\/232|run\/expert\/regular\/1056010\/251|run\/expert\/regular\/1056010\/570|run\/expert\/regular\/1056010\/603|run\/expert\/regular\/1056010\/672|run\/expert\/hard\/1056080\/192|run\/expert\/hard\/1056108\/794|run\/expert\/regular\/1056010\/717|run\/expert\/regular\/1056010\/211|run\/expert\/regular\/1056010\/238|run\/expert\/regular\/1056010\/390|run\/expert\/regular\/1056010\/437|run\/expert\/regular\/1056010\/518|run\/expert\/regular\/1056010\/619|run\/expert\/regular\/1056010\/702|run\/expert\/regular\/1056010\/773|run\/expert\/regular\/1056045\/359|run\/expert\/hard\/1056080\/291|run\/expert\/hard\/1056108\/389|run\/expert\/hard\/1056108\/816|run\/greedy\/regular\/1056227\/146|run\/greedy\/regular\/1058789\/331)@/,
    owner: "screen",
    why: "The retune's hands (joined 2026-12-07): its draw (Case File+, On the Payroll, Index Cards, Lateral Thinking) and Pocket hold hands of seven to ten, and the bold set's longer names (Airtight Case, The Long Con, Throw Him Out, Spit on Your Hands) with each card's type reach 21 to 29 words; the act, the step's name and IN PLAY's Habits take the fight past 30 at rest (31 to 41). The fight screen's words at rest (owner-late-notes 2026-12-07, item 3) is this class.",
  },
  {
    check: "faces",
    match: /^the tell covers \d+% of guest_from_below's face$/,
    where: /(?:^run\/expert\/regular\/1056087\/505@)|^(?:run\/expert\/regular\/1056010\/570)@/,
    owner: "staging",
    why: "The Reading Room with its last wave told: the two Guests from Below wait at the right, and the tell's chip stands over a third of their faces (the class of the Landlord's arrival chip over a waiting Guest).",
  },
  {
    check: "faces",
    match: /^\d+ covers \d+% of p:bridget's face$/,
    where: /^run\/greedy\/hard\/1056892\/52@/,
    owner: "staging",
    why: "The wine cellar on Hard with a Goon at the stair foot: his intent chip stands over Bridget on the stairs behind him.",
  },
  {
    check: "contrast",
    match: /^"skill" at 2\.(00|95) to 1 against what is behind it$/,
    where: /^run\/expert\/(regular\/1056010\/254|hard\/1056080\/165|regular\/1056010\/238)@1280x720$/,
    owner: "screen",
    why: "Hands of eight or nine at 1280 by 720: a skill's type ribbon, half under the next card, reads 2.00 to 2.95 to 1 against the edge of its picture.",
  },
  {
    check: "faces",
    match: /^t:1:2 covers 100% of 3's face$|^(the chips of 3|a bite chip) covers \d+% of usher's face$/,
    where: /^run\/expert\/regular\/1056038\/416@/,
    owner: "staging",
    why: "Rats in the Coal Cellar in Act 3 with five in the row and the tell up: the told Pale Crawler and Usher wait behind the rats, and the third rat's chip stands over the Usher's face (the class of the told rats at the coal heap).",
  },
];

export function knownOf(check: string, problem: string, where = ""): Known | null {
  return KNOWN.find((k) => k.check === check && k.match.test(problem) && (k.where === undefined || k.where.test(where))) ?? null;
}
