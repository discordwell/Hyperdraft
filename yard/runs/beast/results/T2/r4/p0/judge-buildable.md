# T2 r4 p0, judge-buildable: the five drafts, by whether they can be built and proved

Lens: whether a draft can be built in this engine and proved by its checks. Nothing else decides the order below.
The drafts are `docs/yard/beast/story/draft-1.md` to `draft-4.md` and `draft-codex.md` in the stage's lane (branch
`yard/beast/T2`). I read no other judge's report.

## The order

| Rank | Draft | In one line |
|---|---|---|
| 1 | draft-4 | The least new work to build and the most already proved: the narrator stays, the plan's rows are the lint's days, every spine scene has a room, and a tip pays something real |
| 2 | draft-1 | As much carried, and the plainest key; it has three holes to fill (a tip that pays nothing, a fight with no room, the boss who speaks after `gone`) |
| 3 | draft-2 | The best read of the engine of any draft, and the cheapest camera; it re-voices every line and needs ten voices the bible has no speaker for |
| 4 | draft-3 | The same re-voicing, and more: a longer floor, a flag on every room, two fights built from flags, a key whose words do not say what a stop is |
| 5 | draft-codex | The most new machinery (spurs, marked parties, sealed wings, a new sampler for the lint) on the fewest carried lines; its rules for caps are the best written and should be taken |

No draft's world or names belong to an existing game, and none reuses a story this yard has spent. None is ranked
last on that ground.

## The lines, read aloud first

I read every spine line of the five, the whole pools of draft-1 and draft-2, and the new pieces and a sample of the
pools of the other three. No draft is made of lines nobody would say.

- **draft-1 and draft-4** keep the narrator's "you" lines of the last round, which its referee passed, and add few.
  Their new lines are ones a person would say: "One hundred! Found you!" "Not again." (draft-1, 7.2);
  "I am not here." and "Please. He's coming." (draft-4, 8.2 and 8.3).
- **draft-2 and draft-3** put every line in the Beast's mouth. Read aloud they hold: "They found my ankle and let
  go. The grate's back on, and I'm standing on it." (draft-2, 7.1); "Please don't count me." "One." (draft-3, 7.2).
  They are a host's sentences, whole and plain.
- **draft-codex** writes most ways in and out as what the camera sees, not as words: "Too many teeth are behind the
  gatepost" (its Act 3 entry fight). As a shot note it is fine. As words under a picture nobody would say it; the
  last round's line is what a person would say: "Three of the Site's dogs are loose in the yard, and each has far too
  many teeth."

Lines that fail, and what a person would say:

| Draft, place | The line | Why | Instead |
|---|---|---|---|
| draft-1, 7.1 *Shut Out* | Ruth: "Nothing will come near you, so I'm staying behind you." | The draft says it is there to state that things keep away from him. The picture already shows her behind him | Ruth: "She shut the shelter with me outside it. I'm staying right behind you." |
| draft-2, section 8, picture 1 and panel 7 | Ruth: "No boxes, no locks, no counting and no filming." | It rewrites a refrain the owner did not fault, to set up one joke | Keep "Morning. Same rules as always. No boxes, no locks, and no counting." Draft-2's own "Who are you talking to?" "Everybody!" (7.1) carries the joke |
| draft-3, 6.2, the key | "Cell", "Do not enter", "Redacted", "Vacant cell" as the plan's own words for a fight, a hard fight, an event and a rest | A key is the game's own word to the player (WORDS rule 9). None of these says what the stop is | Draft-1's six: "Fight", "Hard fight", "Unknown", "Stores", "Rest", "Shop", with the Site's mark drawn beside each |
| draft-4, 7.2, the key | "Worse", "Bunks", "Tray lift" | The same, less badly; the draft leaves the words to T7 | The same six |
| draft-codex, Act 1 *Cell One* | The Beast: "Nan, can I borrow a chair?" | Nothing on the screen says why he asks | Cut it. Nan speaks first, as in the last round |
| draft-codex, Act 1 boss | The Counting Man: "Where did you get that chalk?" "Please put it away." | It has only ever said numbers, and that is what made it one | "Ninety-nine." Then the Beast's "One hundred! Found you!" |

