# tune-cards: the damage, status, spike and card rework, and the enemy growth that plans for it

Task (2026-12-06, BRIEF 5.8, 5.10, 5.11, 5.13, 5.14 and the late notes): judge the five designs
(tune-cards-design-{burst,multiply,statuses,spikes,turn}.md) and the research (tune-research-bold.md), build the chosen
set (status rules, caps, spikes, reworked and new cards and relics), plan enemy growth for the bold build, write
acts-growth-targets.md, set healing on Hard, measure on Hard first against the strongest line. Labels: measured,
inferred, guess.

## Progress

- start: merged hyperdraft-yard-design-64a80661 (88854999). rulings.md identical. owner-late-notes.md read (5.14:
  full or near-full heal between acts; optional steps always pay something small, owned by the card-building step;
  rarity: each rare its own identity, a rare simply always welcome is fine too; the card view carries rarity).

## 1. The judgment: the five designs side by side, and the set chosen

What the owner's sentences ask (BRIEF 5.8, 5.10, 5.11, 5.14 and the late notes), as the test for every pick: several
systems that multiply in every deck; a Demon Form-shaped spike in every deck that needs no narrow condition; a big
turn; Exposed, Shaken and Bleeding that matter; no cap kept for safety; not samey; every card exactly its text; a card
that makes a decision over one that is merely strong; a new mechanic only where several cards and later acts use it.

