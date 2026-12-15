# T7 r1 p0: unit-1-story

Stage T7 (the slice) of `only-skating`, round 1, the architect's unit "story" (`run/results/T7/r1/p0/architect.md`).
Lane: graphics. Paths are from the lane's root. Nothing is committed: the integrator's checkpoint takes it.

**In one line.** LN282's mends are in the bible, the screen list and the story synthesis (the T2 referee's findings 3 to
7, and 8 inside the bible). The Cook is now Suet the Cook, searched and judged. The intro keeps its three pictured
screens. Fourteen new tests fail on the base and pass now.

## What changed

| Finding (T2 referee) | Where | What |
|---|---|---|
| 3, one rule for the opening choice | `bible/screens.json` (Neow mark) | Says what the pack does and what synthesis 6.4 already said: two things left by earlier skaters, she takes one, and beside them a third, wrapped, that she may take as well or leave |
| 4 with LN281, the knights | `bible/story.ts` `a1-intro`, `parties.knights` | The intro's first picture holds a column of the Levy and a row of the Unbending on the wall, as the painted `panel.intro_city` already shows them (`art/tables.ts`). Their glance is the trope's free parts: giants in narrow plate under smooth bell helms that hide the face, bell-headed hammers, moving as one. No LN281 cue: the old "great helms, tabards" are gone |
| 5, the lord's line | `a3-boss` | Lord Alabaster: "You, sir. I am told you sell things." Velvet: "Anything you like. You pay later." |
| 6, six lines | `a2-bigger`, `a1-boss`, `a2-debt`, `a3-oath`, `a2-road`, `gods/offer/act-1` | "Who signed this one?"; "I've got a board and a zine."; the Owing's way out is a picture ("He goes off round the crater, still circling, and cannot stop."); "Look what it did to you."; the road's picture is "All that is left of the road is a strip one board wide, with her wheel marks down it."; the gods' Act 1 offer names "the cathedral steps" |
| 7, the Cook's name | `cast` `boss-2`, `boss-2.why`, `a2-open`, `a2-boss` | Renamed **Suet the Cook**. The fight's foe takes it through `castName`. `test/map.test.ts`'s names list says it |
| 8, inside the bible | `bible/story.ts` | The helper `withTheZine` is `withHookObject`. The string paths and the party key `collectors` wait on ask `T7-story-ids` (gameplay) |

- **Names (LN358).** `yard/tools/research/names.py search` ran on "Gristle the Cook" and "Suet the Cook". Neither
  name is in any of the five sources. A web search found no character called Suet who is a cook, an ogre, a troll or an orc.
  `docs/yard/only-skating/research/names/searched.json` records both: Gristle the Cook "renamed Suet the Cook (...)",
  Suet the Cook "as proposed".
- **research.md.** New section 4.5 holds `names.py table` as printed, so `names.py lint --research` exits 0. It failed
  on the base, because research.md held no table. `tags.py` lists the base's three items and nothing new. The
  research's own tests pass (23).
- **The intro.** `content/intro.ts` keeps the three screens built from `a1-intro`: the city (the hook's world and
  who she is), the zine open on the Deep End (the goal), and the road with Wheels's warning (what stands against her,
  "something in the dark", and the owner's "never ends well"). Its `doing`, the intro question's answer, now says
  only what the screens say.
- **Synthesis.** `docs/yard/only-skating/story/synthesis.md` is amended where these made it false: a dated paragraph
  under the opening, and sections 1, 3.3, 3.4, 4, 5.3, 7.1 to 7.3, 8.1, 9, 10, 11, 14 and 16. A script checks that
  every line, picture and `when` of the bible appears in the synthesis, and none is missing. Section 14 now states the
  cost of dropping the zine: fourteen notes, two lines, three pictures, the seams' safe place and the page between
  fights.

## For the integrator's checkpoint

The three files under `docs/yard/only-skating/` need `--amends`:

```
--amends docs/yard/only-skating/story/synthesis.md="LN282: the T2 referee's findings 3 to 8 (opening choice, the knights in the intro and their glance, the lord's line, six lines, the Cook renamed, the zine's cost in section 14)"
--amends docs/yard/only-skating/research/research.md="LN282 finding 7 and LN358: the names searched with names.py, as names.py table prints them (section 4.5)"
--amends docs/yard/only-skating/research/names/searched.json="LN282 finding 7 and LN358: Gristle the Cook and Suet the Cook searched and judged"
```

The unit's other paths: `yard/games/only-skating/bible/story.ts`, `bible/screens.json`, `content/intro.ts`,
`test/story.test.ts`, `test/map.test.ts`. I did not touch `content/index.ts` beyond the architect's intro lines.

## Tests

In `yard/games/only-skating/test/story.test.ts`:

- The run's opening choice: the pack's own (two parts, one taken, `DEBT_TUNING.shown.stash` one gift), said the same
  way in `bible/screens.json` and in synthesis 6.4 (3 tests).
- The armoured knights: in the intro's first picture; no LN281 cue in the knights' or the Oathless's glance (2).
- The Cook's name: searched and judged, the old one recorded as renamed; the old name nowhere in the bible or on any
  foe, person, fight or intro of the pack (2).
- The lines said again: the lord's and four of Scuff's old lines gone from their scenes; the gods' Act 1 offer points
  at no "those stairs"; no line counts coin; no wordless way in or out is a caption ("This is ...") (8).
- Keys: no string path carries a word of the title or of a name, except the ten `gods/` paths named for ask
  `T7-story-ids`, listed exactly so the rename must empty the list; no helper of the bible is named by the title or
  the hook's object (2).

Fourteen of these fail on the base. To show it, I copied the old `story.ts`, `screens.json` and `searched.json` in,
ran the tests and copied the new files back. The string-path test passes on the base: it guards against new
offenders and does not test a fix.

The loop: `vitest run` over the game's story, map, pack, data, acts, foes and words tests gives 157 passes and 2
failures. Both failures are in `words.test.ts`'s `page.look-alike` pair. They throw in `client/hard.ts`
(`fightsChange`, reading `.hard` of undefined), the words unit's file, which was still being written. The client's
`test/shape.test.tsx` passes (5). `tsc -p games/only-skating/tsconfig.json` is clean.

## Asks

- **Filed: `T7-cook-name`** to words. `docs/yard/only-skating/words/VOICE.md` still says "Gristle the Cook and the
  Greedyguts".
- **Waiting: `T7-story-ids`** to gameplay (the architect filed it). It covers the ten `gods/*` string paths with
  `mechanics/debt/observe.ts`'s lookup, and the party key `collectors`. When it lands, `AWAITING_T7_STORY_IDS` in
  `test/story.test.ts` is emptied.
- No change to `client/shape.tsx` is asked.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| The Cook is **Suet the Cook** | Keep Gristle and file a belongs row; or another name | The referee's finding 7; suet is a cook's word and a British one, and no work in the five sources or the web search uses it for a cook or an eater | One name in `cast` (`boss-2`), then `names.py search` and `taken` for the new one |
| The lord asks "You, sir. I am told you sell things.", and Velvet answers "Anything you like. You pay later." | Keep Velvet's bare "You pay later." | The referee's wording for the lord; Velvet's bare line no longer answers what was asked | The two lines of `a3-boss` |
| The Owing's way out is a picture, not a line of Scuff's | A line true of both runs | VOICE.md: about half the ways out are pictures; the picture shows his price | `a2-debt`'s close |
| The intro's third screen stays Wheels's warning; the Levy's call is not an intro screen | The call as the third screen (the architect's alternative) | The warning carries the owner's "never ends well" (a test holds it there) and the road picture shows every party at once; the call's "booty" needs the shop door, which is a scene of its own | Move `a1-call`'s lines into `a1-intro` in the bible, never in `intro.ts` |
| research.md gets a new section 4.5 for the names table | Put the table elsewhere | `names.py lint --research` asks for the table anywhere in research.md; 4.4 is the research's own proposed names | Move the section |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN257 to LN373, 53 rows, none added.

- **LN282**: taken (this unit). Findings 3 to 7 mended, and 8 inside the bible. The ids wait on `T7-story-ids`.
- **LN358**: taken. The Cook's new name and the old one are searched with `names.py` and judged.
- **LN281**: taken for the story. The knights are in the intro's first picture, and their glance carries no barred cue.
- **LN266, LN270, LN274**: taken. The new name and lines take nothing of the theme's. `belongs.py check` finds no hit
  in the bible or in synthesis section 10.
- **LN269**: taken. The knights are now on a picture every run sees.
- **LN262, LN264, LN259, LN258**: taken as kept words. "never ends well", the owner's line, "booty" and "only
  skating" are unchanged, and the tests hold the first three.
- The rest are not mine: other stages' rows, or other units' at this stage (LN314, LN329, LN331, LN343, LN369,
  LN372: look, motion, frames, screens and the integrator).

## Done and open

**Done.** LN282's findings 3 to 7 and 8's bible part are mended in the bible, the screen list, the intro and the
synthesis. The Cook is renamed, searched and judged. The research holds the names table. Fourteen regression tests
are added, and the game's tests and typecheck pass on this unit's files.

**Open.**

- The `gods/*` string paths and the `collectors` key wait on `T7-story-ids`.
- VOICE.md's old name waits on `T7-cook-name`.
- No cold reader has read the new lines yet. The cold read is the integrator's, and it runs last.
- `words.test.ts`'s `page.look-alike` pair fails in `client/hard.ts`, the words unit's file in progress.
