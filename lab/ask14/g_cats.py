from patch import Manual, asks
m=Manual('cats')
m.add('round',"How do I win a round?","Drag a cat onto a place. The bigger number wins, and both cats lie down at that place in the winner’s house. When a Scrappy cat leads, the smaller number wins.",
 "how do i attack","how do i beat their cat","who wins the round","who gets the cats","how do i play a cat","how to get their cats","can cats fight")
m.add('round',"Why did my cat lose?","Its number was smaller. Or a Scrappy cat led, and then the smaller number wins. Or it answered a cat with the same number: then the one that led wins. "
 "Or the other cat’s power decided it.",
 "why did i lose the round","i had the bigger number and still lost","why did the smaller number win","the smaller number won","same number but they won","why did they win")
m.add('round',"Where did my cat go?","To the place you played for, in the house of the winner: whoever wins a round takes both cats home. Only a Fluffy cat comes home when it loses.",
 "why did my cat go to their house","why did they keep the cat that lost","where did my cat go after i lost","they took my cat","they kept my cat","my cat is gone")
m.add('round',"Which cat can I play?","Any cat of your hand. It costs nothing, and each of you plays one in every round.",
 "why cant i play two cats","can i play more than one cat","what does a cat cost","why cant i play this cat")
m.add('round',"Why can’t I choose the place?","Whoever leads names it. When you answer, your cat goes to the place that is lit.",
 "why cant i choose where my cat goes","why cant i play it there","choose where the cat lies")
m.add('round',"Who leads the next round?","You and they in turn, unless a cat or the head of a house changes it. A yellow arrow in the middle says that you lead. With a hedge under it, they do.",
 "why do they get to start this round","how do i go first again","who begins the round","why is it their turn again","why do they lead twice")
m.add('round',"How many rounds are there?","There are {ROUNDS}. After the last one, the house with more points wins.","how many rounds","how long is a match","when is the match over")
m.also("What if the points are the same at the end?","a draw","same points at the end")
m.add('places',"How do I get points?","From cats that lie in your house: {SUN} for each in the sunbeam, {BOWL} for each at the bowl while they are not too many. Some cats bring points by themselves. The numbers on the cats give none.",
 "how to get more points","do the numbers on the cats count as points","what gives points","get a higher score","score")
m.add('places',"Do cats on the couch give points?","No. They make your cats {COUCH} better each, so that you win more rounds. Only Mittens McSophisticated on the couch makes the cats there give points.",
 "cats on the couch and no points why","what is the couch for","why no points for the couch")
m.add('places',"How do I make my cats stronger?","Get cats onto your couch: each makes every cat you play {COUCH} better. Lead with Sleek cats, which are {SLEEK} better then.",
 "how do i make my cats numbers higher","make my cats better","higher numbers on my cats","my cats are too weak")
m.add('places',"Why has my cat another number now?","The couch, the breed and the cats in your house change it from round to round. Rest the mouse on the cat, or a finger, and it says what counts.",
 "why is my cat weaker than last round","the number on my cat changed","my cat got weaker")
m.add('bowl',"Why are my cats sick?","Too many eat at your bowl: more than {HOLDS}. As long as that is so, each costs you {SICK} point.",
 "why did i lose points at the bowl","the bowl turned green","bowl says minus","minus points","green cats","what happens with five cats at the bowl","too many cats at the bowl")
m.add('bowl',"How many cats can eat at a bowl?","No more than {HOLDS}. The row of dots under it shows how many eat there. Some cats, and the head of one house, change how many it holds.",
 "how many cats can eat","can i make my bowl bigger","bigger bowl","how many fit at the bowl")
m.add('breeds',"What are the four breeds?","A small sign on each cat says it. Sleek is better when it leads. Fluffy comes home when it loses. When Scrappy leads, the smaller number wins. Sneaky leads under a blanket.",
 "what do the four colors of cats mean","what kinds of cats are there","the small sign on a cat","what is a breed")
