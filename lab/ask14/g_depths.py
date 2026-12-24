from patch import Manual, asks
m=Manual('depths')
m.add('dark',"How do I find their boats?","Press the green circle on a dark shape. It costs as much Sonar as the number says, and then you see the boat, and can fire at it.",
 "how do i see their boats","how do i find their boats","how do i use sonar","how do i look","spend sonar","search for a boat")
m.add('dark',"What are the dark shapes?","Boats of theirs that you have not found. You see how deep they lie and what was paid for them. To fire at one, find it first.",
 "what is the dark shape","black submarine shadows","the shadows in the water","the black boats")
m.add('dark',"Why can they see my boat?","It fired or guarded, or it lies in the light, or they spent Sonar on it. Dive below the light, and it is dark again.",
 "why can they see me","why can they see my sub now","i never fired and they still see my boat","the eye on my boat is open")
m.add('dark',"How do I hide a boat?","Dive with it to a depth below the light. It stays dark until it fires or guards, the light reaches it, or they find it.",
 "how do i hide my boat","make my boat dark","hide from them")
m.also("A boat I found has dived. Do I still know which one it is?","i found their boat and now its hidden again","where did their boat go")
m.add('light',"What does the sun with the number mean?","Down to there the light reaches, and both sides see everything in it. In so many rounds as the number says it goes one depth deeper.",
 "what is the sun with the number","small sun on the left with a number","why does the light move","what does the sun mean")
m.add('light',"What are the depths?","{NAMES}, from the top to the bottom. A shot loses {ONE} for each depth it crosses, and the light comes down from above.",
 "what is crush","what does crush mean","what happens at the bottom of the sea","what are the flags on the left","the levels of the sea")
m.also("How many boats fit at one depth?","how many boats can i have","how many boats can i launch")
m.add('turn',"How do I get more Torpedoes and Sonar?","{TORPEDOES} Torpedoes and {SONAR} Sonar come each turn, and what you do not spend you keep. Some cards bring more, such as Resupply Run.",
 "how do i get more torpedoes","how do i get more sonar","ran out of torpedoes","not enough sonar","what are the bullets at the bottom left","gold bullets bottom left")
m.add('turn',"How do I draw more cards?","You draw one each turn. More come only from cards that say so, such as Chart Plot.",
 "how do i draw cards","how to draw more cards","get more cards","my hand is empty")
m.also("What if my hand is full?","how many cards can i hold","hand limit")
m.also("What if my deck is empty?","what happens when the deck is empty","no cards left")
m.add('launch',"Why can’t I play this card?","It costs more Torpedoes or Sonar than you have, or there is no room at its depths, or it finds nothing to do now.",
 "why cant i play this card","cant play my card","what can i pay for","why cant i launch a boat")
m.add('launch',"How do I launch a boat?","Drag its card to a depth. Under the card you see which depths it can go to. It costs Torpedoes, the golden number.",
 "how do i play a boat","how do i use a card","put a boat in the water")
m.add('moving',"How do I dive?","Drag the boat one depth down. That costs {ONE} Sonar, once a turn, and not in the turn it was launched.",
 "how do i dive","how do i move a boat","how do i rise","go deeper")
m.add('moving',"Why can’t my boat go deeper?","It has moved this turn, or was launched this turn, or you have no Sonar, or its card does not let it go lower.",
 "boat wont go any deeper","cant put my boat at the bottom","why cant i dive","my boat does not move")
m.add('firing',"How do I fire?","Drag your boat onto one of theirs that you see. It hits with its power, {ONE} less for each depth between the two. Firing costs no Torpedoes.",
 "how do i attack","how do i shoot","how do i fire","hit their boat","how does firing work")
m.add('firing',"Why can’t I fire at it?","You do not see it: find it with Sonar first. Or your boat was launched this turn or has fired. Or the distance takes all of its power, so move closer.",
 "why cant i shoot","why cant i fire at it","why cant i shoot the shadow","why cant my new boat fire","my new boat wont fire","their ship is right there but i cant hit it","why cant i attack")
