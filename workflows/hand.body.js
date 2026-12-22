const START = 'Read (a local file) before anything else.\n'
const TOOL = `THE GAME IN THE TERMINAL. ~/play/hand/hand.ts keeps a game in a file and takes orders, each call under two seconds. Run it bare for its usage. Give FILE a name of your own under ~/play/hand/ (your seat's name first). It reads a fixed checkout, ~/wt/hand; change nothing there and nothing else in the repository.
  node ~/play/hand/hand.ts FILE new SEED                a new run on Hard
  node ~/play/hand/hand.ts FILE at SEED N               moment N of a finished Hard run (seeds 13, 16 and 23 won, 14 and 27 reach Act 3, 2 4 5 24 26 Act 2; "moments SEED" lists them)
  node ~/play/hand/hand.ts FILE put OLD=NEW OLD=NEW+    turn a copy in the deck, the hand first, into another card; + is the practised one; sources can be swapped too (source_glow, source_drift, source_heat, as "deck" prints them)
  node ~/play/hand/hand.ts FILE do "try 3" 3 "end turn" "undo" "look" "deck"
"try X" says what X would do and changes nothing: it is what the page shows before a player lets go.
Every card's words and numbers: yard/games/pelagic/content/pool/ in ~/wt/hand. The rules: ~/coordinator/reference/design/rules.md. The design and why each card is there: design.md beside it. What the owner wants of a card: ~/coordinator/reference/owner-2026-12-22.md, the part on Pelagic.
You read what the game prints and choose each move yourself. Do not write a bot, and do not judge a card by reading it: play it. Pipe nothing away that you need to see. Append what you learn to your notes file every ten minutes or so, one line each, with the UTC time; if the file exists when you start, go on from it.`
const CARD = { type: 'object', required: ['card', 'played', 'feels', 'why', 'faults', 'change'], properties: {
  card: { type: 'string' }, played: { type: 'string', description: 'where and with what: seed, act, fight, turn, the board, what came of it in numbers; plain and practised' },
  feels: { type: 'string', enum: ['great', 'good', 'flat', 'dead', 'breaks the game'] }, why: { type: 'string' },
  faults: { type: 'array', items: { type: 'string' }, description: 'where the words and what happened differ, where try told something else than what came, anything wrong; with the orders that show it' },
  change: { type: 'string', description: 'none, or the one change you would make' } } }
const RARES = { type: 'object', required: ['cards', 'pairs', 'other'], properties: { cards: { type: 'array', items: CARD }, pairs: { type: 'array', items: { type: 'string' }, description: 'two cards that did together what neither says' }, other: { type: 'array', items: { type: 'string' } } } }
const RUN = { type: 'object', required: ['seed', 'end', 'story', 'fights', 'cards', 'dull', 'faults', 'wishes'], properties: { seed: { type: 'number' }, end: { type: 'string' }, story: { type: 'string', description: 'the run in ten to twenty lines: the deck, where it turned, why it ended' },
  fights: { type: 'array', items: { type: 'string' }, description: 'each fight: name, act, turns, health lost, whether there was a real choice in it' }, cards: { type: 'array', items: { type: 'string' }, description: 'each card you were offered and wanted, or took and found better or worse than it read' },
  dull: { type: 'array', items: { type: 'string' } }, faults: { type: 'array', items: { type: 'string' } }, wishes: { type: 'array', items: { type: 'string' } } } }
