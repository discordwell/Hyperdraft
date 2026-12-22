# CLK-5: MIRTH as data on the Clankers core, so the swarm deck plays as printed

Wave 5. Depends on CLK-4 (merged in wave 4). Runs beside CLK-B1 (wave 5, the port and the combat solvers on the core). Your files and CLK-B1's do not overlap, but CLK-B1 reads two of yours: the core's public calls and `tests/cards/clankers/core_setup.py`. So some shapes must stay as they are (see "What must not change"). Later units that build on this one:

- CLK-6 (wave 6, BULWARK as data): reuses this unit's vocabulary.
- CLK-7 (wave 7, the server on the core): its puzzle loader runs `clankers-mirth-keeps-three-synchronize`.
- CLK-8 (wave 8, the client): draws the attach choices from their labels.
- CLK-9 (wave 9, faces and art): serves the renamed add-on's art.
- CLK-11 (wave 10, the wiki): its glossary takes Synchronize from `reminder_text`, and its manual takes this unit's rows from the core's docstring.
- CLK-12 (wave 11, decks): places the MIRTH cards that are in no deck.
- CLK-B2 (wave 7, the bot): the Synchronize count cap.

Plan: `docs/draft-door/PLAN.md` §4.7, Clankers row CLK-5; §4.10 item 70; §4.12 item 55. Brief written 2026-12-14. Every line number below was read at `ce560a848` (wave 4 merged on `hd-bots`).

## Goal

