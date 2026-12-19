# T6 r1 p0 judge-buildable: the three treatments, by what can be built and proved

Seat `judge-buildable` of the style stage for `pelagic`, round 1, 2026-12-19. One lens: can the treatment be built in
this engine and proved by its checks. Looks, rows and boldness are other judges'.

## The rank

1. **draft-1, the lime mat.** The cheapest in the shell's own stage, the plainest code, and the only screens that show
   the table this game needs. It lacks the adapter to the shell, which draft-codex has.
2. **draft-codex, rose mother-of-pearl.** The only treatment already joined to the shell, and the one with the
   strongest outline. Its cast costs about twice draft-1's in the same stage, its stills are not its live stage, and
   its fights show three figures.
3. **draft-2, the engraved deep.** The best tooling and the fullest cast. Its look is four stacked layers and a pose
   fixed when a figure is built, which the shell's stage cannot take, and the art check can only pass its colour by
   recording a low floor.

First and second are close. What would turn them: if the stage wants the shell adapter today and a fight of three
figures is enough, draft-codex leads.

All 35 composed screens were opened at both sizes before ranking (12, 13 and 10).

## What this seat ran, at this head

Nothing was written in the lane. Every output is in this seat's scratch.

| Run | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Strict `tsc -p <folder> --noEmit` | passes | passes | passes |
| The one command, into scratch | exit 0, 34 s | exit 0, 66 s | pictures not re-rendered: the script has no out folder |
| Renders against the lane's, byte for byte | 62 of 62 the same | 76 of 76 the same | not compared (its report says three runs agreed) |
| Its own frame time, rerun | 9.9 to 14.6 ms, one 28.8 ms | 32.4 ms at 1920x1080 | 38 to 41 ms at 1024x518, 70 to 74 ms at 2048x863 |
| `pnpm yard art check`, cast batch | UNDECIDED | UNDECIDED | UNDECIDED |

`pnpm yard check --stage T6 --game pelagic`, run here: `art.public-paths` passes with 93 examined. The two bands
examine nothing until `yard/games/pelagic/game.json` has an art block.

The three frame times in the drafts are not like for like. draft-1 and draft-2 time their own loop: a cropped strip
of figures over a plate drawn once, draft-1 with no multisampling. draft-codex times the shell's own `world()`
(`yard/packages/shell/src/cinema/scene.tsx`), which draws the whole stage with multisampling.

**The probe.** This seat wrapped draft-1's `figure()` in a 20-line `makeCast` and drew both casts through the shell's
`world()`, in headless Chromium with software GL, at the two buffers the shell would use. It worked on the first
run, and draft-1's figures keep their look there: their shader lights itself, so the shell's lamps do not change it.
Mean milliseconds a frame, two quiet runs:

| Cast in the shell's stage | 1024x518 | 2048x863 |
|---|---|---|
| draft-1, 3 figures | 17 to 21 | 36 to 42 |
| draft-1, 5 figures | 27 to 33 | 44 to 51 |
| draft-codex, 3 figures | 41 to 60 | 68 to 74 |
| draft-codex, 5 figures | 59 to 68 | 86 to 90 |

A third run under load was noisier and kept the order. draft-2 was not probed: it cannot go through `makeStage`
(below). The shell redraws an idle stage about every 32 ms, so in software GL draft-1 about holds that at the small size
and draft-codex at neither.

