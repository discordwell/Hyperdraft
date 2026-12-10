# T2 r4 p0 synthesis: the story, decided

The story is in the gameplay lane of `beast` (`yard-trunk-lanes/harness`, branch `yard/beast/T2`), uncommitted:

- `docs/yard/beast/story/synthesis.md`: the story, opening with `## On one page`.
- `yard/games/beast/bible/story.ts`: the story as data.
- `yard/games/beast/bible/screens.json`: the 15 screen marks.
- `docs/yard/beast/words/VOICE.md`: the voice page, with `## Period and trade`.
- `yard/games/beast/test/story.test.ts`: the game's story tests, with new regressions.
- `yard/games/beast/game.json`: unchanged. The title and the hook were not faulted, and both stand.

The five drafts' files in `docs/yard/beast/story/` are left as the drafts wrote them.

## What the owner sent back, and the answer

| His words | The answer |
|---|---|
| LN21, LN22, LN23: a branching map of the Site, every path and stop's kind seen ahead, drawn in-universe | Each floor's plan, off the wall of its guard post. The guards marked it in grease pencil before they ran, and he chalks his route on it. The key is in plain words: Fight, Hard fight, Unknown, Stores, Rest, Shop, Boss. Rows 0 to 12 are the bible's days. Every path runs through row 6 and row 10, where the spine plays. A Hard fight he leaves behind is at the gate in the last fight (synthesis section 6) |
| LN18: the screen is a video, and the Beast is its host; settle whose camera | His own camera, by a rule on his page: "Keep a camera on it at all times." He takes it off the wall and tells the whole run to it. There is no narrator. Tonight the whole Site watches his camera, so the Director sees Ruth on it and orders her held: his video costs him Ruth (5.3, 5.4) |
| LN17: the play button; like and subscribe | The end-turn control is a play triangle that says End turn. He makes three jokes, each turned into a cage: "If you liked that, please shut the door behind you.", "don't forget to subscribe" on the yard's speakers, and his wrong copy's "Subscribe and like!" |
| LN19: the eldritch horrors are scared of him, shown in exchanges | The Thing from the Bottom runs from him on every act's spine. The Counting Man answers him at its fight and asks "Is he gone?" in Act 3. Eight old things answer him in the pool (5.5) |
| LN24: a made-up video site's dress; the frame never costs reading the fight | The site has no name. The Route bar fires nothing and cannot be dragged. The thumbs-up, the bell and the view count are dress, never a resource. No real site's look is copied |

## What I took from each draft, and what I dropped

The full table is synthesis section 13. In short:

- **draft-2.** Taken: the host telling every way in and out; the runner on every act's spine, and its arc to the road; the Counting Man's two frightened lines; both fixes to the pieces. Dropped: nobody's camera, with "I'm not filming." and "and no filming" (the owner's Beast makes videos); the Porter's third "After you."; the legend's "Nan" and "Empty cell".
- **draft-4.** Taken: the camera's rule and its price; Ruth as his one viewer ("everybody"); the rule for the fear; the tray lift; trophies in place of keepsakes; only hard rooms go up, shown as arrows and queue marks; rows 0 to 12; four pool pieces. Dropped: the narrator as captions; the key's words; home before the act card; four faults in the pieces.
- **draft-3.** Taken: the camera torn off the wall into his fist; "My biggest fan!" "I'm paid to watch you."; one thing per act that his cheer does not undo; the fog. Dropped: every room walked past going up; its key; fifteen rows; "She's holding the camera."; three lines the judges failed.
- **draft-1.** Taken: the key's six plain words; the guards' grease pencil; the floor's shape and the reasons for it; the makers' words with their source; *Every Warning*, *The Flagpole*, *The Barricade*; the subscribe line on the yard's speakers. Dropped: the Site's cameras; the Counting Man as the only carrier of the fear.
- **draft-codex.** Taken: the Route bar that fires nothing; a path commits only when a room is entered; no catch claimed for a room not entered; what a tip pays; "please shut the door behind you"; the thing on the road. Dropped: the named site; spurs, parties and sealed wings; the Porter's new line; the rewritten ending.

