# Cats — reader's note (2026-12-12)

Read: `src/engine/cats.py`, `cats_turn.py`, `cats_combat.py`, `src/cards/cats/CATS/*`, `src/ai/cats_adapter.py`, `src/ai/cats_llm_adapter.py`, `src/server/modes/cats.py`, the cats parts of `session.py`, `routes/match.py`, `routes/bot_game.py`, `services/game_registry.py`, `frontend/src/games/cats.tsx`, `pages/CatsGameView.tsx`, `hooks/useCatsGame.ts`, `components/game/CatsBoard.tsx`, `pages/Home.tsx` (cats parts), `data/rulesSheets/cats.md`, all ten `tests/test_cats_*.py`, `scripts/play/cats_*.py`, and every cats document. Three probes ran (scripts in the seat's scratch folder): unit checks of single tricks, two human-vs-bot games through the real server path, and one Watch-bot game. They used about 4 s of CPU in total.

## 1. The game in ten lines

1. Two players with fixed 30-card decks and a Commander. Hands are 5 cards. A game is 9 rounds (`cats.py:66`, `check_game_over` at `cats.py:979`).
2. In each round the non-lead ("follower") plays a card face up (the Pounce). Then the lead plays a card (the Counter-pounce). The lead alternates, and seat 0 leads in rounds 1, 3, 5, 7 and 9 (`cats.py:970-972`). In human-vs-bot the human is seat 0.
3. The Pounce card's Category sets the rule (`cats.py:126-197`). Sleek: highest Value wins, and a tie goes to the Counter player. Fluffy: highest wins, and a tie goes to the player with fewer scoring-pile cards. Scrappy: lowest wins. Sneaky: a hidden `sneaky_value` decides. A Pounce card with no Category installs Sleek.
4. The winner puts both cards into Territory, Nap or Snack. Territory scores 1 per card, plus 5 at 6 or more cards, with a cap of 8. Nap scores 2 per card up to 12, with a cap of 6. Snack scores 3 per card below 5 cards and 1 per card from 5 on, with a cap of 5. Overflow goes to Attention, which only breaks ties (`cats.py:1002-1039`).
5. Its own mechanics are rule-by-Category, the snack force (only the winner's own Snack forces the claim into the winner's Snack pile, `cats.py:861-866`) and Moods. Moods are Value-0 cards that are meant to rewrite the rule.
6. Cards: 60 in total. There are 30 Cats (8 Sleek, 8 Fluffy, 7 Scrappy, 7 Sneaky), 10 Moods, 8 Snacks, 6 Trinkets and 6 Commanders. Six decks are registered (`decks.py:661-672`), and all six can be picked on Home (`Home.tsx:847-861`).
7. Effects: 44 of 60 cards have a setup function. Only 11 of those 44 do what their text says. 3 do part of it (the "draw 2" cards draw 1) and 30 do nothing or something else (section 5).
8. Every Mood is dead. Mood handlers write `payload["current_rule"]` (`moods.py:152`), but `resolve_trick` reads `payload["rule"]` (`cats.py:772`). Probe: Brigadier 9 against a countered 3 a.m. Zoomies is won by Brigadier.
9. All 6 Commanders are blank. Their effects write state fields that nothing reads, or listen for events that are never dispatched (section 5).
10. State: **broken.**
    - Human-vs-bot games softlock. Hands refill only when *both* are empty (`cats.py:955-960`), so any draw effect leaves one player with no card while the other still holds one. The server then waits forever (`modes/cats.py:354-356`, `450-451`). In the probe, both of 2 games stuck at round 6, one waiting on the AI and one on the human.
    - "Watch bot" plays 101 MTG turns and 0 Cats rounds, then ends with no winner. `Game(mode="cats")` builds the MTG `TurnManager`, because the engine's `CatsModeAdapter` has no `create_turn_manager` (`cats.py:1253-1279`). `bot_game.py:639-664` loops on it.
    - Choosing the "ultra" difficulty raises `ValueError: Unknown difficulty: ultra` (`cats_adapter.py:79-80`), and the match never starts (probe).

## 2. How it is played well

This section describes the rules as the code runs them, assuming the refill softlock is fixed. Where wiring the dead effects would change a line, the line says so.

**Counter-pounce (you play second, with full sight of the trick).**
- Win with the cheapest card that wins. Under Sleek a tie is yours, so match the Value and keep the higher card.
- Under Fluffy a tie goes to whoever has fewer scoring-pile cards, so a tie wins when you are behind on piles.
- Under Scrappy (lowest wins), any Value-0 card beats every Cat and Snack. Today that means any Mood (Sudden Suspicion, Zoomies) or any Trinket.
- Under Sneaky, compare hidden values: Unobserved 10, Whispertoes 9, Shadow Loaf 8, Penumbra Twin 7, Knives 6, Midnight Pancake 5, Madam Inkblot 2. These values are fixed per printing (`sneaky_cats.py`), so a bot knows them. Non-Sneaky cards use their printed Value, so Bartholomew 10 or Maximum Carnage 10 ties The Unobserved and wins as Counter.
- If winning costs a card you need later, throw away your worst card. The best throwaways are the on-lose draw cards (Madam Inkblot, Lord Tufts, The Alley Phantom, Maximum Carnage), a Mood (it does nothing today), or a vanilla 1-2.

**Pounce (you play first and choose the rule).**
- The strong Pounces are low Scrappy cards: Gary Junior 1, The Alley Phantom 2 (which also draws if it loses) and Princess Mayhem IV 3. Only a 0, or an equal card plus the pile tiebreak, beats them.
- The other strong Pounces are Sneaky bluffs: Whispertoes (printed 2, hidden 9) and The Shadow Loaf (printed 1, hidden 8). They lose only to hidden values that are higher or equal, or to printed 9s and 10s.
- Never Pounce a high Scrappy card (Maximum Carnage 10, The Yowling Stranger 8). It installs "lowest wins" and loses to almost anything. The medium bot does exactly this (section 3).
- Never Pounce a Mood, Trinket or Madam Inkblot when you mean to win. The first two install Sleek at Value 0, and Inkblot's hidden value is 2. Pounce them when you mean to lose.
- Pounce high Sleek or Fluffy cards (Bartholomew 10, The Brigadier 9, Empress Pomf 9, Sergeant Snuggles 8) only after the opponent's 9s and 10s are gone. Count their deck: all six lists are public on Home.

**Claim (every claim adds 2 cards).**
- Value per claim: Snack +6, +6, then −6 on the third. Nap +4, +4, +4, then full. Territory +2, +2, +7, +2, then full.
- The best totals for k claims: 1 → 6, 2 → 12, 3 → 16, 4 → 20, 5 → 24 (Snack ×2 + Nap ×3), 6 → 27 (Snack ×2 + Territory ×3 + Nap ×1), 7 → 31, 8 → 35, 9 → 37.
- Go into Territory only if you expect three claims there, which means about 6 or more trick wins. Otherwise Territory is the worst pile. The medium bot puts everything there (section 3).
- Win with your own Snack only while your Snack pile holds 0 or 2 cards. At 4 cards the forced claim costs 6 points, and at 5 or more cards it goes to Attention for 0.
- An opponent's Snack no longer forces you; the rule changed at `cats.py:861-866`. `docs/cats_rulebook.md:120` and principle 2 of `docs/strategy/cats.md` ("snack denial") still describe the old rule, so that line does not work.

**Tempo and hand.**
- Seat 0 is the Counter player in 5 of 9 rounds. Spend those rounds winning, and spend your 4 Pounce rounds on Scrappy-low or Sneaky-bluff Pounces, or on throwaways.
- You play 9 of the 10 or more cards you will see. Draw effects that work today: on-win (Duchess Velvet, Princess Mayhem IV, Whispertoes, Pomf), on-lose (the four cards above) and on-enter-pile (Marshmallow → Territory, Bartholomew and Penumbra → Nap, Bedraggled Earl, Catnip Mouse and Roast Chicken → Snack). Each draws one card.

**What a deck is trying to do today.** Commanders are blank and Moods are just 0s, so a deck is a value curve:
- high Sleek and Fluffy cards to win as Counter;
- low Scrappy cards and Sneaky bluffs to Pounce;
- a few 0s to answer Scrappy;
- two good Snacks for early +6 claims;
- on-lose draw cards as throwaways.

The deck plans in `decks.py` (Nap cap 8, Karen's 3 Trinkets, Heated Blanket stacks, Princess Mayhem's Snack bonus) do nothing.

**Where the strategy document has drifted.** `docs/strategy/cats.md` gets these wrong:
- Inkblot is not 3/10; it is 7/2 (`sneaky_cats.py:105-113`). Whispertoes is not 9/1; it is 2/9.
- The Gary "PKM_REVEAL" note is stale; it is now `CATS_REVEAL`, which nothing reads.
- Snack denial and the Naptime engine are dead.
- "Many games end at round 6" is the softlock and the truncating harness, not a rule.

**Common mistakes:**
- Pouncing your highest card.
- Spending a 10 to beat a 3.
- A third Snack claim.
- One or two Territory claims (+2 each, where Nap gives +4).
- Winning with your own Snack when the Snack pile holds 4 cards.
- Pouncing a Mood.

**Once Moods are wired:** a Counter-pounce Mood rewrites the rule. For example, a Counter Zoomies makes lowest win, so its 0 wins. Moods then become the main Counter tool, and the scripted lines above must be recomputed from the effect table, not hard-coded.

## 3. The bot today

**How it picks.** This is the server path, where the default is medium (`modes/cats.py:42-77`).
- AI Pounce: `_maybe_play_ai_pounce` (`modes/cats.py:428`) → `CatsAIAdapter.choose_card` (`cats_adapter.py:87`) → `_medium_choose_card` (431). It reads `state.cats_current_rule`, which is always None at Pounce time because `begin_round` clears it. So it sorts the hand by printed Value and plays the highest, or the lowest if the rule is Scrappy.
- AI Counter: `_drive_until_human` (`modes/cats.py:348-363`) calls the same function.
- AI Claim: `_available_piles` (`modes/cats.py:473`) → `choose_pile` → `_medium_choose_pile` (454).
- Hard: `_hard_choose_card` (486) takes the opponent's **actual hand** as "likely plays" (`_estimate_opponent_likely_plays`, 770-784). For each of its own cards it runs the engine rule function against each card in that hand (`_resolve_simulated_winner`, 551), scores the result with hand-tuned constants (`_score_simulated_trick`, 630-730), averages, and picks the best.
- No bot looks beyond the current trick. `choose_activations` is never called by the server.

**Decisions it gets wrong.**
1. Every claim goes to Territory (probe, both tiers, even with empty piles). The adapter keys piles as `"snack"`, `"nap"` and so on (`cats_adapter.py:45-61`), but the engine passes `"pile_snack"`. `_medium_choose_pile` never matches and returns `available[0]` (`466-470`). Four claims score 13 where 20 is possible.
2. Medium Pounces its highest card even when that card is Scrappy (Maximum Carnage 10, The Yowling Stranger 8). That installs "lowest wins" and throws the trick away (`431-452`).
3. Medium Counters with its highest card. It overpays when a cheaper card wins, wastes a 10 when it cannot win, and ignores that Sleek ties go to it (`450-452`).
4. Medium ignores Sneaky hidden values and compares printed Value (`_card_value`, 241-267).
5. Hard cheats. It reads the opponent's hidden hand from `HAND_<opp>` (784). The probe confirmed that the "likely plays" equal the opponent's real 5 cards.
6. Hard scores every win as if both cards land in Snack at 3 points each. `_best_available_pile` checks fullness with short names that read an empty list (742-747), so it never sees the Snack cliff (`692-695` always reads 0).
7. Hard prefers spending high cards. It adds +2 or +1 for Value ≥7 or ≥5 going into Territory, for "knock-over potential", a mechanic no card has (676-681). It adds +1 for any card with a setup function, whatever that function does (684-685).
8. Hard gives Moods +2 as Counter for "flipping the rule" (721-728), but Moods flip nothing. It adds +6 for throwing a ≤2 card when the opponent's average is ≥5.5 and a Snack is near (526-528, 786-818). Both are invented constants.
9. Hard treats the Counter player's reply as uniform over the hand (an average, 520-525), not as a best response.

**Strength evidence.**
- "Hard vs medium 71.9% over 160 games" (`docs/games/cats_punchlist.md:247`) and the deck win rates in `cats_deckbuilding_pass.md` and `cats_llm_tournament_results.md` were all measured on flawed runs:
  - the harness ends a game early when a hand empties (`scripts/play/cats_tournament.py:156-158`);
  - hard sees the opponent's hand;
  - 30 of 44 effects are dead.
- One recorded LLM-vs-medium game went 24-0 for the LLM (`cats_claude_strategy.md`).
- No test asserts strength.

**Speed (probe).** Medium takes 2 µs per decision and hard takes 90 µs, each averaged over 200 calls with a 5-card hand.

**LLM-driven parts.** None work in the product.
- `CatsLLMAdapter` (`claude -p --model haiku`, `cats_llm_adapter.py:43-104`) is reachable only from `scripts/play/cats_llm_demo.py` and `cats_llm_tournament.py`.
- The Ultra prompt (`prompts/ultra_ai/cats.md`) belongs to the "ultra" difficulty, which crashes at setup.

## 4. A bot for this game

**Known and hidden.**
- Known: both players' piles, the current trick, your own hand, both deck lists (fixed and public on Home), every card's hidden Sneaky value (fixed per printing), and the round and lead schedule.
- Hidden: the opponent's hand (5 cards plus draws) and the order of both libraries.

**Width and depth.** A card choice has at most about 7 options and a pile choice at most 3. A game is 9 rounds. Pile choice reduces to an exact table of marginal values (section 2), so search only has to cover card choices.

**What fits.** Determinized search (PIMC or ISMCTS):
- Sample 16 to 64 opponent hands from their deck list minus seen cards.
- In each sample, search the remaining rounds. The Counter player best-responds and claims are chosen by the exact pile table. Roll out to the end of the game with the scripted policy below.
- Average the score difference across samples.
- An estimate, not measured: with a pure tuple state at about 2-5 µs per step, 2,000 to 5,000 playouts fit in about 50 ms per decision.

The scripted section-2 priorities (cheapest winning Counter, Scrappy-low and Sneaky-bluff Pounces, throwaway order, pile table) serve as both the rollout policy and the medium tier.

**What the engine gives today.**
- No single legal-actions function. Three pile-legality rules disagree:
  - `modes/cats.py:473-486` (`len+2 <= cap`);
  - `cats_turn.py:1237-1270` (dead);
  - `claim_pile`, which silently reroutes `len >= cap` to Attention (`cats.py:869-870`).
- The human path accepts any pile name (`modes/cats.py:235-244`).
- No pure apply function. `play_card_to_trick`, `resolve_trick` and `claim_pile` mutate `GameState` and run interceptor closures.
- `copy.deepcopy` of a fresh game state takes 4.8 ms (probe, 62 objects). It is also unsafe: closures are not copied, so a copy's card effects still read the original `GameObject` (for example `obj.controller`, `sleek_cats.py:150`).
- Interceptor dispatch scans every interceptor on every event (`cats.py:373-397`).
- Conclusion: build a pure core (`CatsState` as plain data, `legal_actions`, `apply`, `score`), with card effects as a data table. Both the server and the bot use it.

**Where a cheap model might help, and whether to cache it.**
- Reading a new card nobody scripted: the effect has to exist in the effect table anyway. Do it offline when the card is written, with a fire test as the gate. A Haiku pass could draft the table entry once, with the result kept in the card file.
- Mulligan: Cats has none.
- Deck choice: decks are fixed, so run it offline as a tournament and cache it.
- Explaining a lost trick to the player: a template is enough ("Scrappy: lowest wins — your 7 lost to their 2").
- Nothing in live play needs a language model.

## 5. Code to tear out

These are certain. The proof for each is the grep or probe named.

**Engine and bot files:**
- `src/engine/cats_turn.py` (1361 lines). It is never built: `Game(mode="cats")` builds `TurnManager` (probe), and outside its own file only `tests/test_cats_smoke.py:30` imports it. It is broken too: it reads `hand_<pid>`, but Cats hands live at `HAND_<pid>`. It also passes `phase=` to `play_card_to_trick`, a TypeError that `cats_turn.py:700-709` swallows. Delete it once Watch-bot runs through the mode adapter (unit 3).
- `src/engine/cats_combat.py` (1129 lines). `CatsTrickManager` is used only by `cats_turn.py` and by tests (`test_cats_smoke.py:29,120,235`, `test_cats_first_set.py:35`, an import only). `query_active_rule`, `determine_trick_winner` and `is_snack_in_trick` have no callers outside this file. Its four rule functions duplicate `cats.py`'s with a different signature.
- `src/ai/cats_llm_adapter.py` (638 lines), `scripts/play/cats_llm_demo.py` (209), `scripts/play/cats_llm_tournament.py` (269) and `tests/test_cats_llm.py` (227, mock-only). The adapter's only importers are those two scripts and the test (grep). No server path reaches it.

**Inside `cats.py`:**
- `make_pile_activated` and `activate_pile_card` (`cats.py:467-538`), the `CATS_KNOCK_OVER` server action (`modes/cats.py:254-316`), the serializer probe `_has_knock_over_handler` (`session.py:2611-2636`), the "knock over" button (`cats.tsx:1121-1157`), `tests/test_cats_knock_over_server.py` and the activation tests in `test_cats_p1_punchlist.py`. No card in the 60 calls `make_pile_activated`; only tests build synthetic cards with it (grep).
- `attach_trinket` (`cats.py:541-588`) has no production caller; only `test_cats_p1_punchlist.py` uses it. Either wire it (unit 7) or delete it with the Trinket type.

**In `decks.py`:**
- The `SNACK_RUSH_V3` list at `decks.py:528-580` is overwritten by `SNACK_RUSH_V3 = SNACK_RUSH` at `677`.
- `FLUFFINBOTTOM_ATTENTION` (454-505) is registered nowhere. It is the only deck with Lord Fluffinbottom; 4 of 60 cards appear in no registered deck.

**Inside `cats_adapter.py`, to be replaced by the new bot:**
- the multi-shape zone probing (`_pile_size` 338-379, `_hand_card_ids` 385-415);
- `_hard_choose_activations` (862-914), which probes zone keys that never exist;
- every "Agent 1 may have" fallback.

**Effects that do nothing, 30 of 44 (rewrite, not delete):**

| Cards | Why they do nothing |
|---|---|
| All 10 Moods (rule change and Attention marker) | Key mismatch above; nothing handles `CATS_PILE_ACTIVATE` |
| Mister Whiskers | `LOOK_AT_HAND` is a no-op, `cats.py:460-463` |
| Mittens, Forbidden Houseplant, Empty Yogurt Cup, Stolen Hair Tie | Emit `CATS_PILE_ACTIVATE` markers nobody handles |
| Cinnamon Bun, Greg, Pillow Princess | `CATS_ROUND_START`/`END` are built but never dispatched (`cats.py:661-666`, `962-966`; the server drops them, `modes/cats.py:405-422`) |
| Sir Reginald II | `CATS_PILE_CAPPED` is appended but not dispatched, `cats.py:905-911` |
| Lord Fluffinbottom | `CATS_GAME_OVER` is not dispatched, `cats.py:1068-1074` |
| The +2 and +3 "gain score" parts | `LIFE_CHANGE` is ignored by `score_cats_player` |
| Princess Mayhem III, Heated Blanket, Window Perch's +1 | Score query has no `card_count`, so they add 0 (`cats.py:989-993`) |
| Cardboard Box | Adds +1 even at 5 or more cards |
| Bartholomew, Roast Chicken, Window Perch "draw 2" | Draw 1; `cats.py:451` reads `amount`, the cards write `count` |
| Reginald, Karen, Gary | Override dicts (`commanders.py:40-42`, `268-271`, `195-198`) are never read; grep finds no readers |
| Trinkets | Can only be played into the trick as Value-0 cards |

**Documents that are stale:**
- `docs/games/cats_punchlist.md` (its P0s are fixed or obsolete);
- `cats_phase1_retro.md`, `cats_phase2_retro.md`, `cats_5phase_skills_analysis.md`, `cats_10phase_skills_analysis.md` (process logs);
- `cats_llm_tournament_results.md`, `cats_deckbuilding_pass.md`, `cats_claude_strategy.md` (measured on truncated games with dead effects);
- `docs/strategy/cats.md` (wrong values; rewrite it from the new core);
- `docs/games/cats.md` (pile-tap abilities no card has);
- `docs/cats_rulebook.md`, `.html`, `.pdf` and `docs/templates/cats_rulebook_build.py` (old snack rule, dead commanders, not linked from the client);
- `frontend/src/data/rulesSheets/cats.md` (its "One quirk to know" claims pile abilities that do not exist);
- `prompts/ultra_ai/cats.md` (Ultra crashes);
- the comment in `CatsGameView.tsx:8` ("mock-data only").

**Tests that assert little:**
- `test_cats_first_set.py:239-246` passes if 40 cards *have* a setup function.
- `test_cats_first_set_full_game`, `test_cats_smoke_full_game` and `test_deck_plays_complete_game` (`test_cats_decks.py:73-104`) accept a game that stops when a hand empties. Their round driver returns on an empty hand and the loop then calls `finalize_game`.
- `test_mood_rule_replacement_changes_winner` (`test_cats_engine_patches.py:86`) and both Mood tests in `test_cats_p1p2_mechanics.py` use synthetic interceptors that write `"rule"`. They pass while every real Mood is dead.
- `test_cats_trick_manager_constructs` (`test_cats_smoke.py:233`) only checks construction.

## 6. What a player meets

**At rest.** One frame was counted from the code: round 1, the bot has Pounced, the human leads, Karen and Reginald are the Commanders.
- About 310 words are on screen.
- About 100 of those words are flavor:
  - the header line "A day in the life of a cat" and the time of day "Morning · the sunbeam crawls in" (`cats.tsx:110-116`, `319-343`);
  - 8 empty-pile captions such as "no couch claimed yet" (`124-129`);
  - the rule line "Sleek tonight. Highest Value still wins, but with poise." (`133-139`);
  - rotating quips (`142-151`, shown when the trick is empty);
  - the flavor halves of the card texts.
- 34 words are Commander text describing effects that do nothing.

**A card face.**
- A hand card (130×184 px) shows the name, Value, a Category chip, a type chip, a glyph, and the card's `text` in 10 px italic, clipped at 44 px (`cats.tsx:1285-1299`).
- Playable card faces average 17.5 words (median 18, maximum 25, over 54 cards).
- Rules and flavor share one `text` field. By a keyword estimate, 45% of the 791 card-text words are flavor-only sentences.
- 35 of 54 texts run past about 66 characters (an estimate of the visible length) and get clipped. Whispertoes' only rule ("Draw when wins a trick") comes last, so it is the part that gets cut.

**Where flavor shows.**
- On every hand and trick card face.
- In the hover tooltip (`title={card.text}`, `1212`).
- In full on both Commander cards (`1370-1377`).
- In the inspector opened by a click.
- There is no right-click handler in `cats.tsx` and no separate flavor field.

**What happened and whose turn it is.**
- When the bot wins a trick, the server resolves, claims, ends the round and plays the bot's next Pounce in a single request (`modes/cats.py:368-393`). The player only sees the next round. The result of the last trick never appears.
- The "You won the trick" banner needs `phase === 'resolve'` and a winner (`cats.tsx:630`). The serializer reports `claim` whenever a winner exists (`session.py:2741-2749`), so the banner can never show.
- The server writes a game log (`modes/cats.py:494-504`), but the Cats adapter leaves `includes_game_log_in_state` False (`mode_adapter.py:319-321`). The board has no log either.
- "Leading this round: you" (`cats.tsx:349`) means you play *second*, the reverse of the usual trick-taking meaning.
- The trick slots are labelled Pounce and Counter, never you and them.
- Nothing says "play a card now" or "pick a pile now".
- There is no running score.
- The pile helper promises "+2 per Trinket" (`cats.tsx:73`), which cannot happen.

**Breaks the code shows.**
- **Softlock at about round 6** (probe: 2 of 2 games). There is no pass, no message and no way to continue.
- The winner glow lights both cards whenever you win and neither when you lose (`cats.tsx:600-604`, `617-621`).
- A Snack-forced or capped claim is silently rerouted. You click Territory and the cards land in Snack or Attention.
- Watch-bot shows round 1 forever, and then the game is over with no winner.
- The Ultra difficulty fails to start.
- Sneaky tricks are decided by values the client never receives (`session.py:2679-2681` sends only the printed Value), so a lower card can visibly beat a higher one with no explanation.
- Trinkets cannot be attached.
- The Deckbuilder builds Cats decks that a match ignores, because `match.py:700-707` accepts only `CATS_DECKS` names.

**Rules, wiki and introduction today.**
- A rules slide-over opens with `?` (`frontend/src/data/rulesSheets/cats.md`, 208 words, with one false paragraph).
- A rulebook exists in `docs/cats_rulebook.{md,html,pdf}`. Nothing in the client links to it, and it states the old snack rule and dead Commander effects.
- There is no wiki and no introduction. Roguelike games ship `wiki/index.html` (`frontend/src/roguelike/games.ts:23-24`); the draft door has no equivalent.

## 7. Units of work, smallest first

1. **Fix the softlock.**
   - Change: in `end_round`, refill any empty hand to 5 (not only when both are empty). If a player has no card at all, the other player wins the trick.
   - Prove: a test plays 200 seeded human-vs-bot games through `CatsModeAdapter.handle_action` with a scripted human, and every game reaches `game_over` at round 9.
   - Depends on: nothing.
2. **Make Ultra start.**
   - Change: map `ultra` to `hard` for Cats in `modes/cats.py:42-77`, or hide Ultra for Cats on Home. Delete `prompts/ultra_ai/cats.md` if mapped.
   - Prove: `create_match(ai_difficulty="ultra")` plus `start_game` succeeds.
   - Depends on: nothing.
3. **Make Watch-bot play Cats.**
   - Change: `run_bot_game` delegates Cats to `CatsModeAdapter.run_game_loop` (as Clankers does, `bot_game.py:628-637`), driving rounds with the same helpers as the human path. Delete `cats_turn.py`, `cats_combat.py` and their test references (about 2,490 lines).
   - Prove: one Watch-bot game reaches round 9, records 9 replay frames, and has a winner or a draw.
   - Depends on: unit 1.
4. **Delete the dead LLM path and stale documents.**
   - Change: delete `cats_llm_adapter.py`, the two LLM scripts, `test_cats_llm.py`, and the eleven stale documents listed in section 5.
   - Prove: grep finds no importers, and the Cats tests still pass.
   - Depends on: nothing.
5. **Show what happened.**
   - Change: the server keeps `last_trick` (both cards with owner, rule, hidden values if Sneaky, winner, pile and points gained) in the Cats payload, and turns on the game log. The board shows the last trick for a beat, labels the cards "you" and "them", shows a one-line prompt ("Play a card", "Pick a pile — Snack is forced"), shows the running score per pile and in total, and fixes the winner glow. Rename lead and follower to "plays first" and "plays second".
   - Prove: a vitest renders the claim, AI-won and Sneaky frames, and a server test asserts that `last_trick` is filled after an AI-won round.
   - Depends on: unit 1.
6. **Cut the text.**
   - Change: split `text` into rules text (12 words or fewer, written for what the card does after unit 8) and `flavor`. The face shows the Value, the Category icon and the rules with icons for on-win, on-lose and enter-pile. Flavor shows only on right-click. Remove the idle quips, time of day, empty-pile captions and rule flavor lines.
   - Prove: a test asserts every face is 15 words or fewer, and a vitest shows that flavor appears only after `contextmenu`.
   - Depends on: unit 8 for the final wording, but it can start now.
7. **Settle the design calls for dead mechanisms.** The recommendation, mine:
   - Print the Sneaky value on the card as a second number.
   - Make Trinkets attach instead of being played into the trick (playing one forfeits that trick), or cut the type.
   - Keep the Commanders, but give each an effect the pure core expresses.
   - Rewrite the Moods' Attention markers as a per-player attention counter.
   - Prove: these decisions are recorded in the wiki source, and unit 8 implements them.
8. **Build the pure core.**
   - Change: add `src/engine/cats_core.py` with frozen state, `legal_actions(state, player)`, `apply(state, action)`, `score`, and refill. Card effects are a data table covering all 60 cards (draw N on win, lose or enter pile; rule override; score bonus; cap change; attention mark; round-start and round-end triggers).
   - Prove: one fire test per card that asserts the state change its rules text states, plus a property test that random legal play always ends at round 9.
   - Depends on: unit 7.
9. **Switch the server to the core.**
   - Change: `modes/cats.py` and `_serialize_cats_state` use `cats_core`. Delete the interceptor path in `cats.py` (`_dispatch_interceptors`, `make_pile_activated`, `activate_pile_card`, `attach_trinket` if cut), the `CATS_KNOCK_OVER` action and button, and the synthetic-interceptor tests.
   - Prove: the server tests and the 200-game test from unit 1 pass on the core.
   - Depends on: unit 8.
10. **Scripted bot (medium).**
    - Change: build the section-2 priorities on `legal_actions` and use the exact pile table.
    - Prove: it beats random in at least 90% and the old hard bot in at least 60% of 2,000 seat-balanced games, and takes under 50 µs per decision.
    - Depends on: unit 9.
11. **Search bot (hard).**
    - Change: build determinized search (16-64 sampled opponent hands, unit-10 rollouts, best-response Counter) with a 50 ms budget. It never reads the hidden hand.
    - Prove: it beats medium in at least 60% of 2,000 seat-balanced games, its p95 decision time is under 50 ms, and a test asserts the bot's view holds no `HAND_<opp>` ids.
    - Depends on: unit 10.
12. **Wiki.**
    - Change: generate a read-only page from `cats_core` and the card table: rules, scoring table, all 60 cards (Value, Sneaky value, Category, rules text) and exact mechanics. Link it from Home and the board.
    - Prove: a test checks that every number in the wiki equals the core's constant, and a link check passes.
    - Depends on: unit 9.
13. **Two-screen introduction.**
    - Change: screen 1 shows a round (first player sets the rule by Category, second player answers, winner). Screen 2 shows the claim and the pile table. It appears on first play, can be reopened, and stays under 60 words per screen.
    - Prove: a vitest checks the first-visit and dismiss behaviour.
    - Depends on: unit 5.
14. **Retune the decks.**
    - Change: rebuild the 6 decks as pinnacles under live effects with the search bot. Delete the dead `SNACK_RUSH_V3` literal and `FLUFFINBOTTOM_ATTENTION`, or register the latter. Rewrite `docs/strategy/cats.md` from measured play.
    - Prove: seat-balanced tournaments with `--wall-deadline` show every deck in the 35-65% band.
    - Depends on: unit 11.
