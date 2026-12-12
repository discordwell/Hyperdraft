# Mechanic share in Slay the Spire: how much of a character's pool acts on its core mechanics

Research note, 2026-12-12. It counts, from Slay the Spire's own card and
relic lists, the share of each character's cards and relics that act on that
character's core mechanics. A YARD game's card-pool stage can then be held to
a measured share instead of a guess. The lists behind every count are in
section 5, so a second person can recount.

Tags: **read** (a source states it), **counted** (counted from the lists in
section 5), **proposed** (a recommendation, not a measurement). Every share
names what it is a share of.

## 1. The ask

The owner played the third YARD game (beast) on 2026-12-12 and said its
mechanic is too thin:

> "A lot of things have to interact with the mechanic for them to be
> interesting. Look at the Silent. Look at how many cards involve poison
> interactions. How many relics involve poison interactions? Same for Shivs.
> Those are her two core mechanics. Look at ratios. Same for Ironclad and
> Exhaust. This is Slay the Spire."

This note answers "look at ratios".

## 2. The answer

[counted] **Strict** counts the cards that make the mechanic, pay it off, or
both. **Wide** is strict plus the cards that only carry its keyword (bears) or
never name it but are plainly stronger with it (leans). Section 4 defines each
role. Card shares are of the character's own 75 cards, starters included, or
of those 75 without its starter cards (71 for the Silent, Defect and Watcher,
72 for the Ironclad). Relic shares are of the character's own relics (11 for
the Silent and Ironclad, 9 for the Defect and Watcher), and of every relic it
can find: its own plus the 139 shared ones (150, or 148). A relic cell gives
the strict count, and the wide count too where it differs.

| Mechanic | Cards strict, of 75 | Cards wide, of 75 | Strict, without starters | Wide, without starters | Own relics | All relics it can find |
|---|---|---|---|---|---|---|
| Silent: poison | 9 (12.0%) | 9 (12.0%) | 9 of 71 (12.7%) | 9 of 71 (12.7%) | 3 of 11 (27.3%) | 3 of 150 (2.0%) |
| Silent: shivs | 5 (6.7%) | 10 (13.3%) | 5 of 71 (7.0%) | 10 of 71 (14.1%) | 1 of 11 (9.1%); wide 2 (18.2%) | 1 of 150 (0.7%); wide 5 (3.3%) |
| Silent: either, a card counted once | 14 (18.7%) | 18 (24.0%) | 14 of 71 (19.7%) | 18 of 71 (25.4%) | 4 of 11 (36.4%); wide 5 (45.5%) | 4 of 150 (2.7%); wide 8 (5.3%) |
| Ironclad: exhaust | 11 (14.7%) | 25 (33.3%) | 11 of 72 (15.3%) | 25 of 72 (34.7%) | 1 of 11 (9.1%) | 5 of 150 (3.3%) |
| Ironclad: Strength (his own) | 7 (9.3%) | 13 (17.3%) | 7 of 72 (9.7%) | 13 of 72 (18.1%) | 2 of 11 (18.2%) | 8 of 150 (5.3%) |
| Ironclad: either, a card counted once | 18 (24.0%) | 34 (45.3%) | 18 of 72 (25.0%) | 34 of 72 (47.2%) | 3 of 11 (27.3%) | 13 of 150 (8.7%) |
| Defect: orbs and Focus | 30 (40.0%) | 30 (40.0%) | 28 of 71 (39.4%) | 28 of 71 (39.4%) | 9 of 9 (100%) | 9 of 148 (6.1%) |
| Watcher: stances | 24 (32.0%) | 24 (32.0%) | 22 of 71 (31.0%) | 22 of 71 (31.0%) | 3 of 9 (33.3%) | 3 of 148 (2.0%) |

## 3. What the numbers say

- Strict share of the character's 75 cards, lowest first: shivs 6.7%, Strength 9.3%, poison 12.0%, exhaust 14.7%, stances 32.0%, orbs 40.0%. The owner's three examples are shivs, poison and exhaust, at 6.7% to 14.7%.
- A character with one core mechanic (Defect, Watcher) puts 32.0% to 40.0% of its 75 cards on it. A character with two splits 18.7% (Silent) to 24.0% (Ironclad) of its cards between them.
- Most of exhaust's wide share is cards that only carry the keyword: 14 of its 25 wide cards. Shivs' wide share is twice their strict share (10 cards against 5), all from leans. Poison, orbs and stances have no bears or leans.
- Shared relics barely touch these mechanics. Of all the relics a character can find, 2.0% to 6.1% act on a mechanic (wide), against 9.1% to 100% of its own relics. Every mechanic has at least 3 relics the character can find acting on it, and at least 1 own relic that makes or pays it.
- Leaving out the starters moves no strict share by more than 1.0 point and no wide share by more than 1.9 points.

## 4. Method, and the two counts

### Sources and pools

- [read] The five list pages Silent_Cards, Ironclad_Cards, Defect_Cards,
  Watcher_Cards and Relics, and the wiki's data modules Module:Cards/data and
  Module:Relics/data, which each card's and relic's own page renders its text
  from. They were fetched on 2026-12-12 with
  `curl -s -m 30 -A "Mozilla/5.0 (research script)" "https://slay-the-spire.fandom.com/api.php?action=parse&page=<Page>&prop=wikitext&format=json"`.
  The wikitext is at `.parse.wikitext["*"]`. Three seats fetched the list
  pages separately that day, and the three copies are byte-identical (SHA-1
  of the wikitext: Silent 46d8e349, Ironclad a0ce030a, Defect fc7ddcd9,
  Watcher f18dcb4c, Relics c253e708).
- [counted] Each character's list has 75 rows with 75 distinct names. The
  module has the same 75 names for each colour; three differ only in case
  (Cloak And Dagger, Riddle With Holes, Shrug it Off). No row failed to
  parse. Starters: the Silent 4 (Strike, Defend, Neutralize, Survivor), the
  Ironclad 3 (Strike, Defend, Bash), the Defect 4 (Strike, Defend, Zap,
  Dualcast), the Watcher 4 (Strike, Defend, Eruption, Vigilance). Five rows
  look odd but parse. Reflex and Tactician have an empty energy cell because
  they are Unplayable. Deus Ex Machina's energy cell reads "Unplayable". The
  list text of Double Tap and Buffer garbles the upgrade brackets. None of the
  five acts on a counted mechanic.
- [counted] The Relics page has 179 rows: 11 marked Ironclad, 11 Silent, 9
  Defect, 9 Watcher, and 139 with no character mark. The page states the same
  split [read]: "The Ironclad and Silent each have access to 11 unique relics
  while the Defect and Watcher only have 9 apiece." A character's own relics
  include its starter relic and the boss relic that replaces it. The 139
  shared relics include 18 event relics and Circlet. The relic module also
  holds 17 entries that are not rows of the page: 13 Endless-mode blights,
  Derp Rock, Discerning Monocle, Red Circlet and Runic Dodecahedron. They are
  not counted, and none acts on a counted mechanic.
- [read] The list gives upgraded values in brackets ("Deal 7(10) damage",
  "Exhaust(Don't Exhaust)"). A card's role comes from whichever of its base
  and upgraded text does more. Two cards depend on it: Darkness is both only
  when upgraded, and Limit Break bears Exhaust only before it is upgraded.
- [read] The lists describe the final build. They carry the Patch V2.2
  changes, for example Reprogram's Focus loss of 1 (Reprogram page).

### Roles

For each mechanic, each card and each relic gets one role.

- **makes**: puts the thing into play from nothing. It applies Poison, adds a
  Shiv, exhausts a card, gains Strength, channels an orb, enters or leaves a
  stance, or gains Mantra (10 Mantra enters Divinity, a stance).
