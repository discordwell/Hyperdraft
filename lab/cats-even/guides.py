"""guides.py   the sentences of the cats' guides that the new lists or the new table make untrue; every old text must be there once"""
import pathlib
P = pathlib.Path('~/wt/cats-balance/src/table/guides/cats')
def put(name, *pairs):
    f = P / f'{name}.md'; s = f.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (name, s.count(old), old[:70]); s = s.replace(old, new)
    f.write_text(s)
put('game',
 ("The Alley Phantom and Princess Mayhem the Fourth win three leads in four.", "The Alley Phantom wins six leads in seven, Princess Mayhem the Fourth three in four."),
 ("The Alley Phantom, The Cat Burglar and Toby more than half the time.", "The Alley Phantom, The Cat Burglar, Whispertoes and Toby more than half the time."),
 ("Whoever leads by 4 points or more before round 10 wins six times in seven.", "Whoever is 4 points or more ahead before round 10 wins seven times in eight."))
put('couch-empire',
 ("Being 2 better than they are before round 6 wins two matches in three, being 2 worse one in six.", "Being 2 better than they are before round 6 wins two matches in three, being 2 worse one in eleven."),
 ("Early in a hand: The Magnificent Bartholomew, Mittens, Madam Inkblot. For later: Biscuit, Crumpet, Toby, Empress Pomf.", "Early in a hand: Mittens, The Cat Burglar, The Magnificent Bartholomew, Madam Inkblot. For later: Toby, Ottoman, Empress Pomf, Crumpet."),
 ("Toby on the couch counts twice, for four better. Duchess Velvet moves somebody from the couch to the sunbeam in the last rounds, when the couch has done its work.", "Toby on the couch counts twice, for four better. The Penumbra Twin counts on the couch wherever she lies: win her for the bowl and she is 3 points there and still makes the others 2 better. Duchess Velvet moves somebody from the couch to the bowl or the sunbeam in the last rounds, when the couch has done its work."),
 ("Biscuit and Ottoman are big and win only one answer in four. Lead them, or lose them: they stay in your house.", "Ottoman is big and wins only one answer in seven. Lead him, or lose him: he stays in your house."),
 ("- Naptime Tyrants: the couch and nothing else. Their Landlord", "- Naptime Tyrants: your best match, a little better than even. The couch and nothing else: 2 better before round 6 wins six in seven, level is nearly always lost. Their Landlord"),
 ("- Snack Rush: they give you the couch and eat. Take the bowl leads you can; each is 6 points they do not get.", "- Snack Rush: about even. They give you the couch and eat. Take the bowl leads you can; each is 6 points they do not get. Their best trick by far is Princess Mayhem the Fourth for your couch: keep The Brigadier or Toby for her."),
 ("- Shadow Cats: your hardest match. They see your hand", "- Shadow Cats: about even. They see your hand"),
 ("- Greg's Diary: they lead after each trick they lose. Do not win small things.", "- Greg's Diary: about even. They lead after each trick they lose, so the couch decides less here: do not win small things."),
 ("- Naptime Denial: your sunbeam", "- Naptime Denial: about even. Your sunbeam"))
put('naptime-tyrants',
 ("In the matches you win, six or seven cats lie there before the last round.", "In the matches you win, about seven cats lie there before the last round."),
 ("The Landlord goes early: he is paid all match. Marshmallow, Knives, Mister Whiskers and Doctor Naptime do more late in a hand. Jealous Delilah against a side with a full couch. Cinnamon Bun for the bowl, win or lose.", "Early in a hand: The Landlord, who is paid all match, Jealous Delilah and Sergeant Snuggles. Toby, Crumpet, Knives and Doctor Naptime do more late.\n\nCrumpet is your couch: she sits on it win or lose, whatever the place was, so you need not lead for it."),
 ("You win as often with a sick bowl on the way as without.", "You win more often with a sick bowl on the way than without."),
 ("brings both cats to the sunbeam. Duchess Velvet does the same for one cat that lies wrong.", "brings both cats to the sunbeam."),
 ("Lose the trick she leads, or move her with Duchess Velvet.", "Lose the trick she leads."),
 ("- Couch Empire: they win by the couch. Take part in it in rounds 1 to 4 and lead", "- Couch Empire: a little harder than even, and the couch decides it. Level with them before round 6 you win nearly every match, 2 behind one in eight. Take part in it in rounds 1 to 4, with Crumpet too, and lead"),
 ("- Naptime Denial: as hard as Couch Empire. The sunbeam", "- Naptime Denial: your hardest match, they win nearly three in five. The sunbeam"),
 ("- Snack Rush: their bowl is worth 3 a cat, your sunbeam with Loafington the same and never sick.", "- Snack Rush: a good match. Their bowl is worth 3 a cat, your sunbeam with Loafington the same and never sick. Keep Toby or Loafington for Princess Mayhem the Fourth."),
 ("- Shadow Cats: they see your hand. What you must not lose, lead early.", "- Shadow Cats: better than even. They see your hand: what you must not lose, lead early. Princess Mayhem the Fourth for your sunbeam is how they win."),
 ("- Greg's Diary: about even; he is glad to lose and you do not mind.", "- Greg's Diary: a good match: he is glad to lose and you do not mind."))
