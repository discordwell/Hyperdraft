# Bold builds: how deckbuilders multiply damage, spike, grow their enemies and size their summons

Research for the Hard-first retune (BRIEF 5.8, 5.10, 5.11), 2026-12-06. Research only: nothing in the game changed. The owner asked to look at Slay the Spire and other roguelike deckbuilders for (a) damage systems that multiply, (b) cards that spike a deck's power, as Demon Form does, (c) enemy growth across acts, and (d) summoners and their summons. Two more questions are covered: (e) how far the top difficulty sits from the base game in raw numbers, and (f) snowballing and luck. Section 12 says what this game should take.

**Revised 2026-12-06, 19:00**, after three things landed while this note was being written:
- the owner's summons correction (BRIEF 5.13; commit 5b18dbed): counts, not stat lines. Sections 0, 1(d), 11 and 12.5 now follow it.
- the owner's late notes (BRIEF 5.14, `owner-late-notes.md`): full or near-full heal between acts, optional steps that always pay, and rarity. New sections 12.8 and 12.9; 12.4 updated.
- the damage census (commit 2c7d6248, `tune-damage-census.notes.md`). Its measurements replace several of my estimates in sections 11, 12.2 and 12.7.

**Labels.** Every claim carries one:
- **[known]**: from my own knowledge, not opened in this run. Numbers marked this way are from memory and may be off by a little.
- **[checked]**: read this run on a page listed below.
- **[repo]**: from `docs/yard/research`, whose authors verified it against sources, or read from this repo's code.
- **[derived]**: my arithmetic on labelled inputs.
- **[guess]**: my judgment, or a memory I am not sure of.

**Pages opened** (five requests; none refused):
- slaythespire.wiki.gg `Ascension` and `Corrupt_Heart` (raw wikitext)
- monster-train.fandom.com `Covenant` (a redirect) and `Covenant_Ranks` (MediaWiki API)
- balatrowiki.org `Blinds_and_Antes` (raw)

