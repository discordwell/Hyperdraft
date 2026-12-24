from patch import Manual, asks
m=Manual('pokemon')
m.add('winning',"What are the Prize cards?","The blue cards at the top: {PRIZES} of your own, face down. For each Pokémon you Knock Out you take one into your hand, for a Pokémon ex {EX_PRIZES}. Whoever takes the last one wins.",
 "what are the prize cards","row of blue cards at the top with a number","the blue cards","how do i get a prize card")
m.add('winning',"Why did they take {EX_PRIZES} Prize cards?","Your Pokémon was an ex. Whoever Knocks one out takes {EX_PRIZES}. The two red and white boxes beside its Hit Points say so.",
 "why did i lose two prize cards","they took 2 prizes for one pokemon","two prizes at once")
m.add('winning',"Why did I lose while Prize cards were left?","You had no Pokémon left in play, or no card to draw when your turn began. Both lose the match at once.",
 "i lost but they still had prizes left","why did i lose","the match was over at once")
m.add('winning',"What happens when my deck is empty?","If you have no card to draw as your turn begins, you lose the match.",
 "what happens when my deck is empty","no cards left in my deck","run out of cards")
m.also("What does going first cost?","go first or second","why do they go first","is it good to go first","attack in the first turn","why cant i attack in the first turn")
m.add('turn',"How do I put a Pokémon on the Bench?","Drag a Basic Pokémon from your hand onto it, as many a turn as there is room for. The Bench holds {BENCH}.",
 "how do i get more pokemon on the bench","how do i play a pokemon","bench is full what now","how many pokemon can i have","how many fit on the bench")
m.add('turn',"Why did my turn end?","You attacked. An attack always ends the turn, so do everything else first.",
 "why did my turn end after attacking","my turn was over after the attack","can i attack twice")
m.add('turn',"How do I draw more cards?","You draw one when your turn begins. More come from Supporters and Abilities that say so.",
 "how do i draw more cards","no cards left in hand","my hand is empty","get more cards")
m.also("How many cards may I hold?","hand limit","how many cards can i hold")
m.add('energy',"How do I attack?","Drag the attack from your Pokémon in front onto theirs. It needs the Energy that stands beside the attack, and it ends your turn.",
 "how do i attack","how does attacking work","use an attack","hit their pokemon")
m.add('energy',"Why can’t I attack?","The Pokémon in front lacks Energy for it: the dashed circles show what is missing, and a coloured sign needs its own kind. Or it is Asleep or Paralyzed. Whoever goes first cannot attack in the first turn.",
 "why cant i attack","my attack is dark","have 2 energy but it still says needs lightning","not enough energy","my pokemon cannot attack")
m.add('energy',"How do I give Energy?","Drag an Energy card from your hand onto a Pokémon, once each turn. It stays there and pays for its attacks every turn.",
 "how do i put energy on","how do i use energy","attach energy","what is energy for")
m.add('energy',"Why can’t I give a second Energy card?","One from your hand is all you may attach in a turn. Some cards and Abilities attach more.",
 "cant put a second energy on","how many energy can i play","how do i get more energy faster","more energy")
m.add('energy',"Does an attack use up the Energy?","No, unless the attack says so. It stays on the Pokémon.",
 "do my attacks use up energy","is energy gone after an attack","energy used up")
m.add('energy',"Where did my Energy go?","Retreating is paid with it. When a Pokémon is Knocked Out, everything on it goes to the discard pile too.",
 "my energy disappeared when i switched","energy gone after my pokemon died","my energy is gone")
m.add('energy',"What are the round signs under a Pokémon?","The Energy it holds. It pays for the attacks and stays there.",
 "round thing with a water drop under my pokemon","the balls under my pokemon","the circles under a pokemon")
m.add('evolving',"How do I evolve?","Drag the evolved Pokémon from your hand onto the one it names. It keeps its Energy and its damage.",
 "how do i evolve","how does evolving work","make my pokemon evolve")
m.add('evolving',"When can I evolve?","From your second turn on, and only a Pokémon that was in play before this turn. Each evolves once a turn at most.",
 "when can i evolve","why cant i evolve","wont let me evolve","cannot evolve yet")
m.add('damage',"What happens when my Pokémon is Knocked Out?","It goes to the discard pile with everything on it, they take a Prize card, and you choose who comes to the front from your Bench.",
 "what happens when my pokemon is knocked out","my pokemon died","why did my pokemon die","where did my pokemon go")
m.add('damage',"Why did it do double damage?","The Pokémon in front is weak to that type. It then takes {TIMES} the damage.",
 "why did my attack do double damage","why did it do so much damage","double damage")