put('snack-rush',
 ("you are sick in one match of twenty.", "you are sick in one match of sixty."),
 ("Toby, Two Dinners and Maximum Carnage do more late in a hand, Loud Kevin and Eclipse early.", "Princess Mayhem the Fourth and Jealous Delilah do more early in a hand, Toby late.\n\nThe Landlord wins four leads in five and three answers in four, and is paid for the couch you leave them."),
 ("- Couch Empire: only eating loses.", "- Couch Empire: about even. Only eating loses."),
 ("- Naptime Tyrants: she does the same for their sunbeam.", "- Naptime Tyrants: your hardest match, they win nearly three in five. She does the same for their sunbeam."),
 ("- Shadow Cats: your best match. They see what you hold, but their numbers are small and your bowl does not mind them: keep leading for it.", "- Shadow Cats: even. They see what you hold, but your bowl does not mind them: keep leading for it. Theirs is sick in one match of three, and Doctor Naptime is what saves them."),
 ("- Greg's Diary: he is glad to lose to you. Lead for the sunbeam too.", "- Greg's Diary: a little harder than even. He is glad to lose to you. Lead for the sunbeam too."),
 ("- Naptime Denial: your sunbeam pays 1, so the bowl and the couch.", "- Naptime Denial: even. Your sunbeam pays 1, so the bowl and the couch."))
put('shadow-cats',
 ("You win three leads in four in the matches you win. Win many tricks by one: a good match for you is 14 to 12.", "You win four leads in five in the matches you win. Win many tricks by one: a good match for you stands 17 to 13 before the last round."),
 ("and takes nearly nine tricks in ten that way. Knives for their best cat: she loses, it runs off. Play Jealous Delilah and Princess Mayhem the Fourth early in a hand.", "and takes nineteen tricks in twenty that way. Knives for their best cat: she loses, it runs off. Play Princess Mayhem the Fourth and The Landlord early in a hand, Doctor Naptime late."),
 ("One-Tooth Eduardo wins nine leads in ten and most answers: you know their numbers, so you know when it is close.", "One-Tooth Eduardo and The Landlord win nineteen leads in twenty and nine answers in ten: you know their numbers, so you know when it is close."),
 ("The Cat Burglar takes the one cat that holds their house together (Mittens, Tabitha, Loafington). Midnight Pancake wakes a cat that does harm in your house (Loud Kevin, Eclipse), or one with a good entrance, to play again.", "The Cat Burglar takes the one cat that holds their house together (Mittens, Tabitha, Loafington). Midnight Pancake wakes a cat that does harm in your house, Eclipse before all others, or Doctor Naptime, to lie down a second time.\n\nA sick bowl is no disaster while the Doctor is still to come: win or lose, he moves everyone at it to the sunbeam."),
 ("Loud Kevin, One-Tooth Eduardo, Princess Mayhem the Fourth and The Alley Phantom do not lead unseen.", "The Landlord, Doctor Naptime and your scrappy cats do not lead unseen."),
 ("- Couch Empire: Princess Mayhem the Fourth for the couch, once two or more lie there. Until then lead for the bowl; they win too much to stay well.", "- Couch Empire: a little better than even. Princess Mayhem the Fourth for the couch, once two or more lie there. Until then the sunbeam and the couch as well as the bowl: in the matches you lose, two early leads in three go to the bowl."),
 ("- Naptime Tyrants: the same for their sunbeam. Their bowl gets sick in one match of three, so lead for it.", "- Naptime Tyrants: your hardest match. The same for their sunbeam, and the couch before the bowl."),
 ("- Snack Rush: your hardest match, they win two of three. Their bowl holds 7, so feeding it does nothing. Lead", "- Snack Rush: even. Their bowl holds 7, so feeding it does nothing, and yours is the one that gets sick: keep Doctor Naptime. Lead"),
 ("- Greg's Diary: he leads after each loss, so seeing his hand is worth less. A hard match; let him win what is worth nothing.", "- Greg's Diary: your best match, though he leads after each loss. Let him win what is worth nothing, and send The Cat Burglar for the rest."),
 ("- Naptime Denial: your sunbeam pays 1.", "- Naptime Denial: a little better than even. Your sunbeam pays 1."))