## What the engine and its checks hold today

Read at the lane's head.

- **The run layer has no map.** `yard/packages/core/src/run/` is days, the lead board, rest and study, the shop and
  flags. The research sizes a changed run layer as its largest size (`docs/yard/beast/research/engine-costs.md`
  section 5). All five drafts need it. The ask `T2-site-plan` (to the harness, open) covers rows of rooms, paths,
  kinds shown ahead, a drawn route, rooms every path runs through, a scene after a row, and a flag on a room walked
  past. This is the owner's instruction and costs every draft the same. The drafts differ in what they ask beyond it.
- **A fight built from flags is in core.** `EnemySlot.ifFlag` and `ColdOutcome` with `consequence`
  (`yard/packages/core/src/content.ts`) put an enemy in a later fight only when a flag is set. A boss variant reads
  flags too (`run/flags.ts`, `run/days.ts`). So "left loose, it is at the gate" needs no new rule in a fight.
- **The `tip` operation is the lead board's.** `ops/tip.ts` adds an elite lead to the board for a day. On a plan that
  shows every stop it does nothing as written.
- **The story lint deals a run by days.** `packages/lint/src/story/runs.ts` puts spine scenes on their days and deals
  pool pieces onto days 2 to 11, each no earlier than its own day and after the piece it follows. `follows` is its
  only link: it has no "only if a room was left". A cold open, a midpoint, a late scene and a boss each take a day.
- **A line is said by a cast id or by the narrator.** `Line.by` in `packages/lint/src/story/types.ts` holds nothing
  else. A pay is one of gold, heal, card, tip, piece.
- **A game draws its own screens on the shell.** Its client gives the `run`, `layer`, `fight`, `rest`, `services`
  and `ending` views (`docs/yard/harness/X5-shell.md`). The video frame, the play triangle and the plan's drawing are
  the game's. The plan's state is core's.
- **Four rows have no check yet.** LN19, LN21, LN22 and LN23 wait on asks `LN19-holder`, `LN21-holder`,
  `LN22-holder`, `LN23-holder`. No draft can be proved on them today.

## What I measured

All of it is in my scratch folder (`pnpm yard stage scratch T2 --game beast --round r4 --part p0 --seat
judge-buildable`).

| | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| Of the last bible's 226 lines, carried word for word | 193 | 96 | 93 | 200 | 24 |
| Quoted lines the last bible does not hold | 90 | 172 | 182 | 69 | 71 |
| Voices with no cast id and no narrator to tell them | 0 | 10 | 10 | 0 | most ways in |
| `belongs.py check`, `entries.py check` | exit 0 | exit 0 | exit 0 | exit 0 | exit 0 |
| Piece and cast names equal to an entry's title | none | none | none | none | none |

- The counts of lines are by script (`carry.py`): a bible line counts when its words, with case and punctuation
  dropped, stand in the draft. The second row counts quoted strings of four words or more, so it holds a few of the
  owner's quoted words too. Read it as a size, not a tally.
