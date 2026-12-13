# beast: waiting

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-10T17:01:07.844Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 57.1 of 250 agent-hours planned; 40 model runs (not planned); most: T7 25.6 of 8.9, T3 11.8 of 8.9, T5 6.3 of 8.9, T1 5.6 of 8.9, T2 4.1 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 86 rows; 82 taken, 4 placed, 0 open, 0 red.
Lanes: gameplay held by T3, graphics free, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 3 | again |  |  | - 2026-12-12T19:37:31Z report written at run/results/T1/r3/p0/verifier.md; late notes still 77 rows  |
| T2 | done, passed | 5 | following |  |  | - Open for later: cold read of Acts 2 and 3; the last boss's fight (A4, T3); its pictures (LN193); t |
| T6 | done, passed | 3 | following |  |  |   head's sentence about the tag then); nothing of the last boss is drawn (LN193). |
| T3 | gating | 4 | again | 2.6 h | the session's judgment of its gate (no check is registered) | - not done: dares, hiders, guards, Porter, Director, SCP-3125, trophies not simulated; the owner's r |
| T4 | pending | 2 | following |  | needs T3 | - Final late-notes read: LN6..LN40, no new rows. Lane clean at bb63807ae. |
| T5 | pending | 5 | following |  | needs T4 | - Final late-notes read: LN6..LN42, no new rows. Report written: run/results/T5/r4/p0/looker-screen. |
| T7 | pending | 10 | following |  | needs T5 | - Late notes read at start: LN6..LN44, LN115, LN116, LN119, LN124..LN127, LN151..LN156, LN160, LN161 |
| T8 | pending | 1 | first |  | needs T7 |  |
| A1 | pending | 1 | first |  | needs T8, T5 |  |
| A2 | pending | 1 | first |  | needs A1 |  |
| A3 | pending | 1 | first |  | needs A2 |  |
| A4 | pending | 1 | first |  | needs A3 |  |
| A5 | pending | 1 | first |  | needs A4 |  |
| A6 | pending | 1 | first |  | needs A5, A4 |  |
| A7 | pending | 1 | first |  | needs A6 |  |
| G1 | pending | 1 | first |  | needs T8 |  |
| G2 | pending | 1 | first |  | needs G1, A1 |  |
| G3 | pending | 1 | first |  | needs G1, A4 |  |
| G4 | pending | 1 | first |  | needs G2, G3 |  |
| G5 | pending | 1 | first |  | needs A1 |  |
| W1 | pending | 1 | first |  | needs A4 |  |
| J1 | pending | 1 | first |  | needs A7, G4, G5, W1 |  |
| J2 | pending | 1 | first |  | needs J1 |  |
| F1 | pending | 1 | first |  | needs J2 |  |
| F2 | pending | 1 | first |  | needs F1 |  |
| F3 | pending | 1 | first |  | needs F2 |  |
| F4 | pending | 1 | first |  | needs F3 |  |
| F5 | pending | 1 | first |  | needs F3 |  |
| F6 | pending | 1 | first |  | needs F4, F5 |  |
| F7 | pending | 1 | first |  | needs F6 |  |
| F8 | pending | 1 | first |  | needs F7 |  |

