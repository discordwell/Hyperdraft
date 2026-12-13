# T6 r3 p0, critic-rows: the revision against the owner's rows and the stage's checks

Stage T6 (style) of `beast`, round 3, a following round with no drafts, 2026-12-12. I read the revision
(`run/results/T6/r3/p0/revise.md`) and its one changed file, `docs/yard/beast/style/packet-gloss.md` in the graphics
lane (branch `yard/beast/T6`, +102 lines, none removed). Line numbers below are that file's, as the lane holds it.
I changed no code and no file but this report and my notes.

**In one line.** The revision keeps the look, and the gate passes with the readings round 2 had. Six findings, none
worse than 2: the packet says it stands as built while several of its lines describe the look before the slice; the
last boss's smudge is given a spot that lands on the plan's key; and four smaller ones.

## By eye

I opened the sixteen composed screens and the Act 1 close at both sizes. Nothing was composed again, and their files
are dated 2026-12-10. The look is its own game: a bright, cold, tiled building with one hot pink that is his. It is
vibrant and calm, and nothing on it is orange on black. There is no draft to rank this round.

## The gate

`pnpm yard check --stage T6 --game beast`, run in the lane's `yard/` with `--runs` into my scratch folder:

| Check | Class | State | Examined |
|---|---|---|---|
| `art.hue-spread` | band | pass | 32 |
| `art.public-paths` | gate | pass | 106 |
| `art.vibrancy-and-busyness` | band | pass | 37 |

The two bands print the same value and evidence as `run/verdicts/T6.json`, round 2's gate. `art.public-paths` was
registered since then. No check holds LN192 yet (`balance.beast-story-style-stand` is not built), so I read that row
by hand.

## The revision's claims, checked

| Claim | Result |
|---|---|
| One file changed, by addition only | True: `git status` shows the packet alone; 102 insertions, 0 deletions |
| The art tool reads the same packet | True: `yard/tools/art/packets.ts` parses the base and the amended packet to the same recipe and colour lines; the slice's packet parses differently, as a control |
| The packet merges cleanly with the slice's at the tag `beast-v0.5` | True: `git merge-file` exits 0 with no conflict mark, and the merged file keeps both sets of headings |
| The names tools pass | True: `belongs.py check` and `entries.py check` exit 0 on the packet |
| `compose/test_style.py` | ok |
| LN17's and LN18's dated comments stand | True: in `compose/frame.py`, on the file's head and on `play_disc` |
| The research's count of counts says what the packet cites | True: `docs/yard/beast/research/counts.md`, section 1 |
| The story says a tally means days held | True: story section 12 |
| The report ends with what was done and what is open, and offers no automation (P17) | True |

## The rows, read

| Row | Reading |
|---|---|
| `L13-style` | Met. The style exists before the mechanic is designed again, and the packet now speaks to T3. Findings 1, 4 and 5 are about what it tells T3 |
| `L57` | Met on what exists: the band passes and no screen changed. Finding 6 is about the last fight, which is written and not measured |
| `L58` | Met: the band passes, and the new parts name no warm hue and no black |
| `L61` | Kept: the play disc, flat panels. The tin is kept for a mechanic with energy. Finding 1 covers the "On one page" line that still gives energy as built |
| `P13` | Kept: section 13 names the tools and forbids another pipeline; the addition says they paint nothing more here |
| `P17` | Met |
| LN17, LN18 | Kept as built first, with their dated comments. No number moved |
| LN21, LN23, `B5.27-run-page` | The plan is kept. Finding 2: the smudge's spot is not held off it |
| `B5.25-kind` | Kept. Nothing of the kind changed |
| `B5.26-send-up` | Kept, and carried to the new thing: the last boss is held off the shape a tale draws, with an ask (`T6-smudge-shape`); the dark picture copies no real player |
| LN192 | The look was not designed again. Finding 1: the packet's words for "as built" are not the built look's |

## Findings for the fixer, worst first

**1. The packet says it stands as built, and several of its standing lines are the look before the slice (worst 2;
LN192, `L13-style`, `L61`).** LN192 keeps the look as built on 2026-12-12. The trunk's packet is round 2's, of
2026-12-10. Its head (lines 16 to 18) names four things the slice changed: the attack, the video marks, the rooms,
the pen. It misses four that bear on this stage's rows, read from the packet at the tag `beast-v0.5`:

| Line in the trunk's packet | What it says | As built |
|---|---|---|
| 34 to 35, 110 to 111 | Energy is sticks of his chalk in a tin | No energy; the tin is struck (the slice's decision 15) |
| 89 | 214 watching, and "the 214 never moves with danger" | The watching starts at 214 and rises with each thing caged; the likes rise too |
| 120 to 125 | Rows 0 to 12, *SHEET 1 OF 3*, corridors joined in rooms | Rows 1 to 12, one sheet an act, corridors that never run along each other |
| 240 to 241 | A cage that drops from above is the shell's to give (`T6-cage-stays`) | No cage is seen arriving; the drop is not asked for |

T3 reads this packet before the slice's next round brings the rest (`L13-style`). "On one page" is what it reads
first, and line 35 tells it energy is the tin, while line 440 says the built game has none. The new part repeats one
of the old facts as present: line 452 says the dress's three numbers "do nothing in a fight", and as built two of
them rise with every cage. A count on the fight screen that moves and pays nothing is what LN172 is about, so T3
needs that fact right.

Mend, by addition so the merge stays clean: a short table in the head, one row for each standing line the built look
replaced, with its section and what is built. Correct line 452 to say that two of the three rise as he cages and pay
nothing.

**2. The smudge's fixed spot lands on the plan's key (worst 2; LN22, LN23, `B5.27-run-page`).** Lines 387 to 391 put
the smudge in the same spot "in every shot: a fight, the plan, home, a scene", in the picture's upper left, about as
wide as a card, and say the picture under it goes pale and its lines go soft. The list of what it never lies on
(line 391) names a figure, a plate, an intent, a caption and a card. It does not name the plan, its key, the boss's
page or his tallies.

Read off the composed screens, to a few pixels:

| Screen | The window's upper left | Room for a patch a card wide |
|---|---|---|
| `4-the-run`, 1024 wide | The key: the index card with each kind's plain word | No. A card is about 100 px wide; the wall shows about 56 px above the key and about 36 px between the key and the plan |
| `4-the-run`, 2560 wide | The key | Only in the gap between the key and the plan, about 250 px for a card of about 190 px |
| `5-the-home` | His wall of ninety-nine tallies | No. The patch pales his pink marks, the one colour that is his |
| `2-the-Offices-fight` | Two monitors showing him | Yes, over the monitors |
| `3-the-Yard-fight` | The sky | Yes |

The key is how a player reads every stop's kind ahead. A patch that softens its lines on a narrow screen costs the
row its reading from mid Act 2 to the end.

Mend, in words: add the plan, the key, the pinned page and his tallies to line 391, and say where the spot is on the
run page and at home at both sizes (or take the plan out of the shots, as decision (c)'s own overrule does for a
fight).

**3. Two decisions overrule the story's words, and no ask tells the story (worst 2; LN192, LN18).** Decision (c),
line 425, puts the smudge on the fight screen. Story 5.4 (its line 397) says the smudge is "in the story's pictures
and his lines only. Nothing is asked of the frame or of the fight screen". The step beyond, lines 408 to 410, has
the watching count stand at everybody in the ending's second picture. Story 5.4 (its line 405) says "Nothing in the
ending reads the count or moves it". LN192 keeps both documents, and the redraw will read both.

Decision (c) is sound on its reason: the screen is his video (LN18), his line says "in every shot", and the story's
own referee found the same disagreement (its finding 3). But decision (b) has its ask, and (c) and (e) have none.

Mend: one ask to gameplay naming story 5.4, 12 and 15 for (c), and 5.4's last bullet for (e). Or word (e) so
nothing moves: the count is the Site watching, and that night it is everybody.

**4. "What the mechanic may rely on" says the look asks one thing, then states three more as rules (worst 1;
`L13-style`, LN192).** Line 433: "The look asks one thing of it and leaves the rest free." Then lines 443 to 444 (a
count drawn as his tally means days held, or it takes another drawing), 447 to 449 (a count is drawn on the thing it
acts on) and 453 to 454 (a new count pays for its place). The first is the story's (section 12) and may stand as a
rule. The second is the research's open question to the mechanic stage (`counts.md` section 9, Q-counts-2 and
Q-counts-6), and the built look draws three counts by the disc. LN188 has the research end in questions, not a
design.

