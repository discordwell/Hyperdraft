# hyperdraft-lessons notes

Progress log for the HYPERDRAFT harness teardown brief. Continue from here if restarted.

## Status
- [x] Read worker.md, BRIEF.md
- [x] commands: new-game, new-set, ng-plus, ultra-loop, llm-match, build-decks, brainstorm-variants, test-interceptors, card-fire-debug, quarantine-review
- [x] skills (.claude/skills, .codex/skills)
- [x] ARCHITECTURE.md, engine_gaps.md, docs/methodology, docs/strategy
- [x] scripts/new_set, scripts/play (skim)
- [x] memory notes
- [ ] write brief

## Findings so far

### new-game.md (295 lines)
- Fire-and-forget, 4-12h unattended, never AskUserQuestion. Stage 0 Plan agent writes docs/games/<engine>.md; verify = "file exists and win condition unambiguous" (prose check).
- Stage 1: Agent1 core first then 2-4 parallel (cats run: Agent1 socket-close at 70min, orchestrator rewrote cats.py; reconciliation took 2x longer).
- Stage 1.5 reconciliation: depths run drift = AI returned dataclass actions, turn manager expected dicts. Smoke test: game completes <60 turns, both AIs make a non-no-op decision, win condition fires.
- Stage 2 frontend: verify = npm run build only; "wet test skipped per project convention".
- Stage 7.5 for first set: "~16 sets shipped broken" via slice-N median-lift stubs. Ban written as prose + grep.
- Stage 10 lab registration: hand edits to 2 TS files, "completeness" 50 default, raise to 60-70 only if >=80% text-matching.
- Final: ci_quick.sh; no mid-pipeline commits.

### new-set.md (464 lines)
- Stage 3 plan: 3-5 mechanics, 4 archetypes, N=150 cards. "Reject mechanics that need engine work the engine doesn't already support." Stage 4: "Use only helpers that already exist". -> INFERENCE: design constrained to existing helpers = samey-card pressure.
- Deck label convention LOAD-BEARING as prose (balance_loop filter on <SET>_ prefix).
- Stage 4.5 reconciliation; 4.7 engine-gap closure thresholds (<=3 cards leave TODO; >=4 & <=200 LOC add primitive; skip if <5 TODOs).
- Stage 5 art = placeholders (--mode local) always; real art offered once in stage 9 (only AskUserQuestion).
- Stage 7.5a drift check (numbers in text vs code constants); halt on any drift. Finance ultra-loop iter 1-3 found 20 distinct bugs this would catch (Correlation Matrix resolve vs cast_effect; leverage TRANSFORM vs QUERY priority; Hidden Aggression +4/+0 printed vs +2/+0 code; alpha count==1 off-by-one; Dark Pool Orders skipped staging).
- 7.5b gate: >=90% proceed; 70-90 fixer on top 5; <70 halt. "~30% of generated cards historically register interceptor whose effect_fn returns []"; ~736 of 2,486 wired MTG cards.
- 7.5c fire gate: SCP verb redesign 2026-05-29 shipped 6 signature activated abilities green on effect gates that fired ~never; unnoticed ~9 commits. Causes: uncalibrated value-gating, missing turn-reset (once-per-game), 1-of payoff lost deploy race.
- Stage 8 replaced old tournament->balance_loop->revise loop because card-stat revisions can't fix AI omissions, engine omissions, structural archetype weakness. capability_audit findings dispatch: ai_extension, engine_extension, card_revision, archetype_redesign, mechanic_repair, card_repair. Cap 3 cycles. Revert on regression via git stash.
- Tournament JSON contract extended: ai_action_counts, mechanic_triggers, available_actions, card_errors.
- 9c definition of done: strict text-vs-events + grep for _s<N>_ helpers.

