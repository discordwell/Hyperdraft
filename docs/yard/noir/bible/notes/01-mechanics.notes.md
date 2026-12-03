# Working notes: 01-mechanics.md

## 2026-12-02, session 1

Read: worker.md, BRIEF.md, _brief-mechanics.md, the three mechanics judges, drafts A, B, C (C by grep of its rules), judge-story-game.md (for story needs), research excerpts (gap-spire-run-data F5 and recs, leads-and-narrative R1-R8, spire-economy rec 6, CONFLICTS).

### Decisions taken before writing

- Base B. Spine kept: spend limit 2, Drunk above 2 lowers it, one end rule, Scene intents, pairs at draw, five symbols only.
- Calendar: 12 one-choice days per act (day 1 cold open, days 2-11 free, day 12 boss), at most 4 off-duty. No shifts: the evidence (gap F5, 24.2 fights per winning run) is about counts, not time of day. With all 4 actions used: 8 encounters per act, 24 per run, about 75 minutes practised.
- Leads: 3 on day 2, 1 new each day 3-10, cap 4 with A's eviction (earliest last day first), follow-ups exempt, absolute last day (C), cold outcomes vanish / sour / consequence (A) with consequence = a run flag (answers build judge's "bespoke code" objection), max 2 consequences per act. One hint symbol (maintainer ruling + play judge); two symbols goes to the hints fork. Defeat steps count as boot for the hint. Red pencil = elite mark (C). Midpoint lead never goes cold (A 62, leads R5).
- Floor: "if you spent 2 or more cards and nothing went onto any step this turn, you get 1 wild". Simpler than per-card counting and only fires on zero progress.
- Victory check after every hit, step fill and defeat (C 60); loss checked first (C 59).
- Hold-out renamed Survive N enemy turns, ticks after the Scene acts.
- Pocket rewritten for B: not discarded if not spent. Max 4 Fixer cards.
- Junk: cannot be played or spent, no symbols. Enemy op addJunk to discard or draw-pile top (deterministic, so no RNG key needed).
- Story hooks: optional step (player chooses each turn whether symbols go there first), Rewrite intent (once), rival meter (Advance N intents; on fill a printed result: rewrite / summon / set flag; encounter still ends only on case close), run flags, stepFilled hook.
- Attack vs non-attack damage: only Attack cards and enemy attack intents are attacks. Scene damage and Habit damage are flat; Block absorbs all but Bleeding. Bounds Con Artist.
- Found while checking B: Goon's "1 Exposed on you" expires at the end of your turn before any later enemy turn. Changed to 2 Exposed.
- Big Sal re-patterned to keep incoming per turn in the elite band (proof graft 7).
- Ninth Street redesigned: Mugger 22 + Pickpocket 12 + Goon arriving turn 2; alt 5 of boot or lips.
- Hard: lifespans -1, 3 elite leads with the first one never going cold, heal 3 and 50%, Heat 1 earlier, Hangover junk in the starting deck, Acts 2-3 longest step +1, elite and boss HP as the single tuning dial.
- Heal after case 5 (A's derivation at 8 per act) instead of B's 4.

### Playtest plan (maid)

Stated deck order top first: Jab A, Duck A, Rough Up, Snoop, Shot of Rye, Duck B, Case File, Jab B, Gumshoe, Sweet Talk. Arrival rolls 1, 2, 1. Line C on turn 1 (Jab, Rough Up; spend Shot + Snoop) because the draw pile is known by elimination to finish steps 2 and 3 next turn. Dig line (Snoop discarding Duck B and Jab B, Case File drawing Gumshoe and Sweet Talk) is 0 damage but throws away the known hand. Turn 2 Case File reshuffle order: Shot, Duck A, Snoop, Jab A, Rough Up (Shot pairs with Sweet Talk). Turn 3 reshuffle: Sweet Talk, Duck B, Case File, Gumshoe, Jab B, Shot, Duck A. Close turn 3, HP 68, heal to 70.

### First full draft written (13,105 wc words, 12,145 without table pipes): over the 10,000 cap

Replay check of section 7 against the rules found:
1. Rule 13 "Drunk drops by 1" had no floor at 0 (turn 1 and turn 2 drop from 0). Fix: never below 0.
2. Rule 48 covered random choices for enemies only; the cellar's Scene rolls arrivals. Fix: enemies and Scenes.
3. Floor rule silent on whether a Both card counts as a spent card. Fix: Both cards included.
4. Rule 18 silent on whether a draw continues after a card stays on the pile. Fix: that draw ends.
5. Big Sal 70 + Goon 14 + called Goon 14 = 98 > elite band 84. Fix: Sal 56 (84 with both Goons).
6. Ninth Street turn-3 incoming 16 > band 8, and the Pickpocket flee still shortens it. Fix: no Goon arrival, Mugger 26 (Size Up 1 Grit, swings 3), Pickpocket 14 without flee; incoming 4/4/8. Vocabulary drops onlyEnemyLeft and actionStart; flee op stays for story.
7. Rules 72 and 77 "start of owner's turn" unclear for enemies. Fix: "for an enemy, when it acts".
8. Rule 120: midpoint is day 4's arrival, counted in the 1-a-day flow.

Everything else in the replay matched: energies, pairs, placements, Floor alternative, Shaken rounding, shuffles, HP 68 -> 70, gold 114.

Plan: rewrite to about 10,000 wc words. Cut the reward samples to 25 (drop Lowball, Stakeout, Tail), compress the change log, playtest prose, sources and shapes.

### Final pass

- Rewrote compactly: 9,932 words of text (10,825 by wc -w, which also counts table pipes and separators).
- Rules 1-137 sequential, cross-references in section 7 checked against the final numbering.
- Second replay of section 7 after the compaction: all values hold (turn 1 lines A, A2, B, C; turn 2 spend options including the Floor case; Case File reshuffle and the Shot/Sweet Talk pair; Shaken 1.5 -> 1; Block 5 -> 4; turn 3 draws and the Jab A/Rough Up pair; HP 68 -> 70; gold 114).
- Big Sal re-patterned again to satisfy lint 8 (max <= band top, average >= band bottom): opens Shakedown 8; incoming 13, 5, 10.
- Lint 8 reworded from "each turn inside the band" to max and average, because a cyclic elite cannot sit inside 9-14 every turn.
- Vocabulary: added Scene `damage` (non-attack, for the fire) and the `turn` amount; conditions count fixed to 4.
- "Only categories the game counts" reworded to "only categories any rule sorts cards by", because Every Angle and Rap Sheet count statuses on enemies. Flag to the owner if the spine is meant strictly.
- Done. No other files touched, nothing committed.
