# T2 r2 p0, judge-buildable: the five drafts, through one lens

Lens: can it be built in this engine and proved by its checks. Written 2026-12-19. Line numbers are lines of each
draft's file in `docs/yard/only-skating/story/` in the gameplay lane. I changed no code and filed no ask.

## The ranking

1. **draft-2.** Nothing new to model or draw, the bible's own keys, and the only home scene that reads whichever way
   the engine orders it with the stash.
2. **draft-1.** The nearest to `bible/story.ts` field for field, every way in a single line. It adds a party and three
   figures.
3. **draft-4.** Sits on the built bible like draft-2, and names the one seam fault the content has. One new machine to
   model, and several things said twice.
4. **draft-3.** The least text to place and the last boss as built. A rule in a line, a string path the last referee
   faulted, and most ways in and out moved into pictures nothing draws.
5. **draft-codex.** No new figure and the fewest strings, but the most that the engine does not do, and no keys.

The gap between the first three is small. All five keep the frame, the cast, the three places and the scene order,
so each sits on the bible the trunk holds. The lens reads what each adds, what each leans on, and what each says
that the screen cannot show.

## First: a row that came in after the drafts

LN534, LN543 and LN535 were added at 16:35Z, after every draft was written. LN535: the description, on the title, the
page and the shelf, is exactly "In the grim darkness of the far future, there is only skating".

- **No draft holds it.** Every hook in the round is replaced: draft-1 lines 66 to 67, draft-2 lines 67 to 69,
  draft-3 lines 58 to 60, draft-4 lines 51 to 52, draft-codex line 6. Drafts 1, 2 and 3 are the fault LN534 names: a
  sentence that fits every party in.
- **All five say the opposite.** Each says no screen says that sentence: draft-1 lines 289 to 290, draft-2 line 282,
  draft-3 line 260, draft-4 lines 268 to 269, draft-codex lines 24 and 370. Those lines go.
- **It fails a check as the research stands.** I put the sentence alone in a scratch file and ran
  `python3 -B yard/tools/research/belongs.py check --dir docs/yard/only-skating/research` on it. Exit 1, row
  `grimdark-3`, on "grim darkness of the far future". So `research.names-list` lists the owner's own description at
  this stage, and `research.names` fails on it at F6. The row is the research's, and so is `belongs/own.txt`, which
  holds his "grim dark far future" already. The synthesis files the ask to `words`: his sentence in `own.txt`, or the
  row's match narrowed.
- **To build:** `hook` in `game.json` is his sentence to the letter, with a dated comment (WORDS rule 10), and
  `bible/owner-words.json` gains it. The sweep is draft-codex line 26's list: the manifest, the title screen, the
  intro's goal copy, the wiki's opening, the stop page (`B5.17-hook-swept`).

## The lines, read aloud first

I read every player line of the five aloud. In every draft the lines are ones a person would say. None ranks below
another on that. The failures are few, and each is under its draft with what a person would say.

One line fails in three drafts. Tolley, as she leaves the flyover: "Is the spinning difficult, miss?" (draft-1 line
609; draft-2 line 491 and draft-4 line 481 word it "Is it hard, the spinning?"). A run with no spin in its deck never
spun. He would say: "Is that hard, miss?"

## What the engine and the pack hold now

Read in the lane at its head: `yard/packages/core/src/content.ts`, `yard/packages/lint/src/story/`,
`yard/games/only-skating/content/` and `bible/story.ts`. Sizes (S) are my reading.

