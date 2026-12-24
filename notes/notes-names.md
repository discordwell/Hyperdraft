# names: does each name point at what the thing does? (lane `names`, 24 December)

## First pass, blind (written before I read what they do; * = I had already seen a line about it)

TRICKS. Nip: small bite, 1 damage. Scraps*: a little food. Little Fry*: a little fish comes. Spawning Run*: several little fish. Light Up*: my fish get a boost. Trailing Threads*: stings. Spawn and Die*: one dies, young come. Bait Ball*: a ball of fish as bait, draws strikes. Follow the Light*: things come / go to a light. Hatching: young come. The Shoal Turns: the shoal turns round... all strike together? all swap from guard to strike? The Bloom: something multiplies. Stir the Silt: mud clouds the water, foes miss. Settle*: calm down, rest. Sinking: something of mine or theirs sinks. Old Bones*: something dead comes back. Marine Snow: snow under water? cold, freezes foes? Gobble: eats at once. Cough It Up: gives food back / gives a card back. What Falls: food falls. Whale Fall: a whale falls on them: big damage? or much food. Spout: water spouts up; damage or pushes back. Boil Up: heat, damage. Jet: a jet of water: damage or fast. Punch: damage. Hot Plume: heat damage / mana. Cannonball*: throws one of mine, big hit. Scald Them: damage to all. Jelly Bloom: many jellies come. Black Smoker: smoke: foes cannot see? Quake: damage to all. Hot Light: damage / dazzle. False Bottom*: a trap; something hidden under. Down They Go*: several sink. Carve the Marrow: cut a bone: card draw from the dead? food. The Bones Rise*: the dead come back. Numb: foe does nothing. The Night Rise: things come up at night: ? Upwelling: water comes up: ? The Feast: all eat. Change Colour: colour of mana changes / camouflage. Feel Around*: search for a card. Grab: take one card. Jet Away: flee; take one home. Undertow*: pulls something away (of theirs?). Carry Stones: ? mana stones / heavy. Same Again: repeat the last. Black Water: ink; foes blind. Nine Brains: many cards / thoughts. Leave It to Wait: something for later. Shape in the Ink: a ghost out of ink. Eight Arms: does many things at once. One Body: all as one: ? Everything She Knows: draw many cards / all tricks. Open Arms: all may come: free followers / hug.

SOURCES. X Source: gives X. Reef Edge*: a fry? Drop-off: ? Hot Seep: heat. Dim Water*: two colours? Warm Silt: heat. Warm Shallows: heat. Mussel Bed: food. Nodule Field: ? stones. Octopus Garden: ? Whale Ribs: food / bones.

KEEPSAKES. Mussel Shell: protects. Small Net: catch (money). Fishing Float: keeps something up. Tide Table: tells when; every so many turns. Ship's Bell: at the start of something. Spyglass: see ahead. Purse: money. Manganese Heart: health? Twin Shells: something twice. Sailor's Ledger: money. Bright Pebble: light/mana. Sea Glass: ? Mermaid's Purse: money! Full Net: many fish. Lantern Shard: light, dazzle. Brass Pulley: pulls up: draw. Egg Case: young. Cork: floats: rises. Barnacles: armour. Diver's Weight: sinks. Lunch Tin: food kept. Crab Claw: more damage. Jawbone: bite/bones. Gizzard Stone: eating. Sunken Log: food? Hollow Stone: owner's. Whale Tooth: damage. Crossed Spines: thorns. Kettle: boils: Vent. Cracked Jar: ? leaks. Pumice: floats / hot. Ash Tray: burning leaves something. Warm Stone: heat. Glass Bottle: ? Picked Bones: food eaten up -> . Rusty Bell: ? Whale Rib: guard. Rib Cage: guard/keeps. Bit of Amber: preserves. Grave Goods: something from the dead. Spiny Shell: hits back. Iron Filings: ? pulls. Loose Spine: sting. Jar of Stings: stings. Message in a Bottle: a card. Squid Pen: ink. Squirt: ink. Cuttlebone: ? Music Box: repeats. Moon Snail Collar: ? Inkwell: ink more. Blot: ink. Pearl Shell: ? Cracked Stone: ? Driftwood: ? Cairn: stones piled. Mooring Rope: holds fast, a thing stays. Rent Book: pay regularly. Leather Trunk: keeps things. Ambergris: ? Twin Pearl: two of something. Bill Chip: ? Torn Sail (owner's). Silky's Tooth: bite, blood. White Glove: ? Long Whisker: ? Stolen Catch: money. Blue String: ? Pink Sail: ? Scrap of Glim's Light: dazzle. Glim's Rod: lure. Rolled-Up Arm: ? Yellow Bell: ?

