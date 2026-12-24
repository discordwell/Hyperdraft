from patch import Manual, asks
m=Manual('clankers')
m.add('robots',"How do I build a robot?","Drag a chassis from your hand onto the floor. It costs what the dial on the card says. Parts are then welded onto it.",
 "how do i build a robot","what is a chassis","whats a chassis","which card is a robot","how do i play a robot")
m.add('robots',"How do I weld a part on?","Drag it from your hand onto one of your robots, or out of the yard. It works at once and lies over everything that was there before.",
 "how do i put a gun on it","what does weld mean","how do i use a part","put a weapon on my robot")
m.add('robots',"Why can’t I weld it on?","The robot has no free mount, and a big gun needs two. Or it costs more compute than you have left. Nothing can be welded on a drone.",
 "why cant i weld it","cant put the gun on my robot","why cant i weld on the little drone","no room for a part")
m.add('robots',"How many parts can a robot carry?","As many as it has mounts, the small hexagons between its numbers. A Lugnut Cradle brings more.",
 "how many parts can i weld on","more slots for parts","what are the hexagons on a robot","small dots between the red and blue number")
m.add('robots',"What do the red and the blue number mean?","Red is power: how hard it hits. Blue is body: how much it takes before it breaks. All its parts are in them.",
 "what is the red number","what is the blue number","the two numbers on a robot")
m.also("When can a new robot attack?","why cant my new robot attack","can i attack at once")
m.add('hits',"Why did my part fall off?","A hit takes the outermost part first. When that has no body left it comes off, and lies in the yard.",
 "why did my gun fall off","my gun fell off","my part is gone","lost a part")
m.add('hits',"Why did my robot break?","Its chassis had no body left. A hit first goes through its parts, and what is left of it goes on to the chassis.",
 "why did my robot break","why did my robot die","my robot is gone")
m.add('hits',"I blocked and still lost body. Why?".replace("body","workshop"),"What your blocker could not stop goes on into your workshop. It stops as much as it has body.",
 "i blocked but still lost life","damage went through my robot","why did my workshop lose so much")
m.add('hits',"How do I repair a robot?","With cards that repair, such as Coolant Cradle or Repair Subroutine. By itself nothing heals. A part out of the yard is as good as new.",
 "does damage heal","why didnt my robot heal","how to fix a damaged robot","heal a robot","repair")
m.add('yard',"Where did my part go?","Into the yard, the strip in the middle. On your turn you can weld it on again for {YARD} compute, and so can they on theirs.",
 "where did my part go","how do i get my parts back","can i use the parts lying on the floor","get my gun back")
m.add('hits',"Why did a small robot come out of theirs?","That is the rule of Mirth: a small one climbs out of each of its robots that breaks, unless it was a small one itself.",
 "i broke their robot and a small one came out","a new robot came out of the broken one")
m.add('yard',"Why do they have my part?","It came off and lay in the yard. Either side may weld on what lies there, whoever it belonged to.",
 "they welded my part on their robot","they took my gun","they stole my part")
m.add('attack',"How do I attack?","Drag your robots over to their side, all that shall attack. Then press Attack. What nobody stops hits their workshop.",
 "how do i attack","how to attack with all my robots at once","do i attack their robots or their workshop","send my robots","cant end my turn")
m.add('attack',"Why can’t my robot attack?","It was built this turn, or it is exhausted and its number is grey. Or you have attacked already: there is one attack a turn, with all of them together.",
 "why cant my robot attack","why only one attack","attack twice","why cant i attack","my robot does nothing")
m.add('attack',"How do I block?","When they attack, drag one of your ready robots onto the attacker. It stops as much as it has body, and hits back.",
 "how do i block","how do i defend","put a robot in the way","stop their attack","protect my workshop")
m.add('attack',"Why can’t my robot block?","It attacked in your turn, and is exhausted until your next one: keep one at home. Or the attacker lets only a robot with no parts in its way.",
 "why cant i block","robot is grey and wont block","cant block the pink robot","my robot does not block")
