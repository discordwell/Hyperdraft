# T5 r1 p1: player-model-b (a model player with the engine's tools, playing to win)

Two whole runs of delve on Hard, as decided (the text game has no variants, so no fork arm was played; the arms are
read from the job and set against my play). I read the job's 26 chunks first, the mechanic's rules
(`docs/yard/delve/mechanic/synthesis.md`) and the module's code (`games/delve/mechanics/course/work.ts`, `forge.ts`,
`kinds.ts`), then played through `pnpm play:session`.

| Run | Seed (dev) | Plan | Result |
|---|---|---|---|
| b1 | 1000017 | Pail, Topple, Hone, then two spikes: Light the Room (Act 1 elite) and Temper (Act 1 boss) | **Lost** at Act 2's boss, Maren, turn 4. 72 log lines. |
| b2 | 1000038 | one spike only (Raise the Fold, the first reward), walls and Topple, dig every Fell seam, lay the Lampstone on the Fell | **Won** the run, 36/70 at the end. 129 log lines. |

Both logs replay with every hash checked. They are kept in `run/notes/T5-r1p1-player-model-b/run-1000017/` and
`.../run-1000038/` (`log.jsonl`; `turns.txt` is `play:session turns`). The turn-by-turn log with the reason for each
row is my notes file, `run/notes/T5-r1p1-player-model-b.md`. Line numbers below are `log.jsonl` lines (`b1 L12`).

## What was played, fight by fight