- **pays**: needs the thing already there, or grows with it. A multiplier of
  an existing stack pays: Catalyst, Limit Break, Snecko Skull, Recursion. For
  the Defect, Focus and orb slots pay, because Focus "increases the Passive
  and Evoke effects of Orbs" [read: Focus page] and does nothing without one.
- **both**: makes the thing and also reads what other cards made: Darkness
  (upgraded), Electrodynamics, Indignation, Inner Peace.
- **bears**: carries the keyword on itself, so it feeds the payoffs without
  being about the mechanic. Only exhaust has bearers: cards that say Exhaust,
  and the Ethereal Carnage and Ghostly Armor (Ethereal: exhausted if still in
  hand at the end of the turn).
- **leans**: never names the thing, but is plainly stronger with it. For
  Shivs, which are free Attacks, these are cards and relics that count cards
  played or Attacks. For Strength, they are attacks that hit more than once,
  and Reaper, whose own page calls Strength buffs its "best friends".
- **none**: everything else.

Strength means the player's own. Disarm and Philosopher's Stone change an
enemy's Strength and are none.

### The two counts

Two seats counted side by side, and neither saw the other's work.

- **Count by text** (seat a) sorted by pattern rules on the list text, ran
  the rules again on the module text (no card sorted differently), and added
  a short named list of leans.
- **Count by reading** (seat b) read every card and relic and decided each by
  hand, writing the deciding words beside each decision.

A referee, who wrote this note, fetched its own copies, set the two counts
side by side and settled each difference.

[counted] **Checks.** Each seat's tables equal the sums of its own lists. The
referee recounted both from the lists by script. Both seats found 75 cards for
each character, 179 relics, and the same 139 shared relics.

| Mechanic | Seat a, cards strict / wide, of 75 | Seat b | Settled |
|---|---|---|---|
| Silent: poison | 9 / 9 | 9 / 9 | 9 / 9 |
| Silent: shivs | 5 / 8 | 5 / 10 | 5 / 10 |
| Ironclad: exhaust | 11 / 25 | 11 / 25 | 11 / 25 |
| Ironclad: Strength | 7 / 11 | 7 / 13 | 7 / 13 |
| Defect: orbs and Focus | 30 / 32 | 30 / 30 | 30 / 30 |
| Watcher: stances | 24 / 24 | 24 / 24 | 24 / 24 |

The relic counts, strict and wide, agreed for every mechanic.

[counted] **What they disagreed on.** The two counts made 1,346 decisions:
450 for cards (75 cards × 6 mechanics) and 896 for relics (150 relics × 4
mechanics for the Silent and Ironclad, 148 × 2 for the Defect and Watcher).
They differ on 16 of them: 13 card decisions on 12 cards (Fiend Fire twice)
and 3 own-relic decisions. They differ on no shared relic. No difference moves
a strict share. Six move a wide share. Both seats quoted each of the 16 from
the same list text, so each difference is over the rule, not the words. The
referee fetched each one's own wiki page, and the Focus, Strength and Barrage
pages, to settle it. None is left open.

| Card or relic | Mechanic | Seat a | Seat b | Settled | Why |
|---|---|---|---|---|---|
| Choke | shivs | none | leans | leans | Whenever you play a card this turn, the enemy loses 3 (5) HP. Each Shiv is a free card, the reason both seats gave for A Thousand Cuts and After Image. Moves shivs wide. |
| Envenom | shivs | none | leans | leans | Each unblocked Attack hit applies 1 Poison, and its page says every hit of a multi-hit Attack counts. The page calls its pairing with Sadistic Nature "particularly devastating with Shiv decks". Moves shivs wide. |
| Fiend Fire | Strength | none | leans | leans | It deals 7 (10) damage for each card it exhausts, and Strength adds to each hit [Strength page]. The wiki reads the same wording on Barrage as "Each instance of damage is separate". Fiend Fire's own page does not say it. Moves Strength wide. |
| Reaper | Strength | none | leans | leans | Its page says "Reaper's best friends are Strength buffs", because Strength raises the damage to every enemy and so the heal. Moves Strength wide. |
| Reprogram | orbs | bears | none | none | Its Focus loss weakens every orb and feeds no orb payoff. Its page says it "does ruin orb decks". As bears, orbs wide would be 32 of 75. |
| Hyperbeam | orbs | bears | none | none | It costs 3 Focus. Its page says "Zero orb reliance makes the downside moot". |
| Second Wind | exhaust | both | makes | makes | Its Block counts only the cards it exhausts itself, so no other exhaust source makes it better. No share moves. |
| Fiend Fire | exhaust | both | makes | makes | The same as Second Wind, with damage. |
| Corruption | exhaust | both | makes | makes | It exhausts every Skill played. Its page names Dark Embrace, Feel No Pain and Dead Branch as its partners, so it feeds the payoffs. The seats' brief listed it as a payoff. Makes, pays and both all count as strict, so no share moves. |
| Snecko Skull | poison, own relic | both | pays | pays | "Whenever you apply Poison, apply an additional 1." It adds only on top of another application, as Catalyst, which both seats sorted pays, adds only to an existing stack. |
| Recursion | orbs | both | pays | pays | It evokes an orb and channels "an identical orb" [page]. It needs an orb and leaves the count unchanged. |
| Consume | orbs | makes | pays | pays | It gains Focus and loses a slot, and Focus only grows orbs. Seat a's own rules put orb slots (Capacitor) under pays but Focus under makes. |
| Defragment | orbs | makes | pays | pays | It gains Focus. |
| Biased Cognition | orbs | makes | pays | pays | It gains Focus, then loses 1 each turn. |
| Data Disk | orbs, own relic | makes | pays | pays | "Start each combat with 1 Focus." |
| Frozen Core | orbs, own relic | both | makes | makes | It channels Frost when the orb slots are empty. It reads the absence of orbs, and its page says fast channeling "can entirely invalidate" it. |

Every difference settled to seat b's role. Seat a's rules called a card both
whenever its text held a make word and a pay word. Its lean list missed
Choke and Fiend Fire, which its own rules cover (every card played, every
hit), and Envenom and Reaper, which its own list of doubts named.

[counted] **Calls both seats agreed on that a reader may change.** The share
each change gives:

- Mantra as a stance (Prostrate, Pray, Worship and Devotion make, Brilliance pays, the relic Damaru makes). Without Mantra, stances strict is 19 of 75 cards (25.3%) and 2 of 9 own relics.
- Leaving a stance as a stance change (Empty Body, Empty Fist, Empty Mind make). Without them, stances strict is 21 of 75 (28.0%).
- Ethereal as bearing Exhaust. Without Carnage and Ghostly Armor, exhaust wide is 23 of 75 (30.7%).
- Wild Strike, Power Through, Reckless Charge and Immolate, which add Wounds, Dazed or Burns for exhaust cards to eat, are none. As leans, exhaust wide is 29 of 75 (38.7%).
- Strange Spoon pays exhaust: it saves a self-exhausting card half the time, but that exhaust then never triggers the payoffs. As none, exhaust relics are 4 of 150.
- Nunchaku, Pen Nib, Ink Bottle and The Boot are not shiv leans. As leans, shiv relics wide are 9 of 150.

### How to recount

1. Fetch the seven pages with the command above.
2. Split each table on its `|-` rows. A card row has 6 cells (Name,
   Picture, Rarity, Type, Energy, Description); a relic row has 4 (Icon,
   Name, Rarity, Description). A cell can run over more than one line. A
   relic's owner is the "(<character> only)" mark in its Rarity cell.
3. Sort each card and relic by the roles above and compare with section 5.

The referee's scripts (parse, diff, settle) stay in its session scratch
folder and are not kept in the trunk. The lists below are enough to recount
by hand.

## 5. The lists

[read] The pools. Starters are marked.

