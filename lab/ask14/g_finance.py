from patch import Manual, asks
m=Manual('finance')
m.add('borrow',"How do I borrow?","Press a dashed slip under a Trader, or bring the Trader to the pump. You get {ONE} Cash, and the Trader hits for {ONE} more while it owes.",
 "how does borrowing work","what does the pump do","how do i use the pump","give it a debt")
m.add('borrow',"How do I pay back Debt?","Press a red slip under the Trader, or bring the Trader to your Cash. Each Debt costs {ONE} Cash, and its Attack goes with it.",
 "how do i pay back debt","how to get rid of debt","pay a debt back","remove debt","get rid of the red slips")
m.add('borrow',"Why can’t I pay it back?","You took it this turn: a slip with a lock on it can be paid back from your next turn on. Or you have no Cash left.",
 "why cant i pay it back","cant pay back what i just borrowed","what is the lock on the debt")
m.add('borrow',"Why should I borrow?","It gives you Cash and Attack now, and you pay for it a little every turn. That is good when it lets you play a card or hit hard today.",
 "why should i borrow","is debt good","is debt bad")
m.add('borrow',"Why can’t I borrow more?","The Credit of this Trader is used up. Each can carry only so much Debt, and some none.",
 "it wont let me borrow more on this one","cannot borrow","no more credit")
m.add('borrow',"How do I make a Trader hit harder?","Borrow on it: each Debt is {ONE} more Attack while it hangs there. Or play a card that raises its Attack.",
 "how do i make my trader hit harder","more attack","make my trader stronger")
m.add('rate',"Why did I lose Capital at the end of my turn?","You paid today’s Rate for every Debt you have. The red end of your banner shows it before.",
 "why did i lose capital at the end of my turn","why do i lose life when i end my turn","red bit at the bottom of my flag","what is the red number at my flag","what is my bill")
m.add('rate',"What are the sun and the clouds for?","They show the Rate, day by day: what each Debt costs you when you end your turn. Sun is cheap, a storm is dear.",
 "what is the weather for","sun and rain clouds at the top with numbers","what happens on a day with a storm","what are the clouds","the weather")
m.add('death',"Why did my Trader die?","It took as much damage in one turn as its Health, or a card destroyed it. The clock at the top of the table shows it again.",
 "why did my trader die","my balloon popped","my trader burst","both died when they fought","my trader is gone")
m.also("What if a Trader goes back to a hand, or is destroyed?","my trader went back to my hand")
m.add('death',"Why did I lose Capital when my Trader died?","It had Debt. When a Trader dies, you pay {ONE} Capital at once for each Debt on it.",
 "my balloon popped and i lost money too","why did i lose capital","my trader died and i lost life")
m.also("Does damage stay?","do they heal","does a trader heal","is it healed","damaged trader")
m.add('attack',"How do I attack?","Drag your Traders forward into the street, all that shall attack. Then press the big button. What nobody blocks takes its Attack off their Capital.",
 "how do i attack","how does attacking work","send my traders","end turn doesnt work","hit them")
m.add('attack',"Why can’t my Trader attack?","It came this turn: it can attack from the next, unless it is Fast. Or you have attacked already: there is one attack a turn, with all of them together.",
 "why cant my trader attack","why cant i attack","why cant my new guy attack","why cant i attack again i still have one left","attack twice")
m.add('attack',"How do I block?","When they attack, drag one of your Traders onto the attacker. The two hit each other, and your Capital is spared.",
 "how do i block","how do i defend","stop their attack","put a trader in the way","protect my capital")
m.add('attack',"Why can’t my Trader block?","It attacked in your turn, and is spent until your next one. Or the attacker Slips past, and nobody can block that one. Or the attacker has a blocker already.",
 "why cant i block","my trader wont block","cant block the hummingbird","blocking does not work")
m.add('attack',"Can they attack me directly?","Yes. They always attack your Capital, and you choose who blocks. You cannot choose to attack one of their Traders either.",
 "can they attack me directly","can i attack a trader","attack their trader","choose whom i attack")
