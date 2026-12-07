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

## 2. Loose (built) and extra loose (for its own step)

Loose is the default game and is what this step built. Extra loose goes a step further the same way and is built by its
own step after this one (BRIEF 5.11); these are the designers' extra-loose faces for it, with the loose face beside.

| card or rule | loose (built) | extra loose (the designers') |
|---|---|---|
| Exposed (rule 74/76) | x1.5, kept the first drop | x1.75, kept the first drop (or Blackjack, a relic that sets it) |
| Shaken (rule 75) | a third | a third (a deeper cut narrows every fight's spread: the opposite of swingier) |
| Bad Temper | 2 energy, +2 Grit a turn (+3 upgraded) | 2 energy, +3 (+4); or Nothing to Lose (+2 Grit and 1 Bleeding on you a turn, cost 1/0) |
| Dutch Courage | 1 + Drunk, doubled, Exhaust; upgraded +1 energy | 2 + Drunk, doubled; upgraded without Exhaust |
| Haymaker | 15 + 2 a Grit (20 + 4), Spent: 1 Grit | 15 + 3 a Grit (20 + 5) |
| Throw Him Out | 12, then 8 to all and Fill 1 (16, 10) | 14, then 10 (18, 14) |
| Mean Drunk | +1 Grit a drink | +2 |
| The Long Con | 1 (0): 3 Bleeding to all a turn | 1 (0): 4 to all |
| Rub Salt In | 2 then double, Exhaust; upgraded the room | 3 then triple; Exhaust kept (geometric otherwise) |
| Twist the Knife | apply 2, 4 + 2 a stack (3; 4 + 3) | apply 3, 4 + 3 (4; 4 + 4) |
| Con Artist | 1 (0), 4 a status | 1 (0), 5 |
| Dead to Rights | 1 (0), +1 Grit a scry | 1 (0), +2 |
| Paper Trail | 1, 3 + 1 a card scried (3 + 2) | 3 + 2 (3 + 3) |
| On the Payroll | 2 (1), a card a Paired card | 2 (1), a card and an energy a Paired card |
| Jimmy | 3 twice plus once a Paired card (4) | 4 (5) |
| Airtight Case | 2 (1), 2 + 2 a filled step to all | 3 + 3 |
| Method | 1 (0), 2 Grit a Hunch | 3 Grit a Hunch |
| Throw the Book at Him | up to 3, 5 a hit (7), Exhaust | up to 5, 6 a hit (8 and no Exhaust) |
| Theory | 3 a hit (4) | 4 (5) |
| Needle Beer | 3 a hit, twice plus a Drunk (4) | 4 (5) |
| Black Coffee | a card plus one a Drunk, Drunk 0, Exhaust; upgraded 0 | and gain 1 energy |
| Lead Pipe | +1 Grit a kill | +2 |
| Thermos | up to 10 | the same |

Not built here, each a good idea left for a step that can give it several users (section 1): Again (One-Two and Sap, a
new rule 186), a card that calls the next wave (Last Call), Straight Razor's hit hook, Press Clippings (a count of elites
closed), Calling In Favors (keys in the deck), the hot tip (an elite lead lost if not followed next day).

## 3. Every cap and condition that remains, and the job each does that is not safety

- **Rule 160, 30 plays a turn**: the one true infinite the engine stops (a zero-cost draw loop would never end a turn).
  Held by the wiki example `thirty-plays` (Pick the Lock x40: the 31st play is refused) and lint 12 (no set of 3 or fewer
  cards and relics gives back more energy and cards than it uses). No card built here makes a loop: the doublers that
  would grow geometrically on every redraw Exhaust (below), and On the Payroll draws once a turn, from the hand drawn.
- **Lint 22 / constraint 22, anti-farm**: nothing that outlasts the encounter (healing, gold, cards, relics) is earned
  without limit by the turn, the kill, a drink, a status or a spend. Grit, statuses, energy and the spend limit end with
  the encounter (rules 83, 97) and grow without limit.
- **Prize Belt** (spend limit 2 or less): a real loop with Double Shift and kills that refill (the case's pace).
- **Drunk 10** (rule 81): the owner's rule. **Hand of 10, spend limit at least 1** (rules 18, 23): rules of the table.
- **Index Box** (all 5 symbols): at 4 it fires on most hands of any deck, a free play-and-spend every turn, a cracking
  engine; the case side keeps its multipliers and stays easier than fighting, not trivial (BRIEF 5.8).
- **Exhaust as timing, not safety**: Dutch Courage and Rub Salt In (doubling on every redraw is geometric: a fight that
  ends on turn 6 whatever happens, not breaking it a little; when to double is the decision), Throw the Book at Him (one
  burning a fight; its own count grows with each burning), Knuckle Up (Spire's Inflame), Black Coffee, Bathtub Gin, Under
  the Table and the rest of part 4's loop list (each guards a real loop of energy and cards).
- **Thermos 10**: the printed top a meter needs (readability), not 3.
- **Counts, not caps**: Every Angle's four statuses, Theory's five symbols, Closing In's steps, Airtight Case's steps:
  each counts a quantity the screen shows.
- **Conditions that are the card's identity**: the window's 3 (Eyes Open, Case Board, Telegraphed, Cross-Check: Snoop's
  own Scry 3 opens it), Rap Sheet's Exposed and Bleeding, the turn-1 relics, "if this defeats the target", Paired.
- Removed: Mean Drunk's stop at 4, Bad Temper's 5 (the card is now the Demon Form), Lead Pipe's 4, Rap Sheet's third
  status, the window's 4 (5 on Eyes Open's upgrade, which made the upgrade worse).

## Progress (3)

- The refit (`sim:fit --hard --runs 40 --rounds 1 --build-value out/tc/build-value.json --bench-acts 1`; a build model
  fitted first on the new content, 221 builds benched, held-out r2 0.275): labels look one act past Act 1. 792 label
  jobs, 3,220 s at load 15-17. Two bot defects found by it and fixed with behaviour tests (run-policy.test.ts):
  - the census never measured `scriedThisEncounter` (Paper Trail's count) and priced it at the default 1;
  - Bleeding on an enemy was a "debuff" beside Exposed and Shaken, whose weight fitted to 0, so the refit expert took
    The Long Con on 0 of 57 offers; it is damage now (n stacks tick n, n-1, ... 1), and it takes it on 38 of 42.
  Refit from the saved labels after both (13 s): held-out decisions lose 59.2 HP of act-and-bench value (the start table
  80.0, a random pick 149.9), lambda 100.
- The refit expert (`table-r2`, Hard, dev[0..300), paired with the shipped table on the same content): won 96.0% (+0.7
  against the shipped 95.3%), act damage 52.0 (68.2), Study 3.0 a run and 6 upgrades, Rest 0, Fence 1.0; ordinary 3.3
  turns, 4.0 HP; elites 7.8 turns, 12.2 HP; the boss 11.6 turns, 13.9 HP. It builds Block and draw (Duck upgraded
  twice), slow and safe: the census's finding that draw and Block pay on Hard in Act 1, learned by the policy.
  The STAND-IN bench of its leaving builds -15.3 [-18.1, -12.6] against the shipped table's -16.7 [-19.9, -13.4]
  (34 and 39 builds, not paired).
- So the late fights must punish a slow deck. Probed on the refit expert: the Ragman's Grit 3 a debt and 2 a count with
  the elites' 2: won 91.0% (-5.0), boss 17.0 HP, elites 13.7 HP, but lint 1 fails his Vault from Call in a Debt 2 (a
  lens or key deck of one symbol wins 8 of 20); the Ragman stays. Built: Big Sal's Count the Money and the Professor's
  Hold Forth gain 2 Grit (was 1): won 93.7% (-2.3 [-4.3, -0.4]), elites 13.7 HP (+1.3), passing lint 1.