m.add('powers',"When does the power of my cat happen?","The first sign under it says when: a rosette when it wins, a torn one when it loses, an arrow when it leads, a sleeping cat when it lies down. With a place, it works while it lies there.",
 "my cat has a power when does it happen","my cats power didnt do anything","why did the power not work","the power did nothing","what does my cat do")
m.also("Where is a cat that has run off?","all my cats ran off the couch","the cats ran away")
m.add('powers',"Why did their score jump?","Both cats of a round count at once, and what they do can bring more. The clock at the top of the table shows it again.",
 "their score went up by 7 in one go what happened","why did they get so many points","lost the round but got 4 points","where did the points come from")
m.add('powers',"Why did the cats change houses?","A power did it. Princess Mayhem the Fourth trades every cat at the place she wins, and The Cat Burglar takes one of theirs.",
 "all the cats in the sun swapped sides","they took a cat out of my house","my cats are in their house","cats swapped")
m.also("Do I see their cats?","why cant i see their cat","see their hand")
m.also("Can I tell who is under the blanket?","cant see what cat they played its under a blanket","what is the cat with the blanket","cat under a blanket")
m.add('hand',"How do I get more cats?","After {HALF} rounds {MORE} more come to your hand. Otherwise only a few cats bring one back to it.",
 "how do i get more cards","how do i get more cats in my hand","i have no cats left","draw cards")
m.add('hand',"How do I get a cat back?","A cat that lies in a house stays there. Only a few powers bring one back to your hand, such as Midnight Pancake’s.",
 "how do i get my cat back","take a cat back")
m.add('heads',"What is the sign beside the cat on my shelf?","The rule of the cat at the head of your house. It holds for the whole match.",
 "box with a big eye under my cat top right","the cat on the shelf","the box with signs","the cat at the top")
m.add('signs',"What is the window?","Their house: their couch, their sunbeam and their bowl. Behind the hedge sit the cats of their hand.",
 "what is the window","the hedge","the ears behind the hedge","where are their cats")
m.also("Is it always good to win?","do i have to win every round")
m.write()
asks('cats',[
 ("Which cat should I play?","When you lead, choose the place first, and then the cat that wins it. When you answer, take the smallest cat that still wins. If the round is worth little, give away your worst cat.",
  "which cat should i play","which cat is best","what should i play","what should i play now"),
 ("Which place is best?","The couch in the first rounds, because it helps every cat after that. Then the bowl, up to four cats, and the sunbeam.",
  "which place is best","couch or sun first","where should i play my cat","which place first"),
 ("Should I lose on purpose?","Often. Give a round away when the two cats would make your bowl sick, when the place is worth little, or when you need your good cat later. Then lose with a small one.",
  "should i lose on purpose","when should i lose","when should i throw away a bad cat"),
 ("How do I beat a big cat?","Mostly you do not: give it a small cat. A small Scrappy cat that leads beats big ones, and [The Shadow Loaf] beats any cat of 8 or better.",
  "how do i beat a big cat","they have a 10 what do i do","their cat is too big","their number is too high"),
 ("How do I make their cats sick?","When four cats eat at their bowl, lead a weak cat for the bowl and lose it. Two more go there, and all of them are sick. Do not take a Fluffy cat: it comes home to you.",
  "how do i make them sick","fill their bowl","spoil their bowl"),
 ("How do I stop them?","Take the round for the place they need most, or give them two cats too many at their bowl. Keep your own cats at two places, so that nobody can take them all at once.",
  "how do i block","how do i defend","stop them from winning","protect my cats"),
 ("Should I keep my best cat for last?","Only if a place is worth a lot then. One cat of your hand is never played, so play the good ones where a win brings the most.",
  "should i keep my best cat for last","save my best cat"),
 ("Which deck is good to begin with?","Couch Empire, the deck of the tutorial: get cats onto your couch first, and then win most rounds.",
  "which deck is good for a beginner","which deck is easiest","easiest deck","best deck for a beginner","which deck should i start with"),
])