**b1.** Act 1, hp lost 17 over seven fights: F1 Wolves (Wall, Swing+Pick, Read+Pick+Chisel, then Swing+Mattock on
the face: dug 4, then hit for the kill, L1-3), F2 Stones (dig 4, Pail stun, Swing+Mattock kills the stone and the told
wolf, L7-9), F5 Three Wolves (Pail stuns all three, free dig on the last turn, L13-15), F6 Ice Cave (Wall on the last
block, Pail, Hone, L19-23), F4 Bear (Light the Room, Pail, Swing+Pick on the face: free dig, L26-28), F7 Tor (Light the
Room's pulse ends it on an empty Work, L30-35). Act 2 with two spikes ringing two a Work: F8 Eels, F10 Crawlers, F9
Shell, F13 Serpent (eels at 50, 65 and 80 health came in within five Works and a fourth at 95 was told, L56-61), F11 Watch (lost 35 to reach), F14
Maren at 38/70: no Brace in the first hand against Spear 14x2 reach (38 to 10, L69), two more eels from my rings, dead
at L72 with Maren at 289.

**b2.** Act 1, hp lost 2 over seven fights: the Fold at block 0 and the Wall beside it hit the front foe for what
they mend every Work (16, 20, 24 ... with no card laid). Act 2: Topple threw a wall for 92 (L42) and 48 (L70); the
Serpent and Maren died to the walls (Maren at L77 to a Fold hit of 60, before her Spear 17x2). Act 3: the Fold raised to
roots-metal with the Tender fight's free dig (L106-108). Stowe died at L124; the room cleared at L129. Every hp lost
in b2 was a reach hit (Watch Thrust, Maren Spear, the Heat-Hungry, the Great Blow); the walls took every other hit of
the run.

## Mechanic actions used

| | b1 | b2 |
|---|---|---|
| Works (turns) | 49 | 92 |
| Cards laid | 123 | 289 |
| Rows by length (0 / 1 / 2 / 3 / 4 / 5 / 6 cards) | 2 / 6 / 18 / 13 / 8 / 2 / 0 | 7 / 3 / 17 / 28 / 19 / 16 / 2 |
| Pick / Mattock / Chisel | 24 / 14 / 14 | 48 / 29 / 43 |
| Swing Through / Read the Grain | 14 / 7 | 47 / 36 |
| Brace | 14 | 19 |
| Built: Drystone Wall / Lampstone / Hone / spikes | 11 / 1 / 2 / 12 (Light the Room 7, Temper 5) | 20 / 10 / 0 / 17 (Fold) |
| Pail / Topple / Set a Prop | 10 / 0 / 0 | 0 / 9 / 11 |
| Turns with a dig, of them on the winning turn | 6, 3 | 11, 1 |
| Ore dug | 16 | 41 |
| Spike rings | 45 | 111 |
| Noise arrivals that came in / told ones a won fight cancelled | 10 / 12 | 26 / 22 |
| Empty Works ("Work an empty course") | 2 | 7 |

Rows that held a position card (Swing, Read, Chisel, Topple, Hone) or a dig: b1 70% of Act 1 and 62% of Act 2; b2
72%, 93% and 87% by act. In b2 most Swings went on the block left of the Fold or the Wall, so the built thing fired
twice; most Reads went at block 0 so the built things to its right fired a tier higher.

## Each fork: the job, my play, and the arm my play favours

**fell-turn.** Job: no arm reaches either line; order beats random by 5 health in 13.4% to 16.3% of the reference
player's Fell turns (line: 44.8%), budget turns 24.6% to 41.5% (line: under 8%). My play built on turn 1 of all twelve
Fell fights, and something stood from then on. Budget turns, counted as the measure counts them (a flat wall as
nothing standing): b1 4 of 23, b2 0 of 25. All four were turns that began with a flat wall that stood again in that
same Work (b1 L2, L20, L21, L31: "A flat wall stands again with health 5 / 12 / 8 / 12"). My play favours
**as-decided**: the first hand's two built things set every fight's opening (b1 L1, L7, L13; b2 L1, L8, L15), and
the flat wall keeping its block is what held b1's Ice Cave and Tor (L19-21, L30-31). The measure, not the rule, makes
those four turns budget turns.

**fell-light.** Job: as decided, the light costs 4.2 health over never laying it; lamp-free is the one arm where the
light beats both controls (11.86 against 13.05 and 12.78) and is laid in 64.7% of fights. My play: b1 never laid the
lamp on the Fell, because a bluesilver wall at block 0 takes the unread foes' hits anyway (walls stand in the way of
hits from the dark); the Brace was the dead card (b1 L1). b2 laid it: F1 (L1-4, 0 lost: the back wolf shied, then a
Brace met the lit wolf's Bite, L2) and the Tor (L30-37: three arrivals shied as they came in to the standing lamp).
Its price was the block it holds for the fight. My play favours **lamp-free**: it removes exactly that price.

**spike-bill.** Job: no arm puts all four spikes' bills above zero; Fold and Light the Room are below zero in every
arm. My play: b1's two spikes rang 45 times in Act 2; the Serpent fight brought eels at 50, 65 and 80 health within
five Works and told a fourth at 95 (L56-60), Maren two more (L70-71), and the run died to them plus Maren's reach (L72). The bill is real and
steep. b2's one Fold rang 111 times; 26 arrivals came, up to level 7 (263 health, L126; levels 8 and 9 were told and
cancelled by the win at L129), and cost Works, not health: the walls took their hits. The measure (health lost to arrivals) cannot see a mason's bill, which is paid in
fight length (Stowe: 12 Works, 5 arrivals). My play favours **as-decided**: one noise a Work already kills a greedy
two-spike deck in the Salt. spike-two-blocks shrinks Temper's and Lode's bills to 2.15 and 1.35, the safer arm.

**walls.** Job: guard-first raises the share of turns a wall stands from 37.0% to 47.0%; mason turns and the decks'
wall fights are the same. My play: walls first made the Brace worthless whenever a wall stood (b1 L1: 6 Guard, 0
absorbed; b2: 19 Braces, nearly all mattered only against reach). The measure is flat on its direction, so the arm
with the larger swing: **guard-first**, which lets a Brace and a wall both count in one turn and leaves the wall
higher for the Fold's hit and for Topple.

**won-fight.** One arm. My free digs need Swing before a digger on the face whose first fire empties the seam, so the
second fire kills: b1 L3, L15, L28 and b2 L106 (8 roots ore on the winning turn). Digging the turn before the kill was
nearly as free: the told arrival comes a turn or two later (b1 L7-9, b2 L3-4). With built hitters on the left (b2's
walls) the Work stops before the face, so no dig on a winning turn is possible (b2 L51, L86). Keep **as-decided**.

