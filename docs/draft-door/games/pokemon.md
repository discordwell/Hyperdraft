# Pokémon TCG — reader's note (2026-12-12)

Read from the code in branch `hd-bots`. "Measured" means a probe run on this
machine (scripts in the reader's scratch folder, listed at the end). "Inferred"
means read from code but not run. "Guess" means a guess.

## 1. The game in ten lines

1. A turn: draw 1 (the first player skips the draw on game turn 1), then any
   number of main-phase actions (bench Basics, evolve, attach one Energy, play
   Items, one Supporter, one Stadium, retreat once, use Abilities), then at most
   one attack, which ends the turn; a checkup then ticks Poison, Burn, Sleep and
   Paralysis (`src/engine/pokemon_turn.py:130-189`, `pokemon_status.py:108-203`).
2. Won by taking all 6 Prize cards (1 per KO, 2 for an ex), by the opponent
   having to draw from an empty deck, or by the opponent having no Pokémon in
   play (`pokemon_turn.py:756-798`, `pokemon_combat.py:284-404`).
3. Its own mechanic: Energy is attached to one Pokémon and stays; Pokémon evolve
   Basic → Stage 1 → Stage 2 (Rare Candy skips Stage 1); Weakness doubles damage
   and Resistance takes 30 off; Prizes are the score.
4. Cards the Draft door plays: the "SV starter" pool, 41 definitions (21 Pokémon,
   12 Trainers, 8 basic Energy) in `src/cards/pokemon/sv_starter.py`, and two
   60-card decks, Fire and Water, dealt at random (`src/server/routes/match.py:503-526`).
5. A second pool, "Beyond Ravnica" (BRV), has 161 definitions and 10 guild decks
   (`src/cards/pokemon/beyond/ravnica/`, about 10,000 lines with `_helpers.py`).
   No play path reaches it; only scripts, tests and the card browser
   (`/pokemon-gatherer`) do.
6. State: playable end to end against the bot. Two headless hard-vs-hard games
   finished in 16 and 39 turns, both won by Water, 5–1 and 6–1 in KOs (measured).
7. Rules-broken: 13 of the 41 SV cards do less than their text says. All 10
   attack texts with an effect have no code, 3 of 3 Abilities have no code, and
   Judge, Artazon and Choice Belt do nothing (census, measured).
8. The human action path checks almost nothing. A 0-Energy Blastoise ex used
   Twin Cannons and knocked out a Charizard ex. A Paralyzed Pokémon attacked
   (measured, `probe_rules.py`).
9. The player cannot see the bot's turn. Bot actions are never written to the
   game log, and the whole bot turn resolves inside one server request
   (`src/server/modes/pkm.py`, section 6).
10. There is no wiki and no introduction. A 183-word rules sheet behind `?` has
    one false line.

## 2. How it is played well

This is written for the pool as the cards read. Where the engine plays the card
differently today, that is marked **now**.

**What each deck is trying to do.** Both decks run the same 22 Trainers:
4 Nest Ball, 2 Ultra Ball, 2 Rare Candy, 2 Switch, 2 Potion, 1 Super Rod,
3 Professor's Research, 2 Iono, 2 Boss's Orders and 2 Judge. Each deck wants a
Stage 2 ex in play by its second or third turn, using Rare Candy on a Basic that
has sat in play for a turn. Rare Candy is illegal during the first two game
turns (`sv_starter.py:329`). The ex then trades for 2 Prizes at a time while
1-Prize Pokémon soak hits.

**Water (Blastoise ex line, Lapras).** Every Fire Pokémon is weak to Water, so
Water's damage doubles against all of them.
- Open with Lapras Active: 130 HP, with Icy Wind for one {W}.
- Nest Ball Squirtles to the Bench. Rare Candy a Squirtle into Blastoise ex.
- Wartortle's Wave Splash does 40, which is 80 against Fire. That KOs Charmander
  and Growlithe.
- Lapras's Splash Arch does 100, which is 200 against Fire. That KOs everything
  in the Fire deck except Charizard ex.
- Twin Cannons does 280, which is 560 against Charizard ex: a one-hit KO.
- Twin Cannons should discard 2 Energy, so it takes two turns to reload. Save it
  for Charizard ex and use Surf (60, which is 120 against Fire) on everything
  else. **Now** the discard does not happen, so Blastoise ex fires 280 every
  turn. In the probe, Twin Cannons was used 4 and 6 times.
- Boss's Orders a benched Charmander or Charmeleon before it can become
  Charizard ex.

**Fire (Charizard ex line, Arcanine).** No Water Pokémon is weak to Fire, so
Fire plays from behind on type.
- Burning Dark is meant to scale: 180 plus 30 for each Prize the opponent has
  taken. That reaches 330, a one-hit KO on Blastoise ex, once Water has taken 5.
- So Fire's line is to trade 1-Prize Pokémon early. Charmander's Ember does 30
  for one {R}, and Arcanine's Heat Tackle does 120. Then Charizard ex arrives
  when the scaling has caught up.
- Use Boss's Orders to drag out a benched Squirtle (70 HP) and KO it before it
  evolves. With 4 Squirtle in the Water deck, Squirtles are the bottleneck.
- **Now** Burning Dark is a flat 180, Ember discards nothing and Arcanine takes
  no recoil.

**Tempo and card flow.**
- One Energy a turn is the clock. Put it on the Pokémon that attacks next turn,
  not on the one about to be knocked out.
- Professor's Research draws 7; play it early for setup. Never play it while you
  hold Rare Candy plus a Stage 2.
- Iono is the comeback Supporter. Each player redraws a card per Prize they have
  left, so it hurts an opponent who is near winning.
- Each deck has 47 cards to draw after the 7-card hand and 6 Prizes. 3
  Professor's Research, 2 Iono and Ultra Ball make running out of cards real by
  turn 15 or so (guess).

**Prize math.**
- An ex gives 2 Prizes. Do not promote a damaged ex into a KO when that hands the
  opponent the game. Promote a 1-Prize Pokémon to take the hit.
- Keep two Pokémon on the Bench at all times. With none, you lose on the next
  KO.

**Common mistakes.**
- Playing Judge. It has no code (`sv_starter.py:1201`) and uses up the turn's
  Supporter.
- Letting Ultra Ball throw away Energy.
- Retreating Blastoise ex: its retreat cost is 3, the whole attack's worth of
  Energy.
- Benching Pidgey. Its evolution, Pidgeot ex, evolves from "Pidgeotto", which
  does not exist, and Pidgeot ex is in neither deck. Pidgey is a 60-HP body for
  10 damage.
- Water's 2 Riolu need {F}, and the deck has no Fighting Energy, so they never
  attack.

**Where the strategy document has moved away from the rules.**
`docs/strategy/pokemon.md` covers only the BRV archetypes, which the door never
deals. It contradicts the code in several places:
- Its type chart does not match the cards. It says Grass is strong against
  Water, but Squirtle and Blastoise ex are weak to Lightning.
- It calls all status conditions mutually exclusive. The engine lets Poison and
  Burn stack with one of the others (`pokemon_status.py:26-30`).
- It says Burn adds 1 more counter on tails. The engine places 2 counters every
  checkup and heads cures it (`pokemon_status.py:141-166`).

## 3. The bot today

**How it picks an action.** It runs a fixed order of phases with greedy scores,
in `src/ai/pokemon/adapter.py`:
1. `take_turn` (`adapter.py:714`) builds a `TurnContext`
   (`_build_turn_context`, `adapter.py:538-708`) with these fields: can I KO
   their Active now, can their Active KO mine with the attacks it can pay for
   now, weakness flags, energy gaps.
2. On hard, `_check_lethal` (`lethal.py:19`) tries three paths: KO the Active
   for the last Prizes, Boss's Orders then KO, or evolve or attach then KO.
3. It then loops up to 30 times through these phases:
   - `_do_abilities`
   - (ultra) setup Items
   - `_do_play_supporter`
   - (ultra) Items
   - `_do_play_basics`
   - `_do_evolve`
   - `_do_attach_energy`
   - `_do_play_items`
   - `_do_retreat`
4. Then `_do_attack` picks the top-scored attack.

Each phase scores candidates with hand-written formulas in `scoring.py` (1,269
lines). These read keywords out of the card text and add per-card-name bonuses
(`trainers.py`, `attacks.py`, `brv_spice_*.py`, `biases.py`). The bot does no
search of any kind. Its whole look-ahead is "can I KO now" and "can their Active
KO me with what it has attached now".

**Where it is plainly wrong or blind:**
1. **It plays Judge, which does nothing, as its Supporter.** `_score_judge`
   (`trainers.py:312-326`) scores it at 10 or more, and 30 when the opponent
   holds 6 cards. That beats Professor's Research at a 5–6 card hand (25,
   `trainers.py:46-47`).
