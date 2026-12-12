# Act 3, The Long Night: staged on the encounter model

> **Superseded (Her Mark stage 4, wave d, 2026-12-11).** This is the first pass's Act 3 (2026-12-06), kept as history. Act 3 as built follows story v2's C8 to C10 and the kit's rules 189 to 193: Augie serves papers (Dot's suit against the Ashworth Trust, his affidavit on top) on Alderman Corwin Ashworth at the Civic Improvement Ball, not a subpoena on the mayor; the Reading Room is Discovery, the Trust's books opened by the court; Graves keeps Ashworth's Mirrors; the last boss is Ashworth in the Ashworth House, in one of ten forms by the kit's pieces, with his Reflection, and not Hale under Crown Hill with Hale's Shadow, the Long Stair or the Spur; there is no Landlord, and the things out of the mirrors are Faceless Guests; the ending is the court and Ida's doorstep (`content.acts[2].ending`), and *dot_willing* is gone. The game is `yard/packages/content-noir/src/act3/` (`spine.ts`, `cases.ts`, `house.ts`, `enemies.ts`, `street.ts`, `flags.ts`, `leads.ts`); the plan is `../../story-v3/STORY.md` sections 5.3, 6.3, 7.4 and 8; the act as built is `../02-story.md` section 5. Every line a player reads is the words table's (`../../words/words.json`).

**Goal.** The owner, 2026-12-06: "I'd like you to go ahead and start building the next two acts just so I can see how they all fit together." This file stages Act 3 so the run can be played from the cold open to the last image. It is a first pass. The numbers are sized to make sense and to hold the run together. Fine tuning waits for Act 1's retuning, and it is not this file's job.

**What this file is.** A design document. No code changed. Act 3 in the story bible (`02-story.md` sections 5, 8, 10) was written before the encounter model (`yard/notes/design-v2/encounter-v2.md`, the rulings in `rulings.md`). The story stands. The staging is redone case by case in the shape of Act 1's content (`yard/packages/content-noir/src/act1/`). Section 11 lists every change from the story bible and its reason.

**Labels.** *Measured* is read off a run named in the source. *Inferred* is reasoning from a measured number. *Guess* is neither. Every number for an Act 3 enemy, step or wave is a guess sized by section 1, until the gameplay loop measures it.

## 0. The act on one page

Act 3 is the rupture. Acts 1 and 2 had no ghost (story section 6). Act 3 opens on a charity ball, the chandeliers die, and something walks out of a gilt mirror. From then on it is the same game turned strange: the same corners of Harrow under the Act 3 colour grade, the same rats, Old Tuesday at the same fire, the same eight street shapes. Two new kinds of figure carry the weirdness by eye. **The League's servants carry light**: Lamplighters with flames on brass poles, the reading lamps, the black lamp on the dais. **The Landlord's things are shadow with one lit window**: the Guests from Below, Hale's Shadow, the Landlord itself.

| Day | What |
|---|---|
| before 1 | The act card: `bg/act/3`, THE LONG NIGHT, and Act 2's twist in one line, "Dot has walked up the Hill to sell the book back." (`run-whole.md` R8) |
| 1 | Cold open: **The Civic Improvement Ball** (one case; reads Act 2's *lapel_lamp*) |
| 2 to 11 | Pool: **The Man in the Rain** (lips), **The Lamplighters' Round** (boot), **Stop Press** (lens). Elites: **Ashworth's Mirrors** (early, key), **The Athenaeum Choir** (late, boot), **Every Death in Harrow** (Hard, book). Street: eight Act 3 street cases |
| 4 | Midpoint lead: **The Reading Room** (book), never cold |
| 5 | The calendar sets *league_knows*: the League's people join ordinary cases |
| 9 | The calendar sets *tenants_out*: a Tenant walks into ordinary cases on turn 2 |
| 12 | Boss: **Under Crown Hill**, Mayor Hale with his Long Night meter beside Augie's case, the Landlord as the room, Dot on the dais. Two forms: **The Long Stair** (default) and **The Spur** (Act 2's *survey_read*) |
| after | The ending: the *Ledger*'s headline, Ida's doorstep (two ways, by *dot_willing*), the last image under the Viaduct (two ways, by *joe_put_down*), then Room 9's win |

The elites each set a flag the boss reads. That is what makes them the risk a strong player chooses in Act 3: a relic now, and an edge in the last fight.

## 1. How the numbers were scaled

Act 1's numbers as committed (`act1/enemies.ts`, `elites.ts`, `boss.ts`; `tune-attrition.notes.md` in `yard-core2`) are the base. Act 3 multiplies them by the growth of the deck that reaches it.

| Quantity | Act 1 as committed | Act 3 | Factor and why |
|---|---|---|---|
| A regular's HP | 18 (Pickpocket, Goon, Ragpicker, Mack, Buzzard), 24 (Yard Bull), 32 (Mugger) | 30 to 48; the Hollow Man 90 | ×2.2. The Act 1 expert deals about 25 a turn mid-act (encounter v2 1.2, inferred there). An Act 3 deck with 8 to 10 relics and half its offers upgraded (rule 125) deals about twice that (guess, from Spire's act-on-act growth) |
| A regular's hit | 5 to 7; the Yard Bull's Club 11 | 8 to 13; the Pale Crawler's Bite 12 | ×1.6. Block grows less than damage: Duck's 5 becomes about 8 with an upgrade and a Block relic (guess) |
| First wave of an ordinary case | 18 to 50 HP | 70 to 135 HP | ×2.2 to 2.7, the story bible's 67 to 119 widened at the top for the Hollow Man |
| Incoming, turns 1 to 3 (lint 8) | normal 5 to 12; elite 9 to 20; boss 10 to 16 | normal 10 to 24; elite 16 to 32; boss 20 to 32 | ×2 for normal and boss, ×1.6 for elites, whose Act 1 top already moved ×1.4 in tune-attrition. The elite floor is 16, above Act 2's 14 (`run-whole.md` R6) |
| Calendar tops (rule 185, read idle) | 30 from day 5, 45 from day 9 | 48 from day 5, 64 from day 9 | ×1.6 and ×1.4: Act 3's day people are one regular each, not Act 1's growing Muggers |
| Symbols in an ordinary case | 6 or 7 (streets 7) | 11 to 13 | ×1.7. A late Act 1 deck spends about 4 symbols a turn (measured, `street.ts` header). An Act 3 deck spends about 4.5 to 5 (inferred: more two-symbol cards, Hunch relics). Act 3's ordinary fights should run 4 to 5 turns (bible 3.3; Spire's later acts, BRIEF 5.2) |
| Elite | 36 to 44 HP; 6 symbols and a Defeat | 100 to 120 HP; 12 or 13 symbols and a Defeat | ×2.7 HP: the elite is where a build is tested |
| Boss | the Ragman 140 HP; 12 symbols and a Defeat | Hale 280 HP; 20 symbols and a Defeat | ×2 HP; Act 3's boss turns should be 9 to 10 |

The Sewer Rat stays at 5 HP and Bite 2. The owner's wine cellar is played with it, and in Act 3 rats are a swarm that runs from something worse, not a threat of their own.

## 2. The enemies

Seven regulars, the shared Sewer Rat, Hale's Shadow (counted with the boss, mechanics section 5), three elites and the boss. Patterns use the bible's ops. **How** is the intent's weapon glyph; "reach" is a new one (section 9, ask 4).

### 2.1 Regulars