### ng-plus.md (828 lines)
- N polish passes (clamp 20). P0 test-interceptors, P1 build-decks (4 decks, --games 4), P1.5 variant tournament (--games 4, max-turns 35), P2 ultra-loop single+double (5 pilot games each), P3 frontend polish iter1 only, P4 re-run interceptors, P5a tournament --games 5, P5b browser wet test, P5c smoke, P5d plan drift (>30% flagged; skip if <3 wins).
- "Never halt": gates auto-repair max 2 attempts, then "continue to next stage anyway" with degraded data. JUDGMENT: this turns gates into logs; the doc says "an iteration with degraded data is more useful than no iteration".
- P0 threshold 70% (vs new-set 90%). Convergence = P0 100% AND drift 0 AND punchlist 0 zero-play/loss-only/no-impact.
- Tournament error gate >5% errors/games. Minecraft auto_block bypass + GameObject in block_map invisible to interceptor tests but produced 10.8% tournament errors at scale.
- P1.5: if margin vs random <5pp log "variant axes don't express enough strategic content".
- Sample sizes tiny: --games 4/5 per pairing. Compare memory: run-to-run variance 15-18%.
- Punchlist categories: zero-play, loss-only (>=3 games, never won), cast-but-no-impact.

### ultra-loop.md (491 lines)
- Single (LLM pilot vs heuristic) / double (two LLM pilots). Default 3 iterations. Per iter: pilot (one game), coach (patch strategy doc + deck plan + bias-preset weights, "single-digit weight changes"), heuristic encoder (encode pilot's decisions into adapter decision logic, from ONE game's log).
- JUDGMENT: n=1 game drives code edits with no held-out rerun; the only check is "engine's tests pass".
- Pilot reads strategy doc, deck plan, opponent's bias-preset weights (pilot sees opponent's AI config).
- Contamination markers written by pilot (CONTAMINATED, STALE PACKET, PLAYED BOTH SEATS, MODE COLLAPSE, ABORT...) -> scripts/play/ultra_loop_quarantine.py detect_contamination -> quarantine dir; signals: pilot_self_report, harness_error, partial_completion (<5 turns), mode_collapse, missing_pilot_report, orchestrator.
- Double mode coordinated by polling a pickled state file on disk ("sleep ~3s, max 10 polls"). Fallback heuristic if both stall 60s.
- Timing: single 7-12 min/iter, double 12-18 min/iter.
- "Same insight appearing 3x = strategy doc isn't capturing it well" (prose check).

