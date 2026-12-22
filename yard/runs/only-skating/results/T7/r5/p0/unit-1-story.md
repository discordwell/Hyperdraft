# T7 r5 p0: unit-1-story

Stage T7 (the slice) of `only-skating`, round 5, unit `story` of the architect's plan
(`run/results/T7/r5/p0/architect.md`). Lane: graphics, on `b970a9691`. My changes are uncommitted. Paths are from the
lane's root or the run folder.

## In one line

I read every line the slice shows aloud. Four of the five things T2's referee left for the cold read are mended, and
so is one picture that did not follow from the scene before it. The Last Park's Bailiffs are now written so the story
holds under either arm of the rules. The two hard fights and the Lantern Men can't go into the bible alone, so their
exact lines are in an ask to gameplay.

## What changed

**`yard/games/only-skating/bible/story.ts`**

| Scene | Before | Now | Row |
|---|---|---|---|
| `a1-home` | Velvet's note: sitting on the rail "with her board across her knees", two lines before her wheels are "a finger's width above the iron" | She sits on her board on the rail | LN631 (2) |
| `a2-home` | Wheels: "That'll be Velvet. She keeps to the duckboards." At the pool she says Velvet has not touched the ground since she asked, so read cold the bunker line is a slip or a lie | Scuff, who does not know yet: "That'll be Velvet. She must have kept to the duckboards." Wheels says nothing (picture note) | LN631 (1) |
| `a2-late` | Nibs left the bunker with Scuff, then stands "beside" the Cook with nothing to say how | Two of the Cook's brutes bring Nibs in by the arms | LN578 |
| `a4-open` | "He bought from me. They've come for it." "What is it?": "they" and "it" come before anything is named | Scuff: "What's under there?" Velvet: "The one park he never showed anybody. He bought from me, so the dark gods are taking it." "Come and skate it with me." | LN631 (4) |
| `a4-free` | "Look what eight of them did to me." reads as eight gods, and there are four | "Look what eight blessings did to me." Blessing is the screen's word | LN631 (5) |
| `a4-boss`, `parties.collectors` | A comment had the Bailiffs on the rails "on every run, on Velvet's account, whatever Scuff owes" | Comments say whom they collect for is the rules' fork; the picture note names no account | LN633 |

The header says what T7 r5 changed. No line count moved: each act's scenes hold as many lines as before.

**`yard/games/only-skating/bible/screens.json`**: the Top bar mark gives her blessings one mark a god with its count
(LN612), as the pages unit draws it.

