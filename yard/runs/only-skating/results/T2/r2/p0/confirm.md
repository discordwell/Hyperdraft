# T2 r2 p0, confirm: the referee's findings, read again

Stage T2 (story, cast and world) of `only-skating`, round 2. Lane: gameplay. Written 2026-12-19. Paths are from the
lane's root or the run folder. I changed no file in the lane.

Read: the referee's report (`run/results/T2/r2/p0/referee.md`), the fixer's report (`run/results/T2/r2/p0/fixer.md`),
then the result as it stands: `docs/yard/only-skating/story/synthesis.md` (sections 4, 5.3, 7, 12 and the scene
tables), `yard/games/only-skating/bible/story.ts`, `yard/games/only-skating/test/story.test.ts`.

## Verdict

The referee gave three findings of the gate's own words (section 3). All three are mended, each of finding 3's eight
rows with them. Each mend has a test that fails when the faulted text is put back. Nothing is left open.

Section 4's seven items are data for later stages, and section 5's readings are the owner's. Neither is the gate's,
so I did not confirm them.

## How I checked

- Every faulted text was looked up in the bible, the synthesis, `bible/screens.json`, `words/VOICE.md`,
  `content/` and `client/`. None of the old wording is left in any of them. No client test pins a changed line.
- **Revert probe.** In a copy of the game and its documents in my scratch, I put back each faulted text on its own
  and ran `test/story.test.ts`. The lane itself was never written. Every revert failed the test the fixer names, and
  only that test. The table gives each case.
