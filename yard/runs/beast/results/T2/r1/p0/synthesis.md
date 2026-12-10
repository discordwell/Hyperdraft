# T2 r1 p0 synthesis: one story from five drafts and three judges

The story is decided and written as data. The stage's gate passes: `pnpm yard check --stage T2 --game beast`, 14 of
14, the four gates among them. Everything is in the gameplay lane (branch `yard/beast/T2`), uncommitted, for the
stage's end.

## What was written

| File | What it is |
|---|---|
| `docs/yard/beast/story/synthesis.md` | The story, opening with `## On one page`; 15 sections |
| `yard/games/beast/game.json` | `title`: *Everybody Back In*; `hook`: one sentence, beside it |
| `yard/games/beast/bible/story.ts` | The story as data: 7 people, 17 facts, 28 spine scenes, 37 pool pieces, 2 seams, 2 objects, the loss |
| `yard/games/beast/bible/screens.json` | 15 marks, one a line of the reference's table (6 ours, 9 changed). The research keeps no second table |
| `docs/yard/beast/words/VOICE.md` | How its people talk, with right and wrong lines, and `## Period and trade` with 9 words |
| `yard/games/beast/test/story.test.ts` | 5 tests: no key carries a word of the title or a cast member's name; the hook is one sentence in the manifest; the loss is story text in the bible |

## The story, in short

- **Hook.** "Every monster in the Site breaks out, you included, and you'd rather lock every one of them back up,
  guards and all, than walk out the open door."
- **Villain.** The Porter: a small, polite old man. Anything that locks opens for him. He holds a door and goes last,
  unless he is told "after you".
- **The run.** The Beast's cell has no lock, and he is on day ninety-nine of a hundred. The Porter holds his door:
  "After you." The Beast says "No, no. After you.", and the Porter goes first, up through the Site. Act 1: the
  Counting Man, on the Beast's own block. Act 2: the Director, who is opening the way out so her staff can go home.
  Act 3: the Porter at the front gate.
- **The ending.** The Beast shuts the gate from the inside, walks the Porter back down, holds his own cell door and
  says "After you." The Porter steps in. The Beast follows and sits. The Porter holds the door for him: "After you."
  "Oh, I'm not going anywhere." "He is still waiting." "Day one."
- **What it costs.** A door walked past is at the gate at the end. The rule that cages the staff takes Ruth, and the
  Beast shuts her in himself. The Director's key turns before he reaches her. The only thing that holds the Porter
  is the Beast staying in his cell.

## What came from each draft

| Draft | Taken | Dropped, and why |
|---|---|---|
| draft-1 | The ending (the hero locked in with the villain, by choice). The chalk as the hook's object. The Counting Man and his fight's lines. What is left open goes up ahead and is the last fight. No kit. The key that turns whatever the player does. The fire door. Kinds grown by act | "The Doorman": an entry's title (confirmed: entry 303). The key turning after the fight: it made Act 2's reason false. Every door open at once: the board does not bring leads that way. Dr. Lund's briefings |
| draft-2 | The title and the hook. The run going up to a gate shut from the inside. Appendix B as the bible's form. The Beast on the speakers. *First One Out*, *The Queue*. His page's class crossed out at each seam, one line kept | The kit. The door that is safe to shut. The Director's lie and signed order. Three of four lines that explain a word. The adjacency map |
| draft-3 | Ruth, the book, the cell with no lock, the rule and its three uses, Nan, Gus, the cell he opens, the loss with a lock, the run layer on the board as built | Act 2 as written (a friend in the villain's cell is spent). The Director as villain. The kit. The nesting dolls (entry 707's title and subject) |
| draft-4 | "No, no. After you." and "He can't say no to that." The Porter's look. Hollis's arc, given to Gus. The stake said by the one who lives on that street. *The Tenant*, the kennels, "They do now." | The ring and the tower. "The Bellhop". The kit of keys. "Nothing he has locked comes open again", which binds T3. An ally who walks out at the end |
| draft-codex | The cage as a prize. A Director who saves her own people at strangers' cost. The thing that asks for the padded cell. The rule that no ending claims a catch the run did not make. The dated comment for LN7 | The freight yard. The hundred days as a sign. Small pools |

## Where the judges disagreed, and what I decided

Each judge put a different draft first: judge-rows draft-2, judge-buildable draft-3, judge-bold draft-1. I took no one
draft as the base. Three drafts had reached the same villain blind, so the story is built on him.

