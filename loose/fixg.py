import pathlib
def rep(f, pairs):
    p=pathlib.Path(f+'.md'); s=p.read_text()
    for a,b in pairs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    p.write_text(s)
rep('game',[
("The Alley Phantom and Princess Mayhem the Fourth win about four leads in five.","The Alley Phantom and Princess Mayhem the Fourth win three leads in four."),
("In round 10 a cat on the couch pays nobody. If you are ahead, that is a safe place to lead for.","In round 10 a cat on the couch pays nobody, except beside Mittens or The Landlord. If you are ahead, that is a safe place to lead for."),
("she wins five of six there.","she wins four leads in five there."),
("Whoever leads by 4 points or more before round 10 wins nine times in ten.","Whoever leads by 4 points or more before round 10 wins six times in seven."),
])
rep('couch-empire',[
("The points come from their leads. With five on the couch you take half of what they lead for the sunbeam and the bowl.","The points come from their leads: with four or five on the couch you take about half of what they lead for the sunbeam and the bowl."),
("Being 2 better than they are before round 6 wins seven matches in ten, being 2 worse one in seven.","Being 2 better than they are before round 6 wins two matches in three, being 2 worse one in six."),
("Their Landlord is paid for it and Jealous Delilah stops it: do not win Delilah for them, and take her with The Cat Burglar.","Their Landlord is paid for it, and Jealous Delilah in their house stops it: led for the sunbeam she stays with them, win or lose, and only The Cat Burglar fetches her."),
])
rep('naptime-tyrants',[
("So two leads in three go there, with cats","So more than half of your leads go there, with cats"),
("and keep Jealous Delilah: in your house she makes their couch help nobody. Win her lead, do not lose it.","and lead Jealous Delilah for the sunbeam: she lies there win or lose, and their couch helps nobody."),
("- Naptime Denial: the sunbeam pays 1,","- Naptime Denial: as hard as Couch Empire. The sunbeam pays 1,"),
])
rep('shadow-cats',[
("a cat that does harm in your house (Hairball, Loud Kevin), or one with a good entrance, to play again.","a cat that does harm in your house (Loud Kevin, Eclipse), or one with a good entrance, to play again."),
("Hairball leads for the bowl and goes home with them: their bowl holds 2 fewer.\n\n",""),
("Hairball, Loud Kevin, One-Tooth Eduardo, Princess Mayhem the Fourth and The Alley Phantom do not lead unseen. Hairball is one to lose.","Loud Kevin, One-Tooth Eduardo, Princess Mayhem the Fourth and The Alley Phantom do not lead unseen. Eclipse is one to lose: where she lies, every cat costs its house 1."),
("- Snack Rush: feeding them does nothing until Hairball is there. Couch and sunbeam.","- Snack Rush: their bowl holds 7, feeding it does nothing. Couch and sunbeam."),
])
rep('snack-rush',[
("- Shadow Cats: they see what you hold, and their Hairball is for your bowl. Do not win him there.","- Shadow Cats: they see what you hold, so lead what they cannot answer, not what you hope they lack."),
])
rep('greg-s-diary',[
("In the matches you win, most leads are for the sunbeam; in those you lose, for the bowl.","In the matches you win, more leads go to the sunbeam than anywhere; in those you lose, to the bowl."),
("- Snack Rush and Shadow Cats: your good matches. Lead for the sunbeam.\n- Naptime Tyrants: they do not","- Shadow Cats: your good match. Seeing your hand helps them little when you lead after each loss. Lead for the sunbeam.\n- Snack Rush: even. The sunbeam and the couch, for their bowl holds 7.\n- Naptime Tyrants: your hardest match. They do not"),
])
rep('naptime-denial',[
("They get sick in four matches of ten; Tabitha is the cat to take.","They get sick in one match of three; Tabitha is the cat to take."),
("- Snack Rush: their bowl holds 7,","- Snack Rush: your hardest match. Their bowl holds 7,"),
])
