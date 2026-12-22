# CLK-4: ETHOS as data on the Clankers core, so the draw engine works

Wave 4. Depends on CLK-3 (merged in wave 3). No other wave-4 unit's work is needed, and no other wave-4 unit edits a file this one owns. Later units that build on it: CLK-5 (wave 5, MIRTH as data, which reuses this unit's Self-Mobile), CLK-B1 (wave 5, the port, which maps this unit's `choice` decision), CLK-6 (wave 6, BULWARK as data, which owns armor's rule and must not port Scrap Salvo again), CLK-7 (wave 7, the server on the core), CLK-8 (wave 8, the client from legal actions), CLK-11 (wave 10, the wiki and its glossary). Plan: `docs/draft-door/PLAN.md` §4.7, Clankers row CLK-4. Brief written 2026-12-13. Every line number below was read at `aeefe21f6` (wave 3 merged on `hd-bots`).

## Goal

The owner asked for the breaks a player meets to be fixed, a good bot per game, and a wiki whose card pages are true. ETHOS-7 is the control deck, built on drawing cards: Heuristic Loop, Subroutine Cascade, Decoder Spike, Heuristic Layer, Loop Engine and Recursive Observatory. On the old engine none of them draws (`clankers.md` §2 item 7), so the deck plays as bodies with a dead hand, and its balance data rests on mechanics that never fired (`clankers.md` §1 item 10, §5 item 7). CLK-3 rewrote Clankers as rules-as-data (`src/engine/clankers_core.py`) and ported the FORGE deck and the cards with no ability. This unit ports the ETHOS archetype onto that core, adds what the core cannot yet say (a choice asked while an effect resolves, the turn-end trigger and Reticulate, and the rest below), and proves that the ETHOS draw engine draws.

What a caller sees when it is done (a player sees nothing yet: the server, the bot and the client keep the old engine until CLK-7 and CLK-8):