## Where the judges disagreed, and how to overrule

| Question | Decided | To overrule |
|---|---|---|
| Who tells the run (buildable kept the narrator) | The host tells. Every voice that answers him is a person of the cast, so no line lacks a speaker. That was buildable's objection, and it is answered | Bring back draft-4's captions. Every `host(...)` way in and out becomes a "you" line |
| Whose camera (buildable: nobody's is cheapest) | His, by the rule on his page. Ruth is in front of the camera, not behind it | Use draft-2's page sentence and drop the hand on the bracket |
| What a room left behind costs (bold: every room) | Hard rooms only. What else he passes crowds the yard, in pictures only | Use draft-3's 6.3. A1 caps the queue |
| A Rest row under the boss (bold: drop it) | Kept. The reference fixes a rest on the floor before its boss | Drop row 11 |
| Which draft leads (each judge named a different one) | None. Round 3's bible is the base for what the owner did not fault | Name one |

## What I carried, what I dropped, and why

- **Carried word for word:** the hook, the title, every line of the Porter, Ruth, Nan, Gus and the Director, the book's rule, "Keter means it gets out.", "Day one", the loss, the chronology and the cutscene budget.
- **Retold in his mouth:** every way in and way out. Each still says what it said, now in the first person and the present tense.
- **Changed by the owner's words:** the map, rest at home, the Site's camera, and the big things that feared nothing. The Counting Man is no longer `gone`: it is caged, and it speaks again in Act 3.
- **Changed for the pieces:** the closes of *The White Room* and *Lab Four*. Round 3's referee left both open.
- **Changed so one word names one thing:** *The Board* becomes *The Control Room*; *The Guard Post* becomes *The Barricade*; the cupboard's trophy becomes a cup; keepsakes become trophies.

## Checked

- `pnpm yard check --stage T2 --game beast`, run in the lane: 16 of 16 pass, the four gates among them. Its verdicts went to the game's scratch, not the lane.
- `vitest` on `games/beast/test`: 23 of 23 pass.
- A script confirms that every line and string of the bible appears word for word in the synthesis, and that the hook and the title do too.
- `belongs.py check` and `entries.py check` on the four written files: exit 0.
- Names against the SCP Wiki's entry titles, by script, on draft-1's extract (10,236 titles). The only hit is "the Site", the setting's word, as in round 3.
- Cutscene words, including the act card: 27, 24, 27 and 27, against a budget of 48.
- Every line read aloud. I had read the plans first, so this is not a cold read.

## Decisions

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| The host tells the whole run | Keep round 3's narrator, which the owner did not fault | LN18's rule is "the Beast is that video's host"; three of five blind drafts dropped the narrator | Synthesis 13, "Who tells the run" |
| His camera, by the Site's rule | Nobody's, the Site's, or the Foundation's feed | "the beast of [the video site]" makes videos; the rule makes taking the camera his zeal for rules, and the Director seeing Ruth on it drives the plot | Synthesis 13, "Whose camera" |
| Only hard rooms left behind go to the gate | Every room left behind goes | Every route passes most rooms, so a cost on all of them falls on every run alike | Synthesis 13 |
| The Thing from the Bottom joins the cast, with lines in every act | It stays one Act 3 elite | LN19 asks for exchanges, and a place on every act's spine means every run sees them | Drop `runner` and move the spine's three exchanges to the pool |
| The video site has no name | A name of the game's own | A name is one more thing to hold against the real man's ground, and nothing needs one | T6 names it |
| Trophies, not keepsakes | Keep "keepsakes" | "Keepsakes" is the second game's word for its own growth | Rename it in the bible's notes and the screen marks |
| The seams keep the shell's order | draft-4's order, with home before the act card | Four drafts and the shell agree | A1 asks the shell |
| One new ask, `T2-plan-settled` (harness): `T2-site-plan`'s rules are synthesis section 6, not draft-3's | Leave `T2-site-plan` pointing at a draft | That ask names draft-3's section 6 "until the T2 synthesis settles them", and draft-3's every-room rule is overruled | Close it, and point the harness at draft-3 |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN24, 19 rows. None was added while I worked.

| Row | | How, or why |
|---|---|---|
| LN6 | taken | The Beast is an anomaly who lives to cage and hosts his own video (synthesis 1, 4) |
| LN7 | taken | His chalk count from ninety-nine to day one. The dated comment stays at the head of the bible, and T3 builds the example as given |
| LN8 | taken | He turns the way out down three times. Guards, staff and the Director end behind his mark, and the shelters are told to shut their own doors |
| LN9 | taken | A roguelike of the two worlds, travelled on the Site's plans |
| LN10 | taken | Section 12's formats for A3, now with the host talking to his camera and like and subscribe |
| LN11 | taken | Two voices. The horror stays heavy: one thing per act that his cheer does not undo (5.3) |
| LN12 | taken | (1) No named site, and no real site's look. (2) No entry is taken, and names were checked against the entry titles. (3) Every fight ends in a cage. (4) Horror is the place; comedy is how the Beast sees it |
| LN13 | not mine | The mechanic drafts' routes, for T3 |
| LN14 | not mine | The mechanic module's scales member, for T4 |
| LN15 | not mine | It bound round 3. Its referee's two open items are fixed here, each with a test |
| LN16 | not mine | T6's rule. Even so, every scratch file of mine is in my seat's own folder, and the gate wrote no verdict in the lane |
| LN17 | taken | Built first as given, with a dated comment in the bible and the Combat mark: the play triangle says End turn, and three jokes are in his lines |
| LN18 | taken | Built first as given, with a dated comment in the bible and the Top bar mark: his camera, his telling, and the Site watching; `frame.camera` and `frame.watched` are on `spine.must` |
| LN19 | taken | A runner on every act's spine, the Counting Man's two lines, and eight old things in the pool; `fear.runs` and `fear.yard` are on `spine.must`, and a test holds the runner |
| LN20 | not mine | The harness's |
| LN21 | taken | Each floor's plan, with branching corridors (6.1); a test holds the rows |
| LN22 | taken | Every room's kind and every path are shown before choosing; the key is in plain words, and a test holds it |
| LN23 | taken | The plan is the Site's own paper, marked by its guards, with his route in chalk |
| LN24 | taken | The video site has no name, the Route bar fires nothing, the dress is never a resource, and every control says what it does (5.4, section 9) |

## Done

- One story built from five drafts and three judges. It answers the owner's send-back and carries what he did not fault.
- The bible, the screen marks, the voice page and the synthesis are written. The bible and the synthesis agree word for word.
- Five new tests, two of them regressions for round 3's open items, each confirmed to fail on round 3's bible. The gate passes 16 of 16.
- One ask filed: `T2-plan-settled`.

## Open

- The plan has no run layer in core or the shell (`T2-site-plan`, `T2-plan-settled`). Until it lands, the story checks read rows as days. Section 6.1 makes that true, because every path crosses rows 6 and 10.
- No check holds LN19, LN21, LN22 or LN23 (`LN19-holder`, `LN21-holder`, `LN22-holder`, `LN23-holder`). For now, the game's own tests hold the story's share.
- The game keeps no list of entry titles (`T2-titles-list`). My check ran by script on one seat's extract.
- The second maker's quote in 6.6 is held as a direction until someone reads it again.

## Not done

- No cold read. T7's will be the first, and this yard has never had a whole run told in one character's voice.
- No new web search of the title or of the makers' quotes. I relied on the drafts' and the judges' searches.
- The pool tables of drafts 3, 4 and codex were not read line by line. I took their pieces from the judges' citations and the lines quoted there.