- **Silent cards (75):** Defend (starter), Neutralize (starter), Strike (starter), Survivor (starter), Acrobatics, Backflip, Bane, Blade Dance, Cloak And Dagger, Dagger Spray, Dagger Throw, Deadly Poison, Deflect, Dodge and Roll, Flying Knee, Outmaneuver, Piercing Wail, Poisoned Stab, Prepared, Quick Slash, Slice, Sneaky Strike, Sucker Punch, Accuracy, All-Out Attack, Backstab, Blur, Bouncing Flask, Calculated Gamble, Caltrops, Catalyst, Choke, Concentrate, Crippling Cloud, Dash, Distraction, Endless Agony, Escape Plan, Eviscerate, Expertise, Finisher, Flechettes, Footwork, Heel Hook, Infinite Blades, Leg Sweep, Masterful Stab, Noxious Fumes, Predator, Reflex, Riddle With Holes, Setup, Skewer, Tactician, Terror, Well-Laid Plans, A Thousand Cuts, Adrenaline, After Image, Alchemize, Bullet Time, Burst, Corpse Explosion, Die Die Die, Doppelganger, Envenom, Glass Knife, Grand Finale, Malaise, Nightmare, Phantasmal Killer, Storm of Steel, Tools of the Trade, Unload, Wraith Form.
- **Ironclad cards (75):** Bash (starter), Defend (starter), Strike (starter), Anger, Armaments, Body Slam, Clash, Cleave, Clothesline, Flex, Havoc, Headbutt, Heavy Blade, Iron Wave, Perfected Strike, Pommel Strike, Shrug it Off, Sword Boomerang, Thunderclap, True Grit, Twin Strike, Warcry, Wild Strike, Battle Trance, Blood for Blood, Bloodletting, Burning Pact, Carnage, Combust, Dark Embrace, Disarm, Dropkick, Dual Wield, Entrench, Evolve, Feel No Pain, Fire Breathing, Flame Barrier, Ghostly Armor, Hemokinesis, Infernal Blade, Inflame, Intimidate, Metallicize, Power Through, Pummel, Rage, Rampage, Reckless Charge, Rupture, Searing Blow, Second Wind, Seeing Red, Sentinel, Sever Soul, Shockwave, Spot Weakness, Uppercut, Whirlwind, Barricade, Berserk, Bludgeon, Brutality, Corruption, Demon Form, Double Tap, Exhume, Feed, Fiend Fire, Immolate, Impervious, Juggernaut, Limit Break, Offering, Reaper.
- **Defect cards (75):** Defend (starter), Dualcast (starter), Strike (starter), Zap (starter), Ball Lightning, Barrage, Beam Cell, Charge Battery, Claw, Cold Snap, Compile Driver, Coolheaded, Go for the Eyes, Hologram, Leap, Rebound, Recursion, Stack, Steam Barrier, Streamline, Sweeping Beam, TURBO, Aggregate, Auto-Shields, Blizzard, Boot Sequence, Bullseye, Capacitor, Chaos, Chill, Consume, Darkness, Defragment, Doom and Gloom, Double Energy, Equilibrium, FTL, Force Field, Fusion, Genetic Algorithm, Glacier, Heatsinks, Hello World, Loop, Melter, Overclock, Recycle, Reinforced Body, Reprogram, Rip and Tear, Scrape, Self Repair, Skim, Static Discharge, Storm, Sunder, Tempest, White Noise, All for One, Amplify, Biased Cognition, Buffer, Core Surge, Creative AI, Echo Form, Electrodynamics, Fission, Hyperbeam, Machine Learning, Meteor Strike, Multi-Cast, Rainbow, Reboot, Seek, Thunder Strike.
- **Watcher cards (75):** Defend (starter), Eruption (starter), Strike (starter), Vigilance (starter), Bowling Bash, Consecrate, Crescendo, Crush Joints, Cut Through Fate, Empty Body, Empty Fist, Evaluate, Flurry of Blows, Flying Sleeves, Follow-Up, Halt, Just Lucky, Pressure Points, Prostrate, Protect, Sash Whip, Third Eye, Tranquility, Battle Hymn, Carve Reality, Collect, Conclude, Deceive Reality, Empty Mind, Fasting, Fear No Evil, Foreign Influence, Foresight, Indignation, Inner Peace, Like Water, Meditate, Mental Fortress, Nirvana, Perseverance, Pray, Reach Heaven, Rushdown, Sanctity, Sands of Time, Signature Move, Simmering Fury, Study, Swivel, Talk to the Hand, Tantrum, Wallop, Wave of the Hand, Weave, Wheel Kick, Windmill Strike, Worship, Wreath of Flame, Alpha, Blasphemy, Brilliance, Conjure Blade, Deus Ex Machina, Deva Form, Devotion, Establishment, Judgment, Lesson Learned, Master Reality, Omniscience, Ragnarok, Scrawl, Spirit Shield, Vault, Wish.
- **Own relics.** Silent (11): Ring of the Snake, Snecko Skull, Ninja Scroll, Paper Krane, The Specimen, Tingsha, Tough Bandages, Hovering Kite, Ring of the Serpent, Wrist Blade, Twisted Funnel. Ironclad (11): Burning Blood, Red Skull, Paper Phrog, Self-Forming Clay, Champion Belt, Charon's Ashes, Magic Flower, Black Blood, Mark of Pain, Runic Cube, Brimstone. Defect (9): Cracked Core, Data Disk, Gold-Plated Cables, Symbiotic Virus, Emotion Chip, Frozen Core, Inserter, Nuclear Battery, Runic Capacitor. Watcher (9): Pure Water, Damaru, Duality, Teardrop Locket, Cloak Clasp, Golden Eye, Holy Water, Violet Lotus, Melange.
- **Shared relics (139):** Akabeko, Anchor, Ancient Tea Set, Art of War, Bag of Marbles, Bag of Preparation, Blood Vial, Bronze Scales, Centennial Puzzle, Ceramic Fish, Dream Catcher, Happy Flower, Juzu Bracelet, Lantern, Maw Bank, Meal Ticket, Nunchaku, Oddly Smooth Stone, Omamori, Orichalcum, Pen Nib, Potion Belt, Preserved Insect, Regal Pillow, Smiling Mask, Strawberry, The Boot, Tiny Chest, Toy Ornithopter, Vajra, War Paint, Whetstone, Blue Candle, Bottled Flame, Bottled Lightning, Bottled Tornado, Darkstone Periapt, Eternal Feather, Frozen Egg, Gremlin Horn, Horn Cleat, Ink Bottle, Kunai, Letter Opener, Matryoshka, Meat on the Bone, Mercury Hourglass, Molten Egg, Mummified Hand, Ornamental Fan, Pantograph, Pear, Question Card, Shuriken, Singing Bowl, Strike Dummy, Sundial, The Courier, Toxic Egg, White Beast Statue, Bird-Faced Urn, Calipers, Captain's Wheel, Dead Branch, Du-Vu Doll, Fossilized Helix, Gambling Chip, Ginger, Girya, Ice Cream, Incense Burner, Lizard Tail, Mango, Old Coin, Peace Pipe, Pocketwatch, Prayer Wheel, Shovel, Stone Calendar, Thread and Needle, Torii, Tungsten Rod, Turnip, Unceasing Top, Wing Boots, Astrolabe, Black Star, Busted Crown, Calling Bell, Coffee Dripper, Cursed Key, Ectoplasm, Empty Cage, Fusion Hammer, Pandora's Box, Philosopher's Stone, Runic Dome, Runic Pyramid, Sacred Bark, Slaver's Collar, Snecko Eye, Sozu, Tiny House, Velvet Choker, Bloody Idol, Cultist Headpiece, Enchiridion, Face of Cleric, Golden Idol, Gremlin Visage, Mark of the Bloom, Mutagenic Strength, N'loth's Gift, N'loth's Hungry Face, Necronomicon, Neow's Lament, Nilry's Codex, Odd Mushroom, Red Mask, Spirit Poop, Ssserpent Head, Warped Tongs, Cauldron, Chemical X, Clockwork Souvenir, Dolly's Mirror, Frozen Eye, Hand Drill, Lee's Waffle, Medical Kit, Membership Card, Orange Pellets, Orrery, Prismatic Shard, Sling of Courage, Strange Spoon, The Abacus, Toolbox, Circlet.

