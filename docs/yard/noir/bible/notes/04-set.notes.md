# 04 set: working notes

2026-12-02. Read worker.md, card-craft.md, mechanics §1-8, story §10-11, ops.ts, content.ts, text/render.ts, text/grammar.ts, rewards.ts, relics.ts, junk.ts, DESIGN.md §5.

## Constraints found in code
- Scry is not allowed in triggers (DESIGN §5.8: only card effects pause). So no Habit or relic scries; Legwork passives read the window instead, and the new `scried` hook pays for scrying.
- Block gained at encounter start is removed as turn 1 starts (DESIGN §5.1). Start-of-fight Block relics use turnStart + turnIs 1.
- Start-of-encounter effects run before first intents are shown (rule 95), so an intent change there would be overwritten. Forged Warrant uses turnStart + turnIs 1.
- `addCard` would have to name a card. Banned for cards by the no-naming rule, so unused.
- RelicRarity already has "fence". Reading: the 5 Fence-only relics are inside the 23 "common" column (18 common + 5 fence), since DESIGN prices them at the common price.

## Decisions
- Samples kept verbatim; no defect found that justifies a text change (see doc §1).
- Vocabulary: counts, one compare condition, Amount-valued hits, delay, Spent:, nine hooks, six ops/op extensions, statics. Single-use pieces: 2 cards (Ahead of the Story, The Long Con), 4 relics.
- Exhaust got a payoff count (`exhausted`) after a pass found no card reading it.

## Progress
- [x] reading
- [x] set designed
- [ ] doc written (chunks: vocab, archetypes, bridges, neutral, relics, pairings, flags, counts)
- [ ] counts verified by script
- [x] doc chunks 1-8 written (archetypes, bridges, neutral, relics). Symbols rebalanced by script to 149 (mean 1.49), 18 wild (12.1%).
- Next: Junk §9, vocabulary §10, pairings §11, flags §12, counts §13.
- [x] §9-14 written. Script recount: 100 cards (30/50/20; archetypes 4/6/3 each, 10 bridges, 25 neutral with 8 drinks), 149 symbols (1.49), 18 wild (12.1%), home 42-45%, 3 Pocket; 56 relics (18 C + 5 Fence, 15 U, 8 R, 10 boss).
- Found while finishing: `fill` has no text phrase for a scaled amount (fill.ts prints raw data); folded into V17.
- Found: Switchblade as "apply 1 more Bleeding" would loop through statusApplied; changed to damage.
- DONE. Not committed, per brief.
