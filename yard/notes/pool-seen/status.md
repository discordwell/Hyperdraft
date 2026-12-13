# Card and relic variety: our games beside Slay the Spire

Status, 2026-12-13. Each build was played to the end 300 times on Hard, using the expert's route and card choices. Slay the Spire is simulated from its game code, with 20,000 winning runs per character and a random turn at each fork of the map. Only Skating has no mechanic yet, so it is left out.

**In short:** In Slay the Spire you can count on the commons, because each one shows up in about 92% of runs. You cannot count on a given uncommon (62-65%) or a given rare (44-50%). Mothlight as played and The King Below show almost every card in every run. The Last Train does the same with its commons and its 4 rares. Her Mark and Everybody Back In are near Slay the Spire, but Everybody Back In's run is only one act long.

## Cards

| Game (build) | Pool C / U / R | Cards offered a run: all (C / U / R) | Offers per card in the pool, C / U / R | Different cards a run shows, C / U / R | Chance a given C / U / R shows up | Two runs share |
|---|---|---|---|---|---|---|
| **Slay the Spire, Ironclad** | 20 / 36 / 16 | 95 (50 / 35 / 10) | 2.5 / 1.0 / 0.65 | 18.5 / 22.4 / 8.0 | **92% / 62% / 50%** | 56% |
| Slay the Spire, four characters | 18-20 / 33-36 / 16-19 | 95 (50 / 35 / 10) | 2.5-2.8 / 1.0-1.05 / 0.55-0.65 | 17.0-18.5 / 21.5-22.4 / 8.0-8.4 | 92-94% / 62-65% / 44-50% | 55-56% |
| Her Mark, played (trunk: 105 offers, within 2 points) | 30 / 55 / 15 | 110 (56 / 40 / 14) | 1.9 / 0.7 / 0.9 | 25.7 / 28.0 / 9.2 | 86% / 51% / 61% | 51% |
| The King Below, played (trunk: same pool, within 2 points) | 11 / 7 / 4 | 51 (25 / 16 / 10) | 2.3 / 2.3 / 2.5 | 9.9 / 6.3 / 3.9 | 90% / 89% / 98% | 84% |
| The King Below, pool lane (not merged) | 36 / 39 / 21 | 47 (19 / 17 / 11) | 0.5 / 0.4 / 0.5 | 15.1 / 13.0 / 9.1 | 42% / 33% / 43% | 28% |
| Everybody Back In, played | 15 / 10 / 2 | 27 (16 / 10 / 1) | 1.1 / 1.0 / 0.65 | 10.3 / 6.3 / 1.0 | 69% / 63% / 50% | 49% |
| Everybody Back In, trunk | 18 / 22 / 9 | 27 (16 / 10 / 2) | 0.9 / 0.4 / 0.2 | 11.1 / 8.0 / 1.4 | 61% / 36% / 16% | 32% |
| Mothlight, played | 8 / 7 / 4 | 46 (22 / 15 / 9) | 2.7 / 2.2 / 2.35 | 7.6 / 6.4 / 3.9 | 96% / 92% / 98% | 90% |
| Mothlight, widened pool (not merged) | 29 / 28 / 12 | 62 (29 / 20 / 13) | 1.0 / 0.7 / 1.05 | 18.6 / 14.8 / 8.4 | 64% / 53% / 70% | 44% |
| The Last Train, trunk | 10 / 14 / 4 | 50 (25 / 16 / 9) | 2.5 / 1.1 / 2.2 | 9.3 / 9.8 / 3.9 | 94% / 70% / 98% | 73% |

- An offer is a card shown, whether or not it is taken. That means every card of a reward choice and every card in a shop on each visit. Starting-deck cards are left out, with one exception: 6 of The King Below's 11 commons are starter cards that rewards also offer.
- The share of a rarity's pool that a run shows is the same number as the chance that a given card of that rarity shows up.
- "Two runs share" means: of the cards either run shows, the share that both show.
- The trunk is the harness's build as it stands now (192f4c44d). It gives exactly the offers measured here, seed for seed.

## Relics

| Game (build) | Pool: other / boss | Relics offered a run, by source | Different relics a run shows | Chance a given relic shows up: other / boss | Two runs share |
|---|---|---|---|---|---|
| **Slay the Spire, Ironclad** | 108 / 22 (33 C, 30 U, 28 R, 17 shop) | 23: elites 5, chests 3.5, shops 8, bosses 6 | 23 (a relic shown is gone for the run) | **15% / 27%** (C 21%, U 17%, R 8%, shop 16%) | about 11% |
| Slay the Spire, range | 106-108 / 21-22 | 18 to 31, by route | the same as offered | 11-23% / 27% | |
| Her Mark, played (trunk the same) | 46 / 10 | 30: elites 10.5, shops 13.6, bosses 6 | 25.4 | 44% / 54% | 30% |
| The King Below, played and trunk | no relics | | | | |
| The King Below, pool lane | 37 / 10 | 14: shops 8.1, bosses 6, elites 0.1 | 12.9 | 21% / 53% | 21% |
| Everybody Back In, played | 10 / none | 3.3: shops 2.6, Stores 0.5, hard fights 0.2 | 3.0 | 30% | 18% |
| Everybody Back In, trunk | 15 / none | 6.9: opening 3 (the same 3 every run), shops 2.4, hard fights 1.2, Stores 0.3 | 6.1 | 41% | 47% |
| Mothlight, played | 8 / 4 | 15: opening 3 (the same 3 lanterns every run), elites 6, bosses 6 | 10.6 | 83% / 100% | 83% |
| Mothlight, widened | 21 / 6 | 18: opening 4 (the same 4), elites 6, bosses 8 | 14.5 | 42% / 94% | 59% |
| The Last Train, trunk | 15 / none | 8.2: elites 4, shops 4.2 | 6.9 | 46% | 31% |