[counted] The settled roles. Any card or relic in a pool that a mechanic
does not name is none for that mechanic.

**Silent: poison**
- Cards. makes (7): Bouncing Flask, Corpse Explosion, Crippling Cloud, Deadly Poison, Envenom, Noxious Fumes, Poisoned Stab. pays (2): Bane, Catalyst. none: the other 66 of 75.
- Own relics. makes (1): Twisted Funnel. pays (2): Snecko Skull, The Specimen. none: the other 8 of 11.
- Shared relics. none: all 139.

**Silent: shivs**
- Cards. makes (4): Blade Dance, Cloak And Dagger, Infinite Blades, Storm of Steel. pays (1): Accuracy. leans (5): A Thousand Cuts, After Image, Choke, Envenom, Finisher. none: the other 65 of 75.
- Own relics. makes (1): Ninja Scroll. leans (1): Wrist Blade. none: the other 9 of 11.
- Shared relics. leans (3): Kunai, Ornamental Fan, Shuriken. none: the other 136 of 139.

**Ironclad: exhaust**
- Cards. makes (7): Burning Pact, Corruption, Fiend Fire, Havoc, Second Wind, Sever Soul, True Grit. pays (4): Dark Embrace, Exhume, Feel No Pain, Sentinel. bears (14): Carnage, Disarm, Feed, Ghostly Armor, Impervious, Infernal Blade, Intimidate, Limit Break, Offering, Pummel, Reaper, Seeing Red, Shockwave, Warcry. none: the other 50 of 75.
- Own relics. pays (1): Charon's Ashes. none: the other 10 of 11.
- Shared relics. makes (2): Blue Candle, Medical Kit. pays (2): Dead Branch, Strange Spoon. none: the other 135 of 139.

**Ironclad: Strength (his own)**
- Cards. makes (5): Demon Form, Flex, Inflame, Rupture, Spot Weakness. pays (2): Heavy Blade, Limit Break. leans (6): Fiend Fire, Pummel, Reaper, Sword Boomerang, Twin Strike, Whirlwind. none: the other 62 of 75.
- Own relics. makes (2): Brimstone, Red Skull. none: the other 9 of 11.
- Shared relics. makes (6): Du-Vu Doll, Girya, Mutagenic Strength, Shuriken, Sling of Courage, Vajra. none: the other 133 of 139.

**Defect: orbs and Focus**
- Cards. makes (14): Ball Lightning, Chaos, Chill, Cold Snap, Coolheaded, Doom and Gloom, Fusion, Glacier, Meteor Strike, Rainbow, Static Discharge, Storm, Tempest, Zap (starter). pays (14): Barrage, Biased Cognition, Blizzard, Bullseye, Capacitor, Compile Driver, Consume, Defragment, Dualcast (starter), Fission, Loop, Multi-Cast, Recursion, Thunder Strike. both (2): Darkness, Electrodynamics. none: the other 45 of 75.
- Own relics. makes (4): Cracked Core, Frozen Core, Nuclear Battery, Symbiotic Virus. pays (5): Data Disk, Emotion Chip, Gold-Plated Cables, Inserter, Runic Capacitor. none: 0 of 9.
- Shared relics. none: all 139.

**Watcher: stances**
- Cards. makes (16): Blasphemy, Crescendo, Devotion, Empty Body, Empty Fist, Empty Mind, Eruption (starter), Fear No Evil, Meditate, Pray, Prostrate, Simmering Fury, Tantrum, Tranquility, Vigilance (starter), Worship. pays (6): Brilliance, Flurry of Blows, Halt, Like Water, Mental Fortress, Rushdown. both (2): Indignation, Inner Peace. none: the other 51 of 75.
- Own relics. makes (2): Damaru, Teardrop Locket. pays (1): Violet Lotus. none: the other 6 of 9.
- Shared relics. none: all 139.

## 6. What makes poison, shivs and exhaust deep

Card text in this section is the list's [read]; the counts are section 5's
[counted].

**Poison.** 9 of the Silent's 75 cards act on Poison, and none only carries it
or leans on it. The 7 makers each make it in a different shape: once (Deadly
Poison 5 (7); Poisoned Stab 3 (4) on an attack), spread (Bouncing Flask, 3
Poison 3 (4) times at random; Crippling Cloud, 4 (7) to all enemies), every
turn (Noxious Fumes, 2 (3) to all enemies at the start of each turn), from
attacks (Envenom, 1 for each unblocked hit), and with a payoff on death
(Corpse Explosion, damage equal to the enemy's max HP to all enemies when it
dies). The 2 payers cash it in: Catalyst doubles (triples) the stack, and Bane
hits twice if the enemy is poisoned. 3 of the Silent's 11 own relics act on
Poison, each a different lever. Twisted Funnel starts each fight with 4 on all
enemies. Snecko Skull adds 1 to every application, so the many small
applications gain most: Bouncing Flask's 3 or 4, and every Envenom hit
[read: Snecko Skull page]. The Specimen moves a dead enemy's Poison to
another enemy. No shared relic names Poison. The depth is not in the count,
which is modest (12.0% of the cards). Each maker grows at its own rate, the
one multiplier (Catalyst) multiplies all of them, and each relic changes which
maker is best.

**Shivs.** Only 5 of 75 cards name Shivs (6.7%), the thinnest strict share
counted here. 4 make them: Blade Dance makes 3 (4), Cloak And Dagger 1 (2) with
Block, Infinite Blades 1 each turn, and Storm of Steel 1 for each card
discarded. 1 pays: Accuracy, Shivs deal 4 (6) more. The rest of the web comes
from what a Shiv is: a card that costs 0 and is an Attack. So 5 more cards
lean on Shivs because they count cards played or Attacks. A Thousand Cuts,
After Image and Choke trigger on every card played, Finisher on every Attack
played this turn, and Envenom on every unblocked hit, which is where the
Silent's two mechanics meet. The relics follow the same rule. Only Ninja
Scroll (own) makes Shivs. Wrist Blade (own, +4 damage on 0-cost Attacks) and
the shared Kunai, Shuriken and Ornamental Fan (a payout every 3 Attacks in a
turn) lean on them. That is 5 of the 150 relics the Silent can find, 4 of them
by lean. Storm of Steel also turns a hand into discards, which the Silent's
own Tingsha and Tough Bandages pay for. Shivs are deep because a small named
core sits on two counters that many other cards and relics already read:
cards played, and Attacks played.

**Exhaust.** 11 of the Ironclad's 75 cards make or pay exhaust (14.7%), and 14
more carry it (33.3% wide), the widest of the owner's three. 7 make exhausts.
Three of them exhaust a hand's worth at once (Second Wind, Sever Soul, Fiend
Fire), and Corruption exhausts every Skill played. 4 pay: Feel No Pain (3 (4)
Block) and Dark Embrace (a card) for every exhaust, Sentinel (energy if it is
exhausted), and Exhume (returns an exhausted card). The 14 bearers are
ordinary cards whose price is Exhaust (Offering, Impervious, Seeing Red,
Limit Break before its upgrade, and 8 more) or Ethereal (Carnage, Ghostly
Armor). Each one feeds every payoff with no change to the deck. The relics add
payoffs and fuel. Charon's Ashes (own, 3 damage to all enemies for each
exhaust) and Dead Branch (shared, a random card for each exhaust) pay. Medical
Kit and Blue Candle (shared) make Status and Curse cards playable, and they
exhaust when played. Strange Spoon (shared) saves a self-exhausting card half
the time. Exhaust is deep because it is both a theme and a common price. The
payoffs pay for each exhaust, the makers that exhaust a whole hand multiply
them, and 14 of the 75 cards (18.7%) feed them as the price of doing
something else.