| Enemy | Role | HP | Pattern (in order; "then" starts the cycle) | What grows the longer he lives | Art |
|---|---|---|---|---|---|
| **Lamplighter** | hitter; fills a lamp meter | 40 | Brass Pole (10, club), Chalk Your Palm (5, fist, and a Chalked Palm into your discard), then Light a Lamp (Advance 1 on its case's meter; with no meter, Flare: 6 to you, flame) and Brass Pole (10) in turn | each one lights the case's lamps, and each chalks your palm once: a Junk card that stays until the act's boss case closes (rule 145) | new, 3 poses |
| **Masked Guest** | support; never attacks | 36 | Ring for the Staff (a Lamplighter arrives, up to 2), Shield (12 Block to the enemy on its left, or itself if none), in turn | the room stays staffed: kill a Lamplighter and he rings for another | new, 3 poses |
| **Usher** | bruiser; makes a step bigger | 44 | Show You Out (10, club, and 1 Grit), Hush (its case's step asks 1 more, once), then Show You Out every turn | +1 Grit a swing: 10, 11, 12, 13 | new, 3 poses |
| **Chorister** | support | 40 (sample 34) | Hold the Note (every enemy 1 Grit), then Hymnal (9, club) and Hold the Note in turn | every enemy +1 Grit every other turn | exists (`char.chorister`) |
| **Hollow Man** | wall; leaves when named | 90 | Stands (Hesitate), then Reaches (13, reach) and Stands in turn | nothing: he waits, and the people around him grow | new, 3 poses |
| **Guest from Below** | Tenant | 30 | Strikes (8, reach, and 2 Grit) every turn; when any step fills, it leaves (rule 140) | +2 Grit a strike (8, 10, 12, 14); its window brightens with each stack (code) | new, 3 poses |
| **Pale Crawler** | bruiser | 48 | Bite (12, bite, and 2 Bleeding on you), Into the Dark (15 Block), in turn | Bleeding on you | new, 3 poses |
| Sewer Rat (Acts 1, 3) | swarm | 5 | Bite (2) | nothing | exists |

Every regular passes lint 16: each attacks, calls or fills a meter at least once in every two actions. The Lamplighter's Light a Lamp falls back to a Flare where no meter exists, so a Lamplighter is never two quiet turns (the story's version was, outside a meter case). The Usher swings first, so a case that opens with him has a hit on enemy turn 1. The Chorister's numbers change from the committed sample (34 HP, Hymnal 6), and `content.test.ts`'s test named "the Chorister opens with Hold the Note ... Hymnal (6)" changes with them.

### 2.2 Hale's Shadow (counted with the boss)

| Enemy | HP | Pattern | Grows | Art |
|---|---|---|---|---|
| **Hale's Shadow** | 70 | Long Arm (16, reach), Stand Over You (3 Exposed on you), in turn | Exposed on you every other turn | derived from Hale's poses: filled flat plum-black, leaning at an angle no body holds |

### 2.3 Elites

| Elite | HP | Pattern | Grit (lint 17) | Flag read |
|---|---|---|---|---|
| **Alderman Corwin Ashworth** | 110 | A Long Look (2 Shaken on you), then Glass Edge (16, knife), Turn Away (18 Block, 2 Grit), Glass Edge (16), Show You Yourself (2 Shaken, 2 Exposed on you), repeating | Turn Away, once in every four | *letter_found*: A Long Look becomes Hesitate (rule 139): "He's reading his own letter in your hand." *letter_burned*: A Long Look becomes Nothing to Hide (2 Grit on himself; rule 139): "Ashworth's papers burned. He has nothing left to fear." The two never both hold (`run-whole.md` R4). |
| **Honoria Vail**, choirmistress | 100 | Crescendo (6 three times, club), Downbeat (every enemy 1 Grit), Crescendo, Rest (Hesitate), repeating | Downbeat, once in every four | none |
| **Recorder Josiah Penhallow** (Hard) | 120 | Strike Through (16, knife), Enter It in the Book (a Chalked Palm on top of your draw pile, and 1 Grit), in turn | every other action | none |

### 2.4 The boss

**Mayor Ambrose Hale**, 280 HP (Hard 308, rule 137). A rival: his meter, **the Long Night**, 5 boxes, stands beside Augie's case and is filled by his Advance intents.

| | Pattern |
|---|---|
| Opener | Opens the Book (Advance 1, 1 Grit) |
| Cycle | Gavel (20, club), Recite (Advance 1, 15 Block), Harrow Endures (Advance 1, 1 Grit) |
| After *Smash the black lamp* fills (rule 139) | Recite becomes Sash of Office (2 Shaken, 2 Exposed on you); Harrow Endures becomes Harrow Remembers (12 twice, club, and 1 Grit) |
| After *Talk Dot down* fills | Harrow Endures becomes Harrow Endures, Alone (1 Grit, no Advance): the rite wants a willing successor on the dais |
| With *hymn_broken* | Opens the Book becomes Hesitate: no choir, and he waits for a hymn that does not come |
| With *october_struck* | Recite becomes Recites a Struck Name (15 Block, no Advance) |

Unhindered he advances on enemy turns 1, 3, 4, 6 and 7, so the Long Night falls at the end of enemy turn 7 (inferred from the pattern). The story's order filled it on the fourth Recite, about turn 12, which never threatens a 9-turn fight. Each swap that touches Recite or Harrow Endures also covers that action's flag form (implementation note). He gains Grit at least once in every three actions in every form (lint 17).

**The Long Night** (the rival's result, rule 61): Hale's Shadow stands up off the floor and arrives, and *Smash the black lamp* is Rewritten to "Defeat Hale's Shadow, or 7 of boot". On screen every painted light in the chamber goes out but the black lamp and the Landlord's windows (a client cue on the meter filling; no data).

**The Landlord** is the room: the Scene of the boss case, acting at the mirror.

| Order | Intent | Glyph |
|---|---|---|
| 1 | Leans Closer: 6 to you (damage, not an attack) | reach, 6 |
| 2 | A Tenant Steps Out: a Guest from Below arrives, up to 1 | door with a lit-window face |
| 3 | The Lamp Burns Black: every enemy 1 Grit | the black lamp, +1 |

Swaps (rule 139): once *Smash the black lamp* fills, The Lamp Burns Black becomes Leans Closer (the lamp is gone, so it reaches instead). With *column_pulled*, A Tenant Steps Out becomes It Waits (Hesitate): the rent is eleven short. The Landlord's image grows a step each time it leans closer (code).

## 3. The cases

Every case below gives its place, opening line, the people in the picture, the first wave, the later waves with their turn, their way in and their tell, the beats in order with each step's symbols, on-fill, and Augie's spot, pose and facing, the background changes, the fight path, what it pays, and the one thing it asks that no other case asks. Spots are shares of the plate's width. Every Augie spot is at 0.38 or left of it, clear of a row of four enemies by his width (lint 20). Enemies stand in the right-hand slots unless a line says otherwise. "Turn 4 or 5" is rule 178's coin.

An ordinary case pays 5 HP, 15 gold and a card (rule 96; in Act 3 half the commons and uncommons come upgraded, rule 125). An elite pays 30 gold, a choice of 2 relics (ruling 23) and a card at 50/40/10. The boss pays 100 gold and wins the run (rule 102).

### 3.1 Cold open: The Civic Improvement Ball (day 1)

**Place.** New plate `bg/case/the_civic_improvement_ball`: the Athenaeum's long ballroom. French doors at the far left (0.03), a small bandstand at the back left (0.18 to 0.32), three chandeliers overhead, the receiving line at the back centre (0.50), and on the right wall a gilt mirror tall as a door (0.86), a way named `mirror`. A service door at the far right (0.96), a way named `service_door`. Not raining.

**Opening.** Augie: "His Honor gets served tonight, charity ball or not."

**In the picture.** Mayor Hale, receiving at the back centre (0.50, lift 0.08), a bystander: white tie, sash, carnation, a glass in hand. The band is painted in the plate and keeps playing in every beat (audio).

**First wave.** An Usher shown as "the house usher" and a Lamplighter shown as "a footman", come to put the gatecrasher out.

**Later waves.**

| Wave | Enemies | Comes | Way | Tell |
|---|---|---|---|---|
| 2, the rupture | a Guest from Below, a Masked Guest shown as "a guest who doesn't run" | when *Serve the subpoena* fills (call), or the room is cleared; no turn of its own | the mirror | none of its own (it is called); the step card's on-fill glyph shows a door with a lit-window face and a mask |
| 3, last | two Lamplighters, poles lit, and a Masked Guest | turn 4 or 5, or the room cleared | the service door | the turn before, the service door's glass shows two flames and a mask, ×3 |

**Scene.** The Band: no intent.

**Beats.**

| Beat | Step | Asks | On fill | Augie | Picture and people |
|---|---|---|---|---|---|
| 1 | *Serve the subpoena* | 4 of lips or boot; starts with 2 with *lapel_lamp* (rule 141) | the next wave (the rupture); Rewrite step 2 to *What is that* | 0.34, lips, facing right, subject Hale | the lit ballroom |
| 2 | *Out the side door*, shown until the Rewrite; then *What is that* | 4 of boot or key; rewritten to 4 of book | (the Guest from Below leaves by its own hook) | 0.30, book, facing right, subject the mirror (0.86, lift 0.3) | opens with a panel and the dark: see below |
| 3 | *Out of the ballroom* | 4 of boot or key (the Usher's Hush aims here: +1) | case closes | 0.12, force, facing left, subject the French doors (0.03) | Hale is gone into the mirror (people: none) |

**Beat 2 opens with the rupture.** One wordless panel, `panel.ball` (masked guests looking up as the chandeliers die), for 2.5 seconds or until input, then the plate cuts to the same room with the lights out: the plate under a "lights out" grade, with `fx.mirror_door` laid over the mirror's way (section 9, asks 1 and 2). Hale steps back to the mirror (person, 0.84, lift 0.1) and says the beat's line: "Do enjoy the music, Mr. Sloane." The rupture wave walks out of the glass: the Tenant's lit window and the Lamplighters' flames are the only lights in the room. When *What is that* fills, the Tenant goes back into the glass and Hale follows it (beat 3 clears the people).

If the room is cleared before Augie serves the subpoena, the rupture wave walks out of the mirror under the lit chandeliers, and the lights die when Hale takes the paper. Both orders make sense in the fiction, and every line meets the rupture: the case cannot close before beat 1 fills or the room is cleared, and either brings the wave.

**Pressure.** Turns 1 to 3 show 20, 5, 17 (Usher 10, Hush, 11; Lamplighter 10, Chalk 5, Flare 6): in Act 3's band of 10 to 24, average 14.

**Passing by fighting.** Yes: the usher and the footman, the Tenant and its guest, and the last three. About 260 HP.

**Pays.** An ordinary case's pay. No flag.

**The question.** Serve him now and bring the dark, or put the staff down first, which brings it anyway?

**Asks of no other case.** A step whose name and symbols change under you: the act's surprise is a Rewrite.

### 3.2 Midpoint: The Reading Room (day 4 lead, hint book)

**Place.** New plate `bg/case/the_reading_room`: the Athenaeum library after hours. A long reading table across the left half with five green-shaded gas lamps down it, unlit; tall shelves and a gallery rail behind; tall windows at the far right. Dot's end of the table is the far left.

**Opening.** Dot: "Can't read it. Can't burn it. You read it, mister."

**In the picture.** Dot Pruitt at the table's end (0.08), clutching the black book, a bystander: Act 2's `person.dot`, in the coat-check dress she ran in. When beat 1 fills she comes to the table beside him (0.22, lift 0.02).

**First wave.** An Usher shown as "the night porter" (he sold the meeting to the League) and a Lamplighter.

**Rival.** *The reading lamps*, meter 3, filled by Lamplighters (lint 18). Each box lights one of the five table lamps in the picture (a client cue). Result: a Guest from Below arrives out of the stacks, up to 2. A Lamplighter defeated lights no more (rule 62).

**Later waves.**

| Wave | Enemies | Comes | Way | Tell |
|---|---|---|---|---|
| 2 | a Lamplighter | turn 2, or the room cleared | the right edge | turn 1: a pole's flame and one face |
| 3, last | two Ushers and a Masked Guest, the League come to close the library | turn 4 or 5, or the room cleared | the right edge | the turn before: three faces, ×3 |

**Beats.**

| Beat | Step | Asks | On fill | Augie | People |
|---|---|---|---|---|---|
| 1 | *A reason to trust* | 3 of lips | Dot hands him the book | 0.18, lips, facing left, subject Dot | Dot at 0.08 |
| 2 (together) | *Tuesday's marks* | 5 of book; starts with 1 for each of *tuesday_taught* and *mark_copied* (Act 1) | | 0.28, book, facing right, subject the table (0.36) | Dot at 0.22 |
| | *Names for the missing* (the Ushers' Hush aims here) | 5 of lens or book | | 0.34, look, facing right | |

Optional: *Page nine*, 1 of lens; sets *joe_named* ("Whistling Joe is on page nine"). A run that missed Act 1's chain can still name the man in the rain.

Beat 2's line, from Dot: "Page eleven's me, mister. Nobody looks for girls like me." **Together**, because reading the chalk and matching it to the missing are one job over one book, in either order. Beat 1 comes first because she will not let go of the book until she trusts him.

**Pressure.** Turns 1 to 3 show 20, 15, 16, average 17. The meter fills on enemy turn 5 if neither Lamplighter falls (Lights on turns 3, 4 and 5, inferred from the pattern), so a slow reader meets a Tenant; a fast killer clears the room and meets the League's closers.

**Passing by fighting.** Yes, and it sets *rent_roll_read* as cracking does: rule 181 pays "the same rewards", and Sorkin's case sets *sorkin_tickets* when passed. Once the room is quiet she hands it over (`run-whole.md` R5).

**Calendar.** From day 5, another Lamplighter in the first wave and an Usher in the last. From day 9, a Guest from Below in wave 2.

**Pays.** An ordinary case's pay; on close, passed or not, *rent_roll_read*.

**On close, in the log.** "Dot kept page eleven. A gentleman walked her up the Hill." This is how she comes to stand on the dais in a League coat (`run-whole.md` R1).

**The question.** Read while the lamps are lit around you, or put out the lighters and bring the closers early?

**Asks of no other case.** A race against a meter you can see filling in the picture itself, one lamp at a time.

### 3.3 A3-1, The Man in the Rain (pool, hint lips)

**Place.** `bg/case/the_jungle_under_the_viaduct` (Act 1's plate) under the Act 3 grade, raining. The lean-tos stand empty: the jungle is gone.

**Opening.** Old Tuesday: "Looks like Whistling Joe. I won't go nearer."

**In the picture.** Old Tuesday at the end of the block, at his oil-drum fire at the left edge (0.03), a bystander. He stays there through the case.

**First wave.** The Hollow Man shown as "the man in the rain" (first slot, 0.62), standing like a lamppost, and an Usher shown as "the League's usher", come to take him back.

**Later waves.**

| Wave | Enemies | Comes | Way | Tell |
|---|---|---|---|---|
| 2, last | two Ushers: the hearse has pulled up | turn 4 or 5, or the room cleared | the right edge | the turn before: two faces in black, ×2 |

**Beats.**

| Beat | Step | Asks | On fill | Augie |
|---|---|---|---|---|
| 1 | *His chalked palms* | 5 of lens or lips (look at them, or call to Tuesday) | | 0.32, look, facing right |
| 2 | *Say his name* (names the Hollow Man; the Ushers' Hush aims here) | Defeat the Hollow Man, or 6 of lips; starts with 3 with *joe_named* | the Hollow Man leaves: he walks off into the rain toward Tuesday's fire | 0.34, lips, facing right |

**In order**, because the name is read off the palms.

**Pressure.** 10, 13, 11 (the Usher 10, Hush, 11; the Hollow Man Stands, Reaches 13, Stands), average 11.3.

**Passing by fighting.** Yes, and it means killing Joe: 90 HP of a man who mostly stands there.

**Calendar.** From day 5, a Lamplighter for the yard lamp in the first wave and an Usher in the last. From day 9, a Guest from Below on turn 2.

**Pays.** An ordinary case's pay. On close, if the Hollow Man was defeated rather than named, *joe_put_down* (section 9, ask 6), which the last image reads.

**The question.** Kill the man or say his name?

**Asks of no other case.** A choice the ending remembers: the game notices whom Augie hits and whom he talks down (story section 1).

### 3.4 A3-2, The Lamplighters' Round (pool, hint boot; the act's straight fight)

**Place.** `bg/case/chalk_on_the_water_tower` (Act 1's Kessler yards) under the Act 3 grade, at dusk. The painted street lamp at the left (0.07) is the new gas lamp nobody paid for.

**Opening.** The gentleman: "Forty-two lamps tonight. You'll want to stand clear, sir."

**In the picture.** No bystander.

**First wave.** A Lamplighter and a Masked Guest shown as "the gentleman", who keeps the round staffed.

**Scene.** *The new lamp*, at the lamp post (0.07, lift 0.45): Lamplight, 2 Exposed on you, every enemy turn. Once *Put out the lamp* fills it becomes Dark (nothing; rule 139).

**Later waves.**

| Wave | Enemies | Comes | Way | Tell |
|---|---|---|---|---|
| 2, last | a Lamplighter and an Usher shown as "the gentleman's man" | turn 4 or 5, or the room cleared | the yard office (Act 1's way) | the turn before: a flame and a face in black at the office door, ×2 |

The gentleman's Ring for the Staff brings the second Lamplighter on turn 1.

**Beats.**

| Beat | Step | Asks | Augie |
|---|---|---|---|
| 1 | *Put out the lamp* | 5 of boot or key | 0.16, force, facing left, subject the lamp post (0.07, lift 0.35) |
| 2 | *Break up the round* | 6 of boot or lips | 0.32, boot, facing right |

**In order**: the lamp is why they came.

**Pressure.** 10, 22, 13, average 15. Turns 2 and 3 are under the lamp's Exposed: every hit lands half again.

**Passing by fighting.** Yes, and it is built for it: three Lamplighters, the gentleman and his man, 196 HP. A boot deck that puts out the lamp first and fights in the dark is the Bruiser's Act 3 case.

**Calendar.** From day 5, a Lamplighter more in the first wave and in the last. From day 9, a Guest from Below on turn 2.

**Pays.** An ordinary case's pay. No flag.

**The question.** Put out the lamp and fight in the dark, or kill them in its light?

**Asks of no other case.** A room that helps the enemy: the light itself makes Augie take more.

### 3.5 A3-3, Stop Press (pool, hint lens, open 2)

**Place.** New plate `bg/case/stop_press`: the *Harrow Ledger*'s composing room at midnight. A brass-caged wicket at the far left (0.05), a row of Linotype machines along the left wall, the imposing stone at the centre (0.44) with a page of type locked in its iron chase, the press's dark bulk at the right.

**Opening.** An Usher: "This copy is the League's, sir. Kindly step back."

**In the picture.** The night foreman behind his wicket (0.05), a bystander.

**First wave.** Two Ushers, guarding the copy.

**Later waves.**

| Wave | Enemies | Comes | Way | Tell |
|---|---|---|---|---|
| 2, last | two Lamplighters and a Masked Guest: the gentleman who sent the copy comes to see it run | turn 4 or 5, or the room cleared | the right edge | the turn before: two flames and a mask, ×3 |

**Beats.**

| Beat | Step | Asks | Augie |
|---|---|---|---|
| 1 | *The reversed type* | 5 of lens or book; starts with 1 with *fire_unanswered* | 0.34, look, facing right, subject the stone (0.44) |
| 2 (together) | *The foreman* | 3 of lips | 0.18, lips, facing left, subject the foreman |
| | *Pull the column* (both Ushers' Hush aim here) | 4 of key or lens (the quoin key, or finding which slugs are the column) | 0.34, key, facing right, subject the stone |

**In order, then together**: the type is read first, to know which column; then holding the press and lifting the column are two jobs at once.

**Pressure.** 20, 0, 22, average 14. Each Usher left standing to his second action makes *Pull the column* ask 1 more.

**Passing by fighting.** Yes.

**Calendar.** From day 5, a Lamplighter in the first wave and an Usher in the last. From day 9, a Guest from Below on turn 2.

**Pays.** An ordinary case's pay; on close, passed or not, *column_pulled* (the column is pulled once the room is quiet).

**The question.** Kill an Usher before he hushes the room, or carry the heavier column?

**Asks of no other case.** A step that grows by how long two named men stand: the Act 3 answer to the Dips' story stop.

### 3.6 A3-4, Ashworth's Mirrors (early elite, hint key)

**Place.** Beat 1: the painting `bg/act/3`, Ashworth's iron gate at the top of Crown Hill with the house behind it (used as a case plate under the key `bg/case/ashworths_gate`, section 9, ask 7), Act 3 grade, night. Beats 2 and 3: `bg/case/ashworth_study` (Act 1's study), Act 3 grade, every lamp lit. The gilt mirror over the hearth (0.50, lift 0.45) now shows dark: `fx.mirror_door` over it.

**Opening.** Ashworth, from his lit doorway behind the gate: "Forty mirrors, Mr. Sloane. Abe Sorkin never asked why."

**In the picture.** No bystander: Ashworth let his staff go.

**First wave.** A Lamplighter shown as "the Hill's lamplighter" and a Masked Guest shown as "a brother of the League".

**Later waves.**

| Wave | Enemies | Comes | Way | Tell |
|---|---|---|---|---|
| 2 | Alderman Ashworth | turn 2, or the room cleared | waits in his lit doorway behind the gate (0.50, lift 0.12), a waiting figure (rule 184) | turn 1: his rim lights |
| 3, last | two Guests from Below | turn 5 or 6, or the room cleared, and again each time it is cleared (rule 182) | out of the mirror in the study; out of the house's dark (the right edge) if the gate is still shut | the turn before: two lit-window faces, ×2 |

**Beats.**

| Beat | Step | Asks | Augie | Picture |
|---|---|---|---|---|
| 1 | *The front gate* | 4 of key | 0.34, key, facing right, subject the lock (0.42) | the gate |
| 2 (together) | *What the glass shows* | 5 of lens or book | 0.36, look, facing right, subject the mirror | cut to the study |
| | *Defeat Alderman Ashworth* | Defeat | 0.38, boot | |
| 3 | *Break it* | 4 of boot or key | 0.38, force, facing right, subject the mirror | held |

Beat 2's line, from Ashworth: "It doesn't show the room. It shows the rent." **Together**, from the owner's sentence (BRIEF 1.4: "defeat the elite and also resolve the symbols"): the glass is read while he cuts, or he is put down first.

**Pressure.** 10, 15, 27 (the Lamplighter 10, Chalk 5, Flare 6; the gentleman's Ring brings a second Lamplighter on turn 1; Ashworth's Long Look on turn 2, Glass Edge 16 on turn 3), average 17.3, inside the elite band of 16 to 32.

**Passing by fighting.** No. Until the mirror is broken, its Tenants come back each time the room is cleared.

**Pays.** An elite's pay; on close, *mirror_broken*.

**The question.** Read the glass while he cuts at you, knowing what comes out of it each time his room is empty?

**Asks of no other case.** Breaking the thing the enemies come out of, as the last beat.

### 3.7 A3-5, The Athenaeum Choir (late elite, hint boot)

**Place.** New plate `bg/case/the_athenaeum_choir`: the rotunda. A round marble floor under a coffered dome, tall bronze doors at the left, a conductor's stand with a hymn board at the centre (0.46), curved risers at the right where a pale row of surplices stands in the shadow, painted, mouths open.

**Opening.** Honoria Vail: "We are forty voices, sir. You make forty-two." (Getting in before eight happened before the fight, so it is the opening, not a step.)

**First wave.** Honoria Vail at the front (0.62) and two Choristers on the risers (0.77, 0.92).

**Later waves.**

| Wave | Enemies | Comes | Way | Tell |
|---|---|---|---|---|
| (on-fill) | the Forty-First: a Guest from Below in a choir robe | when *Count the voices* fills (rule 138's summon) | out of the pale row on the risers | the step card's glyph: a lit-window face in a surplice |
| 2, last | two Choristers, the second rank | turn 5 or 6, or the room cleared, and again each time | the risers | the turn before: two open mouths, ×2 |

**Beats.**

| Beat | Step | Asks | On fill | Augie |
|---|---|---|---|---|
| 1 | *Count the voices* | 6 of lens or lips | the Forty-First steps out of the choir | 0.28, look, facing right |
| 2 (together) | *Break the hymn* | 6 of boot or book (smash the board, or read the hymn wrong) | every Chorister's Hold the Note becomes Hymnal, and Vail's Downbeat becomes Downbeat, Alone (2 Grit on herself) (rule 139; `run-whole.md` R10) | 0.36, force, facing right, subject the hymn board (0.46, lift 0.25) |
| | *Defeat Honoria Vail* | Defeat | | 0.38, boot |

**Pressure.** 18, 24, 27, average 23. Every enemy gains about 3 Grit in two turns while both Choristers sing, so the room grows faster than any other in the act (inferred from the patterns).

**Passing by fighting.** No.

**Pays.** An elite's pay; on close, *hymn_broken*.

**The question.** Break the hymn and stop the room growing, at the price of a choir that sings at you every turn, or put Vail down in a room that grows?

**Asks of no other case.** A step that stops a whole room growing, at a price. Act 2's Deacon also grows his room, and there only killing answers it (`run-whole.md` R10).

### 3.8 A3-6, Every Death in Harrow (Hard-only elite, hint book)

**Place.** New plate `bg/case/every_death_in_harrow`: the County Recorder's office in City Hall after six. Ledger shelves to the ceiling along the left wall with a rolling ladder (0.06), a long oak counter with a brass wicket at the centre (0.45), a tall case clock, and unlit gas lamps on brackets down the right wall.

**Opening.** Penhallow: "Office is closed, sir. Death keeps regular hours."

**First wave.** Recorder Penhallow and a Lamplighter.

**Rival.** *The office lamps*, meter 2, filled by the Lamplighter. Result: a Guest from Below arrives, up to 1.

**Later waves.**

| Wave | Enemies | Comes | Way | Tell |
|---|---|---|---|---|
| 2, last | a Lamplighter and an Usher shown as "the night clerk" | turn 5 or 6, or the room cleared, and again each time | the right edge | the turn before: a flame and a face, ×2 |

**Beats.**

| Beat | Step | Asks | Augie |
|---|---|---|---|
| 1 | *The October ledgers* | 6 of book | 0.20, book, facing left, subject the shelves (0.06, lift 0.3) |
| 2 (together) | *The signature* | 6 of lens or book | 0.34, look, facing right, subject the counter (0.45) |
| | *Defeat the Recorder* | Defeat | 0.38, boot |

Beat 2's line, from Augie: "Same hand since 1849. Ambrose Hale, every October."

**Pressure.** 26, 5, 17, average 16. The Recorder's book puts a Chalked Palm on top of the draw pile every other turn, so the next hand is short a card unless the deck scries or thins.

**Passing by fighting.** No.

**Pays.** An elite's pay; on close, *october_struck*.

**The question.** Read the ledgers with a dead card on top of every draw?

**Asks of no other case.** A fight against the next draw, not the current hand: Legwork's and Scholar's filtering is the answer (bible part 4 on Chalked Palm).

### 3.9 Boss: Under Crown Hill (day 12)

**Place.** New plate `bg/case/under_crown_hill`: a brick vault older than the city, its floor worn to a dish. At the far left a stone stair comes down the wall to an iron chancel rail with a gate (0.22); under the stair, the rusted gate of the Crown Line spur stands open (0.08). At the centre a low round dais (0.50) with a tall black iron lamp whose flame burns black (0.47, lift 0.2), and chalk marks round the dais. On the right wall, a silver mirror tall as a door in a sick-gold frame (0.84), a way named `mirror`, with `fx.mirror_door` in its glass and the Landlord's image behind it.

**In the picture.** Dot Pruitt on the dais (0.50, lift 0.10) in a League coat too big for her, never bound, a bystander, the whole fight. The plate is mirrored for beat 4 and the dais stays at the centre, so she stays on it.

**The forms** (rule 107 chooses by flags, the Ragman's way, `act1BossDef`):

| | The Long Stair (default) | The Spur (*survey_read*, from Act 2) |
|---|---|---|
| How he came | down the League's stair from the Athenaeum | up the tunnel that bends to no station (story section 6: the tunnel leads to the chamber) |
| Opening | Hale: "Harrow endures, Mr. Sloane. Somebody always pays the rent." | Augie: "Tunnel to no station. Here's the station." |
| First wave | Hale, two Ushers | two Pale Crawlers |
| Hale | in the fight from turn 1, his meter at work at once | a wave of his own: turn 4 or 5, or when *Read the working backwards* fills (call), or the room cleared; he comes down the stair at the left and walks to the fight line |
| Step 1 asks | 4 of key or lips (the gate's lock, or talking the Ushers into opening it) | 4 of key or boot (the gate's lock, or forcing it) |
| Augie on step 1 | 0.16, key, facing right, subject the gate (0.22) | 0.16, force, facing right, subject the gate |
| Beat 3's line | none | Hale: "You came in the back way, Mr. Sloane." |

**The Spur's call.** If Hale has already come on his turn, *Read the working backwards*'s call brings the next wave, the Tenants, as *The tickets* does in Sorkin's Vault.

**Later waves (both).** The last wave is two Guests from Below out of the mirror: when the room is cleared, and again each time (rules 180, 182). They leave each time a step fills, so they press hardest in beat 4, whose one step ends the case. Tell: none of their own; the aim preview shows the mirror's door with two lit-window faces.

**Rival.** *The Long Night*: section 2.4.

**Scene.** The Landlord: section 2.4, acting at the mirror.

**Beats.**

| Beat | Step | Asks | On fill | Augie | Picture |
|---|---|---|---|---|---|
| 1 | *Into the chamber* | by form, above | | by form | the chamber |
| 2 | *Read the working backwards* | 5 of book or lens; starts with 2 with *rent_roll_read* | (the Spur) the call: Hale | 0.30, book, facing right, subject the chalk round the dais (0.46, lift 0.05) | held |
| 3 (together) | *Smash the black lamp* (the Long Night's Rewrite aims here) | 5 of boot | Hale's and the Landlord's swaps (section 2.4) | 0.36, force, facing right, subject the black lamp (0.47, lift 0.2) | held |
| | *Defeat Mayor Hale* | Defeat | | 0.38, boot | |
| 4 | *Shut the door* (the Ushers' Hush aims here) | 6 of key or book; starts with 2 with *mirror_broken* | case closes | 0.22, force, facing left, subject the mirror (0.14) | the reverse shot: plate mirrored, the mirror on Augie's side |

Optional: *Talk Dot down*, 3 of lips, Augie at 0.32, lips, facing right, subject Dot. Reward: *dot_willing*; Hale's Harrow Endures loses its Advance (section 2.4); Dot steps off the dais and comes to stand behind Augie (0.08; section 9, ask 5). In the reverse shot that puts her beside him at the mirror, her tin of lockpicks out.

Beat 2's line, from Dot: "They take who nobody looks for. I won't be taken." Beat 4's line, from Augie: "Rent's paid, Landlord. Nobody else goes in."

**Why this order.** The working is read before the lamp is smashed, because nobody breaks what he cannot read. The lamp and Hale go together, from the owner's sentence for elites and bosses (BRIEF 1.4): the lamp can be smashed while Hale still swings, or Hale put down first. The door is last because shutting it is the end of the Long Night, and the camera turns round so the door is on Augie's side (the Ledger Cage's reverse shot).

**Pressure.** The Long Stair: 26, 21, 30 (Ushers 10, Hush, 11 each; Hale's Gavel 21 on turn 2; the Landlord's 6 on turn 1, a Tenant out on turn 2 who strikes 8 on turn 3), average 25.7. The Spur: 30, 0, 32 (Bites 24 and the Landlord's 6; the Crawlers' Into the Dark; Bites and the Tenant), average 20.7. Both inside the boss band of 20 to 32.

**The race.** Hale's meter falls at the end of enemy turn 7 unless the lamp is smashed (beat 3), Dot is talked down (his Harrow Endures stops advancing), or the Hard elite struck his October (his Recite stops). Beats 1 and 2 are 9 symbols, less with *rent_roll_read*. An expert reaches the lamp on turn 3 or 4 (inferred at 4.5 symbols a turn); a newcomer meets the Long Night. In the Spur the meter starts only when Hale arrives, so the Spur is the form where the player has the jump (Sorkin's Vault's shape), earned by reading the Steward's survey in Act 2.

**Passing by fighting.** No.

**Turn by turn (the Long Stair, an expert with 26 cards, 9 relics, 61 HP; inferred).** Turn 1: a key and a lips open the gate's lock halfway; Hale opens his book (Long Night 1). Turn 2: the gate fills and two book carry to the working (2 of 5 already with *rent_roll_read*); Hale's Gavel lands on Block; a Tenant steps out. Turn 3: the working fills, and the Tenant goes back into the glass; Recite (2). Turn 4: three boots on the lamp, the rest of the hand into Hale; Harrow Endures (3). Turn 5: the lamp smashes, Hale's pattern turns to Sash and Harrow Remembers, and the lamp stops feeding Grit. Turns 5 to 9: Hale's 280 HP against about 30 a turn after spends; two lips go on Dot on a turn with a spare pair. Turn 9 or 10: Hale falls, the Tenants come through the mirror, the camera turns, and six key or book shut the door. About 10 turns for 25 to 35 HP (guess), the bible's Act 3 boss band.

**The question.** Do you race Hale's Long Night to the black lamp, and do you spend your talk on Dot while you do?

**Asks of no other case.** A meter that three different things can stop: the lamp, the girl, and the elite you fought last week.

### 3.10 The ending, both ways

What the player sees after *Shut the door* fills, in order. Each picture holds for 2.5 seconds or until input, as an opening does. Words are only those quoted.

1. **In the chamber.** The mirror slams shut on the dark. The Landlord's last lit window goes out, the black lamp's flame goes out, and the glass shows only the chamber: Augie, and Dot (on the dais, or beside him). Without *dot_willing*, Augie takes Dot by the arm and hauls her off the dais; with it, she is already beside him.
2. **No rewards.** Rule 102 is reworded: closing the Act 3 boss's case wins the run and pays nothing (`run-whole.md` R9). The ending follows at once.
3. **The *Ledger*.** New panel `panel.ledger`: morning, a stack of the *Harrow Ledger* on the Ninth Street newsstand from Act 1. The headline, set by code: MAYOR HALE DEAD AT 71 / HEART FAILURE. Below the fold: LEAGUE NAMES NEW CHAIRMAN. No other words.
4. **Ida's doorstep**, by *dot_willing*:
   - **With it**, `panel.doorstep_home`: Ida's doorstep in the Flats, morning. Dot in the too-big League coat, sleeves rolled, presses the knotted handkerchief with four dollars into her mother's cracked red hands. Augie stands a step below, hat in his hand. Dot: "It's four dollars, Ma. It's what there is." (Her mother's own line from the story's section 7, given back.)
   - **Without it**, `panel.doorstep_shut`: the same doorstep. Dot goes in without looking back, and the door is closing. Augie is alone on the step with the knotted handkerchief in his hand. No words.
5. **The last image**, by *joe_put_down*, wordless:
   - **Without the flag** (Joe named, or the Man in the Rain never played), `panel.last_image`: under the Kessler Viaduct on a gray morning, Old Tuesday at his oil-drum fire. A man in a washed-out coat sits down on the drum beside him, and Tuesday hands him a harmonica. The vanished come back washed, and this one comes home.
   - **With it**, `panel.last_image_alone`: the same morning and fire. The second drum is empty. Tuesday turns the harmonica over in his hands and puts it in his coat.
6. **Room 9's win** (story section 12, unchanged): Strand writes the number of runs on the file tab, "Seven tellings, Mr. Sloane. This is the one we'll keep." The file goes into the Athenaeum library under a brass lamp (`panel.ending`, painted). The game's last image is the stenographer's shorthand, which is hobo chalk.

The run ends with the act's four flags read: *dot_willing* and *joe_put_down* here, and the elites' through the boss.

### 3.11 The street cases

Act 1's eight street shapes, scaled for Act 3 (mechanics section 5: "8 shared, scaled per act"). Each keeps its one idea and turns strange. Each stands on its Act 1 plate under the Act 3 grade, so the same corners of Harrow look sick at the Long Night, with no new plate. Each is ordinary, open 2 days, vanishes, sets no flag, and can be passed by fighting unless it has no enemies. Each reads the calendar: from day 5 one more in the first wave and one in the last (a Lamplighter and an Usher unless the row says otherwise), from day 9 a Guest from Below on turn 2. Lint 8's turns 1 to 3 are given before day 5.

| Case (id `_act3`) | Place; opening | First wave → last wave (turn 4 or 5) | Beats, in order (Augie) | Idea kept, and what turned strange | Turns 1 to 3 |
|---|---|---|---|---|---|
| **The Shell Game** | `shell_game_act1`, mirrored. The shell man: "Find the chalk, sir. Everybody plays tonight." | a Masked Guest shown as "the shell man", an Usher shown as "the muscle" → a Lamplighter shown as "the corner's lamplighter" (waits at the lamp post, 0.93) and an Usher | *Watch the shells*, 5 of lens or key, on fill the shell man leaves (0.34, look, right); *The chalked hands*, 6 of lips or key (0.30, lips, right) | talk one man away; the pea is a chalk pellet, and whoever loses goes home with a chalked palm | 10, 10, 16 |
| **Rats in the Coal Cellar** | `rats_in_the_coal_cellar_act1`, mirrored. The super: "Rats come up the chute like something's behind 'em." | three Sewer Rats and a Pale Crawler; the chute brings a rat a turn, up to 4, until blocked (rule 139) → two Pale Crawlers out of the coal | *Block the chute*, 5 of boot or key (0.15, force, left); *The furnace*, 6 of boot or key (0.26, force, right) | block the swarm at its source; the rats are running from the Crawlers come up the Crown Line | 18, 8, 22 |
| **A Truck Off Pier Nine** | `a_truck_off_pier_nine_act1`. No opening | no enemies; the cold water does 10 a turn, 14 once the cab door is open | *The cab door*, 4 of boot or key (0.38, force, right); *The driver's belt*, 4 of lens or lips (0.40, lens, right, subject the driver); *Up the ladder*, 4 of boot or book (0.16, lips, right). Optional *The glovebox*, 1 of book: 15 gold | cold water and a glovebox to be greedy for; the driver's palms are chalked: he was being delivered | 10, 10, 10 |
| **Two Drunks Swinging** | `two_drunks_swinging_act1`, raining. The big one: "Buried a nobody today. Drinks on the League!" | two Ushers, "the big one" and "the little one"; the crowd stands rounds (Act 1's Scene: a temporary Sneaky Pete, then Bets) → two Ushers and a Lamplighter come to fetch them | *Get between them*, 5 of lips or key (0.34, lips, right); *Break it up*, 6 of boot or lips (0.32, boot, right) | a crowd that stands you drinks; the drinkers are the League's mourners drinking a pauper's burial fee | 20, 0, 22 |
| **The Paddy Wagon** | `the_paddy_wagon_act1`, raining. The drifter: "Sloane! They chalked my hand! Don't let 'em take me!" | an Usher shown as "the hearse man", a Lamplighter shown as "the chalker" → two Ushers off the wagon (the `wagon` way) | *The drifter's story*, 5 of lens or lips (0.20, lips, left, subject the drifter); *Get him clear*, 6 of boot or key (0.18, key, right; the drifter moves to 0.32) | get a man clear before the wagon's men climb down; the wagon is the League's black one | 20, 5, 17 |
| **The Dead Cart** (the Ragman's Cart's shape) | `the_ragmans_cart_act1`. The carter: "League pays a dollar a body. Finders keepers." | a Lamplighter shown as "the carter", a Masked Guest shown as "the gentleman" → an Usher shown as "the undertaker" (waits by the cart, 0.90) and a Lamplighter | *Which body*, 6 of lens or book (0.28, look, right); *The widow's man*, Defeat the carter, or 4 of lips or book (0.34, lips, right) | pick the right enemy: kill the carter and the undertaker steps in at once; a widow's husband is on the League's cart | 10, 15, 11 |
| **Coffee in the Jungle** | `coffee_in_the_jungle_act1`. Old Tuesday: "Sits at my fire. Drinks the coffee. Got no face." | a Guest from Below shown as "the new man", a Lamplighter; two Sewer Rats on turn 2 → a Guest from Below and an Usher | *Ask Tuesday about him*, 5 of lips or book (0.16, lips, left, subject Tuesday; the new man leaves as it fills, by his own hook); *Off his bindle*, 6 of boot or lens (mirrored plate; 0.24, lens, right). Optional *Share the coffee*, 1 of lips: heal 6 | coffee on the side; the new man at Tuesday's fire is a Tenant, and his bindle holds a vanished man's boots | 18, 19, 22 |
| **The Last Car Up the Hill** (the Dips' shape) | `dips_on_the_trolley_act1`. The motorman: "Next stop, Crown Hill. End of the line." | a Chorister shown as "the hymn-singer", an Usher → two Ushers boarding at the stop (the `trolley_door` way); as they board, *Before the Hill stop* is Rewritten to *Off at Crown Hill*, 7 of key or book | *Spot the marked man*, 5 of lens or lips (0.24, look, right); *Before the Hill stop*, 6 of key or book (0.30, key, right) | a step that grows at a story stop; the passenger they mark is getting off at the Hill for good | 10, 10, 12 |

Every first wave holds an enemy that acts on enemy turn 1 (lint 16). Every last wave holds at least the first wave's HP (lint 25), and none on its own shows more than 36 a turn, half above the band's top (lint 8).

## 4. Leads

Texts marked "story" are `02-story.md` section 8's, word for word. Hints are rule 113's, computed from the steps above (lint 5 holds them; none is authored). Hooks are the board card's one line, at most 12 words (screen R4).

| Lead | Kind | Open | Cold | Hint | Case | Reads | Sets on close | Hook |
|---|---|---|---|---|---|---|---|---|
| The Reading Room | midpoint | never cold | | book | 3.2 | *tuesday_taught*, *mark_copied*, calendar | *rent_roll_read*; optional *joe_named* | Dot sent word: the Athenaeum library, after hours. Come alone. |
| A3-1 The Man in the Rain (story) | pool | 4 | vanishes | lips | 3.3 | *joe_named*, calendar | *joe_put_down* (if he is killed) | A man stands in the rain where the jungle used to be. |
| A3-1B Tuesday's Tally | pool | 4 | vanishes | lips | 3.3 | same | same | Tuesday says a man he buried is standing under the Viaduct. |
| A3-2 The Lamplighters' Round (story) | pool | 4 | vanishes | boot | 3.4 | calendar | | Forty-one lamps since 1849. Tonight there are forty-two. |
| A3-2B The Kessler Lamp | pool | 4 | vanishes | boot | 3.4 | calendar | | A new gas lamp at the Kessler yards, and nobody paid. |
| A3-3 Stop Press (story) | pool | 2 | vanishes | lens | 3.5 | *fire_unanswered*, calendar | *column_pulled* | Tomorrow's obituaries are set a day early: eleven paupers. |
| A3-4 Ashworth's Mirrors (story) | elite, early | 4 | sours | key | 3.6 | *letter_found*, *letter_burned* | *mirror_broken* | Alderman Ashworth let his staff go. His lamps burn in every room. |
| A3-5 The Athenaeum Choir (story) | elite, late | 4 | sours | boot | 3.7 | | *hymn_broken* | The *Ledger* counted forty voices in the League choir. Then forty-one. |
| A3-6 Every Death in Harrow (story) | elite, Hard | 4 | sours | book | 3.8 | | *october_struck* | Somebody writes the same cause of death on paupers every October. |

Nine lead texts for the act's six variant cases and its midpoint (mechanics section 5: about 10). No chain and no consequence lead: Act 3 pays off Act 1's chain (*joe_named*) instead of starting one. With *fire_unanswered*, the Stop Press lead adds the story's line, "One of the eleven is Lottie Brandt." (rule 105).

**New texts.**

> **A3-1B, Tuesday's Tally.** Old Tuesday has stopped sleeping under the Viaduct. He says a man he buried in August is standing by the third pier, and won't sit down, and won't say his name. Tuesday chalked that man's tally himself. He'd like it rubbed out.

> **A3-2B, The Kessler Lamp.** The gas company has no account for a lamp at the Kessler yards. The lamp went up on Tuesday all the same, and the lamplighters are coming to light it at dusk. The yard men say the last time Harrow lit a new lamp, the jungle was empty by spring.

**Street leads** (open 2, vanish, read the calendar except the Truck).

| Street lead | Hint | Hook | Text |
|---|---|---|---|
| The Shell Game | key | A shell game on Crown Hill, and nobody leaves with clean hands. | A gentleman in a white mask is running a shell game on the steps by the Athenaeum, and the swells are lining up to lose. Whoever loses goes home with chalk on his palm. Nobody has asked what the pea is made of. |
| Rats in the Coal Cellar | boot | The rats are fleeing up the coal chute, not coming down. | The super at 40 Tar Street says the rats are pouring up out of his coal chute, all of them at once, like the cellar's on fire. It isn't. Something long and white was down there this morning, and he isn't going back. |
| A Truck Off Pier Nine | boot | A laundry truck went off Pier Nine with the driver inside. | A laundry truck went off the end of Pier Nine before dawn with the driver still in the cab. It was bound up the Hill with a load of linen and no linen in it. The harbor police are coming after lunch. |
| Two Drunks Swinging | lips | Two League mourners swinging at each other outside the Anchor. | Two of the League's ushers buried a pauper at the potter's field this morning and drank his burial money at the Anchor. Now they're in the street swinging at each other, and they're buying the crowd rounds to watch. |
| The Paddy Wagon | lens | A black wagon, and a drifter with a chalked hand. | A drifter off the morning freight is up against a boxcar at the Kessler yards with chalk on his palm, and a black wagon with no markings is backing up to him. He says he knew you at the Fourth. |
| The Dead Cart | book | The League pays a dollar a body. A widow wants hers back. | A widow on Pier Nine says a cart came for her husband before the morgue wagon could, with a man in League livery driving and a gentleman walking beside it. They pay a dollar a body. She wants him buried in his own name. |
| Coffee in the Jungle | lips | Something with no face is drinking Tuesday's coffee. | Old Tuesday came back to the jungle to keep the fire lit, and something has been sitting at it every night since. It drinks the coffee. It has no face, just a window. Tuesday would like a word said to it, by somebody else. |
| The Last Car Up the Hill | lens | Two men in black ride the last car, marking a passenger. | The last trolley up Crown Hill runs empty but for whoever two men in black have picked out at the bottom. The motorman sees it every night. The passenger they mark gets off at the top and doesn't ride back down. |

## 5. The calendar: when the Hill hears of Augie

Rule 185 for Act 3 (a reworded rule, section 9, ask 8): day 5 sets *league_knows*, day 9 sets *tenants_out*, and the ordinary cases that read them bring harder people. Rule 105 shows each flag's sentence on the leads that read it.

| Flag | Day | Meaning (shown on the lead) | What ordinary cases bring |
|---|---|---|---|
| *league_knows* | 5 | The League knows a precinct man served the mayor, and its servants are watching for Augie Sloane | one more in the first wave and one in the last: as each case says, mostly a Lamplighter first and an Usher last |
| *tenants_out* | 9 | The Long Night is close, and the Landlord's Tenants walk Harrow after dark | a Guest from Below on turn 2, shown a turn ahead; it leaves when any step fills, so a fast hand sends it back and a slow one meets it growing |

The cold open (day 1), the elites and the boss read neither (Act 1's elites and boss read neither either). The Truck has no people and reads neither.

## 6. Flags, set and read

| Flag | Set by | Read by | Effect |
|---|---|---|---|
| *lapel_lamp* (Act 2, story) | Act 2's Union Hall optional step | the Ball | *Serve the subpoena* starts with 2 |
| *survey_read* (Act 2, story) | Act 2's Steward in the Footing | the boss | chooses the Spur |
| *letter_found* (Act 1) | either route of A1-2 | Ashworth's Mirrors | A Long Look becomes Hesitate |
| *letter_burned* (Act 1) | the Study's Butler; A1-2 going cold | Ashworth's Mirrors | A Long Look becomes Nothing to Hide (2 Grit) |
| *fire_unanswered* (Act 1) | A1-7 gone cold | Stop Press | *The reversed type* starts with 1; the lead names Lottie |
| *tuesday_taught*, *mark_copied* (Act 1) | the Jungle's and the Water Tower's optional steps | the Reading Room | *Tuesday's marks* starts with 1 for each |
| *joe_named* (Act 1, and Act 3) | A Clean Pair of Hands; the Reading Room's *Page nine* | the Man in the Rain | *Say his name* starts with 3 |
| *league_knows*, *tenants_out* | the calendar | every ordinary case with people | section 5 |
| *rent_roll_read* | the Reading Room, closed either way | the boss | *Read the working backwards* starts with 2 |
| *column_pulled* | Stop Press | the boss | the Landlord's A Tenant Steps Out becomes It Waits |
| *mirror_broken* | Ashworth's Mirrors | the boss | *Shut the door* starts with 2 |
| *hymn_broken* | the Choir | the boss | Opens the Book becomes Hesitate |
| *october_struck* | Every Death in Harrow | the boss | Recite loses its Advance |
| *joe_put_down* | the Man in the Rain, the Hollow Man defeated | the ending | the last image has no Joe |
| *dot_willing* | the boss's optional | the ending | Ida's doorstep |

Lint 6 needs every write read, every read reachable and both boss forms chosen by some run. Two reads depend on Act 2's staging keeping the story bible's *lapel_lamp* and *survey_read*. If Act 2's staging drops either, the Ball runs without its head start, the Long Stair is the only boss form, and nothing else in this act changes. The ending reads two flags, which needs the ending as data (section 9, ask 7).

## 7. Cards and relics

**None new.** Act 3's own card is the Chalked Palm, the Junk the bible already holds (rule 145; `cards/junk.ts`): Lamplighters chalk it into the discard pile once each, and the Recorder puts it on top of the draw pile. Counted from the cases, an uncapped run would meet 12 to 20 by the boss (inferred in `run-whole.md` 3.3: a Lamplighter is in most cases, and the calendar adds one from day 5). So the first Chalked Palm an encounter adds is act-long and any later one in that encounter is temporary (rule 144), which caps the load at one a case, 8 or fewer by the boss (`run-whole.md` R7). That is the act's theme in the deck: the chosen are chalked. Legwork and Scholar thin and filter it best (bible part 4).

Why no others: Act 3's identity is carried by its enemies and rooms. Its rewards already grow the deck (half its offers come upgraded, rule 125), and a card or relic first seen in the last act is played for a handful of fights in a run that is nearly over. The candidate held back is a Masked Guest's toast, a temporary drink card like the Jungle Buzzard's Sneaky Pete, if drinking's design wants an Act 3 enemy that pours.

## 8. Art list (style B, Act 3 block)

Every piece is painted in style B's Act 3 block (`art-runs/yard-noir/style/B/style.md`): a 1930s weird-fiction pulp cover in gouache with fine ink stipple, bile chartreuse, pallid lilac, mauve, seafoam and corpse pink, bruised plum and deep violet shadows modelled in stippled dots, an unhealthy light from below, crisp painted silhouette edges, no pure black. Backgrounds keep the owner's calm band where figures stand (BRIEF 5.1). Sprites carry no glow or rim light; a Tenant's lit window is painted into its figure.

**New plates (6).**

| Key | Painter's sentence |
|---|---|
| `bg/case/the_civic_improvement_ball` | The Athenaeum's long ballroom on ball night across a calm parquet floor: French doors at the far left, a small bandstand with five players in white tie at the back left, three crystal chandeliers overhead, a gilt mirror tall as a door on the right wall reflecting only lilac haze, and a service door at the far right. |
| `bg/case/the_reading_room` | The Athenaeum library after hours: a long reading table across the left half with five green-shaded gas lamps down its length, tall shelves and a gallery rail behind, tall dark windows at the far right, light rising off the table from below. |
| `bg/case/stop_press` | A newspaper composing room at midnight: a brass-caged wicket with a stool at the far left, Linotype machines along the left wall, an iron-framed page of type on a stone table at the centre under one hanging lamp, and the dark bulk of a press at the right. |
| `bg/case/the_athenaeum_choir` | A marble rotunda under a coffered dome: tall bronze doors at the left, a conductor's stand with a hymn board at the centre, and curved choir risers at the right where a pale row of surplices stands in plum shadow, mouths open. |
| `bg/case/every_death_in_harrow` | A city recorder's office after hours: ledger shelves to the ceiling along the left wall with a rolling ladder, a long oak counter with a brass wicket at the centre, a tall case clock, and unlit gas lamps on brackets down the right wall. |
| `bg/case/under_crown_hill` | A brick vault older than the city, its floor worn to a dish: a stone stair down the left wall to an iron chancel rail with a gate, the rusted open gate of a tunnel under the stair, a low round dais at the centre with a tall black iron lamp whose flame burns black among chalk marks, and on the right wall a silver mirror tall as a door in a sick-gold frame. |

**Reused plates under the Act 3 grade (no new painting).** `bg/case/the_jungle_under_the_viaduct` (raining), `bg/case/chalk_on_the_water_tower`, `bg/case/ashworth_study`, the painting `bg/act/3` as Ashworth's gate, and the eight Act 1 street plates. The grade is the client's lookup table (style sheet: "grade, do not quantise").

**Overlays (2).**

| Key | Painter's sentence |
|---|---|
| `fx.mirror_door` | The glass of a tall mirror gone to deep plum dark, with one small lit window high in it and its blind half down; cut to the glass's shape, no frame. Laid over the mirror way in the ballroom, the Ashworth study and the chamber. |
| `scene.landlord` | A man-shaped dark the size of a tenement front seen through glass: no eyes, teeth or wounds, a black mass stippled plum, its face one lit window with the blind half down, smaller lit windows across its body with a seated silhouette in each. |

**Enemies (6 new regulars × 3 poses: idle, attack, hit = 18).**

| Enemy | Painter's sentence |
|---|---|
| Lamplighter | A tall lamplighter in pallid lilac livery with sick-ochre braid and a peaked cap, holding a brass pole twice his height with a small live flame at its tip, the flame the brightest thing on him; attack: the pole swung down like a club. |
| Masked Guest | A gentleman in white tie and a plain white half-mask, standing very straight with a champagne coupe held out at arm's length; attack: the coupe raised, ringing for the staff. |
| Usher | A broad, still man in bruised-plum mourning black and a black bowler, a black enamel plate held flat at his chest like a tray, a mourning band on his sleeve; attack: the plate swung edge first. |
| Hollow Man | A workingman in a washed-out gray coat and no shoes, his face smoothed blank as wet paper, chalked yellow palms turned out, standing like a lamppost; attack: both arms reaching. Painted new, not from the Jungle Buzzard: Joe was a floater, not a bum with a bottle. |
| Guest from Below | A man-shape of flat stippled dark with no features, arms a little too long, its head one lit window of warm bone light with the blind half down; attack: reaching. |
| Pale Crawler | A blind white salamander as long as a man, flat to the floor, bone white with mauve gills and no eyes, mouth open low: the act's only white silhouette; attack: the lunge and bite. |

The Chorister exists. Hale's Shadow is derived from Hale's poses (3).

**Elites (3 × 3 = 9).**

| Elite | Painter's sentence |
|---|---|
| Alderman Corwin Ashworth | A lean gentleman in a gray homburg and a dove-gray overcoat, gloved, a long sliver of mirror glass held low like a knife; his hit pose turns his face to the viewer, and the face is a mirror. |
| Honoria Vail | A tall choirmistress gowned in silver, hair in a severe coil, baton raised, mouth open on a held note; attack: the baton coming down. |
| Recorder Josiah Penhallow | An old clerk bent double under a standing desk strapped to his back, ledgers spilling from it, a long quill raised like a dagger. |

**Boss (5).** Mayor Ambrose Hale: silver hair, perfect teeth, white tie with the red sash and a white carnation, a heavy gavel, his long plum shadow falling toward the viewer. Idle; Gavel (the gavel brought down); Recite (gavel aloft, other hand raised, mouth open); hit; defeat (on one knee, the carnation falling).

**People (3 painted, 1 reused).**

| Key | Painter's sentence |
|---|---|
| `person.hale` | Hale receiving at the ball: white tie, sash, carnation, a champagne glass in his hand, smiling, no gavel. |
| `person.dot` (Act 2's) | Not painted here: Act 2's figure of Dot in the coat-check dress, now painted holding the little black book, is used in the Reading Room (`run-whole.md` R12). |
| `person.dot_league` | Dot in a lilac League coat with ochre braid, too big for her, sleeves rolled, chin up, a cigarette tin of lockpicks in one hand; not bound. |
| `person.foreman` | A night foreman behind a brass wicket in shirt sleeves, an ink-dark apron and a green eyeshade, a composing stick in his hand. |

**Panels (5)**, painted at the panel size of `panel.ball`, with no text in the image (the headline is code).

| Key | Painter's sentence |
|---|---|
| `panel.ledger` | Morning at a corner newsstand in the Flats: a stack of newspapers with a blank masthead band and a blank headline band for code to fill, a one-legged vendor's crutch leaning on the stand. |
| `panel.doorstep_home` | A tenement doorstep at morning: a small red-haired girl in a too-big lilac coat pressing a knotted handkerchief into her mother's cracked red hands at the door, a tall stooped man in a tan overcoat a step below with his hat in his hand. |
| `panel.doorstep_shut` | The same doorstep: the door closing on the girl's back, the stooped man alone on the step with a knotted handkerchief in his hand. |
| `panel.last_image` | Under an iron railway viaduct on a gray morning: an old man with an eyepatch and an army greatcoat at an oil-drum fire hands a harmonica to a man in a washed-out coat sitting down on the drum beside him. |
| `panel.last_image_alone` | The same morning and fire: the second drum empty, the old man turning a harmonica over in his hands. |

**Code, not art.** The lights-out grade, the meter's table lamps lighting, the Guest's window brightening with Grit, the Landlord's image growing as it leans closer, Hale's Shadow standing up off the floor, the Long Night's lights going out, the headline text. Augie's tie in lamp gold for Act 3 (story section 2) as a tint on his poses' tie, for the screen to decide.

**Count.** 6 plates, 2 overlays, 18 regular poses, 3 derived Shadow poses, 9 elite poses, 5 boss poses, 3 people (Dot's coat-check figure is Act 2's), 5 panels: 51 images, 48 of them painted. Augie's gold tie uses Act 2's 16 tie masks. The whole run's merged list is `run-whole.md` section 7.

## 9. What the build needs that the engine lacks

Each is small. Without one, the fallback is named.

1. **A beat may open with a panel** (`BeatDef.panel`): a wordless still shown like the opening tableau, play not stopping. Used once, by the Ball. Fallback: the cut to the dark with no panel.
2. **A place may be dark** (`Place.dark`, a client grade) and **a way may carry an overlay** (`fx.mirror_door` on a mirror way). Fallback: a second painted plate for the dark ballroom, with the registration risk the art notes name.
3. **The cold open reads a flag at its start** (rule 141 already covers *lapel_lamp*'s head start). No variant cold open is needed: Act 3 has one (rule 107).
4. **A new intent glyph, `reach`** (`HowDone`), for the Tenants, the Hollow Man, Hale's Shadow and the Landlord. Fallback: `fist`.
5. **An optional step's reward may restage a person** (Dot stepping off the dais). Fallback: Dot stays on the dais, and only the ending shows the difference.
6. **A close condition "this enemy was defeated"** (`{ cond: "defeated", enemy }`), for *joe_put_down*. Fallback: the flag is set only when the case is passed by fighting (`cond: "passed"`), which misses a player who kills Joe and then cracks it.
7. **The ending as data**: an act's ending as a list of panels chosen by flags, read after rule 102's rewards, so lint 6 counts *dot_willing* and *joe_put_down* as read. A case plate key may also name an existing painting (`bg/case/ashworths_gate` for `bg/act/3`).
8. **Rule 185 and lint 8 by act.** Rule 185 names Act 3's two flags; `incoming.ts`'s `BAND` and `CALENDAR_TOP` become per act (section 1's numbers for Act 3).
9. **Content test.** The Chorister's numbers (section 2.1).

## 10. Checks

### 10.1 Against the owner's sentences

| The owner | Here |
|---|---|
| "I don't want a timer." | Nothing counts turns. Hale's meter is filled by Hale and stopped by three things the player does; the Landlord's Grit comes from a lamp in the picture that can be smashed; every wave states its own turn and tell. |
| "Maybe around turn 5, more or harder enemies show up." | Every ordinary last wave is on turn 4 or 5 with at least the first wave's HP or harder hits (section 3.11, lint 25); elites' on 5 or 6, back each time the room is cleared; the boss's when the room is cleared. |
| The tell | Every wave on a turn shows its faces and count the turn before, at its way. Called waves show on the step card's on-fill glyph. |
| "If you beat them you don't get anything extra but you can pass just by fighting." | Every ordinary case with enemies can be passed, for the same rewards, the Reading Room's *rent_roll_read* included (`run-whole.md` R5). |
| "Whether the actions need to be done concurrently or they can be done in parallel." | Each case says in order or together, and why. |
| "The characters will need to change their positions relative to what they're doing." | Every step names Augie's spot, pose and facing; Dot, Hale and Tuesday move when the action moves them. |
| "Slight animation ... clear that they're not interactable." | Hale at the ball, Dot in the library and on the dais, Tuesday at the end of the block, the foreman at his wicket: bystanders (rule 184). Ashworth waits in his doorway as a waiting figure. |
| "Simply start the confrontation afterwards." | Talks that would not happen in a fight are openings: Tuesday's "Looks like Whistling Joe", the doorman's welcome (now *lapel_lamp*'s head start), "In before eight", "In after six". |
| "Often this might mean changing the background." | The Ball goes dark; Ashworth's gate cuts to his study; the boss turns round to the door. |
| "Way too many words." | One line a beat at most, each 12 words or fewer; every effect is a glyph. The ending has two lines in five pictures. |
| "I want the combat to be visual." | The League carries light and the Landlord's things are shadow with one window; the Exposed lamp, the lit table lamps and the brightening window show their state in the picture. |
| An example shows a mechanism, not its numbers | The story's numbers changed wherever the model or the lints asked (section 11). |
| "Elites drop better gear ... a more risky Act 1 intentionally." | Act 3's elites also each blunt the boss (section 6). |
| "Always be playing as the expert." | Section 3.9's turn-by-turn is the expert's line; the boss race is sized so the expert stops the Long Night and the newcomer meets it. |
| Every case different | Each case's "asks of no other case" line. |

### 10.2 Against story section 6, the foreshadowing plan

| Truth | Act 3 pays it off |
|---|---|
| Chalk marks the chosen | The Chalked Palm in the deck, the rent roll in hobo chalk (the Reading Room), the Hollow Man's palms, the shell game's chalk pellet, the drifter's chalked hand |
| A gentleman picks the offered | Ashworth in the gray homburg; the masked gentleman running the round; the gentleman beside the dead cart |
| Silver mirrors are doors | The ballroom mirror, Ashworth's forty mirrors from Sorkin, the chamber's door |
| The vanished come back washed | Whistling Joe in the rain; the silhouettes in the Landlord's windows; the last image |
| The lamps are the working | Lamplighters, the reading lamps, the black lamp, the lapel lamp's welcome at the ball |
| Hale is one man | The Recorder's ledgers ("Same hand since 1849"), his lines ("Harrow endures"), DEAD AT 71 |
| The tunnel leads to the chamber | The Spur form |

No ghost appears before the Ball's beat 2. The cold open's first beat is a gatecrash with the band playing, so the rupture lands inside the act's first case.

### 10.3 Against story section 9, every archetype every act

| Hint | Act 3 |
|---|---|
| boot | the Lamplighters' Round, the Athenaeum Choir |
| lens | Stop Press |
| lips | the Man in the Rain |
| key | Ashworth's Mirrors |
| book | the Reading Room, Every Death in Harrow (Hard) |

The same as the story's table. Every ordinary case can be passed by fighting, and the Lamplighters' Round is built for it.

**Symbol coverage** (each step once per symbol it names, a Defeat as boot, spine and variant cases, the Long Stair form): boot 13, lens 8, lips 8, key 7, book 10 of 46: 28%, 17%, 17%, 15%, 22%, all inside the referee's 12 to 30%.

### 10.4 Against the content lints Act 1 passes

| Lint | How Act 3 meets it |
|---|---|
| 1 (one symbol closes every case) | Every ordinary case can be passed by an attack deck. Seven steps take one symbol (*A reason to trust*, *Tuesday's marks*, *What is that*, *The foreman*, *The front gate*, *The October ledgers*, *Smash the black lamp*); a deck without it fills them with the Floor's wilds, as Act 1's single-symbol steps are filled. A boss Defeat needs an Attack, which ruling 11 already handles. |
| 2 (last beat 2+ symbols or a Defeat) | Every last beat asks 4 or more. |
| 4 (a Rewrite once, aimed at a step still open) | Each Usher's Hush is once in his pattern and each case names its step: the Ball's *Out of the ballroom*, the Reading Room's *Names for the missing*, the Man in the Rain's *Say his name*, Stop Press's *Pull the column*, the boss's *Shut the door*, the streets' last steps. |
| 5 (hints computed) | Section 4's hints are rule 113 worked from the steps. |
| 6 (flags) | Section 6. |
| 8 (incoming in band; a wave alone at most half above the top) | Every case's turns 1 to 3 are given in section 3; every last wave on its own stays under 36 (ordinary) or 48 (elite). The bands are section 1's. |
| 14 (last wave) | Ordinary on turn 4 or 5, elite 5 or 6, boss on a cleared room; at most one wave a turn; only step on-fills call (the Ball's subpoena, the Spur's working). |
| 15 (step shapes) | Defeat ways name one enemy once (the Hollow Man; the carter by cast; Hale's Shadow); elite and boss Defeat steps stand beside a symbol step, never first. |
| 16 (no harmless enemy; someone acts on turn 1) | Section 2.1; every first wave in section 3 has a hitter or a caller on enemy turn 1. |
| 17 (elites and bosses grow) | Sections 2.3 and 2.4. |
| 18 (meters by enemies) | The reading lamps, the office lamps (Lamplighters), the Long Night (Hale). |
| 19 (no-enemy cases burn) | The Truck's cold water every turn. |
| 20 (staging) | Named people drawn in their beats; lines 12 words or fewer, one a beat; spots at 0.38 or left; facing toward each subject, and right for steps worked with an enemy. |
| 21 (a step naming an enemy also fills on its defeat) | *Say his name* names the Hollow Man and has his Defeat way; he is in the first wave. |
| 25 (last wave at least the first) | Every ordinary case; the Man in the Rain by harder hits (14 against 11.3 a turn), the rest by HP. |

## 11. Changed from the story bible, and why

1. **"Defeat all enemies" ways are gone** (the Ball's step 4, the Lamplighters' Round), because passing by fighting replaces them (encounter v2 2.5).
2. **The Ball.** The doorman's step became *lapel_lamp*'s head start on the subpoena; a talk at the door is not a fight step (BRIEF 5.4). The mayor's study is cut, and serving the subpoena brings the rupture, so the act's turn is caused by the player's act. Hale stands in the picture untouchable, which is what the act is about. The rupture keeps the story's Rewrite to *What is that*. The Lamplighters that "enter" became the last wave, carrying the only light in the dark room.
3. **The Reading Room.** The story's two Lamplighters dealt nothing on turns 1 to 3 (the referee's note), so the first wave is an Usher and a Lamplighter with a second on turn 2. The meter is 3. Dot's beat line, "Page eleven's me", is new: Dot is on the rent roll, which is why she is on the dais in a League coat at the boss. *Page nine* sets *joe_named* for runs that missed Act 1's chain. Passing never reads the book.
4. **The boss.** Two forms by Act 2's *survey_read*, the Ragman's way, instead of one step starting with 1. Hale's pattern is reordered so the Long Night falls on turn 7, not 12. The Landlord's Grit comes from the black lamp and stops when it is smashed; its Tenants stop with *column_pulled*. Dot's talk costs 3 lips and stops Harrow Endures from advancing, so the optional is part of the race as well as the ending. The story's Pale Crawlers moved to the Spur, and the Stair has Ushers. Every Act 3 elite blunts the boss.
5. **The Man in the Rain.** The rats became an Usher (the League collects its strays), Tuesday's step became the opening, and killing Joe sets *joe_put_down*, which the last image reads. The Hollow Man is painted new, not from the Buzzard.
6. **The Lamplighters' Round.** Its meter is gone: the act already has three (the Reading Room, Every Death, Hale), and a Lamplighter lights one lamp in two turns. Its pressure is the new lamp itself, which Exposes Augie until he puts it out. The Masked Guest is "the gentleman".
7. **Stop Press.** The printer's wicket is *The foreman*, beside *Pull the column*. Two Ushers guard the copy; the Lamplighter moved to the last wave. *fire_unanswered* also starts the type at 1, so the read changes play as well as words. Closing it sets *column_pulled* for the boss.
8. **Ashworth's Mirrors.** The front door is Ashworth's gate on its own picture, and the gallery is Act 1's study, whose gilt mirror over the hearth now shows dark. The Scene's turn-3 Guest became the last wave (ruling 27: nothing moves on a turn number alone). *letter_burned*'s 2 Grit became *letter_found*'s Hesitate, which needs no new op (rule 139) and rewards the Act 1 route the expert skips (ruling 19).
9. **The Choir.** "In before eight" is the opening. Two Choristers, not three: three with Vail's Downbeat put turn 2 near 60 incoming.
10. **Every Death in Harrow.** "In after six" is the opening; the meter is 2.
11. **Enemies.** The Lamplighter's pattern hits and falls back to a Flare where no meter exists (the story's was two quiet turns outside a meter case, lint 16). The Usher swings first and grows. The Crawler bites first. Ashworth, Penhallow and Hale gain Grit (lint 17). Vail's cycle is reordered so no two quiet actions touch. Every number is rescaled (section 1).
12. **The ending.** It is five pictures, with the last image split by *joe_put_down* and the doorstep given Dot's line.
13. **One cold open.** The task's shape names cold open variants; Act 3 has one (rule 107; mechanics section 5). Act 3 is met once or twice by a player (BRIEF 5), and the rupture is the one scene every run must show.
14. **The calendar** is new: rule 185 for Act 3.
15. **The street cases** are new: eight Act 3 versions of Act 1's shapes, the Ragman's Cart as the Dead Cart and the Dips as the Last Car Up the Hill.
16. **From the whole-run pass** (`run-whole.md`, 2026-12-06), applied here:
    - **Stop Press** (R11). *Pull the column* takes key or lens, not key or book. As staged, rule 113 computed its hint to book (two steps against lens's one), which left Act 3 with no lens lead. Section 10.3's coverage moves one step from book to lens.
    - **Ashworth's Mirrors** (R4). It reads *letter_burned* again (Nothing to Hide, 2 Grit). Act 1's A1-2 writes that flag when it goes cold, and Act 1's tests list it as waiting for this reader.
    - **The Choir** (R10). *Break the hymn* silences the room's growth. As staged, its idea, a room that grows together, was Act 2's Deacon's.
    - **The Reading Room** (R5, R1). Passing it sets *rent_roll_read*, by rule 181. Its close line in the log sends Dot up the Hill, the cause of the dais. Dot's figure is Act 2's.
    - **The Chalked Palm** (R7). At most one act-long Palm a case. The rest in an encounter are temporary.
    - **Bands and pay** (R6, R9). The elite band floor is 16. The last boss pays nothing.
    - **The act card** (R8) comes before day 1.
    - **Section 12's open items** are ruled.

## 12. Open items

Each is ruled in `run-whole.md` section 9 (2026-12-06). The ruling follows each item.

1. **The Reading Room passed by fighting reads no book.** The maintainer's call by ruling 18's precedent; marked for the owner, whose sentence is "you don't get anything extra". *Ruled: overruled (R5). Rule 181 pays the same rewards, so passing sets the flag, and nothing goes to the owner.*
2. **Two reads depend on Act 2** (*lapel_lamp*, *survey_read*). The two stagings are written apart; the joining step checks that Act 2 sets both. *Ruled: closed. Act 2 sets both.*
3. **The card offer after the last boss** (rule 96 through rule 102) buys nothing. Proposed: rule 102 skips it. *Ruled: the last boss pays nothing at all (R9).*
4. **Every number here is a guess** sized by section 1. The gameplay loop measures the expert first: the ordinary spread, the elites' cost, the Long Night's share of runs (target: the expert stops it most of the time, the newcomer meets it), and the boss in 9 to 10 turns. *Ruled: stands. `run-whole.md` section 3 checks the shape across the acts. Hale stays at 280.*
5. **Chalked Palm load.** About 6 to 8 by the boss (inferred). If decks that cannot thin drown, the Lamplighter's chalk becomes rarer before anything else changes. *Ruled: counted at 12 to 20 uncapped, and capped at one act-long Palm a case (R7).*
6. **The toast.** Whether an Act 3 Masked Guest pours a temporary drink (section 7), for drinking's design to rule. *Ruled: declined. Two Drunks already pours in Act 3.*