m.add('damage',"Why did my attack do nothing?","Something protects that Pokémon: an Ability, such as Mimikyu’s against a Pokémon ex, or a card. Point at the number of the attack, and it says why.",
 "my attack did 0 damage","no damage","why did my attack do no damage","why did it do less damage")
m.add('damage',"How do I heal a Pokémon?","Only with cards and Abilities that say so. Or retreat it to the Bench, where most attacks do not reach it.",
 "how do i heal","heal my pokemon","get hit points back","does it heal by itself")
m.add('damage',"What is the bar over a Pokémon?","Its Hit Points, the health that is left. It turns from green to red. At nothing the Pokémon is Knocked Out.",
 "green bar over the pokemon","the green bar","what are hit points","what is hp","how much health does it have","the number over a pokemon","the damage numbers on my pokemon")
m.add('retreating',"How do I switch my Pokémon?","Drag the one in front onto one on your Bench. It costs as much Energy as its Retreat Cost says, once a turn. A card like Switch does it for nothing.",
 "how do i switch my pokemon","how do i retreat","change the pokemon in front","two arrows button","swap my pokemon")
m.add('retreating',"Why can’t I retreat?","It lacks Energy for its Retreat Cost, or you retreated already this turn, or your Bench is empty. Asleep and Paralyzed Pokémon cannot retreat either.",
 "why cant i retreat","cant swap my pokemon out","retreat does not work")
m.add('retreating',"How do I block?","Nobody blocks here: an attack hits the Pokémon in front. Put one there that you can best lose, or that holds the most.",
 "how do i block","how do i defend","protect my pokemon","protect the bench")
m.add('conditions',"How do I wake my Pokémon?","A coin is flipped between turns, and heads wakes it. Sending it to the Bench with a card or evolving it wakes it at once.",
 "how do i wake up my pokemon","my pokemon sleeps","asleep what now","how do i cure my pokemon","get rid of poison")
m.add('trainers',"What is the difference between an Item and a Supporter?","You may play as many Items a turn as you like, but only one Supporter. Nobody plays a Supporter on the very first turn.",
 "whats the difference between item and supporter","why can i only play one of the people cards","how many supporters can i play","the cards with people","what is a supporter")
m.add('trainers',"Why can’t I play this card?","You have played your Supporter or your Stadium for this turn, or your Bench is full, or the card finds nothing to do. Rest the mouse on it, or a finger, and it says why.",
 "why cant i play this card","my card does not work","cant play my card","card goes back to my hand")
m.add('trainers',"What is the card between us?","A Stadium. What it says holds for both of you, until another is played.",
 "what is the card with a place on it in the middle","the card in the middle","what is a stadium")
m.add('trainers',"How do I use an Ability?","Press the red label on the Pokémon. Most work once a turn or under a condition. Some always work and are never pressed.",
 "red ability button does nothing","what is an ability","how do i use an ability","the red button on my pokemon")
m.add('trainers',"How do I find a certain Pokémon?","Play an Item that searches your deck, such as Ultra Ball or Nest Ball.",
 "how to find a certain pokemon in my deck","search my deck","find a card")
m.write()
asks('pokemon',[
 ("Which Pokémon should I put in front?","One that can attack soon, or one you can afford to lose. Let those you want to build up wait on the Bench.",
  "which pokemon should i put in front","which pokemon should i start with in front","who fights first"),
 ("Who should get the Energy?","The Pokémon that will attack next. Once it has enough, the one that follows it, so that it is ready in time.",
  "who gets the energy","where do i put my energy","which pokemon gets energy"),
 ("When should I retreat?","When the one in front would be Knocked Out in their turn and another on your Bench can attack now.",
  "when should i retreat","should i retreat","when do i switch"),
 ("How do I hit harder?","Attack a Pokémon that is weak to your type, evolve, and give more Energy to an attack that grows with it.",
  "how to hit harder","do more damage","make my pokemon stronger","stronger attack"),
 ("How do I beat a Pokémon with many Hit Points?","Damage stays, so hit it in two turns. Or use its Weakness, or take your Prize cards from weaker ones on their Bench with [Boss's Orders].",
  "how to beat a pokemon with 300 hp","their pokemon is too strong","beat a big pokemon","it has too much health"),
 ("Which deck is good to begin with?","Miraidon, the deck of the tutorial: nobody has to evolve. Fill your Bench, give Energy and attack.",
  "easy deck to start with","which deck is easiest","easiest deck","best deck for a beginner","which deck should i start with"),
])