**seam-pay.** Job: as-decided part 28.0%, whole 25.75%, none 46.25%. One of my fights ended with the seam dug in part, and "by ore" paid
it: b2 L41 (3 of 6 salt-iron ore, which pays nothing under pays-whole). The other digs emptied the seam over one
or two turns (b2 L3, L26-27, L32-35). Favours **as-decided**.

**course-length.** My best turns lived on the Salt's 5 and the Hall's 6 blocks, 7 with a prop: b2 L42 (Topple 92),
L92 (walls 52+56+44, Chisel, Topple 80 in one Work), L106. Favours **as-decided** (the larger swing).

**draw.** My hand was never short: with built things standing, 2 to 5 free blocks met hands of 6 to 9. Job: as-decided
binds more at every length (73/50/37% against 66/34/18%). Favours **as-decided**.

**dig-price.** My play does not separate the forge prices or the act steps. What capped the dig's worth was access to
the forge: b1 4 ore and b2 8 ore stranded before the Tor (forced day, then the boss), and b2's 12 bluesilver ore
carried into Act 2 before its first forge (L43-46). No arm favoured; see T5-hub-days.

## Surprises (what I expected, and the line the rules gave)

- b1 L1: a Brace's Guard against the back wolf. "Starving Wolf: you take 4." twice: unread hits pass Guard, and the wall
  had already taken the front wolf's.
- b1 L29 and L36: a board day before the boss and between acts. "A fight begins: The Great Tor." and "ACT TWO: THE
  SALT. ... A fight begins: Salt-Eels." came straight after the reward.
- b1 L23: the elite's promised relic. Only "+30 gold" and a card (T5-board-words).
- b2 L24: the forge on day 5. Four raises printed under "Between fights", "Actions: 1. follow The Woken Bear"; the
  raise's key is refused (T5-hub-days).
- b2 L107-109: day 5 of Act 3 shows "Leads: none" and "1. let the day pass"; taking it gives "A fight begins: The
  Household." (the cold open again, by rule 111). The elite never came (T5-elite-day).
- b2 L42: "A wall is thrown down. Salt-Eel 3 takes 92." I expected Topple to be a side card; it was the finisher of
  six fights.
- b2 L124 to L129: "Aldous Stowe 1 is defeated." at turn 7; the fight and the run ended only at turn 12, after
  households at levels 6 and 7 (235 and 263 health) came in and two more (291, 320) were told.
- b2 L56: Swing before the Fold made it ring twice and grow by two ("A spike rings." twice, number 2 to 4).

## Turns where one choice was plainly the only one

b1 L35, b2 L11, L17, L37, L51, L86, L116, L129: the built things kill everything left of the face, so every row
gives the same result and an empty Work is as good as any. b1 L72: dead whatever was laid (incoming 43 after the
wall, 10 health, no Brace past 6). b1 L3, L15 and b2 L106: the only row that both digs the seam and wins.

## Rules I read twice

- Blocks are counted from 0 in the command (`endTurn:9@0,5@1`) and from 1 on the screen ("1 free | 2 free").
- "Noise: o.. on the face": the dots are rings toward the next mark (three a mark), not a count of noise.
- "Incoming: 8, 3 after Block" counts the flat wall's mend at the next Work, not Block.
- Read the Grain raises built things to its right too: the wall's mend (b1 L20: 12, not 8) and a fresh build's health
  (b2 L68: the Fold stood at 48, roots).
- Swing Through on a built spike: the spike fires twice, grows by two and rings twice (b2 L56). Promise 12 says "adds
  one"; it is one a fire.
- A digger below the seam's reach, laid on the face, hits as written (b1 L46: a slate Pick on the salt-iron face hit for 5).
- A prop moves the face to the new last block, out from under a lamp on the old one (b2 L30).
- A Pail on a foe that has just come in holds until its first acting turn (b1 L27-28).

