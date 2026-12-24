import ways2_lib as L, json, re
from ways2 import also
from patch import Manual, W
L.looks('cats',{},{"t:sneaky":["the cat under a blanket","the cat under a striped blanket"],"t:runs-off":["ran off the couch","ran away","chased off"]})
also('cats',[
 ("Why can’t I choose the place?","why cant i pick where the cats go"),
 ("Where is a cat that has run off?","one of my cats just ran off the couch","a cat left the couch by itself"),
 ("Why has my cat another number now?","my cat was 11 now its 14","the number went up by itself"),
],[
 ("breeds","Why is the sign of my cat pale?","Its breed does not count now. A Sleek, a Scrappy or a Sneaky cat has its strength only when it leads, and now it answers. A Fluffy cat’s counts either way.",
  "why is the +2 on my cat greyed out","the plus is grey","the sign on my cat is faded"),
],[("Where is a cat that has run off?","Gone for this match. It counts for nobody. A power sent it away: the clock at the top of the table shows whose.")])
L.hints('cats',[("Which place is best?","couch or the sunny spot at the start"),("Which cat should I play?","which cat should i give up when i cant win anyway","which cat do i throw away")])
also('yugioh',[
 ("What is defence for?","a card lying sideways","the card lying sideways with a blue shield"),
 ("Where did my monster go?","my monster is gone and not in the graveyard","it is not in the graveyard"),
],[
 ("monsters","Why did the ATK of my monster change?","Another card makes it stronger, such as The A. Forces or Command Knight, and its number falls when that card is gone. Blade Knight is stronger only while you hold one card or none. Breaker the Magical Warrior gives up what it came with.",
  "my monster was stronger before","my monster lost attack","why is my monster weaker now","its number went down again","monster was 1700 and now only 1500 again"),
 ("turn","How do I lay a card face-down?","Drag it onto your side and let go where it says “Face-down”. A monster lies there in defence, and is your one monster of the turn. A spell or a trap lies in the small row.",
  "how to put a card face down","set a card","set a monster","how do i set a trap","play a card upside down"),
],[("Where did my monster go?","To the graveyard, when it was destroyed or given up. Or it was banished, by D.D. Warrior Lady for one: it lies at the card with a cross and does not come back. Or they took it: Brain Control and Enemy Controller for a turn, and Thousand-Eyes Restrict swallows it.")])
L.hints('yugioh',new=[
 ("Should I attack a face-down monster?","With a strong one, yes. It is turned up first, and if its DEF is higher than your ATK you lose the difference. Its Flip effect happens too. With only weak monsters, leave it or destroy it with a card.",
  "should i hit the face down one or leave it","attack the hidden monster","is it safe to attack a face down monster"),
 ("Should I play all my cards at once?","No. Play what helps now, such as a spell that opens the way for an attack. Lay at most two cards face-down, because a Heavy Storm destroys them all, and keep one monster in your hand.",
  "better to play all my spells at once or save some","save my cards","should i keep cards in my hand","use everything now")])
also('pokemon',[
 ("Why did they take {EX_PRIZES} Prize cards?","my pokemon died and they got 2 cards","they got two cards for it"),
 ("How do I evolve?","how do you evolve","put the bigger one on top"),
])
L.hints('pokemon',[("Who should get the Energy?","energy on the one fighting or on the ones waiting","energy on the active one or on the bench")])
also('finance',[
 ("Why did I lose Capital at the end of my turn?","red piece at the end of my yellow flag","the red end of my banner"),
 ("How do I block?","they walked right past my trader and hit me","my traders did not stop them","nobody blocked for me"),
 ("Why did I lose Capital when my Trader died?","my animal popped do i still owe the money","do i still owe the debt when my trader dies","is the debt gone when the trader dies"),
],[
 ("cards","How do I put gear on a Trader?","Drag it from your hand onto one of your Traders. Its numbers and its Credit become the Trader’s, for as long as the Trader is there.",
  "how to put the umbrella on him","put a hat on my trader","how do i use gear","what do i do with a gear card","equip a trader"),
],[
 ("How do I block?","When they attack, drag one of your Traders onto the attacker: none does it by itself. The two hit each other, and your Capital is spared."),
 ("Why did I lose Capital when my Trader died?","It had Debt. When a Trader dies, you pay {ONE} Capital at once for each Debt on it, and then that Debt is gone."),
 ("What if a Trader goes back to a hand, or is destroyed?","Then too you pay {ONE} Capital at once for each Debt on it."),
])
L.looks('clankers',{"[dial 3]":["the round clock thing","the round clock with a number"],"[back]":["my own base going down when i want to attack","a grey number at my own workshop"]})
also('clankers',[
 ("Why did my part fall off?","the armor i put on fell off after one fight","my armour came off"),
 ("Why can’t my robot block?","their robots hit my base and mine didnt stop them","my robot did not protect my base"),
 ("How do I weld a part on?","how do i stick parts on a robot","put parts on a robot","attach a part"),
],[
 ("hits","What does a cracked blue sign mean?","That part will come off, or that robot break, if you do what you are about to do, or if the fight goes on as it stands.",
  "the blue thing on my robot is cracked","the broken nut","the blue sign is broken in two","blue number split in two"),
 ("attack","Which of my robots can block?","Those with a shield on them while they attack. Drag one onto the attacker, or touch it and then the attacker.",
  "what is the shield on my robot","a shield came up on my robot when they attacked","who can stand in the way"),
],[("Why can’t I play this card?","It costs more compute than the large dial has left, and its price is red. Or it is a part, and no robot has a mount for it. Or it finds nothing to do. The small clock is white on every card you can pay for.")])
also('depths',[
 ("What are the depths?","the coloured flags on the rope","the flags on the rope on the left"),
 ("Why did my shot do less damage?","my sub has 2 attack but only did 1","it hit for less than its number"),
 ("Why can’t my boat go deeper?","my boat wont go down to where the other one is","it does not go down to that depth"),
 ("Why was my boat hit when I fired?","i fired and lost health myself"),
 ("Why did my Flagship lose hull without a shot?","it says sunk by a doctrine but no boat hit me","a doctrine hit me"),
 ("What is my life?","the big boat with the number"),
],[
 ("launch","What is the number on a standing order?","So much damage it will do to a Flagship when its side’s turn ends, as things lie now.",
  "the red number on a doctrine","the number on the card that stays"),
])
L.hints('depths',[("What should I spend Sonar on?","use the sonar for looking or keep it for diving"),("Which depth is best?","should i just stay at the bottom the whole game","stay deep all the time")])
p=W/'src/wiki/questions.json'; s=p.read_text()
def more(key,*ways):
    global s
    m=re.search(r'^(    "'+key+r'": \{.*"also": \[)(.*)(\]\},?)$',s,re.M); s=s[:m.end(2)]+''.join(', '+json.dumps(w) for w in ways)+s[m.end(2):]
more('win',"do I win when they are at 0","how many points to win","what happens when my life runs out","do I have to beat all of them or only the big one")
more('read',"what do the tiny pictures mean","how to see what the small pictures mean")
json.loads(s); p.write_text(s)