2. **It scores effects the engine does not run.** Twin Cannons takes a 14-point
   discard penalty for an energy discard that never happens
   (`scoring.py:398-411`). Choice Belt gets +40 when it "enables a KO"
   (`trainers.py:288-309`), but the card has no code.
3. **An operator-precedence bug punishes heals as recoil.**
   `'damage to itself' in t or 'this pokemon' in t and 'damage' in t`
   (`scoring.py:295`) matches Venusaur ex's "Heal 30 damage from this Pokemon"
   and takes 10 off it.
4. **Its threat model ignores the opponent's next turn.**
   `opp_can_ko_me` (`adapter.py:619-634`) counts only attacks the opposing
   Active can pay for now. It does not count next turn's Energy attachment, a
   Rare Candy into Blastoise ex, or a Boss's Orders on the bench. Retreat,
   promotion and anti-lethal all read this flag.
5. **Hard picks its opening Active worse than medium does.** Hard has
   `use_opening_active_selection: False` (`adapter.py:111`) while medium has
   True (`adapter.py:90`). Hard therefore opens with the first Basic in hand
   order, which can be a Pidgey.
6. **The cards make some of its choices for it.** Ultra Ball's two discards are
   picked by a heuristic inside the card (`sv_starter.py:224-258`). So are the
   Nest Ball target (`sv_starter.py:151-176`) and the Rare Candy pair
   (`sv_starter.py:377-401`). The bot cannot keep the cards its own plan needs.