## 7. What was not counted

- Potions. Some act on these mechanics: the Focus page lists Focus Potion.
- Events: their choices, and the cards they give. Event relics are counted, as 18 of the 139 shared relics.
- Colorless cards, which any character can find in shops and some events, and another character's cards reached through Prismatic Shard or Foreign Influence.
- Cards that exist only when another card makes them (Shiv, Smite, Miracle, Insight and the like), and Curses and Statuses.
- The other game modes: Endless and its 13 blights, Custom mode modifiers, and the Daily Climb.
- The 4 relics in the wiki's data module that are not rows of the list page (Derp Rock, Discerning Monocle, Red Circlet, Runic Dodecahedron).
- How often a card is offered or picked. A share of the pool is not a share of a deck. `reference-spikes.md` section 2 counts what winning decks hold.

## 8. What a pool stage should hold

[proposed] The owner named the Silent's poison and shivs and the Ironclad's
exhaust as the model. Each floor below is the least value among those three,
from section 2. The Defect (40.0% strict on one mechanic) and the Watcher
(32.0%) show how far above the floor a character can sit.

For each core mechanic of a YARD character:

- **Strict share at least 6.7%** (5 of 75) of the character's card pool, and never fewer
  than 5 cards. Basis: shivs, 5 of 75 cards (6.7%), the thinnest the owner
  named.
- **Wide share at least 12%.** Basis: poison, 9 of 75 (12.0%), the least wide
  share of the three (shivs 13.3%, exhaust 33.3%).
- **At least 3 relics the character can find act on it** (makes, pays or
  leans), and **at least 1 of them is the character's own and makes or pays
  it**. Basis: poison and stances have 3 relics the character can find, the
  fewest of the six mechanics. Shivs and exhaust each have exactly 1 own relic
  that makes or pays them (Ninja Scroll, Charon's Ashes).

For all of a character's core mechanics together, each card counted once:

- **Strict share at least 14.7%** (11 of 75). Basis: the Ironclad's exhaust alone, 11 of
  75 (14.7%). The Silent's two together reach 18.7%.
- **Wide share at least 24%.** Basis: the Silent's two together, 18 of 75
  (24.0%). Exhaust alone reaches 33.3%.

## 9. The three YARD games by the same count

Counted 2026-12-12 by reading each game's files in the `yard-trunk` checkout. No
file of a game was changed. Every count here is [counted], by section 4's roles,
from the lists in 9.5, unless it is tagged.

**What is a share of what.** A YARD game has one hero, so its cards are one pool
and every relic is his own. A card share is of the game's card kinds, each
starter kind counted once and junk left out, as section 7 leaves out Curses.
"Without starters" leaves out the starter's kinds. A relic share is of the
game's own relics. A YARD game has no shared relics, so its relic cell stands
beside two of the reference's numbers: the share of a character's own relics
(strict, 9.1% to 100%) and the count of relics a character can find that act on
a mechanic (wide, 3 to 9). The reference row of each table gives the least and
the most of section 2's six mechanics: cards strict 6.7% (shivs) to 40.0%
(orbs) of 75, cards wide 12.0% (poison) to 40.0% (orbs), and strict without
starters 7.0% (shivs, 5 of 71) to 39.4% (orbs, 28 of 71). Section 8's floors are
applied at each game's own pool size.

### 9.1 Beast, *Everybody Back In*

[read] The pool as built: the 32 card kinds of
`yard/games/beast/mechanics/pen/cards.ts` (5 starter kinds and 27 pool kinds),
each read at both faces; the 10 trophies of `content/relics.ts`; the junk Dead
Air left out. The game's pool stage (A3) has not run, so these are the probe
pack's cards. No row failed to parse.

How each count was sorted:

- **Bars.** makes: puts bars up. pays: reads the bars or keeps them standing.
- **Fright, and a thing's nerve.** makes: frightens one thing or every loose
  thing. bears: a Loud number on a card whose act is something else. The Loud
  number is the game's one price (synthesis 2.2), as Exhaust is the price of the
  Ironclad's 14 bearers. pays: reads a thing's Fright.
- **Hype, the pot, the days on the door.** makes: adds to the count. pays: reads
  it or doubles it.

| Count | Cards strict, of 32 | Cards wide, of 32 | Strict / wide, without starters, of 27 | Trophies, of 10 |
|---|---|---|---|---|
| Reference (section 2) | 6.7% to 40.0% | 12.0% to 40.0% | 7.0% to 39.4% | own 9.1% to 100%; can find 3 to 9 |
| Bars | 11 (34.4%) | 11 (34.4%) | 9 (33.3%) / 9 (33.3%) | 2 (20.0%) |
| Fright | 11 (34.4%) | 22 (68.8%) | 9 (33.3%) / 19 (70.4%) | 2 (20.0%) |
| Hype | 6 (18.8%) | 6 (18.8%) | 6 (22.2%) / 6 (22.2%) | 1 (10.0%) |
| The pot | 3 (9.4%) | 3 (9.4%) | 3 (11.1%) / 3 (11.1%) | 1 (10.0%) |
| The days | 4 (12.5%) | 4 (12.5%) | 4 (14.8%) / 4 (14.8%) | 1 (10.0%) |
| Hype, pot and days, a card once | 13 (40.6%) | 13 (40.6%) | 13 (48.1%) / 13 (48.1%) | 3 (30.0%) |
| All five, a card once | 28 (87.5%) | 28 (87.5%) | 24 (88.9%) / 24 (88.9%) | 7 (70.0%) |

- Bars and Fright are the pen's two halves: 26 of the 32 cards make or bear
  one of them. The other 6 are Duck, Take Cover, Read Me the Rules, Tally,
  Wait For It and Head Count. Fright's wide share, 68.8% of 32, is above the widest reference
  mechanic (orbs, 40.0% of 75); 11 of its 22 cards only bear it.
- The three routes have 3 to 6 cards each, 13 of 32 together, and 1 trophy each.

**Beast's gap, count by count.** At 32 cards, section 8 asks for 5 strict
cards (7% of 32 is 2.2, under the 5-card floor), 4 wide cards (12% of 32 is
3.8), and 3 trophies acting on the count with 1 that makes or pays. Scaled to
32 cards, the reference's cards that pay (pays and both) run from 1 (shivs, 1
of 75) to 7 (orbs, 16 of 75), and 1 to 2 for the owner's three; its cards that
make (makes and both) run from 2 (shivs, 4 of 75) to 8 (stances, 18 of 75).

| Count | Cards: makes / pays / both / bears | Cards it would take | Trophies | Trophies it would take |
|---|---|---|---|---|
| Bars | 11 / 0 / 0 / 0 | 1 that pays | 2 pay | 1, any role |
| Fright | 10 / 0 / 1 / 11 | none; 1 that pays if Never Seen Anything Like It is read as makes only | 2 make | 1, any role |
| Hype | 3 / 3 / 0 / 0 | none | 1 pays | 2, any role |
| The pot | 1 / 2 / 0 / 0 | 2, at least 1 of them makes | 1 pays | 2, any role |
| The days | 2 / 2 / 0 / 0 | 1, makes or pays | 1 makes | 2, any role |

**What pays, converts and cashes in each count.** Converts: reads one count and
puts out another. Cashes in: turns the count into things caught.

- **Bars.** No card pays: none reads the bars. No card converts them; a rule
  does: each bar the rattle takes from a held pen chalks a day. A rule cashes
  them in: a pen whose bars cover the push holds, and a shut door catches what
  is in it. 2 trophies pay (The Old Padlock, The One with the High Ceiling).
- **Fright.** 1 card pays, through Shaken, which the pen sets on a thing at
  half its nerve (Never Seen Anything Like It). Nothing converts Fright into
  another count. A rule cashes it in: a thing at its nerve runs into the pen at
  the press. A rule also charges for it: Fright past the nerve pushes the bars
  (panic).
