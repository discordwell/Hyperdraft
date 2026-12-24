"""What the fourth writer's questions showed to be missing, written into the repository as it stands. Run once."""
import ways2_lib as L
from patch import Manual
def also(g,pairs=(),add=(),answers=()):
    m=Manual(g)
    for q,*w in pairs: m.also(q,*w)
    for sec,q,a,*w in add: m.add(sec,q,a,*w)
    for q,a in answers: m.answer(q,a)
    m.write()


m=Manual('hearthstone')
for old in ('"they have way more mana than me", ','"druid has more mana", '): m.sub(old,"")
m.sub(', "my mana went down", "less mana than last turn"),\n','),\n')
m.write()

also('hearthstone',[
 ("Why can't I burn or take back another card?","put a second card in the fire","cant put a 2nd card in the fire"),
 ("Can I play a card that has nothing to aim at?","a card wont go on the table","it lets me take the card but i cant put it down"),
],[
 ("hearth","Why do I have less mana than last turn?","A stone is gone from your hearth: you took it back, or a card used it up or stole it. Or a card of yours Dims stones for this turn.",
  "where did my mana go","my mana went down","less mana than last turn","i had more mana last turn"),
 ("hearth","Why do they have more mana than I?","They have more stones, and each gives one mana. Druid cards burn more of them from the top of the deck, besides the one card a turn. Burn a card every turn, and you keep up.",
  "they have way more mana than me","druid has more mana","is he cheating","the other hero has more mana","why is he ahead in mana"),
],[("Can I play a card that has nothing to aim at?","A minion, yes: it comes, and the rest does not happen. A spell, no: one that makes a minion larger wants a minion, and you let go of it there.")])
L.hints('hearthstone',[("Should I attack the minions or the hero?","hit the hero or kill his monsters first","hit the face or clear the board")])
also('kindling',[
 ("Who fights whom?","why cant the little ones at the back attack","only one of mine attacks"),
 ("Why did my turn end?","i attacked and then it wouldnt let me play my other cards","cant play cards after the attack"),
 ("How does a creature grow?","my creature suddenly turned into another one","it changed into something bigger"),
 ("What if the one in front falls?","what happened to mine in front","i have to choose who comes to the front"),
 ("How do I change who stands in front?","swap the one in front with one from the back","get the one in front out of there"),
 ("How do I win?","are the candles our lives","is a candle a life"),
],[
 ("attacking","Why is a paw grey?","The creature does not hold the lights that attack asks for. Each dot under the paw is one of them, gold when it is there. Feed the creature until all are gold.",
  "the paw is greyed out","the grey paw","the bigger paw number is grey","how do i use the stronger attack","how do i get the bigger attack","second attack is grey"),
])
also('minecraft',[
 ("Why can't I put this mob there?","cant put my skeleton on the grass","cant put my monster outside"),
 ("How do I break their Bed?","why wont my archer shoot their bed","my mob does not hit the bed"),
],[
 ("you","How do I go to another lane?","Pick your own figure up and put it down there: on the ground, and you mine; on something of theirs, and you strike it. You do it once a turn, and stand there until your next one.",
  "how do i move my guy","how do i go down to the cave","move my player","walk to the cave","how do i move","move to the forest"),
])
L.looks('minecraft',{"{eyes}":["the red and green sparkles on my floor","the sparkles on the floor at night","the lights on my floor at night"]},{"t:tired":["the zz","zz where the sword number was"]},{"{eyes}":"A dark, empty square of your base. At night monsters can come there. Light it with a torch, or put something on it."})
L.hints('minecraft',new=[("Should I break the Bed first or go for the player?","The Bed. While it stands they wake up with all their health again when you bring them down. Go for the player first only if the way down the hills is shut.",
  "is it smarter to break the bed first","bed or player first","what do i attack first","do i have to break the bed")])
also('scp',[
 ("Why can't I break this door?","why cant i open the vault door","cant open this door"),
 ("Why can't I play this card?","my cards are grey and the number is red","two of my cards are grey"),
 ("Why did I get nothing in the office?","broke into the office and got nothing","i opened the office and nothing came"),
 ("Is a broken door gone?","i already broke that door last round","have to pay for the same door again","the door i broke is back"),
])
L.hints('scp',[("Which cell should I break into?","rob the office or the cell first")],answers=[("Which cell should I break into?","One with little heat, where a lie burns only one card. A hot cell with doors in front is often a monster: go there with enough cards and money. Try the office when its door is cheap: you may find a monster in their hand.")])
a=L.Asks()
a.also("Why can’t I play this card?","dragging a spell does nothing","a grey card with enough lands","i have the lands and it wont go")
a.also("Why can’t I block?","i attacked and now it cant block")
a.also("Why did my creature die?","both died in the fight is that normal","it died right away")
a.also("Can I play cards on their turn?","play a card while they are attacking","how do i play a card while the other one is attacking")
a.answer("Why did my creature die?","It took damage as high as its second number, in a fight or from a spell, or a card destroyed it. In a fight both hit at once, so both can die. The clock at the top of the table shows what it was.")
a.write()
also('mtg',[("Why did my creature leave at the end of the turn?","my dragon vanished at the end of my turn")])
L.hints('mtg',[("Burn the creature or the player?","shock the elf or save it for the player","kill the small creature or keep the spell")])
L.looks('mtg',{"{speed:2}":["the arrows by my life"]},{},{"{speed:2}":"The speed of this player, for cards that say “Max speed”. Once in each of their turns it goes up when the other side loses life."})
also('draft',[
 ("How many cards do I take?","the take two button does nothing","i cant press take two"),
 ("How many cards must a deck have?","are 19 lands too many","too many lands in my deck","how many lands for 40 cards"),
],[
 ("matches","How do I get a card of the deck I beat?","Win a match, and right after it you take one card out of their deck. It starts your next match in your hand. After the last match there is none to take.",
  "i won how do i get one of their cards","i beat ada where is my card","when do i get the card"),
 ("casting","Why can’t I play my counterspell?","It answers a spell, so it can be played only while theirs is waiting to happen. Keep the lands for it unused: you are asked when they cast one.",
  "a card that counters a spell wont play","counter target creature spell wont play","cant cast exclude","when can i counter something"),
 ("cards","Why did my creature get bigger?","Its card says when, or another card gave it something. With evolve it gets a counter each time a larger creature comes to your side. Counters stay, and what lasts until end of turn does not.",
  "my creature grew by itself","my creature got bigger when i played another one","why does it have a plus one now"),
],[("How many cards do I take?","Always {TAKE} from a pack, until it is empty: press those you want, then the button. After {PACKS} packs each you have {POOL} cards.")])