7. **Retreat ignores what the Energy was for.** `_do_retreat`
   (`adapter.py:1556-1688`) weighs retreat cost as 8 points per Energy. It never
   asks whether the discarded Energy was next turn's attack (Blastoise ex
   retreats for 3).
8. **The ultra profile can decline to attack.** When the top attack scores −25
   or less, `use_resource_conservation` skips it (`adapter.py:1760-1761`). The
   attack is free and ends the turn either way, so skipping it is right only to
   avoid drawing out the deck.
9. **It plays through private methods.** The bot calls turn-manager methods
   (`_play_trainer`, `_attach_energy`, `_retreat`) and never consults
   `legal_pokemon_actions`. It sets `ability_used_this_turn` itself
   (`adapter.py:907-911`) because the engine does not.

**How strong it is.**
- The only recorded measure is the heuristic "ultra" profile against "medium":
  118–42 over 160 BRV same-deck mirrors
  (`codex-pokemon-strategy/pokemon_strategy_summary.json`). That is a share of
  self-play games on a pool the door does not deal.
- Nothing measures it on the SV decks or against a strong player.
- My two hard-vs-hard games were both won by Water. That measures the decks, not
  the bot.
- `tests/test_pokemon_ai.py` holds unit checks of single scorers, but it skips
  itself under pytest, so CI never runs it (section 5).

**Decision time.** The median full bot turn takes 0.24–0.37 ms on hard, and the
slowest took 1.6 ms. A whole game takes 20–30 ms (measured, `probe_games.py`).

**LLM-driven today.**
- Choosing "ultra" in the Draft door spawns a Claude or Codex agent per bot
  turn (`prompts/ultra_ai/pokemon.md`; `session.detach_ultra_from_engine_ai_sets`,
  `src/server/session.py:310`). It sends actions through the same unvalidated
  human endpoint.
- That prompt is stale. It says Resistance is −20, that each KO gives one
  Prize, and that "There is no docs/strategy/pokemon.md yet".
- `scripts/play/pokemon_codex_match.py` is a referee for Codex player agents.
- The heuristic adapter makes no model calls.

## 4. A bot for this game

**Known and hidden.**
- Known to both players: both boards, attached Energy, damage, discard piles,
  hand sizes, deck sizes and Prize counts.
- Both decklists are public. The door has two fixed decks.
- Hidden: the opponent's hand, the order of both decks, and the 6 Prize cards,
  which their owner cannot see either.
- Because the decks are fixed, every hidden zone is an unknown arrangement of a
  known set of cards (the list minus what has been seen). Sampling it
  (determinization) is cheap and exact in distribution.

**Width and depth.**
- At the start of a turn (before the draw), there were 2–3 legal actions at the
  median and 10–12 at the most (measured).
- A turn is a sequence of about 3–8 actions ending in one attack. Most actions
  commute, so the distinct end-of-turn states probably number in the tens to low
  hundreds (guess).
- Chance comes from draw and search Trainers (Professor's Research, Iono, Nest
  Ball, Ultra Ball) and from coin flips (Thunder Shock, Burn, Sleep,
  Confusion).
- Games last 16–40 turns (measured, 2 games).

**Design that fits.** A turn-level search, built in four steps:
- *Search within the turn.* A depth-first search over the player's own legal
  actions for this turn, with duplicate end states merged by a state hash.
- *Opponent reply.* Each end-of-turn state is scored by a static evaluation plus
  a 1-ply opponent reply: the opponent's best damage next turn from its Active
  with one more Energy, an evolution, and Boss's Orders.
- *Hidden cards.* The reply runs over K sampled guesses of the opponent's hand
  and Prizes (perfect-information Monte Carlo; K≈8 to start).
- *Chance nodes.* Draw Trainers are chance nodes averaged over a few samples.

The static evaluation weighs:
- the Prize difference
- the race: turns for my Active to KO theirs against theirs to KO mine
- Energy that enables an attack next turn
- evolution progress (a Stage 2 ex in play; Rare Candy plus Stage 2 in hand)
- at least two Benched Pokémon
- Supporters in hand
- distance from running out of cards

