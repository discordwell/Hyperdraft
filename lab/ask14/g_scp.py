from patch import Manual, asks
m=Manual('scp')
m.add('game',"How do I win as the thieves?","Steal monsters worth {THIEVES_WIN} points. You also win if the guards have not won when round {ROUNDS} is over.",
 "how do i win as a thief","how do the thieves win","thieves goal","the nine boxes with an open lock","0/9 with a lock and the empty boxes")
m.add('game',"How do I win as the guards?","Lock up monsters worth {GUARDS_WIN} points. You also win when the thieves must burn a card and have none.",
 "how do the guards win","guards goal","the six boxes with a lock")
m.add('game',"Why did I lose?","As the thieves: a card of yours had to burn and your hand was empty, or the guards had their {GUARDS_WIN} points. As the guards: the thieves had their {THIEVES_WIN}, or round {ROUNDS} was over.",
 "why did i lose i still had money","i have no cards left did i lose","the match ended suddenly","burned out")
m.add('game',"What happens after the last round?","When round {ROUNDS} is over and the guards have not won, the thieves win.",
 "round 1 of 30 what happens at 30","what happens if the rounds run out","how many rounds are there","when does the match end","round limit")
m.also("What do I start with?","who starts","who goes first","how much money do i start with")
m.also("What if my deck is empty?","my trash went back into the deck","run out of cards in the deck")
m.add('site',"What are the boxes in the wall with numbers?","The cells. The guards lay one card in each, monster or lie, and the thieves break into them.",
 "what is a cell","the numbered rooms","the four rooms","what are the four windows")
m.add('site',"What is behind the curtain?","A monster that the thieves can steal, or a lie that burns their cards. Only the guards know which.",
 "what is in a cell","what is in the box","what is under the red curtain")
m.also("Can the thieves tell a lie from a monster?","how do i know if its a trap","how do i know what is behind the curtain","is it a trap")
m.add('guards',"How do I lock up a monster?","Put as much heat on it as it needs. From your next turn on one action locks it up, and you have its points.",
 "lock up my monster","score a monster","how do i use the lock","get points as the guards")
m.add('guards',"Why can't I lock it up?","It needs its heat first, and it cannot be locked up in the turn it was laid.",
 "why cant i lock up my monster","lock up does not work")
m.add('guards',"How do I put heat on a card?","One action puts {ONE} heat on a laid card. An alarm the thieves walk through and some cards add more.",
 "make a cell hotter","add heat","heat a monster","raise the fire number")
m.also("How hot can a card get?","most heat")
m.add('guards',"Why can't I play this card?","Monsters and traps are laid face down in an empty cell, and a door goes before a cell or the office. Or you do not have the money.",
 "trap card wont play","my card does nothing","cant play a monster","card is grey","how do i lay a card")
m.add('guards',"Why can't I put another door there?","There is room for {DOORS} before each cell and before the office.",
 "cant put another door there","how many doors","more doors")
m.add('thieves',"How many things can I do in a turn?","The guards have {GUARDS_ACT} actions, the thieves {THIEVES_ACT}. Playing a card, drawing one, gaining money and breaking in each cost one.",
 "why do i only get 3 moves","how many actions do i have","no more actions","more actions","how do i break in more than 3 times a turn")
m.add('thieves',"How do I get money?","One action gives you {GAIN}. Some cards give more.",
 "get more money","i have no money","earn money","how do i pay")
m.add('thieves',"How do I get more cards?","You draw one at the start of your turn, and one more for each action you spend on it. Some cards draw too.",
 "how do i draw cards","running out of cards","my hand is empty","draw more cards")
m.add('thieves',"Why can't I break into this cell?","There is no card in it, or you have no action left. The office can be broken into once a turn.",
 "cell 3 wont let me in","cant go in the office again","cannot break in","office is closed","break into the office twice")
m.add('thieves',"How do I get a crew?","Play crew from your hand for their price. They stay with you for the whole match.",
 "get more people in my crew","who is my crew","hire somebody","more thieves")
m.add('break-in',"How do I get through a door?","An open one lets you through, unless the guards pay to close it. A closed one is broken by somebody of your crew who breaks that kind. Or you walk on and take what it does, but not through a wall.",
 "how do i open a door","how do i get past a door","get past a wall","how do i break a door","get through a wall")
