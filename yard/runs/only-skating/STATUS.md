# only-skating: launches printed

Grade so far: complete, untuned (the go line was not read in this run)
Stops: 1, 2, 3. Next: stop 1, expected by 2026-12-14T00:10:40.707Z.
Restart job: none. If the session running advance ends, the run is stopped: no restart job. A new session runs `pnpm yard status`, then `pnpm yard advance`.
Bill: 0 of 250 agent-hours planned; 0 model runs (not planned); most: T0 0 of 8.9
Load: the journal samples the machine's load average at every gate; `pnpm yard bench` splits the load into the harness's own process tree and the rest, and `stage end` reads it before each loop.
First run: 32 stages have never completed under the harness.
Late notes: 18 rows; 0 taken, 18 placed, 0 open, 0 red.
Lanes: gameplay not made yet, graphics not made yet, words held by T1, harness not made yet.

| Stage | Status | Round | Role | Age | Waits on | Last notes line |
|---|---|---|---|---|---|---|
| T0 | done, passed | 1 | first |  |  |  |
| T1 | ready | 1 | first |  |  |  |
| T2 | pending | 1 | first |  | needs T1 |  |
| T6 | pending | 1 | first |  | needs T2 |  |
| T3 | pending | 1 | first |  | needs T2, T6 |  |
| T4 | pending | 1 | first |  | needs T3 |  |
| T5 | pending | 1 | first |  | needs T4 |  |
| T7 | pending | 1 | first |  | needs T5, T6 |  |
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

## Open asks: 16 to the harness, 0 a stage must close, 0 with no stage named, 0 to the owner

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