Tune the weights by self-play against the current hard bot. Script only the
opening Active and Bench choice. The mulligan is forced by the rules, and the
deck is assigned.

**What the engine gives a bot today.**
- *Copy.* `copy.deepcopy(game)` works on SV games: 6.2–6.4 ms per copy at turn 6
  or later (measured). The Codex referee round-trips whole games through
  cloudpickle (`scripts/play/pokemon_codex_match.py:41-44,119-140`). At about 6
  ms per copy, the search can afford hundreds of nodes per turn, not tens of
  thousands.
- *Step.* About 30–50 µs per action (inferred: 0.3 ms per bot turn over roughly
  8 actions).
- *Legal actions.* There is one function, `legal_pokemon_actions`
  (`src/engine/pokemon_legal_actions.py:171`), and it runs in 0.02 ms
  (measured). It is incomplete:
  - It lists attacks for an Asleep or Paralyzed Active. It uses
    `get_available_attacks`, which ignores status (`pokemon_legal_actions.py:350-367`).
  - It lists Rare Candy with no legal target.
  - It has no branches for the choices inside Switch, Boss's Orders, Potion,
    Nest Ball, Ultra Ball, Rare Candy and Super Rod. The first three become
    PendingChoices mid-resolution; the rest choose internally.
  - It always sends `targets: []` with an attack.
  - It relies on a once-per-turn Ability flag that the engine never sets.
- *Apply.* There is no apply function in the engine. Three copies of the same
  dispatch exist:
  - `PokemonTurnManager._run_human_turn` (`pokemon_turn.py:227-297`)
  - the bot calling private methods
  - `apply_action_id` in `scripts/play/pokemon_codex_match.py:270-359`, which
    also re-implements turn start (`:176-202`)

  `_execute_attack` is async for no reason; it awaits nothing.
- *Randomness.* All chance uses the module-level `random`
  (`pokemon_turn.py:90,106,873`, `pokemon_combat.py:101`,
  `pokemon_status.py:158,170`, the shuffles in `sv_starter.py`). No seed per
  game is possible, so neither rollouts nor replays can control it.
- *Copy hazard.* Interceptor closures keep references to the original objects
  after a deepcopy (inferred). SV cards register no interceptors; BRV cards do.

**What it lacks.**
- one `apply_pokemon_action` that checks legality
- an RNG carried on the game state
- choice options listed as actions
- a hidden-information view to sample from. `visible_pokemon_packet`
  (`pokemon_legal_actions.py:395`) is a start.

**Where a cheap model could beat search, and whether to cache it.**
- *Reading a card nobody scripted.* This is the real gap: 13 SV texts have no
  code. Do it once, offline: write the effect and its test, and keep them in
  the repo. Never call a model during play.
- *Mulligan.* The rules force it; there is no decision.
- *Deck choice.* The door deals fixed decks; there is nothing to decide.
- *Explaining the bot's move in the log.* Template text from engine events does
  this; no model needed.

Verdict: no in-play model call earns its place in this game. "Ultra" should
become the search with the longest time budget.

## 5. Code to tear out

Most certain first. "Safe because" says what proves it.

1. **`frontend/src/components/game/PKMSetupOverlay.tsx` and the `isSetupChoice`
   branch** (`PKMGameBoard.tsx:607-612, 887-894`).
   - Why: nothing on the server emits `pkm_select_active` or `pkm_select_bench`.
   - Safe because: grep finds those strings only in these two frontend files.
2. **`_evaluate_board`** (`src/ai/pokemon/scoring.py:1192`) **and its wrapper**
   (`adapter.py:515-516`).
   - Why: dead code.
   - Safe because: grep finds no caller of either.
3. **The `choose_tool_target` probe** (`pokemon_turn.py:556-560`).
   - Why: the adapter defines no such method, so it always falls through to the
     fallback.
4. **One of the two choice modals.**
   - Why: `PKMGameView.tsx:317-327` renders `ChoiceModal`, and
     `PKMGameBoard.tsx:896-910` renders `PKMChoiceModal`, for the same pending
     choice.
   - Safe because: both read `pending_choice` filtered to this player.
5. **`_check_and_log_kos`** (`src/server/modes/pkm.py:363-374`).
   - Why: it inspects the Active spots after `declare_attack` has already moved
     knocked-out Pokémon to the discard, so it can never find one (inferred).
   - Replace it with the event log in unit U6.
6. **The `src/ai/pokemon_adapter.py` compatibility shim** (12 lines).
   - Remove it once the 13 importers point at `src/ai/pokemon`.