## Defects and findings (worst first; each is in `found`)

1. **Forge locked on forced days** (b2 L24, b1 L24-29). Filed as T5-hub-days; my lines add evidence.
2. **The Hall's elite never arrives** (b2 L100-107), so the kit's dew can never be found on this seed. Filed as
   T5-elite-day.
3. **"let the day pass" starts a fight** (b2 L109). The words are the chassis's `passDay`; delve's `words` in
   `games/delve/content/index.ts` can name it for what it does. Gameplay lane.
4. **The forge offers raises that change nothing.** Twelve of the twenty kinds have no number that reads the tier
   (Swing Through, Read the Grain, Lampstone, Hone, Topple, Pail, Muffle, Burst the Vein, Temper, Light the Room,
   Struck Lode, Set a Prop: `kinds.ts`), yet `forgeMenu` (`games/delve/mechanics/course/forge.ts`) offers each for a
   seam of ore (b1 L4, L10, L16; b2 L5, L43, L57). Also "Raise Raise the Fold #12" (b2 L13). Gameplay lane.
5. **The fell-turn measure counts a wall that stands again in the same Work as nothing standing.** All four of my
   budget turns were these (b1 L2, L20, L21, L31). For the referee and the measure's owner (`players/measures.ts`).
6. **The spike-bill measure cannot see the Fold's bill**, which is paid in Works, not health (b2: 26 arrivals,
   about 0 health lost to them). For the referee.
7. **The noise has no top in a boss fight.** After Stowe fell (b2 L124) the room still held households, and the noise
   brought more at levels 6 and 7 and told two at 8 and 9; five more Works of grinding with no risk to a mason. A design
   finding for the acts stage.
8. **"if ... does nothing, ; otherwise"** in Stowe's intents (b2 L117-124). Asked as T5-if-text
   (`packages/core/src/ops/if.ts`).
9. Duplicates of filed asks, with my lines: "must be followed on day 11" on day 5 (b1 L24, b2 L24: T5-must-follow);
   "a relic" never given (b1 L23, L61: T5-board-words); "#2 reach it" under a covered face (b1 L19-23, b2 L61-64 and
   L67-70, as model-a reports); "Mattock+" in the hand beside "Mattock++" in the actions (b1 L6: T4-tier-word); a row naming
   a card not in hand refused with no reason (b1, after L12 and after L19: T5-row-reason).

## What felt strong, and what felt flat

Strong: Swing Through left of a built thing (the Fold fired twice for 40+44 to 100+104); Read the Grain at block 0
behind built things; Topple on a grown wall (48, 76, 80, 92, 96, 136); the free dig with Swing and a Mattock on the
face; the Pail on the Fell (stuns every night thing, the Tor too); Light the Room's pulse on the Fell's last turns.

Flat: the empty Works where the built things did everything (b2: 7); the Brace on the Fell while a wall stands; the
Lampstone while a wall stands; the post-boss grind (b2 L124-129); gold, which has no use in the pack (554 at the end).

## The gate, part by part

"Each fork has a named measure and direction": all nine forks in `yard/games/delve/bible/forks.json` carry both,
written before measuring; I read them and the job's 26 chunks before playing, and the section above gives, for each,
the job's numbers, my play's evidence with lines, and the arm my play favours. "At most two forks stay open": a
player closes none. From my play, the two that a measure cannot settle as written are fell-turn (no arm meets either
line, and the flat-wall rule of the measure decides its budget share) and spike-bill (no arm holds for all four
spikes, and the measure is blind to a mason's bill). The other seven have an arm my play favours.

## Done, and open

Done: two whole Hard runs (one lost at Act 2's boss with two spikes, one won with one), both replayed; every fork
read against the job and my play; findings filed or referenced; one ask added (T5-if-text).

Open: findings 1 to 8 above, each for its lane or the referee; no fork arm was played in the text game, because the
game has no variants yet; regression tests for the defects are the fixer's, since this seat changes no code.