Mend: say what the look offers (a plate holds a thing's chips, a door holds a tally) and point to the two questions.
Change line 433 to match what follows it.

**5. "Every enemy's `defeat` pose is the thing in its cage" is not true of the kept cast (worst 1; LN194).** Line
435. Section 7 gives the office guard, the kennel dog and the fence walker idle, attack and hit only, and
`final/gloss` holds no `defeat` for them. The built game draws section 9's cage over a figure with no caged pose.
T3 relies on this line for the box (LN194), and no flat picture is added in this run (LN193).

Mend: "painted in its cage, or the cage of section 9 drawn over it where no caged pose is painted".

**6. The last fight is written pale, and nothing ties it to the lines the style is measured by (worst 1; `L57`,
`L58`).** Line 402: the thing at the gate is as tall as the gatehouse with no colour, and its attack spreads the
pale over the yard. Section 1 (lines 70 to 71) says of an old thing that a colourless one "washes the cast out and
reads as unfinished". Decision (a) answers section 15's rule and not that sentence. The packet also does not say
where the boss's plate and intent sit, and section 5 says each old thing carries both. The revision's open item 3
owns that nothing is measured.

Mend, in words: say the pale lies on the ground behind the figures and never on a figure; say where its plate and
intent are; and say the redraw reads the last fight's screen by the art check's vibrancy and hue lines before it is
kept. Add one sentence on why section 1's warning does not hold for a thing with no line.

## Stood before this round, one line each

- Screen 3 gives the Porter a health plate and an intent, and the story never has him fought (the revision's open
  item 4). It is not composed again.
- Round 2's items 2 and 7 to 10 stand, as the revision's table says.

## Kept right, and why I agree

- **Nothing redrawn.** LN193 is the owner's and outranks the brief's "redraw what it changes". The story asks no
  picture of this run.
- **Addition only.** No line of the kept packet was removed or reworded, so nothing that stood was broken, and the
  slice's packet merges cleanly.
- **The last boss off the tale's shape.** No arm and no count of five, with an ask to the story stage. That is
  `B5.26-send-up` and LN12 (2) carried to the new thing.
- **The dark picture is the style's darkest green, not black.** The style has no black, and the owner disliked
  orange on black.
- **The tin kept in words.** The mechanic may keep energy (LN195), and then `L61` has its drawing.

## Late notes

Read at the start, at each append to my notes and before finishing: 86 rows, LN6 to LN200, none added while I
worked.

| Rows | Status | How, or why |
|---|---|---|
| LN12 | taken | Read the new parts against (1), (2) and (3): no real mark, one entry with its look held off a tale, every defeat a box |
| LN16 | taken | Scratch in my seat's own folder; the gate run with `--runs` into it; no process left |
| LN17, LN18, LN24, LN25 | taken | Checked the dated comments stand and the new frame states copy no real player |
| LN19 | taken | Read the last boss's fear against it; no finding |
| LN21, LN22, LN23 | taken | Finding 2 |
| LN171, LN172 | taken | Findings 1 and 4: what the packet tells T3 about counts |
| LN187 | taken | This is the following round it asks for |
| LN192 | taken | Findings 1 and 3 |
| LN193, LN200 | taken | Checked that nothing was painted or composed; I asked for no picture in any mend |
| LN194, LN195 | taken | Finding 5; the tin kept for LN195 |
| LN196, LN197, LN198 | taken | Read the last boss and the ending's pictures against the story; findings 2, 3 and 6 |
| LN6 to LN11, LN20 | not mine | The premise, the genre and the harness's carry; nothing in the revision touches them |
| LN13 to LN15, LN30 to LN33, LN35 to LN39, LN41, LN42, LN44, LN125, LN126, LN154, LN161, LN174, LN176 to LN178, LN180, LN183, LN188, LN189, LN199 | not mine | Placed at T1, T2's third round, T3, T4, T5, A1, A2, A3 or G4 |
| LN26 to LN29, LN34, LN40, LN43, LN115, LN116, LN119, LN124, LN127, LN151 to LN153, LN155, LN156, LN160, LN163, LN165, LN169, LN170, LN173, LN175, LN179, LN181, LN182, LN184, LN185 | not mine | Placed at T7 |
| LN186 | not mine | The tag is the maintainer's; I read the packet at it |

## Decisions the owner would have been asked

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| The smudge on the fight screen is sound, and only its spot and its missing ask are faults | Hold it as a change to the look that LN192 forbids | LN18; his line "in every shot"; the story's referee, finding 3 | Strike "a fight" from line 387, as decision (c) says |
| The gap between the trunk's packet and the built look is this stage's to mend now | Leave it to the slice's next round | T3 reads the trunk's packet first (`L13-style`); LN192 | Drop finding 1 |
| I measured the smudge's spot on the standing screens and composed nothing | Compose a screen with a patch on it | LN193; I change no code | Draw a patch in `compose/frame.py` and compose screen 4 |

## Done

- Read the revision and the packet's 102 new lines against the owner's rows, the carried lines and the three checks.
- Ran the gate in the lane: three of three pass, the bands as round 2 read them.
- Checked the revision's claims by running them: the parse, the merge, the names tools, the style's test.
- Opened every composed screen at both sizes.
- Read the slice's packet at the tag, the story's fifth round and the research's count of counts beside the packet.

## Open

- Six findings for the fixer, above. None fails the gate.
- No check holds LN192 yet.

## Left

- No screen with a smudge was composed, so finding 2's sizes are read off the standing screens.
- I did not run `pnpm gfx` or the whole-game loop: nothing but words changed, and only an integrator runs it.
- I did not read the tales of the wiki; the story's referee did, and the packet follows it.