**The art check, as run here** (the lane's renders; fallback references, band of chroma 4.8 to 25.8):

| Measure | draft-1 | draft-2 | draft-codex |
|---|---|---|---|
| Cast: red plus orange (references 5.5%) | 1.3% | 0.5% | 4.2% |
| Cast: chroma | 15.8 | 10.8 | 21.9 |
| Cast: strong colour | 21.6% | 13.9% | 44.8% |
| Cast: dominant hue, and the advisory line it passes | rose 6.0% (5.3%) | lime 13.0% (5.9%) | rose 21.5% (5.3%) |
| Fights: strong colour | 13.2 to 61.4% | 6.7 to 8.8% | 41.6 to 83.5% |
| Home and run page: strong colour | 71.5 to 84.3% | 1.0 to 2.2% | 33.3 to 45.3% |
| Fights: figure band | 8.2 to 12.8% | 7.8 to 11.6% | 10.7 to 12.7% |
| Weakest outline, any screen | 17.8 (home) | 16.4 (a fight) | 29.9 (home) |
| Weakest outline, fights | 23.0 | 16.4 | 45.7 |

Every screens batch reads FAIL only for "a scene read against no line", and screens and outline read undecided. Those
lines are recorded at the pick. They do not tell the drafts apart.

## draft-1, the lime mat

**Take.**
- The cast's build: one `Joint` class with three primitives (oval, fin, tube) and one self-lit shader
  (`yard/games/pelagic/art/look/draft-1/sculpt.ts`). Every figure gets every pose from one rig
  (`poses.ts`), so the report's "Bosun and Whisk are rendered in idle only" (line 180) is a matter of rendering, not
  of building. A flat stage for no WebGL2 has one place to be written: the same three calls, emitted as SVG.
- The fight as composed (report lines 20 to 23): five figures, plates, sources in play, Attacking and Blocking, at both
  sizes. It is the only draft whose screens prove the table of LN2003 fits.
- The render script (line 26): it takes `--out` and `--work`, rebuilt all 62 pictures the same to the byte, and
  writes the command into `renders.json`.
- The measures (lines 44 to 46): chroma sits mid-band, with room on both sides for the pictures still to come.
- The frame-time move (line 160): the place drawn once. In the shell that is the place baked to one texture, as
  draft-codex's `makeWorld` does.

**Drop, or mend at the pick.**
- The frame time as stated (lines 61 to 62). It is the figures' strip alone with no multisampling (line 172). In the
  shell's stage the same cast reads 27 to 51 ms for five figures. Say that number instead.
- "This draft's code is shaped for it" (line 136). No adapter is written: the folder imports `three` only (lines 9 to
  12) and its document does not say how it joins `stage.renderer`. Take draft-codex's `theatre.ts` as the pattern.
- The fight's words. As drawn, the fight holds about 49 words at rest by this seat's count, a block of five ("Draw two
  cards. Discard one.") and "Turn 4". The T7 gate `screen.words-at-rest-fight` fails each of the three; its count is
  in `yard/harness/targets.ts`. Rules text goes behind a press, the turn number goes, and Attacking and Blocking
  become marks.
- "There is no drawn outline on the figures" (line 159). The weakest fight outline is 23.0 and the home's 17.8, and
  round 2 lost half of each edge on the pale silt (lines 80 to 81). The outline line is recorded from the picked
  screens, so every later pale figure on the Bottom must hold it. Take a thin drawn edge, as draft-codex's meshes
  have.
- The missing cast (line 177): Broadbill as a figure and Auntie Glim. LN2047 names both.

## draft-codex, rose mother-of-pearl

**Take.**
- `yard/games/pelagic/art/look/draft-codex/theatre.ts` (report lines 13 to 15): `Theatre` and `Title` through the
  shell's own `makeStage` and `makeTitle`, with the depth choosing the cast's injuries. It is 27 lines and it is the
  join every treatment needs.
- The benchmark through the shell's `world()` (line 35). It is the honest way to time a fight. This seat's reruns read
  higher than the report: 38 to 41 ms and 70 to 74 ms against 36.5 and 54.2.
- The outline built into the meshes: weakest 45.7 on a fight (line 96 gives the home's 29.9).
- The pose set (lines 18 to 19): twelve figures in five poses. Its document adds eight exits.
- Its document's plain list of what the shell still needs and what the slice still lacks (lines 114 to 115, and the
  document's sections "What the shell needs" and "Without WebGL2").

**Drop, or mend at the pick.**
- The composed stills as proof of the live look (lines 22 to 23). `paint.ts` stamps each figure onto a canvas and
  draws the table there; the live stage is the shell's, with the shell's halos, lamps and shade over it. Judge the
  live look from a render of the `Theatre` itself.
- The place. `makeWorld` in `tide.ts` is one 1920x1080 canvas painting on a plane, with hand-written path strings and
  68 points. LN2037 (1) asks for the water, the light and the ground as forms in three dimensions. It is cheap to
  draw and has no depth of its own.
- The fight's scale. Three figures fill the stage. A table with followers and blockers needs five or more, which this
  cast draws in 59 to 90 ms in software GL. Either the figures get cheaper or smaller.
- The word HEAT under the mana tile. The shell's frame reader calls that word a clock on a fight page, and the T7
  words gate fails it (ask `T6-heat-word`). Use the mark alone, as the other two drafts do.
- The code's density: lines up to 317 characters and one-letter names across 75 kB. It typechecks, and it will cost
  the next reader.
- The render script's fixed out folder (line 24): no other seat can rebuild its pictures without writing in the lane.
- Chroma's room. The cast reads 21.9 against a band that ends at 25.8, and its Blue and Sparks screens read 28 to 30.
  A batch of bright card pictures could carry the kept finals over the band.

## draft-2, the engraved deep

**Take.**
- The tableau (report line 55): a story picture as a few lines of data, one function that draws any of them
  (`tableaux.ts`, `stage.ts`). The story asks for 90 pictures (LN2044); this is the cheapest way to make them in any
  treatment.
- The render script (line 11): `--only`, `--out`, `--time`, `--list`, a time limit on every draw, and a README. All
  76 pictures rebuilt the same to the byte.
- The fight's words (line 31): 15 to 17 at rest, with marks for mana and no turn number. It passes the T7 gate as
  drawn.
- The line drawn from a blocker to what it blocks, on the Blue fight. It makes a block plain without a word.
- The cast's breadth: fifteen figures, Broadbill and Glim among them, and the three the story still asked for
  (lines 41 to 43).

**Drop.**
- The stage's shape. `stage.ts` stacks a 2D ground plate, a 2D snow layer redrawn each frame, a 2D glow veil and a GL
  strip of figures in a second shader mode, and sizes its lines by the window's pixels. The glow, the look's one
  colour, lives in the 2D layers. The shell's `makeStage` takes one canvas, a world and a cast. This look needs a
  stage of its own, with the shell's director wired again by hand. The document does not say how it joins the shell.
- The pose fixed at build (`figures.ts`: `motion(id, pose)`). The shell asks a figure to blend attack and hit every
  frame. Each figure would be built once a pose and swapped.
- The frame time (line 32): 32 to 38 ms for the strip alone, before the shell's costs.
- The cost of a picture: about 0.95 s a card and 2.8 s to set up a fight in software GL, against 0.11 s and 0.34 s
  for draft-codex. The screen checks open a fight many times.
- The colour as proof (line 27). Fights read 6.7 to 8.8% strong colour, the home 1.0% and the run page 2.2%. The
  vibrancy band's floor is the picked style's own measure, so the check would record that floor and pass. It cannot
  show the vibrancy the owner asked for. The run page's chroma is 4.9 to 5.0 against a band that starts at 4.8.
- The weakest outline, 16.4, the lowest of the three.
- A flat stage for no WebGL2 is furthest away here: the engraving is the shader.

## What no draft has

- **The flat stage.** LN2038 asks that the stage drawn without WebGL2 be the same figures drawn flat in code, never a
  stand-in, and the screen checks read that stage (`yard/packages/shell/gfx/stage-contract.ts`). None is built. draft-codex's document
  gives a recipe; draft-1's three primitives make it shortest; draft-2's is the hardest.
- **Card and story pictures without WebGL.** All three make them through GL. Where the shell asks for a picture with
  no WebGL2, each needs a drawing made another way.
- **The shell's panels.** Each draft draws its own bars, hand and controls as a study. The shell draws them in the
  game. What each needs of the shell beyond tokens, glyphs and card slots is not listed as asks by any draft.

## Late notes

Read at the start, at each append to the notes, and before finishing: 47 rows each time, LN2047 last.

| Row | Status | How or why |
|---|---|---|
| LN2001 | not mine | the title is T2's; each draft draws it |
| LN2002 | taken | each draft read as a fight in the deep sea; none strays |
| LN2003 | taken | judged which screens show the table of sources, followers, attackers and blockers: draft-1 and draft-2 do, draft-codex shows three figures |
| LN2004 | not mine | the starter deck is T3's |
| LN2005 | not mine | pulling basic mana is T3's |
| LN2006 | not mine | the mana button is T3's |
| LN2007 | not mine | T1's research |
| LN2008 | not mine | rewards by colour are T3's |
| LN2009 | taken | the mend for draft-1's words is a press, not a hover |
| LN2010 | not mine | the wiki is T7's |
| LN2011 | not mine | keywords are T3's |
| LN2012 | not mine | the tutorial is W1's |
| LN2013 | not mine | card counts are T3's |
| LN2019 | not mine | a fault in The King Below (LN2022) |
| LN2014 | not mine | the pool's bridges are T3's |
| LN2015 | not mine | events are T2's |
| LN2016 | not mine | the rows' judge reads it; all three draw keepsakes as things |
| LN2017 | not mine | an effect's rule is T4's |
| LN2020 | not mine | a fault in The King Below (LN2022) |
| LN2018 | taken | read each draft's distance to the yard's looks as its report gives it: 0.66 or more, 0.82, and 0.38 to 0.56; not rerun here |
| LN2021 | not mine | a fault in The King Below (LN2022) |
| LN2022 | taken | LN2019, LN2020 and LN2021 listed as not mine |
| LN2023 | not mine | T1's mana brief |
| LN2024 | not mine | T1's research of the foe |
| LN2025 | not mine | T1's references; the art check read against its fallback file |
| LN2026 | not mine | T1's belongs list; the rows' judge holds the drafts to it |
| LN2027 | not mine | the rows' judge reads what is Magic's own |
| LN2028 | not mine | T3's reading of the rules |
| LN2029 | not mine | the foe's fork is T3's; noted that a foe with a deck of its own doubles the figures a stage must draw |
| LN2030 | not mine | T3's mana between fights |
| LN2031 | not mine | T3's reward weight |
| LN2032 | not mine | rule words in the wiki are T4's |
| LN2033 | taken | checked: each treatment is text only, no binary, and its renders are ignored by git |
| LN2034 | taken | ran the art check on all three; none is led by orange or near-black |
| LN2035 | taken | judged each draft by how its code joins the shell's stage; probed draft-1 and draft-codex there |
| LN2036 | taken | each report names gpt-6.3-astra at effort xhigh; this seat ran no model |
| LN2037 | taken | judged against its five parts: code in three.js, the one command (rerun), renders on disk, the measures, the frame time (rerun and probed) |
| LN2038 | taken | the flat stage and pictures with no WebGL2: no draft builds them; said which is nearest |
| LN2039 | not mine | the wiki's terms are T4's |
| LN2040 | taken | each treatment's code is under `yard/games/pelagic/art/look/<treatment>/` |
| LN2041 | not mine | mana by depth is T3's |
| LN2042 | not mine | rule words are T3's |
| LN2043 | not mine | the count of Unknown stops is T3's |
| LN2044 | taken | judged the cost of 90 story pictures: draft-2's tableau is the lever |
| LN2045 | not mine | words on those screens are T7's; the fight's words at rest are counted above |
| LN2046 | not mine | rule terms are T4's |
| LN2047 | taken | checked each cast against the list: draft-1 lacks Broadbill as a figure and Auntie Glim |

## Decided

- **draft-1 over draft-codex,** though only draft-codex is joined to the shell. Evidence: the probe, half the frame
  time in the same stage with a 20-line wrapper; and the table its screens show. To overrule: take draft-codex as the
  base and treat its cast's cost and its place as the work.
- **A probe in scratch** that wraps draft-1's figures for the shell, in place of judging from each draft's own
  number. It changed nothing in the lane. To overrule: read the table of the drafts' own frame times only.
- **An ask to the harness, `T6-heat-word`,** though it holds no T6 check. To overrule: decline it.
- **draft-codex's pictures were not re-rendered** by this seat, since its script writes only in the lane.

## Done

- Opened all 35 composed screens at both sizes.
- Typechecked the three folders; reran draft-1's and draft-2's commands and compared every picture; reran
  draft-codex's benchmark three times.
- Ran the art check on the three cast batches and the three screens batches, and the stage's checks.
- Probed draft-1's and draft-codex's casts through the shell's own stage, three runs.
- Read the T7 words gate against each draft's fight.
- Filed `T6-heat-word` in `run/asks.jsonl`.

## Open

- No treatment has the flat stage LN2038 asks for; the pick says who builds it and from what.
- `T6-heat-word`: the shell's reader calls the word "heat" on a fight a clock, and Pelagic's mana may be named Heat.
- The stage's two bands examine nothing until the synthesis writes the art block.
- Not done here: draft-codex's pictures rebuilt outside the lane; the distances to the yard's looks rerun; draft-2
  drawn through the shell's stage.