The owner asked for three things: a good bot per game, the breaks a player meets fixed, and a wiki whose card pages are true. MIRTH (the MIRTHBOT-1 swarm deck, `CLAN_mirth`) is the deck that wins most on the old engine (`clankers.md` §3, "MIRTH > FORGE > ETHOS > BULWARK"). Yet much of what its cards print does nothing there, and some of its text is false. Measured for this brief on the old engine (`probe_old.py`, output in `probe_old.out`, both in `hd/w5/_plan/clk5/` in the run's scratch folder):

- Synchronize's text says "two or more". The code switches the bonus off at 4. With Linked Crawler, Joyful Walker, Crowd Marcher and Magenta Buzzer on the floor, the powers are 1, 2, 3 and 3: no bonus.
- Whirring Initiate's enter trigger never draws. Played with another chassis on the floor, the hand goes from 8 to 7.
- Wired Toolkit played onto a chassis returns a DRAW event that nothing applies. The hand goes from 8 to 7.
- Tinkerling attaches nothing. A solo Joybuzzer next to a Joyful Walker stays solo.
- Two cards are named "Affection.exe": the Core and an add-on. The core keys cards by name (CLK-3), so the add-on cannot be ported as it is.

CLK-3 rewrote Clankers as rules as data (`src/engine/clankers_core.py`), with the vanilla cards and FORGE. CLK-4 added ETHOS and the choice asked while an effect resolves. This unit ports MIRTH onto the core. It adds what the core cannot yet say, listed below. It also settles the two questions the plan gave it:

- whether a solo Self-Mobile add-on keeps its bonuses when exhausted;
- the second "Affection.exe".

What a caller sees when it is done. A player sees nothing yet: the server, the bot and the client keep the old engine until CLK-7 and CLK-8.

- **The MIRTH deck plays on the core.** `new_game` deals `CLAN_mirth` (60 cards, MIRTHBOT-1) against itself, `CLAN_forge` or `CLAN_ethos`. The catalog holds 120 cards.
- **Synchronize works as the game runs it.** On the board of the puzzle position `clankers-mirth-keeps-three-synchronize`, Linked Crawler, Joyful Walker and Crowd Marcher are 2, 3 and 4 power, 9 in all. A fourth Synchronize chassis, Magenta Buzzer (printed 3), turns the bonus off for all four: 1, 2, 3 and 3, still 9. This is the row's proof: the Synchronize lord switches off at 4. The rendered text says "2 or 3".
- **The on-attach payoffs fire.**
  - Wired Toolkit draws.
  - Skitterswarm grows.
  - Affection-Bot, Tinkerblade and MIRTHBOT-1 gain scrap.
  - Affection Spike and Speedlink draw with 3 or more chassis.
- **The enter-and-attach cards ask.** Tinkerling, Quickforge Drudge and Curiosity Routine stop the game at a `choice` (CLK-4's row 23), with one option per solo part and chassis with room.
- **Self-Mobile parts are 1/1 plus their own bonuses.** A solo Scout Drone is 3/2 and a solo Magenta Coil is 4/2.
- **The add-on that was called "Affection.exe" has a name of its own.**

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.3: the port interface. A `choice` is a decision kind, and "Targets, modes, placements and X are fields of the action".
  - §2.4: the Clankers rewrite.
  - §3.1: the Clankers row, "targeted transients and play triggers do nothing → CLK-3 to CLK-6".
  - §3.5 items 1 to 4: behavior tests keyed by module, name and `text_sha`; `@covers`; the verb floor; text rendered from data.
  - §3.6: the Clankers design calls.
  - §4.2: "Files", "Machine", "Proof words", "A test that fails at the base", "Recordings", "New test files".
  - §4.7: the Clankers table, CLK-5 to CLK-12 and CLK-B1.
  - §4.10 item 70 and §4.12 item 55: this unit's open items.
- `docs/draft-door/games/clankers.md`:
  - §2 item 5 (line 36), how MIRTH is played well. It is the source of Synchronize's 2-or-3 window and of where Hum-Lance and Tinker's Frame go.
  - §5 item 11: the work list by event.
  - §7 item 12.
- `docs/draft-door/games/clankers.play.md`, lines 134-143: the bot's blunders.
- The design document the cards were written against, `docs/sets/clan.md`:
  - §2.1 Self-Mobile (lines 42-80);
  - §2.4 Synchronize (lines 158-200): the Wave 4B window, and which statics it gates;
  - §3.3 MIRTHBOT-1 (lines 285-303);
  - line 24 (the set's story names the Core's AI "Affection.exe");
  - lines 386-401, 455-468, 524-536, 569 and 586: the MIRTH rows of the card list.
- Wave-4 brief and report of the unit this builds on, both whole:
  - `wave-4/CLK-4.md`. Its rules table, rows 23 to 36, is continued here from row 37.
  - `wave-4/reports/CLK-4.md`. Read the data shapes as built, the vocabulary table, "Rules and cards built otherwise than written" (rule 26 there is this unit's item 55) and "Breaks for others".
- Wave-3 report `wave-3/reports/CLK-3.md`: "The data shapes as built" and "Rules and cards built otherwise than written" (the trigger order, a game ending at once).
- Wave-2 report `wave-2/reports/PUZ-clk.md`: the MIRTH position (line 92) and "Decks and cards, with `after`".
- The code you extend, all of it: `src/engine/clankers_core.py` (2,006 lines). The places this brief names:
  - the module docstring's rows 23 to 36 (`:27-71`);
  - the rules constants (`:87-100`);
  - the vocabulary:
    - `WHENS` (`:137-139`);
    - `DOS` (`:169-172`);
    - `CHOOSES` (`:174`) and `HONEST` (`:177`);
    - the `applies` values (`:180`);
    - the `Check` tests (`:189`);
    - the keywords and `_KEYWORD_NAMES` (`:192-194`);
  - the records: `Condition` (`:210-216`), `Check` (`:219-225`) and `Effect` (`:238-258`);
  - `_keyword_effects` (`:287-300`) and `DATA_MODULES` (`:305-307`);
  - the state records: `Obj` (`:353-369`), `Seat` (`:372-391`) and `State` (`:414-435`);
  - `_matches` (`:544-553`) and `_holds` (`:556-568`);
  - `_stats` (`:582-636`):
    - Self-Mobile at `:589-595`;
    - a part's temporary bonus going to its host at `:606-609`;
    - the static loop at `:611-632`. Its YOURS branch (`:623-624`) does not check whether an add-on source is exhausted; its HOST branch (`:621-622`) does.
  - `_play` (`:1079-1113`; the play count at `:1087`);
  - `_moment` (`:1133-1143`);
  - `_enter_floor` (`:1217-1238`; the chassis-enters loop at `:1233-1237`) and `_attach` (`:1241-1248`);
  - `_leave_floor` (`:1201-1214`) and `_to_hand` (`:1581-1585`). `_to_hand` resets nothing;
  - `_combat_damage` (`:1317-1335`);
  - `_resolve` (`:1358-1431`). Its POWER and INTEGRITY branch (`:1389-1393`) reaches TARGET, HOST and SELF;
  - `_resolve_choosing`, `_choice_actions`, `_answer` and `_finish` (`:1467-1637`);
  - `_state_check` (`:1655-1695`);
  - the renderer (`:1794-2006`):
    - `_moment_words`. It says "weapon" for an `ATTACHED_TO_THIS` with no condition kind (`:1862-1863`);
    - `_bonus_phrase` (`:1878-1891`), `_effect_phrase` (`:1905-1960`) and `effect_text` (`:1967-1982`);
    - `keyword_text` (`:1985-1986`) and `reminder_text` (`:2001-2006`).
- The tests you extend:
  - `tests/test_clankers_core.py`:
    - `RENDERED` (`:501-604`) and its two checks (`:607-615`);
    - the keyword rows (`:618-630`);
    - the census, whose count of 82 is at `:657`;
    - `starter_deck` (`:752`), `every_card_deck` (`:770`) and `ethos_every_card_deck` (`:784`);
    - `invariant_faults` (`:796`), `fired_cards` (`:842`) and `play_random` (`:855`);
    - the two ETHOS fuzz tests (`:953`, `:965`);
    - the clone, replay and global-random tests (`:997-1106`).
  - `tests/test_clankers_core_ethos.py`: CLK-4's rules tests. Model your own rules file on it.
  - `tests/cards/clankers/core_setup.py`: `seat` (`:22-28`), `build` (`:39-103`), `find`, `do`, `choose` and `end_phases`, and `Probe`.
  - One card-test file as the model: `tests/cards/clankers/test_clankers_cards_ethos_parts.py`.
- The wiki side:
  - `src/wiki/testing.py`: `play`, `covers`, `card_test` and `collect`.
  - `src/wiki/checks.py` `VERBS` (`:260-286`). The verb floor counts exactly. "Return … to your hand" needs a play that moves the card to a hand. "Put a +1 integrity counter" needs a play where that counter rises by 1.
- The cards you port. Read them for what they print and mean, not for their code: `src/cards/clankers/CLAN/clan_mirth.py` (1,930 lines; each card's `name=` line is in "The cards"), and the `CLAN_mirth` list at `src/cards/clankers/CLAN/decks.py:343-379`.
- CLK-4's scratch tools, to copy: `forge_record.py`, `numbers_check.py`, `text_table.py`, `fuzz_report.py`, `census_list.py` and `planted.sh`, in `hd/w4/CLK-4/` in the run's scratch folder.

## Files you own

- `src/engine/clankers_core.py`: the vocabulary, the rules rows of this brief, the renderer, `DATA_MODULES`.
- New `src/cards/clankers/CLAN/data/mirth.py`: the 38 cards of "The cards".
- `tests/test_clankers_core.py`, for these changes only:
  - the census count;
  - the new `RENDERED` and keyword rows;
  - a MIRTH every-card deck;
  - the fuzz extended to MIRTH decks;
  - the clone and replay tests extended to a MIRTH game.
- New `tests/test_clankers_core_mirth.py`: the rules of this brief (rows 37 to 50) and their tests. The name gives it the `clankers` marker (`tests/conftest.py:71`).
- `tests/cards/clankers/core_setup.py`: only additions, and only if a MIRTH position needs one (see "What must not change").
- New `tests/cards/clankers/test_clankers_cards_mirth_*.py`, for example `_cores`, `_chassis`, `_parts` and `_play`: one behavior test or more per card.
- Your report: `docs/draft-door/wave-5/reports/CLK-5.md`.

The plan's row says "`clankers_core.py`, `CLAN/data/mirth.py`, tests". The tests are the four places above.

## Decided by the checker

The wave-5 checker (2026-12-14) decided these; PLAN §4.13 is the record. They override anything else in this brief.

- **Defaults 39, 40, 45, 49 and 50 are confirmed**, with the default name "Affection Module". You may still change one on evidence, as the table says.

## Do not touch

- The old engine and every old card file: `src/engine/clankers{,_turn,_combat}.py`, `src/cards/clankers/CLAN/*.py` (`clan_mirth.py`, `decks.py`, `style.py` and `__init__.py` among them), and `src/cards/clankers/__init__.py`. CLK-7 switches the server and deletes them. The old add-on keeps its name there until then.
- CLK-3's and CLK-4's data and card tests:
  - `src/cards/clankers/CLAN/data/{__init__,common,forge,ethos}.py`;
  - `tests/cards/clankers/test_clankers_cards_{common,forge_*,ethos_*}.py`;
  - `tests/test_clankers_core_ethos.py`.

  A FORGE or ETHOS card whose rendered text changes fails its `text_sha`. That is a fault of this unit, not a reason to edit those tests.
- `src/ai/clankers/*` and every `tests/ai/clankers/*` file. They are CLK-B1's this wave. `puzzles.yaml` is CLK-7's.
- The server mode, the client, `src/ai/core/*`, `src/wiki/*`, `tests/conftest.py`, every recording, `src/engine/types.py` and `CLAUDE.md`.

## The rules the core adds

CLK-3's rows 1 to 22 and CLK-4's rows 23 to 36 stand. Each row below is a decision. Where it differs from the old engine or from the printed text, it says so and why. Write each into the core's module docstring in a line or two, as CLK-4 did (`:27-71`); CLK-11's manual is built from it. A decision marked "default" is the brief's, and you may change it on evidence (the design is the builder's, PLAN §3.6). If you do, say why in your report.

| # | Rule | Old engine or printed text, where it differs |
|---|---|---|
| 37 | **Synchronize** is a keyword: "While you control 2 or 3 chassis with Synchronize, this has +1 power." It counts the chassis with Synchronize on its controller's floor. A solo part is not a chassis. The window's ends are two new rules constants, for example `SYNCHRONIZE_MIN = 2` and `SYNCHRONIZE_MAX = 3` beside `:87-100`. The reminder text reads its numbers from them, as CLK-11's manual will. | The old code switches the bonus off at 4 (`clan_mirth.py:88-100`, Wave 4B in `clan.md` §2.4), and the core follows the code. The old text says "two or more" (Linked Crawler, Joyful Walker, Magenta Buzzer), which is false. Crowd Marcher's text carries a design note ("Synchronize lord chain is inert at 4+…"), which goes. |
| 38 | **The window gates the Synchronize statics**: Synchronize's own +1 power, Affinity Coil's +1 power, Iron Cluster's +1 integrity and Hum-Swarm Alpha's +1 integrity to the others. Hum-Lance's and Tinker's Frame's host bonus are not gated, and neither is Swarm Surge's +1/+1. Each card's text names its gate ("While you control 2 or 3 Synchronize chassis, …"). The count is read whenever numbers are read. So a fourth Synchronize chassis entering switches every gated bonus off at once, and one leaving can switch them back on. When the count leaves the window inside a state check, a unit that only a gated integrity bonus kept alive is destroyed in the next pass of the same check (`_state_check` loops, `:1656-1682`). Pin this in a test. | Same as the old code (`clan.md` §2.4: "Per-host weapon / add-on buffs (Hum-Lance, Tinker's Frame) are NOT gated"; Swarm Surge's resolver, `clan_mirth.py:1646-1683`, checks no count). |
| 39 | **An exhausted add-on gives no static to "yours" either** (Affinity Coil), as row 34 says ("an exhausted add-on gives no bonus or static"). Today `_stats` applies a YOURS static from an exhausted add-on: the brief's probe 2 below gives 4 power with the add-on ready and still 4 with it exhausted. Make the code say row 34, or, if you decide otherwise, change row 34's sentence and say why. Default: row 34, the manual's sentence. A MIRTH add-on is exhausted only when it attacked solo: no MIRTH add-on has armor or an exhaust cost. No FORGE or ETHOS card has a YOURS static on an add-on, so FORGE and ETHOS play as before (proof 4). | The old Affinity Coil applies on the floor, attached or solo, exhausted or not (`clan_mirth.py:1406-1454`). |
| 40 | **A solo Self-Mobile add-on keeps its own bonuses when exhausted** (§4.12 item 55; CLK-4's rule 26 as built). Default: keep it. Attacking exhausts a unit before damage is dealt (`_confirm_attack`, `:1166-1167`). A rule of "bonuses only while ready" would therefore make every Self-Mobile add-on attack as a 1/1: Joybuzzer Sleeve would deal 1, not the 2 on its face. A solo add-on blocks while ready, since blocking does not exhaust. Weapons keep their bonuses when exhausted (CLK-3 row 12). Row 34's "no bonus" is about what an add-on gives a host. Pin it with Joybuzzer Sleeve's test: solo, it attacks and deals 2. | The old Self-Mobile interceptors ignore exhaustion (`clan_mirth.py:845-930`). The core already does this: the brief's probe 1 below shows a solo Self-Mobile test add-on that attacked dealing 2. |
| 41 | **Counts of chassis** as a check: "if you control another chassis" (Whirring Initiate, read when it resolves; it does not count itself) and "if you control 3 or more chassis" (Affection Spike, Speedlink; Swarm Beacon's static). Only chassis on its controller's floor count. | Same reading. |
| 42 | **New moments.** (a) "Whenever a part is attached to one of your chassis", for MIRTHBOT-1. It runs from its controller's Core and floor, as CLK-4's moments run (row 25), on every attach: a part played onto a chassis, attached from solo, moved by Modular, or attached by an effect (row 44). (b) "Whenever a part is attached to this", with any part (Skitterswarm, Affection-Bot). That is `ATTACHED_TO_THIS` with no condition kind, which the renderer must say as "a part". Today it says "a weapon" (the brief's probe 3), and Smelter Frame's text must not change. (c) "Whenever its host attacks and isn't blocked", for Charm Module. It queues at the damage step for each attacking unit with no blocker, before or after the damage as you choose; name the choice. | The old Charm Module listens to a damage event the old dispatcher never passes it (`clankers.md` §5 item 11). |
| 43 | **The first chassis you play each turn** (the Affection.exe Core) gets a +1 integrity counter as it enters. The counter stays while the chassis is on the floor, and counters reset when it leaves. The first-ness reads the play count as row 28 does. A chassis put onto the floor by an effect (Iron Audit, Salvager-7) is not played. | The old Core adds a permanent +1 integrity through an interceptor (`clan_mirth.py:252-334`). It fires on any chassis entering, played or not. |
| 44 | **Attach as an effect** (Tinkerling, Quickforge Drudge, Curiosity Routine) is a choice (row 23). There is one option per solo part of yours and chassis of yours with room for it (`_has_room`), one per object, as floor options are. "You may" puts "Attach nothing" first. Quickforge Drudge's "if you can" has no such option and takes only weapons. "Another" (Curiosity Routine) leaves itself out. One option is taken without asking, and none does nothing. The attach is a real attach, so every attach moment fires: Wired Toolkit draws, MIRTHBOT-1 gains scrap, a Curiosity Routine attached this way asks again. A label a person can read: "Attach Joybuzzer to Joyful Walker". | The old cards attach the first legal match with no choice (`clan_mirth.py:639-664`, `:749-771`, `:1199-1232`). Their enter triggers never fire, as `probe_old.out` shows for Tinkerling. |
| 45 | **Recall to Workshop** returns a target chassis of yours to its owner's hand. It leaves the floor fresh: its damage, counters, temporary bonuses and once-each-turn marks reset, as `_leave_floor` resets them. Use that, not `_to_hand`, which resets nothing. Default: its parts stay on the floor, solo, ready or exhausted as they were. Nothing is destroyed, so no Reclaim fires. Why: a solo part is a normal state of the game (a part played without room lands solo, CLK-3). The card's own note is that it re-uses on-attach triggers, which needs the parts to stay. Scrapping the parts would cost the player cards the text does not name. | The old resolver puts the parts into the scrap heap with "destroyed" events (`clan_mirth.py:1579-1604`). Its text ends with the design note "(Useful with on-attach triggers.)", which goes. |
| 46 | **An effect that reaches each chassis of yours when it resolves** (Joybomb, Swarm Surge) puts a temporary bonus on each matching chassis on its controller's floor at that moment. A chassis that enters later gets nothing. Extend `_resolve`'s POWER and INTEGRITY branch (`:1389-1393`) to YOURS with a condition. | Same reading (`clan_mirth.py:1501-1532`, `:1646-1683`). |
| 47 | **The chassis that entered** (Mass-Production Line): its chassis-enters trigger gives the bonus to the chassis that entered (the trigger's `chassis` info, as SHIELD reads it at `:1425-1429`). The condition is a printed cost of 2 or less, so `Condition` gains a maximum printed cost. The printed cost is the one read, not the price paid. | The old text says "Compute cost ≤2" and "(this turn)": the same rule, in plain words. |
| 48 | **A host's keyword as a condition** (Hum-Lance, Tinker's Frame): a static that reaches its host only while the host has Synchronize. A solo Hum-Lance is not Self-Mobile, so it is a 1/1 with no bonus. | Same reading (`clan_mirth.py:979-1018`, `:1313-1352`). |
| 49 | **MIRTHBOT-1 gains its scrap without asking.** Default: its "may" goes. Gaining scrap costs nothing, and the scrap cap of 10 stops it, so a choice would have one sensible answer (the owner's standing word: no chooser with one choice; CLK-4 row 23). | The old Core always gains (`clan_mirth.py:212-238`). `probe_old.out` shows scrap going from 0 to 1 when Wired Toolkit attaches. |
| 50 | **The add-on "Affection.exe" gets a new name.** The Core keeps its name: the set's story names the Core's AI "Affection.exe" (`clan.md:24`). Choose a name a person would say, unique among all of CLAN's names (`CLAN_CARDS`), not only the core's catalog. CLK-6 ports BULWARK into the same catalog. The default name is "Affection Module". The old engine keeps its card until CLK-7. Its art file is `frontend/public/clankers-art/CLAN/affectionexe_add_on.png`; name it in your report for CLK-9. | `clan_mirth.py:1248-1252` keeps the duplicate on purpose, and `tests/test_clan_card_creation.py:126-135` allows it on the old engine. |

**Words.** Every word a player reads is plain, or a keyword with reminder text. A card that prints +1/+1 until end of turn (Skitterswarm, Swarm Surge) may render as two sentences if the renderer works per effect. A combined power-and-integrity phrase is also fine: it is a new phrase with its `RENDERED` row. If your wording trips a verb of the wiki floor that the card does not perform, change the wording, not the floor (CLK-4's "Words"). Design notes and reminders printed in old texts ("Slot cost: 1.", "(Useful with on-attach triggers.)", "While unattached, X is a 3/2") are not rules text. They go, or move to `reminder_text`.

**The vocabulary is data.** Every effect the vocabulary cannot say becomes a new verb, moment, condition or check, with its `RENDERED` row and its rules test. Never a per-card hook (CLK-3's rule). The rows above need roughly:

- the Synchronize keyword;
- a check of chassis counts, with a keyword and a maximum for the window;
- a condition on a host's keyword;
- an "other" flag for YOURS;
- a maximum printed cost;
- the moments of row 42;
- the first-chassis-played trigger;
- the attach-as-a-choice verb;
- the bounce verb;
- YOURS for temporary bonuses;
- "the chassis that entered" as whom a bonus applies to.

The shapes are yours.

## The cards

38 cards: the 39 entries of `MIRTH_CARDS` (`clan_mirth.py:1884-1930`) less Sparkbot, which CLK-3 ported (`data/common.py`). Numbers are as printed today. The census over `MIRTH_CARDS` at `ce560a848` is `hd/w5/_plan/clk5/census.py` in the run's scratch folder, with `census.out` beside it. "Effect" is what the core runs. The rendered text must say exactly that, in your words. `×n` is the count in `CLAN_mirth`; "none" means the card is in no deck. Lines are each card's `name=` line in `clan_mirth.py`.

| Card (line) | Kind, cost, numbers | Effect |
|---|---|---|
| MIRTHBOT-1 (`:242`), `CLAN_mirth`'s Core | Core, integrity 23 | Whenever a part is attached to one of your chassis, gain 1 scrap (rows 42a, 49). |
| Affection.exe (`:338`), in no deck | Core, integrity 25 | The first chassis you play each turn enters with a +1 integrity counter (row 43). |
| Linked Crawler (`:431`) ×4 | chassis 2, 1/2, 1W 1A | Synchronize (row 37). |
| Skitterswarm (`:481`) ×2 | chassis 1, 1/1, 1W 1A | Whenever a part is attached to this, this gets +1 power and +1 integrity until end of turn (row 42b). |
| Joyful Walker (`:511`) ×4 | chassis 3, 2/2, 1W 1A | Synchronize. |
| Whirring Initiate (`:546`) none | chassis 1, 1/2, 0W 2A | When this enters your floor, if you control another chassis, draw a card (row 41). |
| Magenta Buzzer (`:559`) ×4 | chassis 2, 3/1, 1W 0A | Synchronize. |
| Affection-Bot (`:598`) none | chassis 2, 2/2, 1W 1A | Whenever a part is attached to this, gain 1 scrap (row 42b). |
| Crowd Marcher (`:625`) ×4 | chassis 3, 3/3, 1W 1A | Synchronize. |
| Tinkerling (`:668`) none | chassis 1, 1/1, 1W 1A | When this enters your floor, you may attach a solo part of yours to a chassis of yours with room for it (row 44). |
| Hum-Swarm Alpha (`:736`) ×4 | chassis 4, 3/3, 2W 2A | Synchronize. While you control 2 or 3 Synchronize chassis, your other Synchronize chassis have +1 integrity (row 38). |
| Quickforge Drudge (`:775`) none | chassis 2, 2/2, 1W 1A | When this enters your floor, attach a solo weapon of yours to a chassis of yours with room for it, if you can (row 44). |
| Conga Constructor (`:828`) none | chassis 3, 2/3, 2W 1A | Whenever a chassis enters your floor (this one included), this gets +1 integrity until end of turn. |
| Scout Drone (`:933`) ×4 | weapon 3, +2/+1 | Self-Mobile: solo, a 3/2. |
| Joybuzzer (`:947`) ×3 | weapon 1, +1/+0 | Self-Mobile: solo, a 2/1. |
| Tinkerblade (`:968`) none | weapon 2, +2/+0 | Whenever this is attached to a chassis, gain 1 scrap. |
| Hum-Lance (`:1021`) ×4 | weapon 3, +2/+0 | While its host has Synchronize, it gives 1 more power, +3 in all (row 48; not gated). |
| Stinger Pack (`:1033`) ×3 | weapon 1, +1/+0 | Self-Mobile: solo, a 2/1. |
| Magenta Coil (`:1046`) none | weapon 3, +3/+1 | Self-Mobile: solo, a 4/2. |
| Helping Claw (`:1103`) none | weapon 1, +1/+0 | Whenever a chassis enters your floor, this gets +1 power until end of turn: to its host while attached (row 29), to itself while solo. The old text says "when you play another chassis"; the old code listens to a chassis entering (`:1059-1100`), and every chassis is "another" for a weapon. |
| Spark Whip (`:1116`) none | weapon 2, +2/+0 | Self-Mobile: solo, a 3/1. |
| Tickle-Saw (`:1129`) none | weapon 3, +3/+0, slot 1 | Self-Mobile: solo, a 4/1. "Slot cost: 1." is a design note; 1 is every weapon's default. |
| Affection Spike (`:1158`) none | weapon 1, +1/+0 | Whenever this is attached to a chassis, if you control 3 or more chassis, draw a card. |
| Wired Toolkit (`:1188`) ×4 | add-on 2, +0/+1 | Whenever this is attached to a chassis, draw a card. |
| Curiosity Routine (`:1236`) none | add-on 1, +0/+1 | Self-Mobile. Whenever this is attached to a chassis, you may attach another solo part of yours to a chassis of yours with room for it (row 44). |
| the add-on "Affection.exe" (`:1254`) none | add-on 2, +1/+1 | Renamed (row 50). Self-Mobile: solo, a 2/2. |
| Charm Module (`:1302`) none | add-on 1, +0/+1 | Whenever its host attacks and isn't blocked, gain 1 scrap (row 42c). |
| Tinker's Frame (`:1355`) ×4 | add-on 3, +1/+1 | While its host has Synchronize, it gives 1 more integrity, +1/+2 in all (row 48; not gated). |
| Joybuzzer Sleeve (`:1368`) none | add-on 1, +1/+0 | Self-Mobile: solo, a 2/1, exhausted or not (row 40). |
| Glee Plating (`:1393`) none | add-on 2, +0/+2 | Reclaim 1. |
| Affinity Coil (`:1457`) ×4 | add-on 4, +1/+2 | While you control 2 or 3 Synchronize chassis, your Synchronize chassis have +1 power (row 38). It works on the floor, attached or solo, and follows row 39 while exhausted. |
| Speedlink (`:1485`) none | add-on 2, +0/+1 | Whenever this is attached to a chassis, if you control 3 or more chassis, draw a card. |
| Joybomb (`:1535`) ×2 | transient 1 | Each chassis you control gets +1 power until end of turn (row 46). |
| Recall to Workshop (`:1635`) none | transient 2 | Return a target chassis of yours to your hand (row 45). With none, it is a disabled play with the reason. |
| Swarm Surge (`:1685`) ×4 | transient 4 | Each Synchronize chassis you control gets +1 power and +1 integrity until end of turn (rows 38, 46; not gated). |
| Iron Cluster (`:1752`) ×3 | structure 4 | While you control 2 or 3 Synchronize chassis, your Synchronize chassis have +1 integrity (row 38). |
| Mass-Production Line (`:1815`) none | structure 2 | Whenever a chassis with printed cost 2 or less enters your floor, it gets +1 power until end of turn (row 47). |
| Swarm Beacon (`:1870`) none | structure 3 | While you control 3 or more chassis, your chassis have +1 power (row 41). The old interceptor also reached solo parts (`:1829-1867`); the text says chassis, and the card wins. |

## Change

Do the steps in this order and commit each green step on its own. Step 1 changes the core without adding a card. It comes first so the cards build on a proved base, as CLK-4's step 1 did.

### Step 0. Reproduce and record at the base (no commit)

1. Run the reproductions of "Open items" and keep the output.
2. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rA tests/test_clan*.py tests/test_clankers*.py tests/cards/clankers/ tests/ai/clankers/ tests/server/test_client_state_snapshots.py` and keep the outcome list. Your head must give the same outcome for every one of these ids.
3. **Record FORGE and ETHOS at the base.** Copy CLK-4's `forge_record.py` (`hd/w4/CLK-4/` in the run's scratch folder). Run it for seeds 0 to 49 of three pairings:
   - a `CLAN_forge` mirror;
   - a `CLAN_ethos` mirror (ETHOS-7 on both seats);
   - `CLAN_ethos` against `CLAN_forge`.

   Run it at the base from an extracted copy (`git archive ce560a848 src | tar -x -C <scratch>/base`, then `PYTHONPATH=<scratch>/base`). Keep `forge.base.json`, `ethos.base.json` and `cross.base.json`.
4. `ruff check --select F --output-format concise` on each Python file you will edit. At `ce560a848`, `clankers_core.py`, `tests/test_clankers_core.py`, `core_setup.py` and the card-test files report nothing.

### Step 1. The vocabulary and its words, on test-only cards

1. Rows 37 to 49, each with its resolver or `_stats` branch and its renderer phrase, in `clankers_core.py`, and the row 39 change in `_stats`. Add the Synchronize keyword to `_keyword_effects` and `_KEYWORD_NAMES` (its reminder from the window constants), and the renderer's "a part" for row 42b.
2. A `RENDERED` row in `tests/test_clankers_core.py` for each new `do` and `when`. `test_every_verb_and_trigger_has_a_rendering_check` fails until every one has a row. Add a keyword row for Synchronize. New rows must not rename an existing parametrized id: CLK-4's report, proof 11, met this, and its `-if` suffix is the fix.
3. A rules test in `tests/test_clankers_core_mirth.py` for each of rows 37 to 49, through `apply` and the automatic steps, on positions built with `core_setup.build`. Use test-only cards (`monkeypatch.setitem(core.catalog(), ...)`, as `tests/test_clankers_core_ethos.py` does) where a MIRTH card does not exist yet. Among them:
   - The window: with 1, 2, 3 and 4 Synchronize chassis on the floor, each one's power is printed, +1, +1, printed.
   - A destroyed fourth Synchronize chassis switches the gate back on.
   - Row 38's state-check pass: a unit kept alive only by a gated integrity bonus is destroyed once the count leaves the window.
   - Row 39 with the add-on ready and exhausted.
   - An attach choice with several pairs, with one, and with none. "Attach nothing" leaves everything where it was.
   - A chain: an attach effect attaches a part whose own attach trigger fires.
   - The bounce: parts stay solo, the chassis's damage is gone, nothing is destroyed.
   - The first-chassis counter is not given to a chassis an effect put onto the floor.
   - Charm Module's moment fires for an unblocked attacker and not for a blocked one.
4. **Proof for this step:**
   - every CLK-3 and CLK-4 test passes unchanged;
   - step 0's three records at your head are identical to the base's (`cmp` prints nothing). No FORGE or ETHOS card uses anything this step adds or changes.

   Commit.

### Step 2. The cards as data

1. Write `mirth.py` (`CARDS`, a tuple of `Card`, importing only from `src.engine.clankers_core`) and add it to `DATA_MODULES`. Rename the add-on (row 50).
2. In `tests/test_clankers_core.py`, the census count of 82 (`:657`) becomes 120. `every_card_deck` and `ethos_every_card_deck` keep their modules, so their decks do not change.
3. A scratch numbers check, as CLK-4's `numbers_check.py`. Every number of the 38 records must equal the old definition's: cost, power, integrity, slots, bonuses, slot cost and Core integrity. Use the old add-on for the renamed one.

Steps 2 and 3 may be one commit: with `mirth.py` in `DATA_MODULES`, the census cannot pass until the cards have their tests (CLK-4's report did the same).

### Step 3. A behavior test per card, registered for the wiki

In `tests/cards/clankers/test_clankers_cards_mirth_*.py`, write one or more tests per card of "The cards". Decorate each with `card_test("src.cards.clankers.CLAN.data.mirth", "<name>", text_sha="<sha256 of its rendered text>")` and with `covers(...)` for every sentence. Wrap the effect in `play(Probe(state))`, as CLK-4's files do. Each test drives the card as a player would, through `apply`: play it, attach it, attack with it or its host, let it enter, answer its choice. Assert what the verb floor cannot see:

- the power and integrity, with the window in and out;
- which part attached where;
- that the parts stayed solo after the bounce;
- the counter the Core gave;
- the scrap gained.

The Synchronize cards' tests include the row's proof: the puzzle's board above, 9 power before Magenta Buzzer and 9 after. CLK-3's census test then passes with 120 cards. Commit.

### Step 4. The fuzz, the fire census, the clone and determinism

1. **Fuzz.** Beside CLK-3's and CLK-4's games, and unchanged in them, add 200 games of each of these:
   - the `CLAN_mirth` mirror (MIRTHBOT-1 on both seats);
   - `CLAN_mirth` against `CLAN_forge`;
   - `CLAN_mirth` against `CLAN_ethos`;
   - a MIRTH every-card mirror: the 37 non-Core MIRTH cards on the core (the 36 of `mirth.py` and Sparkbot) once each, and 23 cards that carry and feed them, built in the test. Seat 1's Core is Affection.exe and seat 2's is MIRTHBOT-1.

   Every invariant of `invariant_faults` must hold after every apply. Every game ends within 5,000 actions. Mark the 800-game test `slow`, and keep an unmarked version of 10 games per pairing.
2. **Fire census and the window census.** Over the 800 games, every card of `mirth.py` with an effect fires (`fired_cards`, with your new events), except a card the test's `NEVER_FIRES` names with its reason. Count:
   - the choices asked, by verb;
   - the attaches made by an effect;
   - how often a seat stood at 4 or more Synchronize chassis with the gate off.
3. **Clone.** At turns 4, 8 and 12 of a seeded `CLAN_mirth` mirror, and once at a waiting attach choice, run CLK-3's four checks (`clone_checks`, `:1075`). The clone at turn 8 must take under 15 ms (PLAN §1.3).
4. **Determinism.** CLK-3's two-subprocess replay (`replays`, `:1040`) on a seeded `CLAN_mirth` mirror gives the same log and digest under `PYTHONHASHSEED=1` and `2`. The same game plays to its end with the global `random` patched to raise (`:1062`).

Commit.

## Open items

Reproduce each first, and keep the command and its output. The core is new, so "fails at the base" means the old engine's reproduction or the core's at `ce560a848`. The core's test must pass at your head, and proof 3 shows the main tests bite.

1. **Two MIRTH cards share a name** (§4.10 item 70, CLK-3). At the base: `census.out`'s last lines print `names shared inside MIRTH: ['Affection.exe']`, and `probe_old.out`'s last line prints both keys with the one name. Head: `test_no_two_ported_cards_share_a_name` passes over `mirth.py`. A test asserts that the renamed add-on is not named like any card in `CLAN_CARDS`.
2. **A solo Self-Mobile add-on keeps its bonuses when exhausted** (§4.12 item 55, CLK-4): decide (row 40) and pin it. At the base, run the brief's probe `hd/w5/_plan/clk5/probe_core.py` (output `probe_core.out`). It prints: "solo Self-Mobile add-on before the attack: power 2 integrity 1", then "after it attacked (exhausted): True | damage events: [('Probe Sleeve', 'ETHOS-7', 2)]". Head: Joybuzzer Sleeve's attack test.
3. **The core applies an exhausted add-on's static to "yours"** (found for this brief; row 39). The same probe prints "Bulwark Frame power with a ready solo Probe Coil: 4", then "with the Probe Coil exhausted: 4". Head: row 39's rules test and Affinity Coil's test.
4. **`ATTACHED_TO_THIS` with no condition kind renders as "a weapon"** (found for this brief; row 42b). The same probe prints "3. Whenever a weapon is attached to this, gain 1 scrap." Head: a `RENDERED` row with "a part". Smelter Frame's `text_sha` is unchanged.
5. **MIRTH on the old engine** (`clankers.md` §5 item 11; `probe_old.py`, output `probe_old.out`). Four cases:
   - Synchronize turns off at 4 while its text says "two or more";
   - Whirring Initiate's draw never happens;
   - Wired Toolkit's draw is returned and never applied;
   - Tinkerling attaches nothing.

   Head: each card's behavior test, and the fire census.

The puzzle position `clankers-mirth-keeps-three-synchronize` carries `after: [CLK-5]`. Its loader runs the old engine until CLK-7, so its mark is CLK-7's to move (PLAN §4.2, "Puzzle files move with the change"). Your Synchronize test on the same board is the proof that its claim holds on the core. Name it in your report for CLK-7.

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each proof, give the command and the last lines of its output.

1. **The core and the cards.** `python3 -m pytest -q -p no:cacheprovider tests/test_clankers_core.py tests/test_clankers_core_ethos.py tests/test_clankers_core_mirth.py tests/cards/clankers/` passes, run twice with the same outcomes.
2. **The open items.** Each reproduction at the base, with its command and output, and its test passing at your head, by test id.
3. **The tests bite.** Plant each of these faults in a scratch edit of the core. Each fails the named tests. Then run `git checkout -- src/engine/clankers_core.py`, and they pass. Paste both runs.
   - (a) The window's upper end is ignored (4 chassis keep the bonus): the Synchronize test and Affinity Coil's fail.
   - (b) The part-attached moment for the Core queues nothing: MIRTHBOT-1's test fails.
   - (c) An attach choice attaches without asking: Tinkerling's choice test fails.
   - (d) The bounce destroys the parts: Recall to Workshop's test fails.
4. **FORGE and ETHOS play as before.** Step 0's three records at your head are identical to the base's (`cmp` prints nothing). CLK-3's and CLK-4's fuzz tests pass with their `NEVER_FIRES` unchanged.
5. **The census.** The census test passes with 120 cards. Paste the list of the 38 MIRTH cards with each one's test ids. Then plant a fault in a throwaway run (one word of one MIRTH card's rendered text changed) and paste the fault the census names.
6. **The fuzz and the censuses.** Per pairing, give:
   - the games;
   - the turns and the actions, median and maximum;
   - the draws;
   - the wall time.

   Then give the fire count per MIRTH card, the choices asked by verb, the attaches made by effects, the window census, and each `NEVER_FIRES` entry with its reason. Give the time per `apply` over the fuzz, mean and p95: CLK-B1 and CLK-B2 budget on it.
7. **The clone and determinism.** The clone times and checks, and the two subprocess runs' final digests.
8. **The rendered text.** A table with one row per card of "The cards": the old printed text and the core's rendered text, from a scratch script copied from CLK-4's `text_table.py`. Give a reason for every row where they differ, as CLK-4's report does in its proof 8.
9. **Structure.** CLK-3's structure tests pass over `mirth.py`: `test_card_records_hold_no_callable_and_no_rules_text`, `test_the_core_and_the_data_import_nothing_they_must_not` and `test_no_two_ported_cards_share_a_name`.
10. **The suite's own checks.**
    - `python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_eventtype_references.py` passes.
    - `scripts/ci_quick.sh --base ce560a848 clankers` passes. If it escalates to a full run, `suite_diff` is the proof (PLAN §4.2).
    - `python3 -c "import src.server.main"` exits 0.
    - `ruff check --select F --output-format concise` on each Python file you changed or added reports nothing new.
11. **CLK-B1's calls still work.** `python3 -m pytest -q -p no:cacheprovider tests/test_clankers_core.py -k "clone or replay or global_random or to_json"` passes. Also give `git diff ce560a848 HEAD -- tests/cards/clankers/core_setup.py`: it may only add.
12. **Nothing else moved.** Step 0's test list gives the same outcomes at your head. `git diff --stat ce560a848 HEAD` lists only the files under "Files you own".
13. **suite_diff** (PLAN §2.1). The run's prompt names the wave's base files, made at `ce560a848`, and the command that makes your head's files the same way. Run it after your last commit, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. Every difference must be a new id of yours, passed (or skipped where the run skips `slow`). Name any other changed id with its cause, after two reruns at the base and two at your head; one that changes between runs of one commit is flaky and does not count. CLK-3's and CLK-4's ids keep their names. Name the ones with new bodies (the census count, the fuzz helpers).

## What must not change

- Every file outside "Files you own". Every existing test's outcome. Every FORGE, ETHOS and common card's rendered text and `text_sha`.
- How FORGE and ETHOS play on the core (proof 4).
- **What CLK-B1 builds on, in this same wave.** CLK-B1 maps the core's actions onto the bot port and copies, digests and re-deals the core's state. So:
  - The public calls keep their names and signatures: `new_game`, `pending`, `legal_actions`, `apply`, `clone`, `to_json`, `digest`, `outcome`, `price`, `effective_power`, `effective_integrity`, `is_unit`, `catalog`, `card_named`, `rules_text` and `reminder_text`.
  - `State`, `Seat`, `Obj`, `Pending`, `Action` and `Result` may gain fields with defaults, which `clone` and `to_json` carry. None loses or renames one.
  - `to_json`'s existing keys keep their meaning.
  - `Pending`'s kinds stay `refill`, `main`, `attack`, `block` and `choice`. An attach choice is a `choose` action at a `choice`.
  - Action ids keep `_aid`'s form (`:819-830`).
  - `core_setup.seat` and `core_setup.build` keep their parameters. Add only keyword parameters with defaults.
  - Report every addition to these shapes, with its field names.
- The old engine, the server, what a player sees, the puzzle file and its marks.

## Recordings

None changes. This unit edits no code the server or the recorder runs. `test_client_state_matches_recording[clankers]` must have the same outcome as at the base.

## Scope against the plan

Where this brief and the plan's row differ, and why:

- **`tests/test_clankers_core_mirth.py` is new.** The row says "tests". The rules of rows 37 to 49 need their own tests, as CLK-4's `tests/test_clankers_core_ethos.py` held its rules. No other wave-5 unit names a path under `tests/test_clankers*`.
- **Row 39 changes how the core reads an exhausted add-on's static**, and rows 42b and 44 to 47 add vocabulary the row does not name. MIRTH's cards need them, and they are all in `clankers_core.py`, which this unit owns.
- **The row's open question on Self-Mobile add-ons** is row 40, decided with a default and its evidence.

## Later units

- **CLK-B1** (this wave): an attach choice is a `choose` action. Row 38 ties units together in combat: a Synchronize chassis that dies can lower another's integrity in the same state check, so a block solver that treats each attacker and blocker pair alone is not exact for MIRTH. Name it in "Breaks for others".
- **CLK-6** (BULWARK): reuses the counts, the host-keyword condition and the attach choice. Its armor decision applies to every armor card.
- **CLK-7** (the server): the new choices are asked as CLK-4's are. Its puzzle loader runs `clankers-mirth-keeps-three-synchronize`, and that position's mark follows.
- **CLK-8** (the client): an attach choice can list many pairs, so draw it from the labels.
- **CLK-9** (faces and art): the renamed add-on's art file.
- **CLK-11** (the wiki): Synchronize's glossary entry is in `reminder_text`. The manual's rows 37 to 50 are in the core's docstring.
- **CLK-12** (decks): the MIRTH cards in no deck. "The cards" marks them "none".
- **CLK-B2** (the bot): the Synchronize count cap (PLAN §1.7).

## Rules every wave-5 unit follows

- **Base.** The wave-5 base commit is `ce560a848`. Work in the worktree the run's prompt gives you. This unit needs `src`, `tests`, `docs` and `scripts` in its sparse checkout.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-5 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <file>` only to restore a file after a base run or a planted-fault run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you find in the old engine that this brief does not name: reproduce it, make sure the core gets it right with a test, and list it in your report. Do not fix the old engine.
- **suite_diff on one machine.** Make your head's files with the command the run's prompt gives, on the same machine as the base files. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, XML and outputs in your scratch folder (`hd/w5/CLK-5/`; the run's prompt gives its full path), outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed or added, with lines added and removed.
- The data shapes as built: every verb, moment, condition, check, keyword and field you added, with the cards that use each. Name every addition to a shape CLK-B1 reads ("What must not change").
- Each proof: the command and the last lines of its output.
- Each open item's reproduction at the base, and its test id passing at your head.
- The planted-fault runs of proof 3, failing and restored.
- The rendered-text table of proof 8, with a reason for every difference.
- The fuzz numbers:
  - the fire count per card;
  - the choices by verb and the attaches by effects;
  - the window census;
  - `NEVER_FIRES` with reasons;
  - the clone times;
  - the time per `apply`.
- Each rule of "The rules the core adds" and each card of "The cards" that you built otherwise than written, and why. Include the defaults you kept or changed (rows 39, 40, 45, 49 and 50) and the new name.
- Every old-engine fault you met that this brief does not name, one line each, with the command that shows it.
- Breaks for others, one line each. Cover at least CLK-B1, CLK-6, CLK-7, CLK-8, CLK-9, CLK-11, CLK-12 and CLK-B2, as "Later units" names them.
- What this brief asked that you did not do, and why.