**Repo sources:**
- `docs/yard/research/gap-spire-run-data-act-and-fight-loss.md` (Spire's run dump, counted)
- `spire-economy.md`, `card-craft.md` and `dual-use-systems.md`
- this tree's cards (`yard/packages/content-noir/src/cards/*.ts`) and rule book (`docs/yard/noir/bible/01-mechanics.md`)
- the owner-played build's enemies (`git show 17a6f39b:yard/packages/content-noir/src/act{1,2,3}/…`)

## 0. The short answer

1. **Spire multiplies four axes and gives each its own cards.** A hit is (base + Strength) × 1.5 if the target is Vulnerable × 0.75 if the attacker is Weak. Damage per turn is that times hits per card, times cards per turn, times targets. Poison is a second, separate engine: n stacks deal n(n+1)/2 over time, Catalyst doubles or triples the stacks, and Envenom turns hits into stacks. [known] This game already has the same formula: Grit is Strength, Exposed is Vulnerable, Shaken is Weak and Bleeding is Poison (rules 65, 73–77) [repo]. What it lacks are the cards that grow each axis every turn or multiply it: no Demon Form, no Limit Break, no Catalyst, no Noxious Fumes, no Envenom. [repo, derived]
2. **Spire's spike cards cost a turn, not a condition.** Demon Form is 3 energy for +2 Strength every turn, with no other requirement. Its only condition is that the fight lasts long enough. Strong players take it for elites and bosses. [known] This game's growth cards (Mean Drunk, Bad Temper, the Lead Pipe relic) are capped and conditional [repo]. That is the opposite of the owner's ask. The census measured the result: every line's damage ceiling is flat, and Grit is not a plan for any of them [repo: `tune-damage-census.notes.md`].
3. **Spire puts its limits on enemies, not on cards.** The Heart's Invincible caps the HP it can lose in a turn at 300 (200 on A19+). Beat of Death costs 1 HP (2 on A19+) per card played. Its Buff adds +10 and then +50 Strength on a clock. [checked] Time Eater ends your turn after 12 cards, Awakened One gains Strength from your powers, and Gremlin Nob from your Skills [known]. Cards scale without end, and specific enemies answer specific axes. Mega Crit tolerates true infinites but keeps them rare [repo].
4. **Spire's enemies grow 2–3× from Act 1 to Act 3.**
   - Normal encounter HP: about 54 → 113 → 165. Elites: about 105 → 165 → 205, with Giant Head at 500 as the outlier. Bosses: about 210 → 334 → 520, then the Heart at 750. Single hits: about 12 → 18 → 27. [repo, derived]
   - Act 3 enemies also gain Strength every turn [known].
   - The owner-played build grows its ordinary people about 1.3–1.5×, its elites 2.6× (Act 1 elites lean on summons) and its bosses 1.8× (2.3× counting Hale's Shadow) [repo, derived]. The bible's own budget is already Spire-shaped (rule book §3.3) [repo]. The build sits under it.
5. **Spire holds a summoner by the room, not by the summon.** Its summons are 7–18% of their summoner's HP, but a call can bring two (Gremlin Leader's Rally). What stays bounded is the room: at most three or four bodies, and the minions leave when the summoner falls. Spire's on-kill rewards skip minions, so summons cannot be farmed. [known] The owner's correction (BRIEF 5.13) asks for that same shape in this game's own terms: no rule on a summon's size, one person per call, and a head count that never runs away. Act 1 now has that [repo: 5b18dbed]. It still has no rule for what a summoner's fall does and no minion exclusion on kill rewards.
6. **The top tier sits close to the base game in raw numbers only where damage adds up.** Spire's A20 adds 4–7% to enemy HP and about 8–15% to their hits. Most of A20 is penalties [known, checked list]:
   - about 60% more elites
   - start at 90% HP, with a curse, and 5 less max HP
   - 75% heal after a boss
   - two bosses at the end of Act 3

   That takes the win rate from 9% to 3% and Act 1 deaths from 23% to 40% [repo]. Monster Train's Covenant 25 adds about +3,000 HP to the final boss across four ranks, along with extra enemies and junk [checked]. Balatro's top stakes quadruple the ante 8 target [checked]. Where damage multiplies, a big raw gap is a small gap in the game's own currency [derived].
7. **Snowballing is the norm, and the comeback tools are cheap and common.** Strong runs buy power with risk:
   - Spire: elites, burning elites, the Neow boss-relic swap
   - Balatro: skipping blinds for tags
   - Inscryption: the campfire's second boost
   - Across the Obelisk: corrupting a fight
   - Monster Train (DLC): pact shards

   Weak runs come back with removal, shops, events, boss relics, and hurt-to-power relics. Spire's Act 1 is where experience helps least: from under 5 hours to over 100, its death rate falls 4 points, and Acts 2–3 fall 18 [repo]. At A20, Act 1 holds 48% of all deaths [repo]. No game publishes how many top-player losses the first offers decide [guess: none found].
8. **Spire already does what BRIEF 5.14 asks of healing and rarity.** It heals to full between acts (75% of missing HP from A5), so each act's boss can take a deck near death [known]. This game's reward odds and rare pity (rules 123, 124) are Spire's own numbers [known, repo]. What Spire adds is what its rares are: Forms, multipliers and rule-changers, never bigger commons. A multiplier then makes a common the right pick once the engine is in (12.9).

## 1. Slay the Spire (the anchor)

### (a) Damage axes and how they multiply
- **The per-hit formula.** Start from the card's number. Add the attacker's Strength. Multiply by 1.5 if the target is Vulnerable (1.75 with Paper Phrog). Multiply by 0.75 if the attacker is Weak (0.6 with Paper Krane on enemies). Then Block absorbs. Wrath doubles damage dealt and taken; Divinity triples damage dealt. [known] This game's rule 65 is the same formula without stances [repo].
- **Hits per card:**
  - Twin Strike 5×2, Sword Boomerang 3×3, Pummel 2×4, all Strength-multiplied [known]
  - Whirlwind X×5 to all [known]
  - Heavy Blade counts Strength 3 or 5 times [repo: card-craft finding 1]
- **Strength sources** [known]:
  - Inflame +2 (uncommon power)
  - Spot Weakness +3 if the enemy intends to attack
  - Demon Form +2 a turn (rare)
  - Limit Break doubles your Strength (rare; no Exhaust when upgraded)
  - Rupture: Strength when you lose HP to your own cards
  - Brimstone (shop relic): +2 a turn for you, +1 for every enemy
- **Poison, the second engine** [known]:
  - Stacks deal n, then n−1, and so on: n(n+1)/2 over n turns.
  - Catalyst doubles the stacks (triples them upgraded; Exhaust).
  - Noxious Fumes adds 2 to every enemy each turn.
  - Envenom: every unblocked attack hit adds 1 stack, so multi-hits feed Poison.
  - Snecko Skull adds +1 per application.
  - The Specimen moves an enemy's Poison to another enemy when it dies.

  A Poison deck is quadratic in turns. The Poison page lists 10 cards and 3 relics [repo: card-craft finding 4].
- **Debuffs that pay damage** [known]:
  - Sadistic Nature (colorless rare power): 5 damage (7 upgraded) whenever you apply a debuff
  - Champion Belt: Vulnerable also applies Weak [repo]
- **Count engines** [known]:
  - A Thousand Cuts: 1 damage to all per card played
  - Kunai, Shuriken and Ornamental Fan: every 3 attacks
  - After Image, Finisher, Pen Nib (every 10th attack doubles)
- **Card multipliers** [known]: Echo Form (first card each turn twice), Burst (Skills twice), Double Tap (Attacks twice), Necronomicon.
- **Energy** [repo: card-craft finding 13; known]. Ten boss relics give +1 energy, each with its own drawback, which is +33% output per turn. Deva Form grows energy every turn.
- **What keeps a broken build fun:**
  - Infinites exist and are tolerated: Mega Crit's aim is to make going infinite "really rare", not impossible [repo]. A combo may stay when it is "rare and difficult to pull off" [repo: spire-economy §9].
  - The answers are enemies built to counter one axis [known], plus the Heart's limits [checked]:
    - Gremlin Nob gains Strength on Skills.
    - Awakened One gains Strength on Powers.
    - Time Eater ends your turn after 12 cards.
    - Nemesis turns intangible every other turn, which counters a single big hit; multi-hits get through.
    - Book of Stabbing adds a stab every turn, which punishes slow decks.
    - Transient leaves after a few turns, so a slow deck earns nothing.
    - The Heart: Invincible 300 (200 on A19+) caps burst. Beat of Death 1 (2) taxes card count and infinites. Its Buff every third turn from turn 4 adds +2 Strength each time, and the fourth and fifth add +10 and +50 Strength: a hard clock.
  - Ascension tightens the margins without capping cards (e).

### (b) Spikes and their setup cost
| Card or relic | Cost | What it does | Setup cost / condition |
|---|---|---|---|
| Demon Form (rare) [known] | 3 | +2 Strength (3 upgraded) at the start of every turn | one whole turn of energy; pays from about turn 3 |
| Limit Break (rare) [known] | 1 | double your Strength; Exhaust, none upgraded | needs Strength first |
| Catalyst (uncommon) [known] | 1 | double Poison (triple upgraded); Exhaust | needs Poison first |
| Noxious Fumes (uncommon) [known] | 1 | 2 Poison (3 upgraded) to all each turn | one card; pays more each turn |
| Envenom (rare) [known] | 2 | unblocked attack damage adds 1 Poison | multi-hit cards |
| Echo Form (rare) [known] | 3 | first card each turn is played twice; Ethereal (removed by upgrade) | must be played the turn drawn until upgraded |
| Deva Form (rare) [known] | 3 | energy each turn, growing by 1 each turn; Ethereal | as above |
| Biased Cognition (rare) [known] | 1 | +4 Focus now, −1 Focus each turn | a spike that decays |
| Corruption + Feel No Pain + Dark Embrace, Dead Branch [known] | — | Skills cost 0 and Exhaust; Block and draw per Exhaust | a rare combo, deliberately kept [repo] |
| Boss energy relics [repo] | — | +1 energy | each with a drawback |

- **The shape** [derived]. Each axis has a cheap linear source (Inflame, Deadly Poison), an every-turn grower at rare (Demon Form, Fumes at uncommon), and a multiplier that needs the base first (Limit Break, Catalyst).
- **Demon Form's arithmetic** [derived]. Played on turn 1, it first triggers at the start of turn 2. Over a 9-turn boss that is 2+4+…+16 = 72 Strength-turns. Each Strength-turn is one point on every hit that turn, so with 3 hits a turn that is about 216 extra damage. In a 3-turn hallway fight the same card gives 2+4 = 6 Strength-turns: about 18. Fight length is its only condition.

### (c) Enemy growth by act (Ascension 0)
| | Act 1 | Act 2 | Act 3 | Act 4 | Act 3 / Act 1 |
|---|---|---|---|---|---|
| Normal encounter HP, hard pool [repo] | 54 | 113 | 165 | — | 3.0× |
| Normal encounter HP, easy pool [repo] | 40 | 87 | 120 | — | 3.0× |
| Elites [repo, derived] | Nob 84, Lagavulin 110, 3 Sentries 120: about 105 | 153–178: about 165 | Nemesis 185, Reptomancer 185 + 2 Daggers (about 230): about 205; Giant Head 500 | — | 2.0× (2.9× with Giant Head) |
| Bosses [repo] | 140, 240, 250: about 210 | 282, 300, 420: about 334 | 500, 456, 600: about 520 | Heart 750 [checked] | 2.5× (Heart 3.6×) |
| Single hits [repo: spire-economy §4] | 6–14 (the big ones 11–14) | 12–20 | 15–30 (the big ones 25–30), plus Strength each turn | Echo 40 | about 2.2× at the top of the range |

- **Player damage per turn the fights imply** [derived from repo turns and HP].
  - Hallway fights: about 12–16 a turn in Act 1 (40–54 HP over 3.3 turns), 24 in Act 2 (113 over 4.7) and 38 in Act 3 (165 over 4.4).
  - Bosses: about 22, 38 and 58 a turn.
  - The Heart: at least 750 over about 6–8 turns, under a cap of 300 a turn.
  - So a winning deck's damage roughly triples across the run, and fast Heart kills take 4–5× Act 1's output.
- **What it costs the player** [repo]. A normal fight's median HP loss is 2.5% → 14% → 12% of max HP by act. The jump comes at Act 2, where the enemy curve outruns the deck. The deck catches up in Act 3.
- **How Spire plans for the bold build** [known]. Act 3 elites and bosses scale within the fight, so a slow deck dies. The Heart caps the burst so a broken deck still plays a real fight. Burning elites, which carry the Emerald Key, are a harder optional elite. Act 4 needs three keys, each costing a reward or a rest.

### (d) Summoners
| Summoner | HP | Summons | Summon HP | Ratio | At once | When the summoner falls |
|---|---|---|---|---|---|---|
| Gremlin Leader (Act 2 elite) [repo HP; rest known] | 140–148 | gremlins | 10–25 | 7–17% | about 3 | the gremlins flee |
| Reptomancer (Act 3 elite) [repo HP; rest known] | 180–190 | Daggers | 20–25 | about 12% | up to 4 | Daggers die |
| The Collector (Act 2 boss) [repo HP; rest known] | 282 | Torch Heads | 38–40 | about 14% | 2 | they die |
| Bronze Automaton (Act 2 boss) [repo HP; rest known] | 300 | Bronze Orbs | 52–58 | about 18% | 2 | they die |
| Slime Boss (Act 1) [known] | 140 | splits at half HP into 2 Large Slimes | each the boss's current HP | 50% (a split, not a summon) | 2 | — |

- **The Minion power** [known]. "Abandons combat without their leader" makes "kill the leader through the crowd" a real line.
- **Kill rewards skip minions** [known, moderate confidence]. Feed, Hand of Greed, Ritual Dagger and Lesson Learned do not trigger on minions, so you cannot farm a summoner.
- **Damage** [known]. A summon's hit is about half its leader's: a Dagger stabs for 9, and Reptomancer bites for about 30.
- **Count per call** [known, moderate confidence on the Ascension step]:
  - Gremlin Leader's Rally brings 2 gremlins, up to 3 on the board.
  - Reptomancer brings 1 Dagger a call (2 on A18+), up to 4.
  - The Collector replaces fallen Torch Heads, up to 2.
  - Bronze Automaton calls its 2 Orbs once.

  So Spire does let one call bring two, but only bodies of 7–18% each. A call's HP is 12–35% of the caller's, and the room's head count is capped. The owner's complaint (BRIEF 5.13, "one guy who was calling two dudes") was two bodies each the caller's equal. That is a call worth 100% of the caller, which Spire never does.
- **A call costs the caller its action** [known]. A summon intent replaces the leader's attack that turn, and Spire's callers hit lightly (Gremlin Leader's Stab 6×3). The owner's "the summons weaken their summoner" (BRIEF 5.13) describes the same trade: a caller is weak because its turns go to calling.
- **The weak caller and the strong called** [known]. Spire's nearest case is a support that makes its partner stronger, not a summon: the Mystic heals and buffs the Centurion, and the Act 4 Spear and Shield cover each other. The rule players learn is "kill the support first". That is the line the owner wants from a weak caller who brings a hard person.

### (e) Ascension 20 against Ascension 0
The modifiers, cumulative [checked]:

| Asc | Modifier |
|---|---|
| A1 | about 60% more elites |
| A2–A4 | normal enemies, elites and bosses deal more damage |
| A5 | heal 75% of missing HP after a boss |
| A6 | start at 90% HP |
| A7–A9 | normal enemies, elites and bosses have more HP and Block |
| A10 | Ascender's Bane curse |
| A11 | one fewer potion slot |
| A12 | upgraded cards half as often |
| A13 | bosses drop 25% less gold |
| A14 | −5 max HP (Ironclad), −4 (others) |
| A15 | worse events |
| A16 | shops +10% |
| A17–A19 | harder movesets |
| A20 | two bosses at the end of Act 3 |

Raw numbers, A0 → A20 [known unless marked]:

| Enemy | A0 → A20 |
|---|---|
| Jaw Worm | 40–44 → 42–46 HP; Chomp 11 → 12 |
| Cultist | 48–54 → 50–56 HP; Ritual 3 → 5 |
| Gremlin Nob | 82–86 → 85–90 HP; Rush 14 → 16; Enrage 2 → 3 |
| Lagavulin | 109–111 → 112–115 HP |
| Slime Boss | 140 → 150; Guardian 240 → 250; Hexaghost 250 → 264 |
| Champ | 420 → 440; Awakened One 300 → 320; Time Eater 456 → 480 |
| Corrupt Heart [checked] | 750 → 800 HP; Echo 40 → 45; Blood Shots 2×12 → 2×15; Beat of Death 1 → 2; Invincible 300 → 200 |

- **Net change** [derived]. Enemy HP rises 4–7%, hits 8–15%, and A17–19 add a few more statuses. Most of A20's difficulty is the penalties and the extra elites.
- **The heal between acts** [known]. Below A5, beating an act's boss heals you to full before the next act. From A5 it heals 75% of missing HP. That is the owner's BRIEF 5.14 ask ("heal fully or near-fully in between acts"), and it is why Spire can size each act's boss to take a deck near death: no HP from one act carries into the next. This game's rule 101 heals 75% of missing HP (rule 133: 50% on Hard). Spire's numbers argue for full on Regular and 75% on Hard.
- **Outcome** [repo]. The win rate falls from 9% to 3%. The Act 1 death rate goes from 23.4% to 40.5%, and Act 1's share of all deaths from 28% to 48%. A20 moves deaths earlier.
- **This game's Hard has the same shape** (rules 130–137) [repo]:
  - more elites
  - a junk card (Hangover, like Ascender's Bane)
  - less healing
  - waves one turn earlier
  - leads one day shorter
  - +1 on the largest step in Acts 2–3
  - +10% HP on elites and bosses

### (f) Snowballing and luck
- **Risk for power** [known]:
  - Elites give relics.
  - At A1+ the map has more of them, so a strong deck paths through more.
  - Burning elites.
  - Neow's choices at the start. One swaps the starting relic for a random boss relic, a high-variance pick strong players often take. Others trade max HP or a curse for a rare card or gold.
- **Comeback tools** [known]:
  - removal and shops
  - path choice: a weak deck avoids elites and heads for rests
  - events, potions
  - boss relics after Acts 1 and 2: a re-roll point
  - hurt-to-power relics: Red Skull (+3 Strength under half HP), Centennial Puzzle, Meat on the Bone, Lizard Tail
  - uncommon spikes (Inflame, Noxious Fumes, Catalyst) that a run without rares still finds
- **Skill against luck** [repo]. Experience moves Act 1 least: its death rate falls 4 points from under 5 hours to over 100, while Acts 2 and 3 fall 18. Act 1 outcomes are the least skill-sensitive, and at A20 they hold half of all deaths. Skip rates rise with skill: 4% on first runs, 21% at 100 hours and 19–44% by act at A20 [repo].
- **Top streaks** [guess]. Top players hold A20 win streaks of dozens of runs, with losses spread over Act 1 elites, Act 2 hallway packs and the Heart. I found no published split of their losses by first offers.

## 2. Monster Train

- **(a) Damage axes** [known unless marked]:
  - A unit's Attack is hit by Multistrike: each stack is one more attack per combat round.
  - Each unit fights on its floor every round as enemies climb three floors to the Pyre. So damage = Attack × attacks per round × rounds × units.
  - Attack grows from several sources:
    - Rage (Hellhorned): +2 Attack per stack, decaying [guess on the decay]
    - permanent unit upgrades bought from merchants (+Attack, +HP, Multistrike) [known]
    - on-kill growth (Slay)
    - Umbra's eaters, which permanently grow by eating Morsels [known]
  - Spell damage scales with Magic Power [known].
  - Clan pairing doubles the pool of combos [repo: card-craft finding 5].
  - **What keeps it fun:**
    - Broken builds (thousands of Attack, multistrike stacks) are the expected endgame [known].
    - The answers are enemy keywords that counter one axis [known]:
      - Damage Shield cancels one hit, so it counters a single huge hit.
      - Spikes punish many hits.
      - Purify removes debuffs.
      - Spellshield blocks one spell.
    - The final boss climbs the floors and keeps fighting, and the Pyre's damage carries over between battles [repo].
    - Covenant ranks raise the floor (e).
- **(b) Spikes** [known]. Your Champion is upgraded at fixed stops along one of three paths. It is a run-level Demon Form: every later battle is stronger. Merchant unit upgrades are permanent, and so are artifacts. The cost is gold and the stop you pass up.
- **(c) Enemy growth** [repo, checked]:
  - A run is 8 battles, with major bosses at battles 3, 6 and 8.
  - The Pyre starts at 80 HP and gains 30 per major boss, up to 140.
  - Covenant 1 alone adds +200 / +600 / +1,301 HP to the major bosses and +80 / +200 / +350 to the minor bosses. I read each triple as early / middle / late in the run [guess].
  - Base HP per ring: I could not open it [guess: enemy HP grows about tenfold or more from ring 1 to the final boss, because player damage grows about that much through multistrike and upgrades].
  - Each battle gives two 3-card drafts [repo], so power grows per battle much faster than in Spire.
- **(d) Summoners.** On your side, summons are tiny next to their summoner [known]: Morsels are a few HP and exist to be eaten, and imps are 1–2-HP bodies. On the enemy side the board has capacity limits per floor [known], which bound how many can stand at once. I do not know what happens to enemy summons when their summoner falls [guess].
- **(e) Covenant 25 against Covenant 0** [checked]:

  | Rank | Change |
  |---|---|
  | 1 | major bosses +1 Attack and +200 / +600 / +1,301 HP; minor bosses +80 / +200 / +350 HP; heavy enemies +15 / +20 / +30 HP; random starter cards |
  | 2 and 17 | Deadweight added to the starting deck |
  | 3 | major battles gain extra enemies |
  | 5 | minor battles gain extra enemies |
  | 4, 7, 19 | more Attack |
  | 6, 8, 13, 15 | extra starter copies |
  | 9 and 24 | the Pyre takes 20 damage at the start |
  | 10 | Emberdrain on the top floor |
  | 11, 16, 18 | merchant costs +20% (rerolls, purges, goods) |
  | 12 and 21 | major bosses +75 / +150 / +350 HP |
  | 14 and 22 | minor bosses +10 / +20 / +40 HP |
  | 20 | −1 capacity on the middle floor |
  | 23 | heavy enemies +5 / +10 / +30 HP |
  | 25 | the Seraph +1,000 HP |

  - **Net change** [derived]. The final boss gains 1,301 + 350 + 350 + 1,000 ≈ +3,000 HP, and the Pyre loses 40 HP. Both are far from the base in raw terms, because player damage multiplies.
  - **Unlocks** [checked]. Winning Covenant 25 unlocks Expert Challenges, and the DLC adds Pact Shards.
- **(f) Snowballing.**
  - Pact Shards (DLC) raise the difficulty for access to more rewards and the true final boss: risk bought on purpose [known, moderate].
  - Each ring offers two routes with different rewards [known].
  - The comeback tools are the Pyre heal after bosses [repo] and cheap early removal (50, 75, 100… [repo]).
  - No data on how many losses the first offers decide.

## 3. Balatro

- **(a) Damage axes** [known unless marked]:
  - Score = chips × mult, so every source sits on one of three axes:
    - +chips
    - +mult
    - ×mult: Cavendish ×3, the Duo / Trio / Family / Order / Tribe ×2–×4, Baron ×1.5 per King held, Blackboard ×3, Polychrome ×1.5, Glass cards ×2 with a 1-in-4 break, Steel cards ×1.5 while held
  - Retriggers multiply the whole card: Red Seal, Mime, Sock and Buskin, Hack.
  - Jokers resolve left to right, so +mult before ×mult matters. Blueprint and Brainstorm copy a neighbour [repo: card-craft finding 14].
  - Scaling jokers grow every round or every card: Hologram +×0.25 per card added, Constellation +×0.1 per Planet, Campfire, Obelisk, Lucky Cat.
  - **What keeps it fun:**
    - Breaking the game is the intended way to win.
    - Boss Blinds counter specific builds: The Plant debuffs face cards, The Flint halves base chips and mult, The Needle allows one hand, The Eye bans repeated hand types, The Psychic demands 5 cards [known].
    - At ante 8, one of five Showdown Blinds [checked].
    - Endless mode's required score outruns any build, overflowing at ante 39 [checked].
- **(b) Spikes.**
  - A ×mult joker, or a scaling one bought early, is Balatro's Demon Form: every later hand is bigger. Its cost is a joker slot (5) and shop money [repo, known].
  - Glass cards are a spike with built-in risk [known].
- **(c) Enemy growth** [checked]:
  - Ante base chips (White and Red stakes): 300, 800, 2,000, 5,000, 11,000, 20,000, 35,000, 50,000.
  - Green stake and up: … 100,000 at ante 8. Purple stake and up: … 200,000.
  - The Big Blind asks 1.5× base and the Boss 2×.
  - Ante 1 → 8 is ×167 at White, ×333 at Green and ×667 at Purple [derived]. Endless mode scales faster than exponentially (formula on the page).
  - Balatro plans for the bold build by assuming it: ante 8 cannot be reached without ×mult.
- **(d) Summoners.** None.
- **(e) Stakes** [known]. Red: no Small Blind money. Green: faster scaling. Black: Eternal jokers. Blue: −1 discard. Purple: faster again. Orange: Perishable jokers. Gold: Rental jokers. Gold's ante 8 target is 4× White's [checked, derived]. With ×mult scoring, 4× is about two more ×2 sources: small in the game's own currency [derived].
- **(f) Snowballing** [known]. Interest pays $1 per $5 held, up to $5, so being ahead pays. Skipping a blind trades its money and shop for a Tag (risk for power). The comeback tools are rerolls, Tags, Spectral cards and Mr. Bones (survive one failed blind at 25% of the target). Losses on high stakes are widely said to come from having no scaling joker by about ante 4 [guess]; no published split.

## 4. Wildfrost

- **(a) Damage axes** [known unless marked; exact numbers guess]:
  - A unit's Attack fires when its counter (a per-unit timer) reaches 0.
  - Frenzy makes it attack several times.
  - Spice adds Attack to its next attack.
  - Bom makes a target take extra damage per hit: an additive Vulnerable that multiplies with Frenzy.
  - Shroom deals damage over time, like Poison.
  - Snow freezes counters, and Frost lowers Attack.
  - Charms are permanent card upgrades applied between battles.
- **(b) Spikes.** Charms are the spike: a Frenzy or Spice charm on the right companion makes every later fight stronger. The cost is the charm slot and the choice [guess on slot rules].
- **(c) Enemy growth.** Battles come in waves, the next enemies queued and entering as the board frees up or a wave triggers, with mid-run and final bosses [guess on details]. I do not know the HP numbers.
- **(d) Summoners.** The board is 2 rows × 3 slots a side [known, moderate], so how many stand at once is capped by slots, not by the summoner.
- **(e) Difficulty.** Storm Bells: opt-in modifiers, such as more enemy HP or Attack, that add up to a storm level [known, moderate]. No numbers.
- **(f) Snowballing.** Companions are picked from a few each stop, and charms stack [known]. No loss data.
- **Lesson for this game** [guess]. Wave arrival with a visible queue works in a deckbuilder; it is this game's waves and tell.

## 5. Cobalt Core

- **(a) Damage axes** [guess on exact text]:
  - Overdrive adds +1 damage per stack to every shot, temporarily. Powerdrive does the same permanently, like Strength.
  - Brittle makes a ship part take double damage, a Vulnerable aimed at one part.
  - Missiles and attack drones in the midrow add hits that do not cost a card.
  - Heat at 3 or more costs 1 hull and resets [repo: card-craft finding 18].
  - Positioning (moving your ship under or away from enemy cannons) multiplies both offense and defense.
- **(b) Spikes.** Powerdrive sources and artifacts that add energy or draw [guess].
- **(c) Enemy growth.** Sectors with a boss each [guess on numbers].
- **(d) Summoners.** Enemies launch midrow objects (drones, missiles, asteroids) that a single hit clears [guess].
- **(e) Difficulty.** Selectable tiers above Normal [guess on contents].
- **(f) Snowballing.** You pick 3 of 8 crew, so the pool is set at the start; the comeback tool is the route [guess].
- **Lesson for this game** [guess]. Temporary and permanent versions of one stat (Overdrive and Powerdrive) give a cheap way to price a spike: the permanent one costs more.

## 6. Griftlands

- **(a) Damage axes**:
  - Battle cards add damage per stack of power-type buffs, Bleed deals damage over time, and Wound makes the target take more damage [guess on exact text].
  - Sal builds combo with attacks and spends it on finishers [guess].
  - Negotiation is a separate deck with its own resolve damage [repo: dual-use F7].
- **(b) Spikes** [known]:
  - Cards upgrade by use: after enough plays you pick one of two upgrades. The deck grows by being played.
  - Grafts (relics) are the other spike.
- **(c) Enemy growth.** The campaign runs in days, each ending in a boss, and enemies come in stronger versions on later days [known, moderate]. No numbers.
- **(d) Summoners.** Fights are often groups. Enemies at low HP can surrender, and you choose to spare or kill them, with social consequences [known]. Whether a group surrenders when its leader falls: [guess] yes in some fights.
- **(e) Difficulty.** Prestige levels [known]. No numbers.
- **(f) Snowballing.** Jobs offer harder fights for more money, and negotiating can avoid or soften fights [repo: dual-use F7; known]. The comeback tools are shops and choosing negotiation over battle.
- **Lesson for this game** [guess]:
  - The second win track (negotiation, here the case) lets a weak fight deck survive: that is the owner's "cracking the case stays the easier path".
  - Upgrade-by-use is a run-level spike with no draft luck.

## 7. Inscryption (Act 1)

- **(a) Damage axes** [known]:
  - Power per lane, multiplied by sigils: Bifurcated and Trifurcated Strike hit 2 or 3 lanes; Double Strike hits twice; Touch of Death kills on any damage.
  - The sacrifice altar moves sigils between cards, so sigils stack onto one card.
  - The win is tipping a scale by 5, so overkill beyond the tip is wasted. The game caps burst by its win condition, not by its cards.
- **(b) Spikes** [known]:
  - The campfire raises a card's power or health. The first boost is safe; a further one risks the survivors eating the card. That is explicit risk for power.
  - Ouroboros gains +1/+1 permanently each time it dies.
  - Infinite sacrifice loops (a Cat with Many Lives) are allowed, and Leshy's boss phases are the answer.
- **(c) Enemy growth.** Three regions with a boss each, and the next region's cards are bigger [known]. No numbers.
- **(d) Summoners** [known]:
  - Leshy plays cards into a back row, where you see them a turn before they step forward. That is the exact precedent for this game's tell.
  - Bees Within adds a 1/1 Bee to your hand when its 0/2 Beehive is hit: the summon is smaller than its summoner.
- **(e) Difficulty.** Kaycee's Mod challenges, each worth skulls [known]. No numbers.
- **(f) Snowballing.** The campfire and the sacrifice altar are bought power. Death cards from failed runs carry power forward [known].
- **Lesson for this game** [guess]. Cap the outcome, not the cards. A final boss that can lose only so much HP a turn plays the role of the scale.

## 8. Across the Obelisk

- **(a) Damage axes** [guess on exact text]:
  - Four heroes and many stacking curses: Bleed, Burn, Poison, Spark, Chill, Dark (which detonates at a stack count), Mark, Vulnerable, Weak and others.
  - Damage types against per-type resistances.
  - Buffs that add damage per charge, such as Sharp and Powerful.
  - Many statuses have charge caps that perks raise.
  - Multiplication comes from status × hits × resistance shred, and from several heroes feeding one status.
- **(b) Spikes.** Perks and card upgrades with A and B versions, corrupted versions of cards, and items [guess].
- **(c) Enemy growth.** Acts by zone, then the Obelisk [guess on numbers].
- **(e) Difficulty.** Madness levels add enemy HP and damage percentages, with optional corruptors on top [known, moderate]. Before a fight you may add a corruption to make it harder for a better reward [known, moderate]. Numbers: [guess].
- **(f) Snowballing.** Per-fight corruption is the clearest opt-in risk-for-power of any game here [known, moderate].
- **Lesson for this game** [guess]. Status charge caps raised by investment are one way to keep "stacks enough to be a plan" bounded by build choices, not by fixed numbers.

## 9. Roguebook

- **(a) Damage axes** [guess on details]:
  - Two heroes in a front and back position, swapped by cards.
  - Gems socketed into cards add damage, block or effects, so a strong card becomes a gem carrier.
- **(b) Spikes** [known]. Talents unlock as your deck grows: adding cards is rewarded, against Spire's thinning. Gems are permanent card upgrades.
- **(c)–(e).** Chapters with bosses; Epilogue difficulty levels [guess]. No numbers.
- **(f) Snowballing.** Ink and brushes reveal the map, so exploring is bought power [known].
- **Lesson for this game** [guess]. Rewarding a choice that is usually a cost (here, a bigger deck) gives a weak-offer run a reason to take what it is shown.

## 10. Dicey Dungeons

- **(a) Damage axes** [known unless marked]:
  - Dice are energy, and equipment takes dice; some equipment doubles, splits or repeats a die [guess on names].
  - Statuses: Burn, Freeze, Shock, Poison, Weaken, Curse, Blind.
- **(b) Spikes** [known, moderate]:
  - Level-ups add dice and HP.
  - Upgraded equipment.
  - Limit Breaks charge as you take damage: a built-in comeback that spikes when you are losing.
- **(c) Enemy growth.** Floors with stronger enemies and Lady Luck at the end [known]. No numbers.
- **(d) Summoners.** Fights are one-on-one [known, moderate], so there are no summons.
- **(e) Difficulty.** Each character's later episodes change the rules ("parallel universe" episodes are harder) [known, moderate].
- **(f) Snowballing.** You pick which floor fights to take to level up; the Limit Break is the comeback [known].
- **Lesson for this game** [guess]. A power that charges from being hurt is a comeback that cannot be farmed, as long as the charge does not outlast the fight.

## 11. The repo's research, and this game as built

### What the earlier research found
- Spire's fight lengths and costs (Table 2), act shapes and HP budgets are measured and verified [repo: gap-spire-run-data]. They anchor every target in this run.
- Mega Crit keeps combos that are rare and hard to set up, and "nukes" farming healing. Infinites are the thing they make rarest. [repo: spire-economy §9, card-craft finding 7]
- Every card spent on symbols is damage not dealt, so the bible sized enemy HP at 0.7 of Spire's budget [repo: bible §3.3].

### This game's damage axes today (this tree, read from the cards) [repo]
**Grit** (Strength, rule 73):
- Knuckle Up +2 (+3 upgraded), Exhaust
- Spit on Your Hands +1 each time it is spent
- Mean Drunk +1 a drink, stopping at 4 Grit
- Bad Temper +1 per status an enemy applies to you, stopping at 5
- Dutch Courage: Grit equal to your Drunk, Exhaust

Spit is the strongest because spending costs no energy and the card repeats every shuffle (BRIEF 5.10, 5.11). No card grows Grit every turn, and none multiplies it.

**Hits:**
- Flurry 3×3, Sucker Punch 3×2, Telegraphed 4×2 (+4×2 with a window of 4)
- Bar Brawl 4×2 to all
- Combination 4 × cards played this turn

**Exposed** (Vulnerable, ×1.5; rule 76 drops 1 stack at the end of the owner's side's turn):
- Rough Up 1 (2), Sucker Punch 1 (2)
- Get Under His Skin 2 (3), Squeeze 2 (3), Rumor Mill 2 to all
- Low Blow: Exposed equal to Grit

Exposed 1 on an enemy lasts your turn and is gone after the enemy turn. That is the owner's "ends after the turn ends". Spire's Bash, the starter's Exposed card, applies 2 Vulnerable (3 upgraded) [known]. The rule is the same; the stack counts here are half.

**Shaken** (Weak, ×0.75): Spire's base number. Paper Krane makes Weak 40% [known].

**Bleeding** (Poison): Mark 4 (6), Cheap Shot 2 (3), Mutual Friend 1 (2). No Catalyst, Fumes, Envenom or Specimen: the owner's "not enough bleed".

**Statuses that pay:**
- Con Artist: 3 damage per status applied
- Every Angle: 4 + 4 per different status on the target, so at most 20 (25 upgraded)
- The Long Con: Exposed and Shaken on enemies do not drop (Bleeding drops as usual)

**What the damage census measured** [repo: `tune-damage-census.notes.md`, Hard, dev[0..300), the expert and the owner's deck]:
- **The ceiling is flat.** For every line, boss damage a turn is 17–20 at the median and 31–37 at P90. The best boss turn is 33–39 at the median, and the largest single turn in 300 runs is 64–94. Every committed build kills the Ragman (165 HP on Hard) on turns 8–10. Spire's Act 1 boss asks for about 23–28 a turn, so this game sits a little below it, as the bible's 0.7 sizing intends.
- **Grit is not a plan.** At the boss, the expert reaches any Grit in 38% of fights and 3 or more in 22%. The owner's deck holds 1.1 Grit as turn 6 starts.
- **Bleeding is 1–6% of all damage.** Exposed is 7% of damage in ordinary fights, 10% at elites and 16% at the boss.
- **The owner's deck is the strongest line found.** It wins on draw and Block, not damage: it deals what the expert deals.
- **Cracking a case costs about a third of fighting through it.** That is the owner's "much easier to finish the cases than it is to fight", and the census keeps it.

The census's cap table names three caps that exist only for safety: Mean Drunk's 4, Bad Temper's 5 and the Lead Pipe relic's 4. It names one cap with a real job: 30 cards a turn (rule 160).

### This game's enemies by act (owner-played build 17a6f39b) [repo]
| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Ordinary people | 18–32 (rats 5) | 20–34 | 26–42 (Hollow Man 80) |
| Elites | Sal 36, Peacoat 42, Professor 44, plus summons | 72, 80, 84 | 100, 100, 120 |
| Boss | Ragman 140 (150 in this tree) | Harlan Dunne 210 | Mayor Hale 250 + Hale's Shadow 70 |

Growth by person [derived]:
- ordinary people about 1.3–1.5×
- elites 2.6× by HP, though Act 1 elites lean on summons
- bosses 1.8× (2.3× with the Shadow)

The bible's per-case budget (§3.3, board HP) [derived from its midpoints]:
- normal 34 → 78 → 93 (2.7×)
- elite 72 → 115 → 145 (2.0×)
- boss 135 → 245 → 368 (2.7×)

That is Spire-shaped. I did not count case boards, so the build may make up part of the gap with more bodies per case. The owner's reading ("the enemies here don't [grow], not really") says it does not.

### Summons here, as of 5b18dbed [repo]
| Caller (HP) | One call | Share of the caller's HP | At once |
|---|---|---|---|
| Big Sal (36) | 1 Goon (18) | 50% | 1 of his own |
| the Professor (44) | 1 Pickpocket (18) | 41% | 1 |
| the Nightbird (8) | 1 Mack (18), one at a time | 225%: the weak caller and the hard man | 1 |
| the Ragman (150) | 1 Debtor (8) | 5% | 2 |
| the wine cellar's drain (a Scene) | rats (5) | — | 4 |

- **Against Spire** [derived]. Per call, Act 1's callers bring more of themselves than Spire's do (41–50% against 12–35%). Per room, they bring fewer bodies: one a call, and one or two of his own at once, against Spire's three or four. That is the owner's trade (BRIEF 5.13): any size, one at a time.
- **Gaps.** The rules still have no rule for what a summoner's fall does, and no on-kill exclusion.
- **Acts 2 and 3.** Their fixes are listed in `acts-growth-targets.md`: the Picket Captain, Benny Lusk and the Masked Guest each go to "up to 1".

## 12. What this game should take

### 12.1 Principles
1. **Cap enemies, not cards** [guess, from §1(a), §3, §7]. Spire, Balatro and Inscryption let cards scale without end. They answer with enemies that counter one axis and with a final fight that limits burst. A cap on a card stays only with a job other than safety. Three such jobs:
   - **A true infinite that never ends a turn.** Rule 160 (30 cards a turn) and lint 12 already do this.
   - **Anti-farm.** Nothing earned in a fight leaves it for lingering. Grit, Bleeding and Drunk already reset at the encounter's end (rules 83, 97), so in-fight growth needs no cap. What needs one: healing per turn or per kill, and anything that persists (gold, max HP, permanent upgrades). On-kill rewards should skip summoned people, as Spire's skip minions.
   - **Readability.** Pick one: a meter with a printed top.

   Mean Drunk's, Bad Temper's and Lead Pipe's caps fail all three. Remove them. Ruling 13's own aim ("lingering earns nothing") is kept by the anti-farm job. Lead Pipe is the one to watch: it gives Grit per kill, so a room that keeps sending rats could feed it. Grit dies with the fight (rule 97), so a farm pays only if the Grit it gives is worth more than the HP the extra turns cost. A stall probe decides that, not a cap.
2. **Multiply, don't add.** Each system below gives its axis a cheap linear source, an every-turn grower and a multiplier that needs the base first. That is Spire's three-step shape (§1b).
3. **Spikes cost a turn, not a condition.** A Demon Form here is a Habit that costs most of a turn's energy, does nothing the turn it lands, and grows every turn after. Its only condition is fight length. Elites (5–6 turns) and bosses (8–10) make it right; ordinary cases (3 turns) make it marginal. That is Spire's economics and the owner's "elites drop better gear … you want to be playing a more risky Act 1".

### 12.2 Three multiplying systems

**System 1: Grit × hits × Exposed × targets** (the owner's own winning line)
- **The formula** [derived from rules 65, 67]. A turn's damage = Σ over hits of (base + Grit) × 1.5 if the target is Exposed. Hits per turn = cards played × hits per card × targets. Draw raises cards played, which raises Combination's hits, each carrying Grit. The owner's draw + Grit + multi-hit deck is this formula.
- **Add an every-turn Grit grower**: each deck's Demon Form (12.3); Bruiser's is the plain one.
- **Add a Grit multiplier:** *Blood Up* (rare, 1, Skill): "Double your Grit. Exhaust." The upgrade loses Exhaust, as Limit Break's does.
- **Exposed that outlasts the turn.**
  - Double the base stack on the cards that give 1: Rough Up 2 (3), Sucker Punch 2 (3). This is Bash's number and keeps rule 76 as written. That is enough for "Exposed outlasts the turn it is applied in", with no rule change, and is the cheapest probe.
  - The census ran the global version (`exposedExtra=1`: every application is one stack more) [repo, measured; expert, Hard]. At the boss, damage a turn rose 5% and the Ragman fell half a turn sooner; survival moved +2.0 points [−0.4, 4.4]. Exposed at ×1.75 as well gave +14% damage a turn and 1.25 turns sooner. Neither breaks anything, because Exposed today feeds attacks that do not grow. It multiplies only once Grit and hits do (this system), so measure it again after the spikes land.
  - For extra loose: a relic that makes Exposed ×1.75 (Paper Phrog).
- **Crowds feed it.** Bar Brawl 4×2 to all against 4 people with 6 Grit is (4+6) × 2 × 4 = 80, or 120 Exposed [derived]. Crowds stay (BRIEF 5.10), and a hits × targets deck turns them into a payoff.
- **Size** [derived from the census's measured Grit]. Today the owner's deck holds about 1 Grit as turn 6 of the boss starts, and the forced bruiser about 2 (most 7–8). *Hard Case* (12.3), played on turn 1, adds 2 at the start of each of turns 2 to 7: +12 by turn 7. Flurry upgraded then hits (4 + 13) × 3 = 51 for 1 energy, or 75 if the target is Exposed (rule 65 rounds each hit down). Today the same card hits about (4 + 1) × 3 = 15 (21). Against the census's flat ceiling (a best boss turn of 33–39 at the median), one such card is a turn's worth. That is the "breaks the game a little" level, and it arrives only in fights long enough to pay for the turn spent.

**System 2: Bleeding as a plan** (Poison's engine)
- **The formula** [known, rule 77]. n stacks deal n(n+1)/2 over n turns. Bleeding grows quadratically once it is applied every turn, and a multiplier on top makes it the strongest long-fight engine.
- **Add:**
  - *Rub Salt In* (uncommon, 1, Skill): "Double the target's Bleeding. Exhaust." Upgraded: triple. (Catalyst.)
  - *Bad Blood* (Grifter's Demon Form, 12.3): Bleeding to every enemy each turn. (Noxious Fumes.)
  - *Dirty Fighting* (rare Habit, 2; 1 upgraded): "Whenever an attack of yours deals unblocked damage, apply 1 Bleeding." (Envenom.) This multiplies System 2 by System 1's hits: Flurry applies 3 a play. It is the bridge between Bruiser and Grifter.
  - *Bad Company* (relic): "When an enemy with Bleeding is defeated, its Bleeding goes to the enemy to its right." (The Specimen.) Waves make this better here than in Spire, because the next person always comes.
- **Size** [derived]. These follow rules 52 and 77: Bleeding deals its stacks when the enemy acts, then loses 1.
  - Mark 4 then Rub Salt In gives 8 stacks: 8+7+…+1 = 36 damage from 2 energy.
  - Bad Blood played on turn 1 puts in 2 a turn while 1 drops off, so the stack grows by 1 a turn. It deals 2+3+…+9 = 44 by turn 9, to every person in the room.
  - Add Mark on turn 2 and Rub Salt In on turn 6: the boss takes 6+7+8+9, then 20+21+22+23, about 115 from three cards (4 energy). That is three-quarters of the Ragman's 150, while the same Habit bleeds his Debtors: a plan, not a garnish.

**System 3: Statuses that pay, times crowd size** (Grifter's own axis)
- **The formula** [derived, rule 79]. Each status applied triggers its watchers before the next, so Con Artist's damage = 3 × statuses × targets. Rumor Mill (2 statuses to all) against 4 people is 8 triggers, 24 damage, plus the statuses.
- **Add:**
  - *The Grapevine* (rare Habit, 2): "Whenever you apply a status to an enemy, apply 1 of it to each other enemy." Statuses it applies do not trigger it again. It turns single-target status cards into crowd effects and multiplies Con Artist by targets.
  - *Champion Belt*-style relic, for example *Brass Knuckle Duster*: "Whenever you apply Exposed, apply 1 Shaken." More triggers per card.
  - Shaken cuts more (BRIEF 5.8): ×0.6 at loose, Paper Krane's number, and ×0.5 at extra loose. Shaken is what makes Grifter's slower kill survivable. The census measured ×0.6 (`shakenBps=6000`, on both sides) [repo, measured; expert, Hard]: +5.3 points of survival [2.2, 8.5] and 3.6 HP less at the boss. That is the largest of its five probes and supports the change as it stands.
- **Size** [derived]. Con Artist + The Grapevine + Get Under His Skin (2 statuses) against 3 people: 2 statuses × 3 targets = 6 applications, 18 damage from 1 energy, every turn the card is drawn.

**The other systems, briefly** [guess]:
- *Drunk* already multiplies: Dutch Courage turns Drunk into Grit. A drinking spike that pays per Drunk point every turn, against the miss chance, is a natural extra-loose card: for example "At the start of your turn, gain Grit equal to your Drunk".
- *Spend-or-play*: a Both card is played and spent. A Habit "The first card you spend each turn is also played" is Echo Form for this game's own choice.

### 12.3 The Demon Form of each deck
Each is a rare Habit with no condition beyond its deck's home quantity. Each grows every turn, and each names the enemy that answers it in Acts 2–3 [guess on all names and numbers; to be sized by measurement].

| Deck | Card (cost; upgraded) | Text | Multiplies with | The enemy that answers it (Acts 2–3) |
|---|---|---|---|---|
| Bruiser (boot) | **Hard Case** (3; 2) | At the start of your turn, gain 2 Grit (3 upgraded). | multi-hits, Bar Brawl, Exposed | a person who hits back per hit taken (Spire's thorns) |
| Grifter (lips) | **Bad Blood** (2; 1) | At the start of your turn, apply 2 Bleeding (3 upgraded) to every enemy. | Rub Salt In, Dirty Fighting, Con Artist (each application triggers it) | a doctor who clears Bleeding from the crowd every few turns |
| Legwork (lens) | **The Whole Picture** (3; 2) | At the start of your turn, Scry 2 and draw 1 more card. | the window (Paper Trail, Follow the Trail), Combination, the owner's draw line | a person who shuffles your draw pile (clears the window) |
| Fixer (key) | **On the Payroll** (3; 2), not kept in hand: discarded at turn end if not played (Spire's Ethereal), the upgrade removes that | At the start of your turn, gain 1 energy, and 1 more for each earlier turn it has been in play. | everything; Pocket keeps it for the turn you can pay for it | a person who taxes each card you play (Beat of Death) |
| Scholar (book) | **Method** (2; 1) | Whenever you get a Hunch, gain 2 Grit and draw 1 card next turn. | Hunch (most turns for a Scholar deck), and through Grit, Bruiser's multi-hits | a person who blanks one symbol a turn (Hunch harder) |

Notes [guess]:
- **The Whole Picture.** Draw +1 a turn is the strongest no-condition spike for a draw deck: Spire's Machine Learning, and the owner's own winning shape. It is designed for scry that shows every newly revealed card at once (BRIEF 5.12), so every turn's Scry 2 stacks onto the window.
- **On the Payroll** is Deva Form. Its growth ends only with the fight, and rule 160 caps a turn at 30 cards. That cap's job is the true infinite, not safety. Probe it at extra loose first.
- **Method** ties Scholar to damage without making it a fighter. Its Grit is in-fight only (rule 97), so it is safe from farming without a cap.
- **One uncommon half-spike per deck.** Give each deck an Inflame-shaped card (for example, Bruiser's Knuckle Up without Exhaust at +2, Grifter's Rub Salt In) so that a run without rares still finds a spike. This is a luck floor (12.6).

### 12.4 Enemy HP curve by act
Index Act 1 as tuned in this run (1.0). The other acts follow Spire's ratios (§1c) [derived] and are sized for the bold build (BRIEF 5.10):

| | Act 1 | Act 2 | Act 3 | Spire's ratio (Acts 2 and 3 over Act 1) |
|---|---|---|---|---|
| Ordinary case, board HP over all waves | 1.0 (bible 18–50) | ×2.0 (36–100) | ×2.8 (50–140) | ×2.1 and ×3.0 |
| Elite case, board HP incl. summons | 1.0 (bible 60–84) | ×1.6 (95–135) | ×2.0 (120–170) | ×1.6 and ×2.0 |
| Boss case, board HP | 1.0 (Ragman 150 + Debtors) | ×1.6 (about 240) | ×2.5 (about 375) | ×1.6 and ×2.5 |
| Single hit | 1.0 (2–11; elites 8–14) | ×1.5 | ×2.2 | ×1.5 and ×2.2 |
| Growth within a fight | elites and bosses gain Grit (lint 17) | as Act 1, plus 1 ordinary person in 3 gains Grit or calls help | most people gain Grit every 2–3 actions; the final boss grows on a clock (Heart-style) | Act 3 enemies gain Strength each turn |

- **Act 2 is the jump** [repo]. Spire's hallway cost goes 2.5% → 14% of max HP from Act 1 to Act 2. A deck that took no spike by the end of Act 1 should feel Act 2's ordinary cases. A deck with one online should not.
- **With a full heal between acts (BRIEF 5.14), each act is its own budget** [derived from §1e]. Spire heals to full after a boss below A5 and 75% of missing HP from A5. Each act therefore starts near full, and its boss can be sized to take a built deck close to death. Here:
  - The act's boss and its elites carry its deaths. Act 1's targets already say so (the boss holds the largest share of the act's deaths).
  - HP lost in Act 1 no longer weakens Act 2. A greedy Act 1 route (every elite) costs only Act 1 survival, so the risky route gets better against the safe one. Measure the every-elite route again once the heal lands; the "risky route loses a few points of Act 1 survival" target may need a harder Act 1 elite to hold.
  - Which heal [guess]: full on Regular and 75% of missing HP on Hard, as Spire's A0 and A5+. Decide by what Act 2's first days cost the strongest line.
- **The final boss** [guess]. Give Mayor Hale a per-turn loss limit, Spire's Invincible: about 35–40% of his HP, as the Heart's 300 is 40% of 750. A broken deck then still plays three or more turns of the last fight. A cap with a job on an enemy, not on a card.
- **Each Demon Form gets its answer** (12.3) in Acts 2–3. Each answer weakens its axis without nullifying it, as Spire's do: Nob makes Skills cost you, it does not ban them.
- **A test the next steps can run** [guess]:
  - the starter deck with only upgrades (Study, never a reward) should lose the Act 2 boss on Hard
  - the owner's benchmark deck should beat Act 3 ordinary cases in a median of 3–4 turns
  - each deck's bold build should take the Act 3 boss in 6–9 turns

### 12.5 Summons
The owner's correction (BRIEF 5.13) sets the frame: no rule on how big a summon is, one person per call, and no room whose head count runs away. Act 1 has that now (5b18dbed, `summons.test.ts`). Spire (§1d) suggests four more things, none a size rule [guess unless marked]:
1. **Budget the room, not the summon** [derived from §1d]. A call adds HP to the case. Count it against the case's board HP (12.4) at the rate it can arrive: one call every third turn over a 5–6-turn elite case brings about two people. Big Sal's case is then 36 plus two Goons (36) plus whoever opens with him. A weak caller who brings a hard person is a good fight (the owner); what it must not do is double the board every few turns.
2. **Price the call in the caller's own turns.** A call replaces the caller's attack that turn, as in Spire. That is the owner's "the summons weaken their summoner". The Nightbird (8 HP, Whistle for a Mack) is already this shape: put her down before her Whistle and no Mack comes.
3. **The summoner's fall: decide it per caller, and print it.** Today a called person fights on when his caller falls (the Nightbird's comment in `act1/enemies.ts`). Spire's Minion rule (they leave with the leader) is one option. It makes "go through the crowd to the caller" a skilled line, but it also shortens elite cases, whose target is 5–6 turns. Use it for a boss's minions (the Ragman's Debtors), where the leader is the fight. Keep "fights on" for a caller who brings a hard man, since the owner's "kill him quickly" is about stopping the next call, not undoing the last. Either way the enemy's wiki page says which.
4. **No farming.** On-kill effects (Back Alley Rules, Throw Him Out's Fill, Lead Pipe uncapped) do not count summoned people, as Spire's Feed skips minions [known, moderate confidence]. That is the anti-farm job (12.1). A caller who calls without end can then never pay you for lingering, and the census's stall probe has nothing to find.

### 12.6 Difficulty tiers, snowballing and luck
- **Hard as the base, Regular a small step below** [derived from §1e]. In Spire the top tier differs by 5–15% in raw enemy numbers and mostly by penalties. Here Regular should differ from Hard by about that much in HP and hits, plus Hard's penalties as they stand.
- **The step grows with multiplying damage** [guess]. Once Grit × hits × Exposed multiplies, a given raw HP step matters less, as Balatro's ×4 is small in ×mult terms. Measure the gap in deaths and turns, not in HP.
- **Extra loose.**
  - Same direction, a step further [guess]: Exposed ×1.75 by a common relic, Shaken ×0.5, the Demon Forms at 3 a turn, On the Payroll without Ethereal.
  - Enemies one step up in HP by the same ratios, so "breaks the game a little" stays a little.
- **Risk for power** [guess, from §1f, §7, §8]:
  - Elites are the lever (red pencil).
  - Add one "hot" elite lead per act on Hard: the elite gains Grit at the start, and the reward is three relics to choose from instead of two (Spire's burning elite). The owner's hot tip (BRIEF 5.14) is a way to deliver it: one of an optional step's rewards is this lead, which must be followed the next day or it is lost (12.8).
  - A second Study upgrade on the same day that risks downgrading a random card is the Inscryption campfire. Probe it only if Study stays the automatic pick.
- **The comeback floor** [guess, from §1f, §10]:
  - The uncommon half-spikes (12.3).
  - The Act 1 boss relic as a re-roll point (exists).
  - Rest growing if it is too weak beside the heal (BRIEF 5.11).
  - One hurt-to-power card per deck that cannot be farmed (it resets with the fight): for example, Bad Temper uncapped already fits.
- **Measure, on Hard, with the strongest line.** Split runs into terciles by the quality of the first three rewards. The bottom tercile's win rate must not be near zero (BRIEF 5.11). Spire's Act 1 is where luck weighs most against skill [repo], so check this before trusting any act-level target.

### 12.7 Cheap probes to run first (overrides on paired dev seeds, the expert and the owner's deck first)
The tools now exist: `pnpm sim:damage ab` pairs two arms by seed, `sim:damage fight` plays forced builds into named elite and boss cases, and core's knobs `exposedBps`, `shakenBps`, `exposedExtra` and `shakenExtra` change rules 74–76 by `--tuning` [repo: 2c7d6248].
1. Rough Up and Sucker Punch at Exposed 2 (3), by `--content`. The census's global `exposedExtra=1` already bounds it: +5% boss damage a turn [repo, measured]. The card-only version should land under that; run it for turns per ordinary case and HP per fight.
2. Mean Drunk, Bad Temper and Lead Pipe uncapped. If the expert ever stalls a fight to stack Grit, that is a bot defect, since Grit dies with the fight; if a stall pays anything that persists, find the leak.
3. Hard Case, Bad Blood with Rub Salt In, and The Whole Picture as forced picks (`sim:damage fight`): HP and turns for elites and the boss. They should show each Demon Form paying in long fights and marginal in 3-turn cases. The success line is the census's flat ceiling moving: a best boss turn above 60 at the median for the deck that took its spike.
4. Shaken ×0.6: done by the census (+5.3 points [2.2, 8.5], expert, Hard) [repo, measured]. Next, read it on the forced grifter at elites.
5. Act 2 and Act 3 board HP at ×2.0 and ×2.8 on the yard-acts content, measured with and without each deck's bold build. A deck that never built should fall behind, and one that built should still feel broken.
6. The every-elite route against the safe one, with the between-act heal at full (Regular) and 75% (Hard) (12.4, BRIEF 5.14).

### 12.8 The case side: spend-or-play, the window, steps and optional steps
- **A second way to win keeps a weak fight deck alive** [known, §6, §7]. Griftlands gives negotiation its own deck and resource. Inscryption caps the payoff: the scale tips at 5, and overkill is wasted. Here the case is that second way, and the census measured cracking at about a third of the cost of fighting through [repo]. The owner wants that kept (BRIEF 5.8). The bold build changes the fight. For a built bruiser it makes passing by fighting (rule 181) a real choice in long cases. It does not make cracking slower.
- **Spend-or-play is this game's energy tax on damage** [derived]. A card spent is a card not played, and the census found that whole runs punish a damage-heavy deck for it: the forced bruiser is fastest fighting alone and loses 20 points of survival in whole runs [repo]. So damage spikes here should be cheap to hold:
  - a Habit played once (the Demon Forms), not an attack you must play every turn
  - or a card whose spent text also pays (Spit on Your Hands is the model: the owner called it "incredibly powerful" because tossing it costs nothing)
- **The case side already has its multipliers** [repo]. Hunch gives 1 wild for 4 different symbols and 2 for 5. Eureka adds a wild to each Hunch, Mind Palace lowers the bar to 3, and Case Board and Night Shift move the spend limit. Those are the case's Demon Form and Limit Break. They need no more spikes, since the owner asked for damage, and cracking must stay easier than fighting, not become trivial.
- **The window carries draw, so it carries the owner's winning deck** [repo, §12.3]. A scry that shows every newly revealed card at once (BRIEF 5.12) makes Scry-every-turn stack. The Whole Picture is built for that.
- **Optional steps pay something small** (BRIEF 5.14, the owner's examples). Precedents and sizes [known unless marked]:

  | Reward | Precedent | Spire's size | Size here [guess] |
  |---|---|---|---|
  | a little more coin | Golden Idol (+25% gold) | a hallway fight pays 10–20 gold | +8 to +10 gold (a case pays 15, rule 100) |
  | an extra card choice | Question Card (+1 card on every reward); Prayer Wheel (a second reward from normal fights) | — | 4 cards to choose from instead of 3 |
  | a little healing | Burning Blood (6 HP after each fight, 7.5% of 80) | — | +3 HP, so Hard's heal after a case doubles |
  | a hot tip to an elite | the burning elite (an optional harder elite that carries a key) | — | an elite lead that must be followed the next day or it is lost |

  - **What it should be worth** [derived]. An optional step takes symbols that could have closed the case a turn sooner. A turn of an ordinary case costs the expert about 1–2 HP (a mean of about 4 HP over 3.3 turns, Act 1's target). So each reward should be worth a few HP: the rows above are about that.
  - **Randomness.** The owner allows a random reward; Spire's ? rooms are random too. Roll it on its own keyed stream (rule 129) and show it on the step before the player chooses, as Spire's map shows a room's type before you enter.
  - **The hot tip is the risk-for-power lever.** It is the burning elite of 12.6 and it comes from play, not from the map.

### 12.9 Rarity (BRIEF 5.14)
- **This game already uses Spire's numbers** [known; repo, rules 101, 123, 124]. A reward is 60/37/3% common/uncommon/rare after a normal case and 50/40/10% after an elite. The rare chance starts 5 points under that and rises 1 point for each common offered until a rare appears. A boss offers only rares. These are exactly Spire's. The owner's ask is about what the rares are, not how often they appear.
- **What Spire's rares are** [known]. They are build-arounds and rule-changers: the Forms (Demon, Echo, Wraith, Deva), Limit Break, Corruption, Barricade, Feed, Reaper. A rare that is a bigger common (Bludgeon, 32 damage for 3) is the one players pass [guess on consensus]. Balatro has the same split [known]: its rares (Blueprint, Baron, Ancient Joker) define a build, its commons are bodies, and a scaling common (Ride the Bus, Green Joker) often beats a rare that does not fit.
- **Why a common is sometimes right** [derived]. A multiplier needs bodies to multiply. Once Demon Form is in, Twin Strike beats a second rare power; once Catalyst is in, Deadly Poison beats a second rare. The three systems of 12.2 produce that here by themselves. Once Hard Case is in, Flurry (common) is the pick. Once Bad Blood is in, Cheap Shot (common) is the pick.
- **Where the proposed cards go**:
  - **Rare** (the swingiest, with their own identity): each deck's Demon Form (12.3) and the whole-turn multipliers (Blood Up, Dirty Fighting, The Grapevine).
  - **Uncommon** (the middle): the half-spikes (Rub Salt In, an Inflame-shaped Grit card), so that a run without rares still finds a spike (12.6).
  - **Common**: the bodies the engines multiply (multi-hits, Bleeding, cheap statuses).
- **Rares today that are bigger commons** [derived from the census's dead-end list and the texts]. Smoking Gun (neutral rare: Both, deal 8, 12 upgraded) is a flat number with no way to grow. Dutch Courage reads Drunk once, like a rarer Knuckle Up. Each deck has 3 rare slots of its 13 cards (bible part 1, section 4). Adding a Demon Form and a multiplier means demoting or replacing two of the current rares. That is the card builder's call, made on the census's take and play rates.

## 13. Risks and unknowns
- **Memory.** Most per-game details outside Spire and the four checked pages are from memory. Wildfrost, Cobalt Core, Across the Obelisk, Roguebook and Dicey Dungeons are the weakest, marked [guess] where it matters. None of them carries a number that the recommendations depend on.
- **Monster Train's Covenant triples.** I read "+200 / 600 / 1301" as early, middle and late bosses; the page does not say so.
- **Minions and on-kill rewards.** That Spire's on-kill cards skip minions is a memory I am fairly but not fully sure of. The recommendation (12.5.4) stands on its own job either way.
- **Spire's counts per call.** Rally bringing 2 gremlins and Reptomancer's second Dagger on A18+ are from memory, at moderate confidence. Neither changes 12.5, which holds this game to one per call on the owner's word.
- **Board HP.** I did not count the owner-played build's case boards, so "the enemies don't grow" is the owner's reading plus per-person HP, not a board count.
- **Written beside the census.** The damage census (`tune-damage-census.notes.md`) was measured while this note was being written. Where the two differ, its measurement wins. This note uses it in sections 11, 12.2 and 12.7.
- **Draft names and numbers.** All card names and numbers in section 12 are drafts for the build step to size by measurement. The owner's dated details are not touched.

## 14. Aside: what Spire's run file records (for BRIEF 5.13's record of what players do)
The repo's Spire tables (gap-spire-run-data) were counted from Spire's own run files, so their shape has already paid off here once. Each `.run` file is one JSON object a run [known, moderate confidence on field names]:
- the start: character, Ascension, seed, the Neow bonus and its cost
- per floor: the path, current and max HP, and gold
- `card_choices`: the floor, the card picked (or "SKIP") and the cards not picked
- `damage_taken`: per fight, the enemies, the HP lost and the turns. This field gave Table 2.
- the choices at rests, at events, of boss relics and in shops, each with its floor
- the deck and relics at the end, the floor reached, and what killed the run

It holds no turn-by-turn plays. BRIEF 5.13's decision (a run is its start plus its ordered actions, rebuilt by replay) is stronger. Spire's lesson is to keep a per-fight summary row beside the action log: enemies, HP lost, turns, the cards offered and the one taken. Then tables like Table 2 and the census's luck split by first rewards are a query, with no replay needed.
