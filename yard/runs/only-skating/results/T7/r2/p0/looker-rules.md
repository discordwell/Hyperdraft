# T7 r2 p0: looker-rules

Stage T7 (the slice) of `only-skating`, round 2 (look-fix), part 0. Lane: graphics, at 8dc80cc0c (the trunk merged in
by hand, LN404), clean while I looked. Paths are from the lane's root; `client/` is `yard/games/only-skating/client/`.
I changed no file of the lane.

**My lens.** The rules and the owner's rows: does the slice do what they say.

**What I read.** The merge's diff into the game (content, mechanics, the one client edit), the client against each row
of the brief, the bible's story and strings, the last round's report and gate (`run/results/T7/r1/`,
`run/verdicts/T7.json`), and the merged tree's client suite log that LN404 names. The builders' reports only as what
they say they built.

**How I looked.** The lane's own build is from before the merge, so I built the merged client into my scratch folder
(its typecheck green) and served it there.
- In Node, through the client's own engine and frame script: the walked run from the frame `boss-act-1` to the end of
  the run (health set to 999 at each fight, as the client's own walked frame does), each step's log and what the
  player is shown of it; every foe's intent on 18 fights as `client/table.tsx intentOf` draws it; each card's glyph.
- In Node, through the shell's own `Page` over the client (static markup, as `client/test/looked.test.tsx` draws
  pages): the stash, the board with the offer, a Rest with the offer, seven fights with every tooltip they carry, and
  the two act seams and the win, each sent as a press through the store.
- In the browser, by mouse, in the machine's browser slot, each action by the client's own gesture table:
  - 1440 by 900, Regular, from the title: the three intro screens, the first fight, the card, the stash (took Speed,
    then Shrine Nose), the home scene, a Rest (rested), fights, a ride that bailed, Speed's Bailiff beaten, and a loss
    on Act 1's day 4. 63 steps.
  - 1024 by 768, Hard, from the title: the same opening (took Luck), two Rests, the Shop (removed a card), the
    midpoint scene, fights to day 6. 117 steps.
  - From saves loaded through the page's hooks: the Act 1 seam (the boss's card taken by mouse, the page sampled every
    quarter second for 15 s), the won run's last landing (dragged), the Pay Wagon's call turn at two sizes (its chips'
    tooltips read and the question mark hovered), and the loop's frame `boss-720` landed by mouse with every `[data-said]`
    element sampled.
  No page error, and every gesture took. My server and browsers are stopped.

**In one line.** The merge placed the story's act seams in the content, but the client draws none of them, so a run
goes from the Act 1 boss's card straight into Act 2's first fight under a panel that says she rested. The merge also gave the Pay Wagon a move the client
draws as a question mark, and made every gift tile carry the whole debt sentence at rest. No foe's trait is drawn
anywhere, so a hit that grows each time grows with no sentence. Last round's nine findings all stand, the seams' in a new form.

## Found

Worst first. Each says where it shows and how to see it again. My scratch files are named by their file name alone.