- **The ETHOS deck plays on the core.** `new_game` deals `CLAN_ethos` (all 60 cards, Scrap Salvo included) with ETHOS-7 or SUBROUTINE-α as its Core, against itself or against `CLAN_forge`.
- **ETHOS-7's discount counts when a play is checked.** With 1 compute and Heuristic Loop (printed 2) in hand, the play is enabled at 1. The old engine refuses it: "Costs 2 compute, you have 1".
- **The draw engine draws.** Heuristic Loop draws 2, or 3 with 3 or more transients in your scrap heap; Subroutine Cascade draws 3 and makes your next transient this turn 2 cheaper; Decoder Spike, Heuristic Layer, Loop Engine, Recursive Observatory, Heuristic Sentry, Memory Blade, Recursive Tape and Soft-Cycle Ridge each draw when their text says. On the old engine, measured for this brief: Heuristic Loop and Subroutine Cascade return a DRAW event that nothing applies, and Decoder Spike, Heuristic Layer and Heuristic Sentry do nothing when a direct call plays a transient or the Sentry.
- **A choice the rules leave to a player is asked of that player.** Scry (Containment Scribe, Logic Lance, Diagnostic Sweep), Memory Blade's "may", Heuristic Sentry's and SUBROUTINE-α's "you may scrap a card from your hand", Recursion Hook's pick and Cooldown Harness's pick each stop the game at a new decision, `Pending(seat, "choice")`, and `legal_actions` lists the options. The old engine took the first card of the hand or of the heap for the player.
- **Targeted ETHOS transients ask for their targets** (Patch, Reroute Power, Garbage Collector, Scrap Salvo), as Big Swing does since CLK-3.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §1.3 (the port interface; the decision kinds: `choice` is one; "Targets, modes, placements and X are fields of the action"), §1.7 (the Clankers row), §2.4 (the Clankers rewrite), §3.1 (the Clankers row: "targeted transients and play triggers do nothing → CLK-3 to CLK-6"), §3.5 items 1 to 4 (behavior tests keyed by module, name and `text_sha`; `@covers`; the verb floor; text rendered from data), §4.2 ("Files", "Machine", "Proof words" with its rule that a full `ci_quick.sh` run is not a proof while the base fails, "A test that fails at the base", "Recordings", "New test files"), §4.7 (the Clankers table, CLK-4 to CLK-12), §4.10 (no item there is this unit's; this brief's open items come from the notes and the wave-2 and wave-3 reports).
- `docs/draft-door/games/clankers.md`: §1 item 9 (the dispatcher drops what cards return), §2 items 7 and 9 and the paragraph after item 10 (line 43: once draws fire, games run longer and the refill and the deathclock start to matter), §3 item 5, §4 (rules as data), §5 item 11 (the work list by event), §7 units 11 and 12. Its line numbers into `src/` are from `c86569bdf`; this brief's are current.
- `docs/draft-door/games/clankers.play.md`: breaks 7 and 8 (lines 58-59).
- The design documents the cards were written against: `docs/sets/clan.md` §2.1 Self-Mobile (lines 42-80), §2.3 Reclaim (120-157), §2.5 Reticulate (202-238), §3.2 ETHOS-7 (265-284); `docs/games/clankers.md` §2 (lines 15-29, the turn).
- Wave-3 brief and report of the unit this builds on: `wave-3/CLK-3.md` (the rules table, rows 1 to 22, which this brief continues from row 23) and `wave-3/reports/CLK-3.md` whole: the data shapes as built, the vocabulary table, "Rules and cards built otherwise than written" (the trigger order, Iron Spire's mode, the game ending at once), "Breaks for others".
- Wave-2 reports: `wave-2/reports/PUZ-clk.md` "Breaks met that belong to another unit" item 1 (ETHOS-7 with 1 compute cannot play Heuristic Loop) and line 122 (puzzle hands cut for the core's discounts); `wave-2/reports/CLK-2.md` line 369 (the old engine cannot price a one-shot discount without spending it).
- The code you extend, all of it: `src/engine/clankers_core.py` (1,457 lines). The places this brief changes: the vocabulary (`WHENS` `:83-84`, `DOS` `:102-103`, keywords `:115`, `_keyword_effects` `:194-203`, `DATA_MODULES` `:209`), `Pending` (`:329-332`), `_matches` (`:435-442`), `_stats` (`:456-505`; it reads only POWER temps, `:501-504`), `_price` (`:516-535`), `pending` (`:545-556`), `clone`, `to_json`, `digest` (`:602-647`), `legal_actions` and `_main_actions` (`:673-758`), `_Ctx` (`:840-850`, the trigger queue at `:846` and Iron Spire's mode at `:850`), `apply` (`:853-866`), `_perform`'s `end_phase` (`:886-888`), `_play` (`:906-941`; a Transient's effects resolve at `:920-926`), `_confirm_attack` (`:959-974`), `_enter_floor` and `_attach` (`:1014-1041`), `_deal`'s armor (`:1084-1097`), `_push`, `_resolve`, `_settle`, `_state_check` (`:1130-1248`; Iron Spire reads `ctx.modes` at `:1168`), the turn (`_advance` `:1254-1259`, `_boot` `:1262-1273`, `_begin_combat` `:1291-1296`, `_end_combat` `:1308-1312`, `_cleanup` `:1315-1319`), the renderer (`:1326-1457`).
- CLK-3's tests, which you extend: `tests/test_clankers_core.py` (the census `:601-606`, its count of 48 at `:603`; `every_card_deck` `:705-712`; `invariant_faults` `:715-748`; `fired_cards` `:751-761`; `play_random` `:764-791`, FORGE-Δ as both Cores at `:767`; `fuzz` and `NEVER_FIRES` `:794-820`; `RENDERED` `:501-554` and `test_every_verb_and_trigger_has_a_rendering_check` `:562-564`; the clone, replay, global-random and `to_json` tests `:849-945`); `tests/cards/clankers/core_setup.py` (`seat` `:22-27`, `build` `:39-102`, `end_phases` `:127-131`, `Probe` `:143-160`); one card-test file as the model, `tests/cards/clankers/test_clankers_cards_forge_play.py`.
- The wiki side: `src/wiki/testing.py` (`play` `:89-97`, `covers` `:123`, `card_test` `:131`, `collect` `:175`); `src/wiki/checks.py` (`VERBS` `:260-286` and `_drew` `:201-206`: the verb floor counts exactly, so "draw 2 cards" needs a play window that moves exactly 2 cards from library to hand).
- The cards you port, read for what they print and mean, not for their code: `src/cards/clankers/CLAN/clan_ethos.py` (2,103 lines; definitions at the lines in "The cards"), Scrap Salvo at `src/cards/clankers/CLAN/clan_bulwark.py:1758-1828`, the `CLAN_ethos` list at `src/cards/clankers/CLAN/decks.py:285-327`.

## Files you own

- `src/engine/clankers_core.py`: the waiting triggers and the `choice` decision, the new vocabulary and its renderer, `DATA_MODULES`.
- New `src/cards/clankers/CLAN/data/ethos.py`: the 34 cards of "The cards".
- `tests/test_clankers_core.py`: the census count, the FORGE every-card deck kept to CLK-3's modules, the new `RENDERED` rows and keyword rows, the fuzz extended to ETHOS decks.
- New `tests/test_clankers_core_ethos.py`: the rules this unit adds (rows 23 to 36) and their tests. The name gives it the `clankers` marker (`tests/conftest.py:71`, `_game`'s `test_{game}*`).
- `tests/cards/clankers/core_setup.py`: `build` sets the new state fields, `end_phases` answers a choice.
- New `tests/cards/clankers/test_clankers_cards_ethos_*.py` (for example `_cores`, `_chassis`, `_parts`, `_play`), one behavior test or more per card.
- Your report: `docs/draft-door/wave-4/reports/CLK-4.md` (the wave's report folder, as every wave-4 unit's).

The plan's row says "`clankers_core.py`, `CLAN/data/ethos.py`, tests". The tests are these four.

## Do not touch

- The old engine and every old card file: `src/engine/clankers{,_turn,_combat}.py`, `src/cards/clankers/CLAN/*.py` (`clan_ethos.py`, `clan_bulwark.py`, `decks.py` and `__init__.py` among them), `src/cards/clankers/__init__.py`. CLK-7 switches the server and deletes them.
- CLK-3's data and card tests: `src/cards/clankers/CLAN/data/{__init__,common,forge}.py`, `tests/cards/clankers/{__init__.py,test_clankers_cards_common.py,test_clankers_cards_forge_*.py}`. A FORGE card whose rendered text changes fails CLK-3's census (its `text_sha`); that is a fault of this unit, not a reason to edit those tests.
- The server mode, the bot, the harnesses, the client, `tests/ai/clankers/*` (the puzzles run the old engine until CLK-7), `src/ai/core/*`, `src/wiki/*`, `tests/conftest.py`, every recording, `src/engine/types.py`, `CLAUDE.md`.

## The rules the core adds

CLK-3's rows 1 to 22 stand. Each row below is a decision; where it differs from the old engine or from the printed text, it says so and why. Write each into the core's module docstring in a line or two; CLK-11's manual is built from it.

| # | Rule | Old engine or printed text, where it differs |
|---|---|---|
| 23 | **A choice asked while an effect resolves.** When an effect needs a player's choice that cannot be part of the action that caused it (the card was revealed by the effect, or the trigger came from combat or a phase start), the core stops: `pending(state)` is `Pending(seat, "choice")` for the controller of the card that asks, who may be the seat whose turn it is not (a Recursion Hook destroyed while blocking). `legal_actions` lists one `choose` action per option, with a label a person can read. Triggers still waiting stay queued, in order, in the state; no automatic step runs while a choice waits. Answering it finishes the effect, then the waiting triggers resolve, then the turn goes on. Options for cards in a hand, a scrap heap or a library are merged by card name (two Heuristic Loops in a heap are one option); options for cards on a floor stay one per object. A choice left with one option is made without asking (the owner's standing word: no chooser with one choice; CATS-4's rule 17 applies it the same way). A choice with none does nothing. | The old engine picked for the player: the first card in hand (SUBROUTINE-α `clan_ethos.py:290`, Heuristic Sentry `:520-523`), the first transient in the heap (Recursion Hook `:790`, Memory Buffer `:1448`), the first exhausted add-on (Cooldown Harness `:1328-1348`), and milled without asking (Memory Blade `:731-767`), wherever the old engine passed the card its event at all. |
| 24 | **"Whenever you play a transient"** is one trigger moment. A Transient's own effects resolve, it goes to its owner's scrap heap, and then the triggers of this moment queue, from the cards on its controller's floor (attached or solo). So Decoder Spike draws after Heuristic Loop's draw, and Heuristic Loop does not count itself among the transients in your scrap heap. The two printed moments "when you play a Transient" and "when a Transient you control resolves" (Recursive Sentinel, Subroutine Dampener) are this one: a Transient always resolves when played, since nothing in this game can stop it, and two words for one moment would teach a player a difference that does not exist. | The old engine passes the transient's event only to its own resolver (`clankers.py:1179-1211`), so no other card hears it. |
| 25 | **Phase moments.** Start of your Boot: after Boot has readied your cards and set your compute (Compute Trickle's +1 then sits on top; Cooldown Harness readies after the readying). Start of your Reassemble: on entering Reassemble, after Combat or after Combat is skipped. End of your turn: a new automatic step after Reassemble ends and before Cleanup, while this turn's play counts still stand (Reticulate, Loop Engine's condition reads them too). Each moment runs only the active seat's cards: its Core and its floor. A moment where nothing triggers writes no event, so a FORGE game's events stay as they are (proof 4). Name the new step something other than `"end_of_turn"`, which is already the duration `UNTIL_END_OF_TURN` (`:110`). | Cleanup resets `played` (`:1317-1318`), so a turn-end trigger queued in `_cleanup` would resolve after the reset. |
| 26 | **Self-Mobile** (Cipher Rotor; MIRTH's nine Self-Mobile parts in CLK-5): while the part is a solo unit on the floor, it is (1 + its power bonus) / (1 + its integrity bonus), instead of 1/1. Attached, it gives its bonuses to its host as any part does. Built here, as CLK-3 built armor for FORGE; CLK-5 reuses it. | Same reading (`docs/sets/clan.md` §2.1). |
| 27 | **Once each turn** (Heuristic Layer): each object's effect fires at most once per turn; the count resets at Cleanup. | Same. |
| 28 | **"Your first transient each turn"** as a trigger condition (Decoder Spike) is true when the play that caused the trigger is the seat's first Transient this turn. `_play` counts the play before triggers resolve (`:914`), so as a trigger condition it reads a count of 1, where `_matches`' price reading (`:440`) reads 0. | Same reading (`clan_ethos.py:880-887`). |
| 29 | **Temporary bonuses on parts and to integrity.** A part's "+1 power until end of turn" (Heuristic Lance) adds to the power it gives its host while attached, and to its own power while it is a solo unit. A host's "+1 integrity until end of turn" (Subroutine Dampener) counts in its effective integrity (`_stats` reads only POWER temps today, `:501-504`). When an integrity bonus ends at Cleanup, a host whose marked damage now reaches its integrity is destroyed by the state check, since damage stays (CLK-3 row 10): pin it in a test. | Same reading. |
| 30 | **Containment Lance's lock**: when its host attacks, the defending seat's add-ons (attached or solo) do not ready at that seat's next Boot; everything else readies. The lock is used up at that Boot. Two Lances in one attack make one lock. | The old Boot skips every ready when the flag is set (`clankers_turn.py:539-562`), units included; the card prints add-ons. The core follows the card. |
| 31 | **Subroutine Cascade's discount**: the next Transient you play this turn costs 2 less (min 0). The price `legal_actions` shows includes it; the next Transient play uses it up, whatever its price; it is gone at Cleanup. Pricing still changes nothing in the state (CLK-3 row 14). | The old engine adds a one-shot interceptor that it cannot ask for a price without spending (CLK-2 report, line 369). |
| 32 | **A play's additional scrap cost** (Scrap Salvo: 3 scrap): checked with the price, after compute and before targets (a disabled play's reason is "Costs 3 scrap, you have 1"); paid with the compute when the play is made. | The old resolver checks the scrap after the compute is spent and fizzles without it (`clan_bulwark.py:1763-1765`). |
| 33 | **Scry N**: its controller sees the top N cards of its library (fewer if the library is shorter; none, no choice), chooses which stay on top and in what order (top first), and the rest go to its scrap heap. Orderings that read the same by name are one option. Only the choosing seat sees the cards (CLK-B1's `view`). | No choice was ever asked: the old resolvers return a `SCRY` event (`clan_ethos.py:654-660`, `:1643-1653`) that no Clankers code reads (`git grep -n SCRY -- src/engine/clankers*.py src/server/modes/clankers.py` finds nothing). |
| 34 | **Exhausted parts**: a part's triggered and activated abilities work while it is on the floor, exhausted or not, except armor (it works only while ready, CLK-3 row 21) and a cost that exhausts it. An exhausted add-on gives none of its bonuses or statics (CLK-3 row 12; Patient Frame). | Same reading. |
| 35 | **An honest fire count.** A verb this unit adds writes its `effect` event only when it changes the state: a false condition (Loop Engine, Reticulate), a declined "may" and a pick with nothing to pick write none. | CLK-3's verbs write the event before they act (`:1146-1147`); leave them as they are. |
| 36 | **A game that ends clears the waiting triggers and the waiting choice**, as CLK-3 lets waiting triggers die (its report: "A game ends at once"). | Same. |

Two target decisions, made here and changeable on evidence (the design is the builder's, PLAN §3.6): Reroute Power's first target is a chassis of yours, as Big Swing's is (printed "Target chassis"; the old resolver defaulted to yours, `clan_ethos.py:1517-1537`, and the card's name says it reroutes your own power). Patch's target is any chassis of yours. Neither target is filtered by what the effect would do there, as CLK-3 does not filter Big Swing by power.

## The cards

34 cards: the 33 of `ETHOS_CARDS` (`clan_ethos.py:2062-2103`, 35 entries) that are not yet on the core (Bulwark Frame and Endurance Frame are in `common.py`), and Scrap Salvo. Scrap Salvo is defined in the BULWARK file with the archetype `neutral`, but `CLAN_ethos` holds 3 of its 4 deck copies (`decks.py:320`, `:433`); porting it here lets the ETHOS deck play whole on the core. It goes in `ethos.py` with archetype `"neutral"`, and CLK-6 must not port it again (`test_no_two_ported_cards_share_a_name` fails if it does). Numbers are as printed today (census over `ETHOS_CARDS` at `aeefe21f6`: `scratchpad/hd/w4/_plan/clk4/census.py`, output beside it). "Effect" is what the core runs; the rendered text must say exactly that, in your words. `×n` is the count in `CLAN_ethos` (none: in no deck). Lines are in `clan_ethos.py` unless named.

| Card (line) | Kind, cost, numbers | Effect |
|---|---|---|
| ETHOS-7 (`:248`) | Core, integrity 22 | The first transient you play each turn costs 1 less (min 0). CLK-3's test-only card has this shape (`test_the_first_transient_each_turn_discount_is_spent_by_the_play_not_by_asking`). |
| SUBROUTINE-α (`:382`) none | Core, integrity 24 | At the start of your Reassemble, you may put a card from your hand into your scrap heap; if you do, gain 2 compute (it may go above the cap; compute resets at your next Boot). A choice (row 23). |
| Subroutine Core (`:443`) ×2 | chassis 3, 2/4, 1W 3A | Whenever you play a transient, this gets +1 power until end of turn. |
| Loop Engine (`:491`) ×3 | chassis 5, 4/5, 1W 3A | At the start of your Reassemble, if you played a transient this turn, draw a card. |
| Heuristic Sentry (`:557`) ×2 | chassis 2, 1/3, 1W 2A | When this enters your floor (by any way, as CLK-3's `_enter_floor` triggers), you may put a card from your hand into your scrap heap; if you do, draw a card. A choice. |
| Long-Memory Husk (`:596`) ×1 | chassis 4, 2/6, 1W 4A | Reclaim 2. |
| Recursive Sentinel (`:632`) ×1 | chassis 5, 3/5, 2W 3A | Whenever you play a transient, this gets +1 power until end of turn (row 24). |
| Containment Scribe (`:673`) ×1 | chassis 3, 2/4, 1W 3A | Whenever you play a transient, scry 1. |
| Logic Lance (`:716`) ×2 | weapon 2, +3 | Whenever this is attached to a chassis (played onto one with room, or attached from solo), scry 1. |
| Memory Blade (`:772`) ×1 | weapon 3, +3 | Whenever its host attacks, you may put the top card of your library into your scrap heap; if it is a transient, draw a card. A yes-or-no choice. |
| Recursion Hook (`:797`) ×1 | weapon 4, +3 | When this is destroyed (in a cascade or on its own), return a transient card from your scrap heap to your hand. A choice when the heap holds two or more transient names. |
| Subroutine Driver (`:816`) none | weapon 2, +2 | Reclaim 1. |
| Heuristic Lance (`:853`) ×2 | weapon 3, +3 | Whenever you play a transient, this gives +1 more power until end of turn (row 29). |
| Decoder Spike (`:911`) ×3 | weapon 1, +1 | Whenever you play your first transient each turn, draw a card (row 28). Attached or solo. |
| Cipher Rotor (`:998`) none | weapon 4, +3 | Self-Mobile (row 26): a solo Cipher Rotor is a 4/1. |
| Containment Lance (`:1053`) ×1 | weapon 4, +5 | Whenever its host attacks, the defending seat's add-ons do not ready at its next Boot (row 30). |
| Containment Lattice (`:1074`) ×4 | add-on 2, +0/+2, Armor 2 | Armor 2. |
| Heuristic Layer (`:1142`) ×2 | add-on 2, +0/+1 | Whenever you play a transient, draw a card. Once each turn (row 27). |
| Logic Buffer (`:1158`) ×3 | add-on 3, +0/+3, Armor 3 | Armor 3. |
| Subroutine Dampener (`:1202`) none | add-on 1, +0/+1 | Whenever you play a transient, its host gets +1 integrity until end of turn (rows 24, 29). Solo, it has no host and does nothing. |
| Recursive Tape (`:1225`) none | add-on 4, +1/+3 | When this is destroyed, draw 2 cards. |
| Soft-Cycle Ridge (`:1294`) none | add-on 3, +0/+2, Armor 2 | Armor 2. Whenever its armor prevents damage, draw a card. |
| Cooldown Harness (`:1374`) none | add-on 2, +0/+2 | At the start of your Boot, ready an exhausted add-on of yours (this one included); a choice when there are several. It finds one only under Containment Lance's lock, since Boot readies every add-on otherwise. |
| Patient Frame (`:1430`) none | add-on 3, +0/+4 | While its host has 4 or more damage, its host has +2 power. |
| Memory Buffer (`:1462`) ×1 | add-on 2, +0/+2 | Pay 2 compute, exhaust this: return a target transient card from your scrap heap to your hand. In either main phase. |
| Heuristic Loop (`:1492`) ×4 | transient 2 | Draw 2 cards; with 3 or more transients in your scrap heap, draw 3 instead. |
| Reroute Power (`:1597`) ×4 | transient 1 | A target chassis of yours deals damage equal to the number of weapons attached to it to a target chassis or Core (two different targets, as Big Swing's). |
| Garbage Collector (`:1628`) ×3 | transient 3 | Return a target transient card from your scrap heap to your hand. |
| Diagnostic Sweep (`:1656`) ×3 | transient 2 | Scry 3. |
| Subroutine Cascade (`:1743`) ×2 | transient 4 | Draw 3 cards. The next transient you play this turn costs 2 less (min 0) (row 31). |
| Patch (`:1825`) ×3 | transient 1 | Remove all damage from a target chassis of yours. |
| Scrap Salvo (`clan_bulwark.py:1822`) ×3 (and BULWARK ×1) | transient 2, archetype neutral | As you play it, pay 3 scrap (row 32). Deal 3 damage to a target chassis or Core (either seat's). |
| Recursive Observatory (`:1875`) ×2 | structure 3 | Reticulate. |
| Compute Trickle (`:1929`) ×2 | structure 3 | At the start of your Boot, gain 1 compute (it may go above the cap). |

**Keywords.** Reticulate is a keyword with no number: at the end of your turn, if you played no transients this turn, draw a card; two Reticulate cards draw two (`clan.md` §2.5). The printed card says "draw", not `clan.md`'s "may draw"; the card wins. Self-Mobile is row 26. Both render as the keyword's name in the rules text and their meaning in `reminder_text`, as Reclaim does; `keyword_text` (`:1446-1447`) capitalizes the name, so a hyphenated name needs care ("Self-Mobile.").

**Words.** Every word a player reads is plain or a keyword with reminder text. If "scry" is in the rules text, give it a reminder (CLK-11's glossary reads it). The verb floor counts exactly (`src/wiki/checks.py:170-171`, `:201-206`): Heuristic Loop's two amounts cannot both be table verbs in two sentences, since one play draws 3, which matches neither "draw 2 cards" nor "draw a card". Word it so the floor reads one number per play (for example "Draw 2 cards. If 3 or more transients are in your scrap heap, draw 3 instead."), and let the test assert the 3. If your wording trips a verb the card does not perform, change the wording, not the floor.

## Change

Do the steps in this order and commit each green step on its own. Step 1 changes how the core resolves without changing any game; it comes first so the later steps build on a proved base.

### Step 0. Reproduce and record at the base (no commit)

1. Run the reproductions of "Open items" on the old engine and keep the output.
2. Run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider -rA tests/test_clan*.py tests/test_clankers*.py tests/cards/clankers/ tests/ai/clankers/ tests/server/test_client_state_snapshots.py` and keep the outcome list: your head must give the same outcome for every one of these ids.
3. Record FORGE at the base: a scratch script plays seeds 0 to 49 of a `CLAN_forge` mirror on the core, both seats choosing with `random.Random(seed).choice` over the enabled actions (as `play_random` does, `tests/test_clankers_core.py:764-791`), and writes, per seed, each step's chosen action id, the ids of every action `legal_actions` offered, and the events `apply` returned, as JSON. Build the deck from `src.cards.clankers.CLAN.decks.CLAN_STARTER_DECKS` inside the script. Run it at the base from an extracted copy (`git archive <base> src | tar -x -C <scratch>/base`, then `PYTHONPATH=<scratch>/base`) and keep `forge.base.json`.

### Step 1. The waiting triggers in the state, and the `choice` decision

1. Move the trigger queue out of `_Ctx` (`:846`) into the state as plain records (the source's object id, the effect's index in `all_effects` of its card, its info as JSON values), so a choice can stop resolution with triggers waiting and an `apply` of a later call resumes them. Move Iron Spire's mode from `ctx.modes` (`:850`, read at `:1168`) into its trigger's info for the same reason. `_Ctx` keeps what one `apply` collects (events, notes, this step's damage sources, the Core's cause).
2. Add the waiting choice to the state (who chooses, the card and effect that ask, the cards seen, whatever finishing the effect needs). `pending` returns it before any phase-based decision; `legal_actions` lists its `choose` actions (field for field `src.ai.core.port.Action`: `targets` for the chosen cards, top first for a scry; `modes` for a yes or no; ids built by `_aid` from the kind and the object ids, so they are stable); `apply` of a `choose` action finishes the effect, resolves the waiting triggers, then runs `_advance`; `_advance` (`:1254-1259`) and `_settle` (`:1200-1209`) stop while a choice waits. Update `Pending`'s docstring (`:332`).
3. `clone`, `to_json` and `digest` carry the waiting triggers and the waiting choice, so two states that differ only there differ in `digest`. `core_setup.build` sets both empty; `end_phases` answers a choice with its first option.
4. Tests in `tests/test_clankers_core_ethos.py`, with test-only cards (`monkeypatch.setitem(core.catalog(), ...)`, as `tests/test_clankers_core.py:914-923` does): a choice stops the queue with a trigger waiting, and answering it resolves that trigger next; a choice asked of the defending seat during combat damage; a choice with one option is made without asking; options in a hand merge by name; a game that ends while a trigger waits clears both; `clone` of a state with a waiting choice is independent (CLK-3's `_mutables` check, `:823-840`) and pickles to an equal digest.
5. Proof of this step: every CLK-3 test passes unchanged, and step 0's FORGE script at your head writes a file identical to `forge.base.json` (no FORGE card asks a choice, so no FORGE game changes). Commit.

### Step 2. The vocabulary and its words

1. Rows 24 to 35, each with one resolver branch and one renderer phrase: the moments (play a transient, start of Boot, start of Reassemble, end of turn, this is attached, this absorbs); the verbs (scry; may-scrap-the-top-then-draw-if-transient; may-scrap-a-hand-card-then-draw or gain compute; return a transient from the scrap heap to the hand; remove all damage; gain compute; the weapon-count damage; the lock; ready an exhausted add-on; the next-transient discount); the conditions (a transient played this turn, none played this turn, the first this turn as a trigger, 3 or more transients in the heap, a host with 4 or more damage); once each turn; a play's scrap cost; the two keywords; temporary bonuses on parts and to integrity. An effect the vocabulary cannot say is a new verb or condition with its test, never a per-card hook (CLK-3's rule).
2. A `RENDERED` row in `tests/test_clankers_core.py` for each new `do` and `when` (`test_every_verb_and_trigger_has_a_rendering_check`, `:562-564`, fails until every one has a row), and a keyword row for Reticulate and Self-Mobile (`:567-576`).
3. A rules test in `tests/test_clankers_core_ethos.py` for each of rows 24 to 36, through `apply` and the automatic steps on positions built with `core_setup.build`, using test-only cards where an ETHOS card does not exist yet. Among them: the turn-end trigger reads this turn's plays before Cleanup resets them; an integrity bonus that ends at Cleanup destroys a host whose damage now reaches its integrity (row 29); the lock keeps add-ons exhausted and readies the rest; the next-transient discount shows in the price, is used by the next play and is gone next turn. Commit.

### Step 3. The cards as data

1. Write `ethos.py` (`CARDS`, a tuple of `Card`, importing only from `src.engine.clankers_core`) and add it to `DATA_MODULES`.
2. In `tests/test_clankers_core.py`: the census count `48` (`:603`) becomes 82. `every_card_deck` (`:705-712`) keeps CLK-3's FORGE deck: it takes the cards of `common` and `forge` only, so its 47 + 13 stays 60.
3. A scratch numbers check, as CLK-3's (`scratchpad/hd/w3/CLK-3/numbers_check.py`): every number of the 34 records (cost, power, integrity, slots, bonuses, slot cost, Core integrity, armor) equals the old definition's. Commit.

### Step 4. A behavior test per card, registered for the wiki

In `tests/cards/clankers/test_clankers_cards_ethos_*.py`, one or more tests per card of "The cards", each decorated with `card_test("src.cards.clankers.CLAN.data.ethos", "<name>", text_sha="<sha256 of its rendered text>")` and `covers(...)` for every sentence, the effect wrapped in `play(Probe(state))`, as CLK-3's files do. Each drives the card as a player would, through `apply`: play it, attach it, attack with its host, let it be destroyed, activate it, answer its choice (a play window may hold the play and the `choose` that finishes it). Assert what the floor cannot see: the price, the power, the lock, the order a scry left, the compute gained. Then CLK-3's census test passes with 82 cards. Commit.

### Step 5. The fuzz, the draw census, the clone and determinism

1. **Fuzz.** Let `play_random` take each seat's Core (CLK-3's calls keep FORGE-Δ). Add, beside CLK-3's 400 games and unchanged in them: 200 games of the `CLAN_ethos` mirror (ETHOS-7 both), 200 of `CLAN_ethos` against `CLAN_forge` (ETHOS-7 against FORGE-Δ), and 200 of an ETHOS every-card mirror (the 32 non-Core cards of `ethos.py` once, and 28 cards that carry and feed them, built in the test; SUBROUTINE-α as seat 1's Core, ETHOS-7 as seat 2's). Every invariant of `invariant_faults` holds after every apply, plus: a waiting choice belongs to a seat that has at least one enabled `choose` action; a waiting trigger's source is a known object. Every game ends within 5,000 actions. Mark the 600-game test `slow` and keep an unmarked version of 10 games per deck pair.
2. **Fire and draw census.** Over the 600 games: every card of `ethos.py` with an effect fires (CLK-3's `fired_cards`, with row 35's events), except a card the test's `NEVER_FIRES` names with its reason (a guess: Cooldown Harness, which needs Containment Lance's lock on its own seat). The row's proof: for each ETHOS card that draws (Heuristic Loop, Subroutine Cascade, Decoder Spike, Heuristic Layer, Loop Engine, Recursive Observatory, Heuristic Sentry, Memory Blade, Recursive Tape, Soft-Cycle Ridge), the cards it drew, summed from its `draw` events, is above 0. Count the choices asked, by kind.
3. **Clone.** At turns 4, 8 and 12 of a seeded `CLAN_ethos` mirror, and once at a waiting choice: CLK-3's four checks (`:849-872`). The clone at turn 8 under 15 ms (PLAN §1.3).
4. **Determinism.** CLK-3's two-subprocess replay (`:875-900`) on a seeded `CLAN_ethos` mirror gives the same log and digest under `PYTHONHASHSEED=1` and `2`; the same game plays to its end with the global `random` patched to raise (`:903-911`). Commit.

## Open items

Reproduce each on the old engine at your base first and keep the command and its output. The core is new, so "fails at the base" means the old engine's reproduction; the core's test must pass at your head, and proof 3 shows the main tests bite.

1. **ETHOS-7's discount is not counted when a play is checked** (`wave-2/reports/PUZ-clk.md`, "Breaks met that belong to another unit" item 1: the ETHOS half of PLAN §4.9 item 76, which CLK-3 proved on a test-only card). Base, measured for this brief (`PYTHONPATH=. python3 scratchpad/hd/w4/_plan/clk4/probe_old.py`, output `probe_old.out` beside it): with 1 compute, `clankers.play_refusal` for Heuristic Loop under ETHOS-7 says "Costs 2 compute, you have 1". Core: ETHOS-7's behavior test; with 1 compute Heuristic Loop is enabled at 1, and a second Heuristic Loop that turn costs 2.
2. **The ETHOS draw engine draws nothing** (`clankers.md` §2 item 7, §5 item 11; PLAN §3.1, "play triggers do nothing"). Base, from the same probe: Heuristic Loop played with 5 compute takes the hand from 8 to 7 and returns `['CLANKERS_COMPUTE_SPEND', 'DRAW']` (the DRAW is returned, not applied); Subroutine Cascade the same; with Decoder Spike, then Heuristic Layer, on the floor, playing Patch takes the hand from 8 to 7 (no draw); Heuristic Sentry played takes the hand from 8 to 7 and puts nothing in the scrap heap. The phase and turn-end triggers (Loop Engine, Recursive Observatory, Compute Trickle, Cooldown Harness, SUBROUTINE-α) reach card code on the old engine only through a pipeline (`ClankersTurnManager._emit`, `clankers_turn.py:381-391`), which the tournament driver does not wire (`scripts/play/clankers_tournament.py:199`); not measured for this brief, so report what you find if you run one. Core: each card's behavior test and step 5's draw census.
3. **Targeted ETHOS transients take no target** (`clankers.play.md` break 7; `clankers.md` §3 item 5). The old resolvers fall back to a default when no target is sent: Patch heals the most damaged chassis (`clan_ethos.py:1783-1802`), Garbage Collector takes the first transient in the heap (`:1621-1622`), Reroute Power takes your first armed chassis and the opposing Core (`:1517-1542`), Scrap Salvo hits the opposing Core (`clan_bulwark.py:1781-1785`). Base: play each with no target on the old engine and show the default it took. Core: each is offered once per legal target (or pair), and is a disabled play with the reason when there is none.
4. **The old engine chooses for the player** (row 23's right column). Base: SUBROUTINE-α's and Heuristic Sentry's resolvers scrap the first card in hand; show it with one direct call each, as the probe does for Heuristic Sentry. Core: the choice tests of step 1 and each card's test.
5. **Containment Lance's lock, once set, readies nothing at all** (row 30). The flag is set only by the host-attack trigger, which the reader's note lists among the events the old engine never passes to cards (`clankers.md` §5 item 11). Base: show `ClankersTurnManager._phase_boot` (`clankers_turn.py:523`) leaving a tapped chassis tapped on a state whose `clankers_clan_ethos_skip_ready_next_boot` flag you set by hand, if you can build one; otherwise quote `:539-562`. Core: row 30's test.

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **The core and the cards.** `python3 -m pytest -q -p no:cacheprovider tests/test_clankers_core.py tests/test_clankers_core_ethos.py tests/cards/clankers/` passes, run twice with the same outcomes.
2. **The open items.** Each reproduction at the base (command and output) and its core test passing at your head, by test id.
3. **The tests bite.** Each of these planted faults, made in a scratch edit of the core, fails the named tests; then `git checkout -- src/engine/clankers_core.py` and they pass. Paste both runs. (a) The play-a-transient moment queues nothing: Decoder Spike's, Heuristic Layer's and Subroutine Core's tests fail. (b) `_price` skips the Core: ETHOS-7's test fails. (c) The end-of-turn step runs after Cleanup's reset: Reticulate's test fails. (d) A Transient's draw is dropped: Heuristic Loop's test fails, and so does its verb floor.
4. **FORGE plays as before.** Step 0's FORGE script at your head writes a file identical to `forge.base.json` (`cmp` prints nothing). If you add a field to an event kind CLK-3 writes, compare with that field removed and name it; the chosen and offered action ids must match exactly. CLK-3's 400-game fuzz still passes with `NEVER_FIRES` empty for its cards.
5. **The census.** The census test passes with 82 cards; paste the list of the 34 ETHOS cards with each one's test ids. Then a planted fault (one word of one ETHOS card's rendered text changed in a throwaway run) and the fault the census names.
6. **The fuzz and the draw census**: per deck pair, the games, turns and actions (median and maximum), draws, wall time; the fire count per ETHOS card, the cards drawn per draw card, the choices asked by kind, and each `NEVER_FIRES` entry with its reason. Also the mean number of cards drawn by effects per `CLAN_ethos` game.
7. **The clone and determinism**: the clone times and checks, and the two subprocess runs' final digests.
8. **The rendered text.** A table, one row per card of "The cards", of the old printed text and the core's rendered text (from a scratch script over `CLAN_CARDS` and your data), with a reason for every row where they differ, as CLK-3's report gives (`wave-3/reports/CLK-3.md` proof 7).
9. **Structure.** CLK-3's structure tests (`tests/test_clankers_core.py:680-692`) pass over `ethos.py`: no callable, no text field, no forbidden import, no duplicate name.
10. **The suite's own checks.** `python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_mtg_keywords_apply_once.py tests/test_eventtype_references.py` passes. `scripts/ci_quick.sh --base <wave-4 base> clankers` passes (if it escalates to a full run, `suite_diff` is the proof, PLAN §4.2). `python3 -c "import src.server.main"` exits 0. `ruff check --select F --output-format concise` on each Python file you changed or added reports nothing new.
11. **Nothing else moved.** Step 0's test list gives the same outcomes at your head. `git diff --stat <base> HEAD` lists only the files under "Files you own".
12. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The run's prompt names the base files. Every difference must be a new id of yours, passed (or skipped for a `slow` mark if the run skips them); any other changed id is named with its cause, after two reruns at the base and two at your head (one that changes between runs of one commit is flaky and does not count). CLK-3's ids keep their names and pass; two of them have new bodies (the census count and the every-card deck), which the report names.

## What must not change

- Every file outside "Files you own"; every existing test's outcome; every FORGE and common card's rendered text and `text_sha`.
- How FORGE plays on the core (proof 4).
- The old engine, the server, what a player sees, the puzzle file and its marks.

## Recordings

None changes: this unit edits no code the server or the recorder runs. `test_client_state_matches_recording[clankers]` must have the same outcome as at the base.

## Scope against the plan

Where this brief and the plan's row differ, and why:

- **Scrap Salvo is ported here**, in `ethos.py`, though its old definition is in the BULWARK file: `CLAN_ethos` holds 3 of its 4 copies, and the row's proof needs the ETHOS deck whole on the core. CLK-6 must not port it again.
- **The `choice` decision and the waiting triggers in the state are built here.** The row names the turn-end trigger and Reticulate; scry, Memory Blade's "may", the two "may scrap a card from your hand" and the two picks need a decision asked while an effect resolves, which PLAN §1.3 lists as `choice`. It is in `clankers_core.py`, which this unit owns.
- **Self-Mobile is built here** for Cipher Rotor, as CLK-3 built armor for FORGE; CLK-5 reuses it.
- **The ETHOS cards in no deck are ported** (SUBROUTINE-α, Subroutine Driver, Cipher Rotor, Subroutine Dampener, Recursive Tape, Soft-Cycle Ridge, Cooldown Harness, Patient Frame), as CLK-3 ported FORGE's: CLK-12 places or cuts them.
- **"Tests"** is read as `tests/test_clankers_core.py`, `tests/cards/clankers/core_setup.py` and two new places, `tests/test_clankers_core_ethos.py` and `tests/cards/clankers/test_clankers_cards_ethos_*.py`.
- **Added proofs:** FORGE plays as before (step 1 changes how the core resolves), the planted faults, the rendered-text table.

## Later units

- **CLK-5** (MIRTH): Self-Mobile exists (row 26). One of MIRTH's two "Affection.exe" cards must be renamed (CLK-3).
- **CLK-6** (BULWARK): Containment Lattice, Logic Buffer and Soft-Cycle Ridge use CLK-3's automatic armor; CLK-6's decision on armor's "may" applies to them too. Scrap Salvo is already ported.
- **CLK-B1** (the port): map `Pending` kind `choice` to the port's `choice`, and `choose` actions field for field. `to_json` (its `facts`) now holds the waiting triggers and the waiting choice. Its `view` must hide a scry's seen cards from the other seat, and its `redeal` must keep on top, in order, the cards a seat put back after a scry, since that seat has seen them (PLAN §1.3, `redeal`: "a revealed card stays where it is").
- **CLK-7** (the server): a choice can be asked of the seat whose turn it is not, as blocks are; the Ultra prompt's lines on end-of-turn triggers and Reticulate are written from this core.
- **CLK-8** (the client): a choice is drawn from the `choose` actions' labels.
- **CLK-11** (the wiki): glossary entries for Reticulate, Self-Mobile and scry, from `reminder_text`.

## Rules every wave-4 unit follows

- **Base.** The wave-4 base commit the coordinator names. Work in the worktree the run's prompt gives you; this unit needs `src`, `tests`, `docs` and `scripts` in its sparse checkout.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-4 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`. `git checkout -- <file>` only to restore a file after a planted-fault run.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process.
- **Bugs.** A real bug you find in the old engine that this brief does not name: reproduce it, make sure the core gets it right with a test, and list it in your report. Do not fix the old engine.
- **suite_diff on one machine** (decided by the wave-4 checker). The wave's base files, `hd/base4/base.xml` and `hd/base4/base_direct.txt` in the run's scratch folder, were made at `aeefe21f6` on the Linux suite box by the coordinator's `hd/remote_suite.sh` (pytest's last line: `253 failed, 15612 passed, 216 skipped, 162 xfailed`). Make your head's files the same way, after your last commit: `SUITE_TOOLS=<scratch>/hd/base4 <scratch>/hd/remote_suite.sh <your worktree> <your scratch folder> after` writes `after.xml` and `after_direct.txt` from your committed HEAD at low priority on the box, off this Mac. Then run `python3 scripts/safety/suite_diff.py` on the two. Compare a Linux run only with a Linux run, and a Mac run only with a Mac run (a rerun of a differing id at the base and at your head is two Mac runs). Write no host name into the repository.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, XML and outputs in your scratch folder (`scratchpad/hd/w4/CLK-4/`; the run's prompt gives its full path), outside the repository.

## Return

- The commit hashes in order, one line each, with the step each one is.
- Files changed or added, with lines added and removed.
- The data shapes as built: the waiting triggers, the waiting choice, the `choose` action, and every verb, moment, condition and keyword added, with the cards that use each.
- Each proof: the command and the last lines of its output.
- Each open item's reproduction at the base, and its core test id passing at your head.
- The planted-fault runs of proof 3, failing and restored.
- The rendered-text table of proof 8, with a reason for every difference.
- The fuzz numbers, the fire count per card, the cards drawn per draw card, the choices asked by kind, `NEVER_FIRES` with reasons, the clone times, and the time per `apply` (mean and p95 over the fuzz).
- Each rule of "The rules the core adds" and each card of "The cards" that you built otherwise than written, and why.
- Every old-engine fault you met that this brief does not name, one line each, with the command that shows it.
- Breaks for others, one line each (CLK-5, CLK-6, CLK-B1, CLK-7, CLK-8, CLK-11 at least, as "Later units" names them).
- What this brief asked that you did not do, and why.
