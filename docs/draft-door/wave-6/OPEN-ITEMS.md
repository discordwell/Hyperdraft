# Wave 6: what is still open after the landing

Written 2026-12-19 by the wave's last seat. Sources: `docs/draft-door/wave-6/reports/INTEGRATION.md` (both
integrations' "Breaks for others", the closing, and "After the verifier"), the 21 unit reports and their records
(not done, breaks for others, the verifiers' open findings), the closer's report and the verifier's. An item that a
row of PLAN §4.6 or §4.7 for wave 7 or later already names is left out; where a row names part of an item, the line
keeps only the part it lacks. Each line gives, in brackets, the owner the finder suggested, and ends with the unit
or seat that found it. "(A player meets it)" marks a break a person meets in a served game.

## Where things stand

`hd-bots` is at `014323451`: wave 6, fast-forwarded from `hd-w6-all` and pushed. Nothing is deployed. All 21 units
merged; only Cats was swapped. The whole suite at `8db82f708` (the last commit to change a test or the source), on the
Linux machine the verifier and the last seat used: `250 failed, 21238 passed, 212 skipped, 153 xfailed`. That is that
machine's base's 251 failures less Magic's fork id, which its base run read under load; against the suite box's base
the one more failure is `test_auto_repair`, which fails at the base on both machines today. The client type-checks,
its 992 tests pass, and it builds. Of the verifier's five findings, four are fixed with regression tests (the Cats
introduction's ink, Stamping Destruction's "face-up", the SCP sheet's discard, a person's Yu-Gi-Oh! battle damage
line), and `test_auto_repair` waits on the coordinator (below).

## Cats

PLAN's waves 7 and later hold no Cats unit but BROWSER-cats, so every line here waits for the coordinator to place it.

- (A player meets it) [FE-5 or the coordinator: the kit] `useFirstMatchIntro` records the introduction as shown as
  soon as it is open, though `CatsScreen` never draws it over a finished match: a browser whose first Cats page is a
  finished match never sees it. (CATS-9)
- (A player meets it) [the next Cats board unit] Hovering a glossary term on a face with rules text shows the term's
  tip and the face's rules tip at once. (the closing)