m.add('break-in',"Why can't I break this door?","Nobody in your crew breaks that kind, or you lack the money: you pay what their power lacks of the door's strength.",
 "cannot break the door","break it is grey","nobody breaks a wall","door is too strong","breaking doors costs too much")
m.add('break-in',"What are the signs on my crew?","The kind of door this one breaks, and their power: bricks for a wall, a crosshair for a shot, a siren for an alarm.",
 "siren 3 on my guy","the number on my crew","bricks on my thief","crosshair on my guy")
m.add('break-in',"What is the question mark on the way to a cell?","A door that is still open. The thieves learn which one it is when the guards close it.",
 "a question mark at a door","question mark before the cell","unknown door")
m.add('break-in',"Why did the door close when I came?","The guards may pay to close it at the moment you stand before it. From then on it stays closed.",
 "door was open and then it shut in my face","the door shut","who closed the door")
m.add('break-in',"Why did my door not close?","You did not pay for it, or you had too little money when the thieves stood before it.",
 "door stayed open","why did the door not close","they walked through my door","close a door","how do i close a door")
m.add('break-in',"What does it cost to close a door?","The price at the door, once. After that it stays closed.",
 "how much does it cost to close a door","price of a door")
m.also("Is a broken door gone?","do i have to break the same door every time","what happens when a door is broken","the door is closed again")
m.also("What does turning back cost?","can i turn back","can i leave a break-in","stop a break-in","go home")
m.add('behind',"Why did I lose cards?","You opened a lie, or walked on through a shot. Those cards are burned: taken from your hand at random.",
 "why did my cards burn","opened the curtain and lost my cards","my cards are gone","i lost two cards","where did my cards go")
m.add('behind',"Why did I get nothing in the office?","You see one card of the guards' hand there, at random, and steal it only if it is a monster.",
 "got into the office and got nothing","office was empty","nothing happened in the office")
m.add('behind',"Can the thieves steal from my hand?","Yes, monsters, by breaking into the office. They see one card there at random.",
 "can they steal cards from my hand","they stole a monster out of my hand","protect my hand")
m.add('behind',"Where did the monster go?","The guards locked it up and have its points, or the thieves stole it.",
 "monster was behind the curtain and now its gone","the monster is gone","the cell is empty now")
m.add('end',"Why must I throw cards away?","You may keep {HAND} at the end of your turn.",
 "it wants me to throw cards away","too many cards","discard","hand limit","how many cards can i hold")
m.write()
asks('scp',[
 ("Guards or thieves for the first match?","The thieves, as in the tutorial: they choose where to break in, and see at once what it brings. The guards must plan ahead and mislead.",
  "is it better to play guards or thieves","which side should i play","guards or thieves first time","which side is easier","easiest deck","which deck should i start with"),
 ("When should I break in?","Early in your turn, while the guards still have few doors, and with more cards in your hand than a lie there would burn. If you hold too few, draw first.",
  "is it safe to break in","when do i break in","should i break in now"),
 ("Which cell should I break into?","One with little heat, where a lie burns only one card. A hot cell with doors in front is often a monster: go there with enough cards and money.",
  "where should i break in","which cell is best","which curtain should i open"),
 ("When should I turn back?","When a lie there would burn more cards than you hold, or when the next door costs money you need for the cell you want.",
  "turn back or go on","should i go on or turn back"),
 ("How do I fool the thieves?","Lay a lie, put heat on it and doors before it, as you would for a monster. Thieves who open it burn a card, and one more for each heat.",
  "how do i bluff","trick the thieves","how do i make them open a lie","what is a good lie"),
 ("What should I lay in the cells?","Monsters you can heat and lock up in your next turn, and lies you can spare beside them. One to three cells are enough, because you can rarely pay for doors before four.",
  "what do i put in the cells","what should i lay","which card goes in a cell"),
 ("How do the guards stop the thieves?","With doors you have the money to close, and with hot lies: thieves with few cards in hand cannot risk opening one.",
  "how do the guards stop me","how do i stop the thieves","how do i defend","protect my monster"),
 ("How many cards should I keep?","As the thieves always more than the next lie would burn: one, and one more for each heat on it. Against the Night Shift and the Black Files end your turn with four.",
  "how many cards should i keep","keep cards in hand","how many cards do i need"),
])
