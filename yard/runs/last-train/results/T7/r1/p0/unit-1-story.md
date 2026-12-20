# T7 r1 p0: unit-1-story

The story unit of the slice of `last-train`, in the graphics lane. It delivers LN275 and LN276: the T2 referee's
findings 1, 2 and 4 to 7 (`run/results/T2/r1/p0/referee.md`). My changes are uncommitted, in three paths:

- `yard/games/last-train/bible/story.ts`
- `yard/games/last-train/test/story.test.ts`
- `docs/yard/last-train/story/synthesis.md`

## What was done

### LN275: who speaks on the rows a run deals

The harness has answered ask `T2-away-span`. A person can be away between two scenes (`Person.away`), and the story
lint's sampler now deals a row's stop after that row's scene, as the core plays it. A pool piece has no last row, so a
run can deal any Act 1 piece on rows 10 and 11, after *The Back Car*.

- **Buck after he is taken (finding 1), by the referee's second way.** Buck's four pool lines go to Clinker: *Pasture
  Due*, *Steer Clear* ("Buck would have laid it straighter."), *The Ramrod* and the Bum Steer's follow-up. *Pasture
  Due* and *Rustlers* no longer name the back car.
- **The Devil before he rides up (finding 2), by the referee's first way.** *Cow Tippers* and *Rodeo Clowns* stand
  from row 7. He keeps his crews' names and puns (LN211), after he has ridden up at row 6.
- **The gate's own rule now holds both.** The cast declares three spans:
  - Buck: from `a1-late` to `a1-boss`.
  - The Devil: from `a1-intro` to `a1-mid`.
  - Bright: from the run's start to `a2-late`.

  A probe put each of them back in a piece while away, and `story.pieces-read-as-intended` failed each time (Buck 97,
  the Devil 252 and Bright 628 of 1000 sampled runs).
- **The tests read the rows as dealt.** The old test "stands no piece on the water towers' row" read `day > 9`, a
  piece's lowest row, so it could not fail on this. Three tests in "the rows a run deals" replace it. They read 1000
  sampled runs. Each one failed on the trunk's `story.ts` with the referee's own counts (*Cow Tippers* 302 and *Rodeo
  Clowns* 160).

### LN276: the slice's words

- **"Boss" (finding 4).** The Devil's hands keep calling him the Boss. It is the cattle trade's word for the owner, and
  an old call for a cow. The chart's key word `chart/key/boss` now says "End of the line". The client's glyph already
  says it, and the chart names each boss. A new test holds that no chart string says Boss.
- **The seven lines (finding 5):**

  | Where | Was | Now |
  |---|---|---|
  | *The Bum Steer, Sorry* | "The Boss paid me scrip to send you wrong. Here's a true one." | Title *A Sorry Steer*. "The Boss paid me scrip to send you the wrong way. Let me tell you the right one." |
  | *The Auditor* | "Every car's a charge, ma'am." | "There's a charge on every car, ma'am." |
  | *The Company Town*, the close | Bright: "Is it over? I've been walking that wheel since the day we came down." | Bright: "Is it over?" |
  | *The Last Offer* | Clinker: "He's not joking any more." | Cut. The picture shows the turn, and Clinker says it once, in the call that follows |
  | *Heelers* | "Heelers! They go for the back wheels, the way they'd go for a cow's heels." | "Heelers! They're going for the back wheels." |
  | `shop/act-3` | "This is my last stop for trade, dear. I don't go any nearer the rim than this." | "Cash only up here, dear. Nobody comes back down to pay." It is true at every Shop stop of Act 3 |
  | *At the Rim* (row 6) | the title | *The Rim in Sight*. Buck says "up there", not "up here" |

- **Four untrue statements in the document (finding 6), now true:**
  - Section 1 now says that no key of the bible carries the title or the hook. The game's id is the base's, and it
    carries the title's two words.
  - Section 15 now says that Act 3's names do not pun yet, and that LN278 gives them pun names at A4.
  - Section 7.1 now says that Buck speaks in no Act 1 pool piece, and why.
  - Section 8 now says that each cutscene is under 50 words, and that the intro, not a cutscene, runs to 59.
- **The synthesis report's statement.** The same claim is in the document's section 14. It now says that one of
  the two jokes keeps its first sentence word for word ("They sent me to Lost and Herd once.").
- **Bob Wire (finding 7).** The fight is renamed *Haywire*, a word of the trade and the hayfield: baling wire, and a
  wire-stringer gone wrong. Key `a2-wire` is unchanged. A web search (2026-12-14) found that several bands use the
  common word, and that no person uses it as a stage name with this spelling.