7. **`codex-pokemon-strategy/`** (15,843 lines, including a 15,079-line results
   JSON).
   - Why: an experiment folder at the repo root.
   - Safe because: grep finds no references in src, scripts, tests or frontend.
     Its one result is quoted in section 3.
8. **Tests CI never runs: `tests/test_pokemon.py` (1,173 lines),
   `tests/test_pokemon_ai.py` (692), `tests/test_pokemon_ui.py` (217).**
   - Why: each calls `pytest.skip(..., allow_module_level=True)` when imported,
     and `scripts/ci_quick.sh pokemon` runs pytest.
   - Port the engine-rule checks to pytest (unit U3) and delete the rest.
   - `test_pokemon_ui.py` mostly asserts that `GameLogEntry` stores its own
     constructor arguments.
9. **The BRV-only bot code: `src/ai/pokemon/biases.py` (316),
   `brv_spice_scorers.py` (394), `brv_spice_attack_scorers.py` (338), and the
   card-name registry in `attacks.py` (67).**
   - Why: in play the bias is always `balanced`, which is the identity
     (`biases.py:62`). The server never sets another. Only
     `scripts/play/brv_spice_event_trace.py`, `diagnose_card_fire.py` and
     `tests/test_brv_spice_v2.py` do. Every scorer is keyed to a BRV card name.
   - Delete when the search bot lands.
10. **The heuristic bot itself once the search replaces it.**
    - What: the 20-flag × 4-level difficulty table (`adapter.py:59-152`),
      `scoring.py`, `lethal.py`, `trainers.py` and `context.py`.
    - Safe because: the search bot passes the ladder test in U14.
11. **Run-once scripts:**
    - `scripts/play/pokemon_spice_loop.py`, `brv_spice_smoke.py`,
      `brv_spice_event_trace.py`, `pokemon_deck_quality_report.py`
    - `scripts/stress/stress_test_pokemon.py`
    - `scripts/fetch_pokemon_set.py`: nothing references it, and none of the
      modules it would generate exist.

    Then `scripts/play/pokemon_codex_match.py`, once its apply loop is folded
    into the engine (U4).
12. **Pipeline records: `docs/sets/pkm_brv_spice_designs.md`,
    `pkm_brv_depth_audit.md`, `pkm_brv_spice_v1_validation.md`.**
    - Why: they record a pipeline's stages and say nothing true about play.
13. **`docs/strategy/pokemon.md` (483 lines).**
    - Why: it covers only BRV and is mostly an update log.
    - Replace it with a short page on the SV decks as written in section 2.
14. **`src/cards/pokemon/deck_builder.py` and `deck_quality.py`.**
    - Why: the server never calls them; only tests and the package
      `__init__` do. The quality check passes a Water list whose 2 Riolu have no
      {F} Energy.
    - Replace them with a legality and "every attack payable" check in U15.
15. **The card layer reaching into the bot: `_choose_ai_*`**
    (`sv_starter.py:23-84`).
    - Replace with one PendingChoice for every player (U8).
16. **Compatibility no-ops copied from MTG** (`pokemon_turn.py:1048-1057`,
    `pokemon_combat.py:518-537`, `pokemon_energy.py:239-259`).
    - Lower certainty: `priority.py:2146` calls `get_available_mana`, and the
      base `TurnManager` calls `_run_beginning_phase` and `run_combat`.
    - Prove it by deleting them and running the ported Pokémon suite.
17. **The BRV card pool** (`src/cards/pokemon/beyond/ravnica/`,
    `src/cards/pokemon/_helpers.py`, about 10,000 lines, plus 8 test files).
    - Why: unreachable from play.
    - This is a decision, not a certainty (unit U18).

Not this game's: `src/cards/custom/pokemon_horizons.py` and the four
`tests/test_pokemon_horizons*.py` files are an MTG-engine custom set. The glob
`tests/test_pokemon*.py` sweeps them into `ci_quick.sh pokemon`.

## 6. What a player meets

**Text at rest.** The SV cards carry no image URLs, so every card draws as text
(`PKMCard.tsx:491-618`). Counted from the JSX and the card data:
- A hand Pokémon shows 3 words (HP, "HP", name).
- An Active shows 13–14 (Charizard ex 14, Blastoise ex 13): name, HP, attack
  names and damage, weakness and retreat.
- A Trainer in hand shows its whole rules text in 7 px type
  (`PKMCard.tsx:245-247`): Rare Candy 37 words, Artazon 33, Super Rod 23,
  Ultra Ball 22, Iono 21, Nest Ball 17.
- Over the deck, the mean hand-card face is 8.1 words, so a 7-card hand carries
  about 57 words.
- Around the cards (my estimate):
  - info bars and centre strip: about 15 words
  - action bar: about 8
  - "Info" sidebar: about 30, covering status, "Energy Attachment (available)",
    "Supporter (available)", Active HP and the discard count