- **Hype.** No rule reads Hype. It is cashed in only by its 3 cards that pay,
  and each converts it: Megaphone and The Unboxing into Fright, Crowd Barrier
  into bars. 1 trophy pays (The Bullhorn).
- **The pot.** 2 cards pay: Raise the Stakes doubles it, and You Haven't Heard
  the Prize! converts it into Fright without spending it. A rule cashes it in:
  at the press a thing the pot covers runs in, takes its share, and does not
  push with what it took. 1 trophy pays (The Biscuit Tin).
- **The days.** 2 cards pay: Jump Cut doubles them, and Day One Hundred
  converts them into Fright. A rule cashes them in: a door with a hundred days
  locks on whatever is behind it (in the count-up variant, every ten days are a
  bar the rattle cannot take). No trophy pays them; The Tally Stick makes them.
  [read] The synthesis reads the lock as seldom reached in the pack's fights:
  "its scalers are dead slots in six of the eight fights" (7.1, "As built").

So the bars have no card that pays, the bars and Fright have no card that
converts them, and Hype has no rule that cashes it in, only its own 3 cards.

### 9.2 Delve, *The King Below*

[read] **As built:** the 22 card kinds of
`yard/games/delve/mechanics/course/kinds.ts` (6 starter kinds), no keepsakes
(`content/index.ts` holds no relics), the junk Rubble left out; the quarry road
is not built. [counted] In one line: of the 22 kinds, cairn 2 strict (9.1%),
mason 3 (13.6%), edge 1 strict and 6 wide (4.5%, 27.3%), lamplight 3 (13.6%),
lode 4 strict and 5 wide (18.2%, 22.7%); every road is under section 8's 5
cards, and no road has a keepsake.

[read] **As decided and not built:**
`yard/runs/delve/results/A3/r1/p0/synthesis.md`, section 8's 100 reward cards
with the starter's 6 kinds (106 cards) and section 9's 54 keepsakes. Each card
is read from its Effect column, which gives one text for every tier. Each
road's count, from the synthesis's sections 0 and 10.1, is its mechanic:
cairn, the Cairns standing and footings this Work; mason, the walls standing
(the cards that feed `wall`); edge, the worked edges (an edge forged above
stone, or made worked by a card or keepsake), which every Edge card bears;
lamplight, the lights set this fight; lode, the ore dug this fight (ore shaken
loose counts as dug; run ore from elsewhere does not); quarry, the Cracks on
foes. makes adds to the count; pays reads it, doubles it or spends it.

| Road | Cards strict, of 106 | Cards wide, of 106 | Strict / wide, without starters, of 100 | Keepsakes strict / wide, of 54 |
|---|---|---|---|---|
| Reference (section 2) | 6.7% to 40.0% | 12.0% to 40.0% | 7.0% to 39.4% | own 9.1% to 100%; can find 3 to 9 |
| Cairn | 12 (11.3%) | 14 (13.2%) | 12 (12.0%) / 14 (14.0%) | 4 (7.4%) / 4 (7.4%) |
| Mason | 14 (13.2%) | 16 (15.1%) | 13 (13.0%) / 15 (15.0%) | 2 (3.7%) / 2 (3.7%) |
| Edge | 5 (4.7%) | 18 (17.0%) | 5 (5.0%) / 15 (15.0%) | 2 (3.7%) / 5 (9.3%) |
| Lamplight | 10 (9.4%) | 12 (11.3%) | 9 (9.0%) / 11 (11.0%) | 1 (1.9%) / 1 (1.9%) |
| Lode | 16 (15.1%) | 18 (17.0%) | 14 (14.0%) / 16 (16.0%) | 2 (3.7%) / 4 (7.4%) |
| Quarry | 10 (9.4%) | 12 (11.3%) | 10 (10.0%) / 12 (12.0%) | 4 (7.4%) / 5 (9.3%) |
| All six, a card once | 65 (61.3%) | 75 (70.8%) | 61 (61.0%) / 70 (70.0%) | 15 (27.8%) / 20 (37.0%) |

At 106 cards section 8 asks for 8 strict cards (7% of 106 is 7.4) and 13 wide
(12% is 12.7). Edge is 3 strict cards short (5: 2 make, 3 pay), lamplight 1
wide card and 2 keepsakes short, quarry 1 wide card short, and mason 1 keepsake
short. Cairn and lode meet every floor.

### 9.3 Her Mark (four-dollars)

[read] **Its core mechanics, from its bible.** Part 1 section 1: "A card is
played for its effect or spent for its symbols, never both", and Drink. Part 1
section 4: five archetypes, one to a symbol, each with an engine. The Bruiser's
is Grit ("Grit is the engine", part 4 section 1); Legwork's the window ("Scry
is the engine; the window's size is the payoff quantity"); the Grifter's the
statuses on enemies ("Statuses are the engine"); the Fixer's pairs ("Hand order
is the engine ... Paired cards, the spend limit and energy left are the
payoffs"); the Scholar's Hunch ("Hunch itself is the payoff"). "Drinking is not
an archetype: relics carry it into whichever deck finds them." Counted here:
those six, and the spend.

[read] **The pool:** `yard/packages/content-noir/src`, 100 reward cards
(`cards/`), the starter's 8 kinds (`cards/starter.ts`) and 56 relics
(`relics/`); the 3 junk cards left out. The text read is what core renders from
the data (`cardText` at base and upgraded, `relicText`). No row failed to
render.

How each was sorted:

- **Grit, his own.** makes: gains or doubles it. pays: reads it. leans: an
  Attack that hits more than once, section 4's rule for Strength. An enemy's
  Grit (Blank Check) is none.
- **The window.** makes: scries, or puts cards on top of the draw pile, where
  they join the window (rule 89). pays: reads the window or the cards scried,
  or fires on a scry.
- **Statuses on enemies:** Exposed, Shaken and Bleeding. makes: applies one.
  pays: reads them or fires as one is applied. Hesitate is an intent, not a
  status.
- **Pairs, with Pocket.** makes: makes a card Paired, or keeps a card in hand to
  pair with the next draw (Master Plan, the Pocket cards, Sleeve Holdout), or
  makes symbols wild (Address Book; rule 151). pays: "Paired:" text, a count of
  Paired cards, or a hook on a pair. bears: a card that shows a wild, which
  pairs with every card (rule 92).
- **Hunch.** makes: changes Hunch's rule (Mind Palace). pays: fires on a Hunch,
  or reads different symbols. bears: a card that shows 3 different symbols.
- **Drink.** makes: adds Drunk. pays: reads Drunk, fires on a Drink card, or
  acts on a miss or dead symbols.