- **More of the document, made true:**
  - The title is *Last Train* (LN311), in the heading, on the one page and in section 2.
  - CowTrain and CowTrans are named as the world's names (LN304, LN308, LN313).
  - The key's table, the pun table, the names lists and the B5.14-pieces row match the bible.
  - Section 6.2 says that a pool piece can be dealt after a row's scene.
  - The line "printed from it" was not so. It now says that the tables are copied from the bible, and that the
    bible holds where the two differ.

### Lines a page shows that changed

The integrator checks the client's tests against these:

- `shop/act-3`: the Cash Cow's line at an Act 3 Shop (`client/pages.tsx`). Each sentence with her name is 8 and 9
  words, under the twelve a caption holds.
- `chart/key/boss`: "End of the line". No client page reads it today.
- `a3-open`, the seam into Act 3. It is drawn once T5's `content/seams.ts` reaches the trunk. It has three lines now,
  so two pictures: the Devil's two lines, then Daisy's "No.".

No intro line changed. No case name or closing line that the content shows changed: *Rustlers* and *Heelers* keep
their titles and closes. The other changed lines are in scenes that no page on the trunk draws.

## Verification

- `test/story.test.ts`: 33 of 33 pass. The 4 new tests fail on the trunk's `story.ts`.
- `tsc -p games/last-train/tsconfig.json`: clean.
- The game's tests that read the bible (`data`, `pack`, `plan`, `words`, `acts`, `promises`, `story`): 125 of 125
  pass.
- The client's `pages-run`, `art` and `chart` tests: 61 of 62 pass. The one failure is the act seam test. The trunk has
  no seams yet, so `seen.seam` is undefined: one of the architect's known nine.
- `belongs.py check` on `story.ts` and on `synthesis.md`: exit 0.
- Every scene line and title of the bible is in the document, word for word (a scratch check).

## Asks filed

- `T7-voice-names`, to words: the examples in `docs/yard/last-train/words/VOICE.md` still give Bob Wire and the
  key's Boss.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | Buck's four Act 1 pool lines go to Clinker, and no Act 1 piece names the back car | Play *The Back Car* at row 11, the water row | A run can deal any piece on rows 10 and 11. The chart that keeps row 11 for Water is A1's and not built, and the sampler deals pieces there, so row 11 would still fail the gate's rule | Once A1's chart keeps row 11 for Water and the sampler reads it, move `a1-late` to day 11 and give Buck his lines back |
| 2 | *Cow Tippers* and *Rodeo Clowns* stand from row 7, and the Devil keeps their ways in | Give their ways in to Clinker | LN211: the Devil names his own crews, and a name in his mouth is a pun | Set their days back to 2 and 4, and give the two openings to Clinker |
| 3 | The hands keep "the Boss" for him, and the key says "End of the line" | Rename him in the hands' twelve lines | The trade's word and the cow call (B5.22). The client's glyph and chart already avoid the bare word | Change the hands' word and set `chart/key/boss` back |
| 4 | *Bob Wire* becomes *Haywire* | Keep it, and say why | A working performer's stage name (B5.26-send-up). Haywire is a common word | Retitle `a2-wire` |
| 5 | Bright's span is declared too, beyond findings 1 and 2 | Declare only Buck's and the Devil's | Bright speaks in no Act 2 piece. The span keeps it so for free | Remove `away` from `yokemate` |
| 6 | The document's title statements follow LN311 | Leave them, since the referee named only four statements | They had become untrue in a path this unit owns | Revert the heading and section 2 |

## Open

- VOICE.md waits on `T7-voice-names`.
- Act 3's pun names are A4's (LN278). The document now says that they are not there yet.

## Left

- The cold read of the changed lines. It is the integrator's, and it runs last.
- The client's test of the Act 3 seam waits on T5's seams. The seam shows the shorter `a3-open` when it arrives.

## Late notes

I read the file at the start, at each note and before this report: 56 rows, LN209 to LN387, unchanged.

- **Taken:**
  - LN275, LN276: above.
  - LN210: the intro's captions are untouched.
  - LN211: the Devil's crews keep their puns. *Haywire* puns.
  - LN304, LN308, LN311, LN313, LN309: the document's title is the one the owner named (LN311), the world's names
    are CowTrain and CowTrans, and no identifier changed.
- **Not mine:** the rest. They belong to other units or stages, as the result says.
