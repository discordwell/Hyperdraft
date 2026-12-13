# only-skating: halted

Grade so far: not done (halted: a stage's end refused by the machine, not the stage: a loop past its budget on a machine loaded from outside at the bench's cap, or short of memory by its system's own report, or past the forgiven wait for the worker lock, or a lane whose packages do not install, or a process in its lane that no stage started; or a stage's gates that examined nothing, for records the gate could not make for its tree at T3)

HALTED: The run of only-skating halted: a stage's end refused by the machine, not the stage: a loop past its budget on a machine loaded from outside at the bench's cap, or short of memory by its system's own report, or past the forgiven wait for the worker lock, or a lane whose packages do not install, or a process in its lane that no stage started; or a stage's gates that examined nothing, for records the gate could not make for its tree at T3 round 2. Its checks passed and its end was refused by the machine: machine.loaded: pnpm game ran past its budget of 240 s (120 s, scaled for load from outside the harness), with 20.9 s more spent waiting for the machine's worker lock, which the budget does not count, the budget stretched 4 times for a step that ran on that many times fewer workers than it asked for at the merged head and was stopped, while the bench read the machine as loaded from outside the harness past the most a budget is scaled (budget scale: 2.00 (94% of the busy cores are from outside; capped at 2)): the machine's fault, not the stage's. No fix round is opened, since the work was not at fault. Still moving: T3. Once the machine is free, the session reads the gate again: `pnpm yard advance --game only-skating --regate T3 --why "<what freed the machine>"`.
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-14T00:10:40.707Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 10.2 of 250 agent-hours planned; 92 model runs (not planned); most: T3 4.2 of 8.9, T6 2.7 of 8.9, T1 2 of 8.9, T2 1.4 of 8.9, T0 0 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 48 rows; 33 taken, 15 placed, 0 open, 0 red.
Lanes: gameplay held by T3, graphics free, words free, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | done, passed | 1 | first |  |  | - Late notes re-read before finishing: 18 rows, unchanged. |
| T2 | done, passed | 1 | first |  |  | - Done. Open: the four asks; the referee's and the cold read's hearing of the lines. |
| T6 | done, passed | 1 | first |  |  | - Not run: pnpm gfx and pnpm game (the stage's end runs them). |
| T3 | gating | 2 | revise | 2.7 h | the machine: its end was refused by the machine, not by its work | - Open, worst first: one route carries the probe's runs; an Act 1 let-off still marks the run; 5 of  |
| T4 | pending | 1 | first |  | needs T3 |  |
| T5 | pending | 1 | first |  | needs T4 |  |
| T7 | pending | 1 | first |  | needs T5 |  |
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

## Open asks: 43 to the harness, 0 a stage must close, 1 with no stage named, 2 to the owner

To the owner (they block no stage; the next stop page asks each among its questions):
- T1-session-clock (to owner, about docs/yard/only-skating/research/what-binds.md): The skating kind's founder times each session: two minutes in Tony Hawk's Pro Skater 1 + 2, a timer its makers removed
- T6-finish-pick (to owner, about docs/yard/only-skating/style/packet-hot-rose.md): Which finish the game keeps. Two of the owner's rows name two finishes and no row says which wins: LN267, the fan film

To the harness (they block no stage of the game; a harness unit answers them with `pnpm yard ask --answer`):
- LN257-holder (to harness, about yard/harness/ledger/rows.json): Row LN257 ("A sixth game is built.") waits on advisory check content.sixth-game-census, which no check holds yet. Write it for every gam
- LN258-holder (to harness, about yard/harness/ledger/rows.json): Row LN258 ("The game is set in the grim dark far future, and what the player does there is skate.") waits on advisory check words.only-s
- LN259-holder (to harness, about yard/harness/ledger/rows.json): Row LN259 ("The Imperial Guard is after the skater, and what it wants is the skater's loot.") waits on advisory check words.guard-wants-
- LN260-holder (to harness, about yard/harness/ledger/rows.json): Row LN260 ("The Orks are after the skater, and what they want is to eat the skater.") waits on advisory check words.orks-want-to-eat-cen
- LN261-holder (to harness, about yard/harness/ledger/rows.json): Row LN261 ("Trazyn is against the skater, and what he wants is the skater off ground he counts as his; it is not a literal lawn.") waits
- LN262-holder (to harness, about yard/harness/ledger/rows.json): Row LN262 ("The player may choose the power of Chaos, and choosing it always costs the player later.") waits on advisory check content.c
- LN263-holder (to harness, about yard/harness/ledger/rows.json): Row LN263 ("A big enough trick lets the player skip what Chaos's power would cost.") waits on advisory check content.big-trick-skips-the
- LN265-holder (to harness, about yard/harness/ledger/rows.json): Row LN265 ("The owner accepts that Games Workshop may object to this game; that risk is not a reason he gives weight to.") waits on band
- LN266-holder (to harness, about yard/harness/ledger/rows.json): Row LN266 ("The owner allows the game's figures and art to be plainly Warhammer 40,000's, which the session declined on 2026-12-13 (BRIE
- LN267-holder (to harness, about yard/harness/ledger/rows.json): Row LN267 ("The style's finish is that of the fan film Astartes: its weight, grit and cinematic light, on the game's own designs.") wait
- LN268-holder (to harness, about yard/harness/ledger/rows.json): Row LN268 ("The game carries no notice that a character is someone's copyright.") waits on advisory check content.no-copyright-notice-ce
- LN269-holder (to harness, about yard/harness/ledger/rows.json): Row LN269 ("The game's parties are the well-understood tropes of the grim dark far future (armoured knights of a fanatic empire, its con
- LN270-holder (to harness, about yard/harness/ledger/rows.json): Row LN270 ("The game never names Trazyn and never says a character is someone's copyright; the collector who wants the skater off his gr
- LN271-holder (to harness, about yard/harness/ledger/rows.json): Row LN271 ("The owner allows the style to be the 1980s one rather than the modern one, built as a style candidate drawn from the punk-go
- LN272-holder (to harness, about yard/harness/ledger/rows.json): Row LN272 ("The owner asks for Games Workshop's 1980s style to be copied, which the session declined on 2026-12-13 (BRIEF 5.39), so the 
- LN273-holder (to harness, about yard/harness/ledger/rows.json): Row LN273 ("The game holds many factions, as many parties after the skater as it can carry, each with its own want and each the game's o
- T1-titles-table (to harness, about yard/tools/research/titles.py): titles.py fill reads only list items of the form '<work> - <title>', so a setting's catalogue of names kept as a wiki table gives non
- T1-titles-name-left (to harness, about yard/tools/research/titles.py): titles.py fill reads a list item '<A> - <B>' as the work A and the title B. The Warhammer 40k Wiki's catalogues list a name on th
- T1-threat-loot (to harness, about yard/packages/discover/src/boss.ts): The boss measure (yard/packages/discover/src/boss.ts, read by content.boss-threatens and fights.boss-acts) counts a foe turn as a
- T1-cite-carry (to harness, about yard/tools/research/readers.py): tags.py (research.tags) carries a bracket's source across ';' even when the next segment opens a new tag: in '[read: docs/yard/last-tr
- T1-ln274-holder (to harness, about yard/harness/ledger/rows.json): LN274 has no holder ('a judge, no check'). Its names half can be held by checks that exist: research.names (gate at F6) and research.
- T1-parity-empty (to harness, about yard/harness/reference/parity.ts): The parity reader (yard/harness/reference/parity.ts, tableOf) refuses a row with no affordances key but loads 'affordances: []', a
- T1-tags-bare (to harness, about yard/tools/research/tags.py): tags.py (research.tags) takes '[counted]', '[read]' and '[inferred]' with nothing after the word, alone or after a ';' ('[read R3, R4; inf
- T1-lint-owner (to harness, about yard/tools/research/belongs.py): belongs.py lint takes any owner string. The T1 verifier wrote grimdark-9's owner as 'Games Workshop' on a scratch copy: lint passed, a
- T1-data-address (to harness, about yard/tools/research/tags.py): Widens last-train's open ask T1-sources-address (the gate reads no references/*.json for addresses) to every data file of a research fo
- T2-names-parity-row (to harness, about yard/harness/checks/research/names.check.ts): research.names-list lists marks[18].screen and marks[36].screen of yard/games/only-skating/bible/screens.json, "Cre
- T2-party-mark (to harness, about yard/packages/core/src/run/map.ts): Two marks on a fight stop of the map, shown before the stop is chosen: the party whose fight it is (its face) and the shape of the 
- T2-tip (to harness, about yard/packages/core/src/content.ts): An optional step's pay that is a tip: it marks a hard fight on the next row of the map, which pays more if it is taken next and is gone if
- T2-ending-by-fact (to harness, about yard/packages/shell): The ending cutscene shows one of two pictures by a fact of the run that a module holds: whether a landed 720 let the skater off a debt to the
- T6-pose-lift (to harness, about yard/tools/art/finals.ts): A painted pose's own height off its figure's baseline, in the finals and on the stage, with its shadow kept on the floor. `pnpm art:finals` s
- T6-map-shut (to harness, about yard/packages/shell/src/game.ts): Two facts of the map the run page draws and `MapFacts` does not hold (B5.27-run-page; story synthesis 6.1): a road a party has closed, 
- T6-stale-anchors (to harness, about yard/tools/art/check/references/four-dollars.json): The first game's accepted screens and scenes, which this game carries as its busy and hue lines until the owner 
- T3-hub-at-stop (to harness, about yard/packages/core/src/mechanic.ts): only-skating's risk module (the dark gods, T3 draft-2 section 5.1) makes its offer through `hub`, but only at a Rest stop of the 
- T3-line-goal (to harness, about yard/packages/core/src/content.ts): Each fight's optional trick in only-skating (bible `optional`: 'Clear the whole stair in one', 'Jump the gap', 'Get high enough to h
- T3-fixture (to harness, about yard/harness/stages/T3.draft.md): The T3 drafts' stage text names no fight list and no seed lists for the drafts' throwaway simulations, so only-skating's five drafts ran
- T3-hub-refuse (to harness, about yard/packages/sim/src/run-policy.ts): only-skating's risk module offers the dark gods' gifts through `hub`, and the offer is a choice with a real no: T3's probes read 
- LN317-holder (to harness, about yard/harness/ledger/rows.json): Row LN317 ("When the dark gods offer gifts, the player may take more than one of them.") waits on advisory check content.take-several-gi
- LN319-holder (to harness, about yard/harness/ledger/rows.json): Row LN319 ("A thing a player would always accept is not put as a choice: the game gives it, and what the player decides is how to deal w
- LN321-holder (to harness, about yard/harness/ledger/rows.json): Row LN321 ("An offer that a strong player sometimes refuses is a good decision for a game to hold, and it is kept as a choice.") waits o
- LN323-holder (to harness, about yard/harness/ledger/rows.json): Row LN323 ("The harness's players weigh an offer they may leave, and one that always takes it is read as a fault of the player or of the
- LN324-holder (to harness, about yard/harness/ledger/rows.json): Row LN324 ("That taking everything offered is the worst way to play is right: an offer asks for the player's judgement.") waits on band 
- LN325-holder (to harness, about yard/harness/ledger/rows.json): Row LN325 ("A thing that is mostly upside is not handed over as take-or-leave: either a hard fight stands in front of it, or it is one o
- T3-cans (to harness, about yard/packages/core/src/wiki.ts): A carried one-use thing, the reference's potion: only-skating's story sells cans at the Shop, pays one as a fight's reward and counts them o

To a lane, with no stage named (they block nothing until `pnpm yard ask --assign <id> --stage <stage>` names one):
- T6-belongs-giant (to words, about docs/yard/only-skating/research/belongs/xenos.json): A row in the research's belongs lists for the comic-book green giant: a huge green muscle man with a mop of black
