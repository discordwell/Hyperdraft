# CLK-6: BULWARK as data on the Clankers core, and armor that never weakens its host

Wave 6. An early unit: cut from `hd-bots` at `910384974` (wave 5 merged with its closing and landing). Depends on CLK-5 (MIRTH as data) and CLK-B1 (the port, the registry and the combat solvers), both merged in wave 5. No other wave-6 unit holds a Clankers file, and no wave-6 unit needs this one. Later units that build on it:

- CLK-7 (wave 7, the server and the bot-against-bot loop on the core): asks this unit's new choices of a person and writes log lines for its new events.
- CLK-B2 (wave 8, the Clankers bot and its bar): plays BULWARK, and its combat model learns this unit's combat rules.
- CLK-8 (wave 8, the client from legal actions): draws the new choices and the disabled attacks with their reasons.
- CLK-9 (wave 9, faces and art), CLK-11 (wave 10, the wiki: the manual's rows 51 on are in the core's docstring), CLK-12 (wave 11, decks to pinnacles: the BULWARK cards in no deck).

Plan: `docs/draft-door/PLAN.md` §4.7, Clankers row CLK-6; §4.10 item 71; §4.12 item 56; §4.14 item 43. Brief written 2026-12-15. Every line number below was read at `910384974`. The brief writer's probes are in `hd/w6/_plan/clk6/` in the run's scratch folder (named "the probe folder" below): `census.py`, `probe_core.py`, `record.py`, `compare.py` and `run_row34.sh`, each with its output beside it.

## Goal

The owner asked for a good bot per game, the breaks a player meets fixed, and a wiki whose card pages are true. BULWARK-9 (`CLAN_bulwark`, the armor deck) is the fourth Clankers deck. On the old engine it is the weakest deck "for mechanical reasons, not design reasons": armor never absorbs, and Riot Mortar, Burnout Cannon, Containment Whip, Containment Baffle, Burnout Protocol and the BULWARK-9 Core do nothing (`games/clankers.md` §2 item 8). On the core it cannot be dealt at all: 50 of its 60 cards and its Core are not in the catalog, and `new_game` raises `ValueError: 'BULWARK-9' is not a Core` (`probe_core.py`, case 5).

The core's armor has its own fault, which the plan's row asks this unit to decide. CLK-3 built armor as the old design wrote it: armor absorbs automatically, and an exhausted add-on gives none of its bonuses until its controller's Boot (CLK-3 rows 12 and 21; CLK-4 row 34, `clankers_core.py:64-65`). Damage stays on a unit. So using armor can kill the host it protects, and leaves a host weaker than its numbers say. Measured at the base (`probe_core.base.out`):