- Total at rest: roughly 150–180 words on screen.

**Flavor text.** No Pokémon card in either pool has any. Hovering any card opens
the full rules panel (`PKMCardDetailPanel.tsx`), and right-click or long-press
pins it (`useCardPreview.ts:97-137`). So "flavor on right-click only" means two
changes here:
- take the rules text off the hand faces
- make the panel open on right-click instead of hover

**What tells the player what happened and whose turn it is.**
- "Your Turn" or "Opponent's Turn" in the centre strip and the sidebar
  (`PKMGameBoard.tsx:732-736`), and a banner when `isMyTurn` flips.
- The Log tab. It lists only "Turn N – name's turn." and the human's own
  actions. No bot action is ever logged: the only `add_log` calls are in
  `src/server/modes/pkm.py:122, 299-361`, all keyed to the human's request.
- The bot's turn resolves inside one server call: it takes 0.3 ms and nothing in
  it awaits. The human sees the board jump. Probably they never see
  "Opponent's Turn" at all (inferred).
- Damage and KO floaters never fire. `useBattlefieldEvents(gameState, 'pkm')`
  diffs `gameState.battlefield` (`useBattlefieldEvents.ts:104-133`), but
  Pokémon live in `active_spot_*` and `bench_*`, so that list is empty in this
  mode (`game.py:1938-1944`; inferred).

**Missing:**
- a log of the bot's turn
- a highlight on the acting card
- a reason when a move is refused
- attack buttons that show whether the attack is affordable, and the damage
  after Weakness
- evolution targets limited to legal ones: all field Pokémon light up
  (`PKMGameBoard.tsx:93-99`)

**Breaks, from the code** (measured where marked):
1. **Free attacks.**
   - The attack buttons are always enabled (`PKMActionBar.tsx:45-67`).
   - The server forwards the attack with no check (`pkm.py:217-222`).
   - The engine never checks Energy or status (`pokemon_turn.py:299-325`,
     `pokemon_combat.py:85-173`).
   - A 0-Energy Blastoise ex KO'd Charizard ex (560 damage), and a Paralyzed
     Blastoise attacked (measured).
   - The door's "ultra" LLM seat uses the same endpoint.
2. **Every action reports success.** `handle_action` returns
   `True, "Action accepted"` whatever the engine did (`pkm.py:282`), and it
   writes the log line before the action resolves (`pkm.py:247`). A Supporter on
   the first player's first turn, an evolution on game turn 1, or a click on a
   code-less Ability does nothing, but the server reports success and logs it as
   done.
3. **A human cannot play a Pokémon Tool.** Tools have types
   `{TRAINER, POKEMON_TOOL}` (`game.py:3083-3106`). `canPlayCard` returns false
   for them (`usePokemonGame.ts:183-214`), and the server answers "Unknown card
   type for PKM_PLAY_CARD" (`pkm.py:207-208`).
4. **The human never chooses:**
   - the opening Active: the first Basic in hand order, and every other Basic
     goes to the Bench (`pokemon_turn.py:921-948`)
   - the Pokémon promoted after a KO: the engine picks by HP plus Energy
     (`pokemon_combat.py:406-432`)
   - the Ultra Ball discards and search, the Nest Ball target, the Rare Candy
     pair, the Super Rod picks, or the Tool holder
5. **13 card texts do nothing** (section 1). The Ability button appears for
   Kirlia, Gardevoir ex and Pidgeot ex, and does nothing. Judge uses up the
   Supporter.
6. **Retreating to a stale Bench id discards the Energy and does not retreat.**
   The cost is paid before the target is checked (`pokemon_turn.py:637-652`;
   measured: 3 Energy lost, no swap).
