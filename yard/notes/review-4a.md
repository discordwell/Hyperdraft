# Review of the phase 4a subsystem (2026-12-03)

Five area reviewers and one root-cause investigation read the code at b15abc08. Each finding below was then confirmed by a separate agent that ran a reproduction; none was refuted. Reproduction scripts are under `yard/review-4a/`. Findings are numbered R1.. in the order reported; some describe the same fault from two areas.

## R1 [engine] Card text on the screen counts the card itself for 'other cards' and 'Paired cards in your hand'

- Where: `yard/packages/core/src/engine/interpreter.ts:127`
- Severity: high
- Still applies to the working tree when checked: True
- What: `evalCount` reads the whole hand for `differentSymbols` (`in: "otherCards"`, line 127) and for `pairedInHand` (line 151). When the card is played it sits in `resolving`, so its own symbols and its own Paired flag are left out. But the screen draws the same card while it is still in the hand: `observe.combatCardView` passes `tc.combat` to `text/grammar.ts:264 shownAmount`, which calls `evalAmount` with that state, so the card counts itself. `rules.ts:44-46` promises that shown and dealt numbers cannot differ. Affected: theory, leap_of_logic and jimmy, base and upgraded.
- Failure: PROVEN against b15abc08 with yard/review-4a/engine/shown-vs-dealt.ts and shown-vs-dealt-2.ts; both also reproduce on the live tree. Hand Theory, Snoop, Sweet Talk, Duck, Jab: the screen shows "Deal 15 damage." and the card deals 12. Hand Theory and 4 Snoops: renderObservation (the text that model players read) shows "Theory #1 ... Deal 9 damage." and the card deals 3. Leap of Logic with 4 Snoops shows "Fill 2." and places 1. Jimmy Paired beside two other Paired cards shows "Gain 10 Block." and gains 8. This is the owner's complaint exactly: the card's text promises more than the card does.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard && node review-4a/check-0/shown-vs-dealt.ts && node review-4a/check-0/jimmy-natural.ts

The first script starts the probe case with deck [theory, snoop, sweet_talk, duck, jab, ...]. It reads observe(g, s).screen.hand[uid 1].text, which is "Deal 15 damage.", then plays card 1 at the enemy. The enemy loses 12 HP. The script runs the same comparison for Theory with 4 Snoops (CardView and renderObservation), Leap of Logic with 4 Snoops, and Jimmy, base and upgraded, with 2 other Paired cards. All 6 lines print MISMATCH. The second script shows that Jimmy mismatches from natural draws as well.
- Checker's evidence: The defect is confirmed on the live tree. The code it depends on has not changed since b15abc08: `git diff HEAD` is empty for packages/core/src/engine/interpreter.ts, packages/core/src/text/, and the cards/bridges.ts and cards/scholar.ts content files. The working-tree diff to cards/fixer.ts only touches Under the Table. The observe.ts diff only adds `plays` and `stalling.why`, and `combatCardView` is unchanged.

Root cause: `evalCount` reads `enc.piles.hand` for `differentSymbols` with `in: "otherCards"` (interpreter.ts:127) and for `pairedInHand` (interpreter.ts:151). When the card is played, it sits in `resolving`, so it is excluded from the count. When the screen draws it, it is still in the hand: observe.ts:380 maps each hand card through `combatCardView(es, h.uid, h.paired)`, which calls grammar.ts:264 `shownAmount`, which calls `evalAmount` on the live state. So the card counts its own symbols and its own Paired flag.

Results of my probe, review-4a/check-0/shown-vs-dealt.ts (6 of 6 mismatched):
- Theory with Snoop, Sweet Talk, Duck and Jab: shows "Deal 15 damage.", deals 12.
- Theory with 4 Snoops: the CardView shows "Deal 9 damage." and deals 3. renderObservation, the text model players read, shows "Theory #1 (1) [boot, book]: Deal 9 damage."
- Leap of Logic with 4 Snoops: shows "Fill 2. Exhaust.", places 1.
- Jimmy, Paired, beside 2 other Paired cards: shows "Gain 10 Block.", gains 8.
- Upgraded Jimmy in the same hand: shows "Gain 14 Block.", gains 11.

review-4a/check-0/jimmy-natural.ts gets the same result from natural draws, with no setHand edit:
- Hand [snoop*, jimmy*, duck*, jab, sweet_talk]: shows 10, gains 8.
- Hand [snoop*, snoop*, jimmy*, jab*, jab*]: shows 14, gains 12.

So the mismatch comes up in ordinary play. Theory always gains its own 2 symbols when it shows a symbol the others lack, Leap of Logic gains its own book, and a Paired Jimmy counts itself.

## R2 [engine] Card text on the screen reads a count before the card's own earlier parts change it

- Where: `yard/packages/core/src/text/grammar.ts:264`
- Severity: medium
- Still applies to the working tree when checked: True
- What: `shownAmount` evaluates a counted amount against the state as it is now. Rule 68 has the operation read it when it runs, after the card's earlier parts. For Dig Up Dirt (Scry 2, then Shaken equal to the window size) and Clear Your Head (Exhaust up to 2, then energy equal to the cards Exhausted this encounter), the ops' text functions (ops/applyStatus.ts:43, ops/gainEnergy.ts:17, through `quantity`) print the number from before the play.
- Failure: PROVEN with yard/review-4a/engine/shown-vs-dealt-3.ts. Dig Up Dirt with an empty window shows "Scry 2. Apply 0 Shaken." and applies 2 Shaken. Clear Your Head shows "Gain 0 energy." and, after 2 cards are Exhausted, gives 2 energy (3 -> 4 after its cost of 1). A static scan of every card face (stale-count-scan.ts) finds only these two and Talk Him Down. Talk Him Down shows the generic text when it has no target, so its screen text is correct.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard && node review-4a/check-1/stale-count.ts. The script starts the verify probe case with deck [dig_up_dirt or clear_your_head, base and upgraded, plus 8 jabs]. It reads observe(g,s).screen.hand[uid 1].text, plays the card, resolves the pending choices with the first legal action, and compares the shown number with the enemy's Shaken stacks or the change in energy.
- Checker's evidence: Ran /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-1/stale-count.ts with node against the current tree (HEAD b15abc08). packages/core/src/text, packages/core/src/ops and bridges.ts have no uncommitted changes. neutral.ts has uncommitted changes, but they touch only Black Coffee. Output:
- Dig Up Dirt: shown "Scry 2. Apply 0 Shaken." | window before 0 | Shaken applied 2
- Dig Up Dirt+: shown "Scry 3. Apply 0 Shaken." | window before 0 | Shaken applied 3
- Clear Your Head: shown "Exhaust up to 2 cards from your hand. Gain 0 energy. Exhaust." | energy 3 -> 4 (cost 1, gained 2)
- Clear Your Head+: shown the same "Gain 0 energy" | energy 3 -> 5 (cost 0, gained 2)
Cause: observe.ts:252 builds the hand card view with combat:{es,ctx}. grammar.ts:258 shownAmount then calls evalAmount on the state as it is before the play. quantity (grammar.ts:283) prints that number through applyStatus.ts statusGroupText and gainEnergy.ts text. The ops evaluate the amount at execute time, after the earlier scry or exhaustFromHand has run (rule 68: the parts happen in the order written). The bible (04-cards-and-relics.md:29) says "In combat the text shows the number", so the in-combat face promises 0 and the card delivers 2 or 3. This is the owner's standing complaint about text not matching mechanics. I reran the reviewer's stale-count-scan.ts. The only cards whose counted amount follows an earlier part that changes the count are dig_up_dirt, clear_your_head and talk_him_down. Jimmy, Leap of Logic and Theory also show up, but only for counts over other cards, which leave out the card being played. I did not re-verify the reviewer's claim that Talk Him Down shows correct text.

## R3 [engine] The order of plays changes how a reshuffle falls (rule 129)

- Where: `yard/packages/core/src/engine/zones.ts:82`
- Severity: low
- Still applies to the working tree when checked: True
- What: `shuffleDiscardIntoDraw` applies the keyed permutation to `piles.discard` in pile order, and that order is the order in which the cards were played and spent. The same key on the same set of cards therefore deals different cards when the player only changed the order of plays. Rule 129 says "a choice you make never changes how an unrelated roll falls". `publicSample` sorts by uid before it shuffles for this very reason; the game's own shuffle does not. Rule 95's first shuffle uses uid order and is unaffected.
- Failure: PROVEN with yard/review-4a/engine/shuffle-order.ts. 7-card deck: on turn 1 play Jab then Duck, or Duck then Jab, and end the turn. In 9 of 20 encounter keys, turn 2 draws different cards (probe_case_1: hand [2,4,5,6,7] against [1,4,5,6,7]). Beyond the rule, this breaks the paired-seed (common random numbers) comparison that sim:ab relies on after the first reshuffle.
- Reproduction: node yard/review-4a/check-2/shuffle-order.ts (run from /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard). It builds a 7-card deck of effect-free 0-cost test skills (sym p_a, p_b, then p_c x5), so the hand is uids 1-5 and the unseen pile is 6-7. Turn 1 is played as card 1 then card 2 (A) and as card 2 then card 1 (B), and each turn is then ended. Turn 2 draws 6 and 7, empties the draw pile, and rule 19 reshuffles the discard with the same key, rngKeys.shuffle(enc.key, 2). The run checks that turn 2 is reached after exactly one reshuffle. As a control, B's discard is set to A's order before the turn ends. The reviewer's own probe, yard/review-4a/engine/shuffle-order.ts, also still reproduces: 9 of 20.
- Checker's evidence: Run against the current tree. HEAD is b15abc08. zones.ts and rng.ts have no uncommitted changes; the only uncommitted change in this area is rng-keys.ts, which adds coldOpen and does not touch the shuffle keys.

Result: in 25 of 40 encounter keys, turn 2 deals a different hand when only the order of plays differs. For example, chk_case_2 has discard A [1,2] and B [2,1], and the turn-2 hands are A [1,3,4,6,7] and B [2,3,4,6,7].

The control isolates the cause: once B's discard is put in A's order before the turn ends, 0 of 40 differ. The play order reaches the shuffle only through the order of `piles.discard`. The test cards have no effects, so nothing else in the plays can explain it.

Mechanism: `toDiscard` appends in the order cards are played or spent (zones.ts:108). `shuffleDiscardIntoDraw` passes `piles.discard` unsorted to `rollShuffle` (zones.ts:82), and `shuffled` (rng.ts:56) applies a key-fixed Fisher-Yates swap sequence to the input order. The key is the same, but a different input order gives a different deal.

By contrast, `publicSample` (engine/public-sample.ts) sorts by uid before it shuffles, and rule 95's first shuffle (`formDrawPile`) uses deckCards uid order. Both are unaffected.

This goes against the stated purpose of rule 129, "so a choice you make never changes how an unrelated roll falls", and breaks paired-seed comparisons after the first reshuffle.

Likely one-line fix, not applied: sort a copy of `piles.discard` by uid before the `rollShuffle` call in `shuffleDiscardIntoDraw`. Forced orders still work, because `rollShuffle` compares a forced order against the sorted input. Severity stays low: the game remains fair and random, and the cost falls on determinism and common-random-numbers analysis. I changed nothing in the repository; the only scratch file is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-2/shuffle-order.ts.

## R4 [engine] A delayed effect can pause, and the delayed effects after it are then lost (latent; the lint lets it through)

- Where: `yard/packages/core/src/engine/turn.ts:60`
- Severity: low
- Still applies to the working tree when checked: True
- What: The V11 loop in `startPlayerTurn` stops only when the encounter ends, not when `enc.pending` is set. When a delayed effect pauses, every later delayed effect is pushed onto the transient `es.stack`. `driveDownTo` then refuses to run it, and the stack is thrown away when `step` returns. ops.ts says a DelayOp takes "passive operations only", but the content lint (content-noir/test/content.test.ts:354, using `opsIn`) checks delay bodies inside a card against the card slot's table, and that table allows scry, topdeck and exhaustFromHand.
- Failure: PROVEN with a test card in yard/review-4a/engine/delay-scry.ts. The card [delay(scry 1), delay(block 5)] passes the card-slot lint. At the start of turn 2 the player gets a scry choice, `enc.delayed` is already empty, and after the scry is answered Block is 0, not 5. Latent: no current card puts a pausing operation inside a delay.
- Reproduction: From /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard, run `node review-4a/check-3/delay-pause-check.ts`. The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-3/delay-pause-check.ts. It plays a test skill card on turn 1, ends the turn, answers any pending choice with the first legal action, and prints Block. Case A prints `pendingAtTurnStart=scryPlace delayedLeft=0 answers=1 block=0`, where 5 is expected. Controls B, C and D print `block=5`. The reviewer's original probe, copied to /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-3/delay-scry.ts, prints the same thing: `turn 2 pending: scryPlace ... delayed left: 0 block: 0` and then `after the scry answer: pending null block: 0`. There are two possible fixes. One is to make the lint check a delay body against the `spent` (PASSIVE) table whatever slot holds the delay, which matches ops.ts:143. The other is to make the V11 loop push every due effect in reverse order and drive once, so that a pause carries the rest in `pending`. Nothing in the repository was changed.
- Checker's evidence: Reproduced on the current tree. turn.ts is unchanged since b15abc08, and interpreter.ts and query.ts are unchanged too. In turn.ts:58-63 the V11 loop takes all of this turn's delayed effects out of `enc.delayed` before it runs any of them. It then calls runEffect for each one and stops only when `enc.outcome !== null`. When a delayed scry pauses, `pause()` (interpreter.ts:106) moves `es.stack.splice(0)` into `enc.pending`. The next delayed effect is still pushed onto `es.stack`, but `driveDownTo` will not run while `enc.pending !== null`, so the frame stays on the transient stack. That stack is part of the EncSim built for this one `step` call and is thrown away when the call returns.

The lint gap is real. `opsIn` (query.ts:17) walks into delay bodies, and content.test.ts:354 checks those ops against the table of the slot that holds the delay. The card slot allows scry, topdeck and exhaustFromHand. So the lint passes a delay that pauses, although ops.ts:143 says a DelayOp takes "Passive operations only".

My probe has controls and drives everything through the real `step`:
- A `[delay(scry 1), delay(block 5)]`: the lint rejects nothing, 2 effects are stored, turn 2 starts on a scryPlace choice with `delayed` already at 0, and Block is still 0 after the answer. The second effect is lost.
- B `[delay(block 5)]` alone: Block is 5. This shows the block-and-delay path works on its own.
- C `[delay(block 5), delay(scry 1)]`: Block is 5. Only the effects after the pause are lost.
- D `[delay(scry 1, block 5)]` in one body: Block is 5. Within a single body, the pause keeps the rest of the frame in `pending`. The loss happens only across separate delayed effects.

It is latent. A scan of every shipped card face (effects and passive triggers) and every relic trigger found no pausing op inside a delay. Today's delays, in scholar.ts, neutral.ts, fixer.ts (as Spent: text) and relics/archetype.ts and relics/neutral.ts, hold only passive ops. A pause from a relic or Habit trigger is impossible, because the passive and spent tables leave out every pausing op. The only way in is a card-slot delay body. That body passes the lint, so a future card could ship this bug unnoticed.

## R5 [engine] Step events and View carry hidden information: the order of the unseen draw pile, and intents hidden by Smoked Glasses

- Where: `yard/packages/core/src/engine/zones.ts:87`
- Severity: low (latent: nothing in the tree today shows this information to a player)
- Still applies to the working tree when checked: True
- What: Every `shuffled` event (zones.ts:29 and :87) carries the full new draw order. `projectView` keeps `unseen` in order (view.ts:25 and 181), and DESIGN 2.6 calls View "the projection a client draws". Under hideIntents (V34f), `intent` events (intents.ts:77 and 103, ops/changeIntent.ts:15) still name each enemy's action.
- Failure: READ FROM CODE, latent. Nothing shows this today: narrate.ts prints only the pile size and skips intents, and the players package uses the narration. A client that follows DESIGN and folds events into a View, which the client run is building now, would hold the true draw order and the hidden intents.
- Reproduction: Run `node review-4a/check-4/hidden-leak.ts ninth_street_shakedown` from /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard. The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-4/hidden-leak.ts.

What it does:
1. Builds an encounter with the noir starter deck and the `smoked_glasses` relic, using sim's `encounterState` with an enabled log, seed 7.
2. Compares the `shuffled` event's `order` and `projectView(...).encounter.unseen` with the true `piles.unseen`, and with `observe()`, which shows only `unseenCount`.
3. Compares the `intent` events with `observe()`'s enemy intents, which are null under hideIntents.
4. Ends three turns through the public `step()` and checks the events it returns: later draws against `shuffled.order`, and `foldEvents(projectView(before), events).unseen` against the true pile.

`list-cases.ts` in the same folder is a helper that lists the case ids. The relevant files are unchanged from b15abc08: view.ts, engine/zones.ts, engine/intents.ts, ops/changeIntent.ts and events.ts.
- Checker's evidence: I ran the probe on the current tree and the defect reproduces in both parts.

Draw order:
- At the start, `shuffled.order` was [1,8,2,5,7,10,3,6,9,4] and the hand drew [1,8,2,5,7]. The true `piles.unseen` was [10,3,6,9,4], which is exactly the rest of the order ("order minus drawn == true unseen order: true").
- `projectView(s).encounter.unseen` equals the true unseen order: true. `observe()` gives only `unseenCount: 5` and no list.
- The second `step(endTurn)` returned `shuffled {from:"discard", order:[2,9,8,1,6,10,4,3,7,5]}`. The cards then drawn, [2,9,8,1,6], are a prefix of that order (true), and what is left in `unseen` is the rest of it (true).
- After every `step`, `foldEvents(projectView(before), r.events).encounter.unseen` equals the true pile order.
- The same holds on `a_truck_off_pier_nine_act1` and `smoke_over_tar_street`.

DESIGN.md (around lines 337-339) and engine/public-sample.ts both say the unseen pile's order is hidden. publicSample redraws it so that the bots cannot read it. Yet `step()` hands it to any caller in its events, and `View` keeps it in order.

Intents under Smoked Glasses (`hideIntents`):
- `observe()` shows the enemy intents as `[[1,"Mugger",null],[2,"Pickpocket",null]]`.
- The start events carry `intent [[1,"size_up"],[2,"jostle"]]`, which match the hidden state.
- After each `step(endTurn)` the returned events name the next hidden actions: `[[1,"swing"],[2,"duck_away"]]`, then `[[1,"swing"],[2,"jostle"]]`, then `[[1,"swing"],[2,"duck_away"]]`. Each time they equal the true `enemy.intent.action` while `observe()` shows `[null,null]`.
- By code reading, the `changeIntent` op (ops/changeIntent.ts:15) and `refreshSwappedIntents` (intents.ts:103) also emit the action.

One correction to the report: `View` has no intent field, so folding events into a View does not put intents in it. The leak is in the raw `intent` events that `step` returns.

Why it is latent: no consumer in the tree surfaces either part.
- `protocol/narrate.ts:125` prints only `order.length`.
- `narrate.ts:234` prints intent events only inside a `play` block, and takes the text from the later `observe()`, which is null when intents are hidden.
- `players/src/session.ts:137` and `protocol/bin/play.ts:76` go through `narrate` and `observe`.
- `packages/client` does not exist in this tree yet. A client that consumes `step` events or `projectView` as DESIGN 2.6 describes would receive the true draw order and the hidden intents.

## R6 [engine] An order-of-play test that cannot fail is counted as verified (outside my area)

- Where: `yard/packages/content-noir/test/verify-4a/order.test.ts:242`
- Severity: low
- Still applies to the working tree when checked: True
- What: The test under "rule 69 ... (not testable)" is `expect(true).toBe(true)`, and VERIFY-4a.md counts it in "Order-of-play sentences tested: 14 of 14".
- Failure: The test passes whatever the engine does. Rule 69's 0-HP-first ordering is actually exercised by verify/order.test.ts:294, which sets HP to 0, so 14 of 14 overstates what verify-4a itself checks.
- Reproduction: Scratch files are in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-5/. Nothing in the repo was changed.
1. Copied packages/core/src to review-4a/check-5/core-mutant/src. In its engine/encounter.ts `settle`, moved the `if (es.run.hp <= 0) { enc.outcome = "loss"; return; }` check to after `es.game.rules.caseTrack.settle(es)`, guarded by `enc.outcome === null`. Rule 69's "first checks whether you are at 0 HP" is now wrong: victory is checked before your 0 HP.
2. review-4a/check-5/vitest.mutant.config.ts sets root to yard/ and aliases `@yard/core` to the mutant's index.ts.
3. From yard/: `npx vitest run --config review-4a/check-5/vitest.mutant.config.ts -t "rule 69" --reporter=verbose` (output: check-5/mutant-run.txt). Then the same command on the whole `packages/content-noir/test/verify-4a/order.test.ts` (output: check-5/mutant-verify4a-full.txt).
- Checker's evidence: The file is unchanged since b15abc08. git status shows no edits under verify-4a/, and only b15abc08 touches order.test.ts. Line 242 is still `it("(not testable) 'first checks whether you are at 0 HP' ...", () => { expect(true).toBe(true); })`. VERIFY-4a.md:32 still says "Order-of-play sentences tested | 14 of 14".

Current tree, unmodified core: all 4 rule-69 tests pass (2 in verify/order.test.ts, 2 in verify-4a/order.test.ts).

Mutant core, with victory checked before the player's 0 HP:
- verify/order.test.ts:294, "at 0 HP the encounter is lost even though the same hit completes the case", FAILS with `expected 'victory' to be 'loss'` at line 298. That failure also shows the alias really swapped in the mutant.
- verify-4a/order.test.ts passes 34/34, including the `expect(true)` test and Throw Him Out, the other rule-69 test.

So nothing in verify-4a checks rule 69's 0-HP-first clause, and only the older verify/order.test.ts:294 does.

The "not testable" label is also wrong. verify/order.test.ts:296 sets `c.run.hp = 0` with an `edit` helper before a lethal Jab. verify-4a/order.test.ts has its own `edit` helper (line 312) and already uses it to set statuses and Block, so the same state could be built there.

The report is partly honest: VERIFY-4a.md's section 5 table marks rule 69 "Holds; one clause untestable". But the summary count of 14 of 14 still counts this sentence as tested.

## R7 [run-layer] Retainer taken at the boss's relic choice does not shrink the boss card reward that follows

- Where: `yard/packages/core/src/run/rewards.ts:198`
- Severity: low: the text and the behaviour disagree on the last reward of a single-act run. Retainer's drawback is never paid in the current content, and the next act's content would hit it too.
- Still applies to the working tree when checked: True
- What: closeCase rolls the card offer at close time with economyValue(offerSize), while the boss relic choice that comes before it in the queue is still unanswered. Retainer's text is 'Card rewards offer 2 cards, not 3.' V32 says offerSize applies to 'every card reward, the boss's rares included'. When the player takes Retainer at line 196's choice, the rare card choice that follows still offers 3 cards.
- Failure: Proven with review-4a/run-mechanics/probe-retainer.ts: seed 6, close the_ledger_cage (the Act 1 boss), take Retainer, and the next card reward offers 3 cards. This happens in the current content: Retainer is in the Act 1 boss pool, and that reward is the last one of the run.
- Reproduction: From /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard, run `node review-4a/check-6/probe-retainer-timing.ts`.