KEYWORDS. Fry: small fish. Pup: small animal. Ghost: decoy. Joins/Sinks/Leaves/Grow: plain. The fall: ? not guessable, the game's centre. Drop N food: food down. Gulp: eats fast. Vent: ? lets something out; heat. Strike/Guard/Wait/Block/New/Tired/Quick: plain. Rise: goes up / comes back. Young: brings little ones. Guest: lives with another. Shoal: stronger together. Through: past the guard. Shell: armour. Stung: poison. Dazzled: blinded. Circles, hunts, frenzies: plain. Beckon: lures. Gape: opens its mouth. Tail: ? Swallow: takes one. Threads: tangles. Mana stones. Catch: money. Keepsake. The cleaners: ? somebody cleans: heals? Deeds. Practised: better. The kit: ?
STOPS all plain. HUNTS and FOES: names of animals.

## Second pass: the guess beside what it does

Tools: ~/coordinator/names-tools/list.ts (`node list.ts <yard> names|full`), rename.mjs (the whole map old -> new), quick.ts and cards.ts (sheets of the pictures).

RENAMED (old -> new: what a stranger took it for / what it does)
- Whale Fall -> The Dead Come Back: a whale lands on them / all who sank join again
- Settle -> Leftovers: calm down / drops 3 food, a card if one of yours sank
- Marine Snow -> It Snows Food: cold / more food every turn
- What Falls -> Enough for All: something falls / each eats the whole heap as if the others had not
- Stir the Silt -> Stir Up Food: mud, foes see nothing (and Silt is a junk card) / drops food
- The Shoal Turns -> All Strike Now: they turn round / all strike now
- Follow the Light -> Everyone Again: they swim to a light / what they did as they joined, again
- Bait Ball -> Strike and Guard: bait / all can strike and still guard
- Black Smoker -> Hotter and Hotter: smoke, foes see nothing / each food burned hurts more than the last
- False Bottom -> Each One Helps: a trap / each that joins hits the hunter and grows your biggest
- Carve the Marrow -> Twice and Gone: food out of a bone / sink one, what it does as it joins happens twice
- Upwelling -> Up They Go: trade word / any number back to the hand (beside Down They Go)
- Carry Stones -> Move Two Sources: mana stones / two sources back to the hand, two more laid
- Nodule Field -> Field of Stones: trade word
- Turncoat Octopus -> Trickster Octopus: changes sides (kin can do that here) / a trick doubles its power. The name was no species' name.
- Manganese Heart -> First Stone: health / a source lies there as the fight starts
- Mermaid's Purse -> Big Egg: money / every third to join is 2 bigger
- Egg Case -> Eggs to Eat: young ones / food
- Diver's Weight -> Three Weights: sinks something / happens three times (the picture has three)
- Sunken Log -> Log Full of Worms: nothing / one told to eat takes 4
- Picked Bones -> Meaty Bones: THE OPPOSITE: bones with nothing on them / 1 more food from each that sinks
- Cuttlebone -> Inky Bone: trade word / works when you ink
- Cairn -> Pile of Stones: rare word / one more source each turn
- Leather Trunk -> Toy Chest: keeps things / Young grow up sooner
- Bill Chip -> Sword Tip: a bill, a chip / Broadbill's sword: Through and more power
- the word "The kit" -> Friends: tools / those who stand with you in the last fight

PICTURES THAT NOW SAY SOMETHING ELSE THAN NAME AND EFFECT (for the pictures' lane, nothing drawn)
Whale Fall (a sinking whale; wants the dead swimming up), Carve the Marrow (a cut bone), Manganese Heart (a heart: reads as health), Picked Bones (bare ribs; wants meat on them), Cuttlebone (clean white; wants ink on it), Mermaid's Purse (fine as an egg, a purse in outline), Marine Snow (snow, no food in it).
Name AND picture both wrong, left until both can change at once: Ash Tray (a cigarette; drops 2 food when there is none: "Dish of Crumbs"), Iron Filings (a magnet; guards that all live grow: "Iron Coat").

UNSURE, LEFT
Vent and the fall: the two words of the game a stranger cannot guess ("Burn" and "the food" would say it). Vent stands in some thirty texts and in Ventworm, which he praised. The lead's to decide.
Gape (what it sinks leaves no food), Moon Snail Collar, Ambergris, Pumice (trade words with no honest name that fits the picture), Sailor's Ledger (reads as money, heals from unspent mana), Rent Book, Crab Claw (reads as damage), Lantern Shard (reads as Dazzle, is Shoal), Nine Brains, The Feast (reads as eating; is growing when one sinks), Hatching, The Bloom and Jelly Bloom (my guess was right), Undertow, Light Up, Bomber Worm (a real animal; reads as damage, Dazzles).
Keepsakes not in the game (Small Net, Spyglass, Purse, Twin Shells) not judged.

## 24 December, 05:45: the order taken back (addenda 251, 252). THIS HOLDS OVER ALL ABOVE
A name shows an object, a deed or a joke; the sea's own words stay. It changes only when it points the wrong way, or when hardly anybody knows the word and the picture does not show the thing.
Back: the 18 of the board's last line of `names`. New: Leftovers, Stir Up Food, Enough for All, Trickster Octopus, Meaty Bones, Sword Tip, Manganese Nodule, the word Friends. The list of pictures above holds only for Meaty Bones (its picture is bare ribs) and Manganese Nodule (its picture is a heart).
"The fall" is "the food" for a player since 3efc3e4ac6. "Vent" stays, by the lead's word.
