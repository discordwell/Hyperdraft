from patch import Manual, asks
m=Manual('yugioh')
m.add('answers',"What is a face-down card?","A spell or a trap that waits. It may answer your attack or your summon, and nobody sees what it is before that. A monster can lie face-down too: that one defends.",
 "what is a face down card","their hidden card","the card with its back up")
m.add('answers',"How do I use a trap?","Drag it into your small row, face-down. From the next turn on you are asked whenever it can answer what they do.",
 "how do i use a face down card","why cant i use my trap","my trap does nothing when i drag it","when does a trap go off","how do i play a trap","how do i lay a card face down")
m.add('answers',"What did they do in the middle of my attack?","They turned up a card that lay face-down: a trap or a Quick spell. Such a card may answer an attack or a summon.",
 "they flipped a card in the middle of my attack","my attack was stopped","they stopped my attack","why did nothing happen when i attacked","they played a card in my turn")
m.add('answers',"How do I get rid of a face-down card?","Guess what it is, or destroy it with a spell such as Heavy Storm or Mystical Space Typhoon. Or attack with a monster you can spare: most traps answer once and are gone.",
 "how do i get rid of a face down card","destroy their trap","remove a trap")
m.add('guess',"How do I guess?","Touch their face-down card on your turn and say what it waits for: an attack, a summon, or neither. Right, and it is destroyed. Wrong, and you lose {COST}.",
 "how does guessing work","what happens if i guess wrong","what happens if i guess right")
m.add('guess',"Why can’t I guess at their card?","You can guess once a turn, and only at a card that has let an attack or a summon pass.",
 "why cant i guess their face down card","guess does not work")
m.add('guess',"Why did I lose {COST} life?","You guessed wrong. That is its price.","lost 1500 life for nothing","why did i lose 1500")
m.also("What becomes of the card when I let it happen?","let it happen or answer")
m.add('turn',"How do I play a spell?","Drag it onto the table and let go. It works at once and goes to the graveyard. Equip and Continuous spells stay.",
 "how do i play a spell","where did my spell go after i used it","how do i use a spell","how do i play a card")
m.add('turn',"How do I draw more cards?","You draw one when your turn begins. More come only from cards that say so.",
 "how many cards do i draw","how do i draw more cards","get more cards","my hand is empty")
m.also("What if I have too many cards?","how many cards can i hold","max cards in hand","why do i have to throw a card away")
m.also("What is different on the first turn?","cant attack on my first turn","attack in the first turn")
m.also("Can I still lay cards face-down after my attacks?","lay a trap after attacking")
m.add('monsters',"How do I summon a strong monster?","Give up your own monsters for it: one for level {COSTS_ONE}, two from level {COSTS_TWO} on. Drag it onto the table, and you say whom you give up. Some cards bring one out without that.",
 "how do i summon a big monster","how do i summon a strong monster","blue eyes wont go on the table","why cant i summon this","summon a dragon","what do the slots on a card in my hand mean","two little chests on the card in my hand")
m.add('monsters',"Why can’t I play a second monster?","One monster a turn, summoned or face-down. Only cards that bring one out themselves make it more.",
 "why cant i play a second monster","how do i get more than one monster out per turn","two monsters in a turn","why cant i summon")
m.add('monsters',"How do I turn a monster to defence?","Pick it up, and beside it stands “To defence”: let go there. Not in the turn it came, and not after it attacked.",
 "how do i switch to defence","how do i switch to attack","change to defence","turn my monster","how do i defend")
m.add('monsters',"What is defence for?","A monster in defence costs you no life when it falls. It lies on its side, uses its DEF, and cannot attack.",
 "what does defence do","what is defence for","why does my monster lie on its side","monster is sideways")
m.add('monsters',"What do ATK and DEF mean?","ATK counts while a monster stands in attack, DEF while it lies in defence. The higher number wins the fight.",
 "what is atk","what is def","the numbers on a monster","how strong is my monster")
m.add('monsters',"What does the level of a monster mean?","How much it costs to summon the monster. Up to level {FREE} it is free, level {COSTS_ONE} cost one of your monsters, higher ones two.","what is a level","what are the stars on a card")
m.add('attack',"How do I attack?","Drag a monster that stands in attack onto one of theirs. If they have none, drag it onto their life points.",
 "how do i attack","how do i attack directly","hit their life","attack the player","how do i fight")