| A draft wants | The engine or the pack has | Cost |
|---|---|---|
| A line as a fight opens | `CaseDef.opening`, one line; the pack leaves it empty | fill one field a fight |
| Two or three lines as a fight opens | one line | cut to one |
| Scuff's last word as a fight closes | `CaseDef.told`, said in the log | built |
| A foe's last word | `told` is a bare string, and the pack fills it only for Scuff | pack S |
| A picture as a fight opens or closes | no slot. The look is code this round, a spot an act, not a fight (LN526, LN527) | an ask to graphics each, or nothing shows |
| A spine scene of two or three pictures | the pack draws one picture a scene, its lines two at a time | pack S, and one code-drawn panel each |
| The home's talk before the stash | `firstChoice` at the first fight's rewards, the scene after it | ask `T7-home-order`, open |
| A page before an act's first fight | the content deals the first fights straight after the opening | pack S; `story.seams` fails on it today |
| A picture by a fact of the run | `EndingSlot.when` reads run flags; no module sets one | ask `T2-ending-by-fact`, open |
| A tip taken next or lost; a fight dealt only on a tip | `MapRules.follows` has no condition and no expiry | ask `T2-tip`, open |
| An optional trick met by a landed line | a `SymbolsGoal` only | ask `T3-line-goal`, open |
| A person away for a span | `Person.away` | none |
| A shop, rest or stash line | bible strings no file of the pack reads | pack S each, or cut |
| Another party, or a named hard foe | a module foe, and a figure drawn in code in three poses | module and art |

**The gate, run on the lane's base** (`pnpm yard check --stage T2 --game only-skating`): 15 of 17 pass.

- `research.names-searched`, a gate, fails: 96 of the bible's 104 names were never searched. Whichever draft wins,
  the synthesis runs `names.py search` over every name the bible keeps. Drafts 1, 2 and 4 each searched their names
  into a scratch copy of the research's file, to take.
- `story.seams`, advisory, fails on the content only. The bible's seams pass.
- The base's bible passes every story check, with hints 1, 2 and 3 by act. A draft that keeps its scene keys, slots,
  groups and follow-ups and swaps the lines passes again.

**A picture is not a passage yet.** `story.pieces-read-as-intended` passes a close with no words "where its picture
carries it". The pack shows a close only where Scuff says it, and nothing draws a picture as a fight ends. So each
picture way out below is a promise to graphics, not a built thing. Ways out that are pictures: draft-2, 28 of 41
fights; draft-1, 27 of 44; draft-4, 35 of 43 by its own count; draft-3, 42 of 43; draft-codex, all of them.

## 1. draft-2

**Take.**

- **Act 1's home says nothing about the stash** (lines 361 to 363). It reads right in either order, so it does not
  wait on `T7-home-order`. No other draft does this.
- **The gods' own line at the first stash** (line 698). The offer already reads a string by path.
- **Two pieces that stand become hard fights** (lines 487, 529, 494 to 495, 532 to 533). No new figure, no new name to
  search.
- **The stops with the engine's kind beside each** (lines 321 to 328).
- **The control says Map** (lines 312 to 313).
- **The Bailiffs' piece reads the same whether she owes or not** (lines 527, 533 to 534). One opening, no condition.
- **Section 8** (lines 584 to 595): what the story asks of the mechanic and nothing it sets. Lines 590 to 591 give
  "Ultimate" no line before the screen has shown one.
