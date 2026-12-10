# T1 r1 p0, unit-6-comedy: comedy against horror

Unit `comedy` of the architect's plan, stage T1 (research) of `beast`, round 1. The lane is words
(`yard-trunk-lanes/words`). Paths written, from the lane's root:

- `docs/yard/beast/research/comedy.md`: the reader. 52 findings in six sections, 53 references.
- `docs/yard/beast/research/belongs/comedy.json`: 44 rows of what belongs to one work.

Notes: `run/notes/T1-r1p0-unit-6-comedy.md`. No code, so no test. No defect found.

## The gate, for this unit's part

- **Every claim tagged.** `python3 tools/tags.py comedy.md` lists nothing (exit 0): no untagged block, no
  unresolved citation, no address. A planted untagged bullet and a citation to a missing row in a copy of the
  file were both listed, so the check reads this file.
- **Belongs.** `python3 tools/belongs.py lint` passes over all five files then present (capture, comedy, format,
  genre, house; 201 rows). The Ghostbusters and Cult of the Lamb rows use `capture`'s owner strings, and the
  Squid Game and Dungeon Crawler Carl names are left to `format`, which lists them.
- **The seeded lines.** `belongs.py check` on comedy.md's five seeded lines (F51) finds no hit.
- **Populations.** Each figure gives what was counted and where: the 27-work table (F17), Jimbo's 18 lines and
  the Hypnos page's 45 topic groups (F49), the shot counts and jump-scare rate as their authors counted them
  (F11, F12), and the test-screening score as the director gave it (F35).
- **40 references** belong to `look`, not this unit.

## What the brief asked, and where it is

| Asked | Where in comedy.md |
|---|---|
| Incongruity, benign violation, relief, and horror and humour in the philosophy of art, from the papers or publishers' pages | §1: Kant, Spencer, Bergson and Freud from full texts; McGraw and Warren (three papers) and Andersen et al. from abstracts; Hye-Knudsen et al. 2024 in full; Carroll from the publisher's summary only (Not reached) |
| Works that set a cheerful format over horror, each read for who plays it straight, where the dread sits and where the laugh lands | §2: 27 works in one table and F17 to F42, by the brief's groups |
| The devices, each with a work that uses it | §3: eleven devices |
| Where it fails, and LN12 (4) as a test a line can be held to | §4: F44 to F47, and the five-part line test F48 |
| Where comedy lives in a card game, with lines held to WORDS.md | §5: seven places, two counts (F49), five seeded lines and one failing line (F51, F52) |
| Belongs rows for each work's characters, creatures and lines | `belongs/comedy.json` |

## Hand-off to the join

### Findings

- **The frame decides fear or laughter**: humour needs a violation that also seems benign, and distance makes it
  so [read: comedy R5, comedy R7, comedy R9]. The same Frankenstein make-up scared in a horror film and amused in a
  comedy that kept the monster in long shots: 8% close shots against 34% [read: comedy R9].
- **The laugh needs the dread's weight**: laughter is a descent from a great thing to a small one, and enjoyment
  of fear runs on an inverted U [read: comedy R2, comedy R10]. A joke that empties the horror has nothing to drop
  from [inferred: comedy R2, comedy R10].
- **The Beast's stance is Freud's humour**: the ego refusing to be hurt, treating the dangerous world as
  "Child's play" [read: comedy R4]. That is LN12 (4) in one sentence [inferred: comedy R4, comedy R53].
- **Most works give the bright voice to the threat or an institution**: threat 8, institution 8, format 4, hero
  7, of 27; the hero is also a monster in 2 [counted: comedy.md §2's judged column]. The Beast puts the threat's
  bright voice in a monster hero's mouth, so the place must play the straight man [inferred: comedy F17, F43].
- **The cage is the benign frame**: catching, not killing, gives the alternative norm that makes a violation
  funny, and Ghostbusters' director said catching gives "a sense that you can control this" [read: comedy R5,
  comedy R27; inferred: comedy R53].
- **The failures are measured**: Little Shop of Horrors scored 13 against a needed 55 when its loved leads died
  [read: comedy R30]; the Five Nights at Freddy's film was "decidedly unscary" [read: comedy R41]; GLaDOS bored
  testers when she insulted them without power [read: comedy R20].