m.add('firing',"Why did my shot do less damage?","It loses {ONE} for each depth between your boat and the other. Fire from the same depth, and nothing is lost.",
 "why did my shot do less damage","my shot did less damage than the number says","what does the minus with the arrow mean")
m.also("When does it load again?","do my boats reload","how do i reload a boat")
m.also("Does damage go away?","do boats heal","can i repair my big ship","repair a boat")
m.add('guarding',"How do I guard?","When they fire, drag a boat with a green shield into the way of the torpedo. It takes the hit for the other boat, and fires back.",
 "how do i block","how do i defend","how do i protect my flagship","stop a torpedo","step in the way")
m.add('guarding',"Why can’t my boat guard?","It has fired and has no torpedo. Or it does not lie at a depth that the shot passes. Or it is an aircraft: those never guard.",
 "why cant my boat guard","why cant i block","cant block with my planes","drones cannot guard")
m.also("Why was I not asked about a shot?","it didnt ask me if i want to block")
m.add('guarding',"Why was my boat hit when I fired?","A loaded boat of theirs guarded, perhaps the one you fired at. It took your torpedo, and fired back at the same moment.",
 "i shot and my own boat got hit","my boat was hit in my own turn","they fired back")
m.add('winning',"Why did my Flagship lose hull without a shot?","A card did it. Black Sea Doctrine takes {ONE} for each of their dark boats when their turn ends, and Crush-Depth Doctrine {ONE} for each of their dives.",
 "my flagship lost life and nobody shot","why did my boat take damage at the end of the turn","why do i lose life each turn")
m.add('launch',"Why did my boat explode at the start of their turn?","It lay at the depth of a Magnetic Mine. That hits the boat of yours with the most hull there, and is gone.",
 "something exploded next to my boat at the start of their turn","what is a mine","hit by a mine")
m.add('winning',"What is my life?","The hull of your Flagship, the white number on your largest boat. It starts at {HULL}. When the Flagship sinks, you have lost.",
 "how much life do i have","what is a flagship","where is my life","the hull of my big ship","hull of my flagship")
m.add('start',"What does the side that goes second get?","One card more, {MORE_TORPEDOES} Torpedo more and {MORE_SONAR} Sonar more.",
 "they went second and have more stuff","is it bad to go second")
m.write()
asks('depths',[
 ("Which depth is best?","Just below the light: there they must pay to find a boat, and it can still dive. Close to what you want to hit, because distance weakens a shot.",
  "which depth is best","where do i put my boat","how deep should i launch"),
 ("Where should my Flagship lie?","Below the light, one depth above the lowest it can reach, so that it can still dive when they find it. Keep loaded boats near it to guard.",
  "how deep should i put my flagship","where do i put my flagship","protect the big ship"),
 ("Which boat should take the hit?","One that lives through it, or that is worth less than what they aim at. Let a small shot through when a bigger one can still come.",
  "which boat should take the hit","let the shot hit or step in","should i guard"),
 ("Should I fire or stay hidden?","Fire when the hit is worth being seen. Then dive in the same turn, and the boat is dark again.",
  "should i shoot or stay hidden","when should i attack","when should i fire"),
 ("What should I spend Sonar on?","On finding a boat that you can hit this turn. Keep 1 to dive with a boat they have found.",
  "what should i spend sonar on","save sonar"),
 ("How do I do more damage?","Fire from the same depth, with several boats at one target in the same turn. Boats with Pack come last: each shot before makes them stronger.",
  "how to do more damage","hit harder","more damage"),
 ("How do I sink their Flagship?","Find it only when several of your boats can fire at it in the same turn. Before that, sink the boats that guard it.",
  "how do i sink the big one with 25","how do i beat their flagship","kill the big ship"),
 ("Which fleet is good to begin with?","Wolfpack, the fleet of the tutorial: find one boat, then fire several of yours at it in one turn.",
  "which deck should i play first","which fleet should i start with","easiest deck","best deck for a beginner","which deck is easiest"),
])