m.add('attack',"Why is my robot grey?","It is exhausted: it attacked, and can neither attack nor block. When your next turn begins it is ready again.",
 "why is my robot grey","the grey robot","what does the grey number mean")
m.add('attack',"Why did I lose workshop without an attack?","A card did it: Bulwark’s ready robots may fire as its turn ends, and so does a Riot Mortar. Late in the match overtime takes it. The clock at the top of the table shows which.",
 "they didnt attack but i lost life","losing life and nobody attacked")
m.add('turn',"How do I get more compute?","It comes by itself: one more each turn, up to {CAP}. A few cards give more in the next turn, such as Sacrificial Plating.",
 "how do i get more compute","more energy","how do i get more money","not enough compute")
m.add('turn',"Why can’t I play this card?","It costs more compute than the large dial has left. Or it is a part, and no robot has a mount for it. Or it finds nothing to do.",
 "why cant i play this card","costs 4 you have 2","cant play my card","what can i pay for")
m.add('turn',"How do I draw more cards?","When your turn begins your hand fills up to {HAND}. So the more you play, the more you draw.",
 "how do i draw more","how do i draw cards","get more cards","my hand is empty")
m.add('turn',"What does the second player get for it?","One more compute in each of the first two turns.","does the second player get anything","is it bad to go second")
m.also("What if my deck is empty?","what happens when a deck runs out","no cards left")
m.also("In what order do I build, weld and attack?","can i build after the attack")
m.add('drones',"What is a drone?","A part that can also stand alone as a small robot, for {ALONE} more. It may attack at once, and can climb onto another robot of yours.",
 "what is a drone","the little robot","how do i use a drone")
m.also("Can parts be welded on a drone?","weld on a drone")
m.add('programs',"What is a program?","A card that does what it says and is gone. It lies on no robot.","what is a program","how do i use a program")
m.add('programs',"What is a machine?","A card that stands in your workshop and works on every turn. Nobody can attack it.","what is a machine")
m.add('end',"What is overtime?","From turn {OVERTIME} on, whoever starts a turn loses workshop, and each time more. So every match comes to an end.",
 "what is overtime","losing life at the start of every turn late in the game","why do i lose life at the start of my turn")
m.add('end',"What is my life?","Your workshop: the blue number under the large machine at your side. It starts at {WORKSHOP}, and at nothing you have lost.",
 "what is the workshop","how much life do i have","where is my life","the big blue number")
m.also("Why has a chassis no sign once it stands there?","the sign of my chassis is gone")
m.write()
asks('clankers',[
 ("In which order should I weld?","Guns first, armour last. What is welded on last is hit first, and so protects the rest.",
  "in what order should i weld","what order should i put parts on","guns or armour first","what is armour good for"),
 ("When should I attack?","When they have few ready robots, or yours are stronger. Whoever attacks cannot block in their turn, so keep one at home while they could hit you hard.",
  "when should i attack","is it good to attack","attack or stay home","should i attack"),
 ("When should I block?","When your robot lives through it, or stops most of the hit. The rings show what will be left before you agree.",
  "when should i block","should i block","block or let them through"),
 ("How do I beat a robot with many parts?","Attack when it is exhausted, because then it cannot block. When it attacks, stop it with something cheap. Hits take its outermost parts off, one by one.",
  "how do i beat a robot with many parts","how do i beat a robot with 28 health","their robot is too strong","beat a big robot"),
 ("One big robot or many small ones?","As your deck wants it: Forge builds one big robot, Mirth many small ones. With the others have about three when your fifth turn begins.",
  "one big robot or lots of small ones","how many robots should i build","how many robots do i need"),
 ("Which cards should I swap at the start?","Put back what costs 5 or more. Keep a cheap chassis for your first turn.",
  "which cards should i swap at the start","should i keep my hand","which hand should i keep"),
 ("Which deck is good to begin with?","Forge, the deck of the tutorial: weld everything on one robot and attack with it every turn.",
  "which deck is best for a beginner","best deck for first game","easiest deck","which deck is easiest","which deck should i start with"),
])