- [the Cats track: a card unit] Three retuned Moods copy another Mood's test: The Quiet Interrogation (common) is a
  strictly better Aggressive Loafing (rare); Sudden Suspicion and The Inscrutable Stare are strictly worse copies of
  The Dignified Sulk and Sitting In The Box. Give the worse two an effect of their own or cut them and refill, look
  again at Aggressive Loafing, and measure as CATS-10 did. (CATS-10's verifier)
- [the next owner of `cats_core.py`] `_pile_points` writes the scoring numbers as literals, so the wiki measures them
  from `score`. (CATS-9, CATS-10)
- [the wiki's owner] The glossary keeps "Printed under Sneaky", which no served card prints now. (CATS-10)
- [the next Cats board unit] Put the terms into the inspector's `keywords`, delete `Tip`, and keep the log's ground
  from covering its brown panel class. (FE-5)
- [any Cats retune] The wiki names 33 proof ids in `tests/test_cats_core.py`: do not rename them. A retune that cuts
  Duchess Velvet, Whispertoes, Karen the Dignified Calico or Sunbeam, or every card with "if behind", "As Counter:" or
  "pile cards", swaps in a served card of the same shape. (CATS-9)

## SCP

- (A player meets it) [an SCP swap unit, which no row of wave 7 or later holds] The served SCP bot is still the legacy
  one. SCP-8's bar is not met: criterion 3a for the Foundation reads 0.853 [0.831, 0.875] over 1,000 held-out pairs
  against 0.95, and 3b reads 0.535 [0.503, 0.569]. So Part C waits: a `Bot` per seat off the event loop, and the
  legacy bot, `scripts/play/scp_tournament.py`, the registry's legacy rungs, `scp_turn.py`'s AI path,
  `tests/ai/core/test_bench.py`'s SCP-legacy lines and `pending_choice_helpers.py:39`'s `scp_ai_handler` deleted.
  (SCP-8)
- [the SCP swap unit] No candidate met 3a for the Foundation in step 10. A threat that does not see face-down cards
  (SCP-7's candidate (a)) was not built, and the merger was not proved against a 4-pair `bench.run` JSON. (SCP-8)
- [SCP-10] Against random over 1,000 pairs the Foundation lost 67 games by liberation and 57 by collapse, and drew 22
  at the cap. Site-19 Containment and Sentry Aggro stage nothing against a rig of every breaker type. (SCP-8)
- [SCP-9] `docs/design/scp_rules.md:293` and `:392` name `scripts/play/scp_tournament.py`. The rules sheet beyond
  its Goal lines still speaks to a Foundation person. (SCP-8)
- (A player meets it) [no unit: `bot_game.py`'s shared helpers] An SCP bot game's lobby blurb reads "Scp Site19
  Containment" (`_format_deck_blurb`, `_pretty_deck_name`). (SCP-8)

## Hearthstone

- [HS-12] A silenced minion bounced into a full hand is burned to the graveyard, the hand stays at 10, and its card
  reads printed again there. (HS-7b)
- [HS-12] Cabal Shadow Priest's `GAIN_CONTROL` has no duration, and the turn manager never reads
  `_restore_controller_eot`: the served card's steal is permanent only by accident, and Shadow Madness (unserved)
  never ends. (HS-7b; placed by the closing)
- [HS-10] The board wraps hand cards, minions, the hero and the Hero Power in `DisabledReason`, which adds a second
  tab stop beside the face's `role=button`. The hero portrait's native `title="Health"` and `title="Armor"` can show
  beside a reason. (HS-8, FE-5)
- [HS-11] Frierenrift is the weak spot: Hard against Regular reads 0.573 [0.510, 0.635], and no feature values
  attunes or shards. The chance rule marks 193 of 374 actions that were deterministic in 8 worlds. The weights are
  hand-set. Hard against random-legal ran 20 pairs, which reach only Vanilla pairings. Riftclash's Hard turn p95 of
  2.45 s is within a third of 3 s and wants a reading on the reference machine. (HS-9)
- [HS-13] `src/server/modes/hs.py`'s `_moves` and the port's `_disabled` compute the same refusals, so the swap can
  read the port's. `scripts/play/hearthstone_codex_match.py` awaits the turn manager's private step coroutines. The
  legacy bot attacks from an attacker list built before the round, so a minion taken mid-round (seed 109) is sent and
  refused "Not your turn". (HS-9, HS-7b)
- [no unit: `src/engine/game.py`] A synchronous `Game.attune_card` would replace the port's `run_sync` of a coroutine
  that awaits nothing. (HS-9)
- [no unit: `src/engine/queries.py`] Each `has_ability` call builds a probe event with a uuid and scans every
  interceptor. The elusive check raised live-query scans from 5,427 to 7,429 over 118 bot turn starts. (HS-7b)
- [whoever serves them] Faceless Manipulator's copy of a silenced minion stays blank, and it picks its target at
  random. Redemption's resummon is printed only when the Silence's restore ran first (timestamp order). Both are
  unserved. (HS-7b)

## Pokémon

- [PKM-9] `Bot` has no `take_turn`, so seating it needs the bot's turn driven through `PORT` decisions inside
  `_run_ai_turn`. `scripts/play/pokemon_codex_match.py:179-227` is a second copy of the turn's steps, which
  `PokemonTurnManager.begin_turn()`/`end_turn()` and `port.settle` replace. (PKM-8)
- [PKM-9, PKM-10] Water wins about nine games in ten whoever pilots it (41-48 of 48 in four of five readings), so
  paired shares sit near 0.5. Hard against legacy read 0.583 [0.521, 0.667] on run seed 101 and 0.646 [0.562, 0.750]
  on held-out run seed 977, 24 pairs each, so criterion 1's 0.60 needs the discordant-deals reading or a retune. A
  pair costs 46-70 s of CPU on the suite box, so 3a's 1,000 held-out pairs take about 13 CPU-hours. (PKM-8, the
  verifier)
- [PKM-9] The legal list's trial forks are about a quarter of a Hard plan. Caching them per position, or reading a
  public pick without a fork, is the cheapest saving. (PKM-8)
- [the next holder of `src/engine/pokemon_legal_actions.py`] `legal_pokemon_actions` (`:480`, `:482`) and
  `visible_pokemon_packet` (`:737`, `:777`) sort same-named cards by `(name, id)` with `uuid4` ids, so the puzzle
  loader's and the Codex referee's lists move between processes. `pokemon_status.py:89` walks a set whose order moves
  with `PYTHONHASHSEED`. (PKM-8)
- [the holder of `tests/test_pokemon_checkup_log.py`] It awaits `turns._run_draw_phase()`. Calling
  `_draw_for_turn()` lets the coroutine wrapper in `pokemon_turn.py` go. (PKM-8)
- [the next Pokémon board unit] Put the terms into `pkmInspectorCard`'s `keywords` and delete `Tip`. (FE-5)
- [no owner] `frontend/src/components/pokemon-gatherer/PKMCardDisplay.tsx:7`'s comment names the deleted
  `PKMCardDetailPanel`. (PKM-7)

## Yu-Gi-Oh!

- (A player meets it on a stale board only) [YGO-8, which holds `yugioh_turn.py` in wave 7] A request that names a
  target the card does not take is refused "{card} can't target that." even when nothing on the board qualifies, so
  Brain Control and Snatch Steal with a full Monster Zone do not say that room is the problem. Through the board a
  person reads "Pick {what}." instead, which names it, since the board sends no target when the server lists none.
  Saying "Pick {what}." whenever no legal pick exists would rewrite nine of YGO-7's expectations. (the wave-6
  verifier)
- [YGO-8, YGO-9] A trap that answers an attack (Mirror Force, Solemn Judgment, Magic Cylinder, Sakuretsu Armor,
  Dimensional Prison, Bottomless Trap Hole) can be activated on its owner's own turn wherever a target is legal, and
  Mirror Force and Solemn Judgment with no target at all. (YGO-7)
- [YGO-9] Tribe-Infecting Virus's declared Type and Armed Dragon LV5's destroyed monster stay the card's pick.
  Stamping Destruction burns the opponent, not the destroyed card's controller. Call of the Haunted is not destroyed
  when its monster is. (YGO-14)
- [YGO-8] `_effect_ready` in `src/server/modes/ygo.py` is the server's copy of the engine's monster-effect check;
  replace it with `legal_actions` and `apply`. (YGO-6, YGO-7)
- [YGO-12, or the next owner of the card files] Black Luster Soldier - Envoy of the Beginning's name has 7 words, so
  reasons that carry a name run to 11-12 words. (YGO-7)
- [YGO-11, YGO-10] The legacy bot aims Snatch Steal (2,550 refusals in 256 games) and Sword of Dark Destruction
  (2,238) at its own best monster, and casts Stamping Destruction (632) without a Dragon. Its 20-ask valve stalls rose
  from 24 to 302. AI-dead: Armed Dragon LV5 and LV7, Tribe-Infecting Virus, Brain Control, Enemy Controller, Call of
  the Haunted, Interdimensional Matter Transporter, Snatch Steal. (YGO-14)
- [the recorder's next owner] `_ygo_move` sends only `YGO_ACTIVATE_SPELL` among the activations, so the recording
  never plays the trap and monster-effect activations the list now holds. YGO-5's `targets[0]` patch is still not
  applied. (YGO-7)
- [the next owner of `src/engine/yugioh_helpers.py`] Helpers written in `ygo_starter.py` belong in
  `yugioh_helpers.py` (YGO-14's report lists 14). `make_ygo_equip_boost` keeps boosting after its Equip leaves the
  field: no served card uses it, but the Beyond Kamigawa equips do. (YGO-14)
- [no unit: `src/server/models.py`, `frontend/src/types/game.ts`] `extra_deck_sizes` (`models.py:521`,
  `game.ts:445`) has no reader in the client; `modes/ygo.py` still fills it. (YGO-6)
- [no unit] `tests/test_yugioh.py::test_ai_battle_phase_logging` calls `_run_battle_phase`, which is kept only for
  it. (YGO-7)

## Magic

- (A player meets it) [MTG-13] The engine offers the active player a land play in a main phase while a spell is on
  the stack (CR 305.1): with Shock on the stack, the lands offered are `['Play Forest']`. (MTG-11)
- [MTG-13, the cast path in `priority.py`, or the card files' next owner] Target ids a caller supplies stay raw
  strings on the stack item. Burst Lightning, Maelstrom Pulse, Shoot the Sheriff and Negate (served) raise on a string
  target. The served paths hand `Target` objects (the cast's own target choice, the port), but the Magic card kit's
  `Table.cast` (`tests/cards/mtg/mtg_card_kit.py`) passes strings. (MTG-21)
- [MTG-13: `src/engine/stack.py`] `StackManager.cast_spell` puts no `target_requirements` on a cast spell's item, so
  the stack never counters a spell for want of a legal target (CR 608.2b). A permanent spell's resolution
  `ZONE_CHANGE` names no `was_cast` (Geological Appraiser, unserved). Accumulate Wisdom's move to the hand names no
  `from_zone`. (MTG-21, MTG-11)
- [MTG-12] Step 11's runs: 72 pairs of Hard against legacy and 36 each against random and against Regular, at about
  24-39 s of CPU a game. The port's CAPPED counts and `CAPS` are not measured on full runs (a 78-turn cap draw was
  seen). `mtg-stays-untapped-on-own-turn` fails at Hard (0 of 5: it casts Quantum Riddler) and
  `mtg-burns-the-blocker-not-the-face` at Regular. The `held` and `hand` weights are hand-set. A whole turn's p95
  reads 2.93 s on run seed 101, 2% under §1.4's 3 s. (MTG-11)
- [MTG-12] `PORT.redeal` must move `face_down` with the exile slots (Doomsday); then the strict xfail
  `tests/test_mtg_engine_rules_w6.py::test_a_fork_redealt_for_one_seat_keeps_the_other_seats_exile_face_down` is
  deleted. (MTG-21)
- [MTG-12 and the coordinator] An all-legacy game's `registry.digest` moves with `PYTHONHASHSEED`, and
  `src/ai/mtg/registry.py:201`'s legacy driver still calls `meter.call(k)` with the seat only, so the legacy rung's
  whole turn has no reading of its own. (MTG-11, CORE-4)
- [whoever serves them] LCI explore cards (unserved) emit an `EXPLORE` that no handler carries out;
  `interceptor_helpers.explore` now exists for any caller. (MTG-21)

## Clankers

- [CLK-7] Ask the new choices of the seat whose card asks: Containment Whip's `may_exhaust` at the attack confirm;
  `ready_add_on` for Repair Subroutine with 3 or more exhausted, Bastion Frame, Workshop Wrench, Ready-Up Engineer and
  Workshop Sprinkler; Auxiliary Bench's `attach_part`. Write log lines for `attack_tax`, `extra_tick`, `integrity`, a
  Boot compute event with its card, prevent by `host_shield` and the new verbs' effect events. Disabled attacks carry
  reasons, and the bot-versus-bot loop must skip them. (CLK-6)
- [CLK-B2] BULWARK is in the registry (16 pairings). The combat model does not know the host-blocks triggers, the
  combat prevention, Riot Plating's 1 back, the attack tax, "can't attack", the Mortars' Core damage or Whip's +1, and
  armor's `loss` is 0 for every card. The port's chance list and `combat_skipped` miss Spotter Rig's and Foreman's
  Watch's draws and Burnout Cannon's scrap of the opponent's top card. (CLK-6)
- [CLK-8] Draw disabled attacks with their reasons and the taxed label ("Attack with X, paying N compute"), and the
  Whip, Repair Subroutine and Bastion Frame choices from their `choose` labels. (CLK-6)
- [CLK-9] Art and faces for BULWARK's 31 cards, with armor N on the face (Reactive Shielding 3, Riot Plating 2,
  Bunker Cradle 4, Containment Lining 2). (CLK-6)
- [CLK-11] Rows 51-70 are in `clankers_core.py`'s module docstring, with rows 34 and 39 restated. (CLK-6)
- [CLK-12] Containment Pike, Workshop Wrench, Shared Bus, Public Telemetry and Auxiliary Bench are ported and in no
  deck. No bot has tested BULWARK's strength under row 51. Burnout Protocol was played 6 times in 1,000 random games,
  since the deathclock starts late. (CLK-6)

## Depths

- [DEP-11] The threat (DEP-10's step 5.2) leaves out the damage the other seat's hand can deal with its next turn's
  charges; it is that seat's best volley only. (DEP-10's verifier; placed by the closing)
- [DEP-11] All 12 of Hard's losses in criterion 1 were draws from an empty library while ahead (the library weight is
  too low), and the dear finishers (Black Demon X-7, Yamamoto, Hiryu, Pack Leader U-99) are rarely or never played.
  (DEP-10)
- [DEP-11] `src/cards/depths/submarine_fleet/decks.py:181`'s comment still calls Skipjack Drone a "2/1 with
  sink-spawn-Drone death trigger"; it now offers a 1/1 Drone for {1T}. (DEP-10)
- [DEP-11 or the census owner] Frogman Squad's "{1S}: tap target Vessel." emits `TAP_TARGET`, which no engine
  handler applies (unserved), and it is missing from `test_depths_card_census.py`'s `UNDONE`. (DEP-10)
- [DEP-12] The manual's combat facts: shots resolve one at a time in declaration order, and a shot at a Vessel
  already sunk does nothing; an intercepted attacker and its interceptor both fire, the interceptor even when the shot
  sinks it; only a Crew or a Weapon attaches, to your own Vessel that is not the Flagship; Skipjack Drone's "Pay 1T:
  1/1 Drone?" offer, unanswered, pays nothing. (DEP-10)
- [DEP-11] `tests/ai/depths/test_port.py` checks every 4th decision of its 20 `ENGINE_PORT` games, because checking
  every one took 300 s. (DEP-10)

## Finance

- (A player meets it) [the owner of `src/cards/finance`] The FINM burn and removal Orders ("Deal N damage to a
  hostile Trader", "Liquidate a small/medium hostile Trader": All-In Proxy Fight, Coupon Reserve Drain, Hedge Stop Loss
  and seven more) take any Trader sent as their target, the caster's own included. (FIN-9)
- [FIN-10, FIN-12, the owner of `src/cards/finance`] Vega Spike and Gamma Hedge read their target only from the play
  and never ask for it (Gamma Hedge reads `targets[0][0]`), so through `finance_actions`' plays, which carry no
  target, both do nothing, and Derivatives' Leverage pumps are dead for every bot. (FIN-9)
- [the next owner of `finance_combat.py`] The pipeline liquidates a Trader the moment its damage reaches toughness,
  not after all fights as the docstring says, so Latency Arbitrageur's "attacks alone" extra fires after other
  attackers die earlier in the same combat. Block Trade Sweep's "Defense Rating 3 or less" reads printed toughness.
  (FIN-9)
- [FIN-10] Seat `src.ai.finance.bot.Bot(seat, tier, rng)` with `PORT`, and wire `wall_ceiling_s` through
  `PlannerBot`'s `clock`. `modes/finance.py:158-162` is false now, and `_LINES` has no `ACTIVATE` entry. `PORT.apply`
  answers the other seat's forced Pass-only windows and blocker-less blocks after the bot's action, so pass
  `forced=False` where the server must still ask a person those. (FIN-9)
- [FIN-10] On tuning seeds Hard is 0.890 against random-legal (3a needs 0.95 on 1,000 held-out pairs) and 0.550
  [0.500, 0.600] against Regular. Hard Quant loses long games to random FINM decks. The effect table values a card
  only within its own turn, so Coupon Assets and Leverage pumps look worthless. (FIN-9)
- [FIN-10, PUZ-fin] `finance-swing-wide-into-one-blocker`'s `why` does not count Risk Manager dying to the lone 5/1,
  which is criterion 4's one play_well miss. The puzzle prelude's Quote Stuffing Burst step names a target the engine's
  play list does not carry. (FIN-9)
- [FIN-12] `known_lists` gives the true deck lists. If the picker hides the bot's deck, the redeal needs a belief like
  SCP-7's. (FIN-9)
- [the next Finance board unit] Delete `Apart`. (FE-5)

## Minecraft

- (A player meets it) [no owner named; PKM-7 held `mode_adapter.py` in wave 6] A served Minecraft match always gives
  turn 1 to the person, the seat added first: `MinecraftModeAdapter` keeps the default `shuffle_turn_order`, and there
  is no coin (six served matches, seeds 1 to 6). (MC-9)
- [MC-10, MC-11 or MC-12, whichever moves the legacy bot's attack onto `apply`] An avatar that its own attack trigger
  takes to 0 respawns at a Bed that the same attack destroys: the legacy bot checks avatar deaths between its attack
  triggers and the block (`minecraft_adapter.py:321-322`). (MC-9)
- [MC-10] Siege destroys only the Block the attack hit, and only on an unblocked attack. The avatar's attack takes
  Siege, Infect, Aerial and Climb from its weapon and armor. The combat model must follow both. (MC-6)
- [MC-8] Tokens named after a printed card whose maker prints no keyword (Sculk Crawler, Enderling, Shulker Guard,
  Breeze, Piglin Scout, Bastion Brute, Sculk Wisp, Piston Drone) stay stats-only tokens. Design call 5 would make each
  one its card's copy, which changes play in five starter decks. (MC-6)
- [MC-7, MC-15] Phyrexian Sword's Infect puts 5 oil counters on the defender from one avatar hit into an open column,
  which is a loss (unserved). (MC-6)
- [MC-13] The board's `canBlockMob` and its Aerial check in `blockersForAttacker` remain, and can read the block
  offers instead. A Creeper Ambush token now carries the Creeper's text and `mc_cost` in the client state. (MC-9, MC-6)
- [MC-11] `apply(end)` writes no End Turn event, so an all-legacy registry game is the game `run_turn` plays only
  without it. The full-grid reason stays the engine's "Grid cell is occupied". (MC-9)
- [no owner] `tests/test_minecraft_interceptors.py`'s Creeper Ambush comment still speaks of a targeting fallback
  that no longer exists. (MC-6)

## The kit and the shared client

- (A player meets it) [no unit: the server side of the four modes] After a concede, a reload in Magic, Hearthstone,
  Pokémon or Yu-Gi-Oh! shows the game's own end with no cause: the server sends `conceded` only for Depths and
  Finance. (FE-5)
- (A player may meet it) [the BROWSER passes] In Hearthstone, Pokémon, Magic and Yu-Gi-Oh! the game's own end may
  show for a moment before the conceded `EndScreen`, since `match.py:1404-1406` pushes the final state before it
  answers the concede. The fix draws the conceded end while `concede.pending` and `is_game_over` are both true.
  (FE-5)
- [no unit: `components/brand/GameViewLayout.tsx`] The header is 57px while the body's min-height is
  `calc(100vh - 3.5rem)`, so every game view is 1px taller than the window. (YGO-6)
- [no unit: `components/brand/index.ts`] It does not re-export `LeaveMatchDialog`; the views import it from
  `GameViewLayout.tsx`. (FE-5)
- [any later board] `KeywordTip` rechecks for a control after each of its own renders. A board that sets a control's
  role around a memoised subtree must re-render that subtree. (FE-5)
- [every later wiki and introduction unit] Keep the game's glossary in `draft/<game>.ts` and have the board import
  it: a `draft/<game>.ts` that imports the board puts the board in the entry chunk. (CATS-9)

## The core (planner, bench, fork)

- [the core; the coordinator assigns] Once a turn's cap of copies is spent, `PlannerBot` plays the first enabled
  action in legal order. Every port must order its list so that this is harmless: SCP works around it with
  `plans.contain_first`, and Depths lists the end of the phase first. (SCP-8, DEP-10)
- [the core] A chance action is scored only in the search world's one outcome, so a line whose first random outcome
  is bad there falls out of the beam and is never replayed (seen with a Sylvanas kill). Replaying the top line per
  first action, or scoring chance children over worlds, would fix it. (HS-9)
- [the core: `bench.py`] `bench._timing` sums only a seat's `main` calls, so a queued attack counts as "other". A
  registry's counting wrapper that holds the run's `Timings` breaks a fork; Finance fixed its own with
  `_Counted.__reduce__`. (FIN-9)
- [the core] The core's `Action` has no field for a cost's choice, so the Energy a Pokémon move discards rides in
  `Action.targets`. (PKM-8)
- [every later swap unit] A swapped game's registry should offer `hard` or `regular` for `/build-decks`' balance
  mode. A seeded served match replays only while no decision reaches the wall ceiling, so a replay test turns the
  ceiling off. (CATS-10)

## Tests and tools

- [T3] `scripts/ci_quick.sh`'s frontend step hard-codes `--maxWorkers=4` and builds into `frontend/dist`. (CATS-9)
- [T3, if it recurs] A whole vitest run at load about 20 once timed out a worker RPC in
  `src/test/corpus/finance.test.tsx`; it passes alone and in a rerun. (HS-8)

## For the coordinator (plan and process; no player meets them)

- **`test_auto_repair` on each suite machine.** `tests/test_auto_repair.py::test_verify_fix_runs_pytest_when_test_exists`
  fails at the base and at the head on the suite box (its system `python3` has no pytest) and on the Linux machine
  the verifier and the last seat ran (no pytest there either, and `/app` exists, so `_verify_fix` runs in `/app` and
  collects nothing). The choices: `_verify_fix` runs `sys.executable` and takes its working folder from the caller,
  which fixes both; install pytest for the system `python3` and keep `/app` off the suite machines; or keep reading
  the id as each machine's own, as both bases now do. `sys.executable` alone fixes the box only. (the closing, the
  wave-6 verifier)
- **Each machine's base.** At `910384974` the Linux machine's base differs from the box's in 13 ids: 11
  `tests/test_build_yard.py` ids skipped → passed (it has node and pnpm), `test_auto_repair` passed → failure (as
  above), and `tests/ai/mtg/test_fork.py::test_a_fork_of_the_core_fixture_at_turn_8_is_cheap` failure under load (a
  fork 1.156 times a deep copy beside two other heavy runs; alone it passes). A head judged on that machine is read
  against its own base, and that fork id alone before it counts. (the wave-6 verifier, the last seat)
- **CORE-4's calibration reading.** The moved calibration's best-of readings did not agree within 2% at nice 10 on the
  Mac (no fast core); the paired medians agree within 1.4%. `REFERENCE_CALIBRATION_MS` is unchanged (§6 ask 14).
  Whether a fast-core reading is needed is still open. (CORE-4, the closing)
- **Where the bar readings go in PLAN §4.13 and §5.** SCP-8: 3a 0.853 [0.831, 0.875] for the Foundation over 1,000
  held-out pairs, 3b 0.535 [0.503, 0.569], so no swap. FIN-9: tuning seeds only, Hard 0.890 against random-legal and
  0.550 [0.500, 0.600] against Regular. DEP-10: criterion 1 only, about 18 CPU-hours of bar runs left. MTG-11: step
  11's runs left. HS-9: Frierenrift 0.573 [0.510, 0.635] against Regular. PKM-8: Hard against legacy 0.583 [0.521,
  0.667] and 0.646 [0.562, 0.750], 24 pairs each. Only Cats was swapped. No bar or reading was changed. (the closing)
- **SCP's swap has no row.** SCP-8's Part C (a `Bot` per seat, the legacy bot and its paths deleted) waits on its bar,
  and no row of wave 7 or later holds it: SCP-9 is the wiki and SCP-10 the rebalance. (SCP-8)
- **Cats has no unit after wave 6** but BROWSER-cats, so the Cats lines above wait to be placed. (CATS-9, CATS-10, FE-5,
  the closing)
- **MC-11's row** still lists "a person's attack asks a defending seat that is not a bot to block", which MC-9 did.
  (MC-9)
- **HS-9's added puzzle.** `hearthstone-attack-before-execute-past-a-damaged-minion` holds PLAN §4.14 item 41, since the
  legacy bot passes `hearthstone-attack-before-execute`. (HS-9)
- **`remote_suite.sh` on the suite box.** Every unit ran label `after`, one worktree and output folder that two units'
  runs share; the box hands new worktrees a YARD-only sparse checkout, so the script as handed out collects no tests
  (each unit ran a copy that sets its own sparse list and label); its ssh stayed open after the box finished, twice.
  The units left their own worktrees, branches and folders on the box, each named in its report. (CORE-4, CORE-5,
  PKM-7, HS-8, HS-7b, HS-9, YGO-14, YGO-6, DEP-10)
- **The record handed to the closer.** The run script writes `JSON.stringify(UNITS).slice(0, 60000)` into the closer's
  prompt, which cut the units record inside YGO-7's, as in wave 5. The script should write the whole record to a file.
  (the closing)

## What only the owner can decide

- **Deploy.** `hd-bots` is pushed and not deployed, and no server was restarted.
- **PLAN §6.** Every ask stands at its default. Only ask 3 (an API key with a spend limit) holds a unit back: H-1
  (W9).