- The titles are the 10,235 keys one seat fetched this round (draft-1's `titles.tsv`), compared as `titles.py` does.
  "The Site" equals entry 2423's title in all five; it is the place's word, as in the last round.
- A carried line has been through the last round's gate and referee. A new line has been read by its writer only.

## Each draft: what to take, what to drop

### 1. draft-4

Take:

- **The plan's shape** (7.1, and "The plan, for A1 and the harness"): rows 0 to 12, the corridors meeting at one room
  at row 6 and one at row 10, the stair at 12. These are the lint's days as the last bible has them, so
  `pieces-read-as-intended`, `spine-must` and `boss-reason-felt` read the new story with no change to the lint.
- **Every spine scene in a room** (8.1 to 8.3): *First One Out* is "the middle of the yard", a room. Only *Shut
  Out* plays after a row, and it has no fight.
- **Only Keter rooms go up, drawn as marks** (7.3): "its stamp gets a chalk arrow pointing up the sheet, and the
  Yard's plan draws the queue at the gate, one mark for each". A flag a room, an `ifFlag` slot an enemy, a count on the
  plan. No picture has to name who is in the queue.
- **A tip that pays** (the table in section 13, "A tip"): "which thing waits in a room ahead". The plan shows a
  room's kind and not who is in it, so this is real. It needs one small operation in place of the lead board's.
- **The camera rule as type on his page** (3.1, 9): "Keep a camera on it at all times. It is calm while it is being
  filmed." The client draws the page, so it is text a check can read, and no line has to say it.
- **The narrator as the video's captions** (3.3). The bible keeps `narrator`, and every one-scene voice is told as
  before.

Drop, or change:

- **The seam's order** (section 9): "the next act's home scene on his block, an act card, an opening cutscene". The
  shell plays home after the opening, and the other four drafts keep that. Keep the shell's order; the lint's `seams`
  rule passes either way.
- **The second table, 10.2**, from `bible/screens.json`. The research keeps no second parity table, so
  `parity.screen-list` has nothing to mark it against. It can stay in the document.
- **"A few hold a fight"** (7.2, the black bar). Say which pieces, by kind, in the bible, or A1 cannot deal them.
- **The key's words**, as in the table above.
- Act 2's close with its act card is two words under the bible's own cutscene budget (the draft's section 9). Add
  nothing to it.

### 2. draft-1

Take:

- **The key of six plain words** (6.2): "Fight, Hard fight, Unknown, Stores, Rest, Shop". It is the only key that
  passes WORDS rule 9 as written, and it is the owner's own list of kinds (LN22).
- **The count of Keters loose ahead in the top bar** (6.4, section 9 "Top bar"). It makes the cost a number on the
  screen, which a screen check can read by its value.
- **Why only Keters carry** (6.4): "any route leaves most of them, so a cost on every room passed would fall on every
  run alike".
- **The Site's own cameras** (8.1) as the cheaper camera, if the synthesis does not take draft-4's: nobody has to
  hold anything in a fight.
- **The Counting Man carrying the fear** (7.2 home): "Found you!" "Not again." It is two lines, at home, by a cast
  member every run has met.

Drop, or change:

- **"A tip" as a pay** (eleven steps in 7.1 to 7.3; section 12: "a word about what lies ahead"). The plan shows
  everything ahead. `optional-step-pays` would pass a step that pays nothing in play. Take draft-4's meaning, or pay
  a card, money or healing.
- **The fight with no room** (7.3, *First One Out*, "on the way ... at the middle row"). A forced fight between two
  rooms is beyond `T2-site-plan`. Make it the middle room, as draft-2 and draft-4 do.
- **`gone` on the Counting Man.** The last bible has it gone at Act 1's close, and `cast-wants` fails anyone who
  speaks after. It is caged, not gone: drop the field when "Not again." goes in.
- **Drawing on the plan freehand** (6.1) and **replaying past runs as plans** (section 9, last row). Neither is
  needed for LN21 to LN23. A route picked room by room, shown in chalk, is enough; leave the rest to T7.
- **Cameras turned to him "in every picture that has one"** (section 12). No check reads it; it is a looker's.

### 3. draft-2

Take:

- **"Why this sits on what the engine needs"** (6.1): the flag and `EnemySlot.ifFlag`, named. It is the only draft
  that cites the fields. And "the bible's `day` is the row".
- **The checkpoint as a room** (6.1): "Every path on the floor goes through it". And "under the stair up every
  path passes an empty cell".
- **Nobody's camera** (5.4): "No picture shows a camera." It is the cheapest answer to build: no prop, no holder, no
  picture rule.
- **The Thing from the Bottom on the spine, in rooms** (5.5's table). A cast id with a fear and lines in three
  acts. `cast-wants` then holds it, and a fact in `spine.must` can hold LN19 on every run until `LN19-holder` lands.
- **The two fixes** (its report): *The White Room*'s close and *Lab Four*'s "every one I found".

Drop, or change:

- **No narrator** (5.3). It re-voices the story: 96 of 226 lines carried. Ten voices ("The tenant:", "The mirror:",
  "A wrong copy:", "A guard:", "The thing:") have no cast id, and with no narrator the bible cannot tell them. Each
  becomes a cast entry with its own `meets`, or the narrator comes back. Keep the narrator.
- **"A tip"** as in draft-1.
- **The legend's "Nan" and "Can't tell"** (6.1). Use the six plain words; draw the armchair beside "Shop".
- **"No filming"** in Ruth's rules, as in the table above.
- Its report says `T2-intro-pictures` is open. It is closed; the shell holds pictured screens now.

### 4. draft-3

Take:

- **Dropping the tip** (13, "Dropped"): "the plan shows everything ahead, so a tip pays nothing". It is the one draft
  that saw it.
- **Home at the seams only** (6.5): the lint's `safe` step is his block, and no room on the plan has to lead there.
- **No Vacant cell before Ruth is back** ("The plan, for A1"): "a Vacant cell would hold one choice". That is WORDS
  rule 8 kept by the generator.
- **The Porter's line at the queue** (7.3): "They're all frightened of you, you know. I only hold the gate." It
  states LN19 on the spine in talk.
- **The ask it filed**, `T2-site-plan`.

Drop, or change:

- **Fifteen rows** (6.4). The lint deals the pool on days 2 to 11. A longer floor needs more pieces than 20, 15 and
  11 and a change to the lint for no gain the owner asked for. Use rows 0 to 12.
- **A flag on every room walked past, and the queue as a fight built from them** (6.3, 7.3 "The fight is the
  queue"). That is two fights built from flags and a slot for every pool fight. Flag the hard rooms only, and make
  the queue a picture.
- **Act 3's plan drawing who waits at the gate** (6.3). Draw marks, as draft-4 does.
- **The key's words**, as in the table above.
- **"A card raised" as a step's pay** (13). The lint's pays have no such kind. Pay a card, or ask the harness.
- **No narrator**, as draft-2: 93 lines carried, ten voices with no speaker.
- **Ruth holding the camera in a fight** (5.4). Nothing draws it, and "She's holding the camera." replaces "She's got
  the book." for no gain on screen.

### 5. draft-codex

Take:

- **The cap on what reaches the gate** (section 6, "What is left at a fork"): "The generator limits marked parties to
  what the final encounter can admit ... Every marked party is visible in the approach, and none disappears to a
  fight cap." The four other drafts leave the cap to A1 and A4. This is the rule they need.
- **"Only entering a stop commits the branch."** and "keyboard focus can read the same stops and connections"
  (section 6).
- **The progress bar as "Route"** (section 7): "It is not a scrubber, has no time scale and fires nothing." It keeps
  the frame clear of the no-clock rule.
- **Its tips** (Act 1 pool, *The Guard Post*, *The Mirror*): each names who is in a marked room ahead.
- **Its warning** (section 8, "What every run knows"): "A calendar sample alone cannot prove those paths." True for
  its own map. With spine rooms every path crosses and follow-ups dealt on entry, the days sampler is enough.

Drop:

- **Home and Shop as spurs off a staff stair**, **marked parties and sealed wings**, and **linked rooms on a shared
  corridor** (section 6). Each is a rule the generator and the plan's drawing must carry beyond `T2-site-plan`.
- **A graph sampler for the lint** (section 8). It is harness work the other drafts do not need.
- **Spoolglass and the shelter audience** (section 7). A named site is a name every later stage must check, and the
  audience needs its own pictures. LN24 asks for neither.
- **Ruth at a camera desk marking the plan** (section 6). It changes how a kept person enters the story, and the
  first floor's plan then waits on a scene.
- **Ways in and out as shots.** Each is a picture to paint or a line to write later. With 24 lines carried, nearly
  all of the story's words are unproved.

## For the synthesis: the cheapest whole that keeps the owner's three changes

1. Draft-4's plan: rows 0 to 12, spine rooms at 6 and 10, the bible's `day` is the row (draft-2's words).
2. Draft-1's key of six plain words.
3. Hard rooms only set a flag when left. The gate fight holds them by `ifFlag`. The plan shows marks and the top bar
   a count. Draft-codex's cap rule goes to A1.
4. A hard room's thing is dealt when the plan is made, so the gate knows who climbed. Fight and Unknown rooms are
   dealt on entry, so a follow-up can stand only after its first piece. No follow-up is a hard room in any draft.
5. A tip names who waits in a room ahead (draft-4), or there is no tip (draft-3).
6. The narrator stays. The Beast's host lines are his own (`player`), added where the frame wants them.
7. One old thing as a cast id on the spine of each act, in rooms (draft-2's table or draft-4's three lines), and a
   fact for it in `spine.must`.
8. The seam in the shell's order. `gone` taken off the Counting Man if it speaks after Act 1.
9. Whose camera is not this lens's to pick. By cost: nobody's (draft-2) is cheapest, the Site's own (draft-1) next,
   his own (draft-4, draft-3) needs it in his hand or out of every shot.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN24, 19 rows. None was added.

| Row | | How, or why |
|---|---|---|
| LN6 | taken | All five keep the Beast as the anomaly who cages; nothing in the ranking turns on it |
| LN7 | taken | Held as the bible's dated comment; I checked no draft makes a rule of the hundred days |
| LN8 | taken | Checked each draft's gate fight can be built: a flag-built fight is in core |
| LN9 | not mine | Research's; the lens has nothing to judge in it |
| LN10 | not mine | Card names are A3's |
| LN11 | not mine | Tone is another judge's lens |
| LN12 | taken | Ran both names tools on all five (exit 0) and held names against fetched entry titles; said where a named site adds a name to check |
| LN13 | not mine | T3's |
| LN14 | not mine | T4's |
| LN15 | not mine | It bound round 3 |
| LN16 | taken | Its practice kept: every scratch file is in my seat's own folder, and no check wrote in the lane |
| LN17 | taken | Judged as buildable: the play triangle is the game's `fight` view on the shell; every draft has it say "End turn" |
| LN18 | taken | Judged each camera by what it costs to build (the synthesis list, item 9) |
| LN19 | taken | Judged where each draft puts the exchanges and which the existing checks can hold (a cast id on the spine, a `spine.must` fact) |
| LN20 | not mine | The harness's |
| LN21 | taken | The map is the ranking's main ground: what each draft asks beyond `T2-site-plan` |
| LN22 | taken | Ranked the keys by whether their words say the kind; ranked tips by whether they pay on a plan seen whole |
| LN23 | taken | Every draft's plan is the Site's own paper; drawing it is the game's `run` view |
| LN24 | taken | Marked the named site as a cost; took the "Route" bar that fires nothing |

## Done

- Read the five drafts and their reports, the last round's bible, the story lint, the run layer and the research's
  account of the engine.
- Ranked the drafts by the lens, with what to take and drop by line.
- Measured carried lines, ran both names tools on each draft, and held names against one seat's fetched titles.

## Open

- The plan's run layer is not in core or the shell: `T2-site-plan`.
- No check holds LN19, LN21, LN22 or LN23: `LN19-holder`, `LN21-holder`, `LN22-holder`, `LN23-holder`.
- The game keeps no titles list, so `research.names-list` asks it nothing: `T2-titles-list`.
- No draft's new lines have had a cold read. T7's is the first.

## Not done

- The stage's gate was not run: it reads the last round's bible, which no draft changes.
- I did not read the pool tables of draft-3, draft-4 and draft-codex line by line; I read their spines, their new
  pieces and a sample of each pool.
