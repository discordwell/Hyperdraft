# Spikes in Slay the Spire: how often a win goes off, and the passing controls

Research unit R1, 2026-12-07. DESIGN 5.5 sets the "goes off" line between a
control that must fail (the anchor) and controls that must pass, the first of
them "the reference game's own spikes at their published values, modelled on
the chassis. The owner's example: 'Like a demon form'." This page counts how
often Slay the Spire's winning decks go off, names the cards and relics that
do it, and writes each spike as a passing control with turn-by-turn numbers
on the A20 starter deck and in a built deck. The data file is
`yard/harness/reference/spikes.json` on the trunk.

Tags: **read** (a source states it), **counted** (R1 counted it from run
data), **inferred** (R1's arithmetic or model, shown). Populations are defined
in `reference-parity.md`: `dump-a20-heart` (9,189 A20 Heart kills, July and
August 2020, two release builds) and `bl-a20-heart` (one expert's A20 Heart
kills: 1,423 runs, builds 2020-12-13 to 2022-12-18).

## 1. How often a winning deck goes off

The run dump logs each fight's turns and HP lost, not the damage dealt each
turn. So neither of 5.5's measures (growth within a fight; the best turn) can
be counted directly. Four proxies can.

| Proxy [counted] | `dump-a20-heart` | `bl-a20-heart` | Definition |
|---|---|---|---|
| A big turn | 18.6% | 16.3% | the run won an Act 2 to 4 elite or boss fight, the Heart excepted, in one turn |
| A big turn, two turns allowed | 40.5% | 40.7% | the same in two turns or fewer |
| A big turn in Act 3 or 4 | 14.9% | 11.7% | Act 3 and 4 elites and bosses only, one turn |
| The Heart in 5 turns or fewer | 11.7% | 7.7% | the Heart has 800 HP and Invincible 200 at A20, so 4 turns is the least |
| Holds an in-fight growth source | 39.7% | 33.1% | final deck holds Demon Form, Noxious Fumes, Deva Form, Devotion or Creative AI, or the run holds Brimstone or Inserter |

By character [counted, `dump-a20-heart`; the expert in brackets]:

| Character | Heart wins | Big turn | Two turns allowed |
|---|---|---|---|
| Ironclad | 3,117 | 15.5% (16.5%) | 36.7% (44.6%) |
| Silent | 2,229 | 16.7% (9.6%) | 35.2% (33.7%) |
| Defect | 1,331 | 10.5% (9.0%) | 25.5% (25.0%) |
| Watcher | 2,512 | 28.3% (30.9%) | 58.0% (59.7%) |

The same proxies on A0 Heart wins (`dump-a0-heart`, 20,148 runs): a big turn
6.9%, two turns allowed 19.7%. A20 winners go off more often than A0 winners,
not less.

**Damage across the run** [inferred: the A20 HP of the main enemy over the
median turns of A20 Heart winners, `reference-matched-figures.md` section 5].
A winning deck deals about 21 to 33 HP a turn to the Act 1 bosses, 43 to 55 to
the Act 2 bosses, 69 to 88 to the Act 3 bosses and 100 to the Heart. A deck that
wins grows 3.0 to 4.7 times from the first boss to the last (4.0 against the
Guardian, the middle Act 1 boss).

**Pace in runs that go off** [counted, `dump-a20-heart`]. Runs with a big turn
(two turns allowed, 3,725 runs) end their ordinary fights in a median of 3
turns in every act, with one-turn fights at 7%, 9% and 15% in Acts 1, 2 and 3.
Runs without one (5,464) take 3, 4 and 4 turns. DESIGN 5.2's pace band reads
runs that did not go off; these are its figures.

## 2. What the winners carry

Share of A20 Heart-winning decks holding the card, or runs holding the relic
[counted]. `dump-a20-heart`, the expert in brackets.

| Character | Growth each turn | Multipliers and big turns | Others that scale |
|---|---|---|---|
| Ironclad | Demon Form 23% (21%); Brimstone 3% (9%) | Limit Break 25% (22%) | Feel No Pain 61%, Dark Embrace 50%, Barricade 43%, Corruption 34%, Feed 24% |
| Silent | Noxious Fumes 51% (32%) | Catalyst 50% (36%); Burst 29% | Footwork 59%, After Image 38%, Wraith Form 37%, Envenom 12%, A Thousand Cuts 12%, Infinite Blades 11% |
| Defect | Creative AI 32% (26%); Inserter 16% (11%) | Echo Form 48% (46%) | Defragment 74%, Capacitor 52%, Biased Cognition 48%, Electrodynamics 44%, Loop 43% |
| Watcher | Deva Form 34% (16%); Devotion 14% (22%) | Blasphemy 17%; Ragnarok 27% | Rushdown 62%, Mental Fortress 48%, Lesson Learned 37%, Battle Hymn 10% |

Relics held across all four characters: Happy Flower 28%, Pen Nib 25%,
Nunchaku 23%, Sundial 20%, Kunai 20%, Shuriken 19%, Ink Bottle 19%, Snecko Eye
19%, Runic Pyramid 19%, Ornamental Fan 17%, Dead Branch 12% [counted]. A held
card is not a played card: the dump does not log plays.

## 3. The passing controls

Card text and values are the game's [read: the wiki's card and relic tables].
"Adds each turn" is the lasting effect in 5.5's sense. The damage numbers are
[inferred] from R1's fight model (section 4): the mean damage a turn over 4,000
fights, on the A20 starter (with Ascender's Bane) plus that one card.

**G9** is 5.5's growth measure for a 9-turn fight: mean damage over turns 7 to
9 against turns 1 to 3. A20 Heart winners take a median 7 to 8 turns on bosses
and 8 on the Heart, so 9 is close. **t8/t2** is turn 8 against turn 2.

| Control | Text (upgraded in brackets) | Adds each turn | Starter G9 | Starter t8/t2 | Damage a turn, turns 1 to 9 |
|---|---|---|---|---|---|
| Ironclad starter | | | 1.19 | 1.08 | 15 19 19 20 20 20 21 20 22 |
| + Demon Form | 3 energy power: at the start of each turn, gain 2 (3) Strength | +2 (3) Strength | 4.11 | 4.68 | 9 12 22 33 40 44 54 55 66 |
| + Demon Form+ | | | 4.98 | 5.98 | 9 12 25 39 50 55 70 73 88 |
| + Brimstone | relic: at the start of your turn, gain 2 Strength and all enemies gain 1 | +2 Strength | 2.33 | 2.12 | 20 30 37 43 51 54 64 65 77 |
| + Shuriken | relic: every 3 Attacks in a turn, gain 1 Strength | +1 Strength a third attack | 1.51 | 1.38 | 16 20 21 23 24 25 27 27 30 |
| + Inflame (not a spike) | 1 energy power: gain 2 (3) Strength, once | nothing | 1.46 | 1.35 | 14 20 23 26 26 26 28 27 28 |
| Silent starter | | | 0.95 | 1.08 | 17 12 13 13 13 13 14 13 13 |
| + Noxious Fumes | 1 energy power: at the start of your turn, apply 2 (3) Poison to all enemies | +2 (3) Poison | 1.50 | 1.68 | 14 12 15 17 18 19 20 21 22 |
| + Noxious Fumes+ | | | 1.88 | 2.11 | 14 13 16 19 21 23 25 27 29 |
| + Footwork (not a damage spike) | 1 energy power: gain 2 (3) Dexterity | nothing | 1.05 | 1.20 | 15 11 13 13 13 14 13 14 13 |
| Defect starter | | | 1.04 | 1.06 | 20 20 21 21 21 21 21 22 21 |
| + Echo Form | 3 energy power, ethereal (not ethereal): the first card each turn is played twice | one card played twice | 1.69 | 2.06 | 13 14 22 28 27 29 27 29 27 |
| + Loop | 1 energy power: at the start of your turn, trigger your next orb's passive (twice) | one orb passive | 1.21 | 1.23 | 18 19 22 24 23 24 24 24 24 |
| + Defragment (not a spike) | 1 energy power: gain 1 (2) Focus | nothing | 1.17 | 1.22 | 19 20 22 23 23 23 23 24 23 |
| + Biased Cognition (decays) | 1 energy power: gain 4 (5) Focus; lose 1 Focus each turn | -1 Focus | 0.74 | 0.75 | 21 23 25 25 22 21 18 17 16 |
| Watcher starter | | | 1.18 | 1.16 | 19 23 26 27 27 27 27 27 27 |
| + Deva Form | 3 energy power, ethereal (not ethereal): at the start of your turn gain energy, 1 more each turn | +1, +2, +3 ... energy | 1.66 | 2.23 | 13 11 21 29 29 27 26 26 25 |
| + Devotion | 1 energy power: at the start of your turn, gain 2 (3) Mantra; 10 Mantra enters Divinity (triple damage, +3 energy) | +2 (3) Mantra | 1.51 | 1.55 | 16 19 24 27 27 36 35 30 26 |
| + Devotion+ | | | 1.64 | 1.86 | 16 19 24 27 36 35 28 36 34 |
| + Battle Hymn | 1 energy power (innate when upgraded): each turn add a Smite (1 energy, 12 damage, retain) to your hand | one Smite | 1.65 | 1.74 | 16 26 40 45 45 45 45 45 45 |

The starters, at A20 [read]: Ironclad 5 Strike, 4 Defend, Bash, Ascender's
Bane, 75 max HP, 68 HP, Burning Blood. Silent 5 Strike, 5 Defend, Neutralize,
Survivor, Ascender's Bane, Ring of the Snake. Defect 4 Strike, 4 Defend, Zap,
Dualcast, Ascender's Bane, Cracked Core. Watcher 4 Strike, 4 Defend, Eruption,
Vigilance, Ascender's Bane, Pure Water. 3 energy, 5 cards a turn.
`spikes.json` holds each card's effect as data.

**In a built deck** [inferred]. Each deck is built from the cards most often
held by `dump-a20-heart` decks that hold the spike (section 2 counts), cut to
the cards the model plays. "Lift" is the deck's G9 minus the same deck's G9
without the spike. The Watcher deck adds Prostrate for Mantra: 44% of Devotion
decks hold it, 17% of Deva Form decks.

| Built deck | G9 | G9 with the spike upgraded | G9 without the spike | Lift | Damage a turn, turns 1 to 12 |
|---|---|---|---|---|---|
| Ironclad, Demon Form (Bash, 2 Shrug It Off, 3 Defend, 2 Strike, Heavy Blade, Limit Break, Battle Trance, Offering, Pommel Strike, Whirlwind, Sword Boomerang, Inflame, Ascender's Bane) | 4.24 | 5.35 | 0.99 | +3.25 | 13 19 36 46 65 77 87 97 106 117 124 136 |
| Silent, Noxious Fumes (Catalyst, Deadly Poison, Bouncing Flask, Crippling Poison, Poisoned Stab, 2 Backflip, Acrobatics, Adrenaline, Footwork, Leg Sweep, Neutralize, Survivor, 4 Defend, 2 Strike, Ascender's Bane) | 3.51 | 3.84 | 2.37 | +1.14 | 8 12 18 25 31 37 40 45 48 51 54 58 |
| Watcher, Deva Form (Eruption, Vigilance, Tantrum, 2 Talk to the Hand, Rushdown, Flurry of Blows, Wallop, Mental Fortress, Inner Peace, Fear No Evil, Cut Through Fate, 2 Defend, Strike, Prostrate, Ascender's Bane) | 3.23 | 3.35 | 2.03 | +1.19 | 16 20 29 45 56 61 67 72 70 68 68 70 |
| Watcher, Devotion (the same deck) | 2.38 | 2.49 | 2.02 | +0.36 | 19 22 30 46 59 53 55 60 52 58 58 53 |
| Defect, Echo Form (2 Defragment, Biased Cognition, Loop, Capacitor, Glacier, 2 Coolheaded, Ball Lightning, Cold Snap, Compile Driver, Zap, Dualcast, 3 Defend, Strike, Ascender's Bane) | 1.29 | 1.29 | 1.05 | +0.24 | 11 14 18 24 27 24 21 18 16 14 13 12 |

The Defect row is not a usable control: its frost orbs and Biased Cognition's
decay make the modelled deck weaker than the Defect starter. Real Defect wins
scale through Focus, orb slots and Electrodynamics, which the model does not
capture.

**The big turn** [inferred]. The median best turn in the first 9 turns:
Ironclad starter 27, with Demon Form 72 (81 with another seed), with Demon
Form+ 93, with Brimstone 90; the built Demon Form deck 141 (191 upgraded); built Watcher Deva 101. Against
the act's encounter HP at A20 [inferred, `reference-parity.md` section 2;
weighted median, mean in brackets]: Act 1 normal 48 (49), elite 114 (109), boss
250 (223); Act 3 normal 159 (153), elite 240 (320), boss 530 (584).

**By hand** [inferred; R1-verify]. Each control played forward from its
published text: the card in the opening hand and played on turn 1, then three
6-damage Strikes a turn (fewer on turn 1 by the card's cost). The Defect adds
its Cracked Core Lightning passive, 3 a turn; poison counts in the turn whose
enemy turn it ticks in; the Watcher stays in neutral stance. The model draws
the card at random, so its first third often comes before the card is played.

| Control | G9 by hand | t8/t2 by hand | Damage, turns 1 to 9 | G9 in the model | G9 in the model, card in the opening hand |
|---|---|---|---|---|---|
| Starters | 1.00 | 1.00 | flat: 18 a turn (Defect 21) | 0.95 to 1.19 | 0.95 to 1.19 |
| Demon Form | 3.33 | 2.50 | 0 24 30 36 42 48 54 60 66 | 4.11 | 3.68 |
| Demon Form+ | 3.86 | 3.00 | 0 27 36 45 54 63 72 81 90 | 4.98 | 4.26 |
| Brimstone | 2.20 | 2.20 | 24 30 36 42 48 54 60 66 72 | 2.33 | 2.33 (a relic) |
| Shuriken (third attack every turn) | 1.86 | 1.86 | 18 21 24 27 30 33 36 39 42 | 1.51 | 1.51 (a relic) |
| Noxious Fumes | 1.47 | 1.30 | 12 20 21 22 23 24 25 26 27 | 1.50 | 1.50 |
| Noxious Fumes+ | 1.77 | 1.57 | 12 21 23 25 27 29 31 33 35 | 1.88 | 1.86 |
| Echo Form | 1.42 | 1.00 | 3 27 27 27 27 27 27 27 27 | 1.69 | 1.60 |
| Deva Form, three attacks in hand | 1.29 | 1.00 | 6 18 18 18 18 18 18 18 18 | 1.66 | 1.52 |
| Deva Form, Strikes for all the energy | 3.00 | 2.50 | 6 24 30 36 42 48 54 60 66 | | |
| Devotion | 1.00 | 1.00 | 18 18 18 18 18 54 18 18 18 | 1.51 | 1.26 |
| Devotion+ | 1.67 | 3.00 | 18 18 18 18 54 18 18 54 18 | 1.64 | 1.63 |
| Battle Hymn | 1.09 | 1.00 | 18 24 24 24 24 24 24 24 24 | 1.65 | 1.42 |
| Inflame (not a spike) | 1.12 | 1.00 | 16 24 24 24 24 24 24 24 24 | 1.46 | 1.36 |
| Footwork (not a spike) | 1.12 | 1.00 | 12 18 18 18 18 18 18 18 18 | 1.05 | 1.07 |
| Loop | 1.14 | 1.00 | 15 24 24 24 24 24 24 24 24 | 1.21 | 1.17 |
| Defragment | 1.10 | 1.00 | 16 22 22 22 22 22 22 22 22 | 1.17 | 1.14 |
| Biased Cognition | 0.83 | 0.75 | 19 24 23 22 21 20 19 18 18 | 0.74 | 0.66 |

By hand, Devotion's one Divinity turn falls on turn 6, in the middle third,
where the 9-turn measure does not look; the model with the card in the opening
hand agrees (1.26). `spikes.json` holds these lines as `by_hand` on each
control.

## 4. The fight model

[inferred] One target that never dies, always intends to attack, never blocks
and has no Artifact. A turn's damage is everything the player deals in it:
attacks, orb passives and evokes at the end of the turn, and the poison tick at
the start of the enemy turn that follows. Strength adds to each hit;
Vulnerable multiplies by 1.5 and rounds down; Wrath doubles and Divinity
triples attacks; orb damage ignores Vulnerable. Ascender's Bane takes a hand
slot until it exhausts at the end of the turn it is drawn.

The player is greedy: free draw and energy first, then powers, then the play
that adds the most damage per energy, then Block. Limit Break waits for 4
Strength; Catalyst waits for 6 Poison. The Watcher enters Wrath and leaves it
only with leftover energy, which keeps the starter in Wrath more than a person
would; the Watcher rows read high. 4,000 fights a row, 12 turns, fixed seeds.
The model is R1's own (scratchpad `r1/scripts/sim.py`); a Spire simulator
such as sts_lightspeed would check it. Two timings differ from the game: Shuriken's Strength
applies to the attack that earns it, and Echo Form doubles a card on the turn
it is played. Fixed, no row moves by more than 0.01.

## 5. What the controls say about the measure

- **Demon Form clears 3 times.** DESIGN 5.5 says Demon Form "reaches about
  2.5 times from turn 2 to turn 8", so the ledger's "3 times†" would fail it.
  That figure is one Strike's damage: 6 + 2 against 6 + 14 [inferred]. On the
  measure 5.5 defines, last third against first third, Demon Form reads 4.1
  in the model. By hand, with Demon Form in the opening hand and three Strikes
  a turn after it, turns 1 to 3 deal 0, 24 and 30 and turns 7 to 9 deal 54, 60
  and 66: 3.3 [inferred]. Upgraded, 3.9.
- **In the model, the weak spikes sit on top of a one-time buff.** On the
  starter at L = 9, Noxious Fumes (1.50), Devotion (1.51) and Shuriken (1.51)
  read within 0.05 of Inflame (1.46), which adds Strength once and never
  again. Inflame reads that high for two reasons: the model often draws it on
  turn 2 or 3, so the first third holds turns without it (1.36 with it in the
  opening hand), and the Ironclad starter itself climbs to 1.19 (Ascender's
  Bane takes a turn-1 slot; Bash's Vulnerable helps the turns after). Noxious
  Fumes and Devotion sit on other starters: against its own starter, Noxious
  Fumes reads 1.58 times (1.50 over 0.95) and Inflame 1.23 times. With the card
  in the opening hand, the model gives Inflame 1.36, Noxious Fumes 1.50 and
  Shuriken 1.51, but Devotion 1.26; by hand, Inflame 1.12, Noxious Fumes 1.47,
  Shuriken 1.86 and Devotion 1.00. t8/t2 separates
  Noxious Fumes (1.68) from Inflame (1.35) but not Shuriken (1.38). A longer
  fight (L = 12) separates Noxious Fumes (1.60) from Inflame (1.32) but drops
  Deva Form to 1.35, because a starter hand cannot spend the energy.
- **Strong controls separate cleanly**: Demon Form 4.1 (5.0 upgraded), Brimstone
  2.3, Noxious Fumes+ 1.9, Echo Form 1.7, against the starters' 0.95 to 1.2.
- **Defensive spikes do not register.** Footwork reads 1.05. Wraith Form,
  Barricade and After Image scale defence; a damage measure cannot see them.
- **A built deck can grow without its spike.** The modelled poison deck
  reads 2.37 without Noxious Fumes (poison stacks from Deadly Poison, Bouncing
  Flask and Catalyst), and the Watcher deck 2.0 (stances and draw). The
  Ironclad deck without Demon Form is flat (0.99).
- So "the lower passing control" in 5.5 decides how low the line falls, and
  so does when the card is drawn. In the model, a line that rests on Noxious
  Fumes on a starter lets a one-time buff pass too. With the card in the
  opening hand the gap opens (Inflame 1.36 against Noxious Fumes 1.50 in the
  model; 1.12 against 1.47 by hand), but Devotion falls below Inflame.
  Read against its own starter, Noxious Fumes (1.58) clears Inflame (1.23);
  Shuriken (1.27) and Devotion (1.28) still do not.

## 6. Limits

- The dump cannot see damage a turn, so section 1's figures are proxies. A
  one-turn kill of Gremlin Leader or Reptomancer ends the fight when the
  leader dies, so the proxy also counts targeted kills.
- Holding is not playing (section 2).
- The model has no enemy actions, no healing and no deaths. It measures what a
  deck deals, not what it survives.
- Card values are the wiki's, which describe the final build. Whether any of
  these cards' numbers changed between the dump's 2020 builds and the final
  build was not checked.

## How to check

1. Section 1: from the dump range in `reference-parity.md`, take A20 runs with
   `victory` and `floor_reached` 57, release builds, no beta, daily, endless,
   seeded or trial runs. A big turn: any `damage_taken` entry on floor 18 or
   later, in a room marked `E` or `B`, other than "The Heart", with `turns`
   1 (or 2). Holdings: `master_deck` card IDs with "+1" stripped; relic names
   in `relics`. The expert: `https://baalorlord.tv/runs/<id>/raw` for each won
   run in the profile 0 list.
2. Section 3: card text on the wiki's card tables; rerun any row by hand for
   the first turns, or with an independent simulator.