7. **Two modals stack for one choice** (Switch, Boss's Orders, Potion); see
   section 5, item 4.
8. **Evolution destroys cards.** The evolution card object is deleted
   (`pokemon_turn.py:440-441`, `sv_starter.py:419-420`). A KO'd Stage 2 puts 1
   card in the discard, not 3, and Super Rod can never return the lower stages.
9. **A Stadium's lasting effect never registers.** `_play_trainer` runs only
   `resolve`, never `setup_interceptors`, for a Stadium
   (`pokemon_turn.py:579-594`).
10. **Water beats Fire.** Twin Cannons fires 280 with no discard. Water won
    2 of 2 (measured).
11. **Wrong text on screen:**
    - The game-over text always says "You collected all your prize cards!",
      even for a deck-out or no-Pokémon win (`PKMGameBoard.tsx:939-942`).
    - The Draft door says "Charizard ex vs Mewtwo VMAX" (`Home.tsx:881`); the
      pool has no Mewtwo.
    - The header reads `gameState.turn`, which does not exist, so it shows no
      turn (`PKMGameView.tsx:151`).
    - The rules sheet says each KO takes one Prize; an ex gives 2.
12. **Bench Abilities are unreachable.** The Ability button exists only for the
    Active (`PKMActionBar.tsx:70`).
13. **The deckbuilder builds unplayable decks.** It builds 60-card Pokémon decks
    (`src/server/services/game_registry.py:93,128`), but the door ignores them
    (`Home.tsx:150`, `skipDeckSelection`).
14. **The engine does not check evolution ownership or zones.** `can_evolve`
    checks neither who owns the target, nor that the evolution card is in hand,
    nor that the target is in play (`pokemon_turn.py:368-395`). Only the legal
    list guards this, and the server does not use the legal list.

**Rules page, wiki, introduction.**
- A rules sheet: `frontend/src/data/rulesSheets/pokemon.md` (183 words), opened
  with `?` (`components/lab/RulesSheet.tsx`). It has the one false Prize line.
- A card browser at `/pokemon-gatherer`. It lists SV and BRV cards with no
  mechanics.
- No wiki, no introduction, no rulebook (`docs/rulebooks/` has none for
  Pokémon).

## 7. Units of work

In build order: small units first, then in dependency order. Each states what it
changes, what it deletes, how it is proved, and what it depends on.

- **U1 — Dead UI out, false words fixed.**
  - Changes: fix the game-over reason, the header turn, the Home blurb and the
    rules-sheet Prize line.
  - Deletes: `PKMSetupOverlay` and the `isSetupChoice` branch; one of the two
    choice modals.
  - Proved by: `tsc` and vitest pass; the strings are checked in a vitest
    snapshot.
  - Depends on: nothing.
- **U2 — Dead backend out.**
  - Deletes: `_evaluate_board`, the `choose_tool_target` probe, the
    `pokemon_adapter.py` shim (repoint the 13 imports), `codex-pokemon-strategy/`,
    the run-once scripts and the three BRV pipeline docs.
  - Proved by: grep finds no references, and the Pokémon pytest suite is green.
  - Depends on: nothing.
- **U3 — Pokémon tests into CI.**
  - Changes: port the engine-rule checks in `tests/test_pokemon.py` and the
    still-meaningful checks in `test_pokemon_ai.py` to pytest; move the
    `pokemon_horizons` tests out of the `test_pokemon*` glob.
  - Deletes: `test_pokemon_ui.py`.
  - Proved by: `scripts/ci_quick.sh pokemon` collects and passes them.
  - Depends on: nothing.
- **U4 — One engine apply function with a legality gate.**
  - Changes: add `apply_pokemon_action(game, pid, action) -> (ok, reason,
    events)`, sync, validating against a corrected `legal_pokemon_actions`. The
    corrections: no attacks while Asleep or Paralyzed, Rare Candy only with a
    target, Ability once per turn set by the engine, retreat target checked
    before the cost. The server, the bot and the referee all call it, and the
    server returns the reason.
  - Deletes: the dispatch in `_run_human_turn`, the attack branch of
    `pkm.py:handle_action`, and `apply_action_id` in the referee.
  - Proved by: pytest. A 0-Energy attack, a Paralyzed attack, a second Ability
    use and a bogus retreat are each refused with a reason, and the Energy
    stays. A server test checks that a refused action returns `ok=False`.
  - Depends on: U3.
- **U5 — An RNG carried on the game state.**
  - Changes: thread `state.rng` through shuffles, coin flips and the card
    shuffles.
  - Proved by: two seeded games give identical transcripts.
  - Depends on: nothing.
- **U6 — A complete game log from engine events.**
  - Changes: one log line per resolved `PKM_*` event for both seats (play,
    attach, evolve, attack with damage dealt, KO, Prize, checkup), written after
    resolution.
  - Deletes: the pre-resolution `log_action` and `_check_and_log_kos`.
  - Proved by: a server test plays a bot turn and finds the bot's attach,
    attack and KO lines in `game_log`.
  - Depends on: U4.
- **U7 — Evolution stacks keep their cards.**
  - Changes: the Pokémon object holds its stage stack, and a KO discards the
    whole stack.
  - Proved by: a KO'd Stage 2 puts 3 cards in the discard, and Super Rod can
    return the Basic.
  - Depends on: U3.
- **U8 — The human makes their own choices.**
  - Changes: PendingChoice for the opening Active and Bench, the promotion after
    a KO, the Ultra Ball discards and search, the Nest Ball target, the Rare
    Candy pair, the Super Rod picks and the Tool holder. The bot keeps its
    choosers through the same choice. The server accepts Tools.
  - Deletes: the `_choose_ai_*` hooks.
  - Proved by: server tests drive each choice with a human seat; vitest checks
    that the one choice modal renders them.
  - Depends on: U4.
- **U9 — Finish the SV pool.**
  - Changes: code the 10 attack effects, 3 Abilities, Judge, Artazon (a lasting
    Stadium effect, which needs the Stadium interceptor path) and Choice Belt.
    Add Pidgeotto or drop Pidgeot ex.
  - Proved by: one test per card that fires it and asserts the event its text
    names; then a self-play fire count per card.
  - Depends on: U4, U5 (coin flips), U7.
- **U10 — Clear board, little text.**
  - Changes:
    - The server sends Pokémon legal actions in the client state.
    - Attack buttons are enabled only when legal and show the damage after
      Weakness.
    - Only legal evolution targets light up.
    - Refusals show their reason.
    - Hand Trainers show name and type only.
    - The rules panel opens on right-click instead of hover.
    - Floaters are keyed on the Active and Bench ids.
  - Proved by: vitest; words at rest go from about 165 to under 80 (counted);
    the floater hook test turns green.
  - Depends on: U4, U6.
- **U11 — The bot's turn, played back.**
  - Changes: the client replays the bot's log events about 400 ms apart, with a
    highlight on the acting card and the damage floater.
  - Proved by: vitest on the replay queue, then one browser check at the end of
    the program.
  - Depends on: U6, U10.
- **U12 — Search bot v1.**
  - Changes: a depth-first search over `apply_pokemon_action` within the turn,
    with duplicate states merged by hash, and the static evaluation from
    section 4. It replaces `take_turn` for hard.
  - Proved by: at least 200 seat-alternated games on each SV deck against the
    current hard bot: a win share of 60% or more, and a p95 decision under 200
    ms.
  - Depends on: U4, U5, U9.
- **U13 — Opponent reply and determinization.**
  - Changes: sample the opponent's hand and Prizes from the decklist minus
    visible cards; add the 1-ply threat (Energy, evolution, Boss's Orders) and
    chance nodes for draw Trainers.
  - Proved by: 55% or more against U12; a p95 decision under 400 ms.
  - Depends on: U12.
- **U14 — Difficulty as time budget, and the old bot out.**
  - Changes: easy, medium and hard become search budgets plus noise; "ultra" is
    the longest budget with no LLM.
  - Deletes: the flag table, `scoring.py`, `lethal.py`, `trainers.py`,
    `context.py`, `biases.py`, the BRV scorers and `prompts/ultra_ai/pokemon.md`.
  - Proved by: the self-play ladder is monotone, with at least 10 points between
    adjacent levels.
  - Depends on: U13.
- **U15 — Pinnacle decks and a deck picker.**
  - Changes: rebuild Fire and Water from the finished pool (no Pidgey, Riolu or
    Judge; Energy in the 14–16 range; 4 Rare Candy). Add Grass (Venusaur ex) and
    Psychic (Gardevoir ex) if the pool carries them. Offer a deck picker in the
    door and accept deckbuilder lists.
  - Deletes: `deck_builder.py` and `deck_quality.py`, replaced by a check that
    the deck is legal and every attack is payable.
  - Proved by: a round-robin at hard where each pairing lands between 40% and
    60% unless designed as a counter, and each deck's ex fires.
  - Depends on: U9, U13.
- **U16 — A wiki.**
  - Changes: static pages generated from the card definitions, one per card,
    plus a glossary with exact numbers (Active, Bench, Prize, ex, Weakness ×2,
    Resistance −30, Retreat, Evolution, Rare Candy, each status). Every keyword
    on the board links to it. Served like the YARD wikis.
  - Proved by: a test that every card in the door's decks has a page whose
    numbers equal its definition.
  - Depends on: U9, U15.
- **U17 — A two-screen introduction.**
  - Changes: screen 1, "Take 6 Prizes. A KO takes 1, an ex takes 2." Screen 2,
    "Each turn: attach one Energy, bench Basics, evolve next turn, attack once to
    end." Shown before the first Pokémon game and reopened from `?`.
  - Proved by: vitest renders both screens at 60 words or fewer each.
  - Depends on: U10 (shared words).
- **U18 — Decide BRV.**
  - Changes: either wire its 10 decks into the U15 picker, with search as their
    bot, or delete `src/cards/pokemon/beyond/`, `_helpers.py`, the 8 BRV test
    files and `scripts/beyond/`.
  - Proved by, if kept: the same round-robin test as U15. If deleted: grep is
    clean and CI is green.
  - Depends on: U14, U15.

## Probes run (scratch, not committed)

- `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/pokemon/census.py`:
  imports the card pools and counts text with no code behind it.
- `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/pokemon/probe_games.py`:
  2 headless hard-vs-hard Fire-vs-Water games; times bot turns, legal actions
  and deepcopy.
- `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/pokemon/probe_rules.py`:
  a 0-Energy attack, a Paralyzed attack and a bogus retreat on the human path.
