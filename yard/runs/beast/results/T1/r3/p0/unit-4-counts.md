# T1 r3 p0, unit-4-counts: how many counts a reference fight keeps, and beast v0.5's beside them

Stage T1 (research) of `beast`, round 3, unit `counts` of the architect's contract (LN188 (3)(d); LN171 to LN175).
The lane is words. Written 2026-12-12.

## What I wrote

- `docs/yard/beast/research/counts.md`: a reader of shape A. Slay the Spire's Ironclad (against Gremlin Nob) and Silent
  (against a Jaw Worm), one fight each, a D4 row a count; Wildfrost, Monster Train and Balatro as the three more games
  (all deckbuilders), and Into the Breach for how a game teaches what it shows; how a new player learns each count and
  the makers' stated reasons; two counts on one thing and the decision each asks (LN174); beast v0.5's fight screen, a
  D4v row a count, read from the tag `beast-v0.5`; the D4s table side by side; 13 questions, `Q-counts-1` to
  `Q-counts-13`; Not reached; 46 references.
- `docs/yard/beast/research/belongs/counts.json`: 10 rows (2 creature names, 2 interfaces, 1 name, 1 name with match
  strings for Balatro's blind, 4 mechanics), owners written as the existing rows write them where a work was listed.

## Runs

| Run | Exit | Read |
|---|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research docs/yard/beast/research/counts.md` | 0 | 158 blocks, 210 citations, nothing listed |
| the same on a scratch copy with an untagged bullet and `[read R999]` planted | 1 | both listed |
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/beast/research` | 0 | 11 files, 301 rows |
| `python3 -B docs/yard/beast/research/entries/entries.py check docs/yard/beast/research/counts.md` | 0 | no SCP entry named |
| `pnpm yard check --stage T1 --game beast` (in the lane's `yard/`) | 0 | `research.tags` pass, examined 1419; it reads `counts.md` only once research.md's table names it (the join's step 2) |

No name is proposed for the game, so `titles.py check` had nothing to check.

## What the reading found

- v0.5 keeps 17 kinds of count at once in a starter fight and 24 with a grown deck; each Slay the Spire fight read
  keeps 13, Balatro 9, Monster Train 8, Wildfrost and Into the Breach 7 (counts.md sections 2, 8).
- Slay the Spire scripts three counts in its first fight (Energy, Block, intent) and tooltips the rest; v0.5 scripts
  none (section 5).
- The reference draws each core mechanic's count where it pays (Poison in the health bar, the exhaust pile only once
  used, Kunai's counter on the relic); v0.5 draws the days, the pot and Hype on the pen's plate (sections 1, 3).
- Every reference pair of counts on one thing differs in when it ends, the size of what it answers, or how it scales;
  the pot answers the bars' question at the same press and does part of Fright's job, and picks its own targets
  (section 6).
- No reference count read pays nothing until one far number; the days pay only at a hundred, rise from a held thing's
  rattle (a cost) or from day cards while someone is held, and their chalk drawing stops changing at ten marks
  (sections 1, 7).
- Hype has the shape of Strength: one way up, named readers, a payoff in numbers already shown (section 7).
- The share count LN189 announces is in hand and checked; section 8 cites its 9.1 for beast's five counts over 32 card
  kinds.

## Carried, dropped

- Carried: round 1's eight readers, references, entries and belongs files are untouched; `counts.md` cites `genre.md`
  for the SCP games' screens and reference-parity section 5 for Slay the Spire's screens, and repeats neither.
- Dropped: nothing of round 1; this unit is new in round 3.

## Hand-off to the join

### Findings
- **Counts at once:** v0.5 17 (starter) and 24 (grown deck) kinds, against 13 (Slay the Spire), 9 (Balatro), 8 (Monster
  Train), 7 (Wildfrost, Into the Breach) [counted: counts.md section 8, D4s].
- **Teaching:** Slay the Spire's first fight scripts Energy, Block and intent in three pages; the rest by keyword boxes
  and hovers; v0.5 by hovers and the play disc's forecast only [read: counts R1, R2; read: beast-v0.5
  yard/games/beast/client/pen.tsx].
- **Where a core count is drawn:** Poison inside the foe's health bar, the exhaust pile only once used, a Shiv relic's
  counter on the relic; v0.5's days, pot and Hype on the pen's plate [read: counts R3, R4, R7].
- **Two counts on one thing (LN174):** each reference pair differs in when it ends, what size it answers, or how it
  scales; the pot answers the bars' question and does Fright's other job [inferred: counts section 6].
- **The days (LN171):** no reference count read waits for one far number; the days rise from a cost and pay only at a
  hundred [inferred: counts sections 1, 7].
- **Hype (LN175):** the shape of Strength [inferred: counts section 7].
- **The makers' reasons:** exact numbers over memory (Mega Crit), clarity over cool ideas and animation over sentences
  (Subset), simplicity and consistent words (Wildfrost), short Joker text and tooltips added after release (Balatro)
  [read: counts R16, R42, R26, R37].
- D4s with v0.5's rows is counts.md section 8; D4v is section 7.

### Questions
- Q-counts-1 (LN172): which counts a first-timer must explain, and which go, merge or wait behind a hover.
- Q-counts-2 (LN172, LN189): at most one or two counts a core mechanic, drawn on the thing it acts on.
- Q-counts-3 (LN171, LN172): which counts the first fight scripts.
- Q-counts-4 (LN171, LN7): what a day does before the hundredth.
- Q-counts-5 (LN171): whether a day marks a choice rather than a bar lost to the rattle.
- Q-counts-6 (LN171): where the days are drawn, and a drawing that changes past ten marks.
- Q-counts-7 (LN171, LN174): the intro's own hundred days beside the door's tally.
- Q-counts-8 (LN173, LN174): the decision the pot asks that the bars do not.
- Q-counts-9 (LN173, LN174): whether the player chooses whom the pot pays.
- Q-counts-10 (LN174): which goes if the pot or the days keep no job of their own.
- Q-counts-11 (LN175): whether new counts keep what made Hype read.
- Q-counts-12 (LN172): push and panic drawn into the nerve bar.
- Q-counts-13 (LN172): whether the dare's numbers, cells and bursts need to be counts at rest.

### For later stages
- T3: the 13 questions; the pot's and the days' jobs beside the bars (section 6) and the count total (section 8).
- A3: each core mechanic adds one or two counts in the reference, drawn where it pays; Hype's shape is the one the owner
  read.
- A4: a reference foe carries health, Block, an intent and its powers; a v0.5 thing carries up to six counts.
- T2: the intro's "ninety-nine days in here" is the hero's own count and shares its word with the door's tally
  (Q-counts-7).

### Not reached
- Monster Train's teaching: tried its wiki's Tutorial page (none) and search API (no page), two maker interviews
  (nothing on it); browser slot free, but no page states it, so the browser was not tried.
- Into the Breach's and Wildfrost's tutorials: no wiki page; Wildfrost's known from a reviewer only; Subset's GDC talk is
  a video.
- Balatro's round panel beyond the money's place: no page lays it out.
- The Ars Technica "War Stories" video on Slay the Spire's interface: a video; Wikipedia and Rock Paper Shotgun stand in.

### Asks filed
- none

## Done and open

**Done:**
- Read the brief, the architect's contract, the late notes to LN189, reference-parity section 5, genre.md section 5,
  synthesis 2.2 to 2.8 and 4, and the tag `beast-v0.5`'s pen, fight, words, statuses, cards, tuning and intro files.
- Read Slay the Spire's decompiled tutorial strings, tip tracker, health bar, exhaust panel, keywords, powers and relic
  counter; its wiki's pages through the API; the makers' interview in Rock Paper Shotgun; Wildfrost's, Monster Train's,
  Balatro's and Into the Breach's wiki pages through their APIs, and their makers' or reviewers' words.
- Wrote `counts.md` and `belongs/counts.json`; every check above passes.

**Open:**
- `counts.md` is read by the gate only once research.md's table names it (the join's step 2).
- Monster Train's teaching, and which counts the Wildfrost, Balatro and Into the Breach tutorials name, are not read.
- Each reference fight is put together from the game's pages and code, not from a screenshot (no picture fetched this
  round, rule 8).