m.add('turn',"How do I get more Cash?","It grows by {ONE} each turn, up to {CASH_MOST}. Each Debt you take gives {ONE} at once.",
 "how do i get more cash","more money","not enough cash","how do i get money")
m.also("What if I have no card left to draw?","what happens when i have no cards left","what happens when i run out of cards","empty library","basket of balloons with a number")
m.add('turn',"What happens to Cash I do not spend?","It is gone when your turn ends. In your next turn you get all of it new.",
 "does cash carry over","where did my left over cash go","can i save cash","keep my money")
m.add('turn',"How do I draw more cards?","You draw one each turn. More come only from cards that say so, such as Night Owl or Hot Tip.",
 "how do i draw more cards","get more cards","my hand is empty")
m.add('cards',"Why can’t I play this card?","It costs more Cash than you have: borrow for it, or wait. Or your side is full: {FLOOR} Traders, {FIXTURES} fixtures, {HIDDEN} face-down orders.",
 "why cant i play this card","3 cash short","cash short","cant play my card","what can i pay for")
m.add('cards',"How many Traders can I have?","{FLOOR} on your side at the same time.".replace("{FLOOR} on your side","As many as {FLOOR} on your side"),"how many traders can i have","is there room for more traders")
m.add('cards',"What is an order?","A card that happens once and is gone. A face-down order waits first, and springs in their turn by itself.",
 "what is a order","what is a face down order","what is the envelope","how do i use a face down order")
m.add('cards',"What is a fixture?","A card that stays on your side and works all the time.","what is a fixture")
m.add('cards',"What did they do with my Trader?","A face-down order of theirs went off. Undertow takes the next Trader you play, and Riptide sends your strongest attacker back to your hand.",
 "i played a trader and it went to their side","attacked and my strongest went back to my hand","why did my trader go to them","they took my trader")
m.add('cards',"Why did all my Traders die?","A card did it. Black Swan kills every Trader with Debt, on both sides, and each side pays for that Debt.",
 "black swan killed everything","everything died","all my traders are gone")
m.add('start',"What is Capital?","Your life, the number on the big yellow banner. You begin with {CAPITAL}. With nothing left you are out.",
 "how much life do you start with","what is the big yellow flag","yellow flag on the left going down","my life","what is my health")
m.add('start',"Can I get Capital back?","Only through cards that give it, such as Fat Cat or Landlord.",
 "can i get my life back","gain capital","how do i heal")
m.add('start',"Is it bad to go second?","No. Whoever goes second begins with {MORE} cards more.","is it bad to go second","is it better to go first")
m.write()
asks('finance',[
 ("When should I borrow?","When today’s Rate is 0 or 1 and the Cash or the Attack wins you something now. Pay back before you end a turn at Rate 3.",
  "when should i borrow","how much should i borrow","is it good to borrow now","storm with a 3 tomorrow what should i do","how much debt is too much"),
 ("When should I attack?","When they cannot block well. Whoever attacks cannot block in their turn, so keep home whom you need for that.",
  "when should i attack","is it better to attack or stay home","i need more blockers","should i attack or defend","attack or wait"),
 ("How do I beat a big Trader?","Not head on. Destroy it with a card, such as [Forced Sale], or put Debt on it and use [Foreclose]. Until then block it with a cheap Trader that has no Debt.",
  "how do i beat a big trader","how do i kill the elephant","their trader is too strong","kill a large trader"),
 ("What should I play first?","A cheap Trader for your first 2 Cash, so that it can attack and borrow in your next turn.",
  "what should i play first turn","what should i play","best first turn"),
 ("Which deck is good to begin with?","Bull Run, the deck of the tutorial, shows what is special here: borrow and attack. Old Money is the quiet one: it never borrows and grows by itself.",
  "which deck is easiest","easiest deck to start with","best deck for a beginner","which deck should i start with"),
])