1. **The act seams play and nothing of them is drawn** (B5.14-scene-shown; the story's seams, 8). Since the merge
   `content/index.ts withSeams` places each seam (`content/map.ts SEAM_SCENES`): Act 1's closing a1-close and Act 2's
   opening a2-open, two pictures each, and the same between Acts 2 and 3. Core plays them on the step that takes the
   boss's card: `actEnded` with its pictures, the heal, `actStarted` "ACT TWO: NO MAN'S LAND" with its pictures, and
   the player is shown all of it (`engine.shown`). The client reads neither event. `client/facts.tsx scenes` states
   only `run.map.scenes`, under a comment that is no longer true ("The acts declare no closing or opening, so a seam
   plays none"), and `views.tsx over` draws only those. So the reward page cuts straight to Act 2's first fight, and
   the closing, the act card and the opening reach only the screen reader's region. The frame script has no frame of
   a seam, so `screen.scene-shown` passes on the map's scenes alone and cannot see this: the fixer's ask to the
   harness. To see it: in Node, `seams2.ts` (log in `seams2.json`); drawn, `vt/pages.test.tsx` (`pages.json`: the
   seam's press draws the fight at once, with no scene over it); live, from `pre-seam-1.save.json` at 1440 by 900, the card taken by mouse: at 3.9 s the page is the fight under a panel "+201 YOU REST. GO ON.", and no scene or act card at any sample to 27 s (shot `seam1-t04722`). That panel is a second fault: `client/slice.tsx healedBefore` counts any heal before a fight starts, so the act's heal between seams is said as a rest she never took (RestedOver: "You rested and healed 201"; the same, +7, at the Act 2 to 3 seam). Worst 2.
2. **No foe's trait is drawn** (LN316, L74, LN172; promise 30). Core gives each foe its kind's traits from the first
   turn (`EnemyView.traits`, rule 188), and the pack leans on them: content/act1.ts says of the Pay Wagon "a trait
   says it on the wagon from the first turn". No file of the client, the shell's `ui` or the template reads them. The
   pack has 16, among them The Levy (a Trooper hits 1 more for each other Trooper standing), Gun Crew (the cannon 2
   more each round), Paymaster (the wagon pays 13 of its health for each Trooper it calls), Glowing Cleaver, Patience,
   Forewarned (its move hidden while the line rides) and Sworn to Collect (3 more for each debt owed). Every tooltip
   of seven fight pages, read in Node, holds none of them (`tips.json`); the wagon's plate says "Health 120 of 120.
   Next: Armour Plates: gains 16 Block and 4 damage." A hit that grows each time rises with no sentence anywhere on the
   page. Worst 2.
3. **The Pay Wagon's call draws a question mark** (L74: an intent is a symbol and a number). The merge gave the call
   a new foe word, `wages` (T5 r4: "Call a Trooper: 1 Trooper arrives, pays 13 of its own health for each and 6
   damage"). `client/table.tsx MECH_GLYPH` has no `wages`, so its chip is the `unknown` glyph, a "?" titled Unknown,
   with no number, between the arrival and the hit, at every call of the Act 1 boss. To see it: Node `intents.json`,
   frame `boss-act-1`, its fourth turn: chips `arrive 1`, `unknown`, `sack_hit 6`. Live at 1440 by 900 and 1024 by 768: a "?" between the arrival and the 6, its tooltip headed UNKNOWN (shot `wagon-hover`). Worst 2.
4. **Every gift tile carries the whole debt sentence at rest** (L60, B5.21-words). The merge made each gift's words
   end with the debt's price (`mechanics/debt/hub.ts debtCost`): "The debt: a Bailiff (30 health, hits 9) comes for
   it at the boss, or after a bail, and each other debt you owe makes every Bailiff half again bigger; while you owe,
   a turn they hurt you leaves you Winded, a card short. A 720 lets a debt go." `client/offer.tsx GiftTile` draws
   those words whole on the tile, so a Rest with two gifts draws the same 45 words twice at rest, and the tile's
   tooltip adds `DEBT_PRICE`, a third telling in other words. Drawn at 1024 by 768 (`pages.json`): the Rest with its
   offer holds 164 words, the stash 117, the board with the offer 96 (every word of the markup, the bar's numbers among them), where the client's own
   budgets (`client/facts.tsx budgets`, counted as built on 2026-12-14) give a Rest 68, a reward page 64 and the board 48. Live at 1440 by 900: each tile is three lines of small rules text under its name, the same debt sentence on both (shots `s1440-rest-offer`, `v1440-023-rest`). Worst 2.
5. **The owner's line is on screen too briefly to read** (LN263, LN264; last round's 1). Unchanged: the let-off holds
   1400 ms at every motion level, a Bailiff told or a debt paid 450 ms, 240 with motion off (`client/beats.tsx
   HOLD`). Live at 1440 by 900, Normal motion, the 720 dragged onto the Pay Wagon: "THE DARK GODS yeah, consequences are for other people." stood from 1.25 s to 2.74 s after the drop, 54 characters in about 1.5 s, in the stage's top-left corner (606 by 198) while the eye is on the landing at the right (`said720.json`). Worst 2.
6. **Four cards that give no Block wear the Block shield** (B5.29-page-says, L74, B5.29-look-alike; last round's 2).
   `client/table.tsx cardGlyph` gives every card without a trick the `guard` glyph, titled "Block". Wind Up, Ask
   Them, Scout the Spot and Sign Here give no Block. Sign Here (the Oathless Knight hands it over: draw 2, owe one more
   debt, Exhaust) leaves the deck once played where Brace stays, under the same shield: two cards alike by their glyph
   that differ in what stays or leaves. Worst 2.
7. **The home scene still plays after the stash it speaks of** (B5.14-scene-shown: a scene is drawn before the player
   goes on; last round's 3). The frame order is `reward`, `stash`, `run-offer`, `scene-a1-home`: Velvet says "The
   stash is under the rail. Take one, everybody does." after she has taken one. Ask `T7-home-order`. Worst 2.
8. **The client suite fails at this head** (B5.29-renders: a merge that changes a game's rules runs its client suite
   before it reaches the trunk; LN404). 11 of 177 fail (beats 2, engine 3, looked 2, seen 1, words 3). Most hold
   rules T5 replaced: a Hold now keeps the line through their turn, the first reward offers no gift, a mend's size.
   Two show on the page, found 9 and 10. Worst 2.
9. **HARD says "Less healing after fights"** (B5.29-page-says). Since the merge Hard heals less only between acts
   (`content/map.ts SEAM_HEAL`: all that is missing on Regular, nine tenths on Hard), and no fight heals after it on
   either. `client/hard.ts hardLine` says "after fights". Worst 1.
10. **A bail, a Hold spent and a loot no longer land on the blow that makes them** (L74). T5 logs them after the hit
    (`mechanics/line/ride.ts lineAfterHit`); `client/beats.tsx ridersOf` looks for them before it, so the blow carries
    none, and each plays on its own cue after it, or rides the act's next hit on her where there is one, a blow late.
    The two failing tests of `client/test/beats.test.tsx` are this. Worst 1.
11. **The page says a Hold saves one hit; the engine keeps the line the whole turn** (B5.29-page-says). The `bail`
    keyword says "Each Hold on the line saves it from one such hit", and the Hold count's tip "A hit that would make
    you bail takes a Hold instead, and the line stays" (`client/index.tsx keywordsOf`, `client/line.tsx`). Since T5 one
    Hold spent keeps the line through the rest of their turn (`ride.ts`; the pack's own rule `line.hold` says so).
    Worst 1.
12. **A won run ends on "You won" and TITLE** (B5.14-scene-shown; last round's 4, its ending half). Act 3 places no
    ending (`content/act3.ts`, no `ActDef.ending`, and `withSeams` adds none), so the story's last pictures (a3-end,
    a3-other-falls or a3-other-goes, a3-page) never play. Node: "Fight won. The run is won." and the page "You won
    TITLE" (`pages.json`). Live at 1024 by 768: "YOU WON" and TITLE over Act 3's plate 1.3 s after the landing (shot `won-t02276`). Worst 1.
13. **The gods' answers are mostly unseen, and their offer line is said again at every offer of the act**
    (B5.21-words; last round's 5). The stash's offer now stands on the board after it with the same line, and each
    Rest of Act 1 opens on it again. A refused answer is never drawn (Walk on closes the offer), a taken one only while
    another gift stays. Worst 1.
14. **The gift's tooltip says the debt is this gift's; the engine takes the oldest** (B5.29-page-says; last round's
    6). `client/offer.tsx DEBT_PRICE` is unchanged, and the gift's own words now say "A 720 lets a debt go", so one
    tooltip tells it two ways. Worst 1.
15. **The Stash's title wears a cross** (L61-dress; last round's 7): the map key's stash glyph, an ✕ at 28 px, beside
    STASH at the top of the page. Worst 1.
16. **The title and New run are the shell's bare pages** (bible `screens.json`; last round's 8). Ask
    `T7-front-pages`; LN372 gives the look to Codex. Worst 1.
17. **A party's hit and its own move are one picture** (L74; last round's 9). `client/glyphs.tsx`: `bell_hit` is
    `bell`, `sack_hit` is `sack`, `broom_hit` is `broom`, the same paths. A Sister shows two like bells, the hit and
    the penance. Worst 1.
18. **The Sisters' Penance chip ends "a hit of its own,."** (B5.21-words). Its tip: "Penance: hits you 1 for each
    trick you played this turn, a hit of its own,." (the pack's foe words, `intents.json`). Worst 1.
19. **The art handoff and the stage sample are last round's** (LN372, LN343). The merge changed the content (the
    wagon's call, card words, the Hold), and the brief asks the handoff written again after content changes. No new
    card or foe came in, so no new picture is needed. Worst 1.

## Last round's findings, now

| Last round | Now |
|---|---|
| 1. The owner's line held 1.4 to 1.9 s in a corner | Unchanged, about 1.5 s live: found 5 |
| 2. Three non-Block cards wear the Block glyph | Four now, with Sign Here: found 6 |
| 3. The stash scene after the stash | Unchanged: found 7 |
| 4. No act seam, no winning ending | The seams are placed and not drawn: found 1; the ending: found 12 |
| 5. The gods' answers mostly unseen | Unchanged, the offer line now also on the board after the stash: found 13 |
| 6. The gift tip's debt | Unchanged: found 14 |
| 7. The Stash title's cross | Unchanged: found 15 |
| 8. Bare title and New run | Unchanged: found 16 |
| 9. One picture for a hit and a move | Unchanged: found 17 |

## The owner's rows, one by one

| Row | Holds? | How I read it |
|---|---|---|
| L20, LN22, LN361 | Yes | The merge left the map as it was: every stop's kind drawn before choosing, a hard fight larger and ringed twice with its pay drawn. The follow-ups' party still waits on ask `T4-follow-marks`. |
| L57, L58 | Read at T6 | The kept look is T6's pick; paper light, the key ink's ground. |
| L60, L108 | No, between fights | Fight pages hold numbers, glyphs, card names and the sticker (63 and 73 words drawn). The pages with the gods' offer do not: found 4. |
| L74 | Partly | Intents are a glyph and a number, statuses chips under their owner. Found 2, 3, 6, 10, 17. |
| L100 | Moot | No card of the pack makes a pending choice. |
| L140, B5.13-resize | The gate's | Not swept by me; the last gate passed `screen.clipping` and `screen.resize-sweep`. |
| B5.21-words, B5.22-period-talk | Partly | Found 4, 13, 18. The names keep the game's own talk; no kind word on an offered card. |
| B5.24-harder-shown, B5.21-one-way-board, LN379 | Yes | Unchanged by the merge. |
| B5.24-intro-pictured | Yes | Three pictured screens, a line or two each; unchanged. |
| B5.26-licence | Yes | Nothing taken under a share-alike licence; no audio table, so no credits page. |
| L61-dress, L61 | Mostly | The sticker says End turn; energy is a skate wheel; panels flat. Found 15. |
| B5.14-scene-shown | No | Found 1, 7, 12. |
| L57-figure-size | The gate's | Unchanged figures; the last gate passed it. |
| B5.29-page-says | No | Found 6, 9, 11, 14. |
| B5.29-renders | No | Found 8: the suite fails at this head. |
| B5.29-look-alike | No | Found 6: Sign Here and Brace. |
| B5.4-tip-every-control | Yes | Every control on seven fight pages and three pages between fights carries a tip (`tips.json`). |
| B5.21-card-words | The band's | The merge shortened Wind Up's and Owe It's words; the band reads them. |
| LN266, LN270, LN274, B5.26-send-up | Yes | No Warhammer 40,000 name in the client, pack, bible or mechanics; Trazyn is never named; the Cook is Suet. |
| LN294 | Yes | Coin is in the run bar on every page I drew. |
| LN381 | Yes | The merge brought tuned cards and one new foe word, no new card or foe: found 3 is the word's glyph, found 19 its handoff. |
| B5.27-run-page | Yes | The zine's double page with the act's skyline; unchanged. |
| LN172, LN316 | No | Found 2: no trait is drawn, so a growing hit's count has no sentence. |
| LN202 | Not yet | No audio table; held at J1 and G5. |
| LN267 | No, by the owner's pick | Clean flat ink under even light; waits on ask `T6-finish-pick` (owner) and on Codex (LN372). |
| LN269, LN271, LN272, LN281 | Yes | The parties read at a glance; no Games Workshop picture or design; the Unbending wear bell helms. |
| LN329, LN331, LN343, LN369, LN372 | Mostly | No picture batch; `RENDERER` stays null with the 2D stage, since no Theatre commit is named (the handoff file LN369 names is not on this machine). Found 19. |
| P17 | Yes | This report ends with what was done and what is open. |

## Decisions

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Built the merged client into my scratch folder and looked at it, not the lane's build | Play the lane's `packages/shell/dist/only-skating` | That build is of 3e694f31, before the merge (its `build.json`) | Look at the lane's build when the fixer remakes it |
| Reached the act seams and the win from saves made in Node (health 999), loaded through the page's hooks | Play three acts by mouse | No mouse run of this build reaches Act 1's end on this machine in a look; the save is the client's own frame with its health raised, as its walked frame does | Read the seams from a whole run's record |
| Filed no ask; the fixer files them (`screen.scene-shown` blind to seams, traits for the shell's plate) | Write lines into `run/asks.jsonl` | My paths are this report and my notes | File them from found 1 and 2 |
| The seams at worst 2 | Worst 1, since the run goes on | The owner asked for cutscenes between acts (BRIEF 5.14); both seams are written and the player is shown neither | Lower it in the result |

## Late notes

Read at the start, at each append to my notes, and before finishing: 60 rows, LN257 to LN404. LN404 came in after the
brief was written (placed at T7). How each is taken is in my result.

## Done and open

**Done.**
- Read the merge's changes to the game and the client against every row the brief lists and the lines it carries.
- Built the merged client into my scratch folder and played it by mouse at 1440 by 900 (Regular) and 1024 by 768
  (Hard); reached the act seam, the win and the wagon's call from saves made in Node through the client's own engine.
- Walked the run to its end in Node, read every foe's intent on 18 fights and every tooltip on seven fight pages, and
  drew the pages between fights through the shell's own `Page`.
- Timed the owner's line at a let-off at Normal motion.
- Stopped my play server and browsers.

**Open, for the fixer**, worst first: found 1 (the seams not drawn, and the act's heal said as a rest), 2 (traits), 3
(the wagon's question mark), 4 (the debt sentence on every gift tile), 5 (the owner's line held 1.5 s), 6 (the Block
shield on four cards), 7 (the home scene after the stash, ask `T7-home-order`), 8 (the client suite at this head,
LN404), then 9 to 19. Two asks for the harness come from found 1 and 2: `screen.scene-shown` reads no seam, and the
shell's plate has no place for a trait. LN267's finish waits on the owner (`T6-finish-pick`).

**Not run by me:** the gate, the input loop, a resize sweep, the cold read, the client suite (LN404's log read
instead), a won boss or an act's end in a whole mouse run (reached from saves), motion levels other than Normal for the
owner's line (the hold is the same 1400 ms at each, by `client/beats.tsx HOLD`).
