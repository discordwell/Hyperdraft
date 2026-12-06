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
    match: /^"0" at 2\.(09|52) to 1/,
    where: /-A$/,
    owner: "screen (skin A)",
    why: "Skin A draws an arrival chip's 0 (Call the Boys, nothing this turn) in paper on its pale chip: 2.1 to 1 (2.5 for the Landlord's in Under Crown Hill's beat 4).",
  },
  // Found when the frames pass first drew the gameplay loop's real play (loops-verify, 2026-12-05,
  // notes/loops-verify.notes.md): states no spec and none of the client's own frames reached. Each is held to its frame
  // (a frame id at any size), so the same problem anywhere else still fails the loop.
  {
    check: "faces",
    match: /^1 covers \d+% of p:sorkin's face$/,
    where: /^(run\/greedy\/hard\/1056752\/75|run\/expert\/hard\/1056052\/43)@/,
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
    where: /^(run\/greedy\/regular\/1056262\/48|run\/expert\/hard\/1056024\/132|run\/expert\/hard\/1056024\/133)@/,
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
    where: /^(run\/expert\/regular\/1056003\/47@(1440x900-A))$/,
    owner: "screen (skin A)",
    why: "Skin A's Fence draws two prices (250, 300) in the colour of what is behind them.",
  },
  {
    check: "words",
    match: /^3\d words at rest \(screen \d+ \+ cards \d+\)/,
    where: /^(run\/greedy\/regular\/1056829\/308)@/,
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
  // Restored with the cherry-pick of yard-screen fc4ad0f2 (IN PLAY names its Habits), which retired these against
  // yard-screen fixes this branch does not hold yet (a1f1edee's contrast rule for a dimmed cost; a934809e, look 5 defect 4,
  // who a tell says comes stands clear of the fighters). They go when those land here.
  {
    check: "contrast",
    match: /^"\d" at 2\.(78|93) to 1/,
    owner: "screen",
    why: "A card's cost the player cannot pay (the Fence; the hand with no energy left) dims its yellow disc to 2.8 or 2.9 to 1.",
  },
  {
    check: "faces",
    match: /^(the chips of 3|a shield chip) covers \d+% of (yard_bull|mugger|pickpocket)'s face$/,
    where: /^run\/greedy\/hard\/1056612\/99@/,
    owner: "screen",
    why: "Chalk on the Water Tower, a wave just in (day 11, Hard): the Pickpocket's Block chip row stands over the two waiting far back by the shed (three quarters of their faces) and over his own face (an eighth to a half).",
  },
  {
    check: "faces",
    match: /^2 covers \d+% of t:1:[12]'s face$/,
    where: /^(run\/greedy\/hard\/1056668\/48)@/,
    owner: "screen",
    why: "The Paddy Wagon with the tell up: the silhouettes of the wave coming next stand behind the Pickpocket, two fifths and two thirds of their faces covered.",
  },
  {
    check: "faces",
    match: /^t:1:1 covers 81% of [46]'s face$/,
    where: /^(run\/mid\/regular\/1056010\/144|run\/careless\/hard\/1056080\/75)@/,
    owner: "screen",
    why: "The Gray Homburg, beat 2 with the tell up: the coming wave's silhouette stands in front of enemy 6, over four fifths of his face.",
  },
  {
    check: "faces",
    match: /^4 covers \d+% of w:1:1's face$/,
    where: /^(run\/greedy\/regular\/1057459\/78|run\/greedy\/regular\/1056157\/72)@/,
    owner: "screen",
    why: "The Ragman's Cart and the Shell Game with four in the row: the figure waiting for the next wave stands behind the fourth fighter, a quarter to three fifths of his face covered.",
  },
  {
    check: "faces",
    match: /^(the chips of 3|a bite chip) covers \d+% of sewer_rat's face$/,
    where: /^run\/greedy\/hard\/1057928\/11@/,
    owner: "screen",
    why: "Rats in the Coal Cellar, a wave just in: the third enemy's Bite chip row stands over the sewer rats' faces (two thirds to all of a face).",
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
    where: /^(run\/expert\/regular\/1056003\/434|run\/mid\/regular\/1056003\/279|run\/greedy\/regular\/1056262\/347)@/,
    owner: "staging",
    why: "The Bag Man (Lantern Row): the Bouncer waits right behind the Bootlegger, whose chips and body cover his face; the wave's waiting spot is content's.",
  },
  {
    check: "faces",
    match: /^3 covers \d+% of w:1:[01]'s face$/,
    where: /^(run\/greedy\/regular\/1056185\/263)@/,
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
    where: /^(run\/expert\/regular\/1056038\/304)@/,
    owner: "staging",
    why: "Union Hall, beat 1: the chairman on the dais at x 0.9 stands behind the third fighter (a picket captain), half his face hidden; his spot is content's.",
  },
  {
    check: "faces",
    match: /^3 covers \d+% of t:1:\d's face$/,
    where: /^(run\/expert\/regular\/1056045\/212)@/,
    owner: "staging",
    why: "The Raid Wagon, beat 2: the told wave of three stands at the wagon's way, behind the third fighter (the flatfoot); the way's spot is content's.",
  },
  {
    check: "room",
    match: /^the room's chips reach over an enemy's chips at their height$/,
    where: /^(run\/expert\/regular\/1056031\/627|run\/expert\/regular\/1056045\/397|run\/expert\/regular\/1056045\/414|run\/greedy\/regular\/1057074\/747)@/,
    owner: "staging",
    why: "Under Crown Hill's beat 4 is the reverse shot (the mirror at the left), but the Landlord still acts at x 0.84 (content's `landlord.at`, one spot for the case), so its chips stand among the Tenants'. A Scene's spot that follows the reverse shot is content's (or the engine's: a beat cannot move it).",
  },
  {
    check: "off-line",
    match: /^"The Landlord: /,
    where: /^(run\/expert\/regular\/1056031\/627|run\/expert\/regular\/1056045\/397|run\/expert\/regular\/1056045\/414|run\/greedy\/regular\/1057074\/747)@/,
    owner: "staging",
    why: "The same: the Landlord's line at x 0.84 in the reverse shot, among the Tenants' chips.",
  },
  {
    check: "staged",
    match: /staged: "The Landlord: /,
    where: /^(run\/expert\/regular\/1056045\/414|run\/greedy\/regular\/1057074\/747)@/,
    owner: "staging",
    why: "The same, with each spend staged.",
  },
  // Found when the frames were recorded again after the one-panel scry (2026-12-06, BRIEF 5.12; notes/scry.notes.md):
  // the scry rule re-rolled random play, so the named skills reached states no frame held before. Each is the stage's
  // or the content's, not the scry's, and each is held to its frame.
  {
    check: "rows",
    match: /^the chips of [123] touches the line$/,
    where: /^run\/(expert\/regular\/1056038\/304|expert\/hard\/1056052\/265)@/,
    owner: "screen",
    why: "A tell up over three in the row (Union Hall's beat 1, the chairman on the dais; the Deacon's Furnace's beat 1, an elite): the Scene's line runs at the height of a fighter's chips and touches them.",
  },
  {
    check: "staged",
    match: /^\[[\d,]*\] staged: the line crosses (the chips of [123]|the tell)$/,
    where: /^run\/(expert\/regular\/1056038\/304|expert\/hard\/1056052\/265)@/,
    owner: "screen",
    why: "The same, with each spend staged: the line crosses those chips and the tell.",
  },
  {
    check: "contrast",
    match: /^"(0|IN PLAY)" at 1\.00 to 1 against what is behind it$/,
    where: /^run\/(expert\/regular\/1056038\/304|expert\/hard\/1056052\/223)@/,
    owner: "screen",
    why: "Text drawn under another part where they meet (an arrival chip's 0 under the tell in Union Hall's beat 1; IN PLAY under a plate at Drunk 8 in Rosa Hears Things): the photograph reads the part over it, 1 to 1.",
  },
  {
    check: "faces",
    match: /^(the chips of 3|a fist chip) covers \d+% of coyle's face$/,
    where: /^run\/expert\/hard\/1056052\/265@1024x768$/,
    owner: "staging",
    why: "The Deacon's Furnace's beat 1 at 1024 by 768 with the tell up: the third fighter's chips stand over a sixth of Coyle's face behind him.",
  },
];

export function knownOf(check: string, problem: string, where = ""): Known | null {
  return KNOWN.find((k) => k.check === check && k.match.test(problem) && (k.where === undefined || k.where.test(where))) ?? null;
}