- At the lane's head: `test/story.test.ts` 73 pass. The typecheck of `games/only-skating/tsconfig.json` gives no
  error. `pnpm yard check --stage T2 --game only-skating` gives 16 of 17 pass, and all five gates pass. The one
  failure is `story.seams` (advisory), on the pack's seams, as at the referee's read (its tuning 1, T4's).
- No lane file has changed since the fixer's run of the game's tests (33 files, 560 pass), so that run stands for
  this tree. I did not run the tests again on a loaded machine.

## The findings

| # | Finding (worst) | Verdict | Where | The test that holds it, and the probe |
|---|---|---|---|---|
| 1 | The lord's staff is the theme's collector's (2) | Mended | Synthesis 4: the lord "carries no staff ... and fights with nothing in his hand". Synthesis 12: "Their lord carries no staff (xenos-22)". No line or picture of the bible gives him one | "the collector's design: gives the lord no staff, in the plan or in a picture of the bible". Fails when section 4's old sentence is put back, and when section 12's "The Attendants and their lord carry staves with a lit blade" is |
| 1, also | The Attendants' lit cores are not green (xenos-29) | Mended | Bible `parties.keepers.glance`: "a blade with a core lit cold white", with a comment naming xenos-22 and xenos-29. Synthesis 5.3 and 12 say the same | "lights the Attendants' blades in a colour of the game's own, never green". Fails with the glance set to green |
| 2 | A test pins Velvet's wording so that a fact is in it (1) | Mended | The test that held "something good, like a seven-twenty" is gone. Velvet's line is unchanged | With her line reworded to name no trick, all 73 tests pass, so the pin is gone. LN523 is held from the other side by "gives the 720 as the only way out of a debt in no line or string" (fails with her line as "They only let you off for a seven-twenty."), "tells the 720 alone from one of a class" and "states the way out at the first home ... as the class of Ultimates" |
| 3.1 | `gods/offer/act-2` names Air (1) | Mended | "we can give you a little more. we'll take it out of you later." | "names no gift in a line of the gods". Fails with "air" put back |
| 3.2 | `a1-boss`: "All I've got is a board and a zine." (1) | Mended | The base's "I've got a board and a zine.", in the bible and the synthesis | "has her claim to own nothing but what she names in no line". Fails with the old line |
| 3.3 | `a3-ditch`: a zine note of history (1) | Mended | The note is cut. The way in is a picture: "A long concrete ditch of a lost age on its plinth, roped off on brass posts." | "has the zine tell no history". Fails with the note put back |
| 3.4 | `a3-ledges`: a second sentence of history (1) | Mended | "This plaza has a hundred ledges. Grind every one." A dare, and it asks what the trick asks | "has the zine tell no history". Fails with the old sentence |
| 3.5 | `a1-bells`: the dare and the trick differ (1) | Mended | The zine: "Ring them all on your way down." The trick, "Ring every bell on the way down", is unchanged | "has a zine dare ask for no less than its spot's trick". Fails with "Ring one" |
| 3.6 | `a2-late`: the Cook offers a leg (1) | Mended | "Nibs! Bring her here and you can eat first." | "has no brute name a cut of her". Fails with the old line |
| 3.7 | `a2-late`: the Cook far off and at hand (1) | Mended | He stands "on the old highway in front of his camp ... with Nibs beside him", then picks Nibs up by his bib | "puts no speaker both far off and at hand in one scene". Fails with "through cupped hands, from the camp" |
| 3.8 | `a2-pots`: cooks with shovels (1) | Mended | "cooks stirring them with long spits" | "puts no broom, cloth, mop, fork or shovel in a party's hands or in a picture". Fails with "shovels" |

One limit of the probe, not a fault of the mend: the staff test reads one sentence at a time and needs "lord" or
"Alabaster" in it. The original wording of finding 1 fails it. A staff given to "He" in a sentence of its own would
not fail it.

## Late notes

Read at the start, at each append to my notes, and before finishing: 118 rows, LN257 to LN546, unchanged throughout.
A row is `taken` where it bears on a finding I confirmed. The rest are the stage's other seats' or later stages'.

| Row | Status | How, or why |
|---|---|---|
| LN266 | taken | Confirmed finding 1 against the research's look rows xenos-22 and xenos-29 |
| LN270 | taken | Confirmed the collector carries no staff, in the plan and the bible, by test and probe |
| LN494 | taken | Confirmed finding 3's lines are rewritten as the referee asked, in the bible and the synthesis's tables |
| LN520 | taken | Confirmed the shovel is out of `a2-pots` and that the test's list holds it |
| LN524 | taken | Confirmed the Attendants keep staves with a lit blade, cold white |
| LN523 | taken | Confirmed finding 2: no test pins Velvet's wording, and the class is held from the other side |
| LN257 | not mine | T0's |
| LN258, LN259, LN260, LN261, LN262, LN264, LN268, LN534, LN543, LN535 | not mine | The stage's own rows: the drafts', the synthesis's and the referee's. No finding of the gate's rests on them |
| LN505, LN506 | not mine | The rewrite of the build's lines is the synthesis's. The referee held it; finding 3 is under LN494 above |
| LN263, LN265, LN267, LN269, LN271, LN272, LN273, LN274, LN541 | not mine | T1's rows; the referee read the stage against them |
| LN525 | not mine | T1's fix of the god trick; read for finding 2 |
| LN281, LN518, LN519 | not mine | T6's |
| LN526 | not mine | T6's; read for finding 1, the staves |
| LN282, LN314, LN329, LN331, LN343, LN358, LN369, LN372, LN404, LN496, LN503, LN508, LN527, LN528, LN536, LN537, LN539 | not mine | T7's |
| LN283 | not mine | A4's |
| LN315, LN316, LN317, LN318, LN319, LN320, LN321, LN322, LN323, LN326, LN324, LN325, LN327 | not mine | T3's |
| LN497, LN498, LN499, LN500, LN507, LN501, LN502, LN509, LN510, LN511, LN512, LN514, LN513, LN515, LN521, LN522, LN529, LN531, LN530, LN532, LN533, LN538, LN540, LN542, LN544, LN545, LN546 | not mine | T3's |
| LN344, LN345, LN495 | not mine | T4's |
| LN346, LN347, LN348, LN349, LN350, LN351, LN352, LN353, LN373 | not mine | T5's |
| LN361, LN393 | not mine | A1's |
| LN391, LN504 | not mine | A3's. LN504 is the owner's word on the 540, a tuning matter, and no finding names a card |
| LN392, LN396, LN398 | not mine | A6's |
| LN397 | not mine | F3's |
| LN406 | not mine | G2's |
| LN407, LN493 | not mine | G1's |
| LN410 | not mine | J2's |
| LN492, LN516, LN517 | not mine | Where builds run, the hosted ask and the session's Codex: none is a stage's |

## Decisions

- **Only section 3 is the gate's.** The other choice was to confirm section 4's tuning items as well. Evidence: the
  referee sends section 3 to the fixer as failing "this brief's own words", and calls section 4 data for later stages.
  The fixer read it the same way. To overrule: send section 4 to a look round.
- **The fixer's run of the game's tests stands.** The other choice was to run them again (about four minutes, on a
  machine at load 17 to 24). Evidence: no lane file is newer than that run's log. To overrule: run
  `npx vitest run games/` in the lane's `yard/` folder.

## Done and open

**Done.** Each of the referee's three gate findings, and each row of finding 3, read against the result. All are
mended, and each has a test that fails when the faulted text is put back. The gate, the story tests and the typecheck
run at the lane's head.

**Open.** None of the gate's findings. Still open from the referee and the fixer, and not this seat's: the client step
is red in this lane (asks `T2-lane-art`, `T2-client-pins`); `story.seams` waits on T4 placing the page before each
act's first fight (ask `T7-act-seams`); 35 ways out and 5 ways in are pictures nothing draws yet (ask
`T2-close-picture`); ten string paths and a party key carry a cast word (ask `T7-story-ids`).