| On | Decided | Why | To overrule |
|---|---|---|---|
| A kit (rows and buildable: keep; bold: none) | None. Default 6 is dropped in the bible | What the run walked past is the last fight. It is built today (a cold lead's flag, an enemy slot behind a flag) and it carries a price. A kit that took the Porter's doors off would pay thoroughness twice | Set `collectible` to draft-2's rule (one fixed piece, two elites, one piece carried from Act 2), take default 6, run `story.collectible` |
| The run layer (rows: draft-2's doors; buildable: the board; bold: draft-1's rule) | The board as built, drawn as a floor's fire plan. A door walked past is at the gate. No safe shut door | Nothing waits on the engine, and the cost stays sharp | A1 shows every door at once, or adds the shut door |
| The Director's key (rows: drop; bold: keep) | It turns in Act 2's late scene, before the fight | The gate opens on every run, and the reason read before the fight is true | Let a fast Act 2 keep the gate shut and write Act 3's opening twice |
| draft-3's Act 2 (all three: spent) | The rule takes Ruth, and the Beast cages her himself; he lets her out to read the rule to the Director | judge-bold's fix: the cell is his own, so the beat costs him and is no rescue | Cut four lines; she reads the rule from beside him |
| An ally left out of the cells (bold: softened) | Ruth is caged in Act 2 and let out. At the end she is inside the shut gate, with the trays | "She's got the book" is the Beast's own exemption, said on the spine in Act 1 | In the ending Ruth takes the cell next to Nan's |
| Whether a hold can break (rows: leave it; bold: it can) | Left to T3. No line promises either | L13-story | T3 decides |
| Refrains (buildable: keep them, drop default 12) | Four kept; default 12 dropped with its reason | They are the run's first and last words, the rule used twice, the title's words, and the white room's echo | Take default 12; the rule lists five sentences to reword |

## Lines no judge has read

These are new in the synthesis, so only I have read them aloud, and I have read the plans:

- Nan: "That was the Porter at your door. Never tell him to go first." The Beast: "I told him to go first."
- The Director: "The shelters are shut, and they stay shut. If you are not in one, I'm sorry." "I have two hundred
  people in the shelters, and I'm taking them home." "And everything else walks out behind them." "The junior with the
  binder has been near the Beast all night. She is off my staff. Hold her." "Stand aside. My people are going home."
  "You can't hold me. I'm the Director."
- The Porter: "I'll hold the gate for them myself, Director. But I can't lift a shutter. That takes your key."
- Ruth: "She shut the shelter with me outside it. Move over." "The Counting Man. Do not hide from it." "I've been
  hiding behind you all night." "Six years, and she doesn't know my name." "You didn't mean that." "It's your book,
  Director."
- The Beast: "Nobody puts Ruth in a cell but me." "It's a very nice cell. It's next to Nan's." "Gus! There's a cell
  free next to mine." "Gladly."
- The narration of the call, the midpoint's lockers, Act 2's late scene and the ending's first and third panels.

## Checked

- **The gate.** 14 of 14 pass: `parity.screen-list`, `story.dates-agree`, `story.pieces-read-as-intended` and
  `story.spine-must` (gates), and the ten advisory checks. 53 cases with ways in and out; 65 scenes over 1,000 sampled
  runs; 17 facts every run must see.
- **Three faults planted, each found**, from a scratch script: a day-2 piece naming Gus (`story.named-before-introduced`,
  475 of 1,000 runs); the rule stated only in a pool piece (`story.must-off-spine`); "chalk" where the chalk is not
  carried (`story.hook-coincidence`).
- **The game's tests.** `yard/games/beast/test`: 8 of 8 pass (the new 5 and the pack's 3). `tsc` on the game's
  project is clean.
- **Names.** `belongs.py check` and `entries.py check` exit 0 on the six files. The wiki's entry titles were fetched
  by hand (series 1 to 10 and the joke list, 10,420 titled entries) and every kept name matched against them: no
  kept name is an entry's whole title.
- **The synthesis against the bible.** All 225 of the bible's strings are in the synthesis word for word.
- **The stop page's head** reads the title, the hook, the villain (name, want, "After you.") and 25 lines of the one
  page. The voice page reads as a sentence and nine words.

## Late notes

LN6 to LN14, nine rows, read at the start, at each append to my notes and before finishing; unchanged throughout.

| Row | | How |
|---|---|---|
| LN6 | taken | The player is the Beast, an anomaly the Site keeps, who puts everything in a cell |
| LN7 | taken | His own count in chalk, ninety-nine to day one. The dated comment is at the head of the bible; T3 builds the example first as given |
| LN8 | taken | The way out is turned down three times; guards, staff and the Director end behind a mark; the gate is shut from the inside |
| LN9 | taken | The challenge video's host inside a Foundation site in breach |
| LN10 | taken | Section 12's table places seven formats for A3 |
| LN11 | taken | The Site plays straight; only the Beast's lines joke; the voice page says so |
| LN12 | taken | No real name, brand or entry; the names checks; every fight ends in a cage and the villain in a cell; horror the place, comedy his eye. Its placing is T3's, and nothing here closes it for T3 |
| LN13 | not mine | The mechanic drafts' routes: T3 |
| LN14 | not mine | The mechanic module's scales member: T4 |

## Asks filed

- `T2-intro-pictures`, to the harness: the introduction is three pictures, and the shell's holds lines only.
- `T2-census-holders`, to the harness: LN8 and LN11 are pending on T2 for censuses no seat writes.
- `T2-entry-titles` (judge-buildable's, open) still stands: no check holds a name to the wiki's entry titles.

## Done

- One story built from the five drafts and the three judges, with what came from each and where I overruled a judge.
- The manifest's title and hook, the bible, the screen marks, the voice page and a test of the names.
- The gate run and passing; the names checked three ways.

## Open

- The introduction's pictures wait on the shell (`T2-intro-pictures`).
- Names are held to the wiki's titles only by hand (`T2-entry-titles`).
- LN8 and LN11 have no check to hold them (`T2-census-holders`).
- No story check proves that two routes meet two last fights, now that there is no kit. The fights lab can, at A4.

## Not done

- No cold read by seated readers. The first is T7's.
- No new web search of the title: draft-2's and draft-4's searches agree, and I added only the wiki's titles.
- The bible's table of pictures is empty until G1.
- The whole-game loop was not run: it is the integrator's.
- Nothing is committed. `pnpm yard check` left `yard/runs/beast/verdicts/T2.json` in the lane, untracked.