put('greg-s-diary',
 ("In the matches you win, more leads go to the sunbeam than anywhere; in those you lose, to the bowl.", "In the matches you win, the leads are spread over all three places; in those you lose, nearly half of the later ones go to the bowl."),
 ("4 behind at half time wins one in three.", "4 behind at half time wins one in four."),
 ("Biscuit, Pillow Princess and Cinnamon Bun do more late in a hand, Gary Junior and Princess Mayhem the Fourth early.", "Gary Junior and Princess Mayhem the Fourth do more early in a hand; Knives, Crumpet, Sir Reginald Loafington II and The Cat Burglar late."),
 ("Hairball and Loud Kevin are gifts: when they lead the smaller number wins, so they mostly go home with the other side. Hairball belongs at its bowl, which then holds 2 fewer. Kevin belongs where most of their cats lie: they run on to the next place, sunbeam to bowl, bowl to couch.", "The Cat Burglar loses three leads in four, and that costs you little: you lead again, 2 better. When she wins, she takes the cat they need most.\n\nTabitha is the one you do not want to lose: 5 points, and wherever she lies she pays. Lead her, 2 better after a loss.\n\nLoud Kevin is a gift: when he leads the smaller number wins, so he mostly goes home with the other side. He belongs where most of their cats lie: they run on to the next place, sunbeam to bowl, bowl to couch."),
 ("The Brigadier wins nearly every lead. Biscuit lies down in your house even when he loses: the next cat is then 5 better in all.", "The Brigadier wins nearly every lead."),
 ("Madam Inkblot wins two leads in three, and", "Madam Inkblot wins three leads in five, and"),
 ("Lord Tufts, Knives and Hairball are worth little against a full couch.", "Lord Tufts, Tabitha and The Cat Burglar are worth little against a full couch."),
 ("- Shadow Cats: your good match. Seeing your hand helps them little when you lead after each loss. Lead for the sunbeam.", "- Shadow Cats: a hard match, as hard as Naptime Tyrants. They see what you hold, Princess Mayhem the Fourth too. Lead for the sunbeam, The Brigadier first."),
 ("- Snack Rush: about even. The sunbeam", "- Snack Rush: a little better than even. The sunbeam"),
 ("- Naptime Tyrants: about even. They do not mind losing in the sunbeam either. Feed their bowl; Doctor Naptime is what saves them.", "- Naptime Tyrants: a hard match, they win nearly three in five. They do not mind losing in the sunbeam either, and a sick bowl does not hurt them while Doctor Naptime is still to come. Lead for the couch."),
 ("- Couch Empire: Princess Mayhem", "- Couch Empire: about even. Princess Mayhem"),
 ("- Naptime Denial: your sunbeam", "- Naptime Denial: your best match. Your sunbeam"))
put('naptime-denial',
 ("four times in five or better. The Shadow Loaf is an answer: she wins four in five that way, and only every other lead.", "about four times in five or better. The Shadow Loaf is an answer: she wins six in seven that way, and only three leads in five."),
 ("more than half of the leads in lost matches go there.", "half of the leads in lost matches go there."),
 ("- Couch Empire: Princess Mayhem the Fourth for their couch, The Shadow Loaf for their big answers. Two better by the couch before round 6 and they win two in three.", "- Couch Empire: about even. Princess Mayhem the Fourth for their couch, The Shadow Loaf for their big cats. Two better by the couch before round 6 and they win three in five; level, you win seven in ten."),
 ("- Naptime Tyrants: your best match. They get sick in one match of three; Tabitha", "- Naptime Tyrants: your best match. They get sick in one match of four; Tabitha"),
 ("- Snack Rush: a hard match. Their bowl", "- Snack Rush: even. Their bowl"),
 ("- Shadow Cats, your hardest match, and Greg's Diary: they see through or profit from what you lose on purpose. Take points when you can.", "- Greg's Diary, your hardest match, and Shadow Cats, a little harder than even: they profit from what you lose on purpose or see through it. Take points when you can."))
