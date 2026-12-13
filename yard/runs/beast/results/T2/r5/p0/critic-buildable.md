# T2 r5 p0, critic-buildable: can the revised story be built here, and do the checks prove it

Stage T2 of `beast`, round 5, a following round with no drafts. I read the revise seat's work as it stands uncommitted
in the lane (branch `yard/beast/T2`): `yard/games/beast/bible/story.ts`, `yard/games/beast/test/story.test.ts`,
`docs/yard/beast/story/synthesis.md`, `docs/yard/beast/words/VOICE.md`, and the two research entries. My lens is one
question: can this be built in this engine, and do its checks prove it. Paths are from the lane's root unless they
start with `run/`. I changed nothing in the lane.

## Verdict

The last boss, its room, its fight and its ending can all be built with what the core holds today, and I proved the one
new shape, a scene on the gate's row, by running it. The gate passes. One finding is serious: the story's turn and Act
2's one hint that every run gets are both written as lines "after the fight", and no build of this game has ever said
a line marked that way. The gate cannot see it. Four smaller findings follow.

## What I ran

| What | Result |
|---|---|
| `pnpm yard check --stage T2 --game beast --runs <my scratch>/check`, in the lane | 16 of 16 pass, the four gates among them. The counts agree with `run/results/T2/r5/p0/revise.md` |
| `vitest run` on the five game tests that read the bible (story, map, pack, words, game) | 85 pass, 2 expected fail |
| `entries.py check` on the bible, the synthesis and the voice page | exit 0. On a planted file it flags SCP-055 and SCP-173 and passes SCP-3125, so it reads the number and the entry is usable |
| Probe 1, `probe-after.ts`: the spine rooms' lines marked "after the fight" | Seven scenes hold such lines. Two are new this round (below) |
| Probe 3, `probe-row.ts`: a scene on the last fight's row, on the stub map's plan | It plays before the last fight on 12 of 12 runs. The text game says its lines. A picture with no line is taken. `content.map-made` passes it |
| Probe 4, `probe-fix.ts`: the mend I name for finding 1, as a changed copy of the bible in memory | All 15 story rules read it with nothing found |

Every probe and log is in my scratch folder.

## What can be built as written

- ***One at a Time* at 11.5.** The game's own rule is `rowOf = ceil(day) - 1` (`yard/games/beast/content/map.ts`),
  which puts it on the core's row 11. That is the last fight's row, and `content.map-made` allows a scene there. Probe
  3 shows the core plays it as the run leaves the Rest row, before the boss, whatever Rest room was taken. Synthesis
  6.3 and 15 say this, and it is true. A row with a fraction fails `content.map-made`, so the content must round as
  `rowOf` does.
- **The gate's exchange.** "You have not seen me." and the four lines round it are before the fight. They can stand as
  a second scene on the same row, since two scenes on one row play in the order listed.
- **The fight.** SCP-3125 as the boss case's thing, the Porter as a person on the stage who is never fought, and each
  hard room left behind held by `EnemySlot.ifFlag`. 6.2's "How it is built" still holds.
- **The ending.** `ActDef.ending` is a list of pictures, each with no line, one or two. The eleven panels of section 8
  fit: no panel holds more than two lines. A thing can be a speaker.
- **The mechanic done again.** No line of the bible names bars, the pot, the tally, Fright or Hype as a count (grep).
  Section 12's claim holds: the story needs only that a beaten thing goes into a box.
- **Act 1.** The bible's diff touches no Act 1 scene.

## Findings for the fixer

### 1. The turn is said in a slot no build has ever shown (worst 3)

Two of this round's new beats are lines marked `when: "after the fight..."` in a room on the spine:

- `a2-late`, *The Control Room*: "I'm on every screen in there. There's a smudge on my lens, and it's in every shot."
  This is Act 2's only hint on the spine. The other is a pool piece.
- `a3-late`, *The Queue*: Ruth's "This one's got a number where its name should be. SCP-3125. ...", her "Nothing
  learned in that room is to leave it." and his answer. This is the turn (`spine.turn`), and it states `boss-3.page`,
  which is on `spine.must`.