- **The spend.** makes: adds spends or symbols to the case (a higher spend
  limit, Both, Fill, symbols made wild, the Floor's wilds). pays: "Spent:" text,
  a count of filled steps, or a hook on a spend, a filled step or the Floor.
  bears: a card that shows a symbol, which every card does.

| Mechanic | Cards strict, of 108 | Cards wide, of 108 | Strict / wide, without starters, of 100 | Relics strict / wide, of 56 |
|---|---|---|---|---|
| Reference (section 2) | 6.7% to 40.0% | 12.0% to 40.0% | 7.0% to 39.4% | own 9.1% to 100%; can find 3 to 9 |
| Grit | 10 (9.3%) | 20 (18.5%) | 10 (10.0%) / 20 (20.0%) | 2 (3.6%) / 2 |
| The window | 19 (17.6%) | 19 (17.6%) | 18 (18.0%) / 18 (18.0%) | 3 (5.4%) / 3 |
| Statuses on enemies | 18 (16.7%) | 18 (16.7%) | 16 (16.0%) / 16 (16.0%) | 6 (10.7%) / 6 |
| Pairs | 11 (10.2%) | 26 (24.1%) | 11 (11.0%) / 26 (26.0%) | 4 (7.1%) / 4 |
| Hunch | 7 (6.5%) | 10 (9.3%) | 7 (7.0%) / 10 (10.0%) | 2 (3.6%) / 2 |
| Drink | 12 (11.1%) | 12 (11.1%) | 11 (11.0%) / 11 (11.0%) | 9 (16.1%) / 9 |
| The spend | 20 (18.5%) | 108 (100%) | 20 (20.0%) / 100 (100%) | 18 (32.1%) / 18 |
| The six without the spend, a card once | 68 (63.0%) | 81 (75.0%) | 64 (64.0%) / 77 (77.0%) | 25 (44.6%) / 25 |

At 108 cards section 8 asks for 8 strict cards (7% of 108 is 7.6) and 13 wide
(12% is 13.0). Hunch is 1 strict card, 3 wide cards and 1 relic short; Grit 1
relic short; Drink 1 wide card short. The window, the statuses, pairs and the
spend meet every floor.

### 9.4 Calls a reader may change

- Beast. Never Seen Anything Like It is both for Fright, because the only
  status a strong player meets on a thing is Shaken, which Fright sets (the
  card's comment in `cards.ts`). As makes only, Fright has no card that pays.
- Beast. Cards aimed at a thing are none for Hype. Under Megaphone each one
  also frightens by his Hype; as leans, Hype wide is 11 of 32 (34.4%).
- Beast. Hold the Door makes bars and is none for the days, though its "nothing
  rattles this turn" also chalks no day that turn. The One with the High
  Ceiling pays bars and Indoor Voice makes Fright; as none, each count has 1
  trophy.
- Delve. Tinker's Kit leans on five roads and Long Shift on the three whose
  count is things standing (cairn, mason, lamplight). Gatepost and Get Behind
  the Wall pay mason, since each needs walls standing. Dowsing and Bottomless
  Sack make lode (more ore in the seam to dig). Lucky Find, Rope and Bell and
  Ore Sack are none for lode (run ore, not ore dug). Sun-Stone is none for
  lamplight (every foe lit, no light set). Every Weak Spot and Tinker's Box lean
  on quarry, with Cracks one status among several. As none, Gatepost and Get
  Behind the Wall take mason strict to 12 of 106 (11.3%), and Dowsing takes
  lode strict to 15 (14.2%); as none, each lean named moves a wide count by 1.
  As makes, Lucky Find takes lode strict to 17 (16.0%).
- Her Mark. The 15 cards that show a wild bear pairs; without them pairs wide is
  11 of 108 (10.2%). The 12 cards that make the window are none for pairs,
  though the bible says Tip-Off "builds pairs without saying so"; as makes,
  pairs strict is 23 of 108 (21.3%).
- Her Mark. Cross-Reference, Index Cards and Loose Thread bear Hunch; without
  them Hunch wide is 7 of 108 (6.5%).

### 9.5 The lists

[counted] The roles. Any card or relic a mechanic does not name is none for it.
The seat's sort files hold the deciding words beside each row.

**Beast: the bars**
- Cards. makes (11): Put Up Bars (starter), Lean on It (starter), Steel Bars, Hold the Door, A Week Goes By, Crowd Barrier, Squeeze In, Room for One More, Mixed Company, Last to Leave, I Bet I Can. none: the other 21 of 32.
- Trophies. pays (2): The One with the High Ceiling, The Old Padlock. none: the other 8 of 10.

**Beast: Fright (and nerve)**
- Cards. makes (10): Surprise! (starter), Hello, Everybody! (starter), Found You!, Lights Out, You Haven't Heard the Prize!, Day One Hundred, Megaphone, The Unboxing, Everybody Back In, Room for One More. both (1): Never Seen Anything Like It. bears (11): Put Up Bars (starter), Steel Bars, A Prize Nobody Asked For, Raise the Stakes, Jump Cut, Turn It Up, Hype Man, Crowd Barrier, Squeeze In, Mixed Company, I Bet I Can. none: the other 10 of 32.
- Trophies. makes (2): Indoor Voice, Crowd Pleaser. none: the other 8 of 10.

**Beast: Hype**
- Cards. makes (3): Turn It Up, Hype Man, Wait For It. pays (3): Megaphone, The Unboxing, Crowd Barrier. none: the other 26 of 32.
- Trophies. pays (1): The Bullhorn. none: the other 9 of 10.

**Beast: the pot**
- Cards. makes (1): A Prize Nobody Asked For. pays (2): Raise the Stakes, You Haven't Heard the Prize!. none: the other 29 of 32.
- Trophies. pays (1): The Biscuit Tin. none: the other 9 of 10.

**Beast: the days on the door**
- Cards. makes (2): A Week Goes By, Tally. pays (2): Jump Cut, Day One Hundred. none: the other 28 of 32.
- Trophies. makes (1): The Tally Stick. none: the other 9 of 10.

**Delve, built: cairn**
- Cards. makes (1): Cairn. pays (1): Drive Home. none: the other 20 of 22.

**Delve, built: mason**
- Cards. makes (1): Drystone Wall (starter). pays (2): Topple, Raise the Fold. none: the other 19 of 22.

**Delve, built: edge**
- Cards. pays (1): Temper. bears (4): Pick (starter), Mattock (starter), Chisel (starter), Sledge. leans (1): Hone. none: the other 16 of 22.

**Delve, built: lamplight**
- Cards. makes (2): Lampstone (starter), Light the Room. pays (1): Dazzle. none: the other 19 of 22.

**Delve, built: lode**
- Cards. makes (2): Pick (starter), Mattock (starter). pays (1): Burst the Vein. both (1): Struck Lode. leans (1): Muffle. none: the other 17 of 22.

**Delve, decided: cairn**
- Cards. makes (6): Cairn, Waymark, Standing Stone, Heaped Cairn, Guide Stone, Set the Foot. pays (6): Drive Home, Capstone, Landslide, Stand Behind the Stones, Counting Stones, Read the Stones. leans (2): Long Shift, Tinker's Kit. none: the other 92 of 106.
- Keepsakes. makes (1): Cairn-Builder's Mallet. pays (3): Mossy Cairn, Dovetail Gauge, Stonemason's Gloves. none: the other 50 of 54.

**Delve, decided: mason**
- Cards. makes (5): Drystone Wall (starter), Turf Wall, Gate Hurdle, Rampart, Rebuild. pays (9): Raise the Fold, Buttress, Gatepost, Topple, Raise a Course, Behind the Wall, Staggered Stones, Pen Them In, Get Behind the Wall. leans (2): Long Shift, Tinker's Kit. none: the other 90 of 106.
- Keepsakes. makes (1): Shepherd's Crook. pays (1): Mason's Plumb. none: the other 52 of 54.

**Delve, decided: edge**
- Cards. makes (2): Hone, Keld's Mark. pays (3): Temper, Draw the Edge, Edge on Edge. bears (11): Pick (starter), Mattock (starter), Chisel (starter), Adze, Hatchet, Hammer, Crowbar, Sledge, Keld's Heirloom, Auger, Plug Drill. leans (2): Quarryman's Bar, Tinker's Kit. none: the other 88 of 106.
- Keepsakes. makes (1): Keld's Stamp. pays (1): Bellows Chain. leans (3): Keld's File, Keld's Old Apron, Heavy Hammer. none: the other 49 of 54.

**Delve, decided: lamplight**
- Cards. makes (5): Lampstone (starter), Waymark, Glowworm Jar, Moonstone, Lamp Niche. pays (4): Mirror Stone, Dazzle, Lamp in the Eyes, Bright as Noon. both (1): Light the Room. leans (2): Long Shift, Tinker's Kit. none: the other 94 of 106.
- Keepsakes. makes (1): Ever-Lit Stone. none: the other 53 of 54.

**Delve, decided: lode**
- Cards. makes (10): Pick (starter), Mattock (starter), Adze, Keld's Heirloom, Auger, Follow the Vein, Hammer and Gad, Dowsing, Shake Loose, Plug Drill. pays (5): Burst the Vein, Ore Cart, Mother Lode, Tailings Heap, Pay Dirt. both (1): Struck Lode. leans (2): Muffle, Deep Echo. none: the other 88 of 106.
- Keepsakes. makes (1): Bottomless Sack. pays (1): Pick Strap. leans (2): Mossy Cairn, Echo Stone. none: the other 50 of 54.

**Delve, decided: quarry**
- Cards. makes (4): Wedge, Plug Drill, Quarryman's Bar, Brittle Ground. pays (6): Feather and Plug, Split the Stone, Shatter, Run the Crack, Hold the Split, Fault Line. leans (2): Tinker's Kit, Every Weak Spot. none: the other 94 of 106.
- Keepsakes. makes (2): Bag of Wedges, Cracked Bell. pays (2): Every Colour of Stone, Splitting Wedges. leans (1): Tinker's Box. none: the other 49 of 54.

**Her Mark: Grit (his own)**
- Cards. makes (6): Spit on Your Hands, Knuckle Up, Mean Drunk, Bad Temper, Dead to Rights, Method. pays (2): Iron Jaw, Low Blow. both (2): Haymaker, Dutch Courage. leans (10): Flurry, Sucker Punch, Combination, Jimmy, Throw the Book at Him, Telegraphed, Bar Brawl, Double Cross, Theory, Needle Beer. none: the other 88 of 108.
- Relics. makes (2): Brass Knuckles, Lead Pipe. none: the other 54 of 56.

**Her Mark: the window (scry)**
- Cards. makes (9): Snoop (starter), Canvass, Shoe Leather, Peephole, Tip-Off, Dragnet, Crime Scene, Stack the Deck, Coffee Royale. pays (7): Stakeout, Paper Trail, Follow the Trail, Long Way Round, Dead to Rights, Case Board, Telegraphed. both (3): Eyes Open, Dig Up Dirt, Cross-Check. none: the other 89 of 108.
- Relics. pays (3): Pocket Loupe, Field Glasses, Flashlight. none: the other 53 of 56.

**Her Mark: statuses on enemies (Exposed, Shaken, Bleeding)**
- Cards. makes (13): Rough Up (starter), Sweet Talk (starter), Sucker Punch, Low Blow, Get Under His Skin, Cheap Shot, Size Him Up, Mutual Friend, Loose Lips, The Long Con, Dig Up Dirt, Squeeze, Rumor Mill. pays (2): Every Angle, Con Artist. both (3): Talk Him Down, Rub Salt In, Twist the Knife. none: the other 90 of 108.
- Relics. makes (4): Calling Card, Swizzle Stick, Ward Boss's Card, Getaway Car. pays (2): Switchblade, Rap Sheet. none: the other 50 of 56.

**Her Mark: pairs (Paired, Pocket)**
- Cards. makes (1): Master Plan. pays (7): Pick the Lock, Inside Man, Jimmy, On the Payroll, The Fix Is In, Double Cross, Squeeze. both (3): Sleeve Card, Ace in the Hole, Marked Bill. bears (15): Throw Him Out, Peephole, Long Way Round, Cheap Shot, Loose Lips, Lateral Thinking, Method, Mind Palace, Rotgut, Off the Books, Bathtub Gin, Clear Your Head, Lucky Break, Night Owl, Double Shift. none: the other 82 of 108.
- Relics. makes (2): Sleeve Holdout, Address Book. pays (2): Matchbook, Marked Deck. none: the other 52 of 56.

**Her Mark: Hunch (different symbols)**
- Cards. makes (1): Mind Palace. pays (6): Lateral Thinking, Train of Thought, Method, Eureka, Theory, Cross-Check. bears (3): Cross-Reference, Index Cards, Loose Thread. none: the other 98 of 108.
- Relics. pays (2): Reading Glasses, Index Box. none: the other 54 of 56.

**Her Mark: Drink (Drunk)**
- Cards. makes (7): Shot of Rye (starter), Bourbon, Coffee Royale, Applejack, Bathtub Gin, Sacramental Wine, Absinthe. pays (3): Mean Drunk, Dutch Courage, Black Coffee. both (2): Needle Beer, Rotgut. none: the other 96 of 108.
- Relics. makes (1): Gin Mill. pays (8): Hip Flask, Swizzle Stick, Bar Tab, Breath Mints, Iron Liver, Hair of the Dog, Open Tab, Bootlegger's Truck. none: the other 47 of 56.

**Her Mark: the spend (symbols on the case)**
- Cards. makes (10): Throw Him Out, Case Board, Grease Palm, Inside Job, Deduce, Off the Books, Sacramental Wine, Smoking Gun, Double Shift, Old Partner. pays (10): Haymaker, Spit on Your Hands, Marked Bill, Index Cards, Make the Connection, Loose Thread, Airtight Case, Filing System, Closing In, Night Owl. bears (88): every other card, since every card shows at least one symbol (Peephole's and Lucky Break's are wilds). none: 0 of 108.
- Relics. makes (12): Prize Belt, Skeleton Key, Index Box, Address Book, Open Tab, Press Card, Rubber Stamp, Typewriter, Loaded Dice, Desk Sergeant's Ledger, Blank Check, Head Start. pays (6): Marked Deck, Fountain Pen, Rabbit's Foot, Telephone Slug, Dime Novel, Getaway Car. none: the other 38 of 56.

## Checked

2026-12-12, by an independent check. It fetched its own copies of the list pages (the same SHA-1 as section 4) and sorted poison and exhaust before it read section 5.

- **Recounted.** Poison and exhaust from the list text, every card and relic of the Silent's and the Ironclad's pools: poison 9 of 75 cards (12.0%), 3 of 11 own relics, 3 of 150 relics it can find (2.0%); exhaust 11 of 75 strict (14.7%), 25 of 75 wide (33.3%), 1 of 11 own relics, 5 of 150 relics it can find (3.3%). Ten cards drawn at seeded random positions (Python `random.Random(20261212)`, 10 of the 77 names in section 5's shivs, Strength, orbs and stances card lists, in the order written) were checked against each card's own page: Cloak And Dagger, Demon Form, Inflame, Limit Break, Sword Boomerang, Storm, Zap, Biased Cognition, Pray, Brilliance. Every row of the tables in sections 2 and 9, and every share in section 4's calls, was recomputed from its list and the pool it names. Beast's pot (3 of 32 cards, 1 of 10 trophies) and days (4 of 32 cards, 1 of 10 trophies) were recounted from `cards.ts` and `content/relics.ts`.
- **Moved.** Nothing. Four roles differ and none changes a share: Snecko Skull makes (it applies Poison) where the note has pays; Second Wind and Fiend Fire also pay (each reads the count it exhausts); Exhume also bears. The ten sampled cards hold under section 4's rules. Every share equals its list's length over the pool it names.
- **Open.** Section 8's 7% and 15% floors are not "the least value" of section 2, which is 6.7% (shivs, 5 of 75) and 14.7% (exhaust, 11 of 75). At 75 cards a 7% floor asks for 6 cards and a 15% floor for 12, so the two mechanics they rest on fail them. Either write 6.7% and 14.7%, or keep the round numbers and drop "the least value". No result in section 9 changes either way. Ethereal moves exhaust wide by 2.7 points (25 or 23 of 75). Section 4's lean rule for shivs ("count cards played or Attacks") also covers Nunchaku, Pen Nib and Ink Bottle, which are sorted none. If Wild Strike and the other Wound, Dazed and Burn makers lean on exhaust, so does Mark of Pain (exhaust's own relics 2 of 11). Section 9.1 rounds the scaled payer count up (shivs 0.43 to 1). Rounded to the nearest whole number it is 0, and the bars would need no paying card.

