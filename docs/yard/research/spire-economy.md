# The numbers and pacing of the reference deckbuilders

Research brief for HYPERDRAFT YARD, 2026-12-02. Tags: **[S]** sourced (URL inline), **[I]** inferred from sourced numbers, **[J]** my judgment. "StS" is Slay the Spire 1 unless marked StS2. Notes: `docs/yard/research/notes/spire-economy.notes.md`.

## Findings

### 1. The turn economy is the same in all three games

StS gives 3 energy, draws 5 cards a turn and caps the hand at 10 (https://slaythespire.wiki.gg/wiki/Mechanics). Monster Train gives 3 ember, draws 5 and caps the hand at 10 (https://monster-train.fandom.com/wiki/Ember, https://monster-train.fandom.com/wiki/Battle). Griftlands gives 3 actions and draws 5 (https://griftlands.fandom.com/wiki/Negotiation) [S].

### 2. Starting state

- StS Ironclad: 80 HP, Burning Blood (heal 6 after each combat), and a deck of 5 Strike, 4 Defend and 1 Bash. The class pool is 20 common, 36 uncommon and 16 rare (https://slaythespire.wiki.gg/wiki/Ironclad). Silent: 70 HP, 12 cards, a pool of 19/33/19 (https://slaythespire.wiki.gg/wiki/The_Silent). Starting gold is 99 (https://slaythespire.wiki.gg/wiki/Gold) [S].
- Monster Train at Covenant 0: 15 cards (champion, 5 + 5 clan starters, 4 Train Stewards) (https://monster-train.fandom.com/wiki/Starter_Deck). The Pyre starts at 80 HP, gains 30 per major boss to a cap of 140, and keeps its damage between fights (https://monster-train.fandom.com/wiki/Pyre). Starting gold is 50 [S].
- Griftlands: two separate decks of about 10 cards, one for battle and one for negotiation, capped at 50 (https://griftlands.fandom.com/wiki/Cards). Resolve, the negotiation HP, carries between negotiations [S].

### 3. Card output per energy (Ironclad)

Effects and costs are from each card's wiki page (e.g. https://slaythespire.wiki.gg/wiki/Twin_Strike; the infobox has a Cost field). The costs agree with the community reimplementation sts_lightspeed (`include/constants/Cards.h`, https://github.com/gamerpuppy/sts_lightspeed) [S].

| Card | Rarity | Cost | Base → upgraded | Per energy |
|---|---|---|---|---|
| Strike / Defend | starter | 1 | 6 dmg / 5 block | 6 / 5 |
| Twin Strike | common | 1 | 5×2 → 7×2 | 10 → 14 |
| Pommel Strike | common | 1 | 9 + draw 1 → 10 + draw 2 | 9 + draw |
| Wild Strike | common | 1 | 12 → 17, adds a Wound | 12 − junk |
| Shrug It Off | common | 1 | 8 block + draw → 11 | 8 + draw |
| Heavy Blade | common | 2 | 14, Strength ×3 | 7 + scaling |
| Hemokinesis | uncommon | 1 | 15, lose 2 HP | 15 − HP |
| Bludgeon | rare | 3 | 32 | ~10.7 |

The ladder [I]: starters pay 5–6 per energy. Commons pay 8–12, or 6–9 plus a rider (draw, debuff, scaling). A high rate comes with a drawback. An upgrade usually adds 30–60% to the main number: Strike +50%, Defend +60%, Twin Strike and Wild Strike +40%, Shrug It Off +38%, Hemokinesis +33%, Bludgeon +31%. Pommel Strike gains only 11% but draws one more card, and Heavy Blade's upgrade adds only Strength scaling.

### 4. Enemy HP and damage by act

HP is the base (Ascension 0) value from sts_lightspeed `include/constants/MonsterIds.h`. Every wiki spot check agrees: Jaw Worm, Gremlin Nob, The Champ, Time Eater, Orb Walker and Writhing Mass (e.g. https://slaythespire.wiki.gg/wiki/Gremlin_Nob, https://slaythespire.wiki.gg/wiki/The_Champ) [S]. Encounter totals add the midpoint HP of each encounter's monsters, using the compositions in sts_lightspeed `src/combat/MonsterGroup.cpp` and the pools and weights in `include/constants/MonsterEncounters.h` [I].

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Normal, sample monsters | Jaw Worm 40–44 and Cultist 48–54 (both easy pool), Large Slime 64–70 | Shelled Parasite 68–72, Chosen 95–99, Snecko 114–120 | Orb Walker 90–96, 3 Darklings at 48–56, Writhing Mass 160, Spire Growth 170, The Maw 300 |
| Normal encounter total, easy pool | 26–51, mean 40 | 70–97, mean 87 | 93–156, mean 120 |
| Normal encounter total, hard pool | 40–73, weighted mean 54 | 60–153, weighted mean 113 | 94–300, mean 165 |
| Elite | Nob 82–86, Lagavulin 109–111, 3 Sentries at 38–42 (encounters 84–120) | Gremlin Leader 140–148 plus 2 gremlins, Book of Stabbing 160–164, 3 Slavers (encounters 153–178) | Nemesis 185, Reptomancer 180–190 plus 2 Daggers, Giant Head 500 |
| Boss | 140, 240, 250 | 282, 300, 420 | 250+250, 456, 300+300 |
| Sample hits | Jaw Worm 11, Nob 14 | Champ 16, 10×2 | Orb Walker 10–15 (+3 Str/turn), Time Eater 26, Writhing Mass 32 |

The totals understate a few fights: Spheric Guardian's 20 HP (Act 2 easy pool, left out of that row) sits behind 40 starting Block, the Large Slime splits into two Medium Slimes, and Transient (999 HP, Act 3 hard pool) is a survive-the-timer fight left out of the Act 3 range.

[I]: from Act 1 to Act 2, normal-encounter HP roughly doubles and elite HP grows about 1.6×. From Act 2 to Act 3 both grow about 1.3–1.5× (Giant Head aside). Boss HP grows about 1.6× per act. Single hits grow from about 11 to 25–30. A starting deck putting 2 of 3 energy into Strikes deals about 12 a turn, so an Act 1 easy-pool fight takes about 3–4 turns, a hard-pool fight 4–6 and an elite 7–10.

### 5. Map and encounter mix

- An act is 15 floors plus a boss (https://slaythespire.wiki.gg/wiki/Map_Generation), with bosses on floors 16, 33 and 50 (Bazzaz & Cooper, FDG '25, https://arxiv.org/html/2504.03918v1). Floor 1 is a monster, floor 9 a chest, and floor 15, the floor before the boss, a rest site (Map_Generation; https://slaythespire.wiki.gg/wiki/Map_Locations) [S].
- Nominal room odds: sts_lightspeed `src/game/Map.cpp` sets shop 5%, rest 12%, elite 8% (×1.6 = 12.8% at Ascension 1+) and unknown (?) 22%, and fills the rest with monsters, nominally 53%. The wiki's Map Generation page gives the same 53/8/12/5/22 table and "about 60% more" elites from Ascension 1 (also https://slay-the-spire.fandom.com/wiki/Ascension) [S].
- Realized shares are different [I]. The code takes those percentages of a node count that includes the fixed floors 1, 9 and 15, and a room that breaks a placement rule (no elite or rest on floors 1–5, no rest on floor 14, no shop, elite or rest right after one of the same kind, no two sibling rooms of the same kind) becomes a monster. Running that generator over 20,000 seeds gives these shares of the free floors: monster 47%, unknown 25%, rest 13%, elite 9% (15% at Ascension 1+) and shop 6%. An unknown room is not always an event: the first one is a monster 10% of the time, a shop 3% and a chest 2% (Bazzaz & Cooper) [S].
- The first 3 fights of Act 1, and the first 2 of later acts, draw from an easy pool (Map_Locations) [S].
- Per path per act [I], from the same simulation with a uniformly random path: 6.7 monster rooms plus the unknown rooms that turn into fights (about 7 hallway fights), 1.1 elites (1.7 at Ascension 1+), 3 unknown rooms (about 2.5 events), 2.5 rest sites, 0.7 shops (up to 2 on a path that seeks them), 1 chest and the boss. Per run that is about 22 hallway fights, 3–5 elites, 3 bosses, 7 rests and 2–3 shops: about 3–4 rest-or-shop stops per act.

### 6. Rewards, healing, relics

- A card reward offers 3 different cards; the player picks one or skips. Rarity is 60/37/3 (common/uncommon/rare) after normal fights, 50/40/10 after elites, and all rare after bosses. A pity offset starts at −5% rare, gains 1% per common rolled, caps at +40%, and resets on a rare. Rewards come upgraded 0% of the time in Act 1, 25% in Act 2 and 50% in Act 3, commons and uncommons only (https://slay-the-spire.fandom.com/wiki/Card_Rewards via the MediaWiki API; https://slaythespire.wiki.gg/wiki/Cards) [S].
- Gold: 10–20 from a normal fight, 25–35 from an elite, 95–105 from a boss (Gold page). The Act 3 boss gives nothing (Map_Locations) [S]. A potion drops 40% of the time, −10 after a drop and +10 after a miss (https://slaythespire.wiki.gg/wiki/Potion) [S].
- Resting heals 30% of max HP; the alternative is upgrading one card. Beating a boss heals 100% of missing HP at Ascension 0 and 75% from Ascension 5 (Map_Locations; Ascension page) [S].
- Relics: one per elite, one per chest, and a choice of 3 boss relics after Acts 1 and 2. Rarity runs 50/33/17 (https://slay-the-spire.fandom.com/wiki/Relics) [S]. My count of that page's table: 36 common, 36 uncommon, 34 rare, 30 boss, 20 shop, 18 event and 4 starter, about 178, plus 1 special [S/I]. A run on a random path collects about 12–16 relics by the end of Act 3 [I]. One strong player's winning runs held more: 20–21 on average, falling to 15–18 at the top Ascensions (Kwan's Qualms, §8) [S]. A run also passes over about 10–15 in shops and boss picks, so it sees about 25–35 [I].

### 7. Shops

- StS stock: 5 class cards (one at 50% off), 2 colorless, 3 relics, 3 potions, and a removal. Prices: common 45–55, uncommon 68–83, rare 135–165. Relics 143–158, 238–263 and 285–315 by rarity. Removal costs 75 and rises 25 per use (https://slaythespire.wiki.gg/wiki/Shop) [S].
- Gold per act [I]: about 7.5 × 15 + 30 + 100 ≈ 240 before events. One shop buys a removal and one or two cards, or one relic.
- Monster Train: removal 50, 75, 100, 150, 200, capped at 250. Upgrades cost 20 (common) or 80–100 (rare), and artifacts about 160–220 (**unverified**: the wiki itself marks that price "verify" and no second source was found). A run is 8 battles, with major bosses at battles 3, 6 and 8. Each battle rewards two 3-card drafts (https://monster-train.fandom.com/wiki/Merchants, https://monster-train.fandom.com/wiki/Rings) [S].

### 8. Run length, deck size, win rates

- StS over 18 million runs: the average win takes 64 minutes and the average loss 23. The overall win rate is 9% (https://foxrow.com/slay-the-spire-statistical-analysis). These runs are a subset of Mega Crit's public dump, which that page puts at 75 million+ runs (October 2018 to November 2020); Fox Row's later post and Bazzaz & Cooper say 77 million [S].
- First-run win rate is 9.6% (10,426 of 119,492), against 9.3% for all Ascension 0 runs at any experience level (https://foxrow.com/slay-the-spire-first-run-winrate). "First run" counts accounts, not people [S].
- Mega Crit's own figures: StS1 is 9% at Ascension 0 and 3% at Ascension 20. StS2 is 16% at Ascension 0 and about 17% at Ascension 10, and 25% overall across 240 million runs (https://megacrit.com/news/2026-5-22-neowsletter-issue-22/) [S].
- One player's 253-hour climb to Ascension 20 averaged 24–25 cards in winning decks (about 20 at Ascension 20), with 35–50% of them upgraded (https://www.kwansqualms.com/qualms/2025/2/19/sts). This is a single player. I found no large-sample final deck size [S].
- StS2 skip rate, from a third party: about 5% after the first fight, rising to 16–22% by the sixth Act 1 reward (https://gamerofpassion.com/slay-the-spire-2-card-win-rates/, 1.15 million runs) [S].
- [I]: a StS run gives about 28 card rewards, so about 84 cards offered. Under Spire's rarity odds and pity offset that is about 46 commons, 29 uncommons and 9 rares (simulated).

### 9. What the developers said about metrics

From the transcript of the GDC 2019 talk (https://www.youtube.com/watch?v=7rqfbvnO_H0, GDC Vault https://www.gdcvault.com/play/1025731/) [S]:

- Balance means "every card should have its place", "reasonable to take a certain percentage of the time". It does not mean equal power.
- Avoid content that is "too powerful and also too easy to set up". An overpowered combo is acceptable when "rare and difficult to pull off".
- Data lies. Madness appeared in winning decks out of proportion to its power because players got it from a late Act 3 event. Two "super play testers" dominated the blind averages.
- The game was balanced around the base difficulty, with metrics sliced by Ascension.
- Slow, grindy optimal lines, such as farming healing, were what "we wanted to nuke the hardest".
- The intent system went through "probably ten different versions". Random movesets felt too random, and players could not tell how much block they needed.

A 2018 interview names the two key metrics (https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder). One is pick rate when offered; too low means "basically not a card in our game". The other is presence in winning decks; too high means overpowered. The team also tracked how much damage players holding a given card took, on average, from each enemy. The article gives no numeric threshold [S].

Monster Train tracked pick rates, win rates by clan pair, and "median amount of player health lost on a certain battle" (https://filmstories.co.uk/gaming/monster-train-literally-a-train-full-of-monsters/) [S].

**Neither studio published a numeric band in any source I found.** A third-party StS2 analysis compares each card with the average card of its rarity at the same floor, character, Ascension and game version, which removes the Madness timing confound. It covers Act 1 picks at Ascension 0–10 only. Most commons and uncommons sit about 2–6 points from that average, in either direction: 25 of the 55 cards in its per-character best-and-worst tables are negative. Noise is about ±1 point for commons and ±3 for rares (gamerofpassion, above) [S].

### 10. Griftlands as the lead analog

Each quest shows 1–5 stars of difficulty and a focus of combat, negotiation or both. Sal often picks one of three quest givers. Rewards are shills plus one of: an upgrade, a removal, 20 health or 10 resolve, an item, or a choice of 3 grafts. A failed quest pays nothing (https://griftlands.fandom.com/wiki/Quests) [S].

## What this means for YARD

1. **3 energy, draw 5, hand cap 10** [J, §1]. All three games converge on it, so drinks add energy above a baseline players already know.
2. **Symbols cost 0 energy** [J, §1 and §3]. With 3 energy and 5 mostly 1-cost cards, about 2 cards a turn go unplayed, and a case can run on those. An Act 1 case should need 1.5–2 symbols per expected turn. The owner's maid case needs 6 over 3–4 turns, which matches an Act 1 easy-pool fight; hard-pool fights run 4–6 turns (§4) [I].
3. **Start with 10 cards, about 70 HP, 99 gold, no innate heal** [J, §2]. Use 4 Jab (6 damage), 4 Cover (5 block), 1 two-cost signature card and 1 utility card. Every symbol appears at least once.
4. **Card ladder** [J, §3]. Starter 5–6 per energy. Common 8–12, or 6–9 plus a rider. Uncommon 12–15 with a drawback. An upgrade adds 30–50% to the main number, or less plus a rider. The harness should flag any card outside its rarity band that has no declared drawback.
5. **Enemy budget** [I, §4]:

   | | Act 1 | Act 2 | Act 3 |
   |---|---|---|---|
   | Normal, total HP | 25–50 easy, 40–75 later | 70–155 | 95–170, rare outliers to 300 |
   | Elite | 85–120 | 150–180 | 185–230, one outlier at 500 |
   | Boss | 140–250 | 280–420 | 450–600 |
   | Single hit | 6–14 | 12–20 | 15–30 |

   Count enemies that keep arriving against this budget. Then lower it by the share of cards spent on symbols, which only simulation can measure [J].
6. **13 slots per act** [I, §5 and §8]. Nine are encounters: 6 regular (the first 3 in Act 1 easy), 2 elites and the boss. Four are the owner's actions, which matches Spire's 3–4 rests and shops per act. At 2–2.5 minutes for each of about 27 encounters, a win spends 55–68 minutes in encounters, plus the owner's 12 actions, against StS's 64. Offer 3 leads a day with Griftlands-style hints. Author 14 encounters for Act 1, 11 for Act 2 and 10 for Act 3, plus 8–10 random [J].
7. **Copy StS's reward economy, then tune** [J, §6 and §7]. One of 3 cards, always skippable, with a little gold for a skip as in Monster Train. Use Spire's rarity table and pity offset, and upgraded rewards at 0/25/50% by act. Gold 10–20 / 25–35 / about 100. Cards cost 50 / 75 / 150 and relics 150 / 250 / 300; removal costs 75 plus 25 per use. A shop costs a slot, so simulation should confirm the first shop is worth one, with about 200 gold, after 4–5 encounters.
8. **Healing** [J, §6]. Rest heals 30%. Between acts, restore 75% of missing HP, so Act 1 and 2 damage still matters. Target median HP lost as a share of max HP: 0–8% in a normal encounter, 15–25% in an elite, 25–40% against a boss. These targets are mine; no source publishes per-encounter loss.
9. **Pool sizes** [I/J, §2, §6 and §8]. 90–100 cards: 10 starters, about 25 common, 45 uncommon and 20 rare (Ironclad's 28/50/22). Spread them as 4–5 archetypes of 10–12 cards plus about 35 staples. Under Spire's reward odds (§8) each common is offered about 1.8 times a run, each uncommon 0.6 and each rare 0.5 [I]. Relics: 50–60 at 50/33/17, because a run sees about 25–35 relics and a pool of 30 would show nearly all of it every run.
10. **Difficulty as per-act survival** [I, §8]. A 25% win rate for first-time players is 2.5× StS1's first-run rate. Target survival through Act 1 of about 80%, through Act 2 57% and through Act 3 55%, which multiplies to 25%. Add Ascension-style tiers and slice every metric by tier.
11. **Harness metrics and flags** [J, §9]. Log per card: offers, picks, floor-matched win delta and archetype. Log per encounter: median HP lost, turns, and share of deaths. These bands are my proposal, not any studio's:
    - Pick rate above 80% under every archetype-forced bot policy: the owner's "100% pick".
    - Pick rate below 10% everywhere.
    - Floor-matched win delta beyond ±5 points. In the StS2 data most commons and uncommons already sit 2–6 points from their rarity's average (§9), so this flag will catch the tail of ordinary cards. Treat it as a reason to review the card, not a verdict.

    Weight results per policy so no "super tester" dominates. At a 25% base rate, a ±5-point interval at 95% needs about 300 runs that took the card. With the offer rates in recommendation 9 and a 25% pick rate, that is about 650 bot runs per tier for a common, about 1,900 for an uncommon and 1,600–2,600 for a rare (pick rate 40% down to 25%). Plan on 2,000–3,000 bot runs per tier [I]. This also explains why HYPERDRAFT's samples could not resolve deltas under 15 points.
12. **Forbid grind loops** [J, §9]. Endless spawns plus any on-kill payout is the farming line Mega Crit "nuked the hardest". Tier 0 should fail any encounter where stalling the case raises the expected reward.
13. **Telegraphed intents** [S, §9]. Random movesets were tried and dropped as too random, which supports the maintainer's decision to use intents.

## Risks and unknowns

- **No studio threshold is public.** The bands in recommendation 11 need calibrating on YARD's own bot data.
- **Room odds come from sts_lightspeed and the wiki**, and neither is official. The two agree on the base table, and the realized shares in §5 come from running sts_lightspeed's generator, not from Mega Crit's game. The kosgames fan guide (https://kosgames.com/slay-the-spire-map-generation-guide-26769/) agrees on the base 8% elite and 53% monster but says Ascension 1 raises elites to 16% and lowers monsters to 45%. The code's ×1.6 gives 12.8%, which matches the wiki's "about 60% more", so the guide's 16% looks wrong.
- **The win-rate data are proxies.** "First run" counts accounts, and Fox Row says first runs offer fewer card options. The dump ends in 2020.
- **Not found:** StS1 skip rates, per-encounter damage taken (both studios tracked it and neither published it), a large-sample final deck size, and a reliable Monster Train run length or win rate.
- **Dual-use cards break Spire's damage math.** Every card spent on symbols is damage not dealt, so the HP in §4 overstates what a noir deck can kill.
- **Drinks move the energy baseline.** Common drinks shift the card ladder.
- **"Competent first-time player"** has no external calibration. StS1's 9.6% is the only human first-run baseline I found.

## Verification

An independent check, 2026-12-02, that opened each cited source again. Wikis were read as raw wikitext (wiki.gg `action=raw`, fandom MediaWiki API). The GDC transcript was re-pulled from YouTube's captions, and the GDC Vault page confirms the talk ("'Slay the Spire': Metrics Driven Design and Balance", Anthony Giovannetti, GDC 2019). sts_lightspeed files came from `master` on GitHub.

Confirmed as written:

- **GDC 2019 talk (claim 1).** Every quote is in the transcript: "every card should have its place", "reasonable to take a certain percentage of the time", "too powerful and also too easy to set up", "rare and difficult to pull off", Madness from "an event that happened late in the third act", two "super play testers", balancing around base difficulty with metrics sorted by Ascension, farmable healing as what "we wanted to nuke the hardest", and "probably ten different versions" of intents. The grind and intent remarks come from the audience Q&A. The talk gives no numeric pick or win band.
- **Game Developer, 2018 (claim 2).** The two metrics, the "basically not a card in our game" quote and the damage-taken metric are there, and the article gives no threshold. The damage metric is per card per enemy; the wording in §9 now says so.
- **Fox Row (claim 3).** 9.6% = 10,426 of 119,492, the 18,209,495-run subset, the 9% overall rate and the 64- and 23-minute averages all match. 9.3% is the rate for all Ascension 0 runs, not first runs; §8 now says so. The dump size is "75 million+" on the analysis page and "77 million+" on the first-run page; §8 gives both.
- **Neowsletter 22 (claim 4).** 240 million runs, 60.5 million wins, 25% overall, StS2 Ascension 0 16% against StS1 9%, StS2 Ascension 10 about 17% against StS1 Ascension 20 3%: all exact.
- **Card rewards (claim 5).** The fandom Card Rewards page and wiki.gg Cards page give 60/37/3, 50/40/10, all-rare boss rewards, an offset from −5% rising 1% per common to +40% and resetting on a rare, and upgrades at 0/25/50% for commons and uncommons only.
- **Gold and shop (claim 6).** 99 starting gold, 10–20 / 25–35 / 95–105, cards 45–55 / 68–83 / 135–165, relics 143–158 / 238–263 / 285–315, and removal 75 plus 25 per use all match the Gold and Merchant pages.
- **Room constants (claim 7).** Map.cpp has 0.05 / 0.12 / 0.22 / 0.08 and ×1.6 at Ascension 1+, and fixes floor 1 to monsters, floor 9 to chests and floor 15 to rest sites.
- **Monster HP (claim 8).** Every value named in §4 matches MonsterIds.h, and the wiki pages for Jaw Worm, Gremlin Nob, The Champ, Time Eater, Orb Walker and Writhing Mass match on HP and on the sample hits (11, 14, 16, 10×2, 26, 10/15, 32).
- **Other checks.** Energy, draw and hand cap for all three games. Ironclad 80 HP, Burning Blood 6, 5/4/1 deck and a 20/36/16 pool. Silent 70 HP, 12 cards and a 19/33/19 pool. Every number in the card table. Potion 40% ±10. Rest 30%, boss heal 100% then 75% from Ascension 5, the empty Act 3 boss reward. Relic odds 50/33/17 and my recount of the relic table (178 plus 1 special). The Monster Train Pyre, gold, starter deck, removal, upgrade and battle facts. Griftlands negotiation, decks and quest rewards. Kwan's Qualms (253 hours, 24–25 cards, 20 at Ascension 20, 35–50% upgraded). The gamerofpassion sample (1,146,495 runs), skip rates and noise. The Film Stories quotes from Shiny Shoe's Mark Cooke (April 2020). Bazzaz & Cooper's boss floors and first-unknown-room odds.

Corrected:

- **Claim 8's ranges were drawn from a subset.** "Act 1 normals 40–54" used two easy-pool monsters; the Large Slimes in the hard pool have 64–70. "Act 3 normals 90–160" left out Spire Growth (170) and The Maw (300). §4 now adds encounter totals per pool and act, computed from sts_lightspeed's encounter tables. Recommendation 5's budget moved from 40–55 / 80–120 / 150–200 for normals to 25–50 (easy) and 40–75 / 70–155 / 95–170, and from 140–170 / 180–250 to 150–180 / 185–230 for Act 2 and 3 elites. The growth inference and the Act 1 turn counts changed to match, and recommendation 2 now says the maid case matches an easy-pool fight.
- **Claim 7: "monster about 53%" is nominal, not realized.** The code takes the percentages of a count that includes the fixed floors, and rooms that break a placement rule become monsters. Over 20,000 simulated maps, monsters are 47% of free floors, unknown rooms 25%, rests 13%, elites 9% (15% at Ascension 1+) and shops 6%. The 22% is unknown (?) rooms, and some of those become fights, shops or chests. The per-path counts in §5 held up under the simulation (shops 0.7 a path, not 1), so recommendation 6's slot count stands.
- **"The wiki publishes no base odds" was wrong.** wiki.gg's Map Generation page has the 53/8/12/5/22 table.
- **The kosgames guide disagrees with the code; it does not agree with it.** It says elites go from 8% to 16% at Ascension 1, but ×1.6 gives 12.8%. The Risks bullet now says so.
- **"The wiki shows costs only as icons" was wrong.** Each card page's infobox has a Cost field, and it agrees with sts_lightspeed.
- **Upgrade size.** "15–40%" did not fit the cited cards: Strike +50%, Defend +60%, Wild Strike +42%. §3 now says 30–60%, and recommendation 4 says 30–50%, or less plus a rider.
- **The StS2 card-value band has no sign.** gamerofpassion says commons and uncommons sit "between about 2% and 6%" as a gap; 25 of the 55 cards in its tables are negative, so "+2 to +6" misread it. §9 is fixed, and recommendation 11 now warns that a ±5 flag will catch ordinary cards.
- **Relics owned.** A random-path estimate of 12–16 is below the only measured figure, one player's 20–21 average (15–18 at top Ascensions). §6 cites both, and a run now sees 25–35 relics, not 25–30. The relic pool in recommendation 9 stays at 50–60.
- **Offers per card.** "Each card is offered about once a run" hid a fourfold spread. A simulation of Spire's reward odds with a 25/45/20 pool gives 1.8 offers per common per run, 0.6 per uncommon and 0.5 per rare. Recommendation 11's sample size rose from 1,000–1,500 to 2,000–3,000 bot runs per tier.
- **Run-length arithmetic.** 27 encounters at 2–2.5 minutes is 54–68 minutes, not 60–75; recommendation 6 is fixed.

Unverified:

- Monster Train artifact prices of 160–220: the wiki flags them "verify" and I found no second source.
- The realized room shares, per-path counts, encounter totals and offer rates are my computations from sts_lightspeed's code and Spire's published odds. They are as good as that reimplementation and have not been checked against Mega Crit's run data.
