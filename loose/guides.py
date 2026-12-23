import pathlib
G=pathlib.Path('~/wt/yugioh-balance/src/table/guides/yugioh')
def ed(name,*subs):
    p=G/f'{name}.md'; s=p.read_text()
    for a,b in subs: assert s.count(a)==1,(name,a[:60],s.count(a)); s=s.replace(a,b)
    p.write_text(s)
ed('warrior',
 ("Up to turn 12 you win half of them, from turn 18 on one in three.","Up to turn 12 you win 56 in a hundred, from turn 18 on 37."),
 ("The best cards in a first hand are Snatch Steal, Nobleman of Crossout, Smashing Ground and Bottomless Trap Hole.","The best cards in a first hand are Nobleman of Crossout, Smashing Ground, Heavy Storm and Snatch Steal."),
 ("With Wildheart on the field the second Stratos destroys a spell or trap instead.","With Wildheart on the field the second Stratos destroys a spell or trap instead. Matches in which both came were won seven in ten."),
 ("By turn 11 you win three in four, from turn 16 on they do. Thousand-Eyes Restrict eats your best; then Exiled Force destroys it. Amazoness Swords Woman and Bottomless Trap Hole do little here.",
  "Your hardest match. Even up to turn 12, from turn 16 on they win two in three. Thousand-Eyes Restrict eats your best; then Exiled Force destroys it. The A. Forces and Goblin Attack Force do little here."),
 ("Your hardest match. Nobleman of Crossout on whatever they set, Heavy Storm for the locks.",
  "@WB"),
 ("Bottomless Trap Hole and Smashing Ground for the big one. Call of the Haunted is your weakest card here.",
  "Nobleman of Crossout on what they set, D.D. Warrior Lady, Bottomless Trap Hole or Smashing Ground for the big one."),
)
ed('goat',
 ("Matches of 18 turns and more you win six in ten, short ones four in ten.","Matches of 18 turns and more you win six in ten, the others half."),
 ("Tribe-Infecting Virus and Metamorphosis are the best cards in a first hand after Pot of Greed.","Dekoichi the Battlechanted Locomotive, Airknight Parshath and Metamorphosis are the best cards in a first hand."),
 ("Half of the time they never come. Only four are LIGHT beside the Soldier: Airknight Parshath, two Magicians of Faith and D.D. Warrior Lady.",
  "Drawn, he came six times in ten. Six are LIGHT beside him: Airknight Parshath, two Blade Knights, two Magicians of Faith and D.D. Warrior Lady."),
 ("Both together won six in ten, one without the other four.","Both together won six in ten, one without the other half, neither of them four in ten.\n\nCannon Soldier shoots 500 for each monster you give up, and a sheep is one: four sheep are 2000.\n\nBlade Knight has 2000 ATK while you hold one card or none. Lay your traps before he attacks."),
 ("They must win by turn 11. Tribe-Infecting Virus naming Warrior, and Man-Eater Bug, are what holds them.","Even up to turn 12, from turn 16 on you win two in three. Tribe-Infecting Virus naming Warrior holds them, Thousand-Eyes Restrict and Airknight Parshath win it."),
 ("Sinister Serpent keeps your hand full while the kings break things.","The early turns are theirs: from turn 16 on you win 58 in a hundred. Magician of Faith and Dekoichi replace what the kings break."),
 ("Your worst match. Dust Tornado and Mystical Space Typhoon for the locks, Airknight Parshath to end it: here you are the one who must hurry.",
  "@GB"),
 ("Your best. Ring of Destruction or Man-Eater Bug for the Blue-Eyes.","Your best match, and the longer the better: from turn 16 on seven in ten. Thousand-Eyes Restrict swallows the Blue-Eyes; Ring of Destruction or Man-Eater Bug if it does not come."),
)
ed('monarch',
 ("With none you win one match in twenty, with one 44 in a hundred, with three 73. Both copies of Raiza landed: 81.","With none you win one match in six, with one 43 in a hundred, with two or more 73."),
 ("Soul Exchange and Brain Control wait until a king is in hand.","Soul Exchange, Brain Control and Enemy Controller wait until a king is in hand."),
 ("A king into a set Bottomless Trap Hole or Solemn Judgment is two cards for one.","A king into a set Bottomless Trap Hole or Torrential Tribute is two cards for one."),
 ("Cyber Dragon early, then Raiza.","Your hardest match. Gravekeeper's Spy holds the first attackers, then Brain Control and a king."),
 ("Mobius for the locks, Raiza for the rest. The Frog does little here.","@MB The Frog does little here."),
 ("Sheep are walls, not targets. Raiza returns Thousand-Eyes Restrict to its extra deck.","Be done before turn 16: up to then you are ahead, afterwards they are. Sheep are walls, not targets. Raiza returns Thousand-Eyes Restrict to its extra deck.\n\n## Against Dragons\n\nYour best match. Caius banishes a Blue-Eyes, so that it cannot come back; Mobius takes the traps that call it."),
)
ed('dragon',
 ("The White Stone of Legend and Bottomless Trap Hole in a first hand. Dragon's Mirror is the worst card there: it","Graceful Charity and Cards of Consonance are the best in a first hand. Monster Reborn and Torrential Tribute are the worst: in the first turns nothing lies there to call and little to sweep away. Dragon's Mirror is a late card: it"),
 ("Dragons on your side and in your graveyard, and late it is a 5000 attacker","Dragons on your side and in your graveyard, and then it is a 5000 attacker"),
 ("two more, and now it lies where Decoy Dragon finds it.","two more, and now it lies where Monster Reborn finds it.\n\nAncient Rules with a Blue-Eyes in hand: 3000 at once, and your summon is still to come. Matches in which it was played were won six in ten."),
 ("and the next comes from the deck, an Exploder Dragon that takes its killer along or another Masked Dragon.","and the next comes from the deck, another Masked Dragon or Decoy Dragon."),
 ("They destroy Call of the Haunted and Premature Burial: do not lean on them here. Spear Dragon pierces the sheep.","Be quick: up to turn 12 it is even, from turn 16 on they win seven in ten. Spear Dragon pierces the sheep. Do not lay your best Dragon open to Thousand-Eyes Restrict while something smaller will do."),
 ("Bottomless Trap Hole for a king. The White Stone and Decoy Dragon are worth most here, because what a king destroys comes back.","Your hardest match. Cards first: Trade-In, Cards of Consonance and The White Stone of Legend are worth most here. Ancient Rules brings the Blue-Eyes, who stands above every king."),
 ("Heavy Storm is the card you win with. Do not","@DB Do not"),
)
s=(G/'dragon.md').read_text(); (G/'dragon.md').write_text(s.rstrip('\n')+"\n\n## Against Warriors\n\nAncient Rules on one of your first turns: hardly anything of theirs beats 3000 in battle, and matches in which it was played were won four in five. Keep a second Dragon for when Smashing Ground takes the first.\n")
ed('burn',
 ("Solar Flare Dragon, Stealth Bird, Des Koala, Lava Golem and Wave-Motion Cannon do the counting.","Solar Flare Dragon, Stealth Bird, Lava Golem, Poison of the Old Man and Wave-Motion Cannon do the counting."),
 ("Secret Barrel, Marshmallon and Ojama Trio are the best cards in a first hand.","Marshmallon, Gravity Bind and Wave-Motion Cannon are the best cards in a first hand."),
 ("Those two together won seven in ten.","Those two together won three in four."),
 ("Matches in which two came were won three times in four.","Matches in which two came were won two times in three."),
 ("Ojama Trio, then Just Desserts: three bodies are 1500, and they have nowhere to summon.","Ojama Trio fills their side: they have nowhere to summon, each token that falls costs them 300, and Secret Barrel counts all three."),
 ("When what you hold adds up to their life, everything goes at once.","Compulsory Evacuation Device sends the one that got through home, and with it the summon it cost. Cannon Soldier shoots 500 for each monster you give up, one that is about to fall above all.\n\nWhen what you hold adds up to their life, everything goes at once."),
 ("Ojama Trio and Marshmallon.","@BW"),
 ("Waboku and Ceasefire do most here.","@BM"),
 ("Ceasefire and Ojama Trio. They are slow, and that is your match.","@BG"),
 ("Stealth Bird behind a lock. Heavy Storm is the card they win with, so keep a second lock in hand.","@BD"),
)
