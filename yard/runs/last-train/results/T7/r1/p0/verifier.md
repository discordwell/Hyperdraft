# T7 r1 p0: verifier

Stage T7 (the slice) of `last-train` (*Last Train*), round 1. Lane: graphics, branch `yard/last-train/T7`, at
`a7c251fd7` (clean tree). Paths are from the lane's root (`yard/...`, `docs/...`, `art-runs/...`) or the run folder
(`run/...`). I changed no code. Every break below was made in a copy of the lane's `yard/` in my scratch folder and
undone after its run; the lane's tree was never written.

**In one line.** The slice plays and draws: the client typechecks clean, its suite passes, and 23 of 29 deliberate
breaks are caught. Three breaks pass every test (the Devil's size twice, the piles' key). The gate's one blocking
fault is the harness's (`T7-name-slack`). The real findings are not in the gate's reach: the story's scenes and every
fight's spoken lines never reach the screen, CowTrain and CowTrans are only two small marks on the title, a long train
shrinks until the cow is not seen, and the style packet still states the old figure sizes Codex paints by.

## What I ran

- `tsc` on `client`, `client/test`, `art` and the game: clean.
- The client's suite, whole: 21 files, 207 pass, 5 skip (the three waiting tests and two content-driven skips).
- The gate's verdicts at `81b5511ee` (the integrator's `--record` run; the two later commits change no code):
  blocking `screen.clipping` only (Cowcatcher's name at 1024 by 768, `rest-fight` and `fight-hook`). `art.screens`
  (band) has 25 faults. `page.credits-shown` passes on 0 examined: the bible and the audio name no source.
  `screen.scene-shown` passes on 0 examined: the trunk's content declares no scene.
- The input specs on a build of the lane's code, under the browser slot (B0): `hand.spec`, `drag.spec` and both
  `stage-contract.spec` tests pass. `play.spec`'s run test timed out at 20 minutes on two workers under a load of 22.
  Run again alone on one worker (B2), `play.spec` passes both tests in 18 minutes. Its runs are played from the title to
  an ending by the page's own controls, and a player's page records its run.
- While B0 ran, my script waited on its children with a blocking call, which stopped the browser slot's heartbeat.
  After ten minutes the slot read as free, and my own second job started beside the first. I stopped that job, made
  the script wait without blocking, and ran B2 alone. B1's `hand.spec` timeouts date from that overlap. Its
  `drag.spec` failure does not: that spec failed on the break's own assertion.
- The drawn frames: I read the shots of the title, intro, new run, fights of each act, ten flatcars, three places,
  the chart, the shop and the reward.
- LN387's import: the slice's own paths at `HEAD` differ from `8134389e3` only by the units' named changes. The branch's
  other paths beyond T5's checkpoint `720ca058f` are the two asks `T7-car-words` and `T7-ear-tag-words`.
- The stage sample (`run/results/T7/r1/p0/stage-sample.json`, and the early slice's beside it): the figure ids and arts,
  the pose beat before each attack, both layouts, a whole turn, a laid turn, and a multi-target and a multi-hit action
  hold LN330 and LN342. No Theatre commit is named in the stage note, so the open renderer slot is right (LN368).

## Deliberate breaks

Each break ran against the tests that should catch it. Client tests run with the client's vitest config;
`test/story.test.ts` with the root config.

| # | Break | Result |
|---|---|---|
| M1 | A hand card with one play is played by a press (`keyboardOnly` dropped in `client/fight.tsx`) | Passes `fight`, `hand`, `lay-taught`. Caught by the shell's `drag.spec` (B1: "revision 0 expected, 2 received") |
| M2 | Foe height back to 0.212 | Caught: the struck-figure test at all five sizes |
| M3 | The Devil riding at a foe's height (`RIDER` 1) | **Passes** `layout.test` |
| M29 | The Devil never the rider (`isRider` false) | **Passes** `layout.test` |
| M4a | An intent under the rail 6 px from it | Caught |
| M4b | `INTENT.rail` itself set to 6 | Passes: the test reads the constant it checks |
| M5 | The stage's aim moved right, still under the cars | Not a break: the aim stays off every flatcar |
| M5b | The stage's aim moved onto the train at the rail | Caught by the layout walk |
| M6 | A card with no target plays only on the open stage | Caught (`fight.test`) |
| M7 | The gesture table drags a card with no target onto a foe | Caught (`fight.test`) |
| M8 | Least face 96 wide | Caught (`faces.test`) |
| M9 | The font estimate 15% under | Caught (`faces.test`) |
| M10 | Every shut way's disc at one spot | Caught (`chart.test`) |
| M11 | *Cow Tippers* back on row 2 | Caught (`story.test`) |
| M12 | Buck speaks in an Act 1 pool piece | Caught (`story.test`) |
| M13 | Heat stamps the caboose | Caught (`beats.test`) |
| M14 | The facts state one more scrip than the run holds | Caught (`facts.test`) |
| M15 | `choiceAt` finds nothing | Caught (`frames.test`) |
| M16 | An installed card stated in the exhausted pile, not its car | Caught (`facts.test`) |
| M17 | The chart's key says Boss | Caught (`story.test`) |
| M18 | The fight's scrip not marked as the gold value | Caught (`fight.test`) |
| M19 | A free flatcar loses its tooltip | Caught (`lay-taught.test`) |
| M20 | A hand card's tooltip says a click plays it | Caught (`lay-taught.test`) |
| M21 | A foe aboard not kept under the run bar | Caught (`layout.test`) |
| M22 | An upgraded copy piled with plain copies (`copyOf` keyed by card alone) | **Passes** `pages-run`, `pages-r1` |
| M26 | A hard fight's fitting not drawn on its sign | Caught (`chart.test`) |
| M27 | END TURN loses its words | Caught (`fight.test`) |
| M28 | A marked card's chip no longer takes it back | Caught (`fight.test`) |

I did not break the gauge's needle layer: its test is a pixel comparison of replays in `stage-contract.spec`.

## Findings

1. **The story's scenes and the fights' lines never reach the screen** (LN211, LN210, B5.14-scene-shown, worst 2).
   The bible gives every fight an opening line and lines, and the scenes *The Devil Rides Up* (row 6) and *The Back Car*
   (row 10). The content declares no scene by row (`MapRules.scenes`; the gate examined 0), and the client draws no
   fight's own lines: `DRESS` is null, so there is no caption, and no page reads a case's lines. After the intro, a
   player hears the story only from the shop, the water tower and the ending. Buck is never seen taken, the Devil never
   rides up, and the T2 fixes this stage made to who speaks when (LN275) are never shown. The scenes by row are the
   content's (gameplay). A fight's opening line over the stage is the client's (`Caption`, at most twelve words). No
   ask covers either.
2. **CowTrain and CowTrans are only two small marks on the title** (LN304, LN308, LN310, LN313, worst 2). No line of
   the bible names either. Neither name is on an engine, a ticket, a sign or a notice in play. The Company Town
   speaks for "the Boss", and the imps put up notices with no one's name on them. The owner said "we need Caltrain and
   Caltrans references". The title's corner marks and their tooltips are the only ones.
3. **A long train shrinks until the cow is not seen** (LN290, LN221, LN210, worst 2). In `fight-ten-flatcars` at 1440
   by 900 the engine stands about 45 px tall, and Daisy cannot be made out in the cab. The bottom 40% of the stage is
   empty ground. In the stage sample, Daisy stands 46 px tall at 1440 by 900 and 31 px at 1024 by 768 with three
   flatcars. Long Siding (300 scrip) gives ten flatcars, so the train gets smaller the further a run builds it. The
   empty ground below the rail is the room a longer train could use.
4. **The style packet states the old figure sizes** (LN279, LN371, LN374, worst 2).
   `docs/yard/last-train/style/packet-night-line.md` section 3 still says every foe is 21.2% of the screen and the
   Devil riding is 1.5 times that. It also says "A foe is 163 px". The client draws foes at 24.5% (`FOE` in
   `client/layout.tsx`) and the Devil at 1.4 times. Codex paints by the packet. The fight unit asked for this section to
   be updated, and no one did it.
5. **No test holds the Devil's size** (LN279 finding 3, worst 1). `RIDER` at 1 and `isRider` never true both pass the
   layout test. The test reads `RIDER` and `isRider` from the code it checks, so its "the Devil riding stands RIDER
   times it" holds whatever they are. A test that holds the Devil taller than every other figure of a fight, from the
   test's own number, would catch both.
6. **No test holds the piles' key** (worst 1). `copyOf` in `client/pages.tsx` keeps copies apart by words, cost, tier
   and Berth. Keyed by the card alone, an upgraded copy piles under its plain copies at the Cash Cow's pick and in the
   shed, where only its spine shows. `pages-run` and `pages-r1` still pass.
7. **The playable build is served but not named** (LN386, worst 2). The early slice's build (commit `40da638f`) is
   served by a live play server from the repository's shared play folder. `run/STATUS.md` says "Play now: the text
   game". The status page names only a stage end's copy or the trunk's client (`yard/harness/cmd/advance.ts`). I filed
   `T7-play-named` to the harness. The stage end's copy closes the gap for this game.
8. **On the trunk's rules the expert player loses every run** (tuning data for T5, worst 2). `play.spec` lists seeds
   by the sim's expert on Regular. Seeds 1 to 20 each won the first fight and then lost the run, 15 of them within 100
   actions. The slice plays the trunk's T4 rules. The early slice, which the owner played through Act 1, ran on T5's.
   This is the tuning stages' to read, with LN288's caution about the sim's players.
9. **The title's mark is a lightning bolt** (LN305, worst 1). LN305 asks for a cow-themed send-up of Caltrain's mark.
   LN313 asks for one simple mark. The CowTrain and CowTrans marks are cow-themed, but the title's is not. This is for
   the lookers and the owner to weigh.

Smaller things seen in the frames, for the lookers: the Devil's intent chips sit on his chest (`a3_devil`), and a foe
aboard's plate overlaps a Heeler's head (`fight-three-places`, 1440 by 900).

## Checked and holding

- LN214, LN215, LN222: a hand card is played by a drop or laid on a free flatcar (M6, M7, M5b). Laid cars fire in
  order from the engine with a pose beat each (the early slice's laid turn). Each installed card is stated and drawn in
  its car (M16; `screen.installed-card-seen` 95 pages).
- LN275, LN276: the story tests catch Buck in a pool piece, the Devil's crews before row 6, and Boss in the chart's key.
- LN305, LN311, LN312, LN313, LN375: `game.json` and the title say *Last Train*; the three logos are drawn by key; ash
  is `#BCA2FA`.
- LN371, LN374: no picture was painted. `art-runs` changes only in its composed screens and scenes. Both of Codex's
  passes (`dc1df935a`, `c196ebb97`) are in the lane.
- LN357: the two research scripts are gone, and `refs.py verify` exits 0.
- L61: the energy is a boiler gauge, and END TURN is a whistle with its words (M27).

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Findings 1 to 3 are reported at worst 2, not as blockers | Hold the stage on them | LN385: a gate holds only for what leaves the game unplayable; the run plays from title to ending | Raise them in the band round |
| 2 | I filed `T7-play-named` to the harness | Leave it in the report only | B5.18-harness-gap: a gap in the harness is an ask | Decline the ask |
| 3 | M1 is not a finding | Report it because the client suite misses it | The input loop's `drag.spec` catches it, and that loop is the stage's | Ask for a client test of it |

## Late notes

Read at the start, at each append to my notes and before this report: 56 rows, LN209 to LN387, unchanged. The result
lists each row.

## Open

- `screen.clipping` (gate): Cowcatcher's name at 1024 by 768 waits on `T7-name-slack`.
- `art.screens` (band), 25 faults, all the game's own: Acts 1 and 3's fights hold too few hues, the figure band is busy
  at 1280 and wider, the intro's two scenes hold too few hues, and the water tower's page at 1920 and 2560.
- The input loop's `start.spec` and `wide-card.spec` wait on `T7-early-hero-entry` and `T7-early-chip-text`.
- Findings 1 to 9 above.
- `words.cold-read-list` (advisory): 142 lines for the fixer.
- Three client tests skip until `T7-car-words` and `T7-ear-tag-words` land.

## Left

- The lookers' play by mouse at 1440 by 900 and 1024 by 768.
- Codex's repaints and the 22 pictures with no final.
- The stage's end: the trunk merge and the stop copy.
