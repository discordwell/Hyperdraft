# T2 r4 p0, synthesis: the story, decided

Stage T2 (story, cast and world) of `only-skating`, round 4 (the owner's send-back), seat `synthesis`. Lane: gameplay.
Paths are from the lane's root or the run folder.

## What was built

One story, from five drafts and three judges. The base is draft-4, which two judges of three rank first.

| File | What it holds now |
|---|---|
| `docs/yard/only-skating/story/synthesis.md` | The story, decided. It opens with `## On one page`. Section 1 lists eleven places the played story did not hang together and each mend; 13 says what was taken from each draft and dropped; 14 settles the judges' disagreements; 15 lists the choices made here |
| `yard/games/only-skating/bible/story.ts` | The story as data: four acts, 66 scenes, a `gods` table keyed by kind of trick, the strings, the 3 to 4 seam, the fourth boss |
| `docs/yard/only-skating/words/VOICE.md` | The voice page: Scuff and Velvet as women, the four gods, the Receiver, new right and wrong lines, the list |
| `yard/games/only-skating/bible/screens.json` | 13 of the 39 marks said again for Act 4, the four gods and the two endings |
| `docs/yard/only-skating/research/names/searched.json` | 14 new names searched in five sources, each with what the game does with it |
| `yard/games/only-skating/test/story.test.ts` | Brought to round 4: 79 tests, four of them new and six said again |
| `yard/games/only-skating/content/map.ts` | One line: the pack keeps to its three built acts until T4 builds the fourth |
| `yard/games/only-skating/client/test/looked.test.tsx` | One test said again: the gods' answer the client can show (ask `T2-gods-answer`) |

`title` and `hook` in `yard/games/only-skating/game.json` stand: *Only Skating*, and the owner's sentence (LN535).

## The story in short

- **Acts 1 to 3 stand as he played them.** Every scene key stands. Round 3's ending is now Act 3's closing, *One
  Session*: she skates the Deep End.
- **It hangs together.** Velvet sells to whoever is in Scuff's way and says so in Act 2: "I sell to everybody in your
  way, Scuff. You'll come round." The rule that put every debt let go on Velvet is gone. The lord's purchase in Act 3
  comes due: the gods take the one park he hid. Every fight opens on words.
- **Four gods, one a kind of trick:** the Carver (spin), the Scab (grind), the Kick (flip), the Catch (Hands). Each
  boss bought from a different one. Each act has its god, who makes that act's offers.
- **A more sinister bargain.** No offer names a price. The offer is long hands out of the dark. A blessing changes her
  body, one change a god, for as long as she holds it; a debt is a crack in her board.
- **Act 4, *Private Collection*.** The Deep End's old pump room, a Rest, where the last two blessings are offered.
  Then the Last Park. Velvet: "They said they'd let me come down if I brought them you. I'm sorry, love." She falls in
  a turn and stands at 1 health: "I can't fall. I asked them." Hit again, the Receiver stands up out of her shadow, and
  it is the true last boss.
- **Two endings.** *Down at Last*: she lands, an old woman. "I'd forgotten how loud it is." The secret one, *Free and
  Clear*, by the control *Skate with her*: "Look what eight of them did to me." "They only gave me one." "You got off
  easy, Velvet. You can't fall." "I can't land." "So don't land." The gods: "fine. keep her." The kiss, with no words.
  Then the drop ship: "Hold on to something, lads. I don't do landings."
- **Scuff is a woman in her twenties, small and slight, and Velvet is a woman** (LN629). A test holds it.

## What was taken from each draft, and what was dropped

The whole list, with reasons, is `docs/yard/only-skating/story/synthesis.md` section 13. In short:

| Draft | Taken | Dropped |
|---|---|---|
| draft-4 (base) | Acts 1 to 3 as played; Act 4's scenes and most of its lines; Velvet's reason and her deal; the Receiver; the lord's purchase coming due; the Carver's and the Kick's offers; "we've seen that." | Its gods' names; *Footprints*; four lines said for the plan; a god's sign on her body; three ways in |
| draft-3 | The secret ending's three lines, "fine. keep her.", Velvet's go, the pilot's line; *Down at Last* and the first board; drop ships in the intro; the spots' kinds; the drop of the bill | The pool moved to Act 4; changes that fade; one recited line; *Talk to Velvet* |
| draft-1 | The gods' names, shapes and changes; a blessing on her body and a debt in her board; the look of the offer; "Look what eight of them did to me."; *Skate with her*; four of the gods' lines; five ways in; the Huntsman's string | The bill to Velvet; the floor over the pool; a deepening count on her figure; two lines that read a rule out |
| draft-2 | "everybody who got this far said yes."; "now you'll never fall."; Velvet knowing Scuff's name; Bailiffs in the park on every run; the pattern for the bible | Mother Rust; the lord saying where the pool is; `gods/billed`; "salesman" |
| draft-codex | The park's rules for T3; the secret's hint on Act 3's wall; the last silent picture; the list of what the played build never showed | Its rewrite of the lines he played; its four names; "Four of each" for his feat's name |

**Carried from round 3:** the description, the title, the intro, every spine scene of Acts 1 to 3, every pool piece
and optional trick, the parties, the tips, the owner's line, every scene key, and the keys of the offer and refusal
strings. **Dropped from round 3:** the ending's pair chosen by whether a debt was let go (*Other People*, *Still
Skating*); the gods' old offers; "never named, numbered or coloured"; "kid", "young lady" and Velvet as a man; five
picture ways in; the answers to a gift taken keyed by act.