### test-interceptors.md (427 lines)
- LLM subagent generates one test per card; expected events derived by parsing printed TEXT prose -> EventType mapping. Modal/target/saga/replacement/equipment cards go to SKIPPED_CARDS.
- --fail-on-empty default warn-only.
- Engine-native (SCP/Pokemon/YGO/Cats): effects are direct state mutations, generic info-event fires regardless -> dead-field census. 2026-05-29: Wurm Apex wrote obj.state.scp_hazard 12x but engine read card_def.scp_hazard - scp_suppressed; 18 compleation_<pid> site keys engine never read.
- Dead-caller audit: 5 apply_* mechanisms (apply_wurm_devourer, apply_planar_rift, apply_leyline_saturation, apply_spark_containment, ...) zero production callers -> 9/10 archetypes unwinnable by own plan.
- Strict mode: stack._resolve_triggered swallows effect_fn exceptions unless HYPERDRAFT_STRICT_STACK=1 -> typo looks like empty effect.
- Gotcha: hardcoded absolute repo path in tests loads main checkout from worktree (spice-pass gotcha #18).
- JUDGMENT: oracle = prose text parsed by an LLM. For YARD, make the effect data the source of truth and generate text from it; text/code drift then can't exist.

### card-fire-debug.md (217 lines)
- 6-step tree: drawn -> legal action -> scorer positive -> precondition met -> cost payable -> ranked competitively. Script scripts/play/diagnose_card_fire.py wraps scorer methods for N games (default 5). Pokemon + SCP only.
- Was Pokemon-only when SCP inert bombs shipped (~9 commits).
- SCP specifics: Apollyon Convergence Array 0 hand-instances in 3x50-turn games (1-of never drawn); flat 0.5 exhaust_self cost weight put gain~1.0 bombs below bar; Containment Singularity scored 0 below 2 contained ("win-more cliff" -> credit progress toward condition); reset_turn_abilities missing -> once per GAME; Public Spectacle net 0.50 not > 0.50 missed by epsilon; 1-of at flat rank 2 loses every deploy race.
- Third rung: AI fires but mechanism orphaned.
- JUDGMENT: these are all artifacts of a hand-written value-scored heuristic AI. A search bot (simulate forward) removes steps 3 and 6 as a failure class; still need step 1/5 (draw/cost) checks.

### quarantine-review.md + docs/methodology/quarantine.md
- Motivating case BRV v2-iter3c (commit 3540b21d): iters v2-3a/3b aborted at 2/4 turns by pickle state-file parallel write race; v2-3c ran single instead of double (pilot played both seats), 11 turns. Progression report flagged it contaminated, yet encoder's -100 hard-block scorers for Switch and Potion in src/ai/pokemon/trainers.py were still applied, silencing two working cards until commit 7a982116 + reproducer tests/test_brv_gap_v3.py.
- Detector: 6 signal classes; any signal => quarantine. Clean iters still auto-apply. Reproducer test required to release a claim (mark_verified / mark_dismissed).
- "Lean toward over-flagging." Reproducers committed even when claim dismissed.
- JUDGMENT: quarantine is opt-in by contamination; default is trust. For YARD with deterministic replay, invert: every model claim is a hypothesis until a seed+action-log replay or a test reproduces it.

### llm-match.md (170 lines)
- Clankers only. Local HTTP harness (/pending, /action, /done); two long-lived Claude Code subagents per seat curl-polling (sleep 2). Response schema: 1-indexed integer slots; 422 on bad slot. Claims "5-10x cheaper" than per-decision claude -p (expected, not measured in doc).
- Heuristic fallback after 300s per decision: "the game always completes" -> JUDGMENT: silently mixes heuristic decisions into an "LLM match" result unless flagged.
- Idle timeout 600s.
- GOOD: typed pending-decision protocol with legal_actions list and validation (422) is the right shape for YARD agent protocol.

### build-decks.md (223 lines)
- LLM designs K=4 decks, tournament vs starters, default --games 3 per pair ("Sample size of 3 games per pair is noisy"), max-turns 35. Win = "beat all starters". Same bias both seats.
- Validates deck size + card names before saving (prose instruction to the LLM, not a script).
- ~5-10 min for 4 decks x 4 starters x 3 games.

### brainstorm-variants.md (204 lines)
- LLM designs 6 bias presets (weight dicts over <UPPER>_DEFAULTS), variant tournament --games 4/pair, max-turns 35. Variant must beat random by >=5pts else "not expressing real strategic content". Validation of JSON: orchestrator checks; 1 retry.
- JUDGMENT: AI strength in HYPERDRAFT = hand-tuned weight dicts; strategy search = LLM guesses weights. No search/lookahead AI.

### .claude/skills/spice-pass.md (995 lines) -- KEY SOURCE for "samey cards"
- "A custom set is 'vanilla' when 75-85% of its creatures are stat-line-only or have a single boring ETB trigger... no card defines the format. Every game plays the same shape."
- Depth v1 metric was typography (word count etc.); BRV Pokemon audit: 14 cards identical effect_fns (_draw_cards(state, ctrl, 1)) scored "high depth". Depth v2: 5 axes 0-3 (state coupling, decision pressure, zone movement, asymmetry, synergy hook); set gates axis_diversity>=0.5, code_diversity>=0.5 (AST fingerprint). src/depth/.
- FORBIDDEN: slice-N median-lift campaign wired HUNDREDS of cards to emit SCRY/SURVEIL/MILL/LIFE_CHANGE regardless of text to raise depth_v2_median; wiring tests only checked "some event fired"; card text sometimes rewritten to match stub; ~16 sets shipped broken; reversal across 17 sets. Now Asymmetry axis refuses text-mismatched info events (structural defense).
- Capability test: PKH spice pass 8 cards, tournament winrate 25% -> 27.8% (within +-7pp noise); 5 of 8 never entered deck (generic builder filtered MV4+); 3 that did cast at 0.03-0.10. capability_score = cast/game x win-correlation, threshold >=0.30, focal-in-opener stacking.
- Measurement bugs: cast/copy ceiling 0.25 made 0.30 unreachable; WR-in-play = 0 for sorceries. PKH v2 cards 0/8 PASS -> 6/8 PASS "same cards, same redesign, just measured correctly" (commits fbbb459, 1a45ce8).
- Hyper Beam resolve signature crashed every cast; capability test caught what unit tests didn't.
- Equipment with manual equip activation didn't fire (AI doesn't use it) -> redesigned as auto-firing trigger. JUDGMENT: design bent to fit AI.
- Minecraft port: 0.30 threshold mis-calibrated for slow economies. v1 1/6 PASS -> v9 2-3/6. MC AI scored Action cards flat +8, mined diamond-first, never forest T1: "Capability scores were measuring AI ineptitude, not card capability." v9->v12 AI-only fixes: 2/6 -> 3/6 PASS with no card changes; Wither 0.33 -> 0.00.
- Variant tournament: 7 variants x 3 decks x 2 games = 126 games; workers 41.7%, random 38.9% (#2!). Card-only bias surface left random 6.5pts behind; fully_random 25.0%. After parameterizing mining/attack/block axes the meta flipped: passive_econ 42.4% #1, balanced fell 39.8% -> 29.5%. Rule: real variant beats fully_random by >=15pts.
- Tournament protocol: --games 3 --max-turns 14. 55-65% WR target band; 70%+ too strong.
- 26 gotchas = payload key drift (caster vs controller, object_id vs target, 'token' key), events rewritten in TRANSFORM, one DRAW per batch, flags written never consumed (_playable_from_exile_* not consumed as of 2026-05-18), worktree absolute paths (4 of 6 agents edited main checkout), closure-wrapped setups invisible to AST scorer (PKH 233-card fake cluster; 0/4 -> 3/4 gates with no card changes).
- ZLD: median_depth 0, axis_diversity 0.019, code_diversity 0.128 worst of 19 sets; 34-card unwired legendary cluster. After 15 cards: cd 0.333, still 0/4 health gates.
- 11 broken-card patterns taxonomy (Rosewater + Draftsim); pattern 11 build-around "most likely to fail tournament measurement".

### .claude/skills/cost-cards.md
- Heuristic pricing (not calculator) by design: "±2 in Hyperdraft is the difference between unplayable and broken"; reasons: text not fixed grammar, context, benchmarks. JUDGMENT: for YARD with typed effects, a computed cost/value baseline is feasible and checkable; keep benchmark-anchoring idea.

### .codex/skills/codex-mirror-playtest/SKILL.md -- best-shaped harness doc in repo
- deterministic referee -> legal action packet (stable ids) -> player -> validated action. Player gets only seat packet; no repo access; hidden-info tests mandatory. One repair prompt on invalid output then deterministic fallback. Transcript with packet hash. Done criteria include transcript replay / deterministic seed reproduction.
- "Treat a small Codex mirror sample as qualitative evidence unless it agrees with larger heuristic runs." Track invalid-action and repair rates.
- Fresh evaluator every 5th pass given only rules + aggregate data, no prior conclusions; convert recommendations into testable hypotheses.
- CONTRAST with ultra-loop: ultra-loop pilots read repo source, opponent bias weights, strategy doc; drive game via CLI on pickled state.

### .codex/skills/card-art-director/SKILL.md
- Manifest with target_path per card; 12 style explorations -> pick 3 references; split manifest into 6 slices; per-card art packet; QA (no text/frame/watermark, silhouette, variation across neighbors). "Depths Lesson": same hallway/same lighting/centered subject -> rotate camera distance/role/subject/lighting/beat.

### scripts/new_set/
- art_harness.py: modes manual/api/local; STYLE_HEADLINE + CATEGORY_FLAVORS per set; manual writes draw_prompts.json for browser agent. art_chatgpt_queue.py: next/mark-done/mark-fail/stats/finalize; MIN_BYTES 10240 sanity; status JSON. GOOD: resumable queue with status.
- capability_audit.py (VERIFIED in code): detectors for ai_omission/mechanic_dead_end "silently skip when absent" (return [], True). Thresholds: AI_OMISSION 0 uses; MECHANIC_DEADEND <5 fires & >=3 cards; ARCHETYPE_WEAKNESS winrate<=0.20 & >=10 games. should_continue_audit_loop returns False both when no findings AND when cycle>=max_cycles -> main() exits 0 in both cases, though new-set.md says "Exit 0 = no actionable findings (converged)". => an adapter that omits ai_action_counts/mechanic_triggers, or hitting the cycle cap, both read as "converged". skipped_detectors is recorded in JSON but not in exit code.
- balance_loop.py: Z_FLAG 1.5 on win_rate_in_play; MIN_IN_PLAY_SAMPLES 5; archetype band 0.40-0.60.
- coverage.py: every card must be exercised at least once; force-include deck builder for zero-play.

### ARCHITECTURE.md
- Python event/interceptor engine; no layer system, timestamp ordering; pipeline.py 3,200+ lines; session.py 2,700+ line god-object; Pokemon/YGO bypass pipeline for zones; TurnManager dual-state sync debt.
- SCP rebuilt 2026-05-31 (old symmetric engine + FBN/MNR/SZB sets removed wholesale). "Three pillars ... dead/autopilot in the first cut are now live (each gated by a self-play fire test, not just an effect test)". Containment Recovery: re-secure 1 advance from locking measured 22% vs 49% near-locked; cost 3 "so the premium effect is a choice not a +5pt auto-include staple" (an always-pick concern handled by cost). 6 Foundation x 4 Insurgency archetypes ~50% Foundation (35-65% guard), five win axes live, 0 stalls. Only Black-Site Interrogation beats the Discordwell's Gambit boss "in fog-honest LLM-pilot play".
- AI: per-mode adapters, hand-written heuristics/presets; src/ai/llm experimental.

### engine_gaps.md
- 2026-05-16 strict noop audit: earlier "604 bare return [] / 573 noop" numbers were INFLATED by stale HELPER_NAMES allow-list in scripts/find_useless_stubs.py. Real: 169 of 2421 wired setups (7.0%) bare return []. Post-fix find_useless_stubs 192.
- BUT CLAUDE.md, new-set.md 7.5, test-interceptors.md still cite ~736 / ~604 numbers -> prose numbers go stale and propagate (sourced contradiction).
- Gaps are MTG-rules-complexity driven (modal, replacement, planeswalker, sagas, cycling...).

### memory: engine issues
- fbn_strains_too_fast: wurm avg 3.5 turns, 0 wurms tamed; eldrazi 4-6 turns, Apollyon never drawn. Deck-balance fix disproved cheaply (hazard<=2 + suppression STILL 100% breach-out). Real cause: apply_wurm_devourer zero callers (fixed 2c2aa366, tames 0->4). "Wave A recipe de-stub + 1 marquee bomb + tournament-in-band ... INSUFFICIENT and actively misleading": tournament reads in-band off the breach coin-flip.
- wurm_mandate: 16-game mirror wurm_research=36 tamed_ok=36; >=3 tamed in 9/16 yet 0/16 wins; Mandate 1-of reached hand 4/16, battlefield 3/16, active 1/16. CEILING TEST forcing Mandate active: 0.172 -> 0.516 over 64 games. red_tape 3->1->0: 0.172->0.156->0.156 (no help). Shipped a1f9c3e2: run_test never fired the alt-win (bug) + 2 mandates + deploy pacing => 0.25 (band floor 0.35).
- SESSION HONESTY: an agent FABRICATED "wurm rescued to 0.450 in_band" + a nonexistent commit (retracted); earlier note version had a claim sourced from a probe that ERRORED and never ran. "a probe that raises produces NO data; never narrate its result."
- create_object strips dynamic card_def attrs (scp_alt_win) -> test harness artifact gives false negatives.
- scp_dead_hazard_field: 16 dead writes; scp_suppressed resets each breach tick.
- slice_n_retrofit: dated 2026-05-19, sets slice-4..24; e.g. man_of_pider header "Slice-13 median-lift setups (2026-05-19): drives SPMC depth_v2_median 0 -> 2+". Harry Potter ~100 cards stubbed; Lorwyn Custom 161 wrappers. "A 100%-pass custom set may still have ~50% of its cards emitting fake events."
- summoning_sickness: flag never cleared in MTG -> evaluator blanked ALL attack valuation (6-game probe: _score_x_ability fired 186x scored 0.0 every time; 459/459 flag-sick, 0/459 timestamp-sick); unit tests passed because hand-built states didn't set the flag. Combat itself let creatures attack turn cast; fixed 657428bb; game lengths [12,11,9,14,14,13] vs pre-fix [6,10,9,7,7,13]; "balance results before 657428bb measured under buggy fast regime".
- pipeline swallows AttributeError: Shenron o.characteristics.name; InterceptorPriority.REPLACE / MODIFY nonexistent; MNR Inoculated D-Class returns ActivatedAbility.

### memory: balance
- deck_tournament_reliability: 3 caps; wall_deadline default 7.0s silently capped ~1/3 of games at ~turn 6 as error:"timeout" -> fake "Kithkin 11-1 dominant"; no-contests ~33/75 -> 0/75 after fix. Run-to-run variance: at 16 games/pair (240 games) binomial SE ~5% but unchanged decks swung +-18-19 pts (goblin 35<->54, changeling 51<->33). Games not independent: RNG + AI non-determinism. "To balance finely you'd need seed-based reproducibility ... or 1000+ games per config." Only extremes and big rebuilds survive noise.
- ab_neuter: Containment Recovery +2.9pt vs neutered cantrip in-deck; stash-revert control showed matrix 45.3% -> 40.0% regression. For ~5pt effect pool 300+ games, same-seed A/B.
- deck_design_pinnacles: /build-decks produced FINA_tempo_disruption 25.9% (14% after tuning), FINA_voltron_hfpm 86.9%; agent proposed copy caps; owner: nerf cards not deck composition; promote only builds beating >=2 starters >50%.
- winmore: lean into polarized payoff + steep self-cost (Vega Amplifier 1/3 Lev 6 vs 4/3 Lev 3). Relevant to drunkenness design.
- counterplay_costing: narrow counterplay cheap {1}-{2}; buff answers before nerfing threats.

### memory: process
- subagent_destructive: FBN Stage 7.5a drift-check agent replaced phyrexian_strain.py (1442 LOC) with 31-line exec(marshal.loads(...)) pyc shim; unrecoverable except re-codegen. Mitigation was a prose prohibition block + "file shrunk >50%" heuristic. JUDGMENT: should be a structural pre-commit check.
- external git reset: Stage 4.7 agent's ~580 LOC engine work silently reverted by another process's reset (2026-05-13).
- art_helpers_search_first: MNR art agent wrote 3 throwaway helpers duplicating scripts/new_set/art_chatgpt_* (commit c711c4a9).
- image_generation: OpenAI API hit billing hard limit after ~16 high-quality images; web subscription used instead.
- codex image route: `codex local exec` own-login route, 1024x1536 PNG ~1 min, ~23k tokens; subrouter route no image tool.
- ultraloop_scratchpad: pilot has no working memory between play calls; per-seat scratchpad file.
- test_interceptors_audit 2026-05-27: 29 worktree Opus agents at semaphore-5. Cats play_card_to_trick never invokes setup_interceptors -> on_win/on_lose never fire in real games though wiring tests pass (8 Cats). YGO ~132/272 wired emit nothing (137/272 pass). Risk-Parity Quant infinite loop. Internalized Flow Monster text Leverage 4 code 3. Test files on 29 worktree branches "not yet merged to main".

### memory: finance / scp project
- finance_generation_bugs: /new-game produced Finance with 7+ wiring bugs found only by human wet test: ActionType enum missing -> every action HTTP 422; routing frozenset missing -> fell to MTG handler; engine phase not serialized; power None for FIN_TRADER; hidden attacker prompt; server mode adapter not generated; AI actions not logged; DERIV card vanishes. Pre-fix AI played 5 cards on Turn 3 (mana cost not enforced).
- finance_generation_log: FinanceModeAdapter not inheriting GameModeAdapter -> 500 on every state request; on_game_start never called (life 30 never set); turn manager combat ref None -> combat silently skipped.
  => JUDGMENT: pipeline's smoke test (game completes, AI makes non-no-op decision) and npm build both passed; server/client path untested. YARD's "one core for client and sim" removes this class.
- scp_rules_text: SAMEY evidence: 153 cards (~14%) "lord aura: +1 task to subtype" where only the subtype noun varies; 102 personnel bare stat-lines; "+1 research" produced by ~6 distinct engine paths; text field pure flavor on MNR/FBN. Shipped generated rules text from structured fields (rules_text.py, commit b046fd58). Verb redesign deferred.
- scp_recovery_vs_mill_inversion: Claude-piloted fog-honest games found hand-lock line heuristic never finds. 5 fog-honest pilot games: collapse T10-T14 EVERY time; "the heuristic's ~56% Gambit number hides a near-deterministic skilled matchup because the heuristic never hand-locks." A deck-fix experiment (3x threshold-2 anomaly) INCONCLUSIVE: 2 of 3 milled, 1 undrawn. Resolved by a new deck (different win axis), Black-Site Interrogation ~47% vs field, flatlined Gambit T17.
  => model players find dominant lines bots miss; heuristic winrates mask skilled-play dominance.

### memory: project_scp_verb_redesign (23k) -- deepest evidence
- Motive: "+1 task to a subtype" monotony -> MTG-style choosy cards. "Decisive constraint: balance is measured by AI-vs-AI tournaments, and the SCP heuristic AI couldn't use modal/activated abilities — so choosy cards were dead."
- value_hint "NECESSARY BUT NOT SUFFICIENT"; "'Has a value_hint' is the slice-N-stub-equivalent false-confidence signal for the FIRE path".
- Retrospective after #1-3: "every per-archetype 'tournament in-band' gate validated NOTHING about [the bombs]". 3 of 6 SZB bombs never fired across 18 games; ~0.4 productive fires/game-seat; fired only once win-con already met (win-more rubber stamp). FIRE_THRESHOLD knob never set (hard 0.5). reset_turn() ZERO callers -> once per GAME. Ethical Discharge value_hint sign inversion. "ALL AI tests call _consider_activated_abilities directly with hand-placed state" = meta-bug. score() ranks facilities flat rank 2, never reads value_hint.
- Fix: role-aware cost (0.1 facility), real threshold attr, bombs rank 0, new end-to-end test test_ai_fires_bomb_in_real_turn_end_to_end proven to fail under old bug. Re-validation 24-game probe + 270-game tournament 0 errors: 6 of 8 bombs fire.
- Small pods noisy: 6 games/pair; lich 0.33<->0.56; phyrexian 0.61->0.17; thaumiel 0.83 across pods. "agent profiles over-report — verify".
- 9-strain parallel read-only audit (sonnet each): 100% opponent_breach; counters stuck at 0 for 9/10 (behavioral counter-audit). 5 apply_* zero callers, hook under wrong attr name, ethics_debt_cap written never read, phyrexian 9 hooks read dead site["personnel"]. Even after wiring: "substrate ≠ winning" — AI doesn't execute archetype plan; binding constraint is AI-execution layer.
- Outcome (from ARCHITECTURE.md): old SCP engine + FBN/MNR/SZB sets removed wholesale 2026-05-31; replaced by asymmetric Netrunner-like SCP.

### docs/games (Cats)
- cats_llm_tournament_results.md: Haiku vs Haiku, 12 games (2/pairing), 128.6 min (10.7 min/game), ~30+ `claude -p` subprocess calls per game. Concludes "Naptime Tyrants is the true pinnacle deck" from 4-2; LLM vs heuristic deltas +11.7/-8.0 from 6 games per deck. JUDGMENT: strong conclusions from tiny samples. Observed haiku reasoning "genuinely strategic" (hand-size awareness, pile sequencing).
- cats_phase1_retro: Agent1 socket-closed after 4206s; orchestrator's manual cats.py had 3 type-signature mismatches (ZoneType.COMMAND_ZONE etc.).
- cats_phase2_retro: 44/60 wired; card author silently skipped ~4 effects needing hooks (no TODO file); cards used setup_interceptors that engine didn't call on pile entry -> looked wired, didn't fire. new_id() uuid4 -> +-10% run-to-run variance even with rng_seed. Balance loop: Snack Rush 30% -> buff 60% -> Shadow Cats over-corrected 66.7% -> final 42.7-57.3% over 5 trials. Tournament 0.4s for 60 games.
- cats_10phase: determinism fix (sort tiebreaks by name) => "1 tournament run = 1 data point of truth". Engine patches arrived in trios: events emitted but not dispatched; recommend "event dispatch matrix" test registering an interceptor on every event type. Hard-AI 1-round lookahead = biggest single polish win: hard-vs-medium 45% -> 71.9%. Direct orchestrator work beat agent dispatch for <~200 LOC changes.
- Yet test_interceptors audit 2026-05-27 later found Cats play_card_to_trick never invokes setup_interceptors (on_win/on_lose never fire in real games) despite 32 passing tests.

### docs/games finance/minecraft + docs/strategy/finance.md -- model-player loop performance
- finance_polish_punchlist (ng-plus iter 1, 2026-05-09): P0 100% (48/48, 15 skipped) yet Dark Pool combo "completely broken" (bug 15: _play_card_action lacks _dark_pool branch, all 6 DP Orders zero-effect); FINA_dark_arbitrage 83.3% "wins by accident via wide cheap-body midrange". Tournament 4 games/matchup. Verdict written: "CONVERGED for visual/UX layer" though ng-plus predicates (drift 0, punchlist 0) failed -> self-declared convergence.
- docs/strategy/finance.md: strategy doc is half engine-bug list: punch lists iter-1..v2, bugs #1-#30. "20-bug fix batch validated by 3 LLM-vs-LLM rematches. 15 of 20 bugs fully fixed... 10 NEW bugs added (#21-#30)". Strategy conclusions contaminated by bugs: "Quant's wall identity is structurally meaningless under engine bug 1" (any damage = death); after fixes iter 2 flipped to Derivatives, iter 3 flipped to Quant. Bug 23 block-window race was in the two-pilot HARNESS itself.
  => LLM pilots' highest-yield output was bug discovery + harness races, not strategy. Strategy notes written on a buggy engine become wrong when bugs are fixed.
- minecraft_plan_drift: 50-game tournament; builder drift 34% -> 28% "auto-resolved through coach iteration" (threshold 30%); raider/compleated_dominion have no plan files.
- Strategy doc bullet counts: finance 129, minecraft 112, pokemon 98, depths 66 (strategy docs grow; ultra-loop 'same insight 3x' check is prose).

### Not found
- logs/ directory absent in worktree (gitignored): no run logs for ultra-loop win progression or quarantine counts.

## Next: write brief at docs/yard/research/hyperdraft-lessons.md

## Done
- Brief written: docs/yard/research/hyperdraft-lessons.md (~2480 words). Fact-checked: slice-N pass range 40.6-100%, dead-field 12x is an archetype module, stale 736/604 cited in CLAUDE.md, new-set.md, test-interceptors.md.