- **The Overdue** (line 486), with its search done.
- Lines to keep: 421 ("That's balance, kid."), 464 ("That'll be Velvet. He keeps to the duckboards."), 425 ("Shut it
  before the men see."), 505 ("Please try to be more like him."), 506 ("Fill it in."), 666 ("We let you off, so we
  took it out of him.").

**Drop, or change.**

- **Ways in of two or three lines** (lines 444, 449, 482, 483, 484, 491, 523, 526). The slot holds one. Keep the first
  speaker's line.
- **"Stands on the next row of this road"** (lines 446, 489). The map promises no such place. Keep the tip and what
  ask `T2-tip` gives if declined: a little coin.
- **The five stash notes, the rest note and the three shop lines** (lines 697, 708 to 715). No file of the pack reads
  them. Cut the notes, as draft-3 does at lines 769 to 770, or count a reader for each.
- **The closing *Through the Gate*** (lines 625 to 628) shows trenches and the gate steps. `story.seams` wants the
  closing to bring the fallen boss. Open it on the wagon on its side, as draft-codex line 245 does.
- Line 421, Velvet: "They're fair. They always collect later, unless you land something big enough to impress them. A
  seven-twenty would do it." He would say draft-1's line 467: "They'll want paying back. Land something big, like a
  seven-twenty, and they might let you off."
- Line 506, Velvet: "He'll have it full of sand before you get a run at it, kid. Want some help?" It tells a race no
  rule plays (L75). He would say draft-1's line 653: "He means it, kid. I can help, if you want."

## 2. draft-1

**Take.**

- **Each spine scene with what it meets, names and states** (lines 430 to 431, 440 to 441, 458 to 459, 469, 478, 529 to
  530, 648, 659). These are `story.ts`'s fields. Use it as the form whichever story wins.
- **Every way in is one line** (lines 509 to 523, 599 to 610, 676 to 685). It fits `CaseDef.opening` as written.
- **Velvet names the way out by its example** (line 467). It reads true whatever T3 decides (LN499).
- **The lord's threat is a condition, not a time** (line 652): "If you put one wheel in my pool, I'll have it filled."
  It is the one wording of the sand that cannot read as a clock.
- **Section 13** (lines 984 to 998), the hand-offs by stage, and the key `debt-collectors` (lines 110, 843).
- **The cut order** (lines 273 to 274).
- Lines to keep: 483 ("He said that last year."), 549 to 550, 646, 655 to 656, 799, 804 to 805.

**Drop, or change.**

- **The Lantern Men** (lines 256, 268 to 271, 516). A sixteenth party for one fight: a foe, a figure in three poses, a
  name to search, and a rule that reads her debts. It stands on row 3, where a run can owe at most the stash's one
  gift. Cut it first, as line 273 offers.
- **The Taster and the Curator** (lines 608, 682). Two more figures. Draft-2's lines 487 and 529 give the same two hard
  fights from parties already drawn.
- **The home's talk needs the stash after it** (lines 458, 465 to 466, 367 to 370). "There's a stash under this rail.
  Help yourself." is false once she has picked. Take draft-2's lines 361 to 363, or wait on `T7-home-order`.
- **Two offer lines at the stash** (lines 466 and 834). Keep one.
- **"Its earlier pages stay in it, with her line on each"** (line 319). The run keeps one map, the act's own.
- **Scuff has the last word after sixteen fights** (lines 456, 511, 514, 518, 519, 520, 523, 542, 599, 601, 605, 628,
  680, 681, 683, 684). Each is sayable, and `told` shows it. Together they are a sting after every fight (WORDS rule
  4). Keep the five or six that answer something.
- **The last boss round the rim** (line 660). The pack has him in the bowl with a floor that heaves. Draft-3's line
  582 keeps that with one drop.
- **The stash notes and shop lines** (lines 844 to 851), as under draft-2.
- **The closing** (lines 497 to 503) brings no Colonel, as under draft-2.

## 3. draft-4

**Take.**

- **The seam fault, named** (lines 937 to 939): the page comes after each act's opening, and only then the first
  fight. It is exactly what `story.seams` prints on the content today.
- **Velvet offers her what he took** (line 454): "I can make it so you never fall again, if you want." It sets up the
  turn with no new picture.
- ***The Kitchen Hands*** (line 480): a hard fight from the brutes already drawn, where the tip points.
- **Tips that name no fight** (lines 432, 479). They hold if `T2-tip` is declined.
- **The Bought** (line 475), with its search done, if the Overdue is not taken.
- Lines to keep: 453 ("He'll have kept to the duckboards."), 496, 497, 636.

**Drop, or change.**

- ***The Polisher*** (lines 526, 931, 958 to 959): a machine as big as a tram is a new model. Use draft-2's line 529
  or draft-3's line 606.
- **The home's talk needs the stash after it** (lines 340 to 341, 407). As under draft-1.
- **Ways in of two or three lines** (lines 430, 435, 472, 473, 519, 523, 525). Keep one.
- **"Her skin" for health** (lines 366, 373, 656). A second word for one count. Keep it in talk only.
- **The line for a gift given unasked** (line 678). The fork closed on the offer weighed (`bible/plan.ts`, `offer`).
- **The stash notes and shop lines** (lines 679 to 686), as under draft-2.
- Line 411, the Colonel: "There never was." A sting on the last beat. He would say draft-2's: "Shut it before the men
  see."
- Line 453, Nibs: "Velvet came past in the night." Nibs has never met him. He would say draft-2's line 464: "A man in
  a long coat went past last night."

## 4. draft-3

**Take.**

- **One drop, as the last boss opens** (lines 582, 585 to 587). The boss stays in the bowl, as the pack has him, and
  the ending needs one picture fewer.
- ***The Unbending, Kept* and *The Whole Section*** (lines 606, 608): two hard fights for Act 3 from figures already
  drawn. The first pays off the lift every run sees (line 488).
- **The rest note and the stash notes cut** (lines 769 to 770). They have no reader.
- **The gods in lower case** (lines 133 to 135). It is text only, and no check reads case.
- **The plainer count sayings** (lines 772 to 783), handed to T3 and T4.
- **124 lines.** Less to place and less for the cold read to fail.
- Lines to keep: 533 ("I keep them clean."), 578 ("He got here before any of us."), 594 ("No I don't."), 721.

**Drop, or change.**

- **Line 532, Wheels: "Land a seven-twenty, or four of a kind in one line."** A rule said in story text, and it turns
  false if T3 asks an upgrade first (lines 141 to 142 say so). She would say: "They let you off if you show them
  something big enough."
- **The paths `collector/arrives` and `collector/paid`** (lines 760 to 761). "The collector" is Lord Alabaster
  everywhere else: this is the last referee's finding 8 again (ask `T7-story-ids`). Use draft-1's `debt-collectors`.
  Line 761 is a picture filed as a string.
- **The Owing want to pass their debts on** (lines 558, 567 to 568). Nothing gives her a debt she did not take, and
  the plan promises a gift can always be refused. Keep the built want.
- **The Forewarned's optional trick** (line 602): riding over a spot on the floor is no count of a line. No answer to
  `T3-line-goal` marks it.
- **Nine ways in with no words** (lines 507, 509, 512, 514, 547, 561, 564, 600, 603) and nearly every way out. Nothing
  draws them. Keep a line for each follow-up pair at least.
- **The stash scene needs the stash after it** (line 487). As under draft-1.
- ***The Carver*** (line 562): one new figure. Draft-4's line 480 does the same job.
- Line 576, the lord: "You are standing on the finest concrete there is, young lady. Off it, please." The cold read
  failed its parent. He would say draft-2's line 647: "Young lady, these are exhibits. Kindly keep off them."
- Lines 742 and 766, Wheels: "She got further than most." Three cold readers of three would cut it. Cut it.

## 5. draft-codex

**Take.**

- **One offer line an act, at its first Rest, and silence after** (lines 103, 105 to 111, 401). Six fewer strings, and
  no line that plays again after an unrelated choice.
- **Nibs away from his capture to his rescue** (lines 57, 121). It is `Person.away`.
- **The rail scene on the step that ends the first fight** (line 101). It is one of the two mends `T7-home-order`
  names. Take it if draft-2's home is not taken.
- **The seed keys kept through an alias** (line 420), and **"reward and heal steps must not swallow a picture"** (line
  422).
- **The closing that opens on the wagon** (line 245). It passes `story.seams` as written.
- **Never cut a spine party** (line 125).
- **No new figure.** Its two added hard fights are heavier crews of parties already drawn (lines 193, 225).
- Lines to keep: 135 ("Sir, when do we get the rest?"), 171 ("Put him down. I'm right here."), 204 ("I can't get the
  board down."), 252 ("Can you give me a hand?").

**Drop, or change.**

- **A fight dealt only on a tip, and a tip lost if not taken next** (lines 154, 191, 193). The map deals no case by an
  optional step. Line 402 holds the way down: point the tip at a hard fight that stands.
- **The Bailiffs' fight with two openings by what she owes** (line 221). An opening has no condition. Use draft-2's
  line 527.
- **"A wheel exits on the same side the chosen road opens"** (line 119). A last frame for every road of every fight.
- **A follow-up's marks before it is chosen** (line 97). It waits on `T4-follow-marks`.
- **Act 3's opening** (line 247) brings neither the lord nor why he must fall, so `story.opening-names-nothing`
  prints. Put him in the picture, as the other four do.
- **The hook** (line 6): "before its owner fills it with sand" tells a race no rule plays. LN535 replaces it anyway.
- **Brooms and a fork in fights** (lines 178, 211, 216), against its own line 66 and LN520. For the rows judge; here it
  is a figure drawn twice.
- **No scene keys, and no meets, names or states.** The fixed beats are prose (lines 129 to 138, 165 to 174, 198 to
  207). The synthesis would derive every field of `story.ts` again.
- **Every passage is a picture** (lines 142 to 161, 178 to 194, 211 to 225). As above, nothing draws them.
- Line 133, Wheels: "That's the dark gods you're hearing." It is there to name them. She would say: "Don't answer
  that, Scuff."
- Line 169, Wheels: "I took their speed. They took my legs." Two beats with a turn. She would say draft-4's line 453:
  "I asked the dark gods to make me fast. They took my legs for it."

**One choice for the referee, outside my lens.** Draft-codex says the owner's line at the first 720 that clears a
debt and nowhere else (lines 79, 406). The other four say it at every let-off. Each is one string and one condition
to build.

## What I would build from

- **The base:** draft-2, on the bible's keys, in draft-1's form of meets, names and states.
- **The description:** the owner's sentence (LN535), with the ask to `words` filed first.
- **The home:** draft-2's, true in either order.
- **The way out of a debt, in talk:** draft-1's line 467.
- **The pool:** draft-1's single-line ways in. A way out is Scuff's line where she answers something, and otherwise
  nothing. A picture is a note to graphics and is not counted as the passage.
- **The hard fights:** draft-2's two, draft-4's *Kitchen Hands*, draft-3's *The Unbending, Kept*. No new figure.
- **The last boss:** draft-3's one drop as it opens, in the bowl as built.
- **The offer:** draft-codex's one line an act. The rest note, stash notes and shop lines cut.
- **The seams:** draft-4's page before the first fight, draft-codex's closing on the wagon.
- **Asks the synthesis files if it keeps the thing:** to `words`, the owner's description against row `grimdark-3`;
  to the harness, a picture as a fight closes; to gameplay, a foe's last word in `told`.

## Decisions

- **Ranked draft-2 above draft-1.** Alternative: draft-1 first, for its form. Evidence: draft-1 adds a party and three
  figures to model and draw in code, and its home is false if the stash comes first; draft-2 adds none and its home
  holds either way. Overrule: swap the two; the take and drop lists stand.
- **Ranked draft-4 above draft-3.** Alternative: draft-3 third, as the least text and the boss as built. Evidence:
  draft-3 puts a rule in Wheels's mouth, reopens the referee's finding 8, changes a party's want against a promise of
  the plan, and leaves 42 of 43 ways out to pictures with no slot. Overrule: swap them.
- **Read a picture way out as not built.** Alternative: read it as free, since the gate passes an empty close.
  Evidence: `content/act1.ts` fills `told` only where Scuff speaks, core has no closing picture on a case, and LN527
  makes no flat picture this round. Overrule: count them as passages and file the ask to graphics.
- **Ran the gate on the base, not on a draft.** Alternative: write a scratch bible for each draft. Evidence: no draft
  holds a bible, and five scratch bibles are the synthesis's work five times. Overrule: the synthesis's first gate run
  is the proof.
- **Filed no ask.** Alternative: file the `words` ask for LN535 now. Evidence: this brief gives me my report and my
  notes only. Overrule: the synthesis files it, worded as above.
- **Did not rank on the hook.** Alternative: rank draft-4 and draft-codex up for a short hook. Evidence: LN535 gives
  the words, so every draft's hook goes. Overrule: none needed.

## Done and open

**Done.** All five drafts' player lines read aloud. The engine's stop, case, first-choice, ending and map types and
the story checks read again at the lane's head. The stage's gate run on the base. The owner's new description tested
against the research's lists. The drafts ranked through the lens, with what to take and drop by line.

**Open.**

- The owner's description (LN535) fails the research's row `grimdark-3` until the research's lane changes the row or
  `own.txt`. No draft carries the sentence.
- No draft was run through the gate: every finding on a draft is read from the checks' code and the base's verdicts.
- Each draft's screen list, names table and late-notes table, and draft-codex's audit table (lines 427 to 648), were
  skimmed, not read line by line. No line a player reads lives only there.
- The picture counts are mine, by hand, from the drafts' tables.
