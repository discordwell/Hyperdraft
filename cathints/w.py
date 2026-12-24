import json
p=["You and your opponent each have a house with a couch, a sunbeam and a bowl. After ten rounds the house with more points wins.",
"In each round one of you leads: plays a cat and names one of the three places. The other answers with a cat. The bigger number wins the trick, or the cat that led if both are the same. The winner normally takes both cats home to that place. Then the other one leads.",
"The sunbeam gives 2 points for each cat in it. The bowl gives 3, but with more than four cats they are normally all sick, and each costs you a point. The couch gives no points: each cat lying there makes the cats you play 1 better.",
"Every cat has a breed and a power. The breed to know first is Scrappy: when such a cat leads, the smaller number wins. A power works for the house the cat lies in, whoever played it.",
"The hard part is choosing which tricks to win. Two more cats can make your bowl sick, and some cats harm their house, so you will often lose on purpose.",
"You start with six cats and get five more after round 5. Winners often end with about 25 points."]
w=[("Take the couch and keep it","In Couch Empire each cat on your couch makes the others 2 better. Lead for it in the first three rounds, and often after that. You then win many tricks your opponent leads for points. [Mittens McSophisticated] on the couch makes every cat there worth 2 points."),
("Fill your bowl and stop in time","Two tricks for the bowl usually bring 12 points. Then lead for other places. [Sergeant Snuggles] at your bowl makes room for 2 more, and in Snack Rush it holds 7. If it gets sick, [Doctor Naptime] moves everyone there to the sunbeam when he lies down."),
("Make their bowl sick","When four cats eat at their bowl, lead for it with a cat that will lose. They take both home, and 12 points become -6. Do not use a Fluffy cat, which stays with you when it loses."),
("Trade a whole place","When [Princess Mayhem the Fourth] wins, all cats at that place first change houses. Four of the six decks have her. Lead her where they have at least two cats more than you. Only a number below 4 or a special power beats her.")]
m=[("Leading the biggest number, for any place.","Choose the place first, where two more cats would help you most. Keep strong cats for that."),
("Winning every trick you can.","Give a trick away if the cats would harm your house, or if you need the winning cat more later."),
("Winning a third trick for the bowl.","Two tricks usually bring four cats, and it normally holds no more. Count before you play."),
("Leading for the couch round after round, with any deck.","It gives no points. Take a few cats there, then lead for points. Only Couch Empire is built to do more."),
("Leading big cats against a strong couch.","Lead a small Scrappy cat such as [The Alley Phantom]. The smaller number wins, so their couch hurts them."),
("Answering with [Hairball], [Eclipse] or [The Yowling Stranger].","Their big numbers often win, and then they harm your own house. Lead them: the smaller number wins, so your opponent usually gets them."),
("Getting rid of all small cats early.","Keep one below 4. It can beat a Scrappy lead, or lose a trick you do not want."),
("Collecting nearly all your cats at one place.","[Princess Mayhem the Fourth] can trade that whole place away. Fill a second one too."),
("Beating a small cat with your biggest one.","Use the smallest number that is enough, and keep the big one."),
("Leading for the couch in round 10 while behind.","No round is left for it to help in. Lead for the sunbeam or the bowl.")]
a=[("Couch Empire","Each cat on their couch makes their others 2 better, so fight for it from the first round. If they have it, lead small Scrappy cats, or feed their full bowl: they can hardly lose on purpose. [Jealous Delilah] in your house makes their couch useless."),
("Naptime Tyrants","Winning for the sunbeam brings you only your own cat, because theirs still lies down in their sunbeam. Lead more for the couch and the bowl. Lead [Princess Mayhem the Fourth] for a crowded sunbeam."),
("Snack Rush","Their bowl holds 7 cats, so making it sick rarely works. Win some of their bowl leads while yours has room, and lead for the couch and the sunbeam yourself."),
("Shadow Cats","They always see your hand, even a Sneaky cat you lead. Many of their numbers are small, so one or two cats on your couch help a lot. A cat of 8 or better, couch included, loses to [The Shadow Loaf]."),
("Greg's Diary","After losing a trick, Greg leads the next, and that cat is 2 better. You normally lead only after he wins a trick he led, so let him win those worth little. Beating [Lord Tufts] gives him 4 points, and the cat that beats [Knives] runs off."),
("Naptime Denial","Your sunbeam pays only 1 a cat, so you need the bowl. Do not fill it to the limit, because [Hairball] and [The Bedraggled Earl] make it sick. When they lead [Hairball], answer with your biggest number and try to lose.")]
d={"play":p,"ways":[{"name":n,"text":t} for n,t in w],"mistakes":[{"wrong":x,"instead":y} for x,y in m],"against":[{"deck":x,"text":y} for x,y in a]}
open('~/wt/hints/src/wiki/hints/cats.json','w').write(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