The engine has one place for words after a fight: `CaseDef.told`, one bare string (`packages/core/src/content.ts`).
The game's content cuts a room's lines at the first one marked "after the fight" (`content/map.ts`, `beforeTheFight`),
and a case takes only its way in and its close (`content/fights.ts`, `caseOf`). The kept build `beast-v0.5` cuts at the
same place in three files: its content, its captions and its pictures. Its test says so: "the middle room's stop before
the fight".

So a run built as Act 1 was built reaches *One at a Time* and hears "Here's the room." with no page ever read. A run
that misses *No Such Department* gets no hint in Act 2 at all. The gates still pass, because `story.spine-must` and
`story.turn-teased` read a scene's `states` and hints and cannot tell a line said after a fight from one said before
it. The revise report says Ruth reads the page "as in Act 1". In Act 1's late scene she reads it before the fight, which
is why that one is shown.

The mend, which probe 4 shows is clean on all 15 story rules:

- Give the page-read a scene of its own on the Rest row: act 3, day 10.5, slot `office`, with `a3-late`'s `meets` and
  `states`, and `spine.turn.scene` pointing at it. It then plays as he comes off the queue's fight to the Rest row,
  which is what 7.3 already says ("from there the Rest row is chosen knowing what waits"). The content picks up every
  `office` scene as a row's scene, and probe 3 shows the core plays one.
- In `a2-late`, say the smudge line on the way in. The scene's own comment has every monitor showing him through the
  glass before the fight.
- Add a test to `story.test.ts`: no line with a hint is marked "after the fight", and the turn's scene is not a fight
  room. It fails on the bible as revised.

The other way is an ask to the harness for lines said after a case closes, each by its speaker. That mends the base's
rooms too, but the turn then waits on it.

The base has the same fault and I report it in one line: `a1-mid`'s seven lines after the fight, which state
`rule.held` and `boss-1.harm`, were never on a screen in v0.5, and ask `T5-gus-early` is its symptom.

### 2. The dark picture and the ending's panels are not data (worst 2)

The game's rule for a scene's pictures is two lines to a picture, in order (`content/map.ts`, `panelsOf`; v0.5's
`endingPages` does the same for the ending). The bible holds lines in one flat list.

- *One at a Time* has seven lines. Paired by twos, line 3 ("...so you'll lose me for a minute. Don't go anywhere.")
  and line 4 ("It isn't a scratch. ...") share one picture. Going in and coming out are one panel, and the dark frame
  between them is nowhere: it is a comment in the bible and a sentence in 5.4.
- The ending has thirteen lines over eleven panels. Paired by twos, "Congratulations! You're famous." shares a picture
  with "It's small enough to carry now.", and "He can't say no to that." with the Porter's "After you.". Round 4's nine
  lines had the same fault; round 5 adds four lines to it.

The core can draw both as section 8 gives them, since each picture has its own lines and may have none. What is
missing is the breaks, as data a builder reads. The mend:

- Split *One at a Time* in two scenes on the gate's row, in and out. Paired by twos they then fall (1, 2), (3) and
  (4, 5), (6, 7). Probe 4 holds this split.
- Put the dark frame in the scene's `drawn`, which is the bible's place for what a picture shows in place of a line.
- Give the ending's panel breaks as data beside the bible (which lines stand under which picture), with a test that
  every line is in one panel, in order, and no panel holds more than two. Or hand A1 one sentence in section 12: the
  ending and the room are built from section 8's panels, never by twos.

### 3. Two open asks to this lane on the bible name no stage (worst 1)

The revise report says: "No open ask to gameplay is this stage's to close. The open ones name later stages." Four open
asks to gameplay name no stage. Two are on `bible/story.ts`: `T7-loss-report` and `T7-won-speaker`. The other two are
`T7-room-lines` and `T7-burst-half`. Take each, or say why not and give it a stage, so none waits on nobody.

