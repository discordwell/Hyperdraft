from patch import Manual, asks
m=Manual('minecraft')
m.sub('''    return {
        **dug, "HEALTH"''','''    return {
        **dug, **{f"MINED_{name.upper()}": said for name, said in mined().items()}, "HEALTH"''')
m.add('you',"Why can I act only once?","You yourself do one thing a turn: mine one lane, or strike once. Your mobs each do one thing too.",
 "why can i only dig once","dig twice","mine again this turn","can i mine and attack in the same turn","i cant strike any more")
m.add('you',"Why was I hit though I have walls?","Where you mined or struck you stand until your next turn. With no guard of yours in that lane they can hit you there, past your walls.",
 "i got hit and i have walls","they hit me past my walls","why am i standing in the lane","how do i get home")
m.also("Can I mine and strike in one turn?","dig and attack","mine and strike in the same turn")
m.also("Does a mob hit me back when I strike it?","i lost health when i attacked")
forest,hills,cave="It gives {FOREST_FIRST}, then {FOREST_THEN}, and from then on {FOREST_DEEP}.","The hills give {HILLS_FIRST}, then {HILLS_THEN}, and from then on {HILLS_DEEP}.","The cave gives {CAVE_FIRST}, then {CAVE_THEN}, and from then on {CAVE_DEEP}."
m.add('mining',"Where do I get wood?","{MINED_WOOD} "+forest,"get more wood","need more wood every turn","i have no wood","find wood")
m.add('mining',"What are the materials for?","They pay for your cards, and for the Torch, the Wall and the Iron Sword that you can always make.",
 "what is wood good for","what do i do with stone","what is iron for","what is redstone for","what are the five boxes at the bottom left")
m.add('mining',"Where do I get stone?","{MINED_STONE} "+hills,"get more stone","i have no stone","find stone","where is stone")
m.add('mining',"Where do I get iron?","{MINED_IRON}","how do i get iron","get more iron","i have no iron","find iron")
m.add('mining',"Where do I get redstone?","{MINED_REDSTONE} "+cave,"how do i get redstone","i have no redstone","find redstone","red crystals where")
m.add('mining',"Where do I get diamonds?","{MINED_DIAMOND}","where are the diamonds","how do i get diamonds","find a diamond","i need a diamond")
m.add('mining',"What are the small pictures over a lane?","What you get if you mine there now.","little pictures over the rocks","pictures over the tree stump","pictures over the cave","the small blocks over the forest")
m.add('mobs',"Why can't my mob attack?","It came this turn, or it is tired: it has struck, mined or stepped already. Each mob does one thing a turn.",
 "new monster wont attack","my mob does nothing","why cant my guy attack again","moved my guy and now he cant attack","it cannot strike","why cant i attack","my creature cant attack")
m.add('mobs',"What is the difference between folk and monsters?","Folk come only into lit lanes, monsters only into dark ones. At night monsters can also come into the enemy's base.",
 "folk or monster","who is a monster","why are some cards purple","kinds of mobs")
m.also("Do mobs heal?","do my mobs heal","does damage stay")
m.add('mobs',"What are the three rows in the middle?","The three lanes: the forest, the hills and the cave. Each leads from your base to theirs. Mobs strike along them, and there you mine.",
 "what are the lanes","the three paths","what is the forest","rows between the bases","tree rocks and cave")
m.add('strikes',"Why can't I strike the player?","A mob of theirs is on guard in that lane, so you must strike it first. What is left of the hit goes on into the base behind it.",
 "it makes me hit the other guy first","why cant i attack the player","why must i attack this mob","why cant i strike what i want","cant hit the base","it wont let me hit the player")
m.add('strikes',"Why did my attack do nothing?","Walls and buildings behind the lane take the strike first, and armor takes its number off every hit on a player.",
 "my strike did nothing","attack did no damage","hit went into the wall not into him","my attack did less","why did the health not go down","no damage to the player")
m.add('strikes',"How do I strike their base?","Strike down a lane in which no mob of theirs is on guard. The hit goes into the squares behind it from front to back, and then into the player.",
 "attack the enemy base","hit the base","how do i attack","attack the player","how do i hurt the other player")
m.add('strikes',"Why did my mob die when it attacked?","What it strikes hits back by its attack. Only a mob with Ranged takes no hit back.",
 "i attacked and my guy died","my mob lost health when it attacked","they hit back")
m.also("What does armor do?","the blue shirt under their heart","blue shirt","diamond armor on the player")
m.add('light',"Why can't I put this mob there?","Folk need a lit lane, monsters a dark one. By day only the cave is dark, and at night everything is, except where a torch shines.",
 "why cant i play this monster","why cant i put it there","cant put my zombie in the forest","cant put my villager in the cave","monster does not go into the lane","wont let me place it")