- **Hosts joke in their game's own words**: 13 of Balatro's 18 win and loss lines use card or gambling words
  [counted: comedy R49]. The Beast's two vocabularies are containment and the challenge video [inferred: comedy
  R53].

### Frames

- **The Hundred-Day Wing.** Want: every cell on the Site full, each for a hundred days, the count on screen.
  Place: a Site in full breach, dark corridors where the things that kill guards are loose. Joke: he treats each
  catch as a challenge video, and the things are frightened of him. [inferred: comedy F2, F5, F39, F51; comedy
  R53]
- **The office is the straight man.** Want: to lock up the Foundation too, starting with its forms. Place: the
  Foundation's offices, which run horror like a business. Joke: the Beast follows its procedures more eagerly
  than its staff, and uses them on the staff. [inferred: comedy F4, F38, F39, F43; comedy R53]

### For later stages

- T2 | The Beast is the bright voice and the place is the straight man; no laugh is owed after each scare
  (comedy F17, F43, F46). Hold lines to the line test F48.
- T3 | A caged thing stays dangerous and can break out (jack-in-the-box, snowball; F5, F44). Copy checks:
  Content Warning's views quota, Inscryption's camera-made death card, The Cabin in the Woods' release of every
  cage at once (belongs `comedy-34`, `comedy-38`, `comedy-28`).
- T4 | Plain names; the intent icon carries the joke; host lines from containment and challenge-video words
  (F49, §5).
- T6 | Comic shots far and dread close (F11); mascot cheer alone reads as horror (F18).
- W1 | Rules text plain; none of the Beast's jokes as rules text.

### Forks

- Who plays the straight man: the SCP file's clinical voice, a Foundation announcer, or pictures alone. What
  settles it: T2's judges reading a slice of each aloud.
- How often the Beast talks: often, like GLaDOS, or only at the loss and win, like Hypnos and Jimbo. What
  settles it: the screen budgets (WORDS rule 6) and the owner at stop 1.
- Card or catch names in the challenge-video title style, or plain names. What settles it: `format`'s belongs
  list and the cold read.
- Whether the SCPs fear the Beast (the inversion, F39) or ignore him. What settles it: T2's frames.

### Disagreements

- none

### Not reached

- Noël Carroll, "Horror and Humor", full text: tried its JSTOR page (failed to load), PhilPapers (403), and the
  Internet Archive's lending copy (search refused); the browser was not tried, because the text needs a library
  login. Only the Cambridge Core summary was read.
- McAndrew and Koehnke, "On the nature of creepiness": tried the publisher's page (403) and OpenAlex's API (no
  abstract); the browser was not tried. Not used.
- Steam review counts for Content Warning and Lethal Company: `appreviews` with explicit parameters redirected to
  the store's front page, twice. No claim here needs them.
- English Wikipedia's "Mascot horror" redirects to Wiktionary; the games were read on their own pages.

### Asks filed

- none

## Late notes

As `run/late-notes.md` stood at my last read (LN6 to LN12):

- LN6 taken: the Beast as a caging SCP is the frame of §1's F16, the frames and the line test.
- LN7 taken: the hundred-day count is a seeded line (F51) and the first frame. `format` records it as the
  owner's example.
- LN8 taken: "lock everything" drives the breach devices (F5, F33, F38) and the second frame.
- LN9 taken: §5 places the comedy in a card roguelike.
- LN10 taken: host lines come from the challenge video's vocabulary (F49). No seeded line uses the real man's
  phrases.
- LN11 taken: the whole reader.
- LN12 taken: (1) no real name or catchphrase in any seeded line, and F52 names that failure; (3) the cage as the
  benign frame (F16); (4) the line test F48. Part (2), the licence, is `licence`'s.

## What was done and what is open

**Done:** `comedy.md` and `belongs/comedy.json`, with tags.py and belongs.py lint passing.

**Open:**
- F17's count rests on one reader's judged column (whose the bright voice is). A second reader could
  disagree on a few rows.
- Carroll's full argument was not read (above).