`T7-loss-report`'s class comes back in the new ending. The ending is a page whose lines are captions, and
`screen.dress` holds a caption to the shell's `CAPTION_WORDS` (`packages/shell/src/page.ts`). Two new ending lines are
over it as whole lines, at 20 and 17 words, and so is round 4's "There's a word for the one that holds all the rest.
..." at 17. Every sentence of the three fits. v0.5 split a fight's lines by sentence and said its ending's lines whole.
One sentence in section 8 settles it: an ending line is drawn a sentence a caption.

### 4. Section 14's test count is stale (worst 1)

Section 14 says "`story.test.ts`, 23 of 23 with the pack's". The file holds 26 tests now, and the five files that read
the bible hold 87. The revise report has the right numbers.

### 5. The last boss's pictures have no ask (worst 1)

Section 15 names eight pictures: the smudge in a shot, the page, the room, the thing at the gate, three ending panels
and the dark frame. They are a need in the graphics lane, and this run draws none (LN193, LN200). The credit got two
asks; the pictures got none, so they live only in the synthesis. File one ask to graphics that names them.

## What the checks do not hold

These are not faults of the revision. A later stage should know them.

- No check holds a must fact, or the turn, to the built game. The story checks read the content too, but the content
  carries no spine, facts or hints. Finding 1 is what that lets through.
- `entries.py check` reads SCP numbers only. "Antimemetics Division" on the door in *No Such Department* is read by no
  check, and its hub page stays "unsettled" in `entries.json`. Section 10 says why the name is taken from the usable
  entry's own text.
- `story.villain-graph` passes on a tag. The bible's four words for a tie give "serves" for a thing the Porter's doors
  let out, as round 4 did for the Counting Man.
- No check holds LN196 or LN197. The six new tests do, and I ran them.

## Kept, and changed without being asked

I found no line changed that the change or a late note did not ask for. Two lines of round 4 changed, both in the boss
scene, and both follow from LN196. Defaults 2 and 7 are now taken, which follows from adding a turn (B5.14-tease).
Section 13 and 15 mend round 4's referee findings 2, 4 and 5. Those are the account's own truth and touch no line.

## Late notes

Read at the start, at each append to my notes and before finishing: 86 rows, LN6 to LN200, none added while I worked.
The rows I held the revision to:

| Row | How |
|---|---|
| LN8, LN11, LN18, LN19 | The diff changes no line that carries them. LN19's new exchange is before the fight and can be built |
| LN12 | (2): the entries tool run on the bible and on a planted file; the credit string is in the bible and a test holds it |
| LN21 | Probe 3: a scene on the gate's row plays on every run |
| LN24 | The dark frame is a picture and no control |
| LN187 | This round is its following round; I read what changed |
| LN192 | Act 1's scenes are outside the diff |
| LN194 | Section 12's claim checked by grep; the boss's close and the ending both box it, and a test holds it |
| LN196, LN197, LN198 | Read as built: the boss, the fight then the video, the wiki's text, the credit. Findings 1 and 2 are where the build would lose part of them |

Every other row is another stage's. My result lists each.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Finding 1 is worst 3, not 2 | Call it the act stage's to place | Three files of the only build cut at "after the fight", and the base's same lines were never shown | Rate it 2 and hand it to A1 with the ask |
| I name the scene on the Rest row as the mend, not the harness ask | Ask the harness for lines after a case closes | The scene is data the gate already reads, and probe 4 is clean. The ask leaves the turn waiting | File the ask and keep the lines where they are |
| I filed no ask | File the two I name | My brief gives me two paths, my report and my notes. A fixer can file them | File `T2-last-boss-pictures` to graphics, and the harness ask of finding 1 |
| I did not judge the lines as speech | Read all 21 new lines aloud | The brief gives me my lens alone this round | Another critic's report |

## Done

- Ran the gate, the tests and the entries tool in the lane, with every output in my scratch.
- Proved by a run that a scene on the gate's row plays before the last fight.
- Found where the turn would be lost in a build, and proved a mend clean on the story rules.

## Open

- The base's lines after a fight, on Act 1's and Act 2's middle rooms and Act 3's, are in no build (`T5-gus-early`).
- No check holds the bible's must facts to the built game.

## Not done

- No cold read of any line.
- The whole-game loop: only an integrator runs it.
- I did not read the wiki's page again; I took the revise seat's reading.