The probe takes these steps:
1. Run initialRun with seed 6, regular difficulty, and run.day=12.
2. Start the encounter the_ledger_cage, set its outcome to victory, and call finishEndedEncounters.
3. Step takeRelic retainer.
4. Count the takeCard actions available next.

It prints "offers 3 cards, rarities=rare,rare,rare" (expected 2). The control, with Retainer already owned before the close, prints 2.
- Checker's evidence: Reproduced on the current tree. yard/packages/core/src/run/rewards.ts has no changes since b15abc08; the only uncommitted file under core/src/run is new-run.ts. In closeCase, line 196 adds the boss relic choice to the queue and line 198 rolls the card offer immediately, as `rollCardOffer(...)`. That call reaches `economyValue(game, run, "offerSize")` at rewards.ts:91 while the player holds no Retainer yet, so the 3 options are already stored in the queue. Taking the relic later in rewardAction (giveRelic) never rerolls or trims them.

The reviewer's probe (yard/review-4a/run-mechanics/probe-retainer.ts) prints: "Retainer text: Gain 1 more energy each turn. Card rewards offer 2 cards, not 3." and "seed 6: took Retainer (relics now retainer); the next card reward offers 3 cards".

My own probe, yard/review-4a/check-6/probe-retainer-timing.ts, gave these results:
- Seeds 1-60: Retainer was offered on 20 of them. On all 20, the queue was bossRelic>card, and after taking Retainer the next head was the card choice, offering 3 cards, all rare. This is the boss's own rare choice from rule 101, not a bonus reward.
- Control: on seed 6 with Retainer owned before the boss closes, the same card choice offers 2 cards. So economyValue and the relic static both work, and the bug is only the roll timing.

Bible V32 (04-cards-and-relics.md:336) says offerSize "applies to every card reward, the boss's rares included", so the text and the behaviour do not match.

Context: the noir content has only Act 1 (acts.ts), the run is won after this reward, and no content grants a boss relic any other way. So in the current content Retainer's offer-size clause never takes effect anywhere. The one card reward a player sees after taking it shows 3 cards.

## R8 [run-layer] Placement stops symbols at a later Survive step whose turns are already met (rule 27 vs rule 141)

- Where: `yard/packages/mechanics/src/case/place.ts:123`
- Severity: latent
- Still applies to the working tree when checked: True
- What: walkFrom treats a later step as filling at once only when its Defeat way is true or its symbol goal is complete. A Survive step whose survived count already meets its turns (rule 141 start progress) is not counted, so line 128 returns NO_WALK there. The planner then assumes the leftover symbols are lost and picks the earlier step's symbols by tie-break (rule 1 order). placePool does carry the rest past the Survive step after settle fills it, but by then the wrong symbol has already been used.
- Failure: Proven with review-4a/run-mechanics/probe-survive-start.ts. Case: [1 of lens or key] [Survive 1, starting progress 1 from a set flag] [1 of lens] [5 of boot]. Spend Duck (key) and Snoop (lens). The engine puts lens on step 1, step 2 fills, and the key is lost. Result: steps A and B filled, C at 0/1. Rule 27's best placement is key on A and lens on C, which fills three steps. Latent: no content sets startProgress today, but rule 141 and section 8 allow it.
- Reproduction: cd yard && node review-4a/run-mechanics/probe-survive-start.ts   (engine: after spending key + lens, C stays at 0/1 and the key is lost)
cd yard && node review-4a/check-7/planner-survive.ts   (planner: the Survive-met and two-way cases give a<-lens with lost 1; the Defeat control gives a<-key, c<-lens with lost 0)
- Checker's evidence: Confirmed at HEAD b15abc08. No commits have touched yard/packages/mechanics/src/case/ since then, and the working tree has no edits there.

1. End to end: I ran the reviewer's probe, `node review-4a/run-mechanics/probe-survive-start.ts`. Steps at start were `a:0/0, b:0 placed/1 survived, c:0, d:0`. After spending Duck (key) and Snoop (lens), the steps were `a:1/filled, b:filled, c:0/0 unfilled, d:0`. The lens went on A, B filled at once through settle, and the key was lost. Rule 27's best placement is key on A, B filling at once (rules 37 and 141), and lens on C, which fills three steps instead of two.

2. Planner only: I wrote yard/review-4a/check-7/planner-survive.ts, which calls planPlacementDetail directly with pool [lens, key] and case [A: 1 of lens|key] [B] [C: 1 of lens] [D: 5 of boot]. Results:
   - B = Survive 1 with survived 1: `{steps:[a<-lens], lost:1}` (wrong)
   - Control, B = Defeat all, passed in defeatDoneKeys: `{steps:[a<-key, c<-lens], lost:0}` (right)
   - B = two-way "1 of boot, or Survive 1" with survived 1: `{steps:[a<-lens], lost:1}` (wrong, same class)

Root cause: walkFrom (place.ts:123) treats a later step as filling at once only when `done.has(key)` (a Defeat already true) or its symbol goal is complete. It never checks `s.survived >= turns`, but stepComplete (progress.ts:57) does. So a pure Survive step hits `if (goal === null) return NO_WALK` at line 128. A two-way step falls into the symbol search and asks for symbols it does not need. Either way the planner thinks the leftover symbols are lost. With ties it falls back to rule 1 order (lens comes before key in SYMBOLS), so it spends the wrong symbol on A. placePool re-plans after settle fills B, but by then the lens is already used.

Latent: a step that is not current can only gain survived through rule 141 start progress. Survive steps gain only while current (rule 36), and rewriteStep does not carry survived over. No content under packages/content-noir/src sets startProgress; only the dsl.ts defaults do.

Suggested fix: on line 123, also treat a step as filling at once when `s.def.goals.some(g => g.goal === "survive" && s.survived >= g.turns)`, which mirrors stepComplete. Add a place.test.ts case for both the pure Survive shape and the two-way shape.

## R9 [run-layer] Two boss-relic choices from one close can offer the same relic, and taking it twice gives a duplicate

- Where: `yard/packages/core/src/run/rewards.ts:188`
- Severity: latent (real defect in the run layer, but no shipped content grants a boss relic today; the defect shows up as soon as any content uses `{op:"reward", grant:{grant:"relic", tier:"boss"}}` on an Act 1/2 boss, which ops.ts:107 allows)
- Still applies to the working tree when checked: True
- What: A bonus boss-relic grant (line 188-189) and the boss's own relic choice (line 196) are both rolled from relicPool(['boss']) when the case closes, before either is answered. giveRelic (line 47) pushes the relic without checking whether it is already owned.
- Failure: Proven with review-4a/run-mechanics/probe-boss-relic-dup.ts: give the_ledger_cage an onClose reward of a boss relic. On seed 2 the choices are violin_case,gin_mill,blank_check and blank_check,desk_drawer,retainer. Taking blank_check from both leaves run.relics = blank_check,blank_check, so its statics count twice (+2 spend limit, 2 Grit on enemies). Latent: no content grants a boss relic today, but the reward operation and its text support it.
- Reproduction: node review-4a/check-8/probe.ts  (run from /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard). The probe gives the_ledger_cage an onClose of `[{op:"reward", grant:{grant:"relic", tier:"boss"}}]`, starts it on a fresh run (day 12), sets the outcome to victory and calls finishEndedEncounters. It then answers the reward queue through the public step(), taking the shared relic at both boss-relic choices and skipping the card, and starts a later normal encounter to read staticTotal(spendLimitAlways) and the enemies' grit. Control: node review-4a/check-8/control.ts runs the same next encounter with 0, 1 and 2 copies of blank_check.
- Checker's evidence: I confirmed the bug against the current tree. packages/core/src/run/rewards.ts and ops/reward.ts are the same as HEAD b15abc08. In closeCase, the bonus grant at line 188-189 and the boss's own choice at line 196 are both rolled from relicPool(game, run, ["boss"]) before either choice is answered. relicPool excludes only relics already in run.relics. rewardAction at line 247-249 checks only head.options.includes(relic), and giveRelic at line 47-52 pushes with no check for a relic already owned.

Probe output:
seed 2: queue bossRelic > card > bossRelic
  boss choice:  violin_case,gin_mill,blank_check
  bonus choice: blank_check,desk_drawer,retainer
  run.relics after taking blank_check twice: [blank_check,blank_check]
  next encounter: staticTotal(spendLimitAlways) = 2
  next encounter enemy grit: 2
seeds 1-200 where the two boss-relic choices overlap: 144

Control (same encounter, seed 2): relics [] gives spendLimitAlways=0 and grit=0; [blank_check] gives 1 and 1; [blank_check,blank_check] gives 2 and 2. A duplicate therefore really stacks: the static counts twice (+2 spend limit) and the encounterStart trigger fires twice (2 Grit on each enemy).