## Open asks: 53 to the harness, 14 a stage must close, 7 with no stage named, 1 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-notice (to owner, about docs/yard/beast/research/licence.md): The repository has no licence. beast's SCP-derived text and pictures must be offered under CC BY-SA 3.0 or a later version with the sam

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T4-money-words (to harness, about yard/packages/protocol/src/narrate.ts): The run's money is 'gold' on every screen (the run line, '+2 gold, 22 in all.', the shop's prices, the plan's 'Ahead:' line), 
- T4-map-act-leads (to harness, about yard/packages/core/src/content.ts): core ActDef requires a midpoint, an elite and a street lead, which a run on a map (content.map) reads none of. beast's probe pac
- T4-probe-held (to harness, about yard/harness/checks/mechanic/contract.check.ts): mechanic.contract's probe never walks a pen with someone held in it on beast's pack: over its five walks it reads 119 
- T4-cage-words (to harness, about yard/packages/protocol/src/text.ts): The text game says a thing the coming press will cage 'will not live to act' (protocol text.ts nothing('falls'); forecast.ts rule 
- T5-status-count (to harness, about yard/packages/protocol/src/text.ts): A status with no count prints its stacks as one: 'Shaken 1' on every Shaken thing's row, 'Hall Moth 1 has 1 Shaken.', and '(coun
- T5-trophy-leave (to harness, about yard/packages/protocol/src/text.ts): A Hard fight's relic reward in beast reads 'Choose a relic:' with no way to leave it, where Stores' 'Take it, or leave it:' has 
- T5-close-speaker (to harness, about yard/packages/protocol/src/narrate.ts): A case's close line (CaseDef.told) prints bare, with no speaker: 'They found my ankle and let go. ...', 'I've shut his door 
- T5-card-now (to harness, about yard/packages/core/src/text/render.ts): A card whose number reads a count never shows that number in the hand: The Unboxing reads 'frighten it 3 for each Hype' with Hype
- T5-offer-gloss (to harness, about yard/packages/protocol/src/text.ts): A card offered as a reward names a count no screen has shown yet: Raise the Stakes 'Double the pot.', You Haven't Heard the Prize
- T5-relic-value (to harness, about yard/packages/sim/src/policy.ts): The run policy values a relic by its passives alone (packages/sim/src/policy.ts relicFeatures, read by run-policy.ts scoreRunActions
- T5-search-order (to harness, about yard/packages/sim/src/turn-search.ts): The reference player's turn search (packages/sim/src/turn-search.ts, T2_DEFAULTS beam 10 and 120 nodes) drops the lines that p
- T7-unknown-ahead (to harness, about yard/packages/protocol/src/text.ts): The text game's 'Ahead:' line says what every kind of stop gives and nothing of an Unknown stop, while a plan hides 6 to 10 of 
- T7-dress-tips (to harness, about yard/packages/shell/src/game.ts): The shell's DressItem (packages/shell/src/game.ts: glyph, n, word, field) takes no tooltip, so the bar's dress counts on beast's vide
- T7-lost-cells (to harness, about yard/packages/core/src/engine/encounter.ts): Core closes a fight's mechanic run state only on a win (packages/core/src/engine/encounter.ts finishEncounter: runFightClo
- T7-last-blow-hold (to harness, about yard/packages/shell/src/app/store.ts): The step that wins a fight goes to its reward page with its last blow barely seen: at motion off the page changed in under 2
- T7-rarity-pin (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's card draws its rarity pin over the end of a long name on a narrow face: 'A Prize Nobody Asked For' on Ruth's pag
- T7-health-forms (to harness, about yard/packages/core/src/text/words.ts): Words.health is both a label and a noun in the chassis's sentences: beast says a thing's health is 'nerve left' (its row 'nerv
- LN152-holder (to harness, about yard/harness/ledger/rows.json): Row LN152 ("A thing frightened past its nerve bursts the pen every turn from then on, its push only growing while the bars start again f
- LN153-holder (to harness, about yard/harness/ledger/rows.json): Row LN153 ("The player always has a way to deal with a thing that is too scared: a means every deck holds from the first fight, shown on
- LN154-holder (to harness, about yard/harness/ledger/rows.json): Row LN154 ("No play leaves the player in a fight they can neither win nor get out of: any state an enemy can be driven into that undoes 
- T7-abandoned-run (to harness, about yard/harness/checks/fights/every-fight-ends.check.ts): A person who meets a soft lock stops playing: the owner's run of the third game (yard/playtests/runlogs/r-df8
- T7-keyword-break (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's rules text breaks a keyword from its number on a reward card: 'LOUD / 2.' and 'Gain 4 / BLOCK.' (the looker-s
- T7-rest-seen (to harness, about yard/packages/core/src/run/days.ts): A Rest happens off screen: core's map goes straight on from a stop with one way on (core run/days.ts startDay, WORDS.md rule 8), so
- T7-pen-source (to harness, about yard/packages/core/src/state.ts): The pen's own Fright has no source to name: the scarecrow lowers a thing's nerve through core loseHp with no EffectSource (core state
- T7-relic-word (to harness, about yard/packages/protocol/src/narrate.ts): The screen-reader line names a trophy 'Relic: The Biscuit Tin.' while the game's word is trophy (LN124: the game's words state 
- T7-shaken-count (to harness, about yard/packages/shell/src/ui/plate/PlateParts.tsx): The shell's status row draws a count on every status, so Shaken, a state with no count (content/statuses.ts: 'with 
- T7-caption-wrap (to harness, about yard/packages/shell/src/ui/Caption.tsx): A caption that wraps centres its balanced lines in a text box as wide as the line before balancing, so the speaker's label s
- T7-tips-parser (to harness, about yard/harness/scaffold/client/test/tips.test.tsx): The client template's tips test (harness/scaffold/client/test/tips.test.tsx elements()) treats svg leaves (path, cir
- T7-hard-healing (to harness, about yard/packages/shell/src/app/NewRun.tsx): The shell's new-run page says Hard is 'Harder fights and less healing.' (packages/shell/src/app/NewRun.tsx DIFFICULTIES), bu
- T7-narrow-fit (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's Card at a narrow face (120 px, small of NARROW_FACE) cuts a long card's words at both edges: on beast's Read pag
- T7-tip-clear (to harness, about yard/packages/shell/src/ui/Tip.tsx): A hand card's tooltip opens centred over the card and, at the hand's ends at 1024 by 768, stands over the numbers the card's own pr
- T7-unseen-spec (to harness, about yard/packages/shell/gfx/input/contract.spec.ts): The facts walker's rule that an element a pixel square or smaller holds no words cut (ask T7-unseen-cut, mended 2026-
- T7-step-clump (to harness, about yard/packages/shell/src/stage/director.ts): At lively motion, things that hit in turn walk out to strike at one spot by the hero and overlap there: in beast's boiler r
- T7-title-align (to harness, about yard/packages/shell/src/ui/card/Card.tsx): The shell's card face sets a one-line title flush left and a two-line title centred (Card.tsx nameBox/TitleWords), so a han
- T7-band-under-feet (to harness, about yard/tools/art/check/measure.py): art.screens holds a slice's fight screens to the accepted screens' figure band (measure.py BAND_ROWS, rows 430 to 880 of the cov
- LN170-holder (to harness, about yard/harness/ledger/rows.json): Row LN170 ("The third game's mechanics, as its preview builds play, feel janky to the owner.") waits on band check balance.beast-mechani
- LN171-holder (to harness, about yard/harness/ledger/rows.json): Row LN171 ("After playing it, a player can say what the tally on the pen's door (the days) does and why they would want it higher; as bu
- LN172-holder (to harness, about yard/harness/ledger/rows.json): Row LN172 ("Every count a fight keeps on the screen is one a person can explain after a run (what raises it, and what it does for them),
- LN173-holder (to harness, about yard/harness/ledger/rows.json): Row LN173 ("The pot asks a decision of its own; as built it plays as a second kind of bars.") waits on advisory check screen.pot-reads-a
- LN174-holder (to harness, about yard/harness/ledger/rows.json): Row LN174 ("Two counts of one mechanic ask different decisions of the player, and one that does another's job under a new name is given 
- LN175-holder (to harness, about yard/harness/ledger/rows.json): Row LN175 ("Hype is understood as built.") waits on band check balance.hype-understood, which no check holds yet. Write it for every gam
- LN176-holder (to harness, about yard/harness/ledger/rows.json): Row LN176 ("The third game's mechanic gets more cards and more depth: more cards that act on the pen, the bars, Fright, Hype and what th
- LN177-holder (to harness, about yard/harness/ledger/rows.json): Row LN177 ("A game's core mechanics are what a large share of its cards and relics act on, read or pay off, about the share the referenc
- LN179-holder (to harness, about yard/harness/ledger/rows.json): Row LN179 ("Holding things in the pen with the door unshut is not a safe place to wait: as built, a thing in the pen does not attack, so
- LN180-holder (to harness, about yard/harness/ledger/rows.json): Row LN180 ("No line of play lets the player wait in safety: a state that stops the enemies' threat without ending the fight costs more t
- T1-browser-hold (to harness, about yard/packages/lock/bin/lock.ts): A research agent has no command to hold the machine's browser slot (slots.browsers, one) for an interactive fetch: packages/lock's w
- T1-titles-nav (to harness, about yard/tools/research/titles.py): titles.py fill takes the saved SCP Wiki series pages' navigation lists as titles too: beast's titles/scp-entries.json (filled 2026-12-1
- T1-questions-answered (to harness, about docs/yard/beast/research/research.md): LN188 (3) has the research end in questions the mechanic stage answers. beast's research.md section 10.6 lists 58 ids (Q
- T1-cite-resolve (to harness, about yard/tools/research/readers.py): Two citations pass tags.py (research.tags) that point nowhere, found by beast's T1 r3 verifier and made again by its fixer on a scra
- T1-belongs-owner (to harness, about yard/tools/research/belongs.py): belongs.py lint accepts two shapes beast's T1 r3 architect's contract forbids in its rule 7 (run/results/T1/r3/p0/architect.md: a w
- LN192-holder (to harness, about yard/harness/ledger/rows.json): Row LN192 ("The third game's story, its style and its look stand as built on 2026-12-12 and are not designed again when its mechanic is.
- LN195-holder (to harness, about yard/harness/ledger/rows.json): Row LN195 ("The third game's mechanic may be changed as far as a plain traditional deckbuilder fight where a beaten thing goes into a bo
- T3-refill-line (to harness, about yard/harness/targets.ts): routes.line was set on controls read with every enemy's health times routes.stress (targets.ts routes.line, its fail and pass rows). For a g

A stage must close (each blocks that stage's end):
- T1-credits (to graphics, for G1, about yard/packages/client/src/run/Credits.tsx): The client's Credits drawer lists only the type faces and the music. Each SCP entry the game takes must be credited wi
- T5-nan-take (to gameplay, for A4, about yard/games/beast/content/map.ts): Nan's scene says 'Take one.' and nothing is offered (beast T5 r3, looker-screen 'a later stage's content'; LN41). Her opening 
- T5-walked-hard (to gameplay, for A4, about yard/games/beast/content/fights.ts): A walked-past Hard room sets a flag that says what was in it 'climbs the stairs ahead of you to the front gate', which t
- T5-gus-early (to gameplay, for A4, about yard/games/beast/bible/story.ts): 'Gus is back in his locker' shows in the Lockers' win line before Gus is met (beast T5 r3, first-timer A[67], C[52]; r2 L15; 
- T5-barricade-close (to gameplay, for A4, about yard/games/beast/bible/story.ts): The Barricade's close contradicts the three-head cell the fight makes (beast T5 r2 L15, carried in r3; LN41). The story
- T5-room-story (to gameplay, for A4, about yard/games/beast/content/fights.ts): A room's story names someone its fight does not hold: The Coat Rack is a coat rack in the Beast's line and its hider an O
- T7-post-word (to gameplay, for A1, about yard/games/beast/content/map.ts): The plan's kind `post` is worded 'Guard post' (content/map.ts PLAN.kinds.post.word), which beast's voice page lists as the tr
- T7-call-twice (to gameplay, for A1, about yard/games/beast/content/map.ts): content/map.ts SCENE_SOURCES plays act 1's call (`a1-call`, slot "call") as the cold open's row scene, but the bible puts th
- T7-tenant-moth (to gameplay, for A1, about yard/games/beast/content/fights.ts): The Unknown room The Tenant (bible/story.ts a1-tenant) says over its fight "This man's been in his cell for eleven years
- T7-close-true (to gameplay, for A1, about yard/games/beast/bible/story.ts): The way out of a fight said over its reward page is the bible's fixed close (bible/story.ts a1-first-guards close: 'That's t
- T7-ruth-cold (to gameplay, for A1, about yard/games/beast/bible/story.ts): Ruth's scene opens on people the player has not been told the names of: 'Ruth! You came back.' and 'She shut the shelter with
- T7-act1-wall (to gameplay, for A2, about yard/games/beast/content/fights.ts): Tuning data for A2 (LN44), read on the slice's build: Act 1 on Regular is flat until a wall. The first-timer's four fights
- T7-cell-nine-line (to gameplay, for A1, about yard/games/beast/bible/story.ts): The class of T7-room-lines: Cell Nine's row scene says 'The Counting Man. Do not hide from it.', but the fight dealt the
- T3-cage-screen (to graphics, for T7, about docs/yard/beast/mechanic/synthesis.md): The fight's screen for beast's new mechanic, the cage (docs/yard/beast/mechanic/synthesis.md sections 2.4 to 2.6, 2.9

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-loss-report (to gameplay, about yard/games/beast/bible/story.ts): The story's loss report (yard/games/beast/bible/story.ts strings 'loss/report': 'Incident closed. The Beast is back in his cell, an
- T7-burst-half (to gameplay, about yard/games/beast/bible/plan.ts): The pack's burst now calms what it lets out to half its nerve, its panic gone (mechanics/pen/tuning.ts burst "half", T7 r4, LN152 to 
- T7-room-lines (to gameplay, about yard/games/beast/content/fights.ts): Two rooms' lines name what the room does not deal, the class of T7-tenant-moth: 8A's line 'Something in the gym is doing push-ups
- T7-won-speaker (to gameplay, about yard/games/beast/bible/story.ts): The won ending's speaker, 'The Thing from the Bottom', is not named anywhere before the ending, so a player meets a name cold at th
- T2-credit-3125 (to graphics, about yard/games/beast/bible/story.ts): The game now takes one real entry of the SCP Wiki, its last boss (LN196, LN198): SCP-3125, "The Escapee", by qntm, page scp-3125, C
- T2-credit-wiki (to words, about yard/games/beast/bible/story.ts): The game's wiki owes a credits page (docs/yard/beast/research/licence.md section 5), and it now has one entry to credit there: SCP-312
- T6-smudge-shape (to gameplay, about docs/yard/beast/story/synthesis.md): The story's synthesis gives SCP-3125 'five blunt arms' at the gate and says 'the look is ours' and 'five is the number's own' (