const rares = (seat, cards, also) => () => unit(() => step(`play:${seat}`, `${START}You play some of the rares of Pelagic by hand and say how each one plays. Pelagic is a deckbuilder with creatures that stay on the floor. Its 29 rares went in today, and only bots have played them, which do not understand them. The owner wants cards a player does not see coming; a card that surprises is worth more than one that is fair.
Your cards: ${cards}.
${TOOL}
For each card, plain and practised: put it in the deck of a run from Act 2 or 3 whose colours and other cards suit it, near the start of a fight, then play that fight for at least three turns, trying to make the card do its best. Do it once more in a deck that does not suit it, as a reward taken early would be. ${also}
What to find out: what it did on the turn it landed and by the end of the fight; whether you had a decision to make because of it; whether you could tell from its words and from "try" what would come, and whether that came; whether it can be paid for in time (Hard fights last five to seven turns); whether it is a card you would tell a friend about, or one you would pass. Say so plainly either way: a card that is fine is "good", and most need no change. Look also for two cards that together do what neither says.
Your notes: ~/coordinator/notes-hand-${seat}.md.`, { phase: 'Play', effort: 'high', schema: RARES }))
const run = (seat, seeds, how) => () => unit(() => step(`play:${seat}`, `${START}You play a whole run of Pelagic on Hard by hand, as a keen player of deckbuilders would who has read the rules once, and say how it went. Pelagic is a deckbuilder with creatures that stay on the floor: twelve stops an act, three acts, Carmine at the end. Bots have won about one Hard run in three; nobody has played a whole run by hand yet.
${TOOL}
Play seed ${seeds[0]}; if you die in Act 1, play ${seeds[1]} as well, and then ${seeds[2]}. ${how} Read rules.md and the starter once, then play. Think each turn through with "try"; take back a move with "undo" only where the page would let you (not after cards were seen or a turn ended).
What to find out: where the run was won or lost; which fights asked something of you and which you could have played asleep; which cards you wanted on sight, and which looked good and did nothing; what you did not understand; what you wished were there.
Your notes, a line for each fight: ~/coordinator/notes-hand-${seat}.md.`, { phase: 'Play', effort: 'high', schema: RUN }))
phase('Play')
const played = await parallel([
  rares('crowd', 'siphonophore, hatching, the_shoal_turns, what_falls, ocean_sunfish, sperm_whale, one_body', 'Swap in one or two cards that crowd the floor or grow (Shoal and Gulp).'),
  rares('bones', 'the_bloom, giant_oarfish, whale_fall, the_feast, firefly_squid, open_arms, whale_ribs, black_swallower', 'Swap in one or two cards that sink your own followers (Sinking, Down They Go, Cannonball).'),
  rares('heat', 'old_seep_worm, pearl_octopus, black_smoker, elephant_seal, quake, eight_arms, everything_she_knows, greenland_shark', 'Swap in one or two cards that Vent food or pay for ink. Two practised Everything She Knows bring each other back for nothing: find out whether that is a joy or a chore, and what a player would have to do to have it.'),
  rares('tide', 'night_rise, upwelling, beaked_whale, lions_mane, giant_squid, mimic_octopus', 'Swap in one or two cards with Rise, and for the last three some that Sting.'),
  run('run-free', [101, 102, 103], 'Take whatever you like best.'),
  run('run-rise', [201, 202, 203], 'Take the cards that have Rise or like it whenever the offer has one you would not be ashamed of.'),
])
const got = Object.fromEntries(['crowd', 'bones', 'heat', 'tide', 'run-free', 'run-rise'].map((k, i) => [k, played[i]]).filter(([, v]) => v))
log(`${Object.keys(got).length} of 6 played`)
phase('Mend')
const mended = await unit(() => step('mend:rares', `${START}You are the designer and builder of Pelagic's rares. Six players played the game by hand today; their words are below. Make the rares worth finding.
Work in a worktree of your own: git -C ~/Hyperdraft worktree add ~/wt/rares -b pelagic/rares pelagic/screen (sparse as ~/wt/hand is: docs/yard yard), then pnpm install --offline in yard/. Read ~/coordinator/notes-steps.md (what was changed in the rares before, and why), ~/coordinator/reference/design/rules.md and design.md, the owner's words in ~/coordinator/reference/owner-2026-12-22.md, and docs/yard/BRIEF.md 5.99.
Then, worst first:
1. Every fault: where a card's words, "try" and what came differ. Reproduce it, mend the cause, and hold it with a test where it is a real bug.
2. The cards found flat or dead: give each a better sentence or number. Keep what a card is about, its name and its picture. Tune down from strong and not up from weak. A card nobody foresaw is worth more than a fair one. Do not touch a card found good or great, unless it breaks the game with no effort.
3. What two or more players said of the runs themselves, only where the mend is small and in the cards, the offers or a hunt's numbers; list the rest.
The agent "value" owns the commons and uncommons (pelagic/value) and is changing some now: read its lines on ~/coordinator/board.md, and leave those rows to it. The words of a card live in content/pool/, its rows in test/cards.test.ts, its line in the wiki.
Play each changed card by hand in the text game after the change (~/play/hand/hand.ts, copied and pointed at your own worktree), until it does what you meant.
Tests: ~/coordinator/on-worker.sh ~/wt/rares "npx vitest run games/pelagic --exclude '**/client/**' --maxWorkers=7 --reporter=dot" on your last commit; the three typechecks (games/pelagic, its client, its client/test). Commit as you go with plain messages and no attribution line. Land by merging pelagic/screen into your branch and pushing it fast-forward: git push . HEAD:pelagic/screen, then origin pelagic/rares and pelagic/screen. The repository is public: nothing of this machine and nothing about how a person plays goes into it. Never rebase, stash or reset --hard. Write one line on ~/coordinator/board.md when it has landed, and your reasons, card by card, in ~/coordinator/notes-rares.md as you go.
Return: what each changed card said and says now and why, what you mended, what you left and why, the last commit, and what you ran.

THE PLAYERS' WORDS
${JSON.stringify(got, null, 1)}`, { phase: 'Mend', effort: 'xhigh' }))
return finish({ played: got, mended })