## Where the judges disagreed, and how to overrule

| The question | Decided | To overrule |
|---|---|---|
| Which park the collector hides: the pool, or one past it (rows and buildable against bold) | One past it, so Act 3 stands as played. The rows do not settle it | Build draft-3's Acts 3 and 4; every Act 4 line here goes with either |
| Who pays when a debt is let go (bold against rows and buildable) | Nobody. On the secret run she would carry all eight and be told she got off easy | draft-1's section 3.1 |
| The gods' names (bold for Mercy, Patience, Joy, Hope) | draft-1's skate words | Four strings in `gods` |
| Whether a blessing's change stays (three readings) | It stays while she holds the blessing, one change a god | Tie it to the debt, and cut the first picture of *Free and Clear* |
| The plain ending (buildable against a white-haired Velvet) | She lands old | draft-4's *Footprints* |
| "we've seen that." (buildable: a new event) | The string is in the bible; T3 may leave it unsaid | Cut the string |
| Two hard fights and a sixteenth party (rows: place them) | Offered to T3 with their lines. The pack makes a fight of every `page` line | T3 adds each with its room and foe |
| Scuff's line at the Receiver (rows: her line for Nibs again) | "Put her down. It's me you want." `story.refrains` holds a sentence to once a speaker | Take the default off in the bible's `method` |
| Act 4's page (buildable: one road drawn) | No page, by WORDS rule 8 | Draw a page of two stops |

## The gate and the tests

- `pnpm yard check --stage T2 --game only-skating`: passes. 16 of 17 checks pass, and every gate passes.
  `story.seams` (advisory) fails on the pack alone, as it did before this round: Acts 2 and 3 deal a first fight with
  no page before it (LN547, T4's). The bible's three seams pass, the new 3 to 4 seam among them.
- `yard/games/only-skating/test/`: 33 files, 566 tests pass. The client's own config: 21 files, 207 tests pass. `tsc`
  passes on the game, the client and the client's tests.
- The bible tells 144 lines in 1,152 words; Act 4 is 21 of them, both endings counted.
- The story rules read as findings none: the hints rise by act (1, 2, 3, 5).

## Asks

| Ask | To | What |
|---|---|---|
| `T2-fourth-act` | harness | Core holds three acts. Act 4 needs a fourth, an act of one Rest and one boss with no page, a foe held at 1 health, and a control beside the landing |
| `T2-gods-answer` | graphics | The client reads the answer to a blessing taken by act; the bible answers by its god's kind |

Open from before, unchanged: `T2-client-pins`, `T2-client-follows`, `T2-lane-art`, `T2-close-picture`,
`T2-party-mark`, `T2-tip`, `T7-story-ids`, `T7-home-order`. `T2-ending-by-fact`: its fact is now whether *Skate with
her* was chosen.

## Late notes

Read whole at the start, at each append to the notes and before finishing: 201 rows, LN257 to LN629, unchanged
throughout. 60 are taken, each in the result with how; the rest are other stages'. Every row placed at T2 is taken.

## Done

- One story built from the drafts and the judges, as a document and as data, with the voice page, the screen marks
  and the names.
- The owner's send-back met row by row (synthesis section 11): the story hangs together (LN578), the bargain is more
  sinister in words, look and what it does to her (LN577), each kind has its god (LN624), Act 4 and the secret ending
  are written (LN613, LN614, LN620 to LN622), and both women are women (LN629).
- The gate passes, and the lane's tests pass.

## Open

- No cold reader has read the new lines. My ear is a model's, and I have read the plan.
- Which park the collector hides is not settled by the rows. It is decided here, with the way to overrule it.
- A maker of skateboards trades as Carver. The god's name is kept as a common word; it is one string to change.
- `story.seams` (advisory) still lists the pack's first fights of Acts 2 and 3 (LN547).
- The pack does not play Act 4, and the client shows no answer to a blessing taken, until T3, T4 and T7 go round.
- The opening stash is still told as two things and one wrapped, at the pack's count; LN545's three come in with the
  pack at T3 (LN551).