m.add('light',"Why can't I put a monster into their base?","It must be night, and the square empty and dark. A torch lights its own square and those beside it.",
 "cant put a monster in their base","how do i get into their base","monster in the enemy base")
m.add('light',"Can they come into my base at night?","Yes, monsters can come onto every empty square of it that is dark. Light it, or put something on it.",
 "a monster just appeared inside my base","there is a monster in my house","monsters in my base","how did it get into my base","monster came through the wall")
m.add('light',"What is a torch for?","It lights a lane for both sides, or its square of your base and those beside it. Monsters cannot come where it shines, and folk can.",
 "what does the torch do","what is the torch for","why do i need light","use a torch")
m.add('light',"How long does night last?","{NIGHTS} turns of each side, and day {DAYS}.","how long is the night","when is it day again","when does night begin","why is it dark","day and night")
m.add('light',"Why did my monster burn?","It has the sign Burns: it is destroyed at daybreak if it stands in the light. In the dark cave it is safe.",
 "my zombie died at daybreak","why did my zombie burn","my zombie is gone","skeleton burned")
m.also("How do I get rid of it?","monster in my base what now","kill the monster in my base")
m.add('crafting',"How do I make a torch, a wall or a sword?","They stand beside your hand in every turn, with their price over them. Drag a torch or a wall to where it should stand. The sword you wear at once.",
 "the three pictures at the bottom left","how do i build a wall","how do i make a torch","how do i craft","how do i use a sword","make a sword","what can i craft","put down a wall")
m.add('crafting',"How do I hit harder myself?","Wear a weapon. Your bare hand deals {FIST}, an Iron Sword {SWORD_HITS}, and some cards bring better ones.",
 "my own strike is weak","do more damage myself","stronger weapon","get a better sword")
m.add('crafting',"Where did my sword go?","A new weapon takes the place of the old one, and when you wake in your Bed all your gear is gone.",
 "my armor is gone","lost my sword","gear is gone")
m.add('bed',"Why do they have full health again?","Their Bed woke them. It does so once: it is used up now, and their gear is gone.",
 "why did they come back to life","he was at 0 and now has 20 again","they did not die","i killed him and he is alive","what is the bed for","what does the bed do")
m.add('bed',"How do I break their Bed?","Strike down the hills: it stands on the back square there, behind any guard and whatever is built in front. Or put a monster beside it at night.",
 "how come i cant hit their bed","destroy the bed","hit their bed","where is the bed","attack the bed")
m.add('bed',"How do I heal?","Only through cards that say so. And the Bed gives you all your health again, once.",
 "get health back","how to heal","heal myself")
m.add('turn',"How do I get more cards?","You draw one at the start of each turn. More come only from cards that say so, such as a Chest.",
 "draw more cards","no cards left in my hand","how to get more cards")
m.add('turn',"Why can't I play this card?","What is grey in its price you do not have yet. Or it has no place now: folk need light, monsters the dark, and a building an empty square.",
 "cant play a card","my card is grey","card does not work","not enough materials")
m.write()
asks('minecraft',[
 ("What should I mine first?","What the cards in your hand cost, for the one you want to play next turn. Go to the cave early if they want iron, redstone or diamonds.",
  "what should i dig first","where should i mine","which lane do i mine","where do i go first"),
 ("Should I mine or strike?","Mine in the first turns, while your cards still need materials. Strike yourself when it breaks their Bed, a weak guard or a monster in your base.",
  "dig or attack this turn","mine or attack","when should i attack myself"),
 ("Where does a torch help most?","On a middle square of your base: it lights that one and those beside it. In the cave it lets your folk work there.",
  "best place for the torch","where do i put the torch","where should i place torches"),
 ("How do I keep monsters out at night?","Leave no empty square dark. Torches on the middle forest and middle cave squares and a [Wall] on the front hills square are enough.",
  "how do i stop monsters at night","protect my base at night","get ready for the night","light my base","how do i defend my base"),
 ("How do I protect my Bed?","Put a [Wall] on a square in front of it, keep a mob on guard in the hills, and light the squares beside it.",
  "keep my bed safe","they attack my bed","save my bed","guard the bed"),
 ("How do I stop a mob that flies?","Only a guard that flies or has Reach stops it, such as a [Snow Golem] or a [Skeleton Archer]. On your own turn anybody can strike it.",
  "cant stop the flying one","kill the flying one","the dragon flies over my guards","how do i beat the wither"),
 ("Which deck is good to begin with?","The Raider, the deck of the tutorial: put monsters into every dark place and strike. In matches on Regular the Compleated Dominion won most often.",
  "which deck is easy","easiest deck","which deck should i start with","best deck for a beginner","which deck is best"),
])