| deck | burst | multiply | statuses | spikes | turn | chosen |
|---|---|---|---|---|---|---|
| Bruiser | Dutch Courage as Last Call (Drunk to Grit, doubled), Haymaker x3 Grit + Spent Grit, Throw Him Out splash | Hard Case (+2 Grit a turn), See Red (double), Haymaker x3 | - | Bad Temper reworked (+2 Grit a turn), Knuckle Up as a doubler, Mean Drunk uncapped | Nothing to Lose (+2 Grit, 1 Bleeding on you), Lead with Your Chin, Throw Him Out (common) | **Bad Temper** the grower (spikes/multiply: one Demon Form, kept in place), **Dutch Courage** the multiplier (burst: the measured spike, 54 of 54 taken), **Haymaker** Heavy Blade with Spent Grit (burst), **Throw Him Out** with the splash and Fill kept (burst), **Mean Drunk** and **Lead Pipe** uncapped |
| Grifter | Twist the Knife (cash-in) | Bad Blood (fumes, rare), Rub Salt In (Catalyst) | fresh rule, The Long Con (fumes), Bad Blood (room Catalyst), Twist the Knife, Con Artist retuned | The Long Con widened, Bad Blood (fumes, uncommon) | - | **The Long Con** the grower (3 Bleeding to all a turn), **Rub Salt In** the multiplier (in Cold Feet's slot; the upgrade aims at the room), **Twist the Knife** the cash-in (burst's floor), **Con Artist** at 1 for 4 |
| Legwork | Paper Trail (scried this turn) | The Whole Picture (+1 draw), Paper Trail (scried this encounter) | - | Dead to Rights (Grit a scry) | - | **Dead to Rights** the grower (the deck's own action pays Grit), **Paper Trail** the growing hit (scried this encounter: one new count), Case Board, Telegraphed, Cross-Check and Eyes Open loosened |
| Fixer | Jimmy as an Attack | On the Payroll (draw a Paired), Calling In Favors | - | On the Payroll (energy a Paired) | - | **On the Payroll** as draw (multiply measured the energy face do nothing, the hand runs out first), **Jimmy** the fixer's first Attack |
| Scholar | Throw the Book at Him (Fiend Fire) | Method (Hunch to Grit), Theory merged with Elementary | - | Airtight Case (2 + 2 a filled step to all, a turn) | - | **Airtight Case** the spike (the case's progress becomes damage: the scholar's own system), **Method** (uncommon, the Hunch grows Grit), **Throw the Book at Him** (the big turn from Exhausted cards), **Theory** merged with Elementary as hits |
| any | Needle Beer (hits a Drunk), Black Coffee (cards a Drunk), One-Two and Sap (new rule Again) | Press Clippings (Grit a closed elite) | Blackjack (Exposed 75%), Straight Razor (new hook) | Fighting Drunk, Razor in the Hatband, Bad Reputation, Thermos 10 | Last Call (call the wave), Black Coffee (energy a Drunk), Blackjack, Bloody Shirt | **Needle Beer**, **Black Coffee** (cards a Drunk, burst's), **Thermos** to 10; One-Two, Last Call and the new hooks not built (below) |

Rules chosen:
- **Exposed outlasts the turn it is applied in** (Spire's own rule for Vulnerable a player applies): Exposed you apply
  to an enemy during your turn loses no stack when the enemies' statuses next drop. Rule 76 says it (number kept),
  rule 53 points to it. Rough Up's 1 Exposed covers this turn and the next. Not on Shaken (it already covers the enemy
  turn it is for: the statuses design's 2.3) and not on statuses enemies put on you.
- **Shaken cuts a third** (rule 75): the census's 33% arm, "a little bit more". It applies both ways, as rule 75 does.
- **Bleeding keeps rule 77** (ticks, then loses 1): Spire's poison, which players know. The statuses design's fresh
  Bleeding is not taken: it makes whether a stack decays depend on whether that enemy was fed this turn, a second
  hidden state on one chip, and The Long Con at 3 a turn without it grows the stack as fresh's 2 a turn does (2, 4,
  6, 8, 10 against 2, 4, 6, 8, 10 as turns 2 to 6 start: inferred from rule 77). Bleeding becomes a plan through the
  cards, as poison is in Spire.
- No new rule number: Again (One-Two, Sap), a card's call (Last Call) and Straight Razor's hook each serve one card or
  relic in Act 1 and need a client ask; each is a good idea left for a step that can give it several users.

Why these and not the others:
- **One Demon Form per deck, each in the deck's own currency** (not samey): Grit by the turn (Bad Temper), Bleeding on
  the room (The Long Con), Grit by the scry (Dead to Rights), cards by the pairs (On the Payroll), damage by the case's
  progress (Airtight Case). Two are Grit, but each road in is the deck's own action. Hard Case and Nothing to Lose are
  the same card as Bad Temper reworked; keeping Bad Temper's name keeps its picture and its slot. Nothing to Lose's
  price in HP is the better decision, but it needs the bot's own-Bleeding price fixed first and costs the expert at
  Act 1's numbers; noted as the extra-loose alternative.
- **One multiplier per axis that needs the base first**: Dutch Courage (Grit doubled, from Drunk), Rub Salt In
  (Bleeding doubled), Throw the Book (the fight's Exhausts), Paper Trail (the fight's scries), Jimmy (the held Pairs).
  Knuckle Up stays Inflame (a second doubler in one deck is samey).
- **The big turn**: Dutch Courage on drinks, Haymaker x3 Grit, Throw Him Out's splash into the wave that comes in.
- **Statuses that pay**: Twist the Knife and Con Artist on Bleeding and statuses; Exposed outlasting its turn.
- **Rarity** (late notes 3, 5): every Demon Form but Method is rare and is its deck's swingiest card; the multipliers
  and cash-ins are uncommon, so a run without rares still finds a spike; the bodies stay common (Flurry after Bad
  Temper, Cheap Shot after The Long Con, Peephole after Dead to Rights, Pick the Lock after On the Payroll).
- **The merges** (act1-rulings 16-17): Elementary into Theory (one card read from two places), Cold Feet into Beat Him
  to It (3 rival cases), Second Opinion into Off the Books (both fill an optional step). The three freed slots take
  Rub Salt In, Throw the Book at Him and Method. The pool stays 100 and every deck 4/6/3.
- **Slots taken by cards no player takes** (the census and the spikes design's take tables, Hard): Ahead of the Story
  0 of 52 (Dead to Rights), Double Dealing 0 of 46 (On the Payroll), Leap of Logic 0 of 51 (Airtight Case).

## Progress (2)

- Built, unit 1 (rules, caps, cards, relics, tests, bible, wiki, art, client ask):
  - Rule 76: an enemy keeps its Exposed the first time after you put Exposed on it (EnemyState.exposedFresh, set by
    any Exposed your cards, Habits or relics apply, cleared at rule 53's drop; Calling Card's start-of-fight Exposed now
    covers turns 1 and 2). Rule 75: Shaken a third (6667 bps: an Exposed and Shaken hit is exactly its number). Rules
    53, 65, 173 follow; EnemyView.exposedFresh and the text game's mark; SCHEMA 11.
  - Caps: Mean Drunk and Lead Pipe uncapped; Thermos 10; constraint 22 and lint 22 narrowed to their anti-farm job
    (nothing that outlasts the encounter, healing and rewards, without limit); Rap Sheet to Exposed and Bleeding;
    Case Board, Telegraphed, Cross-Check and Eyes Open (both faces) to 3. Index Box kept at 5: at 4 it fires on most
    hands, a free play-and-spend every turn, a cracking engine (its job, written in the code).
  - Cards as judged in section 1. The merges remove Cold Feet, Second Opinion and Elementary; Ahead of the Story,
    Double Dealing and Leap of Logic leave for Dead to Rights, On the Payroll and Airtight Case. 100 cards, 149 symbols,
    18 wild, every deck 4/6/3.
  - Engine: a count `scriedThisEncounter` (EncounterState.scried, kept by revealNext); the renderer prints "Double your
    Grit." and "Double the target's / each enemy's Bleeding."; applyStatus's and damage's one-target paths read the
    amount aimed at that target (a regression: Rub Salt In upgraded with one enemy on the board doubled 0); an
    operation aimed at all enemies that reads `chosen` in its number does not make the card targeted (needsTarget).
  - Tests rewritten for every changed card (behaviour, both faces); the plan truth test now tells a wave the enemy turn
    brings (a room Bleeding cleared) from one the spend brings; the drink test holds its original defect (no drink with
    no energy left); the newcomer's fit to pilot-1 refit (its picks were made on the old texts: -1.271 on all).
  - Manual 11,949 words: the glossary points to the section for a rule over 25 words (40 before).
  - Hand run re-recorded on seed 16 (seed 19 no longer plays a Both card). Trace re-recorded (content changed).
- Built, unit 2 (the late notes, BRIEF 5.14): every optional step pays something small beside its flag (the cufflink 10
  gold, Tuesday's marks an extra card reward, the water tower's chalk mark a 3 HP heal; the glovebox and the coffee
  already paid); a reward and a heal printed about a step read "gives" and "heals". The hot tip (an elite lead lost if not
  followed next) is not built: it needs a lead that expires, a rule of its own, left Open. Every card face in the
  observation carries its rarity (client ask written). Rule 101: the heal after a boss is all your missing HP (Hard 90%,
  rule 133): near-full on Hard until Act 2 says otherwise; it moves no Act 1 number (the run ends at the boss).
- Measured before the growth (the shipped run policy, the expert, Hard, dev[0..300), `out/tc/expert-hard-v1`): won 97%
  (the census's 91.7% before the cards), act damage 63.5 (73.2); ordinary 3.8 turns, 6.5 HP; elites 4.3 turns, 7.9 HP;
  the boss 7.8 turns, 16.5 HP, damage a turn 23/47/139, best turn 49/75/139 (census 39/53/94). The cards made Hard easier,
  as every designer warned, so the late fights grow with them (BRIEF 5.10).
- Fight only, the forced lines' builds with their deck's power added (`out/tc/fights.sh`, 40 builds a line, every elite
  and boss form twice, 70 HP on day 11): boss turns, best turn med/P90/max, the power's own reading:
  - the expert's mixed builds 7.1, 60/93/180; with Bad Temper 6.2, 80/120/180, Grit 9.6 as turn 6 starts;
  - the bruiser with Bad Temper and Dutch Courage 5.3, 88/136/255, Grit 12.7 at turn 6 in 100% of fights;
  - the grifter with The Long Con and Rub Salt In 7.1, 59/80/164, Bleeding 29% of the boss's damage, 15.1 stacks at t6;
  - legwork with Dead to Rights 7.4, 59/85/142, Grit 5.0 at t6; the fixer with On the Payroll 8.0, 64/98/142;
  - the scholar with Airtight Case 9.6, 44/66/98: fight only asks 99 of every symbol step, so no step fills and the
    Habit deals its 2 alone; its number is read in whole runs, not here;
  - the owner's deck with Bad Temper 6.9, 72/111/195.
  Exposed is 20% of the expert's boss damage (the census's target band 20-25%; 16% before).
- Probes of the growth (old policy, expert, Hard, paired with v1): elites x1.25 and the Ragman 175: elites 4.9 turns 9.3
  HP, boss 8.5 turns 18.3 HP, won 95%; elites x1.4 and the Ragman 190: elites 5.3 / 10.5, boss 8.8 / 20.0, won 94%.
- Built: Big Sal 50, the Professor 62 (x1.4), the Ragman 180 (x1.2). Two caps from lint 1 (a deck of one symbol closes
  every case): the Peacoat fails it from 50 (kept at 48; the expert meets him in a tenth of its runs) and the Ragman's
  Vault from 185 for a book deck (180 is the most it allows). Measured (`expert-hard-v2`, paired with v1): won 95.3%
  (-1.7 [-3.4, 0.1]); elites 5.2 turns, 9.8 HP (+0.9 turns, +2.0 HP); boss 8.5 turns, 18.8 HP (+0.7, +2.3). Ordinary fights
  unchanged (3.8 turns, 6.6 HP). Run-level numbers wait for the refit.