- A Workshop Prototype with Thick Hide (+0/+3, Armor 2) is 2/6. It blocks Heavy Assembly (5 power), its armor prevents 2, the 3 that land meet an integrity of 3, and it is destroyed. With Vault Bracer (+0/+3, no armor) the same block leaves it alive.
- Heavy Assembly with Tungsten Carapace is 6/10. After its armor prevents 3 of Apex Hulk's 7, it is 5/6 with 4 damage, though its card faces still read +1/+4.
- A Vault Chassis with 8 damage and a +0/+4 Armor 4 add-on (Bunker Cradle's numbers) blocks a 2-power Sparkbot. The armor prevents 2 and takes 4 integrity, and the chassis is destroyed. With the armor unused it would hold 10 damage of 11.
- An add-on with Armor 2 and "its host has +1 power" (Containment Lining's shape) switches its own static off the moment its armor fires: the host goes from 3 power to 2. Containment Lining's text counts "3 or more exhausted add-ons attached to its host", so under today's rule its bonus is off exactly when its condition is met by its own armor.

What a caller sees when this unit is done. A player sees nothing yet: the server, the bot and the client keep the old engine until CLK-7 and CLK-8.

- **Armor never weakens its host.** An exhausted add-on keeps its bonuses and statics; exhausted, it gives no armor and cannot pay a cost that exhausts it (row 51). The four cases above all end with the host on the floor at its full numbers (`probe_core.row34.out`, the same probe with only that rule changed). Armor stays automatic: no player is asked during damage.
- **The BULWARK deck plays on the core.** `new_game` deals `CLAN_bulwark` (BULWARK-9) against itself and the other three decks. The catalog holds 151 cards, the whole CLAN set.
- **Every BULWARK card does what its rendered text says**, through `apply`: the armor cards absorb; BULWARK-9, Containment Sergeant and Foreman's Watch read your exhausted add-ons at the end of your turn; Riot Baton, Counterweight Sleeve, Spotter Rig and Heavy Watchpost act when their host blocks; Containment Baffle taxes a big attacker; Stunner Arm and Heavy Watchpost stop an attack, and the attack is offered disabled with the reason; Burnout Protocol doubles the next deathclock tick on your opponent; Repair Subroutine, Coolant Cradle, Workshop Wrench, Ready-Up Engineer and Workshop Sprinkler ready add-ons.
- **The registry deals BULWARK.** `src/ai/clankers/registry.pairings()` lists 16 pairings (9 today): it takes every starter deck whose cards are all in the catalog, so `CLAN_bulwark` joins with no registry edit, as MIRTH did. The combat bot plays those games with no error.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN:
  - §1.3: the port; "`legal` returns disabled actions with their reason"; "Targets, modes, placements and X are fields of the action".
  - §1.6: the combat model and its differential test.
  - §2.4: the Clankers rewrite.
  - §3.1: the Clankers row ("targeted transients and play triggers do nothing → CLK-3 to CLK-6").
  - §3.5 items 1 to 4: behavior tests keyed by module, name and `text_sha`; `@covers`; the verb floor; text rendered from data.
  - §3.6: the Clankers design calls.
  - §4.2: "Files", "Machine", "Time bounds and slow tests" (`slow` means over five minutes on the suite box), "Proof words", "A test that fails at the base", "Recordings", "Tests a deliberate change flips", "New test files", "Proof greps".
  - §4.7: the Clankers table, CLK-6 to CLK-12 and CLK-B2.
  - §4.10 item 71, §4.12 item 56, §4.14 item 43: this unit's open items.
- `docs/draft-door/games/clankers.md`: §1 items 4-6 (parts, combat, damage that stays), §2 items 3, 4 and 8 (blocking, cascade risk, BULWARK today), §5 item 11.
- `docs/draft-door/games/clankers.play.md`: lines 62-63 and 136-142 (BULWARK on screen and the bot's BULWARK turn).
- The design document the cards were written against, `docs/sets/clan.md`: §3.4 BULWARK-9 (lines 304-323); the Core (line 352); the BULWARK rows of the card list (chassis from line 403, weapons from 470, add-ons from 538, and the transients and structures in lines 553-595); line 754 (armor as a damage replacement).
- The reports of the units this builds on, whole:
  - `wave-5/reports/CLK-5.md`: "The data shapes as built", "Rules and cards built otherwise than written" and "Breaks for others" (its CLK-6 entry: what you can reuse; Riot Mortar).
  - `wave-5/reports/CLK-B1.md`: the snapshot and the armor model (its lines 276-291), "Breaks for others" (its lines 380-386: CLK-6's armor; the registry reading the old deck lists).
  - `wave-4/reports/CLK-4.md` and `wave-3/reports/CLK-3.md`: "The data shapes as built" and "Rules and cards built otherwise than written". CLK-3 row 21 and its pinned armor case are this unit's item 71.
  - CLK-5's brief, `wave-5/CLK-5.md`, as the model of this one: its rules table, its card table and its steps.
- The code you extend, all of it: `src/engine/clankers_core.py` (2,163 lines). The places this brief names:
  - the module docstring: CLK-4's rows 23-36 (`:27-71`; row 34 at `:64-65`) and CLK-5's rows 37-50 (`:73-115`; row 39 at `:84`);
  - the rules constants (`:133-146`);
  - the vocabulary: `WHENS` (`:165-188`), `DOS` (`:190-223`), `CHOOSES` (`:226`), `HONEST` (`:229`), the `applies` values (`:233`), the `Check` tests (`:242-243`), the keywords (`:246-249`) and the counters (`:251-252`);
  - the records: `Target` (`:255-262`; `whose` is "yours" or "any"), `Condition` (`:265-274`), `Check` (`:277-286`), `Cost` (`:293-300`), `Effect` (`:303-323`), `Card` (`:332-349`);
  - `_keyword_effects` (`:352-367`; Armor at `:359-360`) and `DATA_MODULES` (`:377-378`, with CLK-3's note "CLK-6 adds BULWARK's here" at `:376`);
  - the state records: `Obj` (`:424-440`), `Seat` (`:443-462`), `Temp` (`:465-473`), `State` (`:485-506`), `Pending` (`:509-512`), `Action` (`:515-531`), `Result` (`:534-541`);
  - `is_unit` (`:566`), `_ready_units` (`:583-584`), `_matches` (`:615-628`), `_holds` (`:631-649`);
  - `_stats` (`:667-723`): the part loop (`:683-694`, where an exhausted add-on drops its bonuses and its temporary bonus at `:688` and `:691`), the HOST static (`:706-707`) and the YOURS static (`:708-710`), each skipping an exhausted add-on;
  - `legal_actions` (`:926-950`; the attack branch `:939-944` offers only ready units), `_main_actions` (`:953-1016`), `_activation_refusal` (`:1023-1039`), `_candidates` (`:1042-1057`), `_target_options` (`:1071-1084`);
  - `apply` (`:1111-1124`), `_perform` (`:1127-1163`; `confirm_blocks` at `:1157-1159` queues nothing), `_play` (`:1166-1202`), `_moment` (`:1222-1234`), `_activate` (`:1237-1249`), `_confirm_attack` (`:1252-1267`);
  - `_leave_floor` (`:1292-1306`), `_enter_floor` (`:1309-1330`), `_attach` (`:1333-1346`);
  - `_deal` (`:1360-1412`; shields at `:1380-1388`, armor at `:1389-1406`, the `absorbs` trigger's info at `:1404`) and `_combat_damage` (`:1415-1437`; the `host_unblocked` queue at `:1435-1437`);
  - `_resolve` (`:1460-1540`), `_resolve_honest` (`:1543-1570`), `_resolve_choosing` (`:1576-1593`), `_choice_actions` (`:1607-1641`), `_answer`, `_do`, `_finish` (`:1674-1767`), `_settle` (`:1770-1782`), `_state_check` (`:1785-1825`);
  - the turn: `_boot` (`:1839-1856`), `_deathclock` (`:1859-1871`), `_begin_combat` (`:1874-1879`), `_blockers` (`:1882-1883`), `_end_combat` (`:1891-1895`), `_turn_end` (`:1903-1906`), `_cleanup` (`:1909-1915`);
  - the renderer (`:1922-2163`): `_target_phrase` (`:1944`), `_check_phrase` (`:1966-1985`), `_moment_words` (`:1988-2024`), `_bonus_phrase` (`:2027`), `_discount_sentence` (`:2047`), `_effect_phrase` (`:2058-2117`), `effect_text` (`:2124-2139`; Armor's sentence at `:2128-2129`), `reminder_text` (`:2158`).
- The tests you extend:
  - `tests/test_clankers_core.py`: the armor tests (`:426-456`, the pinned case at `:443`); `RENDERED` (`:501`), `RENDERED_MIRTH` (`:608`), `ALL_RENDERED` (`:676`) and their checks (`:681-704`; the Armor keyword row at `:694`); the census count of 120 (`:731`); the structure tests (`:808-821`); `starter_deck` (`:826`), `every_card_deck` (`:844`), `invariant_faults` (`:870`), `fired_cards` (`:916`), `play_random` (`:929`), the three fuzzes and their `NEVER_FIRES` (`:965-1130`); `replays` (`:1202`), the hash-seed tests (`:1214-1227`), the global-random test (`:1229`), `clone_checks` (`:1244`) and the clone tests (`:1263`, `:1278`).
  - `tests/test_clankers_core_ethos.py` (row 30's lock at `:410` and `:434`, row 34 at `:507`) and `tests/test_clankers_core_mirth.py` (row 39 at `:174`, row 40 at `:186`): the rules tests your row 51 restates.
  - `tests/cards/clankers/core_setup.py`: `seat` (`:22`), `build` (`:39`; a floor entry and each of its parts may carry `exhausted`, `damage` and `counters`), `find`, `do`, `choose`, `end_phases`, `Probe`. One card-test file as the model: `tests/cards/clankers/test_clankers_cards_mirth_parts.py`.
  - `tests/ai/clankers/test_combat.py`: the differential (FORGE and ETHOS positions, model against core), `test_shields_prevent_first_then_armor_in_object_id_order` (`:123`), `test_armor_that_exhausts_can_destroy_its_host_as_the_core_does` (`:135`), `test_armor_that_exhausts_is_counted_thick_hides_host_does_not_block_a_5` (`:222`).
- `src/ai/clankers/combat.py`: the module docstring's armor sentences (`:25-30`); `Armor` (`:133`), whose `loss` `_armor` (`:215-230`) measures by exhausting the part and reading the core's `effective_integrity`; `make_attack_solver` (`:750-763`), which returns the first `declare_attacker` of its plan without reading `disabled_reason`. `src/ai/clankers/registry.py`: `_decks` (`:77-90`) and `pairings` (`:93-96`).
- The wiki side: `src/wiki/testing.py` (`play`, `covers`, `card_test`, `collect`) and `src/wiki/checks.py` `VERBS` (`:260-286`). "Deal N damage", "draw N", "put a +N … counter" and "destroy" are counted exactly; "gain N life" is not matched by "integrity".
- The cards you port. Read them for what they print and mean, not for their code: `src/cards/clankers/CLAN/clan_bulwark.py` (2,214 lines; each card's `name=` line is in "The cards"), `BULWARK_CARDS` (`:2163-2214`) and `build_clan_bulwark` in `src/cards/clankers/CLAN/decks.py:396-440`.

## Files you own

- `src/engine/clankers_core.py`: the vocabulary, the rules of this brief, the renderer, `DATA_MODULES`.
- New `src/cards/clankers/CLAN/data/bulwark.py`: the 31 cards of "The cards".
- `tests/test_clankers_core.py`: the armor tests restated by row 51 (`:426-456`); the census count; the new `RENDERED` and keyword rows; a BULWARK every-card deck; the fuzz extended to BULWARK; the clone and replay tests extended to a BULWARK game; the row-51 invariant (step 4).
- `tests/test_clankers_core_ethos.py` and `tests/test_clankers_core_mirth.py`: only the tests row 51 restates (rows 30, 34 and 39; step 1 names them).
- New `tests/test_clankers_core_bulwark.py`: the rules of this brief (rows 51 to 70) and their tests. The name gives it the `clankers` marker.
- `tests/cards/clankers/`: the FORGE, ETHOS and MIRTH card tests whose numbers row 51 changes (their `text_sha` stays: no rendered text changes); new `test_clankers_cards_bulwark_*.py` (for example `_cores`, `_chassis`, `_parts`, `_play`); `core_setup.py` only by additions.
- `src/ai/clankers/combat.py`: only the attack solver's choice of an enabled action (step 4) and the docstring sentences row 51 makes false (`:25-30`).
- `tests/ai/clankers/test_combat.py`: only the two armor tests row 51 flips (`:135`, `:222`) and the new solver regression test (step 4).
- Your report: `docs/draft-door/wave-6/reports/CLK-6.md`.

The plan's row says "`clankers_core.py`, `CLAN/data/bulwark.py`, tests". "Scope against the plan" says why the ETHOS and MIRTH rules tests and the two AI files are added.

## Do not touch

- The old engine and every old card file: `src/engine/clankers{,_turn,_combat}.py`, `src/cards/clankers/CLAN/*.py` (`clan_bulwark.py`, `decks.py`, `style.py`, `__init__.py`), `src/cards/clankers/__init__.py`. CLK-7 switches the server and deletes them.
- The other data modules: `src/cards/clankers/CLAN/data/{__init__,common,forge,ethos,mirth}.py`. The eight BULWARK vanilla cards (Vault Chassis, Sentinel Crane, Embankment, Workshop Prototype, Standard Issue Blaster, Riveter Mk-I, Spare Coilgun, Vault Bracer) stay in `common.py`, and Scrap Salvo in `ethos.py`; porting one again fails `test_no_two_ported_cards_share_a_name`.
- `src/ai/clankers/{port,registry}.py`, every other file in `tests/ai/clankers/` (`puzzles.yaml` and `puzzle_setup.py` among them), `src/ai/core/*`, the server mode, the client, `src/wiki/*`, `tests/conftest.py`, every recording, `src/engine/types.py`, `CLAUDE.md`.

## The decision on armor (row 51)

The plan asks whether absorbing is optional. The default this brief sets: **no; armor stays automatic, and exhausting stops taking an add-on's bonuses.** So armor can only help its host, and the decision covers every armor card (FORGE's Thick Hide and Tungsten Carapace, ETHOS's Containment Lattice, Logic Buffer and Soft-Cycle Ridge, and BULWARK's four).

Why, on the evidence:

- **The fault is the bonus loss, not the automation.** Under today's rule a "may" would not make armor good. For Thick Hide (+3, Armor 2), Tungsten Carapace (+4, Armor 3) and Containment Lining (+3, Armor 2), using the armor costs more integrity this turn than it prevents, on every hit. For the others it is at best even this turn. A "may" would ask a person, at every armored hit, a question whose right answer needs the arithmetic of the four cases above.
- **A "may" lands inside the damage step.** `_combat_damage` computes every hit before any is dealt (`:1415-1434`), and no choice is asked there today. A choice per armored hit, of the defender and of an attacker whose blocker hits back, stops simultaneous damage halfway.
- **BULWARK is built on exhausted add-ons.** The Core, Containment Sergeant and Foreman's Watch pay off for 3 or more of them, and Containment Lining for 3 or more on its host. Under today's rule each exhausted add-on is a host weaker until Boot, so the deck's payoffs reward weakening its own walls, and Lining's bonus switches off when its own armor meets its condition.
- **What a person sees stays true.** A face that reads +0/+3 gives +3 whatever state the add-on is in; §3.3 rule 4 asks for current values, and no hidden drop surprises a player. A tapped attachment that keeps its stats is what card players expect.
- **Cost of the change.** It changes how FORGE, ETHOS and MIRTH play wherever an add-on is exhausted. Measured with the probe folder's `record.py` on 50 seeded random games per pairing, the base against a scratch copy with only the three `_stats` reads changed (`cmp.*.out`): 10 of 50 FORGE mirrors differ, 23 of 50 ETHOS mirrors, 16 of 50 ETHOS-against-FORGE games and 9 of 50 MIRTH mirrors. Each differs first at a combat damage step (a `prevent` or `destroyed` event) or an activation of a part that exhausts. A Containment Lance lock now keeps a seat's armor spent, not its bonuses, so the lance is a counter to armor, as its card set names it (`clan.md:453`).

You may decide otherwise on evidence (the design is the builder's, PLAN §3.6). If you do, say why in the report, keep a test that pins whatever rule you choose, and give the same proofs.

## The rules the core adds

CLK-3's rows 1 to 22, CLK-4's rows 23 to 36 and CLK-5's rows 37 to 50 stand, except where row 51 restates them. Each row below is a decision. Write each into the core's module docstring in a line or two, under "Rules CLK-6 adds (rows 51 to 70 of its brief)", as CLK-5 did (`:73-115`); CLK-11's manual is built from it. A decision marked "default" is the brief's, and you may change it on evidence; say why in the report.

| # | Rule | Old engine or printed text, where it differs |
|---|---|---|
| 51 | **Exhausted add-ons keep their bonuses and statics** (default; "The decision on armor"). Exhausted, a part gives no armor and cannot pay a cost that exhausts it; its triggered and activated abilities work as row 34 says. Armor stays automatic: "When damage would be dealt to its host while this is ready, prevent up to N of it and exhaust this" (`:2128-2129`, unchanged). Rewrite row 34's last sentence and row 39 in the docstring to say this, and change the three reads in `_stats` (`:688`, `:691`, `:706-710`). Row 40 (a solo Self-Mobile add-on keeps its own bonuses) and row 30 (the lock) keep their words. | CLK-3 rows 12 and 21, CLK-4 row 34 and CLK-5 row 39, as built, and the old engine (`clankers.py:613-615`, `docs/games/clankers.md:71`): an exhausted add-on gives no integrity until its Boot. |
| 52 | **Counting exhausted add-ons** (BULWARK-9, Containment Sergeant, Foreman's Watch): "if you control N or more exhausted add-ons" counts the add-ons on its controller's floor, solo or attached. "While N or more add-ons attached to its host are exhausted" (Containment Lining) counts only those on its host, itself included. Read when the effect resolves, or whenever numbers are read for a static. | Same reading. |
| 53 | **Your Core gains integrity** (BULWARK-9, Containment Sergeant, Sentinel Cannon): never above the Core's printed starting integrity (`core_integrity`; 27 for BULWARK-9). The printed "(max 27)" is that number for BULWARK-9; a Sergeant under another Core stops at that Core's. The effect writes its event only when integrity rises (row 35's honesty). The words must not read as "gain N life". | The old cards cap at the literal 27 (`clan_bulwark.py`, BULWARK-9 and Sergeant). |
| 54 | **"Whenever its host blocks"** (Riot Baton, Counterweight Sleeve, Spotter Rig, Heavy Watchpost): queues when the defender confirms its blocks (`_perform`'s `confirm_blocks`, `:1157-1159`), once for each part of each blocking chassis, as one step, and resolves before the damage step. A solo part has no host, as for `host_attacks` (`_confirm_attack`, `:1260-1265`). | The old dispatcher never passes a block declaration to a card (`games/clankers.md` §1 item 9). |
| 55 | **A prevention on its host for this combat** (default, for Heavy Watchpost's "armor 2 for that combat" and Counterweight Sleeve): "prevent the next N damage that would be dealt to its host this combat". It ends at end of combat. In `_deal` it applies after shield counters and before armor, so a ready armor part is spent only on what is left. | Heavy Watchpost's old interceptor prevents 2 of each hit while blocking; Counterweight Sleeve prints "+1 integrity until end of combat", which does nothing here: damage stays, the bonus ends at end of combat, and the state check then destroys a host the bonus kept alive (rule 29). Name that reason in the card's row of your rendered-text table. |
| 56 | **"Can't attack"**: a static on its host (Heavy Watchpost) and a mark on a target chassis "until the end of its controller's next turn" (Stunner Arm). Such a unit is offered as `declare_attacker` with `disabled_reason` (§1.3), which names the card. Combat is skipped, as `_begin_combat` skips it today (`:1874-1879`), when no unit of the active seat can be declared. The mark is carried by `clone`, `to_json` and `digest` and resets when the unit leaves the floor. | The old Stunner Arm sets a field nothing reads (`clan_bulwark.py`, `_stunner_arm_setup`). |
| 57 | **"Exhaust its host" as a cost** (Stunner Arm, Workshop Wrench): checked with the rest of the cost before anything changes (CLK-3's row 15); refused, with the reason, when the part is solo or its host is exhausted. | Same reading. |
| 58 | **The attack tax** (Containment Baffle): declaring a chassis whose effective power is 4 or more as an attacker costs its seat 1 compute for each Containment Baffle the defending seat controls, paid at the declaration. With too little compute the declaration is disabled with the reason. Effective power is read at the declaration, before any host-attacks trigger. A solo part is not a chassis and pays nothing. | The old interceptor takes 1 compute after the attack, down to 0, so the tax never stops one ("a soft tax", `_containment_baffle_setup`). |
| 59 | **"Whenever this attacks and isn't blocked"** for a chassis itself (Mortar Lieutenant): it queues with the `host_unblocked` triggers of row 42, once the combat damage is dealt. **Damage to the defending Core** with no target (Mortar Lieutenant, Riot Mortar): its cause, for an end screen, is the card's name. | The old text says "1 additional workshop damage"; the core says it as damage to the Core. |
| 60 | **Riot Mortar** (default): "Whenever its host attacks and isn't blocked, deal 2 damage to the defending Core," on top of the host's hit. As printed ("deal 2 workshop damage instead of host's effective power") it can only lower the hit: the Mortar's own +3 makes its host's power at least 4, so the replacement always deals less, and the card is a worse Spare Coilgun (3 compute, +3, no text). The deck list reads it as a gain ("3× unblocked → 2 workshop dmg", `decks.py:411`). If you keep the printed replacement, the report says where it gains. | The old interceptor sets the Core damage to 2 (`_riot_mortar_setup`). |
| 61 | **Your opponent's top card to their scrap heap** (Burnout Cannon). A library it empties counts toward the deathclock's start at the next deathclock step (`DEATHCLOCK_LIBRARY`). | The old text says "(mill 1)"; the core says it in plain words. |
| 62 | **Burnout Protocol** (default): playable only once the deathclock has started, and disabled with the reason before. When it resolves, the next deathclock tick deals its damage to your opponent's Core once more (twice in all); each further Burnout Protocol before that tick adds one more. The mark is on the opponent's seat, carried by `clone`, `to_json` and `digest`, and used up by that tick. | The old card waits for a tick "this turn" (an interceptor that lasts to end of turn); in the core the tick is at the start of a turn (`_deathclock`, `:1859-1871`), so it would never fire. |
| 63 | **"Whenever another chassis of yours is destroyed"** (Counterweight Walker): queues in the state check's step that destroys it. A Walker destroyed in the same step gets nothing (`add_counter` needs its object on the floor, CLK-5). | Same reading; "+2 integrity (permanent)" is a +2 integrity counter, which stays while it is on the floor (row 43). |
| 64 | **Compute at your next Boot** (Public Telemetry): "gain 1 compute at your next Boot"; it is added after Boot sets compute, may go above the cap, as Compute Trickle's does, and is used up there. A seat field carried by `clone`, `to_json` and `digest`. | The old text: "gain 1 Compute next turn (above your cap, that turn only)". |
| 65 | **"The first part you play each turn"** (Shared Bus): weapons and add-ons count together; the discount shows in the price (row 31) and the play's count reads as row 28 does. | Same reading. |
| 66 | **Ready several** (Repair Subroutine): "Ready up to 2 exhausted add-ons of yours." With 2 or fewer exhausted it readies them all without asking; with more, the choice (row 23) is one option per pair of add-ons, by object. Default: no option to ready fewer, since readying costs nothing. | The old resolver readies the first two it finds. |
| 67 | **Bastion Frame** (default): "Pay 1 scrap: ready an exhausted add-on attached to this," in either main phase. As printed ("If an add-on attached to Bastion Frame would be exhausted, you may pay 1 scrap; if you do, don't exhaust it") it is a "may" inside the damage step, which row 51 keeps out; as an ability it keeps the card's job (scrap keeps your armor up) and its cost, and a person or the bot chooses it in a main phase. | The old interceptor pays and re-readies the first exhausted add-on it finds, without asking. |
| 68 | **Attach as an activated ability** (Auxiliary Bench): "Reassemble, pay 1 scrap: attach a solo part of yours to a chassis of yours with room for it." It is CLK-5's attach choice (row 44) behind a cost, and is disabled with the reason when no solo part has a chassis with room, so its scrap is never spent for nothing. | The old text ends with the design note "(Free Modular for one part.)", which goes. |
| 69 | **Containment Recall** uses CLK-4's verbs: "Put a target add-on card from your scrap heap onto your floor, exhausted." Any add-on card in your scrap heap qualifies; it enters solo. | The old text says "a destroyed add-on"; every add-on in a scrap heap came there by being destroyed, scrapped or discarded. |
| 70 | **"The unit that dealt it"** (Riot Plating): the `absorbs` trigger (`:1404`) knows the source of the damage it prevented; "deal 1 damage to the unit that dealt it" does nothing when that source is not a unit on the floor (a Transient, the deathclock). | Same reading. |

**The vocabulary is data.** Every effect the vocabulary cannot say becomes a new verb, moment, condition, check, cost field or state field, with its `RENDERED` row and its rules test. Never a per-card hook (CLK-3's rule). Rows 52 to 70 need roughly: an exhausted filter on `Check` (on your floor, and on a host); a Core-integrity verb with its cap; the host-blocks moment; a prevention until end of combat; a "can't attack" static and mark; an exhaust-host cost; a target of the opponent's (today `Target.whose` is "yours" or "any"); the attack tax; the chassis's own unblocked moment; Core damage with no target; a mill verb; the Burnout mark; a chassis-destroyed moment; a next-Boot compute field; a "part" kind for conditions; `n` on the ready verb and a "this one's add-ons" filter; an activation refusal for an attach with no pair; the damage source in the `absorbs` info; and, for Containment Whip, a "you may exhaust a ready add-on of yours; if you do, its host deals +1 combat damage this combat" choice, which is CLK-4's `then` with a new `then`. The shapes are yours.

**Words.** Every word a player reads is plain, or a keyword with reminder text. Design notes in old texts ("(Free Modular for one part.)", "(mill 1)", "(permanent)", "(max 27)", "Vanilla …") are not rules text; they go, or the rule they meant is said. If your wording trips a verb of the wiki floor that the card does not perform, change the wording, not the floor.

## The cards

31 cards: the 40 entries of `BULWARK_CARDS` (`clan_bulwark.py:2163-2214`) less the nine already in the catalog (see "Do not touch"). The census at `910384974` is `census.py` in the probe folder, with `census.out` beside it: 31 to port, no name shared with the catalog, 50 of `CLAN_bulwark`'s 60 cards among them. Numbers are as printed today. "Effect" is what the core runs; the rendered text must say exactly that, in your words. `×n` is the count in `CLAN_bulwark`; "none" means the card is in no deck. Lines are each card's `name=` line in `clan_bulwark.py`.

| Card (line) | Kind, cost, numbers | Effect |
|---|---|---|
| BULWARK-9 (`:294`), `CLAN_bulwark`'s Core | Core, integrity 27 | At the end of your turn, if you control 3 or more exhausted add-ons, gain 1 scrap, and your Core gains 1 integrity up to 27 (rows 52, 53). |
| Bastion Frame (`:407`) ×4 | chassis 4, 1/6, 1W 4A | Pay 1 scrap: ready an exhausted add-on attached to this (row 67). |
| Containment Sergeant (`:468`) ×3 | chassis 4, 2/5, 1W 3A | At the end of your turn, if you control 2 or more exhausted add-ons, your Core gains 1 integrity (rows 52, 53). |
| Ready-Up Engineer (`:519`) ×2 | chassis 3, 2/4, 1W 3A | At the start of your Boot, ready an exhausted add-on of yours (CLK-4's Cooldown Harness verb; "an additional" is dropped: Boot has readied the rest, so it matters under a lock). |
| Counterweight Walker (`:584`) ×1 | chassis 5, 3/6, 1W 3A | Whenever another chassis of yours is destroyed, put a +2 integrity counter on this (row 63). |
| Mortar Lieutenant (`:633`) ×1 | chassis 4, 4/4, 2W 2A | Whenever this attacks and isn't blocked, deal 1 damage to the defending Core (row 59). |
| Foreman's Watch (`:660`) ×2 | chassis 6, 4/6, 1W 4A | At the end of your turn, if you control 3 or more exhausted add-ons, draw a card (row 52). |
| Riot Baton (`:742`) ×1 | weapon 2, +2/+0 | Whenever its host blocks, this gets +1 power until end of turn: to its host (rows 54, 29). |
| Containment Whip (`:811`) ×2 | weapon 3, +2/+0 | Whenever its host attacks, you may exhaust a ready add-on of yours; if you do, its host deals +1 combat damage this combat. A choice: "Exhaust nothing" first, then one option per ready add-on of yours. |
| Riot Mortar (`:861`) ×3 | weapon 4, +3/+0 | Whenever its host attacks and isn't blocked, deal 2 damage to the defending Core (row 60). |
| Stunner Arm (`:911`) ×1 | weapon 2, +1/+0 | Pay 1 compute, exhaust its host: a target chassis of your opponent's can't attack until the end of its controller's next turn (rows 56, 57). |
| Sentinel Cannon (`:975`) ×1 | weapon 3, +3/+0 | Whenever its host destroys a chassis, your Core gains 1 integrity (CLK-3's `host_destroys`; row 53). |
| Heavy Watchpost (`:1065`) ×1 | weapon 4, +2/+0 | Its host can't attack. Whenever its host blocks, prevent the next 2 damage that would be dealt to its host this combat (rows 54-56). |
| Burnout Cannon (`:1125`) ×2 | weapon 5, +4/+0 | Whenever its host attacks and isn't blocked, put the top card of your opponent's library into their scrap heap (rows 42, 61). |
| Containment Pike (`:1151`) none | weapon 3, +3/+0 | Reclaim 2. |
| Workshop Wrench (`:1199`) none | weapon 1, +1/+0 | Pay 1 compute, exhaust its host: ready an exhausted add-on of yours (row 57). |
| Reactive Shielding (`:1246`) ×4 | add-on 3, +0/+2 | Armor 3. |
| Riot Plating (`:1323`) ×3 | add-on 3, +0/+2 | Armor 2. Whenever this prevents damage, deal 1 damage to the unit that dealt it (row 70). |
| Bunker Cradle (`:1334`) ×3 | add-on 4, +0/+4 | Armor 4. |
| Counterweight Sleeve (`:1400`) ×1 | add-on 2, +0/+2 | Whenever its host blocks, prevent the next 1 damage that would be dealt to its host this combat (rows 54, 55). |
| Coolant Cradle (`:1440`) ×2 | add-on 1, +0/+1 | Reassemble, pay 1 scrap: ready this. Offered only while it is exhausted (CLK-3's `needs=exhausted`, `ready_self`). |
| Containment Lining (`:1503`) ×3 | add-on 3, +0/+3 | Armor 2. While 3 or more add-ons attached to its host are exhausted, its host has +1 power (row 52; itself included). |
| Spotter Rig (`:1528`) ×1 | add-on 2, +0/+2 | Whenever its host blocks, draw a card (row 54). |
| Burnout Protocol (`:1618`) ×2 | transient 4 | Playable once the deathclock has started: the next deathclock tick deals its damage to your opponent's Core once more (row 62). |
| Repair Subroutine (`:1680`) ×3 | transient 2 | Ready up to 2 exhausted add-ons of yours (row 66). |
| Containment Recall (`:1749`) ×1 | transient 3 | Put a target add-on card from your scrap heap onto your floor, exhausted (row 69). With none, a disabled play with the reason (the existing target rule). |
| Containment Baffle (`:1899`) ×2 | structure 3 | Attacking with a chassis of your opponent's with 4 or more power costs its seat 1 compute (row 58). |
| Workshop Sprinkler (`:1930`) ×1 | structure 4 | At the end of your turn, ready an exhausted add-on of yours. |
| Shared Bus (`:2003`) none | structure 2 | The first part you play each turn costs 1 less (min 0) (row 65). |
| Public Telemetry (`:2093`) none | structure 3 | At the end of your turn, if you played no transients this turn, gain 1 compute at your next Boot (row 64). |
| Auxiliary Bench (`:2149`) none | structure 1 | Reassemble, pay 1 scrap: attach a solo part of yours to a chassis of yours with room for it (row 68). |

Every weapon's slot cost is 1 (none prints another). Armor N is CLK-3's keyword.

## Change

Do the steps in this order and commit each green step on its own. Step 1 changes one rule and nothing else, so its effect on FORGE, ETHOS and MIRTH can be proved alone. Step 2 adds vocabulary without a card. If you must stop, stop at a step boundary, and the report names the steps left.

### Step 0. Reproduce and record at the base (no commit)

1. Run "Open items"' reproductions and keep the output.
2. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -m "not slow" -rA tests/test_clan*.py tests/test_clankers*.py tests/cards/clankers/ tests/ai/clankers/ tests/server/test_client_state_snapshots.py` and keep the outcome list. Every id must have the same outcome at your head, except those step 1 names.
3. **Record the three decks at the base.** Copy the probe folder's `record.py` and `compare.py`. From an extracted copy of the base (`git archive 910384974 src tests data | tar -x -C <scratch>/base`, then run from there with `PYTHONPATH=.`), record 50 seeds of each pairing: `forge`, `ethos`, `cross` (`CLAN_ethos` against `CLAN_forge`), `mirth`, `mirth_forge`, `mirth_ethos`. Keep the six `*.base.json` files.
4. `ruff check --select F --output-format concise` on each Python file you will edit. At `910384974` it reports nothing for them.

### Step 1. Row 51, alone

1. In `_stats`, an exhausted add-on gives its bonuses (`:688`), its temporary bonus to its host (`:691`), and its HOST and YOURS statics (`:706-710`). Weapons are unchanged. Row 34's last sentence and row 39 in the docstring say row 51.
2. Restate the tests the change flips, each with its new expectation, and name every one in the report with its old and new expectation. Rewrite CLK-3's pinned case (`tests/test_clankers_core.py:443`) as row 51's regression test under a new name (for example `test_armor_never_leaves_its_host_weaker_than_without_it`): Thick Hide's 2/6 Workshop Prototype survives Heavy Assembly's 5 with 3 damage and still reads 2/6. It fails at the base (the host is destroyed). The scratch run that found the flips: `run_row34.sh` in the probe folder runs the Clankers core, card and AI tests (not slow) at the base and at a copy with only step 1's three reads changed, and writes `row34.diff`; read it, and run your own at your head.
3. **Proof for this step.** (a) A scratch copy of your step-1 head with only the `_stats` lines reverted gives records identical to the base's for all six pairings (`cmp` prints nothing), so every difference comes from row 51. (b) At your step-1 head, `compare.py` against the base lists, for each pairing, the games that differ and the step where each first differs; paste the counts. Expect differences only at a combat damage step, a state check or an activation of a part that exhausts (the brief writer's run: 10, 23, 16 and 9 of 50 games for forge, ethos, cross and mirth). (c) `tests/ai/clankers/test_combat.py`'s differential still passes on its FORGE and ETHOS positions: the model reads an armor part's `loss` from the core's own `effective_integrity` (`combat.py:215-230`), so it follows the core with no model edit; the two armor tests at `:135` and `:222` take their new expectations (`loss` 0; the block solver now blocks a 5 with the 2/6 Prototype, which takes 3 and lives, if the solver's rules say so; state what it chooses and why).

Commit.

### Step 2. The vocabulary and its words, on test-only cards

1. Rows 52 to 70, each with its resolver, legal-actions, cost or `_stats` branch and its renderer phrase, in `clankers_core.py`.
2. A `RENDERED` row in `tests/test_clankers_core.py` for each new `do`, `when`, check and cost. `test_every_verb_and_trigger_has_a_rendering_check` fails until every one has a row. New rows must not rename an existing parametrized id; use a new table, as CLK-5 did (`RENDERED_MIRTH`), and add it to `ALL_RENDERED`.
3. A rules test in `tests/test_clankers_core_bulwark.py` for each of rows 52 to 70, through `apply` and the automatic steps, on positions built with `core_setup.build`. Use test-only cards (`monkeypatch.setitem(core.catalog(), ...)`, as `tests/test_clankers_core_ethos.py` does) where a BULWARK card does not exist yet. Among them:
   - row 52: 2 and 3 exhausted add-ons, solo and attached, at the end of the turn; Containment Lining's count with itself exhausted;
   - row 53: integrity at the Core's printed value does not rise, and writes no event;
   - row 54: a block trigger resolves before the damage, and a solo blocker's parts trigger nothing;
   - row 55: shields first, then the combat prevention, then armor; the prevention is gone after the combat;
   - row 56: the disabled attack and its reason; a seat whose only ready unit cannot attack skips combat; the Stunner mark lasts through the opponent's next turn and no longer;
   - row 58: one and two Baffles; a declaration disabled for want of compute; a 3-power chassis and a solo part pay nothing;
   - row 62: disabled before the deathclock; the next tick deals double to the opponent only, then single again; two Protocols;
   - row 66: 1, 2 and 3 exhausted add-ons;
   - row 68: disabled with no pair, so no scrap is paid;
   - row 70: Riot Plating's 1 damage reaches an attacker and nothing when the damage came from a Transient.
4. **Proof for this step:** every CLK-3, CLK-4 and CLK-5 test passes as at your step-1 head, and the six records at your head equal your step-1 head's (`cmp` prints nothing): no FORGE, ETHOS or MIRTH card uses anything this step adds.

Commit.

### Step 3. The cards as data, with a behavior test per card

1. Write `bulwark.py` (`CARDS`, a tuple of `Card`, importing only from `src.engine.clankers_core`) and add it to `DATA_MODULES`. The census count at `:731` becomes 151.
2. A scratch numbers check, as CLK-5's proof 8 describes: every number of the 31 records equals the old definition's (cost, power, integrity, slots, bonuses, slot cost, Core integrity, armor, Reclaim N).
3. In `tests/cards/clankers/test_clankers_cards_bulwark_*.py`, one or more tests per card of "The cards", each decorated with `card_test("src.cards.clankers.CLAN.data.bulwark", "<name>", text_sha=...)` and `covers(...)` for every sentence, the effect wrapped in `play(Probe(state))`, driven as a player would through `apply`. Assert what the verb floor cannot see: the armor prevented and the host's numbers after it; the exhausted count each end-of-turn card read; the Core's integrity and its cap; a disabled attack and its reason; the compute a Baffle took; the Burnout tick's damage on each Core.

Steps 3.1 and 3.3 are one commit: with `bulwark.py` in `DATA_MODULES` the census cannot pass until the cards have their tests.

### Step 4. The fuzz, the fire census, the registry, the clone and determinism

1. **Fuzz.** Beside the existing fuzzes, and unchanged in them, 200 games of each: the `CLAN_bulwark` mirror; `CLAN_bulwark` against `CLAN_forge`, `CLAN_ethos` and `CLAN_mirth`; a BULWARK every-card mirror (the 31 cards of `bulwark.py` less the Core once each, the nine BULWARK cards in `common.py` and `ethos.py`, and filler that carries and feeds them, built in the test). Every invariant of `invariant_faults` holds after every apply, every game ends within 5,000 actions, and a new invariant holds: exhausting any ready add-on on a clone changes no unit's effective power or integrity (row 51). Mark the 1,000-game test `slow` only if it takes over five minutes on the suite box (§4.2); keep an unmarked version of 10 games per pairing.
2. **Fire census.** Over those games every card of `bulwark.py` with an effect fires, except a card `BULWARK_NEVER_FIRES` names with its reason. Count, per armor card of all four decks, the armor preventions and the damage they prevented (the row's proof: "armor fire count above 0"); the choices asked by verb; the attacks disabled by reason; the Baffle compute paid; the Burnout ticks doubled; and how often a seat ended its turn with 3 or more exhausted add-ons.
3. **The registry.** With `bulwark.py` in the catalog, `registry.pairings()` lists 16 pairings. Run `tests/ai/clankers/` whole at your head. The combat bot's attack solver (`combat.py:750-763`) returns the first `declare_attacker` of its plan whether or not it is enabled, so a Heavy Watchpost host, a Stunner mark or a Baffle it cannot pay makes `bench.run` count an error. Make the solver take only an enabled action (and fall back to `confirm_attack`), with a regression test in `tests/ai/clankers/test_combat.py`: a plan that names a unit whose declaration is disabled declares another or confirms. It fails at the base's solver with a stubbed disabled action, or at your head with the line reverted. The model itself (what it knows of block triggers, the tax, "can't attack") is CLK-B2's; name what it misses in "Breaks for others".
4. **Clone.** At turns 4, 8 and 12 of a seeded `CLAN_bulwark` mirror, and once at a waiting Repair Subroutine or Containment Whip choice, run CLK-3's four checks (`clone_checks`, `:1244`). The clone at turn 8 stays under 15 ms (its median of 20, as the other clone tests read it; the base reads about 0.09 ms).
5. **Determinism.** `replays` (`:1202`) on a seeded `CLAN_bulwark` mirror gives the same log and digest under `PYTHONHASHSEED=1` and `2`, and the same game plays to its end with the global `random` patched to raise (`:1229`).

Commit.

## Open items

Reproduce each first, and keep the command and its output. "Fails at the base" means the core's reproduction at `910384974`, or the old engine's where the core has no such card yet.

1. **Automatic armor can destroy its host** (§4.10 item 71, CLK-3; §4.14 item 43, CLK-B1). At the base, `PYTHONPATH=. python3 <probe folder>/probe_core.py` from an extracted base prints, for case 1, "with Thick Hide: before (2, 6) | prevented [('Thick Hide', 2)] | on the floor after: False", and for case 2 "before (6, 10) | prevented [('Tungsten Carapace', 3)] | damage 4 | after (5, 6)". Head: row 51's regression test (step 1.2) and the same probe printing "True" and "after (6, 10)".
2. **Armor leaves a host weaker than printed when the bonus exceeds the armor; an add-on's own static goes off when its armor fires** (§4.14 item 43). The same probe, cases 3 and 4: "on the floor after: False" and "host power before 3, after its add-on's armor fired 2". Head: the rules tests of rows 51 and 52, and Containment Lining's card test.
3. **Three cards use the automatic armor; Scrap Salvo is ported; `scrap_cost` exists** (§4.12 item 56, CLK-4). Nothing to reproduce: the decision of row 51 covers Containment Lattice, Logic Buffer and Soft-Cycle Ridge (their card tests keep passing with their numbers restated where step 1 changed them), and Scrap Salvo stays in `ethos.py`.
4. **Riot Mortar's "instead of power"** (§4.14 item 43). At the base the card is not in the core. Show the arithmetic in the report: the old card's `power_bonus` is 3 and every chassis in the catalog prints power 1 or more, so a host with the Mortar hits for 4 or more and the printed replacement lowers it to 2. Head: Riot Mortar's card test under row 60's default, or the report's reason for another reading.
5. **BULWARK cannot be dealt on the core.** The probe's case 5: "cards of CLAN_bulwark not in the catalog: 25 names, 50 of 60 cards; Core in catalog: False", "new_game raises ValueError: 'BULWARK-9' is not a Core", "registry pairings: 9". Head: a test that deals `CLAN_bulwark`, the census at 151, and `registry.pairings()` at 16.

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each proof, give the command and the last lines of its output.

1. **The core and the cards.** `python3 -m pytest -q -p no:cacheprovider tests/test_clankers_core.py tests/test_clankers_core_ethos.py tests/test_clankers_core_mirth.py tests/test_clankers_core_bulwark.py tests/cards/clankers/` passes, run twice with the same outcomes.
2. **The open items.** Each reproduction at the base, with its command and output, and its test passing at your head, by test id.
3. **The tests bite.** Plant each fault in a scratch edit of the core; the named tests fail; `git checkout -- src/engine/clankers_core.py`; they pass. Paste both runs.
   - (a) Row 51 undone (an exhausted add-on drops its bonuses again): row 51's regression test and Containment Lining's test fail.
   - (b) The host-blocks moment queues nothing: Spotter Rig's and Riot Baton's tests fail.
   - (c) The Baffle's tax is not checked before the declaration: row 58's disabled-declaration test fails.
   - (d) The Burnout mark is not used up by the tick: row 62's "then single again" test fails.
   - (e) Containment Recall's add-on enters ready: its card test fails.
4. **FORGE, ETHOS and MIRTH change only through row 51.** Step 1's proof (a) and (b), and step 2's: the records at your step-2 head and at your last head equal your step-1 head's for all six pairings. The existing fuzzes pass with their `NEVER_FIRES` unchanged (all empty).
5. **The census.** The census test passes with 151 cards. Paste the list of the 31 BULWARK cards with each one's test ids. Then plant a fault in a throwaway run (one word of one BULWARK card's rendered text changed) and paste the faults the census names.
6. **The fuzz and the censuses.** Per pairing: games, turns and actions (median and maximum), draws, wall time. Then the fire count per BULWARK card; armor preventions and damage prevented per armor card, FORGE's and ETHOS's included; choices by verb; disabled attacks by reason; Baffle compute; Burnout ticks; `BULWARK_NEVER_FIRES` with reasons; and the time per `apply` over the fuzz, mean and p95, beside CLK-5's MIRTH reading (0.166 ms and 0.382 ms): CLK-B2 budgets on it.
7. **The clone and determinism.** The clone times and checks, and the two subprocess runs' final digests.
8. **The rendered text.** A table with one row per card of "The cards": the old printed text and the core's rendered text (a scratch script, as CLK-5's proof 8), with a reason for every row where they differ, Riot Mortar, Counterweight Sleeve, Bastion Frame and Burnout Protocol among them.
9. **Structure.** `test_card_records_hold_no_callable_and_no_rules_text`, `test_the_core_and_the_data_import_nothing_they_must_not` and `test_no_two_ported_cards_share_a_name` pass over `bulwark.py`, which imports only from `src.engine.clankers_core`.
10. **The AI tests.** `python3 -m pytest -q -p no:cacheprovider tests/ai/clankers/` passes at your head, with BULWARK in the registry, twice with the same outcomes; `test_registry.py::test_five_pairs_of_combat_against_random_have_no_error_and_replay_exactly` among them. Name each id whose expectation step 1 or step 4 changed.
11. **The suite's own checks.** `python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_eventtype_references.py` passes; `scripts/ci_quick.sh --base 910384974 clankers` passes (if it escalates to a full run, `suite_diff` is the proof, §4.2); `python3 -c "import src.server.main"` exits 0; `ruff check --select F --output-format concise` on each Python file you changed or added reports nothing new.
12. **Nothing else moved.** Step 0's test list gives the same outcomes at your head, but for the ids step 1 names. `git diff --stat 910384974 HEAD` lists only the files under "Files you own". `git diff 910384974 HEAD -- tests/cards/clankers/core_setup.py` only adds.
13. **suite_diff** (PLAN §2.1), after your last commit, with the wave's base files and command the run's prompt names. Every difference must be a new id of yours (passed, or skipped where the run skips `slow`), a renamed id you name (row 51's regression test), or an id step 1 or step 4 restated, named with its cause. Name any other changed id after two reruns at the base and two at your head; one that changes between runs of one commit is flaky and does not count.

## What must not change

- Every file outside "Files you own". Every existing test's outcome, but for the ids step 1 and step 4 name.
- Every FORGE, ETHOS, MIRTH and common card's rendered text and `text_sha`.
- How FORGE, ETHOS and MIRTH play on the core, but through row 51 (proof 4).
- **What CLK-B1's port reads.** The public calls keep their names and signatures: `new_game`, `pending`, `legal_actions`, `apply`, `clone`, `to_json`, `digest`, `outcome`, `price`, `effective_power`, `effective_integrity`, `is_unit`, `catalog`, `card_named`, `card_module`, `has_keyword`, `rules_text`, `reminder_text`. `State`, `Seat`, `Obj`, `Pending`, `Action` and `Result` may gain fields with defaults, which `clone`, `to_json` and `digest` carry; none loses or renames one; `to_json`'s existing keys keep their meaning. `Pending`'s kinds stay `refill`, `main`, `attack`, `block` and `choice`; every new choice is a `choose` action at a `choice`. Action ids keep `_aid`'s form. Report every addition, with its field names: the port's `facts` is `to_json`, and its `view` hides the opponent's hand and both libraries, so say whether any new field is hidden information (the brief writer finds none: the marks, the next-Boot compute and the Burnout count are public).
- The old engine, the server, what a player sees, the puzzle file and its marks.

## Recordings

None changes. This unit edits no code the server or the recorder runs: the server still plays the old engine. `test_client_state_matches_recording[clankers]` must have the same outcome as at the base. No Clankers corpus exists yet (CLK-8 makes it).

## Scope against the plan

Where this brief and the plan's row differ, and why:

- **Row 51 restates CLK-4's row 34 and CLK-5's row 39**, and with them tests in `tests/test_clankers_core_ethos.py`, `tests/test_clankers_core_mirth.py`, the FORGE, ETHOS and MIRTH card tests and `tests/ai/clankers/test_combat.py`. The row asks this unit to decide armor's "may" for every armor card; the decision's root is the bonus an exhausted add-on loses, so the decision touches those rules and their tests. No other wave-6 unit holds a Clankers file, so these files are free in this wave.
- **`src/ai/clankers/combat.py` (the attack solver's enabled check and its docstring) is added.** BULWARK joins the registry the moment its cards are in the catalog, and the solver's missing `disabled_reason` check would make the AI tests count errors on BULWARK games. The solver's model is otherwise CLK-B2's.
- **`tests/test_clankers_core_bulwark.py` is new**, as CLK-5's `tests/test_clankers_core_mirth.py` was.
- **Riot Mortar is not a replacement by default.** The row says "Riot Mortar's 'instead of power' is a replacement the core shapes". As printed, the replacement only ever lowers the hit (row 60), so the default reads it as the deck list does, and the core needs no replacement shape for it.
- **Counterweight Sleeve, Bastion Frame and Burnout Protocol are reworded by default** (rows 55, 67, 62), each because the printed rule does nothing on the core or needs a choice inside the damage step. The report names each.

## Later units

- **CLK-7** (the server): the new choices (Containment Whip, Repair Subroutine with 3 or more exhausted, Auxiliary Bench's attach) are asked as CLK-4's are, of the seat whose card asks; a disabled attack carries its reason; the new events (the host-blocks triggers, the prevention, the tax, the Core's gain, the Burnout tick, the mill) get log lines.
- **CLK-B2** (the bot): BULWARK is in the registry; the combat model does not know the host-blocks triggers, the combat prevention, Riot Plating's 1 damage back, the attack tax or "can't attack"; armor's `loss` is now 0; the exhausted-add-on payoffs reward ending a turn with 3 or more exhausted.
- **CLK-8** (the client): disabled attacks with their reasons; the Containment Whip and Repair Subroutine choices.
- **CLK-9** (faces and art): BULWARK's 31 cards' art; the faces carry armor N as a number.
- **CLK-11** (the wiki): rows 51 to 70 in the core's docstring; armor's reminder.
- **CLK-12** (decks): Containment Pike, Workshop Wrench, Shared Bus, Public Telemetry and Auxiliary Bench are ported and in no deck; BULWARK's strength under row 51.

## Rules every wave-6 unit follows

- **Base.** `910384974` (wave 5 merged with its closing and landing, on `hd-bots`), or the commit the run's prompt names. Work in your own git worktree. In a sparse checkout, include `src tests frontend/src scripts docs data prompts .claude`.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the plan sections, notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-6 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. Use `git checkout -- <file>` only to restore a file after a base run or a planted fault. Never work in the coordinator's checkout (`hd-bots`): two servers run from it, and you start no server.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader). Edit the real source.
- **Machine.** This Mac is shared and loaded, and rebooted twice on 2026-12-15: keep your notes in your scratch folder's `notes.md` as you go and continue from it if you are cut off. While building, run only the tests this brief names and the ones you write, at `nice -n 19`. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process. Never stop a process by pattern.
- **Bugs.** A real bug you fix gets a regression test that fails at the base and passes at your head (`CLAUDE.md`); show both runs. `PYTHONPATH=<another checkout>` does not run the base, because `pytest.ini`'s `pythonpath = .` imports your worktree's code: reverse your source change in your worktree, or run from an extracted copy of the base. A bug you meet in the old engine: reproduce it, make sure the core gets it right with a test, list it in your report, and do not fix the old engine.
- **suite_diff on one machine.** The run's prompt names the wave's base files (at the time of writing `hd/base6/base.xml` and `hd/base6/base_direct.txt` in the run's scratch folder, made at `910384974` on the Linux suite box: `249 failed, 19894 passed, 223 skipped, 156 xfailed`) and the command that makes your head's files the same way. Then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run. Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Scratch scripts, XML and outputs go in your scratch folder (`hd/w6/CLK-6/`; the run's prompt gives its full path), never `/tmp` and never the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- The files changed or added, with lines added and removed.
- The armor decision as built (row 51 or another, and why), with step 1's flipped test ids, each with its old and new expectation.
- The data shapes as built: every verb, moment, condition, check, cost field, state field and keyword you added, with the cards that use each. Name every addition to a shape CLK-B1 reads ("What must not change").
- Each proof: the command and the last lines of its output.
- Each open item's reproduction at the base, and its test id passing at your head.
- The planted-fault runs of proof 3, failing and restored.
- The rendered-text table of proof 8, with a reason for every difference.
- The fuzz numbers: the fire count per card; armor preventions per armor card; the choices by verb; disabled attacks by reason; the Baffle and Burnout counts; `BULWARK_NEVER_FIRES` with reasons; the clone times; the time per `apply`.
- Each rule of "The rules the core adds" and each card of "The cards" that you built otherwise than written, and why, the defaults of rows 51, 55, 60, 62, 66 and 67 among them.
- Every old-engine fault you met that this brief does not name, one line each, with the command that shows it.
- Breaks for others, one line each. Cover at least CLK-7, CLK-B2, CLK-8, CLK-9, CLK-11 and CLK-12.
- What this brief asked that you did not do, and why.