Slay the Spire's relic numbers come from the pools and odds in its code, worked in closed form over the same simulated routes. Neow and events also give relics, and they are left out. Slay the Spire never shows a relic twice in a run. Our games draw again from every relic the player does not own, so a relic that was passed over can come back.

## Can a player count on a card?

- **Mothlight (played): yes, on every card.** A run shows 18 of its 19 cards. Each rare gets 2.35 offers a run, about 4 times Slay the Spire's 0.6, and each uncommon gets 2.2 against 1.0. A given rare shows up in 98% of runs (Slay the Spire 50%), and a given uncommon in 92% (62-65%). Every boss relic shows up in every run, and the same three lanterns open every run. The widened pool fixes the commons and uncommons (64%, 53%). It closes more than half of the gap on rares, which still show up in 70% of runs.
- **The King Below (played and trunk): yes.** A run shows 20 of its 22 cards: a given uncommon shows up in 89% of runs and a given rare in 98%. Each card gets 2.3-2.5 offers a run, so uncommons get 2.3 times Slay the Spire's offers per card and rares 4 times. Six named cards also show up in every run, whatever the pool size: the opening's Drive Home, Raise the Fold and Temper, and the Bench's Cairn, Drystone Wall and Hone. The 96-card pool lane gets below Slay the Spire at every rarity (42% / 33% / 43%). Even there, Drive Home, Raise the Fold, Temper and Cairn show up in 96-100% of runs.
- **The Last Train: yes on commons and rares, nearly fine on uncommons.** Each of its 4 rares shows up in 98% of runs, with 2.2 offers per rare (3.5 times Slay the Spire's). A given uncommon shows up in 70% of runs, against 62-65%.
- **Everybody Back In: no, over a whole run.** The played build shows a given common, uncommon and rare in 69%, 63% and 50% of runs, which is at or below Slay the Spire. Its run, though, is one act of 27 cards, about the size of Slay the Spire's first act (32 cards). By the end of that act, Slay the Spire has shown a given uncommon in 28-30% of runs and a rare in 22-26%. Against that, the played build's uncommons and rares are about twice as sure, and its 2 rares are a pool of two. The trunk's 49 cards (61% / 36% / 16%) give a player nothing to count on.
- **Her Mark: close to Slay the Spire.** A given card shows up in 86% / 51% / 61% of runs. Its uncommons are less sure than Slay the Spire's, and its rares a little surer (0.9 offers per rare against 0.6). Its five powers show up in 79-84% of runs, because every elite's choice leads with one of them.

## What would get each game there

The table below gives the smallest pool per rarity at which a given card shows up no more often than in Slay the Spire, at the game's own offers per run. The bar is Slay the Spire's most lenient character: 94% / 65% / 50%. It is worked out from the closed form. If a rarity has P cards and a run makes N offers drawn evenly from them, a given card shows up with chance 1 - (1 - 1/P)^N. The fixed named slots are taken out of N, because they would have to draw from the pool too. Replaying the measured runs' offers against a pool of that size agrees within one card, usually one more.

| Game | Commons | Uncommons | Rares | Cards to add |
|---|---|---|---|---|
| Mothlight, played | 8 → 9 | 7 → 15 | 4 → 14 | 19 (19 → 38) |
| Mothlight, widened | 29 (11 would do) | 28 (20 would do) | 12 → 19 | 7 rares |
| The King Below, played (trunk) | 11 (8 would do) | 7 → 13 (15) | 4 → 12 (13) | 14 (17). The opening and the Bench must also draw their cards instead of naming them. The trunk's core can now draw the first choice from a longer list. |
| The King Below, pool lane | 36 (8 would do) | 39 (14 would do) | 21 (14 would do) | none: 96 cards is far more than needed, but the opening and the Bench must still draw |
| The Last Train | 10 (10) | 14 → 16 | 4 → 13 | 11 |
| Everybody Back In, played | 15 (7 would do) | 10 (10) | 2 (already 50%) | none, measured against Slay the Spire's whole run |
| Everybody Back In, trunk | 18 / 22 / 9: already wider | | | none |
| Her Mark | 30 (20 would do) | 55 (34 would do) | 15 → 21 | 6 rares |

The other lever is fewer offers, or offers weighted away from the thin rarity. At the present pool, a rarity reaches Slay the Spire's chance s at N = ln(1 - s) / ln(1 - 1/P) random offers a run:
- **Rares, with 4 in the pool** (The King Below, Mothlight, The Last Train): that is 2.4 rare offers a run, against 8-10 now. The two bosses alone pay 6 of those offers, as all-rare choices of 3. This lever works only if a boss stops paying an all-rare choice, for example a choice of 3 at elite odds. Otherwise, add rares.
- **Uncommons:** Mothlight needs 6.9 a run against 15 now, and The King Below 6.9 against 13 drawn at random. The Last Train needs 14.3 against 16: two fewer uncommon offers a run would do it, and so would two more uncommon cards.
- **Her Mark's rares:** it needs 10.1 a run against 13.7. Dropping the guaranteed rare from each elite's choice (5.3 a run) gets there with no new cards: 44%.

**Relics.** The table gives the smallest pool at which a given relic shows up in at most half of runs, from replaying each run's relic choices. In brackets is the pool that would match Slay the Spire's own share (15% other, 27% boss).

| Game | Other relics | Boss relics |
|---|---|---|
| Mothlight, played | 8 → 16 (57) | 4 → 11 (21) |
| Mothlight, widened | 21, enough (63) | 6 → 15 (28) |
| Her Mark | 46, enough (147) | 10 → 11 (21) |
| The King Below, pool lane | 37, enough (50) | 10 → 11 (22) |
| Everybody Back In | played 10, enough (21); trunk 15, enough (43) | none |
| The Last Train | 15, enough (51) | none |

Mothlight's opening lanterns and the trunk Everybody Back In's opening relics are the same named ones in every run, so the opening would have to draw them as well. Matching Slay the Spire's relic share would take pools of about 20 to 150, approaching the size of Slay the Spire's own 130. The half-of-runs bar is the smallest pool at which a relic cannot be counted on.

## What these numbers cannot say

- **How a person plays.** Our runs take the expert's route. Slay the Spire's take each fork at random. Its leanest and richest routes run from 86% / 52% / 45% to 96% / 71% / 56% (Ironclad). A player who skips shops or takes every hard fight moves our numbers by a few points. That cannot close gaps of 2 to 4 times.
- **Help to finish the run.** Our runs were helped to the end: a player who would have died came back at 30% health, and a fight still going at turn 60 counted as won. Act 1's offers match an unhelped player's within 0.3 cards in every build checked. On Her Mark and The Last Train, a healthier player spends more days off at the shop. Brought back at full health instead, The Last Train shows 5.5 more cards a run (85% of its pool, not 82%), and Her Mark about 2 more.
- **What Slay the Spire's count leaves out.** It leaves out Neow, events, potions and relics that add card rewards. One more reward an act raises its chances by 2-3 points. Our counts include The King Below's opening and Bench and Her Mark's optional-step rewards.
- **Whether a card shown is one the player wants.** These numbers count cards shown, not cards taken.
- **No published figures.** Nobody has published how many fights, elites and shops a Slay the Spire run has. Those counts come from its map generator.
- **How the pool sizes were worked out.** They assume the offers per run stay as they are and every card of a rarity is drawn evenly. Rare pity, which Her Mark and the lane have, bends that a little.
- **Sample size.** With 300 runs, a rarity's chance is good to about 1 point and one card's chance to about 3 points.

## How it was checked

- **Pools:** counted again from each game's content files, without the game's loader. They all match.
- **Offers per run:** worked out by hand from each game's map or calendar and its reward rules (core rewards.ts, economy.ts and fence.ts). They match the tool within 0.1 card a run in every build. For example, The King Below has 3 acts of 6 rows plus a boss. Its offers are 8.0 fights × 3, 1.0 hard fight × 3, 2 bosses × 3 rares, the opening's 3, 4.05 trader visits × 3 and 0.9 Benches × 3, which is 51.0 (the tool counted 50.9).
- **New seeds:** Mothlight (played) and Everybody Back In (trunk) over 300 runs, and The King Below (trunk) over 150, each come within 1 point of the first measurement. Rerunning the same seeds gives the same offers.
- **Slay the Spire:** every rule was read again against the code port, and the pools match its table and both wikis. The simulation matches the closed form within 1.3 points everywhere.
- **Counted alike:** an offer, a whole run (the last boss pays nothing), starter cards left out, and a shop's stock counted once a visit. **Not alike:** The King Below's opening and Bench are counted here, while Slay the Spire's Neow is not. Everybody Back In is one act. The two games use different routes.

**Corrections to the two reports:**
- Our-games report: the reward code is not the same file in every checkout. The trunk's core changed at 15:57, after its runs were taken. That changes no offer here: the trunk replays its measured runs offer for offer (30 of 30, 20 of 20 and 10 of 10 seeds).
- Our-games report: its pools "to match" count fixed slots as random and aim at the Ironclad. The smallest pools are above (The King Below 13 uncommons and 12 rares, not 17 and 15).
- Slay the Spire report: relics and the all-card overlap between two runs were missing. Both are added here from the same code.

Files: the checks and their outputs are in `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/pool-seen/` (`chk_*.py`, `chk-relics.ts`, `chk-batch.sh`, `results/chk-*.json`, `check.notes.md`).