The two choices overlapped on 144 of 200 seeds, so whenever the grant is used the duplicate is the common case. It is latent: a grep of packages/*/src finds no content that uses grant "relic" (normal or boss) outside the type in ops.ts. I changed nothing in the repo; my scratch files are /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-8/probe.ts and /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-8/control.ts.

## R10 [run-layer] The lead table double-counts soured leads, and boss-day souring creates leads that can never be followed

- Where: `yard/packages/sim/src/harness.ts:169`
- Severity: low. The lead table's elite rows are slightly off (greedy bot: elites followed 97.9% as reported against 99.4% when each lead counts once per run). There is also a small text-truth problem the owner cares about: on the day-11 board, a lead shown as 'Cold: sours' never leaves a soured version the player can follow.
- Still applies to the working tree when checked: True
- What: This is the committed line; the working copy has shifted it by 5. The producer is in my area: leads.ts:159 emits leadArrived for a lead's soured version, and days.ts:52 still runs rule 115 on day 12, before the boss. The harness counts every leadArrived as an offer and every leadGone that is not followed or closedRoute as cold. So a lead that sours is offered twice, and it is counted cold twice if the soured version also expires. A lead whose last day was 11 goes cold on day 12 and sours into a version that can never be followed, because no board is shown after day 11. leadInfo (leads.ts:360) also prints 'sours' for any lead whose displayed last day is 11, although no followable soured version can follow it.
- Failure: Measured with review-4a/run-mechanics/probe-lead-stats.ts over 400 Regular runs: 4,112 leadArrived events. 215 of them (5.2%) were soured re-adds, 20 of those were created on day 12, and 99 leads were counted cold twice. Only elite leads sour, so the per-lead followed% and cold% for elites are wrong. Example: a Regular second elite that arrives on day 8 or 9 (lifespan 4) shows 'Cold: sours'. It then becomes a soured lead nobody can follow, or vanishes at the act's end.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard && node review-4a/check-9/probe.ts 300 400   # takes about 9 s.
Part A: about 7 per-run lead rows with offered=2 (e.g. seed 12 a1_9_big_sal {offered:2,followed:1,cold:1}).
Part B: about 22 soured leadArrived events on day 12, 0 followed, 0 boards shown; 65 day-11 'sours' leads, none with a soured version that could be followed.
Smallest single case: newRun(noir,{seed:seed(9),difficulty:'regular'}) with random board picks from rand(9*104729) and greedyPolicy in fights. a1_10_twelve_dollars_and_a_watch sours on day 12 with lastDay 13, and the boss starts with no board shown.
- Checker's evidence: Checked against the current tree. Since b15abc08, the working copy has no changes to packages/core/src/run/leads.ts or days.ts. Its only change to sim/src/harness.ts adds a `heat` counter, which moves the lead switch to lines 174-180 without changing its logic.

What the code does:
- leads.ts:159 `if (sours) addLead(...)` emits a second leadArrived for the same lead id.
- harness.ts:174-180 counts every leadArrived as `offered++`, and every leadGone that is neither followed nor closedRoute as `cold++`.
- days.ts:52 `if (run.day >= 3) leadsGoCold(sim)` has no upper bound, so it also runs on day 12, before playCase(bossCase). The function's own doc comment says only days 2-11 run rule 115. Rule 115's wording ("each day from day 3") does allow it. But rule 118 promises a soured lead "open for 2 days", and on day 12 nothing can follow it.
- leadInfo (leads.ts:356-366) prints 'sours' and clamps lastDay to 11 whatever the real lead does.

Probe at /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-9/probe.ts, run with `node review-4a/check-9/probe.ts 300 400`:

A. The real playMeasuredRun with the greedy SearchBot on Regular, a fresh newStats() per run, seeds 1-300. A non-street lead can be offered at most once per run (rule 149). Even so, 7 per-run rows had offered=2 and 1 had cold=2. Examples: seed 12 a1_9_big_sal {offered:2,followed:1,cold:1}; seed 246 a1_9_big_sal {offered:2,followed:0,cold:2}. Elite totals as the table reports them: offered 483, followed 97.9%, cold 1.7%. Counting each lead once per run: offered 476, followed 99.4%, not followed 0.6%.

B. The engine directly, 400 Regular runs (random board picks, greedyPolicy in fights). There were 22 soured leadArrived events on day 12, for example seed 9: a1_10_twelve_dollars_and_a_watch soured on day 12 with lastDay 13. None was followed, and no board screen was shown while one was open. Act 1 is the only act, so the run ends and the soured lead never even gets a leadGone. In 65 cases the day-11 board showed a lead with cold='sours' and lastDay 11. Not one of them produced a soured version that could be followed.

Only the three Act 1 elites have cold 'sour' (a1_9_big_sal, a1_10_twelve_dollars_and_a_watch, a1_11_the_school_on_cable_street), so the reviewer's claim that "only elites sour" holds.

One correction to the report: because noir has a single act, the act-end goCold(canSour=false) path in endDay never runs, and day-12 soured leads stay in run.leads until the run ends rather than "vanishing at the act's end". The reviewer's other figures match the same kind of probe. I changed nothing in the repo. Scratch files are probe.ts and sour-kinds.ts in review-4a/check-9/.

## R11 [run-layer] Wanted Poster's 'Leads stay open 1 day longer' does not apply to soured leads

- Where: `yard/packages/core/src/run/leads.ts:159`
- Severity: low
- Still applies to the working tree when checked: True
- What: A soured lead gets daysOpen(SOURED_DAYS) and never passes through the leadLifespan economy statics. shiftOpenLeads (line 174) also skips soured leads. DESIGN 5.2 (V32) chose this reading on purpose, but the printed relic text says leads in general stay open longer.
- Failure: Regular run holding Wanted Poster: an elite lead goes cold on day 6 and its soured version gets lastDay 7 (2 days), the same as without the relic. Read from the code.
- Reproduction: I wrote a scratch vitest file, yard/review-4a/check-10/soured-poster.test.ts, with its own config at yard/review-4a/check-10/vitest.config.ts. It imports core and content-noir from source by relative path. Run it from yard/ with: npx vitest run --config review-4a/check-10/vitest.config.ts --root . --reporter=verbose --silent=false

The test builds a newRun on seed 11 and puts the board screen on day 6, with one elite lead that sours and has lastDay 5. On Regular that lead is A1_9 Big Sal. On Hard it is A1_10, because there A1_9 is the forced elite and never goes cold. The test calls startDay once without the wanted_poster relic and once with it, then reads the lastDay of the soured lead. A second case calls giveRelic(wanted_poster) on a board that already holds a normal lead (A1_1B, lastDay 7) and a soured lead (A1_9, lastDay 7).
- Checker's evidence: Confirmed against the current tree. leads.ts, difficulty.ts, rewards.ts, days.ts and relics/fence.ts are unchanged since b15abc08.

What the run printed:
- Relic text as rendered: "Leads stay open 1 day longer."
- Regular: the soured lead's lastDay is 7 without the Poster and 7 with it, so the soured lead stays open 2 days either way.
- Hard: the soured lead's lastDay is 6 without the Poster and 6 with it. Rule 131's -1 does reach soured leads, through daysOpen(SOURED_DAYS) in leads.ts:159, but the Poster's +1 does not. So of the two modifiers to "how long leads stay open", only the one that shortens leads reaches soured leads.
- giveRelic while both leads are open: A1_1B goes from 7 to 8, and the soured A1_9 stays at 7. The cause is the `open.soured` early return at leads.ts:174 in shiftOpenLeads.

Cause: goCold at leads.ts:159 computes `run.day + daysOpen(game, run, SOURED_DAYS) - 1`. daysOpen only applies Hard's -1. It never goes through `adjusted(..., "leadLifespan", ...)`, which leadLifespan in difficulty.ts:62-63 uses. leadLifespan is the only place the relic's economy static gets applied.

Intent: DESIGN.md V32 (around line 576) says on purpose that "soured leads ... keep their deadlines". The bible does not carve that out. 04-cards-and-relics.md:250 says "Leads stay open 1 day longer ... Leads already on the board gain the day too", and V32 at line 336 says only that leadLifespan "is read live, so it also extends leads already open". So the printed text, the bible and rule 131's treatment of soured leads all point to a general rule, and the code applies it only to leads that have not soured.

Impact is low. It only affects runs holding Wanted Poster, a Fence relic, and costs the player 1 day on a lead that has already soured. Two fixes would work. One is to route the soured lifespan through the economy statics, for example `daysOpen(game, run, adjusted(game, run, "leadLifespan", SOURED_DAYS))`, and drop the `open.soured` skip in shiftOpenLeads. The other is to word the exception on the relic text and in rule 118.

I changed nothing in the repo. The only files I created are the two scratch files above, under yard/review-4a/check-10/.

## R12 [run-layer] Four Dollars says 'You heal no HP when you close a case', but boss closes and caseClosed heals still heal

- Where: `yard/packages/core/src/run/rewards.ts:195`
- Severity: latent
- Still applies to the working tree when checked: True
- What: The relic's set 0 applies only to healAfterCase. Rule 101's heal of 75% of missing HP after a boss (healRun(healAfterBoss), difficulty.ts:77) still happens, and so does Shoeshine Kit's caseClosed heal 3.
- Failure: Holding Four Dollars at 30/70 HP when an Act 2 boss closes: the player heals 30, which the text says cannot happen. Latent: Four Dollars can only be taken after the Act 1 boss, which ends the current one-act run. Read from the code.
- Reproduction: Run `node review-4a/check-11/probe.ts` from /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard. The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-11/probe.ts. It uses the verify helpers (gameWith, caseOf, start, end) and adds two cases, each with one Post and one 1-book step: p_normal, and p_boss, which is the same case with tier "boss". It starts each case with a chosen set of relics and HP, spends the book card at end of turn to close the case, and prints HP before and after on the reward screen. The run.act=2 case is set with edit().
- Checker's evidence: The probe ran against the current tree. packages/core/src/run/rewards.ts and difficulty.ts have no changes since b15abc08.

Rendered relic text (relicText):
- Four Dollars: "You heal no HP when you close a case. At the start of each encounter, Fill 2."
- Shoeshine Kit: "When you close a case, heal 3."

Results:
- Boss case, Act 1, no relic, 30 HP: 30 -> 61. That is the 5 HP heal plus floor(35 * 0.75) = 26.
- Boss case, Act 1, Four Dollars, 30 HP: 30 -> 60. Rule 101's heal, healRun(healAfterBoss) at rewards.ts:195, still runs.
- Boss case, run.act=2, Four Dollars, 30 HP: 30 -> 60. This is the reviewer's exact scenario.
- Normal case, Four Dollars, 50 HP: 50 -> 50. The `set: 0` on healAfterCase works.
- Normal case, Four Dollars and Shoeshine Kit, 50 HP: 50 -> 53. The caseClosed heal 3 still fires.

Cause: the static `{ mod: "economy", field: "healAfterCase", set: 0 }` in content-noir/src/relics/boss.ts zeroes only economyValue("healAfterCase"), which rewards.ts:174 reads. Two other heals in closeCase ignore it: the rule-101 boss heal at rewards.ts:195 and the caseClosed hook at rewards.ts:175, which runs Shoeshine Kit's heal 3.

Why the bug is latent: boss relics come from only two places. One is the rule-101 choice at rewards.ts:196, which comes after the heal at :195, and the Act 1 boss then wins the run because content-noir/src/acts.ts has Act 1 only. The other is a `reward` grant with tier "boss" at rewards.ts:189, and no content uses one. fence.ts:60 throws if a boss relic is in the Fence pool. So no reachable run can hold Four Dollars at a later case close yet. That changes once Act 2 exists.

Design note: bible V32 limits `set: 0` to "Regular's 5 and Hard's 3", and the relic's design note in 04-cards-and-relics.md says "I have to find HP at Rest and on relics". So the authors may have meant Shoeshine Kit to keep healing. Even so, the rendered text promises no healing at all when a case closes, which is the owner's text-versus-behaviour complaint. The fix is either to narrow the text or to make the relic suppress every heal when a case closes.

## R13 [run-layer] Rule 105: a lead shows the raw flag id instead of what the flag changes

- Where: `yard/packages/core/src/observe.ts:415`
- Severity: low
- Still applies to the working tree when checked: True
- What: leadInfo.flagsShown (leads.ts:370) returns flag ids, and observe appends them to the hint text. Rule 105 says the lead shows the change before you choose it.
- Failure: With fire_unanswered set, the midpoint lead reads '...The yard bulls come through at dark. fire_unanswered'. Nothing on the lead says a Goon joins the case. Read from the code; the rendering is in observe, outside my area.
- Reproduction: node /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-12/lead-flag.ts (run from the yard dir). The script builds a noir run with initialRun, flags [] and then [fire_unanswered], opens the midpoint lead a1_midpoint_the_jungle_under_the_viaduct on the board screen, calls core.observe, and prints leads[0].text for each run along with the other lead fields.
- Checker's evidence: I ran this against the current working tree, where the line is now observe.ts:428 (it was :415 at b15abc08). With no flags the text ends "...The yard bulls come through at dark." With fire_unanswered set it ends "...The yard bulls come through at dark. fire_unanswered". The only difference is the suffix " fire_unanswered". /goon/i does not match anywhere in the text, and the other LeadView fields don't mention it either (hints [lips], reward "15 gold and a card", cold "never goes cold", routes []).

Cause: leadInfo.flagsShown (packages/core/src/run/leads.ts:370) is def.reads.filter(hasFlag), which is just the flag ids. observe appends info.flagsShown.join(" ") to def.text. The change itself lives elsewhere, in the Scene swap in content-noir/src/act1/spine.ts:95 (yardBulls -> yard_bulls_and_a_goon, which adds summon(GOON,1)), and that swap is never put into words on the lead. The player sees the raw id: protocol/src/text.ts:136 prints l.text verbatim on the board.

Rule 105 (bible 01-mechanics.md:165) says the lead "shows the change on the lead before you choose it". The flag's registry meaning ("Nobody answered the fire on Tar Street.") isn't used either. The only place that says what happens is the Tar Street lead's cold text, "The act's midpoint case gains a Goon.", and that lead is already gone by the time the midpoint shows.

Existing tests miss this. calendar.test.ts:377 asserts flagsShown == ["cufflink"], and content.test.ts:745 checks reads and the swap, but nothing checks the rendered lead text. I changed nothing in the repo; the only file I wrote is the script under review-4a/check-12/.

## R14 [content] The Roofs boss case can never be played, so losing Sorkin's race to the runner changes nothing

- Where: `yard/packages/content-noir/src/act1/spine.ts:154`
- Severity: high
- Still applies to the working tree when checked: True
- What: The only thing that sets ragman_warned is Sorkin's rival result (cases.ts:229). Rule 61 says the encounter goes on until the case closes, so the only ways out of Sorkin are closing it or dying. Closing it runs onClose, which sets sorkin_tickets (cases.ts:230). The variant order in act1BossDef checks sorkin_tickets first (spine.ts:154-155), so every run that has ragman_warned also has sorkin_tickets and gets Sorkin's Vault. The Roofs, one of the 3 boss variants and the boot-heavy spine case in story section 9, is dead content. The runner's meter, shown on screen as 'The runner reaches the Ragman: Set *ragman_warned*', has no effect. Story A1-8 promises: 'a slower deck warns the Ragman and meets the boot-heavy Roofs'. Possible fixes: check ragman_warned first, or have Sorkin's onClose set sorkin_tickets only when ragman_warned is unset, the way Ashworth handles letter_found. PROVEN by /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/content-noir/p1-roofs.ts against a b15abc08 snapshot.
- Failure: Play Sorkin Writes Everything Down and pass 3 turns: flags are [ragman_warned], and the only legal actions are play and endTurn. Then spend book cards until the case closes: result victory, flags [ragman_warned, sorkin_tickets], and bossCase(noir, run) returns sorkins_vault. The only writer of ragman_warned in the content is 'sorkin_writes_everything_down rival'. integrate-4a notes blame the bot ('The Roofs never reached (the runner never beat T2)'), but the cause is structural.
- Reproduction: I copied the reviewer's probe to /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-13/p1-roofs.ts and ran it against the current working tree, not the snapshot, with `node review-4a/check-13/p1-roofs.ts <worktree>/yard` (Node 25.8.1). It starts Sorkin Writes Everything Down with a 15-card deck of 1-book cards and ends 3 turns spending nothing. Then it spends up to the spend limit each turn until the encounter ends. Last it calls core.bossCase(noir, run) and walks every case's steps, rival, optional, onClose and Scene effects, plus each lead's cold consequence, looking for setFlag ragman_warned.
- Checker's evidence: Output on the current tree:
  after 3 passes, flags: [ 'ragman_warned' ] screen: encounter
  legal action kinds: [ 'play', 'endTurn' ]
  result: victory flags: [ 'ragman_warned', 'sorkin_tickets' ]
  boss case for these flags: sorkins_vault
  writers of ragman_warned: [ 'sorkin_writes_everything_down rival' ]

Why there is no way out:
- cases.ts:229-230: the rival result is setFlag(RAGMAN_WARNED), and onClose is setFlag(SORKIN_TICKETS) with no condition. Ashworth, at cases.ts:117, guards its onClose with `if letter_burned unset`.
- Rule 61 keeps the encounter going until the case closes.
- The only other outcome is "loss" (encounter.ts:283), and by rule 99 a loss ends the run.
- So every run that sets ragman_warned also sets sorkin_tickets. spine.ts:154-155 checks sorkin_tickets first, and day 12 calls bossCase (run/days.ts:58), so the boss is always Sorkin's Vault.
- A1-8's lead "vanishes" when it goes cold and sets neither flag, which gives the Ledger Cage. The Roofs cannot be the boss in any run.

The current tree still matches b15abc08 here. git status shows no uncommitted changes under content-noir/src/act1 or flags.ts.

Context: the code copies the bible as written. Story 02-story.md:59-61 lists Sorkin's Vault first ("chosen by flags in this order"), and A1-8 says "Closing sets sorkin_tickets". act1-enemies-spine.test.ts:320 asserts boss([RAGMAN_WARNED, SORKIN_TICKETS]) === SORKINS_VAULT, so a test locks in the dead path. That clashes with A1-8's own promise at 02-story.md:174: "a slower deck warns the Ragman and meets the boot-heavy Roofs". Fixing it means changing the test at :320 and either the story's flag order or Sorkin's onClose; a conditional onClose like Ashworth's would match the A1-8 promise. The runner's meter ("Set *ragman_warned*") has no effect on the run, and one of the three Act 1 boss variants can never be reached. This is the owner's "mechanics did not do what their text promised" complaint.

## R15 [content] fire_unanswered can be set while Augie still answers the fire, and A1-7's cold text promises something that cannot happen

- Where: `yard/packages/content-noir/src/act1/leads.ts:96`
- Severity: medium
- Still applies to the working tree when checked: True
- What: Two pool leads point at Smoke Over Tar Street. A1-7 (lifespan 2) has the consequence fire_unanswered. A1-7B, The Fire Bell (lifespan 2), vanishes. goCold (core run/leads.ts:148) sets the flag but leaves Tar Street playable, and A1-7B stays open or is still drawn later, because drawLead only excludes closed cases. The flag then says 'Nobody answered the fire on Tar Street', the player closes Tar Street anyway, and the midpoint still gains the Goon. Separately, leadInfo shows A1-7's cold text 'The act's midpoint case gains a Goon.' unchanged even after the midpoint has been played, and no Act 1 case reads the flag after that. PROVEN: p4-fire.ts, p4b-fire-seeds.ts and p4c-fire-days.ts in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/content-noir/.
- Failure: Board on day 3: A1-7 (last day 3) and A1-7B (last day 4). On day 4 the flags are [fire_unanswered], A1-7B can still be followed, and following it starts smoke_over_tar_street with fire_unanswered set. Across the natural lead schedules of seeds 1-300 (no lead followed), A1-7B is open after fire_unanswered is set on 67 seeds (for example seeds 5, 6, 15, 17, 28). A1-7 first appears on day 5 or later on 140/300 seeds (day 10 on 33). On those seeds a player who did the midpoint on day 4 reads a cold consequence that cannot change anything.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-14 && node p14-run.ts /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard
(also: node p4-fire.ts <yard>, node p4b-fire-seeds.ts <yard>, node p4c-fire-days.ts <yard>, same directory). Expected output includes "Part A: ... Tar Street closed: 13" with seed 5 showing tarStartFlags containing fire_unanswered, tarResult victory, midFlags containing fire_unanswered and goonsInMidpoint 1; and "Part B: ... 16" with a7ColdTextShown "The act's midpoint case gains a Goon." after the midpoint closed on day 4.
- Checker's evidence: Confirmed on the current tree. None of the relevant files has changed since b15abc08: core/src/run/leads.ts, run/days.ts, content-noir/src/act1/* and flags.ts all match it. The only working-tree edits touching this path, in observe.ts and new-run.ts, do not change any lead or cold-text code.

1. The reviewer's probes still reproduce, rerun from copies in yard/review-4a/check-14/:
   - p4-fire.ts: on day 4 the flags are [fire_unanswered], the board holds A1-7B and the midpoint, A1-7B can be followed, and following it starts smoke_over_tar_street with fire_unanswered set.
   - p4b-fire-seeds.ts: across seeds 1-300 both texts are offered in 194, and A1-7B is open after fire_unanswered is set in 67 (seeds 5, 6, 15, 17, 28).
   - p4c-fire-days.ts: A1-7 first appears on day 2 in 79 seeds, day 3 in 21, day 5 in 16, day 6 in 26, day 7 in 21, day 8 in 23, day 9 in 21 and day 10 in 33. For seed 6 on day 7 with the midpoint closed, the board still says "The act's midpoint case gains a Goon."

2. My own probe, p14-run.ts, makes no hand-built state. It plays whole runs through newRun, legalActions and step, with greedyPolicy in encounters and hp 999.
   - Mode A (A1-7 left to go cold, then A1-7B followed): seeds 1-120 give 13 runs where A1-7B is followed after fire_unanswered is set and Tar Street then closes with a victory. On seed 5, A1-7 goes cold on day 4 and A1-7B is followed the same day; Tar Street starts with [mark_copied, fire_unanswered] and is won. The midpoint starts on day 5, still with fire_unanswered, and 1 Goon arrives. Seeds 4 and 17 behave the same way, with A1-7B followed on days 9 and 8. After Tar Street is closed, the midpoint's board text still ends with " fire_unanswered" (observe appends set flags, rule 105). The flag's meaning in flags.ts is "Nobody answered the fire on Tar Street.", which is now false.
   - Mode B (midpoint followed on day 4): seeds 1-120 give 16 runs where A1-7 reaches the board after the midpoint closed. Its LeadView.cold reads "The act's midpoint case gains a Goon." On seeds 1 and 9 it then goes cold on day 9 and sets fire_unanswered.
   - In Act 1 the only readers of the flag are the midpoint scene swap (spine.ts:95) and the midpoint lead's reads (leads.ts:42); grep finds nothing in boss.ts. So in mode B the promised effect cannot happen. The bible's other reader, A3-3 in 02-story.md:169/244, is in Act 3, which is not built.

Root cause:
- goCold (core run/leads.ts) sets the flag without closing TAR_STREET. drawLead and dropClosedLeads exclude only offered leads and closed non-street cases, so A1-7B stays playable.
- leadInfo returns def.cold.says unchanged, whatever the state of the named case.
- Under rules 114 and 120, A1-7 can arrive on days 2-10 while the midpoint may be followed from day 4. The content follows bible 01-mechanics §6.5 line 457 word for word, so the gap is between the rules and the text rather than a typo.

## R16 [content] Lint 6 passes on a flag whose only reader can never see it

- Where: `yard/packages/content-noir/test/content.test.ts:440`
- Severity: medium
- Still applies to the working tree when checked: True
- What: Lint 6 ('every flag written has a reader') counts the boss variant condition on ragman_warned as a reader. That reader is shadowed by the sorkin_tickets variant whenever ragman_warned is set (finding 1), so the lint passes while the flag has no effect. flagReads (content.test.ts:118-138) also counts a lead's `reads` list as a reader. That list is display metadata, so a flag read only there would pass too. No check asks whether each boss variant (or each flag-gated swap) is selected by some reachable flag set.
- Failure: Run the lint at b15abc08: it passes. The Roofs is unreachable and ragman_warned changes nothing (p1-roofs.ts).
- Reproduction: The scripts are in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-15/. Run these from the yard directory:
- Lint as it stands (passes): `npx vitest run packages/content-noir/test/content.test.ts -t "lint 6"`
- Roofs is unreachable (writers, 400 random Sorkin encounters, bossCase over reachable flag sets): `npx vitest run --config review-4a/check-15/probe.config.ts --reporter=verbose --silent=false` (roofs.test.ts)
- Lint with content changes (mutate.setup.ts):
  - `MUTATE=dropVariant npx vitest run --config review-4a/check-15/lint6.config.ts -t "lint 6"` fails
  - `MUTATE=dropVariantLeadRead npx vitest run --config review-4a/check-15/lint6.config.ts -t "lint 6"` passes on a flag whose only reader is a lead's display-only `reads` list.
- Checker's evidence: I confirmed the defect by running code on the current tree. The files involved have no changes since b15abc08: content.test.ts, act1/spine.ts, act1/cases.ts, act1/leads.ts and flags.ts.

1. The real lint 6 passes: `npx vitest run packages/content-noir/test/content.test.ts -t "lint 6"` gives 1 passed.

2. ragman_warned changes nothing in a run that continues. A deep walk of the whole content tree finds one writer for each flag:
   - ragman_warned: `cases.sorkin_writes_everything_down.rival.result[0]`
   - sorkin_tickets: `cases.sorkin_writes_everything_down.onClose[0]`

   Flags are never cleared: SetFlagOp is the only flag op. An encounter ends only in victory or loss (encounter.ts finishEncounter). A victory runs closeCase, whose onClose sets sorkin_tickets. A loss goes to the `over` screen and ends the run. I played 400 random Sorkin encounters with the starter deck, half of them at 8 HP. The end states were:
   - `over:lost rw=true st=false`: 107
   - `over:lost rw=false st=false`: 198
   - `reward rw=true st=true`: 95

   No run that survives holds ragman_warned without sorkin_tickets. The variants list sorkin_tickets first, so bossCase returns sorkins_vault for both [sorkin_tickets] and [ragman_warned, sorkin_tickets], and the_ledger_cage for []. Only [ragman_warned] alone gives the_roofs, and no run can reach that set. The rule 107 test (act1-enemies-spine.test.ts:315) checks that unreachable set directly, so it shows how variants are picked but not whether one is reachable.

3. A lead's `reads` list counts as a reader, though it is display metadata. Its only engine use is `flagsShown` in core/src/run/leads.ts:370; it also feeds wiki text. I ran the real content.test.ts with a vitest setupFile that changes the shared content module:
   - `MUTATE=dropVariant` removes the Roofs variant. Lint 6 fails with "expected ['ragman_warned'] to deeply equal []", which shows the lint does notice a missing reader.
   - `MUTATE=dropVariantLeadRead` removes the same variant and adds ragman_warned to lead A1_8's `reads`. Lint 6 passes, though no engine path reads the flag.

No test asks whether each boss variant or flag-gated swap is selected by some flag set a run can reach.

## R17 [content] The fire census counts unreachable content as started and fired

- Where: `yard/packages/sim/src/bot.ts:356`
- Severity: medium
- Still applies to the working tree when checked: True
- What: This is outside content-noir, but it measures content-noir's reachability. randomEncounterSetup starts a uniformly random case with random relics (boss relics included) and random flags. bin/coverage.ts merges those encounter starts with real runs into the same counts. casesNeverStarted (sim/src/coverage.ts:127), relicsNeverFired and flagsNeverSet therefore cannot report a case or relic that no run reaches. The integrate-4a claim 'every case started, every relic fired' is about encounter sampling, not reachability. PROVEN: running node packages/sim/bin/coverage.ts 150 20 0 --workers 1 on the snapshot.
- Failure: The census reports casesNeverStarted: none and flagsNeverSet: none. cov.json shows the_roofs started 12 times, gin_mill, blank_check and four_dollars triggers fired 14, 18 and 4 times, and ragman_warned set 6 times. No run can reach The Roofs (finding 1), and boss relics only arrive as the run ends (finding 7).
- Reproduction: 1) From /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard, run `node packages/sim/bin/coverage.ts 150 20 0 --workers 1 --out review-4a/check-16/cov-mixed.json`. It prints casesNeverStarted (0): none and flagsNeverSet (0): none, the same as the reviewer saw.
2) Run `node review-4a/check-16/split.ts 3000 300 500 --workers 6` (about 3 minutes). The script uses the same seeds, loops and policies as bin/coverage.ts. The difference is that sampled encounters, random/greedy runs and T2 runs each keep their own Coverage, and it runs neverFired() on the merged coverage and on the runs-only coverage. Output is in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-16/full.txt and split-full.json.
- Checker's evidence: Confirmed at the census's default scale: 3000 encounters and 300 runs per policy, plus 500 T2 runs (417 won).

**Merged report (what the census prints):** casesNeverStarted [], relicsNeverFired [], flagsNeverSet [].

**Runs-only report (600 random/greedy runs plus 500 T2 runs):**
- casesNeverStarted: [the_roofs]. The Roofs started 224 times in sampled encounters and 0 times in runs. Across all runs the boss starts were sorkins_vault 262, the_roofs 0, the_ledger_cage 185.
- relicsNeverFired: all 10 boss relics (gin_mill, desk_sergeants_ledger, smoked_glasses, desk_drawer, retainer, late_hours, violin_case, blank_check, lamp_pin, four_dollars), plus ashtray, loaded_dice and shoeshine_kit.
- Boss relics held at an encounter start in runs: 0 for every one. In sampled encounters they were held 132 to 198 times each, and gin_mill, blank_check and four_dollars fired 160, 190 and 132 times.
- The merge also hides cards never played in runs (ahead_of_the_story, double_dealing, the_fix_is_in) and the Habit double_dealing.

**Why the boss relics never appear in runs:** content-noir/src/acts.ts holds only Act 1. In core/src/run/rewards.ts closeCase, the boss relic choice is queued only after a boss closes, and that ends the run (rule 102). No content reward grants a boss relic mid-run (grep found none).

**Why The Roofs never appears in runs:** an encounter loss goes to the `over` screen. Sorkin's case always sets sorkin_tickets when it closes, and Sorkin's Vault comes before The Roofs in act1BossDef. So ragman_warned alone never picks The Roofs.

**Root cause in the code:** randomEncounterSetup (sim/src/bot.ts:343) picks any case uniformly and draws relics from the whole relic list, boss relics included. bin/coverage.ts records those starts (recordStart and playEncounter with cov) into the same Coverage that playRun and the T2 pool merge into. neverFired (sim/src/coverage.ts:127) then reads that one merged table.

**One correction to the report:** the flag part does not hold on the current tree. ragman_warned was set 186 times in real runs (80 in sampled encounters), and runs-only flagsNeverSet is also empty. So flagsNeverSet does not hide anything here. ragman_warned is set but never leads to The Roofs, which is a separate finding (finding 1).

**Tree state:** bot.ts, coverage.ts and bin/coverage.ts are unchanged from b15abc08. Only sim harness.ts, index.ts and metrics.ts carry uncommitted edits, and none of those touch this path. The defect still applies.

**Context:** bible part 3 section 4 asks only that every relic fires "in a scripted fight", so sampled relic firing meets that wording. casesNeverStarted is described in the README as listing cases never started, which readers will take as a reachability check, and on the current tree it hides one.

## R18 [content] An Advance intent still shows after its meter is full, against rule 155

- Where: `yard/packages/core/src/observe.ts:272`
- Severity: low
- Still applies to the working tree when checked: True
- What: intentNumbers treats every operation other than attack, damage and summon as doing something (the else branch sets acts = true). An `advance` on a full meter does nothing (rule 61: the result happens once), but it still shows as an intent. The content that hits this: Sorkin's runner Scene (content-noir cases.ts:202), the Butler's Feeds the Fire (enemies.ts:114) and the Paddy Wagon Scene (street.ts:86). Rule 155: 'an action that does nothing shows no intent unless it is Hesitate'. The file is core's, but the inputs are content. PROVEN by p2-scenes.ts (output in scenes.txt in the review folder).
- Failure: Sorkin Writes Everything Down, passing every turn: the meter is 3/3 from turn 4, yet turns 5 and 6 show 'The runner: Advance 1'. The Ashworth Study: the meter is 4/4 at turn 5, yet turns 5 and 6 show the Butler's 'Feeds the Fire: Advance 1'. A player can waste a Bluff or Everybody Freeze on an intent that does nothing.
- Reproduction: From the yard directory, run `node review-4a/check-17/full-meter-intent.ts`.

The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-17/full-meter-intent.ts and its saved output is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-17/out.txt.

For each of sorkin_writes_everything_down, ashworth_study and the_paddy_wagon_act1, it starts the encounter (seed 5, regular, starter deck, 200 HP) and sends `endTurn` six times. Before each end of turn it reads `observe()` and lists the Scene and enemy intent texts that contain "Advance". It counts a violation when the meter was already done and the enemy turn left it unchanged. Result: 8 violations.
- Checker's evidence: The defect is real in the current tree, and I did not change any repository code.

The engine side: in packages/mechanics/src/case/rival.ts, advanceMeter returns at once when `meter.done` is true. So once a rival's meter is full, an `advance` op does nothing, which matches rule 61 ("happens once").

The view side: in packages/core/src/observe.ts, intentNumbers sets `out.acts = true` for every op other than attack, damage and summon (line 284, the final `else`). It never asks whether an `advance` would fill a box. intentView hides an intent only when `!numbers.acts`, so a pure-Advance action stays on screen after the meter is full, against rule 155 ("an action that does nothing shows no intent unless it is Hesitate"). The working tree has uncommitted changes to observe.ts (plays and stalling.why), but none of them touch intentNumbers or intentView.

My script passes every turn in the three cases and records the meter before and after each enemy turn. Output:
- Sorkin Writes Everything Down: the meter is 3/3 and done after turn 3. Turns 4, 5 and 6 still show "The runner: Advance 1", and the meter does not change.
- The Ashworth Study: the meter is 4/4 and done after turn 4. Turns 5 and 6 still show the Butler's "Feeds the Fire: Advance 1", with no change.
- The Paddy Wagon: the meter is 3/3 and done after turn 3. Turns 4, 5 and 6 still show "The wagon: Advance 1", with no change.

That makes 8 intents that are shown but do nothing. Each of these actions is only `[advance(1)]`, so the whole action is a no-op, not just one part of it.

For the Butler, a player could spend Bluff (`changeIntent` on a chosen enemy, to hesitate) or Everybody Freeze on that dead intent. Incoming and HP are not affected, because advance adds no hits.

The likely fix is in core's intentNumbers: treat `advance` as acting only when a meter exists, is not done, and names the acting enemy or the Scene, mirroring advanceMeter and advancingActor. That code belongs to core. The content files that hit the case are packages/content-noir/src/act1/cases.ts:202, enemies.ts:114 and street.ts:86.

## R19 [content] Off the Books' upgrade and Second Opinion's extra wilds can never do anything

- Where: `yard/packages/content-noir/src/cards/neutral.ts:69`
- Severity: low
- Still applies to the working tree when checked: True
- What: fillOptional (mechanics/src/case/spend.ts:158) caps a Fill on the optional step at the step's size. All 5 optional steps in the game ask for 1 symbol: Learn the marks, Pocket the cufflink, Copy it into the notebook, The glovebox, Share the coffee. So Off the Books upgraded ('Fill 2 on the optional step') does exactly what the base does. Second Opinion's 'Fill 2' (scholar.ts:56) and upgraded 'Fill 3' (scholar.ts:57) each place 1. Study offers these upgrades with text that promises more than any case can take. PROVEN by p6-optional.ts (every optional size=1) and the cap in fillOptional.
- Failure: Any case with an optional step: Second Opinion upgraded places 1 wild ('take = min(3, 1 - 0)'), the same as the base. Upgrading Off the Books at Study changes nothing in any encounter.
- Reproduction: node /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-18/optional-fill.ts (run from the yard directory). The script lists every case in noir.content.cases with its optional-step size. For each case that has an optional step, it then starts a real encounter through the verify helpers (buildExampleState plus the real step) with Off the Books or Second Opinion on top of the deck, base and upgraded, plays the card, and prints optional.placed before and after.
- Checker's evidence: I ran this against the current tree. HEAD is b15abc08. neutral.ts has uncommitted edits, but only to Black Coffee. The off_the_books lines 69-71 and scholar.ts are unchanged, so the claim still applies.

Output:
- 27 cases, 5 with an optional step: the_jungle_under_the_viaduct "Learn the marks", ashworth_study "Pocket the cufflink", chalk_on_the_water_tower "Copy it into the notebook", a_truck_off_pier_nine_act1 "The glovebox", coffee_in_the_jungle_act1 "Share the coffee". Each has size 1. The largest optional step is 1.
- Rendered text: Off the Books reads "Fill 1 on the optional step. Exhaust." and upgraded "Fill 2 on the optional step. Exhaust." Second Opinion reads "Fill 2 on the optional step. Draw 1 card." and upgraded "Fill 3 on the optional step. Draw 1 card."
- In all 5 real cases, all 4 variants (Off the Books base/up, Second Opinion base/up) give "optional placed 0 -> 1 (filled true)". Main steps are untouched. Upgrading Off the Books changes nothing, and Second Opinion's Fill 2 and Fill 3 each place 1.

Cause: fillOptional at mechanics/src/case/spend.ts:158 computes `take = Math.min(n, opt.def.goal.count - opt.placed)` and drops the rest. Nothing can enlarge an optional step: rewriteStep in progress.ts:72 only touches progress.steps, and no difficulty modifier reads optional goal.count.

Study offers both upgrades. upgradable() at core/src/run/off-duty.ts:33 offers every non-junk card not yet upgraded.

The extra placement does work in synthetic cases: cards-scholar-bridges.test.ts uses sb_opt2 and sb_opt3, with optional sizes 2 and 3. So the mechanism is fine. The defect is that no shipped case has an optional step bigger than 1, so the printed numbers above 1 promise more than any case can take. The bible (04-cards-and-relics.md lines 120 and 161) specifies these exact numbers and never notes the mismatch with the size-1 optional steps in 01-mechanics.md and the act 1 cases. The cards follow V15's "up to its size" wording. The problem is the owner's complaint that "text promises more than it does": the upgrade is a dead upgrade, and the base Second Opinion's "2" is never reachable. That is cosmetic or a balance issue, not a crash, so low severity is right.

## R20 [content] All 10 boss relics are offered only as the run ends, so none ever takes effect

- Where: `yard/packages/core/src/run/rewards.ts:216`
- Severity: low
- Still applies to the working tree when checked: True
- What: After D3's fix, the Act 1 boss offers 3 boss relics (rewards.ts:171,194). Act 1 is the last act in content (content-noir acts.ts), so the run is won as soon as the reward queue empties (rewards.ts:216). The Fence excludes boss relics (fence.ts), and no content reward grants one. VERIFY-4a D3's 'their text is unreachable in play' therefore still holds: the boss relic choice has no consequence. This is read from code and from verify-4a/run.test.ts; it follows from the act scope.
- Failure: Close Sorkin's Vault, take any boss relic (for example Gin Mill), take or skip the rare: the screen goes to 'over: won'. No encounter is ever played holding a boss relic.
- Reproduction: From yard/, run `node review-4a/check-19/boss-relics.ts 300`. The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-19/boss-relics.ts and it uses the real `step` throughout. (A) It searches the serialized noir content for any `reward` op that grants a relic. (B) It starts a newRun on easy, regular and hard and checks the starting relics. (C) It closes Sorkin's Vault the way verify-4a/run.test.ts does. It then puts each of the 10 boss relics into the bossRelic choice, three at a time, and for each one takes the relic and then every legal card answer (each takeCard and skipCard). (D) It plays 300 full regular runs with the greedy SearchBot. In those runs it counts every encounter step taken while a boss relic is held, and every step after a takeRelic.
- Checker's evidence: The claim holds on the current tree. rewards.ts, fence.ts, content-noir acts.ts and relics/ have no uncommitted changes against b15abc08, so the working tree matches the reviewed commit for this claim.

Script output:
- Content has 10 boss relics. The only act is act 1.
- No content `reward` op grants a relic (0 found). The only grants in content are gold, in neutral.ts and street.ts.
- newRun starts with no relics on easy, regular and hard.
- Closing the Act 1 boss puts the screen on reward with the queue [bossRelic, card].
- For every one of the 10 boss relics, taking it and then any takeCard or skipCard gives `over:won`.
- 300 greedy full runs: 108 won, 192 lost, 0 capped. There were 108 boss-relic offers. Encounter steps taken while holding a boss relic: 0. Every run that took a boss relic made exactly 1 more step (the card answer) and ended `won`.

Code paths that confirm it:
- closeCase (rewards.ts:164) sets bossWithExtras whenever run.act !== 3.
- finishRewards (rewards.ts:216) wins the run once the queue empties, when bossClosed is set and isLastAct is true. isLastAct is always true because acts.ts lists only Act 1.
- The Fence pool (fence.ts:56) draws only common, uncommon, rare and fence relics, and throws if a boss relic gets in.
- The bonus path (rewards.ts:188) is the only other way to get a boss relic, and no content uses it.
- RunSetup.relics only overrides for tests and examples.

The choice does not even reach the rest of the reward screen. The rare card offer is rolled in closeCase before the relic is taken. So Retainer's offerSize -1 cannot shrink it, and Four Dollars' healAfterCase 0 comes after the heal is already applied.

verify-4a/run.test.ts already pins this behaviour ("Act 1 is still the last act: after the boss relic and the rare card, the run is won"). Severity stays low: nothing crashes or plays wrongly, but the 10 boss relics and their text never matter in play.

## R21 [content] Enemy names that begin with 'The' print badly mid-sentence on screen

- Where: `yard/packages/content-noir/src/act1/cases.ts:247`
- Severity: low
- Still applies to the working tree when checked: True
- What: Content names enemies 'The Peacoat', 'The Professor', 'The Ragman' and 'The Butler' (elites.ts:30, 39; boss.ts:49). Core's count and step grammar puts the name mid-sentence unchanged. PROVEN by p2-scenes.ts output.
- Failure: Twelve Dollars and a Watch, turn 1, Scene intent: '1 The Peacoat arrives'. Step texts read 'Defeat The Peacoat', 'Defeat The Professor' and 'Defeat The Ragman'.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard && node review-4a/check-20/the-names.ts $PWD | sort -u

The script /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-20/the-names.ts starts every case with core.startEncounter. It reads core.observe() on turns 1 to 4 and flags any step, Scene or enemy intent text where a capitalised "The " follows another word. It prints "hits: 21". You can also run: node review-4a/content-noir/p2-scenes.ts $PWD twelve_dollars_and_a_watch
- Checker's evidence: I confirmed this on the current tree. HEAD is still b15abc08. The grammar and content files have not changed since that commit. The only one with uncommitted edits is packages/core/src/observe.ts, and the defect still shows with that edit in place.

Where the text comes from:
- Enemy names: elites.ts:29 is "The Peacoat" and elites.ts:39 is "The Professor". boss.ts:49 is "The Ragman". "The Butler" is also in the enemy list.
- Step text: on screen, step text comes from packages/mechanics/src/case/text.ts:13. It builds `Defeat ${enemyDef(...).name}` and does not use the step label. The label at cases.ts:252 is "Defeat the Peacoat", with a lowercase "the", but the player never sees it.
- Scene arrival text: this comes from packages/core/src/ops/summon.ts:29-34 (`${enemyCount(...)} arrives`). enemyCount puts the count in front of the name unchanged.

My scan of every case, turns 1 to 4, found 21 bad strings in 5 cases:
- Twelve Dollars and a Watch, turn 1, Scene intent: "1 The Peacoat arrives".
- The same case, every turn, step: "Defeat The Peacoat".
- The School on Cable Street, step: "Defeat The Professor".
- Sorkin's Vault, The Ledger Cage and The Roofs, step: "Defeat The Ragman".

No The Butler string came up in the cases I scanned. The reviewer's own probe (review-4a/content-noir/p2-scenes.ts) gives the same output: "1 The Peacoat arrives" and "Defeat The Peacoat" on turns 1 to 6.

## R22 [content] Two content tests cannot fail

- Where: `yard/packages/content-noir/test/verify-4a/order.test.ts:243`
- Severity: low
- Still applies to the working tree when checked: True
- What: order.test.ts:242-244 is `expect(true).toBe(true)`, labelled '(not testable)', and it counts in the reported test total. content-plan.test.ts:193 asserts hintSymbol(c) is truthy, but hintSymbol always returns a symbol ('a case whose steps name nothing hints boot'), so that assertion can never fail.
- Failure: Break rule 69's 0-HP check, or make hintSymbol return the wrong symbol: both tests still pass.
- Reproduction: Scratch config /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-21/vitest.mutant.config.ts. It runs the repo's own test files with one source file changed in memory only, chosen by the MUTANT env var. Nothing on disk changes. fsModuleCache is off so the shared .vitest-cache is never read or written. Each time a mutant is applied, a line is added to review-4a/check-21/applied.log. Run from yard/:
  MUTANT=zerohp-late npx vitest run -c review-4a/check-21/vitest.mutant.config.ts packages/content-noir/test/verify-4a/order.test.ts
  MUTANT=hint-key    npx vitest run -c review-4a/check-21/vitest.mutant.config.ts packages/content-noir/test/content-plan.test.ts
Mutants:
- zerohp-late: in encounter.ts settle(), the `if (es.run.hp <= 0)` loss check moves to after caseTrack.settle, so a victory now beats a loss on the same hit. This breaks rule 69's '0 HP first' order.
- zerohp-drop: the 0-HP check is removed.
- hint-key: hintSymbol returns "key" for every case.
- hint-last: hintSymbol returns SYMBOLS[last] for every case.
- Checker's evidence: I tested the current tree. HEAD is still b15abc08. Since that commit there is no diff in verify-4a/order.test.ts, content-plan.test.ts or run/leads.ts. The uncommitted encounter.ts edit only touches canPlayCard (rule 160), not settle(). applied.log shows each mutant reached the module graph: leads.ts 3 times each for hint-key and hint-last, encounter.ts 3 times each for zerohp-drop and zerohp-late.

1) order.test.ts:242-244 is `it("(not testable) ...", () => { expect(true).toBe(true); })`. It cannot fail and still counts in the total.
- With zerohp-late, both rule-69 tests in verify-4a/order.test.ts pass, and so does the whole file (34/34).
- With zerohp-drop, both rule-69 tests still pass. The file fails only in an unrelated rule-13 Bleeding test.
- Other tests do catch zerohp-late:
  - core/test/engine/damage-statuses.test.ts "rule 69 (order): you at 0 HP is checked first..." fails: expected 'victory' to be 'loss'.
  - content-noir/test/verify/order.test.ts "at 0 HP the encounter is lost even though the same hit completes the case" fails the same way.
- So the game behaviour is tested, but the verify-4a test proves nothing.
- The '(not testable)' label is also wrong. verify/order.test.ts:294-299 tests exactly this case by setting run.hp = 0 and then playing a killing hit.

2) content-plan.test.ts:193 asserts `expect(hintSymbol(c), c.name).toBeTruthy()`. hintSymbol (core/src/run/leads.ts:39-60) is typed `: Sym`, starts with `best = SYMBOLS[0]` and always returns a symbol. The assertion can fail only if hintSymbol throws.
- With hint-key and hint-last, the cited test passes, and so does the whole content-plan.test.ts (119/119).
- Other tests catch both mutants: hint.test.ts, act1-leads.test.ts, verify/symbols.test.ts and act1-enemies-spine.test.ts fail with 19 failures for hint-key and 18 for hint-last.

Both cited tests are confirmed unable to fail, and they inflate the test count. The rules they name (rule 69's order, rule 113's hint) are pinned by other tests, so low severity is right.

## R23 [bots] A day-11 case that pays no reward starts the boss in the same step, and the harness books the boss fight under the day-11 case

- Where: `yard/packages/sim/src/harness.ts:182`
- Severity: important. Every dropped fight is a boss fight, and the stats charge its turns, HP lost and any death to the day-11 case. It is rare: 1 of 337 boss fights at Regular and 4 of 184 at Hard on the current tree, with the greedy bot.
- Still applies to the working tree when checked: True
- What: playMeasuredRun only closes an encounter when the step leaves the encounter screen (line 182), and only opens one when the previous screen was not an encounter (line 208). When a case is won with an empty reward queue (a soured lead pays no card), rewards.ts runs finishRewards, then endDay, then startDay in the same step. On day 11 that plays the boss case at once, so the step goes from one encounter straight to another. The ended case is never recorded. The boss is tracked under the old case id, with the old start HP and the old turn count. bot.ts playRun (line 441) misses the same encounter in its count.
- Failure: PROVEN (review-4a/sim/chained.ts, chained-one.ts). Greedy bot, Regular, dev seed 1000927: the day-11 case twelve_dollars_and_a_watch is won, and the boss the_ledger_cage starts in the same step. The run dies to the boss. The stats record twelve_dollars_and_a_watch as played 1, deaths 1 (it was won), turns 12 (both fights) and hpLost 48. the_ledger_cage is not recorded at all, and the row says 11 encounters for 12 fights. Over 150 Regular runs the harness recorded 1043 of 1044 encounters. The case it drops is always the boss, the case whose death rate matters most. Fix: close an encounter on its encounterEnded event and open one on encounterStarted.
- Reproduction: Scripts are in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-22/ (node_modules is a symlink to packages/sim/node_modules). Run them from that folder:
1. `node scan.ts 1000 regular greedy` and `node scan.ts 1000 hard greedy`. Each plays SEED_POOLS.dev with the greedy SearchBot. It counts steps that end one encounter and start another (ground truth is the encounterStarted/encounterEnded events), then compares with the encounters playMeasuredRun books. Outputs: scan-reg-1000.txt and scan-hard-1000.txt.
2. `node chained-boss.ts <seed> <difficulty>` plays one seed for ground truth and records the actions. It then runs playMeasuredRun on the same seed and prints the stats for the last two cases. Last, it replays the same actions through bot.ts playRun as its policy and prints its encounter count. Hard results for seeds 1003797, 1005043 and 1005120 are in chained-hard.txt.
Seed 1000927 from the report no longer chains on the current tree: content and balance have changed, and with that seed the run now dies on day 5. Other seeds show the same failure.
- Checker's evidence: Confirmed on the current working tree. Since b15abc08, harness.ts has only gained a heat counter. The logic is unchanged: an encounter is closed only when the step leaves the encounter screen (now line 187) and opened only when the previous screen was not an encounter (now line 214). bot.ts playRun still counts only on a move from a non-encounter screen into one (line 441). In the core, rewards.ts closeCase leaves the queue empty when the case was soured, then calls finishRewards, then endDay, then startDay. On day 12 that runs playCase(bossCase) in the same step.

Scans of 1000 dev seeds with the greedy bot:
- Regular: 337 runs reached the boss. 1 step chained a case into the boss (seed 1003594). Ground truth 6837 encounters; the harness booked 6836.
- Hard: 184 runs reached the boss. 4 chained steps (seeds 1003797, 1005043, 1005120, 1006233). Ground truth 5380; booked 5376.
- In all 5 hits, the case that ended was a day-11 case (twelve_dollars_and_a_watch, or the_school_on_cable_street once) and the case that started was the boss (the_ledger_cage or sorkins_vault).

Seed 1003594, Regular, run won:
- Ground truth: twelve_dollars_and_a_watch was won on turn 6 with HP 49 -> 19. Then the_ledger_cage started at 24 HP (after the case heal) and was won on turn 8 at 15 HP.
- The harness booked twelve_dollars_and_a_watch as played 1, turns 13 (both fights), hpLost 34 (49 - 15). the_ledger_cage was not recorded.
- row.encounters is 10 for 11 fights, and hpCurve has 10 points.
- The playRun replay reports 10 encounters, and its cases list ends at twelve_dollars_and_a_watch.

Seed 1003797, Hard, the death misbooking from the report:
- Ground truth: twelve_dollars_and_a_watch was won, 46 -> 6 HP. the_ledger_cage was lost, 9 -> 0.
- The harness booked twelve_dollars_and_a_watch as played 1, deaths 1, turns 15, hpLost 46. the_ledger_cage was not recorded. 11 encounters booked for 12 fights.
- playRun counted 11.

Seeds 1005043 and 1005120 (Hard) and 1006233 (Hard) show the same pattern: the boss is missing, and the day-11 case carries both fights' turns, with HP lost measured to the boss's end.

The fix the reviewer suggests (close an encounter on its encounterEnded event and open one on encounterStarted) fits this. hpAfterFight already stops at encounterEnded.

I changed nothing in the repository. The only files written are scratch files in review-4a/check-22/.

## R24 [bots] The SPRT's 'two-sided alpha 0.05' is two one-sided tests at 0.05 each, so it declares a false difference about twice as often

- Where: `yard/packages/sim/src/ab.ts:79`
- Severity: minor (the reviewer said important). The two-sided false-difference rate is about 9%, not the 5% the header promises. The false "b-better" rate alone, which is the verdict rec 7 uses to accept a change, stays at or below 4.6%. With the default flags (--runs 100, --task-size 100) the test almost never stops, so the inflation shows up only with more runs, a smaller --task-size or a low discordance rate.
- Still applies to the working tree when checked: True
- What: The header (lines 4-8) promises a two-sided SPRT with alpha = beta = 0.05. The code runs two one-sided Wald tests, llrB and llrA, each with accept = log((1-beta)/alpha) at the full alpha (lines 77-84), and stops on whichever crosses first. Under H0 the chance of declaring either side the winner therefore approaches 2*alpha. sim-ab.ts stops on that decision.
- Failure: PROVEN (review-4a/sim/sprt.ts, sprt2.ts; summarise() fed simulated H0 pairs, 20-25% discordant, 3000-4000 trials each). With no real difference it declares 'a-better' or 'b-better' 8.7% of the time when checked after every pair. At --task-size 5, 10 and 25 the rates are 9.8%, 8.1% and 7.9%. Only the default --task-size 100 stays at 4.0-4.4%, because each batch adds about 25 discordant pairs at once and overshoots the boundary. Fix: use alpha/2 per side.
- Reproduction: Run `cd yard && node review-4a/check-23/h0-rate.ts 3000`. The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-23/h0-rate.ts and takes about 7 seconds. It has two parts. (1) An exact dynamic program over the B-only count after each discordant pair under H0 (p = 1/2). It uses the code's boundaries, accept = log((1-beta)/alpha) and reject = log(beta/(1-alpha)), with up = log(0.65/0.5) and down = log(0.35/0.5), checks b-better, then a-better, then no-difference when both are at or below reject, and repeats with alpha/2 per side. Concordant pairs do not move either LLR, so this is the same as checking after every pair. (2) A Monte Carlo that calls the real summarise() from packages/sim/src after every `batch` pairs, as sim-ab.ts does after each complete task pair, up to a --runs cap.
- Checker's evidence: The tree still has the defect. Neither packages/sim/src/ab.ts nor packages/sim/bin/sim-ab.ts has changed since b15abc08 (ab.ts was last touched in 92370917). Line 79 is still `const accept = Math.log((1 - p.beta) / p.alpha);`, the full alpha for each one-sided test, and sim-ab.ts stops on the first decision other than "continue".

Exact results under H0, checking after every pair:
- Current code: b-better 4.54%, a-better 4.54%, a winner declared 9.08% of the time, no-difference 90.92%.
- With alpha/2 per side (the proposed fix): either side 2.27%, a winner declared 4.54% of the time, which meets the two-sided alpha of 0.05.

Monte Carlo with the real summarise(), 3000 trials per row (95% margin about ±1 point):

| Discordance | --task-size | --runs | Winner declared | b-better alone |
|---|---|---|---|---|
| 0.25 | 1 | 5000 | 8.53% | 4.47% |
| 0.25 | 5 | 5000 | 8.03% | |
| 0.25 | 10 | 5000 | 8.50% | |
| 0.25 | 25 | 5000 | 6.80% | |
| 0.25 | 100 | 5000 | 3.87% | |
| 0.10 | 10 | 5000 | 9.00% | |
| 0.10 | 100 | 5000 | 5.23% | |
| 0.25 | 10 | 1000 | 7.53% | |
| 0.25 | 100 | 1000 | 4.33% | |
| 0.25 | 100 | 100 (all defaults) | 0.57% | |

With all defaults, 99.4% of runs end "continue": there is one check at about 25 discordant pairs, and that is too few to cross a boundary.

The reviewer's numbers reproduce: 8.7% at every pair, 7.9 to 9.8% at small task sizes, and about 4% at task size 100. Batches of 100 stay under 5% only because the decision overshoots the boundary. At a lower discordance rate (0.10) the overshoot is smaller, and the rate goes over 5% even at the default task size.

How serious it is depends on the use. Each direction alone stays at about alpha (4.5%), because the one-sided Wald bound still holds even though the B-test keeps running past its own lower boundary until the A-test also rejects. So a false "B is better, accept the change" is no more likely than rec 7 allows. What is wrong is the header's two-sided claim (lines 4-8) and any reading of "a difference was found" that counts both directions. The fix is to use alpha/2 per side at line 79, or to change the header to say alpha 0.05 per direction. I changed nothing in the repository; the only file written is the script above.

## R25 [bots] T2's (and C3's) cached plan almost never matches, because the cache key includes the unseen order and each sample reshuffles it

- Where: `yard/packages/sim/src/bots.ts:141`
- Severity: medium
- Still applies to the working tree when checked: True
- What: The plan cache compares plan.keys[next] with nodeKey of a new model.sample(0). nodeKey (model.ts:154) includes the unseen pile's order. Each sample reshuffles that order with a key built from publicKey, which changes after every play because the hand changed. So the keys differ whenever 2 or more cards are unseen, and the bot searches again after every play. turn-search.ts:16-17 and bots.ts:108-111 say T2 keeps playing its plan until a chance play or a real mismatch. encounter-search.ts:93 (C3) has the same comparison. The cost numbers (searches, step calls, seconds per search and per run) therefore measure a bot that plans again on every play, not the documented one.
- Failure: PROVEN (review-4a/sim/plancache.ts, plancache-cost.ts). Over 5 T2 runs there were 732 encounter decisions with no choice pending. 658 of them ran a search and the plan was reused 74 times. With the unseen order left out of the comparison, 416 would have matched. On 20 dev seeds the committed bot averages 151 searches, 299k step calls and 1.00 s of bot time per run. The same bot with the cache comparing only the public part averages 72 searches, 223k step calls and 0.73 s. Fix: leave the unseen order out of the cache comparison only. The transposition key needs it, as model.ts:143-146 explains.
- Reproduction: From /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard run `node review-4a/check-24/cache.ts` (about 43 s). The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-24/cache.ts, and node_modules in that folder is a symlink to packages/sim/node_modules. The script plays 3 T2 runs and 1 C3 run on Regular (seeds 1000003, 1000010, 1000017). It looks at every encounter decision where no choice is pending and a cached plan step is waiting, and compares plan.keys[next] with nodeKey(simIn(model.sample(0))) field by field. Each case is counted as a hit, a miss only in the unseen field (|-field 10), or a miss somewhere else. For the cost, run `node review-4a/sim/plancache-cost.ts 20` (the reviewer's script, which imports the live packages).
- Checker's evidence: I ran it against the current tree. bots.ts, model.ts, turn-search.ts and encounter-search.ts are unchanged from b15abc08; only core and content have uncommitted edits from other runs.

T2: there were 353 decisions with a cached plan step waiting. 82 were hits. 271 were misses that differ only in the unseen order, and 0 were misses anywhere else. Every one of the 271 ran a new search.

C3: 136 decisions with a plan step waiting, 26 hits, 110 misses only in the unseen order, 0 misses anywhere else.

The first miss shows the mechanism (T2, seed 1000003, turn 1, after the first play, 5 unseen cards):
- The plan expected the unseen order `9,7,8,5,3`. sample(0) now gives `5,7,9,3,8`. They are the same cards, and every other field of nodeKey is equal.
- publicKey changed from 811338620 to 2510329783 because the hand changed. publicSample therefore reshuffled the unseen pile with a new key, while the true unseen order did not change.
- C3 shows the same thing at the same step (`9,7,8,5,3` against `3,5,7,8,9`).

So the "real mismatch" the docs describe (turn-search.ts:16-17, bots.ts:108-111) never happened in these runs. Every miss came only from the unseen order, and the bot searched again after almost every play.

Cost on 20 dev seeds against the current tree:
- Committed bot: won 15, 161 searches per run, 325k step calls per run, 2.06 s of bot time per run.
- Same bot with the cache comparing nodeKey without field 10: won 15, 78 searches per run, 243k step calls per run, 1.33 s per run.

These numbers differ a little from the reviewer's (151/299k/1.00 against 72/223k/0.73) because core and content have moved, and the machine is shared. The effect is the same: about half the searches, about 25% fewer step calls, and about 35% less bot time, with the same win count.

Severity stays medium. The win count is unchanged, but the reported search cost describes a bot that plans again after every play, not the documented T2/C3. The suggested fix is to leave only the unseen field out of the cache comparison at bots.ts:141 and encounter-search.ts:93, and keep nodeKey as it is for the transposition table, as model.ts:141-147 explains. I believe that is right: in these runs no miss came from any other field, and plans stop at chance plays, so the set of unseen cards cannot change along a cached plan. Nothing in the repository was changed.

## R26 [bots] A/B 'final HP' is read after the act-end heal, so it repeats the win difference instead of measuring HP kept

- Where: `yard/packages/sim/src/ab.ts:38`
- Severity: medium
- Still applies to the working tree when checked: True
- What: finalHp takes the last hpCurve point, which is the HP after the boss case's heals. Those are rule 96's case heal plus bossHealMissing, 7500 bps (75% of missing HP) on Regular. A loss scores 0. Winners therefore all land near max HP, and the HP difference is about 66 times the win difference plus a small compressed remainder. ab.ts:2-3 and formatAb present it as a separate HP measure.
- Failure: PROVEN on 48 T2 runs (sim:runs, 6 workers, committed snapshot). The 40 winners' final HP ranges from 58 to 70, although their HP after the encounter before the boss ranged from 6 to 70. The run that entered the boss at 6 HP finished at 58. sim.notes.md's own ladder shows this: a T2-G1 win difference of +44.3 points against an HP difference of +30.7, about 0.44 times 69. To measure HP kept, use the HP when the last fight ended, before the heals (harness hpAfterFight).
- Reproduction: Script: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-25/finalhp.ts (args: count, offset into the dev pool, bot). It plays each dev seed with the same loop as harness.ts playMeasuredRun on Regular. For each encounter it records the HP when the fight ended, before any heal: the last player `hp` event before `encounterEnded`, which is what harness hpAfterFight reads. It also records state.run.hp after the step, the value hpCurve pushes. Then it calls the real playMeasuredRun on the same seed and checks that ab.ts's reading (last hpCurve point for a win, 0 for a loss) equals the post-step HP. Run: `for f in 0 12 24 36; do node finalhp.ts 12 $f > out-$f.jsonl & done` (4 processes, under the 6-worker cap), then the same with a third argument `greedy`. Outputs are all.jsonl (T2) and greedy.jsonl (G1) in that folder.
- Checker's evidence: The tree has not changed in a way that fixes this. `git diff b15abc08 -- yard/packages/sim/src/ab.ts` is empty. The uncommitted harness.ts and metrics.ts edits only add Heat-turn counting; hpCurve still does `hpCurve.push(state.run.hp)` after the step that ends the encounter. In encounter.ts finishEncounter, closeCase runs in that same step. closeCase (rewards.ts:174 and :195) applies healAfterCase (5 on Regular) and, because the content ends at Act 1, healAfterBoss at 7500 bps of missing HP. So the last hpCurve point is the HP after both heals.

Run results, T2, 48 dev seeds [0..48): 38 wins. Every row was consistent, meaning ab.ts finalHp equalled my post-heal reading for each won run.
- Winners' finalHp (ab.ts) ranged from 58 to 70, mean 65.6, SD 3.4.
- The same winners' HP when the boss fight ended, before the heals, ranged from 20 to 68, mean 48.9, SD 13.6. HP entering the boss ranged from 27 to 70.
- Seeds 1000129 and 1000332 both ended the boss fight at 20 HP and both scored 58 (20 + 5 = 25, then 25 + floor(0.75 x 45) = 58). Max HP is 70.

Paired with G1 (greedy) on the same 48 seeds:
- G1 won 17; 15 seeds were won by both.
- Win difference: +43.8 points. ab.ts-style HP difference: +29.58. That is 67.6 times the win difference, about the winners' mean final HP, so the HP number mostly repeats the win difference.
- Among the 15 pairs both won, the post-heal HP difference is +4.27, while the pre-heal difference is +17.53. The heals squash the real HP-kept signal about four times (post is roughly 0.25 x pre + 54).
- Using pre-heal boss HP, the overall HP difference is +25.10.

The reviewer's figures differ slightly (40 wins; a 6-to-70 range measured at the encounter before the boss), but the mechanism and the conclusion reproduce.

ab.ts:2-3 and formatAb's line "final HP B - A" present this as a separate HP measure. The fix the reviewer suggests holds: record hpAfterFight for the last fight in the RunRow and have finalHp read that.

## R27 [bots] Relic table: every boss relic shows 100% 'won when held', and relic 'picked' is just the order of the offer

- Where: `yard/packages/sim/src/harness.ts:251`
- Severity: medium
- Still applies to the working tree when checked: True
- What: addRun credits runs/won to every relic in the final state. With Act 1 as the last act, the boss relic choice is the last decision of a won run, so a boss relic is only ever held by a winner and never plays a fight. Separately, run-policy.ts relicScore (lines 133-138) gives every known relic the same score, 14. Reward and Fence relic picks are therefore whichever relic is listed first, and the 'picked' share of each relic measures the rolled offer order, not a judgement.
- Failure: PROVEN in the 48-run T2 table: late_hours 8/8, desk_drawer 7/7, gin_mill 6/6, retainer 4/4, smoked_glasses 4/4, lamp_pin 4/4, blank_check 3/3, four_dollars 3/3 and desk_sergeants_ledger 1/1 all show 'won when held' at 100%, which reads as the strongest relics in the game. The table should leave out relics got after the last encounter, or count them per encounter held.
- Reproduction: From /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard run `node review-4a/check-26/check.ts greedy 24` (about 2 s) or `node review-4a/check-26/check.ts t2 16` (about 40 s, one thread). The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-26/check.ts. It wraps the real bot (makeBot) and feeds it to the real playMeasuredRun on the dev seed pool. For each run it records three things: which boss relics were taken, how many encounter decisions were made while a boss relic was held, and for each bossRelic choice the offer order, the scoreRunActions scores and the pick. It then prints the harness's relic table and the raw relic stats. Outputs are in review-4a/check-26/{greedy,t2}.{out,log}.
- Checker's evidence: I confirmed the defect by running the bots against the current tree. In the working tree, harness.ts differs from b15abc08 only in heat-turn tracking. addRun (harness.ts:257-260) and relicScore (run-policy.ts:133-138) are the same as at b15abc08.

Why it happens, from the code:
- The only Act is Act 1 (content-noir/src/acts.ts), so isLastAct holds there.
- In closeCase (core/src/run/rewards.ts:173, 194-197), a boss victory queues the bossRelic choice. finishRewards (:215-219) then sets the screen to over/won once the queue is empty.
- No content grants a boss-tier relic through a `reward` operation (grep found none).
- So a boss relic can only be added after the last fight, and only in a won run. addRun then credits it with runs++ and won++.

What the runs showed:
- T2, 16 dev seeds: 12 runs took a boss relic, all 12 won, and 0 encounter decisions were made while holding one. The rows include late_hours runs 4 won 4, desk_drawer 2/2, retainer 2/2, lamp_pin 2/2, gin_mill 1/1 and smoked_glasses 1/1.
- Greedy, 24 seeds: 10 runs took a boss relic, all 10 won, again with 0 encounter decisions holding one. Every boss relic that appeared shows 100% 'won when held'.

The 'picked' column: with NO_VARIANT, relicScore returns w.relicValue = 14 for every known relic. runChoice sorts stably, so a tie goes to the first listed option. Every bossRelic choice I logged scored [14,14,14] (12/12 for T2, 10/10 for greedy), and the bot took offered[0] every time. 'picked' therefore measures the order of the rolled offer.

Two parts of the report go too far:
- Only bossRelic screens produce takeRelic choices. Elite relics and normal bonus relics are given without a choice, so the 'picked' column covers boss relics only.
- Fence buys are tallied as 'bought', not 'picked', and their score subtracts the price. Samples scored [6,6,2] and [6,6,6], so the Fence order decides only between relics of the same price, not across all relics.

Impact: this is a measurement defect in the balance table. Gameplay is not affected, because with Act 1 as the last act a boss relic never plays a fight. Anyone reading the table would still take the boss relics for the strongest in the game.

## R28 [bots] publicSample keeps a Hesitated enemy's hidden pick under hideIntents, and C3 decides on it

- Where: `yard/packages/core/src/engine/public-sample.ts:37`
- Severity: low
- Still applies to the working tree when checked: True
- What: Under hideIntents the sample rolls each shown intent again, but it skips enemies whose intent is hesitate. changeIntent (rule 56) leaves intent.action and cursor.lastPick untouched, so the sample keeps the true hidden pick. That pick drives the enemy's next 'never twice in a row' roll, which C3's multi-turn rollouts play. sim/test/hidden.test.ts:78-108 does not cover a Hesitated enemy. Today the only hideIntents source in noir is the Smoked Glasses boss relic, taken after the last fight, so this is latent until Act 2.
- Failure: PROVEN (review-4a/sim/hesitate.ts, vocab game with x_glasses). I built 38 twin states that differ only in a Hesitated enemy's true action and lastPick and give byte-equal observations. In 38 of 38 the sample carries the true pick, in 17 the next rolled intent differs, and in 7 C3 chooses a different action. T2 is unaffected, because its leaf never reads next-turn intents.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-27 && node hesitate-noir.ts   (prints {twins:30, obsEqual:30, sampleCarriesTruth:30, nextDistDiffers:30, c3Compared:12, c3Differs:4}; e.g. "hidden pick A=grab B=punch; next-turn grab in samples A=0/200 B=106/200"). Controls: node control.ts -> {n:12, onlyGoonDiffers:12, c3SelfStable:12}. No-hideIntents variant: node warrant-only.ts -> {n:12, obsEqual:12, carries:12, c3Differs:4}. Method: encounterState(noir, big_sals_back_office, starter deck, [smoked_glasses, forged_warrant]); find the Goon with intent.hesitate; clone the state and set the twin's intent.action and cursor.lastPick to the other pick; compare observe(), publicSample(seed 7), the Goon's next intent over 200 samples after endTurnThroughEnemyTurn, and the C3 decide() keys.
- Checker's evidence: The defect is confirmed on the current tree. I ran it against the working tree, where packages/core/src/engine/public-sample.ts, intents.ts and ops/changeIntent.ts are unchanged since b15abc08. Line 37 still skips `e.intent.hesitate`. changeIntent (rule 56) sets only `hesitate=true` and leaves `intent.action` and `cursor.lastPick` alone, so the sample keeps the true pick. The next roll's "never twice in a row" reads that pick.

I used real noir content, not the vocab game: Big Sal's back office (Goon: punch or grab at even odds, never two grabs), the starter deck, Smoked Glasses (hideIntents) and Forged Warrant (every enemy Hesitates at the start of turn 1). Each twin pair differs only in the Hesitated Goon's true pick, punch or grab, with lastPick set to match.

Results from review-4a/check-27/hesitate-noir.ts:
- All 30 twin pairs give byte-equal `observe()`.
- In all 30, `publicSample` with the same seed carries the true pick.
- In all 30, the Goon's next intent rolled in the samples differs. Over 200 samples, a hidden grab gives 0/200 grabs next turn and a hidden punch gives 106/200. A sample built only from public information would give both twins the same distribution.
- C3 (EncounterSearchBot, rollouts 3, width 3, horizon 4) decides differently in 4 of 12 pairs.

Controls (review-4a/check-27/control.ts):
- In 12 of 12 pairs, the two samples differ only in that Goon's `intent.action` and `cursor.lastPick`.
- C3 makes the same decision twice on the same state in 12 of 12, so the differing decisions come from the hidden pick.

The leak is broader than reported (review-4a/check-27/warrant-only.ts). With Forged Warrant alone and no hideIntents, the turn-1 pick is never shown. The first observation already shows "Hesitate", and narrate.ts only narrates intent events during a play. But `publicSample` returns at line 35 when hideIntents is off, so the hidden pick stays in the sample. Results: 12 of 12 pairs give equal observations, 12 of 12 have different next-turn distributions (0/200 vs 93/200 grabs), and C3 differs in 4 of 12. Forged Warrant is a rare Grifter relic that can be taken in Act 1, so in Act 1 sims this path is live now. The reviewer's hideIntents path stays latent in real play, because Smoked Glasses is a boss relic. randomEncounterSetup and the new hidden.test.ts already put Smoked Glasses into encounters.

The other run has added a Goon test to the working-tree hidden.test.ts, but it does not cover a Hesitated enemy.

## R29 [bots] C3 values a candidate that stops at a chance play over one fewer turn than a candidate that ends the turn

- Where: `yard/packages/sim/src/encounter-search.ts:114`
- Severity: low
- Still applies to the working tree when checked: True
- What: playPlan ends the turn only for a non-chance plan, and rollout() then plays `horizon` more ends of turn. A non-chance candidate is therefore valued after 1 + horizon ends of turn. A chance candidate, which is cut before its end of turn, gets horizon ends in all, because the rollout's first turn only finishes the current one. Candidates are compared at different points in the fight.
- Failure: PROVEN (review-4a/sim/c3horizon.ts, the real EncounterSearchBot with a model that records each rollout sample it hands out). At horizon 3, every rollout still in the fight for a chance candidate had advanced 3 turns (132 rollouts), and every rollout for a candidate that ends the turn had advanced 4 (44 rollouts). At the default horizon of 12, giving chance candidates their missing turn changed 0 of 80 turn-start choices (c3choice.ts), so the effect appears only with a small horizon or a long fight.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-28 && node check.ts <horizon> <rollouts> <maxDecisions>   (e.g. `node check.ts 3 2 40`, `node check.ts 3 8 150`, `node check.ts 12 8 60`). check.ts drives 5 noir runs (seeds 1000003..1000031, regular) with SearchBot. At each encounter decision with no pending choice, it runs the real EncounterSearchBot with a PublicModel spy that records every rollout sample (k>=1) and its starting enc.turn. Samples are mutated in place through simIn/encSim, so their final turn can be read afterwards. It recomputes C3's candidates (same searchTurn on sample 0, with the handed count asserted equal to candidates x rollouts) and tallies turns advanced by chance vs ends-turn candidate. It also runs c3-fixed.ts, a sed copy of encounter-search.ts whose only change is that rollout() plays horizon+1 turns for a plan.chance candidate, and counts how often the chosen key differs.
- Checker's evidence: The code is unchanged since the reviewed commit: `git diff HEAD` shows no change to yard/packages/sim/src/encounter-search.ts. Its last commit is 92370917, an ancestor of b15abc08.

The cause, from reading the code:
- playPlan (line 46) returns before endTurn when plan.chance is set.
- rollout() (line 54) then loops `horizon` times. On the first pass, searchTurn starts from the mid-turn state, so that pass only finishes the current turn.
- A chance candidate is therefore valued after H ends of turn, and an ends-turn candidate after 1+H.

Results against the current tree:
- Horizon 3, rollouts 2, 40 decisions: every rollout still in the fight advanced 3 turns for chance candidates (27 rollouts) and 4 turns for ends-turn candidates (14 rollouts). In 3 decisions with both kinds of candidate, the two kinds were always valued at disjoint turn counts. 0/40 choices changed.
- Horizon 3, rollouts 8, 150 decisions: chance candidates gave {3: 909} and ends-turn candidates gave {4: 700}. 26/26 mixed decisions were valued at disjoint turn counts. Giving chance candidates the missing turn changed 17/150 choices. Examples: seed 1000003 turn 3 played 0, play:4 -> play:9; turn 6 played 5, endTurn -> play:10:e3.
- Horizon 12 (the default), rollouts 8, 60 decisions: chance candidates gave {12: 13} and ends-turn candidates gave {13: 2}. 1/60 choices changed (seed 1000003 turn 1 played 4, play:7:e1 -> play:9, a mid-turn decision).

This matches the reviewer's claim: the effect is real, large at a small horizon, and rare at the default horizon of 12. The reviewer saw 0/80 at turn starts; my run, which includes mid-turn decisions, saw 1/60. C3 is an audit bot, so severity low stands.

Scratch files are in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-28/: check.ts, c3-fixed.ts, h3.out, h12.out, and node_modules/@yard symlinks. Nothing in the repository was changed.

## R30 [text-wiki-protocol] In combat, hand card text shows numbers the card will not produce

- Where: `yard/packages/core/src/observe.ts:236`
- Severity: important
- Still applies to the working tree when checked: True
- What: combatCardView renders each hand card's numbers through text/grammar.ts shownAmount (line 258) against the live encounter. At that point the card is still in the hand, its cost is unpaid and no earlier part of its effect has run. Rule 16 removes a played card from the hand at once, and rule 68 reads each part's count when that part runs. So the shown number is wrong for any count that reads the hand (differentSymbols 'otherCards', pairedInHand) and for any count an earlier part of the same card changes (window size after Scry, exhausted count after exhaustFromHand). It is also wrong for a Habit in hand, whose trigger text is rendered before its cost is paid. rules.ts:44-46 and DESIGN 2.8 claim 'shown and dealt numbers cannot differ'. Suggested fix: work out counts with the card out of the hand and its cost paid. Print the formula (shownAmount -> null) for any part that comes after a part that changes state (scry, exhaustFromHand, draw, topdeck, drink). Render a hand Habit's triggers without combat numbers.
- Failure: PROVEN by review-4a/text-observe-wiki/theory-repro.ts. Ninth Street Shakedown, hand Theory[boot,book] Jab Snoop Duck Jab: the screen shows Theory as 'Deal 12 damage.', and playing it on the Mugger hits for 9, because its own book was counted. A Paired Jimmy shows 'Gain 10 Block.' and gains 8. Dig Up Dirt shows 'Scry 2. Apply 0 Shaken.' and applies 2. Rainy Day Fund in hand at 3 energy shows 'At the end of your turn, gain 9 Block.'; after paying 1 energy for it, the same text reads 6. At volume (cardnumbers.ts, 400 random encounters), the text disagreed with the play for Theory in 911 of 1399 plays, Jimmy 593/598, Dig Up Dirt 1047/1442, Clear Your Head 501/629 ('Gain 0 energy', gains 2) and Leap of Logic 278/579 ('Fill 5.', places 3). The text screen and model players read these numbers.
- Reproduction: cd yard/review-4a/check-29 (node_modules -> ../../packages/wiki/node_modules), then:
- node theory-repro.ts (minimal cases)
- node screen.ts (text screen Theory 12 vs dealt 9)
- node cardnumbers.ts 100 (volume differential)

Minimal case: Ninth Street Shakedown, deck [theory, jab, snoop, duck, jab] in that order, enemies Mugger 1 and Pickpocket 2. observe() hand text for Theory = "Deal 12 damage."; step play Theory on Mugger -> hit 9.
- Checker's evidence: Reproduced on the current working tree at b15abc08 plus uncommitted changes. The uncommitted diff to observe.ts does not touch combatCardView, which still renders hand cards against the live encounter with the card still in hand and its cost unpaid.

1) review-4a/check-29/theory-repro.ts, a copy of the reviewer's script, run with node against the current tree:
- Theory, hand Theory[boot,book] Jab Snoop Duck Jab: shows "Deal 12 damage.", and the play makes one hit of 9. Its card definition is per 3 x differentSymbols in otherCards. The other cards have boot, lens and key, so 3 symbols and 9 damage. The 12 counts Theory's own book.
- Jimmy, with Jab, Jimmy and Duck paired: shows "Gain 10 Block." (4 + 2x3) and gains 8 (4 + 2x2). Jimmy counts itself as a paired card.
- Dig Up Dirt: shows "Scry 2. Apply 0 Shaken." and applies 2 Shaken. The windowSize count is read before its own Scry runs.
- Rainy Day Fund in hand at 3 energy (cost 1): shows "At the end of your turn, gain 9 Block." After it is played, at 2 energy, it shows 6.

2) review-4a/check-29/screen.ts: the protocol text screen (renderObservation) prints "Theory #1 (1) [boot, book]: Deal 12 damage. [Paired]". Playing it takes the Mugger from 26 to 17 HP, so it dealt 9.

3) review-4a/check-29/cardnumbers.ts, the reviewer's differential check at N=100, counts plays where the shown number differs from the result:

| Card | Differ |
|---|---|
| theory | 287 of 440 |
| jimmy | 184 of 184 |
| dig_up_dirt | 330 of 461 |
| clear_your_head | 127 of 149 |
| leap_of_logic | 81 of 170 |

All other focus cards had 0 mismatches.

This contradicts packages/core/src/rules.ts:44-46 ("shown and dealt numbers cannot differ").

## R31 [text-wiki-protocol] Intents and Incoming ignore what ending the turn itself does (rules 47, 154)

- Where: `yard/packages/core/src/engine/forecast.ts:33`
- Severity: medium
- Still applies to the working tree when checked: True
- What: forecast() models only two parts of ending the turn: the player's Exposed and Shaken drop, and Heat Grit. It does not run the rest of rule 21: Both cards' symbols being placed (rule 7), turnEnd triggers (V20), the step fills those cause with their on-fill effects (rule 138), pattern swaps (rule 139) and playerStepFilled triggers (V26). Rules 47 and 154 define the shown hit and Incoming as what lands 'if you end your turn now'. Related: the after-Block number ignores Block that Rainy Day Fund gives at end of turn and that Mouthguard gives during the enemy turn. That matches rule 154's literal 'current Block' but not what happens. Suggested fix: forecast on a clone through endTurnThroughEnemyTurn with an empty spend and a quiet log, and read each enemy act's hits. Do not let a turnEnd draw read the hidden unseen order.
- Failure: PROVEN by review-4a/text-observe-wiki/incoming.ts: 6,000 random encounters, 82,839 end-of-turn states, each compared with the enemy turn that follows endTurn with no spend. Every intent, hit count and Incoming total matched except 24 states, all of this kind. Seed 1636: Ashworth Study turn 3, relic Getaway Car, a Both card played. The Goon shows 'Punch 7' and Incoming is 7. Ending the turn, the Both card fills Search the study, Getaway Car gives every enemy 1 Shaken, and the Punch lands for 5. Seed 387: The Ledger Cage turn 5 with Old Partner. Incoming shows 16 (Shove 3, Hooked Pole 10, Shove 3). Old Partner's Fill 1 fills Read the debts, both Debtors flee, and 10 lands. Seed 445: the Ragman shows 'Call in a Debt: 1 Debtor arrives' and a Debtor shows Shove 3. Old Partner's Fill swaps the Ragman's action to Count It Twice and the Debtor flees, so 0 lands against 3 shown. After-Block mismatches from Rainy Day Fund and Mouthguard: 683 and 30 of 27,647 states.
- Reproduction: Scratch files are in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-30/. node_modules there is a symlink to packages/wiki/node_modules. Commands: `cd .../yard/review-4a/check-30 && node repro.ts` (replays seeds 445 and 1636 to the reported turn, prints what observe shows, then ends the turn with no spend and sums the hits that land) and `node incoming.ts 2000` (the reviewer's differential script, copied unchanged except for extra detail on one note line). Output of repro.ts on the current tree:
seed 445 the_ledger_cage turn 4: shown "The Ragman: Call in a Debt: 1 Debtor arrives | Debtor: Shove 3", Incoming {"total":3,"afterBlock":3}. End of turn: Old Partner's turnEnd trigger places a symbol on read_the_debts and the step fills. Debtor 3 flees, and the Ragman's intent swaps to count_it_twice. Hits landed: none, total 0.
seed 1636 ashworth_study turn 3: shown "Goon: Punch 7", Incoming {"total":7,"afterBlock":7}. End of turn: the Both card's symbols are spent, search_the_study fills, and Getaway Car gives both enemies 1 Shaken. Hits landed: [5], total 5.
- Checker's evidence: The defect is confirmed against the current working tree, including other runs' uncommitted edits. forecast() at packages/core/src/engine/forecast.ts:33 is the same as at b15abc08. The only change since then is in stallingAhead (rule 159), which does not touch this path. forecast() still copies the units' statuses and applies only decayStatuses(player) and Heat Grit. It does not run Both-card placement (rule 7), turnEnd triggers (V20), on-fill flee, arrival or swap (rules 138 and 139), or playerStepFilled triggers (V26).

`node incoming.ts 2000` checked 27,601 end-of-turn states:
- incoming.total+endTurnChanged: 11. Examples: seed 387 shows 16 and 10 lands, because Old Partner fills Read the debts and both Debtors flee. Seed 445 shows 3 and 0 lands. Seed 1636 shows 7 and 5 lands. Seed 1703 shows 6 and 0 lands.
- intent.attack+endTurnChanged: 8. Example: seed 1636 shows "Goon2 Punch 7" and it deals 5.
- incoming.afterBlock+endTurnTrigger: 666. These are Rainy Day Fund's turnEnd Block, for example 9 Block on seed 37.
- incoming.afterBlock with no end-of-turn change: 30. These are Mouthguard Block gained during the enemy turn, for example seed 364.
- intent.noAttackButHit: 2. These are artifacts of the script. A Pickpocket fled at end of turn, so the per-enemy act index shifted. In both cases the Incoming total matched.

Rule 47 opens with "the hit as it will land if you end your turn now". Its list of what it counts (your statuses after they drop, enemy Grit after Heat, statuses from earlier intents) matches the code exactly. So the code follows the list but not the opening promise. Rule 154 says "every enemy that will live to act", and the Debtors that flee at end of turn are still counted. The after-Block gaps follow rule 154's literal "after your current Block", so that half is a gap between the spec and what happens, not a departure from the spec.

Impact: the intent and total mismatches are rare, about 0.04% of end-of-turn states. Every case observed overstates the damage (shown is higher than what lands), so the forecast stays on the cautious side. A pattern swap or arrival that leads to more damage is possible in principle but was not seen. Medium severity holds, because it breaks the owner's standing complaint that mechanics should do what their text promises. Nothing in the repository was changed.

## R32 [text-wiki-protocol] Text screen says hidden-intent enemies 'do nothing' and Incoming is 0

- Where: `yard/packages/protocol/src/text.ts:42`
- Severity: medium
- Still applies to the working tree when checked: True
- What: Under Smoked Glasses (V34f), observe sets each enemy's intent to null and leaves those enemies out of Incoming. The text renderer prints every null intent as 'does nothing', which is also how it prints rule 155's no-op. It prints Incoming as a bare number (line 70). The 'Enemy intents are hidden.' line comes several lines later and contradicts both. With Smoked Glasses, a boss relic, this is every fight for the rest of the run.
- Failure: PROVEN by review-4a/text-observe-wiki/hidden.ts. Big Sal's Back Office with Smoked Glasses renders 'Big Sal 1: HP 56/56, Block 0; does nothing', 'Goon 2: HP 14/14, Block 0; does nothing' and 'Incoming: 0, 0 after Block', while Big Sal's real intent is Shakedown 8. A model player reading the text is told nobody will hit it.
- Reproduction: I ran `node /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-31/hidden-text.ts` from the yard directory. Its node_modules is a symlink to packages/wiki/node_modules, and it imports @yard/protocol, which is the current working tree. The script builds Big Sal's Back Office (regular, starter deck, seed 3, HP 70) twice, once with relics ["smoked_glasses"] and once with no relics. It prints renderObservation(observe(...), {compactSpends:true}), which is what players/src/screen.ts and triage.ts hand to model players. It then ends the turn without playing a card and compares HP before and after.
- Checker's evidence: The defect reproduces on the current tree. Since b15abc08, text.ts and observe.ts have uncommitted edits from another run: brief/compact rendering, and the rule 160 and 159 fields. Those edits only moved the lines. The intent renderer is now at text.ts:70-75 and Incoming at :101, and neither has changed.

With Smoked Glasses, the screen lines in order are:
- `Big Sal 1: HP 56/56, Block 0; does nothing`
- `Goon 2: HP 14/14, Block 0; does nothing`
- `Scene: The Back Office; intends 1 Goon arrives`
- `Incoming: 0, 0 after Block`
- `Enemy intents are hidden.`

In the full screen, the first "does nothing" is at line 8, Incoming at line 11 and the "hidden" note at line 20. So the caveat comes 12 lines after the claim it should qualify. Ending the turn with no plays takes HP from 70 to 57.

The same seed without the relic renders `Big Sal 1: ...; intends Shakedown 8`, `Goon 2: ...; intends Punch 5` and `Incoming: 13, 13 after Block`. That turn also takes HP from 70 to 57.

The cause has two parts:
- At observe.ts:320-328, `hidden = hasStatic(es, "hideIntents")` sets each enemy's `intent` to null and leaves its hits out of `incoming`.
- At text.ts:72, `intent()` maps every null to "does nothing". That is the same wording used for a real no-op: protocol.test.ts:193 expects "Scene: The Study; does nothing". Line 101 prints Incoming as a bare number with no hidden qualifier.

A model player is therefore told that nobody will hit it, and it then loses 13 HP. Smoked Glasses is a boss relic (content-noir/src/relics/boss.ts:22, rarity "boss", statics energyPerTurn +1 and hideIntents), so this affects every fight after it is taken. I agree with medium severity.

I changed nothing in the repository. My only scratch files are in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-31/: hidden-text.ts and the node_modules symlink.

## R33 [text-wiki-protocol] Step on-fill effects (rule 138) appear on no screen and no wiki page

- Where: `yard/packages/core/src/observe.ts:324`
- Severity: medium
- Still applies to the working tree when checked: True
- What: StepView carries only the goals (caseTrack.describeStep). A step's onFill effect is not in the observation, the text screen or the wiki: there are no case pages, and the Debtor page says only 'Every turn: Shove 3.'. The optional step's reward and the rival's result are printed (rules 43, 61). The on-fill effect, which the bible prints in the case text ('on fill, the Buzzards leave', 02-story.md:57; 'On fill of Read the debts, every Debtor walks out', :59), is the one printed case effect with no text.
- Failure: PROVEN by review-4a/text-observe-wiki/onfill-screen.ts. The Ledger Cage's track reads '2. Read the debts: 3 of lips or book, 0 of 3', and the Jungle's reads '1. Not a bull: 2 of lips, 0 of 2'. Filling them makes every Debtor or Jungle Buzzard flee, and Read the debts also swaps the Ragman's Call in a Debt for Count It Twice. Five steps in the content have on-fill effects (onfill-list.ts), and none of them is visible to the player or a model player.
- Reproduction: Run from /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard. review-4a/check-32/node_modules is a symlink to packages/wiki/node_modules.
(1) node review-4a/check-32/onfill.ts lists the 5 on-fill steps. For each case it starts the encounter with encounterState(...), then calls observe(noir, st) and renderObservation(obs). It prints the Case section and the StepView keys (no onFill), and shows that "flees" appears in neither the text nor the observation JSON.
(2) node review-4a/check-32/fill.ts runs the greedy bot in shell_game_act1 seed 1. The screen before the action shows "1. Watch his hands: 2 of lens or key, 0 of 2" with no on-fill text. Enemies go from pickpocket,mugger to mugger after the step fills.
(3) node review-4a/check-32/wiki.ts runs buildWiki({seeds:4}) on the current tree. The case pages print "When it fills: Every Debtor flees" (uncommitted work). At b15abc08, `git show b15abc08:yard/packages/wiki/src/site/pages.ts | grep -c cases/` gives 0, and cases.ts is absent.
- Checker's evidence: Confirmed for the screen and the observation, at b15abc08 and in the current tree. The wiki half is true at b15abc08, but the current tree already fixes it with uncommitted work.

Screen and observation. HEAD is still b15abc08, and observe.ts is modified but still has no on-fill. StepView (packages/core/src/observe.ts:71-82) holds only key, name, text, placed, size, survived, filled and current. Its text is caseTrack.describeStep, which is the goals only (line 339).

The content has 5 steps with on-fill effects:
- the_jungle_under_the_viaduct / Not a bull: every Jungle Buzzard flees
- sorkins_vault, the_roofs and the_ledger_cage / Read the debts: every Debtor flees
- shell_game_act1 / Watch his hands: every Pickpocket flees

For each of these cases, the rendered "Case:" section shows only goal text, for example "[now] 1. Not a bull: 2 of lips, 0 of 2". The words "flee", "leave" and "walk" appear nowhere in the text screen or in the observation JSON. The only matches are enemy names from the Enemies list.

I drove the greedy bot (fill.ts). In shell_game_act1 seed 1, the screen just before the filling action read "[now] 1. Watch his hands: 2 of lens or key, 0 of 2" with no warning. Enemies went from pickpocket,mugger to mugger as the step filled. So the effect is real and nothing on screen announces it, for the player or for a model player.

Wiki:
- At b15abc08 there were no case pages: packages/wiki/src/cases.ts does not exist there, and pages.ts has 0 "cases/" links. The reviewer's claim holds for the committed code.
- The current tree builds 28 case pages from uncommitted work by another run: the new packages/wiki/src/cases.ts, and pages.ts:355 renders "When it fills:". With buildWiki({seeds:4}), cases/the-ledger-cage.html reads "Read the debts : 3 of lips or book When it fills: Every Debtor flees". The Jungle and Shell Game pages print theirs the same way, and 11 pages carry "When it fills".
- enemies/debtor.html and enemies/jungle-buzzard.html still never mention fleeing, but the case pages now cover the effect.

Outputs and scripts are in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-32/: onfill.out, wiki.out, fill.out.

## R34 [text-wiki-protocol] Intents that do nothing are still shown (rule 155)

- Where: `yard/packages/core/src/observe.ts:271`
- Severity: low
- Still applies to the working tree when checked: True
- What: intentNumbers checks only attack, damage and summon for doing nothing. Every other op counts as acting. So an Advance with a full or absent meter (rival.ts:25 returns), and a Rewrite aimed at a filled step (rule 45), still show as intents, although rule 155 says an action that does nothing shows no intent.
- Failure: PROVEN by review-4a/text-observe-wiki/noop-intents.ts: 4,000 encounters, 56,987 player states. In 1,974 states the Butler shows 'Feeds the Fire: Advance 1', or Sorkin's Scene shows 'The runner: Advance 1', after the meter is full. Seed 28 Ashworth Study turn 5 is an example. In 15 states the Ashworth Scene shows 'The lights go out: Rewrite step 2 to 3 of lens' with step 2 already filled (seed 375, turn 2). The player is told a harmless Butler is still pushing the meter.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-33 (node_modules is a symlink to ../../packages/wiki/node_modules)
- `node noop-intents.ts 4000` (a copy of the reviewer's script) prints "advance, meter full: 1947" and "rewrite of a filled step: 15".
- `node trace.ts` replays seeds 28, 375 and 25 to the flagged turns. For each, it prints the meter and steps and the shown intents, then takes endTurn with events on. No `meter` or `rewritten` event appears for the no-op intents, and the meter and step defs are unchanged.
- Checker's evidence: The defect is confirmed on the current working tree. The uncommitted diff to yard/packages/core/src/observe.ts only adds the `plays` and `stalling.why` fields; `intentNumbers` (observe.ts:262-287) is unchanged. Its final `else { out.acts = true; }` branch counts every op except attack, damage and summon as acting, so `advance` and `rewriteStep` always count as acting. The engine does nothing in both cases. `advanceMeter` (mechanics/src/case/rival.ts:25) returns when `meter === null || meter.done`. `rewriteStep` (mechanics/src/case/progress.ts:77) returns when `s.filled`, which is rule 45. Rule 155 (bible 01-mechanics.md:109) says "an action that does nothing shows no intent unless it is Hesitate".

I reran the reviewer's review-4a/text-observe-wiki/noop-intents.ts against the current tree with 4,000 encounters. It found 56,978 player states: 1,947 show an Advance intent on a full meter and 15 show a Rewrite of a filled step. I found no case of an absent meter, so that part of the claim does not occur with the current content.

A replay with endTurn and events on (review-4a/check-33/trace.ts) shows that each flagged intent does nothing:
- Seed 28, ashworth_study, turn 5: the meter is {size 4, filled 4, done true}, and The Butler shows "Feeds the Fire: Advance 1". After endTurn the Butler's `feeds_the_fire` intent event is logged, but there is no `meter` event and the meter is unchanged.
- Seed 25, sorkin_writes_everything_down, turn 4: the meter is {3, 3, done}, and the Scene shows "The runner: Advance 1". After endTurn the `runner` runs with no `meter` event.
- Seed 375, ashworth_study, turn 2: step 2 search_the_study is filled (placed 3). The Scene shows "The lights go out: Rewrite step 2 to 3 of lens". After endTurn there is no `rewritten` event, and step 2 keeps its goal of 3 of lens or book.

Severity stays low. The bug affects the display only: an Advance adds 0 to `toPlayer`, so Incoming is unaffected, and the meter widget does show the meter as full. The Butler's only action is `always(feeds_the_fire, [advance(1)])` (content-noir act1/enemies.ts:114), so after the meter fills he shows a threat that is not real.

## R35 [text-wiki-protocol] Wiki behaviour check cannot fail on the swap sentences it prints

- Where: `yard/packages/wiki/src/simulate.ts:67`
- Severity: low
- Still applies to the working tree when checked: True
- What: record() maps every sighting of a swap's `to` action back to its `from` action, whether or not the step had filled or the flag was set. describePattern (behaviour.ts:142-153) makes no claim for swap sentences. So 'Once the step "Read the debts" fills, Count It Twice replaces Call in a Debt' and the cufflink sentence are never tested. checks.ts and the checks page still say every 'always' an enemy page prints holds.
- Failure: PROVEN by review-4a/text-observe-wiki/swapcheck.ts with 400 seeds. The pages are described from the real content, and the simulation runs on a mutant Ragman whose Count It Twice swap applies from turn 1 whenever a flag is set. Every Ragman claim still holds: opens 0 of 1200 differ, cycle 0 of 14400 out of order. A regression that swaps early or never would pass the wiki build.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard && node review-4a/check-34/swapcheck.ts 400

The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-34/swapcheck.ts. A node_modules symlink in that folder points at packages/wiki/node_modules. It takes about 50s and uses 1 core. The script describes the Ragman and the Debtor from the real noir content with describeEnemy. It simulates the real game and 3 Ragman mutants with simulateFights, then checks them with claimResults and checkBehaviour from packages/wiki/src. The mutants are: the stepFilled swap turned into a flag swap, the stepFilled swap removed, and the cufflink flag swap removed. Every variant prints checkBehaviour ok=true with 0 failures, while Count It Twice shows at position 3 in 600 of 1200 tracks (early mutant) or never (never mutant).
- Checker's evidence: Reproduced against the current working tree. The tree has changed since b15abc08, but the defect is still there.

What changed: simulate.ts `record()` (line 63) now stores the action exactly as shown. The mapping moved to `checkClaim(claim, tracks, swaps)` (simulate.ts:128-129), where `is(got, want)` treats any swap `to` action as a match for its `from` action. checks.ts `swapsTo()` and `claimResults()` (lines 112-120) build that map from `behaviour.swapsBack` with no condition on timing. describePattern (behaviour.ts:143-154) still prints both swap sentences and adds no claim for either one. The Ragman's only claims are `opens [open_the_ledger]` and `cycle [hooked_pole, foreclose, call_in_a_debt] after 1`. The comment at checks.ts:4-5 still says every "always", "never" and "about N%" an enemy page prints holds.

Run: review-4a/check-34/swapcheck.ts with 400 seeds, the wiki's own SEEDS value. Output is in review-4a/check-34/out-400.txt. The pages are described from the real content. The simulator runs on mutants. The result goes through the wiki's own claimResults and checkBehaviour.
- real: Count It Twice shows in 1418 of 4800 call slots and 1 of 1200 at position 3. opens: 0 of 1200 differ. cycle: 0 of 14400 out of order. checkBehaviour ok=true.
- early (the stepFilled swap becomes a flag swap that is set from turn 1 in every even seed): Count It Twice shows in 2400 of 4800 call slots and 600 of 1200 at position 3. opens: 0 of 1200 differ. cycle: 0 of 14400 out of order. checkBehaviour ok=true (3 of 3 statements hold).
- never (stepFilled swap removed, so Count It Twice never shows): 0 of 4800. Every claim is ok and checkBehaviour ok=true.
- noCuff (cufflink swap removed, so Hesitate shows 0 times against 600 in real): every claim is ok and checkBehaviour ok=true.

A direct loop over the three boss cases looked at each step for Count It Twice while "Read the debts" was unfilled. Real: 0 of 1445 sightings. Early mutant: 2978 of 3672. So the mutant really does break the sentence "Once the step 'Read the debts' fills, Count It Twice replaces Call in a Debt". The wiki check still passes. Swapping early, never swapping, and dropping the cufflink/Hesitate swap all go undetected.

## R36 [text-wiki-protocol] Scenes have no wiki page, so rule 48 is unmet for them and their odds are never checked

- Where: `yard/packages/wiki/src/site/pages.ts:536`
- Severity: low
- Still applies to the working tree when checked: False
- What: buildPages makes pages for cards, relics, enemies, terms, rules sections, examples and act rosters, but none for a Scene or a case. Rule 48 says each Scene's pattern is given in plain sentences on its wiki page. simulateFights tracks enemies only.
- Failure: Read from code. The Wine Cellar Scene's random pick (1 or 2 Sewer Rats, weight 1:1) and every fixed Scene opener, such as Closing Time's 2 Goons on turn 3 or Chalk on the Water Tower's Yard Bulls on turns 1 and 3, are printed nowhere and never checked.
- Reproduction: Ran in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard. (1) Checked the committed code: `git show b15abc08:yard/packages/wiki/src/site/pages.ts | grep 'add("'` and the same for simulate.ts. (2) Built the current tree into a scratch folder: `node packages/wiki/bin/build.ts --out review-4a/check-35/site`, then pulled the "The Scene" section from cases/wine-cellar.html, cases/closing-time-at-the-anchor.html and cases/chalk-on-the-water-tower.html. (3) Mutation probe review-4a/check-35/probe.ts, run with `cd packages/wiki && node ../../review-4a/check-35/probe.ts`. It simulates 200 seeds of every case, checks the real Scene claims, then checks claims built from deliberately wrong patterns against the same tracks. The wrong patterns were Wine Cellar weights 3:1 instead of 1:1, and the Anchor and Water Tower openers shifted by one turn.
- Checker's evidence: The defect is real at b15abc08 but no longer applies to the current tree.

At b15abc08:
- `buildPages` adds no case or Scene pages. Its add() calls are index, cards, relics, enemies, statuses, keywords, mechanics, order, glossary and examples.
- `simulateFights(game, behaviours, seeds): Map<EnemyId, Track[]>` records enemy tracks only.
- So for Scenes, rule 48 went unmet and nothing checked them, as reported.

In the current tree, the wiki owner's run has uncommitted changes to packages/wiki/src/site/pages.ts, simulate.ts and checks.ts, plus a new cases.ts. With those:
- `simulateFights` returns `{ enemies, scenes: Map<CaseId, Track[]> }`.
- `claimResults` checks every case's Scene claims.
- `buildPages` writes `cases/<slug>.html`, with a section "The Scene: <name>" built by `describeScene`.

Build of the current tree exited 0 and wrote 286 pages, including 28 case pages. Its behaviour check reported "Enemy and Scene sentences hold in simulated fights: 53 of 53 statements hold over 400 seeds of every case".

What the built pages print:
- **Wine Cellar:** "Every turn, at random: 1 Sewer Rat arrives, up to 6 Sewer Rats (about 50%) or 2 Sewer Rats arrive, up to 6 Sewer Rats (about 50%). Checked 2 of 2 ... Simulated shares: Rats 51%, Rats 49%."
- **Closing Time at the Anchor:** "Turn 3: 2 Goons arrive. On other turns it does nothing. Checked 2 of 2."
- **Chalk on the Water Tower:** "Turn 1: 1 Yard Bull arrives. Turn 3: 1 Yard Bull arrives. On other turns it does nothing. Checked 2 of 2."

Mutation probe:
- With the real patterns, every claim held: Wine Cellar odds 50.5% and 49.5%, and the opens and cycle claims for Anchor and Water Tower.
- With the wrong patterns, the check failed each one. Wine Cellar's two odds claims both failed. Anchor's and Water Tower's opens claim failed.
- So Scene odds and fixed openers are now both printed and checked.

The fix is uncommitted work in the wiki run's paths, so it is not in any commit yet. Scratch files are in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-35/ (probe.ts, build.log, site/).

## R37 [text-wiki-protocol] Wiki says 'each turn' about 65% Punch, but a Goon's first pick is 50/50

- Where: `yard/packages/wiki/src/behaviour.ts:132`
- Severity: low
- Still applies to the working tree when checked: True
- What: The sentence 'Each turn it picks at random: Punch 5 (about 65%) or Grab (about 35%)' gives the long-run stationary share. The check (simulate.ts:139-151) pools every pattern position over arena-length fights (HP 999, random bot, up to 12 turns), so it measures the long-run share. It cannot see that the first pick, the one a player meets on most Goons, is a coin flip.
- Failure: PROVEN by review-4a/text-observe-wiki/goon-positions.ts. In the wiki simulator Goons show 8.2 actions on average. The pooled Punch share is 65.3% and the check passes. By position, Punch is 49.1% at position 0, 75.4% at position 1 and 63.7% at position 2. In real fights, where Goons die in 2-3 turns, players see close to 50/50 while the page says 65%.
- Reproduction: Run `node review-4a/check-36/goon-first-pick.ts` from /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard. The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-36/goon-first-pick.ts. Its node_modules is a symlink to packages/wiki/node_modules, and it imports the wiki's behaviour.ts and simulate.ts by relative path. It does three things. (A) It prints the Goon's wiki sentences from describeEnemy. (B) It runs the current simulateFights(noir, 400), breaks the Goon's Punch share down by pattern position, and runs checkClaim on both odds claims. (C) It plays every case that brings a Goon (the_jungle_under_the_viaduct, closing_time_at_the_anchor, ashworth_study, big_sals_back_office) 300 seeds each, with normal HP 70, the starter deck and greedyPolicy, until the fight ends. It records each Goon's shown intent by cursor position. Runtime is about 28 s on one process.
- Checker's evidence: The defect is confirmed on the current tree. Since b15abc08, simulate.ts has changed: simulateFights now takes (game, seeds) and returns {enemies, scenes}. The Goon text and the pooled odds check are unchanged.

(A) The wiki now prints: "Each turn it picks at random: Punch 5 (about 65%) or Grab: 2 damage and 2 Exposed on you (about 35%). It never uses Grab twice in a row." The Goon is pick([], [punch w1, grab w1 notTwice]) in content-noir/src/act1/enemies.ts:55. In core/src/engine/intents.ts:32, the engine calls rollPick with cursor.lastPick. That value starts as null (encounter.ts:78), so the first pick is weight 1 against weight 1, which is 50/50. After a Grab the next pick is forced to Punch. After a Punch it is 50/50 again. The 2/3 share that longRunShares (behaviour.ts:64-78) returns is the chain's stationary limit. It is the real chance on no single turn.

(B) In the wiki simulator, 2848 Goon tracks show a mean of 8.20 actions each. Punch share by position: pos0 49.1%, pos1 75.4%, pos2 63.7%, pos3 68.9%, pos4 65.5%. checkClaim reports punch ok=true (65.3% over 23347) and grab ok=true (34.7%). The check pools every position (simulate.ts odds case), so the position-0 coin flip cannot fail it. This matches the reviewer's numbers exactly.

(C) In real fights, 3277 Goons show a mean of 1.83 actions each. Histogram of actions shown: 1:964, 2:1947, 3:315, 4:49, 5:2. Punch share by position: pos0 49.9% (n=3277), pos1 74.3%, pos2 62.8%.

One correction to the report: the reviewer says players "see close to 50/50". Pooled over what players actually meet, Punch is 60.3% of 6009 actions, because position 1 runs at about 75%. Two facts still hold. The first pick, which every Goon shows and which is the only pick for 29% of them, is a 50/50 coin flip. And "each turn ... about 65%" is not the chance on any particular turn. The defect is wording, not engine behaviour: the engine does what the pattern says, and the wiki states the stationary share as a per-turn chance. scene patterns route through the same longRunShares/"each turn" wording via cases.ts:93, so any Scene pick pattern with notTwice would have the same issue. I did not test that.

## R38 [text-wiki-protocol] Event log and View carry the unseen draw order and hidden intents (latent)

- Where: `yard/packages/core/src/events.ts:34`
- Severity: low
- Still applies to the working tree when checked: True
- What: The `shuffled` event holds the whole new draw order (top first), and View.encounter.unseen (view.ts:67) holds it too. Under Smoked Glasses, `intent` events (intents.ts:77, 103; changeIntent) name each hidden enemy's action. DESIGN 2.6 calls View 'the projection a client draws' and says a client replays these events. public-sample.ts says these fields are hidden 'there or nowhere'. Nothing consumes events or View for a player at b15abc08 (play --json sends narration and the observation), so this is a risk for the client and model-player runs now starting.
- Failure: PROVEN by review-4a/text-observe-wiki/hidden.ts. The encounter-start shuffle event lists 20,14,11,5,6,4,17,18,9,15,... while the observation shows only unseenCount 15. After ending turn 1, the next hand is exactly 4,17,18,9,15, positions 6-10 of that event.
- Reproduction: node yard/review-4a/check-37/hidden-leak.ts (run from yard/; node_modules is symlinked to packages/wiki/node_modules like check-33). Part 1: big_sals_back_office, doubled starter deck, seed 5, log on. It compares the encounter-start `shuffled` event and projectView(state).encounter.unseen with observe() and the hand after one end turn with nothing spent. Part 2: the same case with the smoked_glasses relic, seed 3. It compares the `intent` events with the observation's enemy intents.
- Checker's evidence: I ran this against the current working tree. events.ts, view.ts, intents.ts and public-sample.ts have no edits there, and observe.ts has edits but still hides the same fields.

Unseen order:
- The `shuffled` event lists 20,14,11,5,6,4,17,18,9,15,16,12,7,8,1,3,2,13,19,10.
- The observation shows the hand 20,14,11,5,6 and unseenCount 15. It has no field for the order.
- View.encounter.unseen is 4,17,18,9,15,16,12,7,8,1,3,2,13,19,10, the same as the real pile.
- The hand after end turn is 4,17,18,9,15. That matches both the first five entries of View.unseen and positions 6-10 of the event (match=true for both).

Smoked Glasses:
- The observation shows Big Sal=hidden and Goon=hidden.
- The `intent` events are "1:shakedown; 2:punch; null:from_the_door", which are exactly the true hidden intents.

So the log and View both carry what public-sample.ts says is hidden "there or nowhere".

It is still latent on the current tree. packages/client does not exist yet. The only paths that give events to a player go through protocol narrate(): play.ts:76 and players/src/session.ts:137. narrate prints `shuffled` as a count only (narrate.ts:124-125). For `intent` it uses the later observation, which is null under hideIntents, and it prints only for intents changed mid-play (narrate.ts:234-239). players/src/summary.ts reads only hp, encounterStarted and encounterEnded. Nothing sends projectView to a player.

A side note I did not run: under Smoked Glasses, narrate still prints "<enemy> changes its intent." when refreshSwappedIntents fires mid-play. That tells the player the hidden intent was the swap's `from` action. It is a one-bit leak through narration.

Scratch script: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-37/hidden-leak.ts

## R39 [root-cause] Harness merges the day-12 boss into the case before it when a soured case closes on day 11

- Where: `yard/packages/sim/src/harness.ts:182`
- Severity: medium
- Still applies to the working tree when checked: True
- What: The harness only treats an encounter as ended when the screen leaves the encounter view (:182). It only starts a new encounter track when the previous screen was not an encounter (:208). Closing a soured case pays no card (core/src/run/rewards.ts:198), so the reward queue is empty and closeCase calls finishRewards, which calls endDay. On day 11, startDay then plays the boss case (core/src/run/days.ts:58) inside the same step. The step goes from encounter to encounter, so the first case never ends in the tables and the boss never starts.
- Failure: PROVEN. `node yard/review-4a/balance-trust/recount.ts greedy 400` (dev pool, Regular) mismatches on seed 1000927. On day 11 the bot follows the soured lead a1_10_twelve_dollars_and_a_watch and closes it at 14 HP, and the_ledger_cage starts in the same step. The harness row says 11 encounters, but encounterStarted and encounterEnded events count 12. hpCurve is missing the 14. The boss loss is booked as a death of twelve_dollars_and_a_watch (deaths 1, hpLostAll [48], turns 12), and the_ledger_cage gets no row for that run. Over the 400 greedy runs the harness shows the boss at played 77, deaths 0, against 78 and 1 in a recount from the action logs (recount2.ts, event-count.ts). Every other case's played, deaths, turns and pre-heal HP lost match the recount exactly. Frequency: 1 in 400 greedy runs, 0 in 600 T2, 0 in 2000 random, 0 in 400 greedy on Hard. Because boss deaths are rare, each miss moves a large share of the boss's reported death rate onto a normal case.
- Reproduction: From /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-38 run `node scan.ts greedy 40 0 1`. It uses the current tree, the dev pool and Regular difficulty. The script plays each seed through sim.playMeasuredRun, then replays the logged action keys through core.step and counts encounterStarted and encounterEnded events. It compares those counts with row.encounters, the per-case table's played and deaths, and the hpCurve length. With steer=1 the greedy bot never follows a1_9, a1_10 or a1_11 before day 11 while another action is legal, so those leads sour. On day 11 it follows a soured lead if one is on the board. For natural, unsteered play run `node scan.ts greedy 400 400 0`, which hits seed 1003594. The saved outputs are steer-greedy-40.txt, greedy-400.txt, greedy-400b.txt and greedy-400c.txt in the same folder. The reviewer's seed 1000927 no longer reaches day 11 on the current tree, because another run changed the content. seed.ts shows that.
- Checker's evidence: Confirmed on the current tree. The harness's working copy differs from b15abc08 only by added heat tracking. The end check is now at harness.ts:187 (`before` is an encounter and `state` is not). The start check is now at :214 (`before` is not an encounter, or `cur` is null). Both have the same logic as at the reviewed commit. The core path is as the reviewer describes. In rewards.ts:198 a soured case adds no card choice. With no bonus grants the reward queue is empty, so closeCase calls finishRewards at :207. finishRewards calls endDay, endDay calls startDay, and startDay calls playCase(bossCase) on day 12 (days.ts:58). So one step goes from encounter to encounter.

Steered run (`node scan.ts greedy 40 0 1`): 11 of 40 runs step from encounter to encounter, all of them day-11 soured twelve_dollars_and_a_watch followed by the boss. All 11 mismatch, and in total the table shows 454 played against 465 encounterEnded events. Seed 1000171 shows the worst case. twelve_dollars_and_a_watch is won on day 11, and sorkins_vault starts in the same step and is lost. The harness reports enc=11, played=11 and deaths=1 against 12 started and 12 ended events. The table books `twelve_dollars_and_a_watch played 1 deaths 1 hpLostAll [70] turns 18`, sorkins_vault has no row, and the post-case HP is missing from hpCurve.

Unsteered greedy (dev pool, Regular, 1,200 runs): 1 mismatch, seed 1003594. That run steps from soured twelve_dollars_and_a_watch on day 11 at 19 to 24 HP straight into the_ledger_cage, which is won. The harness reports enc=10 and played=10 against 11 events, and the boss gets no table row. Seeds 0-400 and 800-1200 show no mismatch. Every other case's played and deaths totals match the event recount exactly.

So the defect is real but rare in plain bot play: about 1 in 400 greedy runs at b15abc08, 1 in 1,200 now. It hits every time a soured case closes on day 11 without a bonus reward. When the boss is then lost, the death is booked to the elite, which skews both cases' death rate and HP lost.

## R40 [root-cause] sim:ab's "final HP B - A" is read after the case and boss heals, so it mostly re-measures win rate

- Where: `yard/packages/sim/src/ab.ts:37`
- Severity: medium
- Still applies to the working tree when checked: True
- What: finalHp takes the last hpCurve entry of a won run. harness.ts:205 records that entry as state.run.hp after closeCase has applied healAfterCase (+5, rewards.ts:174) and rule 101's healAfterBoss (75% of missing HP, rewards.ts:195). A loss counts as 0. The HP comparison is therefore squeezed into roughly 58 to 70 for every win, and the paired HP difference is dominated by the win difference times about 65. The "mean HP after each encounter" table also comes after the +5 heal.
- Failure: PROVEN. boss-hp.ts on T2, dev seeds 0 to 47, gave 40 wins. Boss fights ended between 20 and 68 HP (sd 12.1). Reported final HP ran from 58 to 70 (sd 3.0), about 4 times compressed. Seed 1000129 ended the boss on 20 HP and sim:ab records 58. Seed 1000010 ended on 61 and records 69. The notes' "Final HP T2 - G1 = +30.7" is about 0.443 (the win-rate gap) times 66 (the mean HP of a won run), so it adds almost no information beyond the win rate. A change that costs 8 HP in the boss fight shows up as about 2.
- Reproduction: From /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard run `node review-4a/check-39/final-hp.ts 48 0`. The script is /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-39/final-hp.ts and its output is saved in /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-39/out-48.txt. For each dev seed from 0 to 47 it plays G1 and T2 through the real harness, `playMeasuredRun`, and records the bot's keys. It then replays those keys with events and takes the player's HP when the boss fight ended, meaning the last player `hp` event before `encounterEnded`. It compares that HP with the hpCurve's last entry (what `ab.ts` `finalHp` reads) and with what `summarise()` returns. The run takes about 70 s on one thread.
- Checker's evidence: I ran it against the current tree. `ab.ts` is unchanged since b15abc08. `harness.ts` has uncommitted edits that only add heat tracking, and it still calls `hpCurve.push(state.run.hp)` after the step that ends the encounter. In that same step, `closeCase` (rewards.ts:174, rewards.ts:195) applies `healAfterCase` (+5) and, because `act !== 3`, also `healAfterBoss` (7500 bps of missing HP).

T2 won 38 of 48. Its boss fights ended between 20 and 68 HP (mean 48.9, sd 13.59). sim:ab's final HP for the same runs runs from 58 to 70 (mean 65.6, sd 3.39). The least-squares slope of final HP against boss-end HP is 0.248, so an 8 HP loss in the boss fight shows up as about 2.

G1 won 17 of 48. Boss-end HP ran from 6 to 55 (sd 14.65), final HP from 55 to 67 (sd 3.61), slope 0.246. Seed 1000213 ended the boss fight on 6 HP and is recorded as 55.

These match the reviewer's examples. Seed 1000010 ended on 61 and was recorded as 69. Seed 1000003 ended on 29 and was recorded as 61.

`summarise(G1, T2)` gave a win difference of +43.8 points and an HP difference of 29.58 [19.25, 39.92]. The win difference times the mean final HP of a won run is 28.33, so the HP figure is almost entirely the win gap again.

On the 15 seeds both bots won, T2 ended the boss fight 17.53 HP higher on average (sd 15.61). The final-HP gap on those seeds was 4.27 (sd 3.84), about 4 times smaller.

The "mean HP after each encounter" table also reads the curve after healing. For T2 it printed `70 70 65 60 64 58 56 57 54 49 57 59 66` against `70 69 64 57 61 55 52 54 50 45 52 50 52` at fight end. The non-boss entries are about 3 to 5 HP high and the last entry is 14 high.

`harness.ts` already has `hpAfterFight`, documented as "before the case's heal (rule 96)", but only the per-encounter HP-lost stats use it. hpCurve and sim:ab do not.

Nothing in the tests or docs says the post-heal reading is intended. One caveat: losses count as 0 either way. Even with boss-end HP, the paired difference here would be 25.10, still mostly the win gap. So the heals cause the compression, but some of the overlap with win rate comes from the 0-for-a-loss rule.

## R41 [root-cause] Every measured run starts on the same Act 1 cold open; the other two variants have no balance numbers

- Where: `yard/packages/sim/src/harness.ts:45`
- Severity: medium at b15abc08; already fixed in the working tree, but the fix is not committed yet
- Still applies to the working tree when checked: False
- What: playMeasuredRun calls newRun with only the seed and difficulty. initialRun then takes coldOpens[0] (core/src/run/new-run.ts:43), and no CLI flag sets it. Rule 150 has three variants with different first fights: somebodys_been_in_her_room (ragpicker), night_court (nightbird + pickpocket) and fulton_street_at_dawn (pickpocket + mugger). A player's second and third runs start on the other two.
- Failure: PROVEN. coldopen.ts runs 300 greedy dev runs: somebodys_been_in_her_room is played 300 times, night_court 0 and fulton_street_at_dawn 0. Every run-level number (win rate, HP curve, picks, sim:ab) describes one opening of three, and nothing in sim:runs reports that night_court and fulton_street_at_dawn were never measured.
- Reproduction: I wrote /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-40/coldopen.ts. Run it as `node coldopen.ts <packages dir> 300`. For each of the 300 dev seeds it does two things: it calls newRun(noir, {seed, difficulty:"regular"}), the same call playMeasuredRun makes, and counts which cold open it gets; then it runs 300 greedy measured runs through sim.runTaskWith and counts how often each cold-open case was played. I ran it on two trees: the b15abc08 snapshot (scratchpad/base/yard/packages, where new-run.ts:43 still reads `setup.coldOpen ?? act1.coldOpens[0]`) and the current working tree. The outputs are in review-4a/check-40/base.txt and current.txt.
- Checker's evidence: At b15abc08 the defect shows up. newRun gives {"somebodys_been_in_her_room":300}. The measured runs played somebodys_been_in_her_room 300 times, night_court 0 times and fulton_street_at_dawn 0 times. So every run-level number from that commit describes only one of the three openings.

In the current tree the defect no longer shows up. newRun gives {"fulton_street_at_dawn":99,"somebodys_been_in_her_room":95,"night_court":106}, and the measured runs played 95, 106 and 99 times. The fix is uncommitted work from another run, not mine:
- yard/packages/core/src/run/new-run.ts adds coldOpenFor and a Profile type. With no profile and no named coldOpen, it rolls `rollBelow(seed, rngKeys.coldOpen(), 0, opens.length)`.
- yard/packages/core/src/rng-keys.ts adds a `coldOpen` key.
- docs/yard/noir/bible/01-mechanics.md adds rule 161: without a profile, as in a simulation, a roll on the seed chooses the variant.
- An untracked regression test, yard/packages/content-noir/test/cold-open.test.ts, checks that seeds spread across all three openings and that a profile picks the next opening the player has not seen. It passes 3/3 here.

harness.ts:47 still passes only seed and difficulty. That is now correct, because the seed roll covers all three variants. I did not separately test the reviewer's second point, that sim:runs never reports a variant that went unmeasured. With the seed roll each variant is played about a third of the time, so that point no longer matters.

The defect is confirmed at the commit under review and does not apply to the current tree. It would come back only if the uncommitted new-run.ts and rng-keys.ts changes were dropped. I changed nothing in the repository; my only new files are the script and its outputs in review-4a/check-40/.

## R42 [root-cause] Rule 129 fails for rolls drawn from a pool that earlier choices shrink: leads, Fence relics, elite and bonus relics

- Where: `yard/packages/core/src/run/leads.ts:198`
- Severity: medium
- Still applies to the working tree when checked: True
- What: drawLead returns pool[roll(pool.length)], and the pool drops leads already offered or whose case was closed by an earlier route. relicPool (rewards.ts:69-72) drops owned relics, and the Fence (fence.ts:56), elite relics (rewards.ts:178) and bonus relics (rewards.ts:186) all draw from it. When one unrelated member leaves the pool, the bound changes, so the roll lands on a different member even though the hash is the same. Rule 129 says "a choice you make never changes how an unrelated roll falls", and 03-build-and-evals says this is what makes paired seeds valid. Card offers, shuffles and intents do not have this problem (see the sound list).
- Failure: PROVEN. lead-bound.ts uses the engine's rollIndex and key lead/a1/<day> on a 4-lead pool. Removing one lead other than the one drawn changes the arriving lead in 1094 of 1600 (seed, day) cases. Example: seed 1000003, day 3 draws a1_7_tar_street, but with a1_6_ninth_street removed it draws a1_6b_the_cigar_box. fence-bound.ts: owning one relic the Fence would not have stocked anyway changes all three Fence relic slots on 300 of 300 seeds. Example: seed 1000003 goes from [ward_bosss_card, forged_library_card, iron_liver] to [sleeve_holdout, pawnbrokers_loupe, calling_card]. Once two A/B arms close different cases or hold different relics (one followed an elite), their later leads, Fence stock and elite relics stop pairing. The comparison is still unbiased, but it loses the variance reduction the design claims.
- Reproduction: cd /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard && node review-4a/check-41/bound.ts  (runs in under 1 s; prints the four counts and examples above)
- Checker's evidence: I confirmed this by running the engine's own exported functions on the noir content with seeds 1000001 to 1000400. The tree is still at b15abc08. The only uncommitted changes in core/src/rng-keys.ts and core/src/run/new-run.ts add a coldOpen key, which is unrelated. leads.ts, rewards.ts, fence.ts and rng.ts are unchanged.

Results:
- **Day-3 lead (realistic choice).** Day 2's opening board is the same in both arms. Arm A follows opening lead 0 and arm B follows opening lead 1, so each arm closes a different case and drops that case's sibling lead from the pool. The day-3 lead is drawn with key lead/a1/3. In 54 of 269 seeds the arriving lead differs even though each arm's draw was still in the other arm's pool. Example: seed 1000005. A follows a1_7b_the_fire_bell and gets a1_1b_the_cook_wont_go_down on day 3. B follows a1_3_chalk_on_the_water_tower and gets a1_6b_the_cigar_box.
- **Lead draw, the reviewer's form.** One pool lead other than the drawn one is removed from a 4-lead pool, on days 3 and 5 to 10, skipping elite days. The arriving lead changes in 4309 of 6402 cases. Example: seed 1000001, day 5 draws a1_8_sorkin_writes_everything_down, but with a1_8b_a_wedding_band gone it draws a1_7b_the_fire_bell.
- **Fence stock.** Arm B won Big Sal through the real playCase and closeCase and holds that elite's relic. Arm A did not. Both make their first Fence visit through rollFenceStock with fenceVisits set to 1. There are 376 seeds where B's relic was not in A's stock. On all 376, B's Fence relics differ, and on 353 all 3 slots differ. Example: seed 1000001. A's stock is [fountain_pen, switchblade, rosas_tab]. Holding breath_mints, B's stock is [pawnbrokers_loupe, flashlight, pocket_loupe].
- **Elite relic.** Arm B first buys one Fence relic that is not A's elite relic. Through the real closeCase, the elite relic then changes on 347 of 400 seeds. Example: seed 1000001 gives breath_mints, but after buying fountain_pen it gives umbrella.

I did not run bonus relics separately. They use the same rollRelics(relicPool(...)) call at rewards.ts:186.

Root cause: drawLead returns pool[roll(pool.length)] (leads.ts:198), and rollRelics splices at rollBelow(..., pool.length) (rewards.ts:124-128). In both, the bound and the position of each member come from a pool that earlier choices shrink. When an unrelated member leaves the pool, the same hash lands on a different member. A choice-stable draw would keep the result fixed, for example a keyed per-item priority with the lowest one available winning. This contradicts rule 129's "a choice you make never changes how an unrelated roll falls" and the paired-seed claim in 03-build-and-evals. The paired comparison stays unbiased but loses variance reduction once the arms diverge. Players replaying a seed also see different leads, Fence stock and elite relics after an unrelated choice.

Script: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-41/bound.ts

## R43 [root-cause] T2 and C3 almost never follow their plan: the cache key includes the sample's redrawn unseen order

- Where: `yard/packages/sim/src/bots.ts:141`
- Severity: low
- Still applies to the working tree when checked: True
- What: The plan-cache check compares plan.keys[next] with nodeKey(model.sample(0)). nodeKey includes enc.piles.unseen.join(",") (model.ts:154). After any play the public key changes (hand, energy), so sample(0) is drawn from a new seed with a new unseen order. The key therefore misses even when the real state is exactly what the plan expected. EncounterSearchBot has the same check (encounter-search.ts:93). The documented policy ("plays a plan until it reaches a chance node or the real state stops matching") is not the policy that produced the numbers: the bot re-plans after nearly every play on a fresh sample.
- Failure: PROVEN. plan-cache-why.ts over 4 T2 dev runs: of 387 decisions made mid-plan, 67 hit the cache and 320 missed. All 320 misses differ from the expected key only in the unseen-order field (index 10 of the key). The win rate, the per-turn classes and the cost figures ("searches", "step calls per search", ms per decision in sim.notes.md) all come from this re-planning bot. A cache that ignored the unseen order on non-chance plays would cut most searches; its effect on win rate was not measured.
- Reproduction: From /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-42:
- `node cache-probe.ts t2 4` prints JSON with midPlan 443, hits 100, missOnlyUnseenOrder 343, missOther 0.
- `node cache-probe.ts c3 2` prints midPlan 246, hits 44, missOnlyUnseenOrder 202, missOther 0.
- `node impact.ts 40 0` plays stock T2, then a T2 whose cache compares keys with the unseen field removed, on the same seeds. Stock: 6178 searches, 31 wins. Patched: 3145 searches, 32 wins.

Minimal check by hand: take a T2 plan, then play its first non-chance action on the true state. Compare plan.keys[1] with nodeKey(simIn(game, publicModel(game, next).sample(0))). The keys differ only in split('|')[10], and that field holds the same cards in a different order.
- Checker's evidence: Confirmed on the current tree. bots.ts, model.ts, encounter-search.ts and turn-search.ts have no uncommitted changes against b15abc08, so the current code is the code that was reviewed.

Cause: publicSample (core/src/engine/public-sample.ts:27) shuffles the unseen pile again with the sample seed. That seed is mix(publicKey(truth), 0). publicKey covers energy, hand and turnState.played, so every play changes it, and model.sample(0) then has a new unseen order. nodeKey (model.ts) puts enc.piles.unseen.join(",") in the 11th `|` field (index 10). The plan's stored key came from the sample used during the search, so the cache check at bots.ts:141 (SearchBot) and encounter-search.ts:93 (EncounterSearchBot) fails even when the real state is what the plan expected.

Probe 1 (review-4a/check-42/cache-probe.ts) watches every encounter decision made mid-plan with nothing pending, and compares the plan's expected key with nodeKey of sample(0):
- T2, 4 dev runs: 443 mid-plan decisions. 100 cache hits and 343 misses. All 343 misses differ only in field 10. The unseen pile holds the same cards in every one of them, so only the order differs. No miss differs in any other field.
- C3, 2 dev runs: 246 mid-plan decisions. 44 hits and 202 misses. Again every miss differs only in the unseen order.
So the bot searches again after most plays, not only after a chance play or a real divergence. That contradicts the class comment at bots.ts:117-118: "plays the plan while the real state matches what the search expected".

Probe 2 (review-4a/check-42/impact.ts) plays T2 in the real harness (playMeasuredRun) on dev seeds 0-39, once as shipped and once with a cache check that drops field 10 from both keys:
- As shipped: 31 of 40 runs won, 9331 decisions, 6178 searches, 11.64M step calls, 48.1 s.
- Ignoring the unseen order: 32 of 40 won, 9436 decisions, 3145 searches, 9.57M step calls, 47.5 s.
Searches roughly halve and step calls fall about 18%. Win rate shows no measurable change at n=40 (31 vs 32), and wall time is flat on this shared, loaded machine.

Impact: the reported numbers come from a bot that re-plans almost every turn. "searches" and "step calls per search" are inflated or diluted, because the extra mid-turn searches are smaller. No sign that the win-rate figures are materially wrong. Low severity stands.

## R44 [root-cause] An intent shown as nothing (rule 155) keeps its true action in the bot's sample

- Where: `yard/packages/core/src/engine/public-sample.ts:35`
- Severity: low
- Still applies to the working tree when checked: True
- What: publicSample redraws shown intents only under hideIntents. observe.ts:291 shows an action that would do nothing as no intent. In the wine cellar the Scene picks one_rat or two_rats (both are summons up to 6). With 6 rats on the board, both show nothing and a player cannot tell them apart. The sample keeps the real pick, so a search that kills 2 or more rats knows whether 1 or 2 will arrive. hidden.test.ts only varies the seed, forced rolls, unseen order and hidden intents, so it cannot catch this.
- Failure: PROVEN. null-intent-twins.ts builds 150 wine-cellar states with 6 rats. The two states in each pair differ only in scene.intent.action (one_rat or two_rats), and their observe() output is byte-equal. T2 decided differently on 1 pair: case 133 plays play:3:e1 with one_rat and play:1 with two_rats. Greedy agreed on all 150. This needs 6 rats in the cellar, so it is rare in real runs. The fix belongs in publicSample: redraw any intent the screen shows as nothing.
- Reproduction: I reproduced it with states the game reaches on its own instead of hand-built ones. Script: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-43/twins.ts (run it with `node review-4a/check-43/twins.ts 20` from yard/). For seeds 43000000 to 43000019 it builds a wine-cellar encounter with the starter deck and 80 HP, then ends turns without playing until 6 sewer rats stand (turn 3 or 4). It makes a twin with the Scene's pick swapped between one_rat and two_rats, and swaps cursor.lastPick too so the twin is consistent. It then compares observe(), the Scene pick inside publicModel samples, and the decisions of the greedy, T2 and C3 bots.

A second script, /Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/review-4a/check-43/controls.ts, runs three controls:
- an identical clone of the state
- a swap of cursor.lastPick alone
- the swapped twin planned on a wrapper model that redraws the Scene pick when the screen shows nothing (the reviewer's proposed fix)

Each script takes about 6 to 12 seconds.
- Checker's evidence: This is the current tree. packages/core/src/engine/public-sample.ts has no changes against b15abc08: it still returns at line 35 when hideIntents is off, and its loop only redraws enc.enemies, never the Scene. sim's publicKey does not read the Scene intent.

twins.ts output:
- All 20 natural 6-rat states have twins with byte-equal observe() output, so rule 155 shows both picks as nothing.
- 320 of 320 publicModel samples keep each twin's own true pick.
- Decisions differ in {greedy: 0, t2: 5, c3: 5} of the 20 states. Examples:
  - seed 43000000 turn 4: one_rat gives play:2:e1, two_rats gives play:7:e1 (T2 and C3)
  - seed 43000004 turn 3: two_rats gives play:3, one_rat gives play:2:e1
  - seed 43000005 turn 3 (C3): two_rats gives play:2:e4, one_rat gives play:10:e2

controls.ts output, T2 decision differs: {clone: 0, lastPickOnly: 0, swapRealModel: 5, swapRedrawnModel: 0}. So the bots are deterministic, the cursor field is not the cause, and the split goes away when samples redraw a Scene pick that shows as nothing.

How it works: the Scene acts after the enemies (enemy-turn.ts:62). arriving() caps the summon at 6 minus the rats on the board (forecast.ts:113). A search line that kills 2 or more rats therefore sees 1 or 2 arrivals, depending on a pick the player cannot see.

The real-game rate here (5 of 20) is higher than the reviewer's 1 of 150 because these states come from passive play that reaches 6 rats. A real bot kills rats, so 6 rats is rare, and the information comes out on screen once 2 rats die. Low severity is right.

The fix belongs in publicSample: redraw any intent that observe shows as nothing, the Scene's included, regardless of hideIntents. The regression test would be a twin case in sim/test/hidden.test.ts.

## Looked at and found sound

### engine

- Rule 13 order: Block is removed except on turn 1, then Bleeding (a lethal bleed stops the turn), Drunk drops, energy is set (energyCarry adds to it), the draw finishes each card's triggers before the next card, turnStart effects run relics in the order got and then Habits, each trigger's condition is read when its frame starts, and V11's stored effects run last, in the order stored.
- Rule 21 and rule 17 order: endTurnSpend, then discard except Pocket and the keep statics (relics, then Habits), then your Exposed and Shaken drop, then unused energy is lost down to the energyCarry cap.
- Rules 51-54 and 153: Heat's Grit is changeStacks and fires no trigger. The enemies that act are the row as it stood at the start of the turn, each acting as Block removed, then Bleeding, then its intent (Hesitate does nothing). The Scene acts after them. Stalling needs no enemy at any point of the turn. Then Survive gains, enemy Exposed and Shaken drop (not under The Long Con), and intents are shown keyed to turn+1. An enemy that arrives during your turn shows its intent at once, keyed to the current turn; one that arrives during the enemy turn waits for rule 53.
- Damage: computeHit adds Grit, multiplies Exposed and Shaken in basis points and rounds down once. Damage that is not an attack is unchanged. Block absorbs. Each hit settles with 0 HP checked first. Hits are the outer loop, and targets are fixed as the operation starts. A target that is gone takes nothing (rule 70). An attack from an enemy that is gone does nothing. Rule 69 works from inside a draw's own stack and inside isolated case effects.
- Statuses: every single-target application fires statusApplied before the next one (rule 79). 0 stacks applies nothing. 'You apply' counts only cards, Habits and relics; triggers on statuses put on you count any applier (rule 156). Bleeding loses its stack only if the unit lives.
- Interpreter: runEffect drives only to its floor. pause moves the whole stack into pending, and scryPlace, chooseCard and doneChoosing push it back and drive it. The `done` frame moves a played card on only after its text finishes, so a victory mid-text stops everything (rule 39). Mechanics' isolated() saves and restores the outer stack correctly, nested calls included. closeCase clears the outcome for its own onClose and caseClosed effects.
- Pending choices: a scry reveals one unseen card at a time with `remaining` capped by the unseen pile, never shuffles (rule 90) and offers 0..window then discard. A topdeck takes min(n, hand). An exhaust allows stopping early. During a pending choice the only legal actions are its answers.
- Zones: every move goes through take and emits one event, and a card being placed by a scry cannot be moved by anything else. The Tier 0 census (every deck card in exactly one zone) held over 1,500 random encounters and 60 runs.
- Cloning: cloneState copies every mutable field, frames in pending included. The purity probe found no mutation by legalActions, observe, publicSample or step.
- Keyed rolls: hash32, rollBelow (rejection sampling, no modulo bias) and Fisher-Yates keyed by position. Keys are distinct per stream (intent per encounter, actor and turn; cast by slot or by arrival uid). Forced rolls are validated. publicSample hides the seed, the forced rolls, the unseen order (sorted, then reshuffled) and hidden intents (re-rolled with prevPick). Only weighted picks use the hidden lastPick.
- Rule 47 forecast: it works on a copy of the statuses, drops your Exposed and Shaken, adds Heat, removes enemies that bleed out before acting, and applies earlier intents' applyStatus. No current intent applies a status before its own attack, so shown hits equal landed hits, as Tier 0's forecastHeld confirms.
- Rule 139: step swaps are read live and refreshed the moment the step fills (an enemy-turn fill included). Flag swaps are fixed at the start. Chained swaps are bounded. The Ragman's Hesitate swap resolves to the built-in HESITATE.
- Rule 71: needsTarget finds `chosen` anywhere, amounts and if branches included. drinkPlayed fires only after the text finishes, and no current card hides a Drink inside an if.

### run-layer

- Calendar invariants held on every board over 1,000 Regular and 1,000 Hard probe runs (probe-calendar.ts): never more than 4 non-follow-up leads, no duplicate lead, no expired lead left open except the midpoint or Hard's first elite, 3 leads on day 2, the midpoint on day 4, 2 elites on Regular and 3 on Hard, no non-street case closed twice, no stuck screen, no legal action rejected.
- Rules 114-117 and 158: going cold comes before the new lead (rule 115 order), eviction takes the earliest last day and never touches the midpoint, Hard's first elite or a follow-up, a pushed-out lead vanishes, a follow-up's last day is the day it joined plus its lifespan, and leads still open at the act's end go cold with souring turned into vanishing.
- Rules 120, 121, 132: the midpoint is day 4's lead, open until day 11 and forced on day 11; elite days come from {2,3,5}, {6..9} and Hard's third from 3..10 excluding 4 and the others' days; Hard's first elite never goes cold and is forced from day 10.
- Rules 111, 119, 122, 147, 149: walking the beat happens only with no lead and no off-duty action left; split routes each have their own hint and following one removes the lead; closed cases are filtered out of the pool and their leads dropped; street leads are used once the pool runs out.
- Rule 113 hint symbol, checked against section 6.5's stated hints (Tar Street boot, Big Sal lips, Ashworth key, wine cellar lips).
- Rules 123-125 and 100-101: odds in basis points, pity added to rare and taken from common with rare clamped at 0 and the three summing to 100%, pity updated per card, rares reset it, upgrade chance by act and never for rares, elite relic uniform over unowned common/uncommon/rare, boss heal, boss relic and rares by act number, the last act's boss wins after its choices.
- Rules 126-127, 135: the Fence's 6 different cards at normal odds without pity, one at half price (rounded down), 3 unowned non-boss relics, Fence-only relics at the common price, one removal at 75 + 25 per removal bought, Hangover not removable, new stock keyed by act and visit.
- Rule 110: Rest heals 30% rounded down; Study upgrades economyValue(studyUpgrades) cards, skips Junk and already upgraded cards, and ends early when nothing is left.
- Rules 131, 133, 134, 136, 137, 148: Hard lifespans (minimum 1), heal 3 and 50%, Heat 1 earlier (never before turn 1), +1 on the largest symbol step in Acts 2 and 3 (two-way steps' symbol way, earliest on a tie), +10% HP rounded up by enemy role, souring stacking with Hard, content left unchanged.
- Rule 27 placement for pure symbol steps (matches the brute-force oracle), rules 31 and 33 (current step only; symbols stop at a Defeat or Survive step unless it fills at once), rule 42 optional step (takes as many as it can, chosen for the case), re-planning after each on-fill (rule 138).
- Rules 21-29: spend order (turnEnd, discard in hand order, Hunch counting Both and window cards and never wilds, placement with pooled Fills, Floor counting Both cards and any Fill this turn, Spent: texts last), spend limit (turn and encounter deltas, statics, Drunk penalty, never below 0), V29 and V30 threshold and Floor statics.
- Rules 35-40, 43-45, 60-62, 141-142: Defeat by type or cast, two-way steps, Survive gaining after Stalling, victory after the last step's own on-fill with no reactions after it, isolated stacks for on-fill effects, Rewrite keeping progress up to the new size and doing nothing on a filled step, 'its case's step' for summoned enemies, the rival meter capped with its result run once, defeated enemies advancing nothing.
- Drink rules 80-84 and 143: Drink N, the cap of 4 with Hip Flask's free first Drink playable at Drunk 4, the drop at turn start (Hair of the Dog stops it), the penalty using the largest threshold, Bootlegger's Truck's +1 at Drunk 3 or more, enemy-added Drunk capped, Gin Mill and Breath Mints ordering.
- Determinism in my area: every roll is keyed (offer, bonus, relic, bossRelics, fence, lead, eliteDays, openingLeads, street, cast), iteration orders are fixed, and the observation does not show elite days, the offered list, the rest of the reward queue or future stock.

### content

- Rendered card and relic text matches part 4's tables: content-plan.test.ts parses the bible markdown and compares base and upgraded text, cost, type, symbols and rarity for all 100 reward cards and the relics, and it passes at b15abc08
- Eight cards verify-4a did not test behave as their text says: Dig Up Dirt (Shaken = window after the scry), Stakeout, Squeeze unpaired and paired, Ace in the Hole paired, Bar Brawl, Needle Beer and Absinthe
- Relic data matches its text: trigger hooks, conditions (turnIs, compare, statusesOnEnemies), statics (scryBonus, floorRule, endOfTurnKeep order, economy fields, drunkBoost/drunkStays/energyCarry/hideIntents) and V28 filters (Bad Temper/Mouthguard by enemy, Switchblade bleeding-only, Con Artist ignores Heat and enemy self-buffs)
- Enemy patterns match story section 10, with documented tunings (Mack Razor 5, Debtor Shove 3, Hooked Pole 10 and the reordered cycle). Nightbird leaves on turn 4. Goon's no-double-Grab pick. Ragman's cufflink and Read-the-debts swaps
- Every Scene in the 27 cases does what its comment says over 6 passive turns: arrival timing and up-to caps, Ashworth lights-out on turn 2, the rival result rewriting the writing desk, Trolley's turn-3 rewrite, Jungle's swaps, fire_unanswered's Goon, Fire 2x turn
- Case steps match story sections 5 and 8. The deviations are documented (Anchor staging, Twelve Dollars' Survive step, Cable Street's rat). The boss cases have 5 steps and 12 symbols each
- Start-of-encounter Fill relics on every case: none closes a case at the start. In Twelve Dollars the wild is lost on the Survive step, as rule 28 says
- Flags: every read has a writer. letter_found, tuesday_taught, mark_copied and joe_named are read only in unwritten acts, and the exemption list is accurate and self-checking. cufflink->Ragman, fire_unanswered->Jungle and letter_burned->Ashworth onClose are live
- Custom ops: meter never goes below 0 and does nothing when full or absent; fill caps optional wilds at size and pools during rule 21; rewriteStep's wiki step numbers are unambiguous (the 3 rewrite targets have unique keys); spendLimit, drink (Hip Flask), setDrunk and addDrunk text agree with execution
- A status applied with 0 stacks fires no statusApplied trigger (Low Blow at 0 Grit, Dig Up Dirt on an empty window)
- These lint implementations are real, not vacuous: lint 1 (one-symbol bots, 4 of 5 seeds per symbol over 27 cases), 2, 3, 4, 8 (120 seeds, including the flag versions), 9 and 11
- The Fence excludes boss relics. Hangover cannot be removed. Split lead A1-2 closes its other route. A closed case drops its sibling leads (closedRoute) without a consequence

### bots

- Transposition key: plays dropped as duplicates change the turn class in 2 of 337 turn-start searches. G1 in the tree is never underestimated through a transposition, because the beam expands the best node first. In 1 of 337, G1's walk stops at a node the beam pruned (turnclass.ts, which reproduces the bot's best, second and greedy exactly in 337 of 337).
- Turn classes are not driven by reorderings. The second-best plan is a reordering of the best in 72 of 337 turns, but the class changes in only 8 (closeness.ts). The known 'close' calibration issue is already in sim.notes.md.
- Leaf spend grouping. Paired only matters for Spent: texts and cardSpent triggers, which are tagged, and search.test compares grouped spending with the full enumeration, with a check that the test can fail.
- Leaf = endTurnThroughEnemyTurn stops before the next draw, so a leaf value does not read the order of the unseen pile.
- Chance detection (unseen pile shrinks, shuffle count, nextEnemyUid). Junk goes to the window, not into the unseen pile, so no chance play is missed through it.
- Within a turn, nodeKey's omissions (delayed, swaps and flags counted by length; Scene intent; gold) never merge two states that the leaf would value differently.
- publicSample re-draws the seed, the forced rolls, the unseen order (sorted, then shuffled) and hidden intents. publicKey reads no hidden field. Apart from the Hesitate case, nothing hidden reaches a decision. The run policy reads only the observation and public card data.
- Overrides are copy-on-write, and core, mechanics and sim keep no module-level caches, so a worker running A then B tasks cannot leak a fork between them.
- The pool returns results in task order and is deterministic (no time budget, stable sorts, sorting with ordered keys). An early stop drops tasks still running. sim-ab summarises only complete A/B chunk pairs and pairs rows by index with a seed check.
- The paired win confidence interval formula, and the SPRT log-likelihood arithmetic on each side.
- Seed pools are disjoint, and the fallible roll and RandomBot are keyed by public state.
- On 48 T2 runs, the harness's per-encounter played counts match the rows (517 = 517), and the triggered event is emitted after the trigger's gate.
- Tests: hidden.test, search.test and ladder.test can each fail on the bugs they target; the Tier 0 properties are sound.

### text-wiki-protocol

- Rule 47/154 numbers otherwise exact. Across 82,839 end-of-turn states (all cards, relics, flags, Hard and soured cases), each intent's per-hit number, hit count and 'NxM' text, the Incoming total and Stalling (rule 153) matched the following enemy turn, except where end-of-turn effects change the board (finding 2). Covered: Grab's Exposed counted in a later Punch, Heat Grit, Chorister's Grit to all, an enemy killed by Bleeding before it acts (livesToAct), Foreclose's Debtor count, and Call the Boys at its cap or Foreclose with no Debtor showing nothing.
- observe and forecast never mutate state: forecast works on a copied encounter with a quiet log, and neither rolls RNG.
- Smoked Glasses in the JSON observation: enemy intents are null and left out of Incoming, and the Scene still shows. publicSample redraws the unseen order and the hidden intents for bots.
- Hand text matches the play for counts the play does not change. Paper Trail, Stakeout, Iron Jaw, Crowd Control, Burned Bridges, Closing In, Elementary, Snap Judgment, Follow the Trail, Make the Connection and Dutch Courage had 0 mismatches over thousands of plays, and Combination's hit count excludes itself as V2 says.
- Out-of-combat op text names every parameter that changes behaviour (summon's cast is omitted, as rule 146 intends). No rewrite target carries a hidden on-fill or start progress. The Floor relic text matches floorWilds, and the static, trigger, keep and economy texts match their modules.
- Wiki rules data: all 158 rules, numbering, sections and citations parse, and rules.json equals the bible.
- Wiki odds and never-twice checks for the Goon: stated 65/35, simulated 65.3/34.7 over 23,347 actions, 0 Grab repeats in 20,499 pairs. The opens and cycle claims fail on a counterexample (tests).
- Wiki Hard HP is the engine's role-based number, shown the same way in every place.
- The text-collision check keys on type, keywords, effect, Spent and passives. No pair collides.
- Narration: 60 whole random runs narrated. Lines match their events and no hidden intent is narrated. The only oddity is a fallback name ('Big Sal: enemy 5 arrives') when the arrival is gone from the after-screen.
- Protocol action names are unique (a key suffix is added on a clash), command parsing accepts number, name or key, and spend order does not matter (rule 27). play --json emits only the narration, the observation and the action names, not raw events.

### root-cause

- Keyed rolls hold for changes to a card's numbers. With cheap_shot 5->6, all 43 greedy runs where the card never appeared have byte-identical action logs. With equal inputs (deck for the first shuffle; cursor, previous pick, swaps and flags for intents; pity for offers; owned relics for the Fence; the pool for leads), every roll outcome matched: 5,797 (greedy, cheap_shot), 4,399 (greedy, jab 6->7) and 1,740 (T2, jab).
- Shuffles pair well. Fisher-Yates is keyed by position, so adding the newest card (highest uid) changes only one position in later first shuffles, and a different play order permutes the discard pile without re-randomizing it. A scry reveals one card at a time, so no hidden reveal sits in state.
- Card offers and Fence card stock draw from the static content pool. They differ only through rare pity, as rule 124 intends.
- Bots get only observe() and a PublicModel. publicKey reads no hidden field. publicSample redraws the seed, forced rolls, the unseen order (sorted first) and, under hideIntents, enemy intents using prevPick. Legal actions and observations of twins differing in those parts were equal. The shipped hidden.test.ts passes on the snapshot, and the only leak found is the rule 155 case above.
- Smoked Glasses (hideIntents) is not reachable in an Act 1 run: boss relics come only after the boss closes, and the Fence never stocks them. forecastAct does apply hidden enemy statuses before the Scene's number, but no Act 1 Scene attacks (Fire and Cold water are non-attack damage). glasses-leak.ts confirmed equal observations with a hidden Grab and a hidden Punch. This is latent only.
- Content is never written. Deep-frozen content survived 60 greedy, 300 random, 12 T2 and 2 C3 runs. A seed's row does not depend on which seeds ran before it in the same task, so the bot reset is complete and there is no module-level state. Bots use no time budget, and sorts are stable.
- Harness tables match independent recounts from action logs on 600 T2, 400 greedy, 2000 random and 400 greedy-Hard runs: run results, encounter counts, and per-case played, deaths, turns (equal to encounterEnded.turn) and pre-heal HP lost. The only exception is the day-11 soured-case transition above.
- In ab.ts and sim-ab.ts, pairs are checked seed by seed, early stopping uses only complete chunk pairs, and the SPRT log-likelihood ratios and thresholds match Wald's test as described. One caveat: the 95% interval printed after an SPRT stop is a fixed-sample interval.