m.add('attack',"Why can’t my monster attack?","It attacked already, or it lies in defence. Or you summoned or laid a card after your first attack: that ends your attacks for this turn. Or a card holds it back. On the first turn of the match nobody attacks.",
 "why cant i attack","it says the battle is over for this turn","monster is sideways and wont attack","my monster does not attack","cannot attack any more")
m.add('attack',"Why can’t I attack their life?","They have a monster. While one of theirs is there, you attack the monsters.",
 "why cant i hit their life directly","why cant i attack the player","attack directly does not work")
m.add('attack',"How do I block?","You do nothing for it: as long as you have a monster, they must attack your monsters and not you. One in defence costs you no life when it falls.",
 "how do i block","protect my life","stop their attack")
m.add('attack',"Why did my monster die?","Its number was lower than the one it fought, or the same while both stood in attack. Or a card of theirs destroyed it. The clock at the top of the table shows it again.",
 "why did my monster die","i attacked and my own monster died","both monsters got destroyed","my monster was destroyed","my monster is gone")
m.add('attack',"Why did I lose life when I attacked?","Their monster’s number was higher than yours, and you lost the difference. A face-down monster shows its DEF only then.",
 "why did i lose life when i attacked","attacked a face down card and i lost life","i attacked and lost life points")
m.add('attack',"Why did they lose no life?","Their monster stood in defence. Then it is destroyed, and the life is spared, unless your monster Pierces.",
 "beat their monster but they lost no life","why no damage","i destroyed a monster and nothing happened")
m.add('attack',"Do monsters heal?","They are never hurt: a monster loses a fight and is destroyed, or it stands there as before.",
 "do monsters heal","does damage stay on a monster","health of a monster")
m.add('cards',"What is the difference between a spell and a trap?","A spell can be played from your hand on your turn. A trap is laid face-down first, and works from the next turn on, on their turn too.",
 "difference between spell and trap","spell or trap","what is a trap","what is a spell")
m.add('end',"How do I get life back?","Only through cards that say so. Spare it instead, with a monster in defence.",
 "how to get more life back","gain life","heal")
m.add('end',"How much life do we have?","{LIFE} each at the start. The blue number on the left is yours, the red one theirs.",
 "how much life do we have","what is the big blue number on the left","where is my life","the red number on the left")
m.add('end',"What happens when my deck is empty?","Whoever has to draw a card and has none left loses the match.",
 "what happens when my deck is empty","no cards left","run out of cards")
m.add('cards',"What are the cards beside my deck for?","They wait outside it until one of your cards brings them. Metamorphosis turns a monster of yours into one of them.",
 "how to use the cards in the extra pile next to the deck","the second pile","what is a fusion monster","extra deck")
m.add('cards',"How do I get a monster back?","Some cards bring one back from the graveyard, such as Monster Reborn. What is banished does not come back.",
 "get a monster back from the dead","bring a monster back","monster back from the graveyard")
m.write()
asks('yugioh',[
 ("How do I beat a strong monster?","Destroy it with a card, such as [Smashing Ground], or with a trap when it attacks. Until you have one, lay monsters in defence, so that it costs you no life.",
  "how do i beat a 3000 dragon","how do i beat blue eyes","their monster is too strong","kill a big monster"),
 ("Should I attack when they have a face-down card?","Yes, but send first the monster you can best lose. If it lets the attack pass, it most likely does not wait for attacks. Keep one monster in your hand.",
  "should i attack when they have a face down card","should i attack into a face down card","is it a trap"),
 ("When should I use my trap?","At the first good chance. What it lets pass is written on it, and helps them to guess it.",
  "when do i use my trap now or wait","should i wait with my trap","use the trap now"),
 ("Attack or defence?","In attack when yours is the stronger one. In defence when a stronger monster could hit it, because then you lose no life.",
  "attack or defence which is better","should i put it in defence","face up or face down","summon or set"),
 ("How do I make my monster stronger?","With cards that stay on the table, such as [The A. Forces] for warriors, or with an Equip card on one monster.",
  "make my monster stronger","more attack","raise the attack"),
 ("Which card should I throw away?","What you cannot use soon, such as a second strong monster while you have nothing to give up for it.",
  "which card to throw away at end of turn","what do i discard"),
 ("Which deck is good to begin with?","Warriors, the deck of the tutorial: summon a cheap monster each turn and attack.",
  "what deck is good for beginners","which deck is easiest","easiest deck","best deck for a beginner","which deck should i start with"),
])
