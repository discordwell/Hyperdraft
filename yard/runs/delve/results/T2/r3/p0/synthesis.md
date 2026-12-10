# T2 r3 p0 synthesis: report

One story, built from the five drafts and the three judges, after the owner's send-back (LN48). It is *The King
Below*. It replaces *The Buried Sun* whole. Everything is in the gameplay lane and is not committed.

## The story in five lines

- **Hook.** Every night the king under the ground sends his things up to pull your house down, so you dig down to
  him. As a player would say it: "Build a house, last the nights, dig down to the king."
- **Title.** *The King Below*.
- **Villain.** The King, met on the first night of every run: "You're building on my roof."
- **Acts.** *The Long Meadow* (build the house, hold the nights, break the Great Tor), *The King's Stair* (go down
  the stair his Mason is building up under your house), *The Old Country* (beat what keepers you can, beat the King,
  shut his door with the keystone).
- **Cost.** He hears every block you dig. The night you open his door, his things take your roof. Every keeper you
  leave standing is beside him at the end.

## What was written

| File (from the gameplay lane's root) | What it is |
|---|---|
| `docs/yard/delve/story/synthesis.md` | The story, 15 sections, `## On one page` first |
| `yard/games/delve/game.json` | `title` and `hook` |
| `yard/games/delve/bible/story.ts` | The story as data: 66 scenes, 7 people, 14 facts, 2 seams, the kit. Role keys only |
| `yard/games/delve/bible/screens.json` | 32 marks: 15 lines of the reference's table, 17 of the founder's |
| `docs/yard/delve/words/VOICE.md` | How the people talk, with right and wrong lines, and `## Period and trade` |
| `yard/games/delve/test/threads.test.ts` | Round 1's regression test, rewritten with its reason for a story with no turn |

Two asks are filed in `run/asks.jsonl`, both to the harness: `T2-intro-pictures` and `T2-title-plant`.

## What came from each draft

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-3 (the base) | Hook, friend's line, title, the King and his lines, the three places, the roof taken and given back, the keepers as the kit, the door shut for good, "he hears you dig", the genre's moments each in its own form, most pool pieces | The floor of one with friends beating a keeper for you. Every line a judge failed, said again or cut. Keld's forty years. The opening choice inside the intro. The shield as a new job. Three built kinds with no heir |
| draft-2 | The data's shape. The foes kind for kind, every flag and number kept. The verbs in three columns. *Straight Down*, *Bear in the Hill*. Every fight of Act 1 a night. Its title as the alternative | The turn and its fifteen hints. The Mason as villain and the keystone handed back. The floor of two |
| draft-1 | What shows through a face on the run page. The plain wording of a boss who calls a rank every turn | The flock and the Shepherd. New kinds for every fight. A second maker's bench |
| draft-4 | Narration in "you" throughout. Each kind told by its outline | The dragon. The turn. A text that ends every exchange on a turn. A clock that runs for the player |
| draft-codex | A harder face that shows its pay by name. A foe's order of moves shown in a dark fight, as a direction. The player placing the last block. One table of every card | Its hook, and the cast and places the round sent back |

## Where the judges disagreed, and what I decided

1. **The base.** Rows and boldness ranked draft-3 first; the build judge ranked draft-2 first because it alone had
   data. I took draft-3 on draft-2's data shape, and it is proved now. To overrule: draft-2 stands whole at
   `docs/yard/delve/story/draft-2.md`, data in its Appendix A.
2. **A genre turn.** Two judges said drop it; one said keep it and move it. Dropped: defaults 2 and 7, with LN48 as
   the reason. To overrule: set `spine.turn` and write the hints.
3. **The kit.** Boldness wanted cap four and no top-up; rows wanted draft-2's measured cap three and floor two; the
   build judge said cap four was never dealt. I took cap four and no floor and dealt it: the keystone alone on 4 of
   1,000 routes, with one keeper's thing on 46, two on 217, three on 437, all four on 296; 16 finales. To overrule:
   `floor` in the bible's `collectible`, and one line at the fight.
4. **A first night that takes something of yours** (boldness, a step further). Not taken: the first night held is the
   sandbox's first win, and the roof is the one loss. To overrule: one line and a picture at the first morning.
5. **The roof as a rule**, and **a bench of Wren's own**. Neither taken: the roof is story and a picture, and there is
   one forge. Both are A1's to add.
6. **The first fight's name.** *Wolves at the Door*, since no fold exists on the first night. The other names the
   owner played are kept.

## Carried from the last result, dropped, and why

- **Carried.** Wren, Keld, Tansy, Marl and the Great Tor, with new lives. The run layer (your own tunnels, three ways
  on, noise billed later). The house's services and the four things built on it. The built things of a fight and what
  Keld makes from what. The three rules of the dark, each with a new reason. The kit's four jobs. Every built foe kind,
  with its numbers and flags. The order of a seam, the heal, the 48-word budget, bluesilver and roots-metal.
- **Dropped, all for LN48.** The sun, the splinter, the well, the endless night, the Hanging House on its chain, the
  pieces of the morning, the Salt, the Noon Hall, Stowe, Hester, Amos, Pip, Maren, the turn and its hints.
- **Changed for the later stages.** One card is renamed (Pail of Daylight is False Dawn). Ten of the seventeen foe
  kinds and fourteen of the twenty fights take new names; the rest keep theirs. The ladder is wood, stone, bluesilver,
  lake-iron, roots-metal. The story asks one change of rule of A4: a horn takes off the extra folk, not his whole call
  (LN45).

## Checked

- **The gate**, `pnpm yard check --stage T2 --game delve`, verdicts written outside the run folder: ok. The four
  gates pass (`parity.screen-list` 32, `story.pieces-read-as-intended` 119, `story.spine-must` 17,
  `story.dates-agree` 1). Nine advisory checks pass.
- **`story.seams` (advisory) fails**, on the built pack and not on the bible: bible 0 found, content 8. The pack's acts
  have no cutscenes and open on a fight. The trunk's checkout fails it the same way with the old bible.
- **All fifteen story rules** on the bible: 0 found.
- **Tests.** `test/story.test.ts` and `test/threads.test.ts` pass. The two new parts of the threads test each fail on
  a planted fault: a hint with no turn, and a harmed person named only in a panel the kit shows. `tsc -p games/delve`
  is clean. The harness's own tests, the brief tests, the story check tests and the stop page tests pass.
- **The stop page's reader** returns the title, the hook, the King with his want and his line, and the one page.
- **The voice page** is read by the harness's voice reader: its sentence and two words.
- **How much story.** A run's spine is 877 words against 1,312, a third fewer. A dealt run reads a median of 1,301
  words against 1,735. The intro is 76 words in three pictures.
- **The title.** One more web search on 2026-12-10 found no work called *The King Below*.

## Late notes (LN1 to LN56, as the file stood at my last read)

| Row | Mark | How, or why not |
|---|---|---|
| LN1 | taken | Three acts, built through the harness's stage and proved by its checks. |
| LN2 | not mine | The turn of a fight is the mechanic's. |
| LN3 | taken, the story's part | Making has no recipe grid and no typed list (6.2; founder screens 4 and 5). |
| LN4 | taken | Each verb has its place in the story, the mechanic and the look (section 1's table). |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | taken | No research repeated; names checked against research.md's list. |
| LN7 | taken | Nothing of the founder's own (5.4, section 10). The title is chosen. |
| LN8 | taken | A whole story, a villain met on the first night, no colliery, a run layer of its own (section 6). |
| LN9 | taken, its kept part | The colour rule stands in 5.2 and section 12. Its box rule is withdrawn by LN48. |
| LN10 | not mine | The mechanic's. The built things keep their names (section 12). |
| LN11 | not mine | T1's. |
| LN12 | taken | Hook, title and villain settled and shown first; no key carries the title; one home in `game.json`. |
| LN13 | taken | Its ten items are sections 1 to 10; the story is written as data. |
| LN14 | taken where it still applies | The house built up an act at a time; what is made from what; each place's dark and light; the hook's one home; every thread closed on every run. Its base, the pin and the hints went with the sun and the turn. |
| LN15 | not mine | The style stage's. |
| LN16 | not mine | The style stage's. The story's part: a world of blocks, three places of three hues. |
| LN17 | taken | Done through the harness; two gaps filed as asks, none worked round. |
| LN18 | not mine | The style stage's. |
| LN19 | not mine | The mechanic's drafts. |
| LN20 | not mine | The mechanic's. "Hone" is kept. |
| LN21 | taken | Nothing was asked. Each choice is reported with how to overrule it. |
| LN22 | not mine | The art plan. Section 12 lists the pictures to make. |
| LN23 | not mine | T4's. |
| LN24 | not mine | T4's. |
| LN25 | not mine | T7's. |
| LN26 | not mine | T4's. |
| LN27 | not mine | T5's. |
| LN28 | taken, the story's part | Section 6 is the run layer A1 builds; it says plainly that it is not built. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | taken, the story's part | The intro's three pictures and their lines (section 8). Ask `T2-intro-pictures`. |
| LN34 | taken | Every line written as its speaker would say it; the judges' failed lines said again or cut; a third fewer words. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | taken, the story's part | The ending's panels are written. The content words are A1's. |
| LN41 | taken | The voice page is written and read by the harness's reader. The cold read runs on a built route. |
| LN42 | not mine | A2's. |
| LN43 | taken | An intro stays. Act 1's kinds and numbers are untouched. |
| LN44 | not mine | A3's. Drive Home is left to the mechanic stage. |
| LN45 | taken, the story's part | The King calls ranks up every turn; a harder way shows what it pays. |
| LN46 | taken, the story's part | The run page (6.1); a boss's cell goes straight to its fight. |
| LN47 | taken, the story's part | Three pictured intro screens and a picture at each act's end, no painted words. Painting is G1's. |
| LN48 | taken | The whole round. |
| LN49 | taken | Open items carry `ask` and `band`. |
| LN50 | taken, the story's part | Section 12 names every card, term, place and foe; the rules are untouched. |
| LN51 | not mine | The mechanic's and A3's. |
| LN52 | not mine | The mechanic's and A2's. |
| LN53 | taken, the story's part | Lampstone is put where a player looks (5.3). The rule is the mechanic's and A1's. |
| LN54 | taken, the story's part | The kit takes off only what the keepers do; no floor; dealt and measured. The numbers are A4's. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |

## Done

One story decided and written five ways: the document with its one page, the title and hook in the manifest, the
story as data, the screen marks, and the voice page. The gate is run and its four gates pass. The later stages have by
name the built things of a fight, the light and dark of each place, what is made from what, and every foe kind's heir.

## Open, worst first

1. The shell's own test `packages/shell/test/no-game.test.ts` plants the old title and now fails in the shell's unit
   tests, which `pnpm gfx` runs. It is the harness's file. Ask `T2-title-plant`.
2. The shell's introduction holds lines only, so the three pictured screens cannot be drawn yet. Ask
   `T2-intro-pictures`.

## Left

- The pack, the plan and the client still tell the old story (card and foe names, the kit's strings, the plan's
  promises, the text intro). The stages that follow rename them from section 12.
- `story.seams` lists eight lines on the built pack's seams. The base has them too; the stage that tells the acts
  builds the cutscenes.
- No cold reader has read the lines. The cold read runs on a built route.
- Whether a run that beat no keeper can be won on Hard, and what each keeper's thing takes off in numbers, are A4's.
- The lint's dealer picks at random; the kit's real split waits on A1's layer.
- Rule 9's picture table waits for G1.
- The synthesis's own new names are plain words checked against research.md's list, not searched on the web.
