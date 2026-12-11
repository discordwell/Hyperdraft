# beast: launches printed

Grade so far: complete, untuned (bands open at T5: bold.far-stronger: no change may be made from its reading; the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-10T17:01:07.844Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 36.4 of 250 agent-hours planned; 38 model runs (not planned); most: T7 10.8 of 8.9, T3 9.2 of 8.9, T5 6.3 of 8.9, T1 3.5 of 8.9, T2 3.4 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 42 rows; 39 taken, 3 placed, 0 open, 0 red.
Lanes: gameplay free, graphics held by T7, words not made yet, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 2 | gap-briefs |  |  | - Report written: run/results/T1/r2/p0/verifier.md. Findings: 1 check passes unsettled untested (2); |
| T2 | done, passed | 4 | again |  |  | - Report: run/results/T2/r4/p0/synthesis.md. |
| T6 | done, passed | 2 | again |  |  | - The report is `run/results/T6/r2/p0/synthesis.md`. |
| T3 | done, passed | 3 | revise |  |  | - Open, for whoever carries on: decks of 24 are level at Act 3's size as drafted (the hand makes siz |
| T4 | done, passed | 1 | first |  |  | - Final late-notes read: LN6..LN40, no new rows. Lane clean at bb63807ae. |
| T5 | done, listed | 4 | look-fix |  |  | - Final late-notes read: LN6..LN42, no new rows. Report written: run/results/T5/r4/p0/looker-screen. |
| T7 | ready | 3 | look-fix |  |  | - 2026-12-11T21:03:09Z report written to results/T7/r2/p0/looker-screen.md; late notes reread at fin |
| T8 | pending | 1 | first |  | needs T7 |  |
| A1 | pending | 1 | first |  | needs T8 |  |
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

## Open asks: 53 to the harness, 9 a stage must close, 1 with no stage named, 1 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-notice (to owner, about docs/yard/beast/research/licence.md): The repository has no licence. beast's SCP-derived text and pictures must be offered under CC BY-SA 3.0 or a later version with the sam

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- T3-map-rules (to harness, about yard/packages/core/src/run/map.ts): What the map's rules cannot say for beast's plan (docs/yard/beast/mechanic/synthesis.md section 10.6; beside T2-plan-settled's scene
- T4-hero-speaker (to harness, about yard/packages/core/src/content.ts): The core's hero speaker is { by: "augie" } (packages/core/src/content.ts Speaker), the first game's hero's name. Beast's pack say
- T4-fright-say (to harness, about yard/packages/protocol/src/narrate.ts): A module that lowers a foe's health itself (beast's pen frightens a thing through core loseHp, as LN36 and X4-contract HR-A ask
- T4-hero-health (to harness, about yard/packages/core/src/text/words.ts): Words.health is one word for every figure. beast states 'nerve' for its things (synthesis 11), so the Beast's own health reads 
- T4-relic-words (to harness, about yard/packages/core/src/text/render.ts): A relic's words are rendered from its passives alone (core text/render.ts relicText; observe.ts). beast's ten trophies (synthe
- T4-money-words (to harness, about yard/packages/protocol/src/narrate.ts): The run's money is 'gold' on every screen (the run line, '+2 gold, 22 in all.', the shop's prices, the plan's 'Ahead:' line), 
- T4-map-act-leads (to harness, about yard/packages/core/src/content.ts): core ActDef requires a midpoint, an elite and a street lead, which a run on a map (content.map) reads none of. beast's probe pac
- T4-owed-line (to harness, about yard/packages/core/src/mechanic.ts): A module's run line (Mechanic.run.carried) is read from its run state alone, and a module's run state changes only as a fight close
- T4-door-heads (to harness, about yard/packages/core/src/mechanic.ts): The end-turn control cannot say how many the door shuts on. EndTurnPayloads.name(payload, card) is given no fight (core mechanic.t
- T4-probe-held (to harness, about yard/harness/checks/mechanic/contract.check.ts): mechanic.contract's probe never walks a pen with someone held in it on beast's pack: over its five walks it reads 119 
- T4-probe-dares (to harness, about yard/harness/checks/mechanic/contract.check.ts): mechanic.contract's run-time L62 probe never plays a risk module's card on beast's pack: its walks start new runs on 
- T4-cage-words (to harness, about yard/packages/protocol/src/text.ts): The text game says a thing the coming press will cage 'will not live to act' (protocol text.ts nothing('falls'); forecast.ts rule 
- T5-armplay (to harness, about yard/packages/players/bin/session.ts): The text game cannot play a fork's arm: `pnpm play:session new --tuning NAME` takes only a game's named tunings, beast has none ("t
- T5-unknown-passed (to harness, about yard/packages/core/src/run/map.ts): The text game's map line 'N stops are unknown until reached.' (protocol/src/text.ts:407) counts Unknown stops the player walked
- T5-strength-out (to harness, about yard/harness/cmd/check.ts): pnpm yard check --stage T5 --game beast, run in the gameplay lane as the brief says, makes the strength measure when it is stale and writ
- T5-wayin-case (to harness, about yard/packages/protocol/src/text.ts): A room's way-in line prints its speaker as Words.hero is written, in lower case: 'the Beast: “There are moths as big as dogs on my
- T5-clear-line (to harness, about yard/packages/protocol/src/text.ts): Every ordinary fight of beast prints 'Clear the room and the fight is won.' from turn 1 beside 'The last of them are in: cage the 
- T5-status-count (to harness, about yard/packages/protocol/src/text.ts): A status with no count prints its stacks as one: 'Shaken 1' on every Shaken thing's row, 'Hall Moth 1 has 1 Shaken.', and '(coun
- T5-trophy-leave (to harness, about yard/packages/protocol/src/text.ts): A Hard fight's relic reward in beast reads 'Choose a relic:' with no way to leave it, where Stores' 'Take it, or leave it:' has 
- T5-foe-names (to harness, about yard/packages/protocol/src/names.ts): A thing's name changes during a fight in beast (T5 r3, S16 and N9): a twin is numbered only against the foes standing, so once one
- T5-hit-forms (to harness, about yard/packages/protocol/src/narrate.ts): One hit is told two ways in beast's text game: 'Night Guard 1: you take 6: 5 into Block, 1 off your health.' and the next 'Night
- T5-close-speaker (to harness, about yard/packages/protocol/src/narrate.ts): A case's close line (CaseDef.told) prints bare, with no speaker: 'They found my ankle and let go. ...', 'I've shut his door 
- T5-card-now (to harness, about yard/packages/core/src/text/render.ts): A card whose number reads a count never shows that number in the hand: The Unboxing reads 'frighten it 3 for each Hype' with Hype
- T5-offer-gloss (to harness, about yard/packages/protocol/src/text.ts): A card offered as a reward names a count no screen has shown yet: Raise the Stakes 'Double the pot.', You Haven't Heard the Prize
- T5-relic-value (to harness, about yard/packages/sim/src/policy.ts): The run policy values a relic by its passives alone (packages/sim/src/policy.ts relicFeatures, read by run-policy.ts scoreRunActions
- T5-search-order (to harness, about yard/packages/sim/src/turn-search.ts): The reference player's turn search (packages/sim/src/turn-search.ts, T2_DEFAULTS beam 10 and 120 nodes) drops the lines that p
- T7-draw-separator (to harness, about yard/packages/protocol/src/narrate.ts): One turn's draw is told in two forms when the discard pile is shuffled in the middle of it: 'You draw Lean on It; A Week Go
- T7-unknown-ahead (to harness, about yard/packages/protocol/src/text.ts): The text game's 'Ahead:' line says what every kind of stop gives and nothing of an Unknown stop, while a plan hides 6 to 10 of 
- T7-junk-words (to harness, about yard/packages/core/src/run/new-run.ts): The hard setting's junk card is never explained: beast's starter on Hard holds Dead Air, 'Can never be removed. [cannot play: n
- T7-style-screens-scenes (to harness, about yard/tools/art/check/record.ts): record.ts --style-screens on a folder of the kept style's screens also counts the scenes beside it as screens: recordStyleSc
- T7-trophy-keywords (to harness, about yard/packages/shell/src/ui/Offer.tsx): A trophy's rules text (ui/Offer.tsx ThingOffer, and ThingHeld where a kept trophy is shown) prints plain, while a card's te
- T7-harder-pay-words (to harness, about yard/packages/sim/src/fight-pay.ts): screen.harder-way cannot read a harder way that pays a trophy. On beast's plan a Hard room pays a trophy and a card (its sto
- T7-stop-line (to harness, about yard/packages/shell/src/ui/RunMap.tsx): The shell's RunMap runs a stop's name into what it left behind in the stop's tooltip line: Stop joins [name, left.says, waits.sa
- T7-plan-inks (to harness, about yard/packages/shell/src/ui/RunMap.tsx): The shell's RunMap draws its parts in the skin's shared tokens (the way taken and the paths ahead both var(--paper), the ways op
- T7-batch-floor (to harness, about yard/tools/art/check/rules.ts): The art check's vibrancy floor (references.json picked.saturated.floor, 27.4% for beast's gloss) is read on a batch's cast alone (tool
- T7-cold-open-plan (to harness, about yard/packages/core/src/run/map.ts): A run travelled on a map opens on the case its plan deals to the first row on the seed (core run/map.ts makes the plan; the `op
- T7-snap-down (to harness, about yard/packages/shell/src/stage/director.ts): A frozen page draws a caged thing standing. The stage director's snap() (packages/shell/src/stage/director.ts, called for ev
- T7-moment-truth (to harness, about yard/packages/shell/gfx/run.ts): The frames runner (packages/shell/gfx/run.ts shoot: pageProblems' untrueNumbers and controlsMissing) holds a frame held at a step's 
- T7-fx-words (to harness, about yard/packages/shell/gfx/facts.ts): The words walker counts a card in flight as words at rest. The effects overlay draws a flying card (packages/shell/src/stage/fx/FxLaye
- T7-flash-blocked (to harness, about yard/packages/shell/gfx/input/play.spec.ts): The input spec play.spec.ts ('motion: a turn's end at LIGHT') holds that a figure flashes when hit on the first turn's 
- T7-record-undo (to harness, about yard/packages/shell/gfx/input/play.spec.ts): The input spec play.spec.ts 'a run recorded as a player's page records it' plays the first fight by clicking the first en
- T7-harder-near (to harness, about yard/harness/checks/screen/harder-way.check.ts): screen.harder-way reads what a way draws by nearness (harness/checks/screen/harder-way.check.ts drawnBy: any control 
- T7-scaffold-projects (to harness, about yard/loops/client.test.ts): loops/client.test.ts 'finds the projects of a folder at any depth, outside node_modules' expects tsProjects('harness/scaffold') to b
- T7-hand-wells (to harness, about yard/harness/scaffold/client/fight.tsx): The client template's fight draws an empty hand slot as a dashed well the size of a card (harness/scaffold/client/fight.tsx, t
- T7-sweep-press (to harness, about yard/harness/checks/page/sweep.tsx): The generated sweep (harness/checks/page/sweep.tsx, the client's test/pages.test.tsx and page.says-true) draws every card kind in
- T7-offer-words (to harness, about yard/packages/shell/src/ui/Offer.tsx): The cold read on beast (T7 r1, words.cold-read-list) reads the shell's offered trophy and shop buttons as one run with no break
- T7-fan-names (to harness, about yard/packages/shell/src/ui/hand.ts): The shell's hand row (packages/shell/src/ui/hand.ts handRow) fans at any overlap, and Card draws every fanned card but the last as 
- T7-undo-look (to harness, about yard/packages/shell/src/theme/css.ts): A disabled Undo (packages/shell/src/ui/UndoButton.tsx, styled by theme/css.ts `button:disabled`: the button's fill, its words and
- T7-kind-tip (to harness, about yard/packages/shell/src/ui/card/Card.tsx): Card's kind tag tooltip (packages/shell/src/ui/card/Card.tsx kindTip: title the kind, line the card's title) says the kind and
- T7-scene-click (to harness, about yard/packages/shell/src/ui/Frame.tsx): While the run's intro (packages/shell/src/app/Intro.tsx) or a row's scene (ui/Frame.tsx ScenePanel, data-region="scene-over", i
- T7-scene-steady (to harness, about yard/packages/shell/src/ui/Frame.tsx): SceneWindow (packages/shell/src/ui/Frame.tsx) stands its picture in a flex:1 box above the lines, so a page of a scene with on
- T7-name-break (to harness, about yard/packages/shell/src/ui/card/name.ts): The shell's card title (packages/shell/src/ui/card/name.ts nameBox, last step: overflowWrap anywhere) breaks a word wider tha
- T7-attack-hold (to harness, about yard/packages/shell/src/stage/director.ts): In a press the stage shows an old thing's painted attack pose for about one frame in ten of its move (beast's looker-rules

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

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T7-loss-report (to gameplay, about yard/games/beast/bible/story.ts): The story's loss report (yard/games/beast/bible/story.ts strings 'loss/report': 'Incident closed. The Beast is back in his cell, an