**`docs/yard/only-skating/story/synthesis.md`**: amended where the mends made a sentence false: the opening
paragraph; section 1, rows 12 to 16 (one per mend); 5.3 (the Bailiffs' row; the offered party and fights); 7.1, 7.2
and 7.4 (the mended rows, and the Bailiffs bullet); 7.4's reading of the owner's words; 7.5's hints table; 8.5; 11
(LN631, LN633); 12 (Velvet and the Receiver, the hard fights, the asks table); 13 (three notes on drafts' lines); 15;
16. For the integrator's checkpoint:
`--amends docs/yard/only-skating/story/synthesis.md="T7 r5: LN631's five cold-read findings and LN578 (mended lines in 1, 7.1, 7.2, 7.4, 7.5, 8.5); LN633 and ask T3-park-bailiffs (the park's Bailiffs are the rules' fork, 5.3, 7.4, 12, 15); ask T3-page-adds (the lines moved to ask T7-page-adds, 5.3, 12, 16)"`.

**`yard/games/only-skating/test/story.test.ts`**: a new block, "the lines the slice reads aloud (T7 r5)", with six
tests. Each tests the kind of fault, not the wording:

- never draws Velvet's board off her feet in a scene that draws her wheels above the ground;
- has nobody who tells the turn at the pool cover a hint about the ground before it;
- names the hidden park and the dark gods in Act 4's opening before it says "it" or "they";
- counts nothing in a line as "so many of them";
- shows how Nibs comes to be at the Cook's side on the old road;
- puts Bailiffs on the Last Park's rails without saying whom they collect for (a guard, not a regression).

The first five fail on the base bible. I proved it on a copy of the test that reads `HEAD`'s `story.ts`, in my
scratch folder: 5 failed, 1 passed. All six pass now.

Not changed: `content/intro.ts` (the intro stands, LN578), `test/map.test.ts` and `research/names/searched.json` (no
page line and no new name went into the bible).

## The asks to graphics on the bible

- **`T3-park-bailiffs`: declined.** The architect's line asked for "the Bailiffs on the rails come for her own debts".
  T3 r5 decided the opposite: reading 9 of LN633 puts two Bailiffs on the rails on every run, on Velvet's account,
  beside any that come for Scuff's own debts. See mechanic synthesis 2.10 and `DEBT_TUNING.park.bailiffs: "rails"`.
  T3's synthesis also says this ask can be declined. Under the pack's default arm, "own debts" would make the bible
  false on every run. So the bible names no account, the synthesis names the fork and its decided arm, and the story
  holds under either arm.
- **`T3-page-adds`: declined to `T7-page-adds`** (filed, to gameplay). None of the three can go into the bible
  alone:
  - A page line with no room stops the pack loading. `content/act1.ts` `actPackOf` throws "rooms missing".
  - A sixteenth party fails `test/acts.test.ts`, which counts fifteen parties, each in a fight.
  - A sixteenth party also fails `client/glyphs.tsx` `FACE`, which needs a face for every party.

  The ask holds every line as the bible would carry it: *The Kitchen Hands* (`a2-hooks`) and *The Unbending, Kept*
  (`a3-kept`), each with its scene and page line, the Lantern Men's party entry and cast entry, and their two ways in.
  All of these names are in `searched.json` already. They go in with their rooms and foes at T4, in one change.

## Checked and holding

- **LN551 with LN545.** The pack draws three parts (`firstChoice.drawRelics` 3) with two blessings beside them
  (`DEBT_TUNING.shown` 2). The screen list's Neow mark and synthesis 6.4 say the same, and `test/story.test.ts` "the
  run's opening choice" holds all three.
- **LN550.** Both small faults are already mended: the header no longer counts zine notes, and 7.2 quotes "Take one
  of my debts."
- **LN556.** `a1-orders` was said again, Act 3's offer has no "him", and Velvet's "like a seven-twenty" stands.
- **LN282**, carried from r1: one rule for the opening choice, the knights in the intro's first picture, and the Cook
  renamed. The identifiers wait on ask `T7-story-ids`, to gameplay.

## The loop

- `test/story.test.ts` and `test/map.test.ts`: 119 of 119 pass.
- The client's `looked` and `facts` tests, which read the bible's scenes: 38 pass, 1 skipped.
- `tsc -p games/only-skating/tsconfig.json`: clean.
- Story, map, pack, data, acts, park, hub, blessings and plan: 257 pass, 3 todo, and 2 fail. The 2 failures are one
  test run in two projects: `hub.test.ts` "promise 24's run", where the run policy takes no blessing. This failure is
  in the base. T4 r4's fixer names it as finding 1 and routes it to T5 (`run/results/T4/r4/p0/fixer.md`). No
  mechanics or content file changed in the lane.
- The cold read is the integrator's, last (`node harness/readers/stage.ts --game only-skating --question words`).

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The Last Park's Bailiffs: the bible names no account, and `T3-park-bailiffs` is declined | Write them as Scuff's own debts, as the architect's line and the ask asked | T3 r5 decided reading 9 (two on Velvet's account on every run) and said the ask can be declined. The pack's default is `"rails"` | Set `DEBT_TUNING.park.bailiffs` to `"own"`. The bible needs no change |
| 2 | Velvet's "I sell to everybody in your way, Scuff. You'll come round." (`a2-mid`) stands | Say it another way, for LN631 (3) | It reads as a seller's pitch. T2 did not fault it. The voice page (`docs/yard/only-skating/words/VOICE.md`, not my path) holds it as the right line, and would quote a line the game no longer has | Rewrite it in `story.ts` and in VOICE.md together |
| 3 | The bunker's cover goes to Scuff | Keep it Wheels's and add a line where she admits it | Scuff does not know yet, so her guess is innocent. Wheels's silence fits her fear. The scene stays at five lines | `a2-home` in `story.ts` |
| 4 | The hard fights and the Lantern Men stay out of the bible this round | Add them now and leave the pack red | The pack does not load a page line with no room. The architect's rule: if the pack's tests do not stay green, file the lines as one ask | Ask `T7-page-adds` |

## Open

1. The two hard fights and the Lantern Men are not in the game (ask `T7-page-adds`, to gameplay).
2. The cold read has not read the mended lines. It is the integrator's last step, and what `words.cold-read-list`
   lists goes to the fixer.

## Left

- The cold read of every line the slice shows, on the integrator's build.
- The mechanic synthesis 2.10 says the rails' Bailiffs stand "as the story has them". That still holds under the
  decided arm, and it is gameplay's document.
