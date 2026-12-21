# T2 r4 p0, draft-3: report

Stage T2 (story, cast and world) of `only-skating`, round 4, one blind draft. Written 2026-12-19. Paths are from the
gameplay lane's root or the run folder.

## 1. What was done

- **The draft:** `docs/yard/only-skating/story/draft-3.md`, the whole story, written from the owner's send-back
  (LN577, LN578, LN613, LN614, LN620 to LN622, LN624) and LN629, against the trunk's story as round 3 left it
  (`docs/yard/only-skating/story/synthesis.md`, `yard/games/only-skating/bible/story.ts`). It replaces this seat's
  round 2 draft in the same file (round 2's text is in git at ff5292b1f). No other file in the lane was written: no
  bible, test, research file or code.
- **Notes:** `run/notes/T2-r4p0-draft-3.md`.

The story in five lines:

1. The description, the title, the intro's words, the call, the cast, the parties and Acts 1 and 2 stand.
2. Eight places where the story did not hang together are mended (draft section 0). The largest: Lord Alabaster no
   longer threatens to fill his own best piece with sand. He hides the Deep End (LN613), and Act 3's boss fight moves
   to the stair down to it.
3. Four dark gods of the game's own, one for each kind of trick (LN624): the Thresher (spin), the Rust (grind), the
   Thrill (flip) and the Puppeteer (Hands). Each staked one boss through Velvet, and each changes Scuff in its own way
   while she owes it (LN577).
4. Act 4, *The Deep End*: a squat at the foot of the stair (the Rest, where the last two blessings are offered), then
   the pool. Velvet, a woman held up by the Puppeteer's thing, goes down in a turn but cannot fall. Hit again, the
   Puppeteer's Hand comes out, and that is the true last boss (LN614, LN620).
5. Two endings. *Down at Last*: the Hand beaten, Velvet drops, old, and rolls on her first board. *Free and Clear*, the
   secret one: with all eight blessings free and clear and the 8x4 landed, Scuff talks to her instead. Velvet keeps the
   gift, skates the air without landing (LN580), they kiss, and she flies a drop ship carrying the Unbending: "Hold on
   to something, lads. I don't do landings." (LN622).

## 2. Checks run

| Check | Result |
|---|---|
| `pnpm yard check --stage T2 --game only-skating`, in the lane | 16 of 17 pass, and all five gates. `story.seams` (advisory) fails on the pack, as at round 3. The gate reads the bible, which this draft does not change, so this is the base's reading |
| `belongs.py check` over the draft | Only founder-19 twice: the research parity table's own row names (Create-A-Skater, Create-A-Park), as in round 3's synthesis. Two other hits, a quoted "Trazyn" and a research row id, were taken out of the text |
| `names.py search` for every new name | 24 names searched on 2026-12-19, in a copy of the research folder in the seat's scratch (section 3) |
| Every new line read aloud against `docs/yard/harness/WORDS.md` and the voice page's five rules | Done by the writer, who is no cold reader. Four lines were changed on that reading: the gods' first offer (three short sentences made two), the Huntsman's and the Lantern Men's ways in (three fights said "hold still"), and Scuff's line in the secret ending |

The base already fails one advisory: `story.seams` lists Acts 2 and 3 dealing a fight straight after their opening.
The draft's fork of first fights on row 1 (LN547) is the story's half of that mend; the pack's is T4's.

## 3. Names searched

Searched with `yard/tools/research/names.py search` against a scratch copy of `docs/yard/only-skating/research`, so
a draft does not write the research's shared `names/searched.json`. The synthesis records the names it keeps there,
with `names.py taken`; until it does, `research.names-searched` (a gate) will fail on any of them the bible holds.

| Name | Found | Verdict |
|---|---|---|
| Never Ends Well (title) | Two books with it in longer titles (2016, 2018); three recordings | Offered, not taken |
| Free and Clear (title; the secret ending) | A term of law; about twenty books; a television episode; recordings | Offered as a title, not taken; kept as the secret ending's title |
| the Thresher | A submarine, a shark, a van Gogh painting, a 1946 novel, songs | Kept: a plain word, no god of one work |
| the Rust | A programming language, a fungus, a 2021 film, many records; a survival game is titled Rust | Kept: a plain word, no god of one work |
| the Thrill | Films, songs, a comic, a boxing game | Kept |
| the Puppeteer | A 2023 game, a 1989 film, a play by Schnitzler, episodes; MusicBrainz did not answer | Kept: many works, none a god |
| the Puppeteer's Hand | Nothing | Kept |
| The Dome's Door, Not on Show, The Last Rest, She Can't Fall, Velvet's Old Board, Mind the Walls, Wrights at the Rail, Lanterns on the Front, Down at Last | Nothing, or one recording or a 1918 pamphlet; MusicBrainz did not answer for Mind the Walls | Kept as scene titles |
| Talk to Her | A 2002 film by Almodóvar, books, songs | Renamed: the control says Talk to Velvet |
| Talk to Velvet | Nothing | Kept |
| Emperor's Own Groove | Nothing in the five | The owner's (LN611). One word off a 2000 animated film's title, *The Emperor's New Groove*; kept as his |
| Hat Trick | A sporting word; many works | The owner's (LN611) |
| The Last Squat, The Stair Down, The Door at the Bottom | Nothing | Searched, not used |

"Please Keep Off" (now Act 3's name) was searched in round 2. The Lantern Men, The Kitchen Hands and The Unbending,
Kept were searched in round 3.

## 4. What was carried, changed and dropped

Draft section 13 lists it in full. In short:

- **Carried:** the description, the title, the frame, the intro's words, the call, the cast and their wants, the
  fifteen parties, Acts 1 and 2 whole, Act 3's opening, home and pool, the zine, the opening stash, the four zine notes,
  the owner's line and the gods' lower case, the optional tricks and their pay, the loss by act, the screen list, the
  cut order, no kit. The owner did not fault these, so they stand.
- **Changed:** Velvet a woman and Scuff grown (LN629); the gods four (LN624) and more sinister (LN577); the Deep End
  moved to Act 4 (LN613); Act 3's midpoint, late scene, boss and closing; the endings; the Huntsman, the knights and the
  Wrights' robes (LN553); the first fights a fork (LN547); the tips by reach (LN549).
- **Added:** Act 4; the Lantern Men; *The Kitchen Hands* and *The Unbending, Kept* (LN552); what a blessing does to
  her; each spot's kinds (LN616); drop ships in the intro's sky, so the secret ending's ship has been seen.
- **Dropped:** the sand; the gods billing Velvet for Scuff's debts (*Other People*), which nothing in the story gave a
  reason for; *Still Skating*; the ending chosen by "any debt let go".

## 5. Decided here

Draft section 14 gives each with its alternative, evidence and how to overrule it. The ones the owner would most
likely have been asked:

- **Act 4 comes after Act 3 on every winning run.** He said "You normally can get to Act 4." Read as written; the
  secret is the ending. If he meant "can't", Act 4 needs a gate and Act 3 an ending of its own.
- **The Deep End is the park the lord hides.** The hook's pool stays the last place, and the sand goes.
- **The gods' names:** the Thresher, the Rust, the Thrill, the Puppeteer, as the zine's old skaters named them.
- **The thing in Velvet is the Puppeteer's Hand,** since Hands gives the Grip that stops a wipe-out (LN624), and
  "never fall" is that gift at its end.
- **A debt let go leaves the blessing hers,** "free and clear" (LN621). The mechanic is T3's.
- **The secret control says Talk to Velvet,** not "Talk to her", a film's title.

## 6. Late notes

Read at the start, at each notes append and before finishing; the file ended at LN629 each time. Every row is listed
in the result, taken or not mine. Rows placed at another stage that the story only reflects are marked taken where the
draft writes the story's side of them, with that side named.

## 7. Done, and open

**Done:** the whole story in one draft, with the hook, the title and its two checked alternatives, the villain and why
each of five bosses must fall, the cast, four places, the run between fights, the spine and pool of four acts with four
sample runs, the intro, three seams, the last fight, two endings, the loss, the strings, the screen list against both
parity tables, the names checked, the owner's rows, and the hand-offs to T3, T4 and A1, T6 and G1, and T7.

**Open:**

- The new names are searched in scratch only; the synthesis records those it keeps in
  `docs/yard/only-skating/research/names/searched.json`.
- The bible, `bible/screens.json`, `test/story.test.ts` and `bible/owner-words.json` still hold round 3's three-act
  story. The synthesis writes them from whichever drafts it takes.
- The voice page (`docs/yard/only-skating/words/VOICE.md`) still calls Scuff a kid and Velvet he, and its list holds
  "bowl" and "ledge" (LN554). The synthesis writes it.
- No cold reader has read the new lines.
