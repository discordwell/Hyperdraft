"""What people ask about the cats and the heads of the house while they play. `tests/table/test_cats_promises.py` holds what beats each cat."""
from __future__ import annotations

from src.cards.cats.house import CATS
from src.wiki.about import Row, in_general

_N = {c.name: c.number for c in CATS.values()}


#: Their own power changes who wins, and a row of theirs says how.
_OWN_WAY = ("The Shadow Loaf", "One-Tooth Eduardo", "Whispertoes")
#: What beating them brings besides.
_MIND = {
    "The Brigadier": "The power of your own cat does nothing against him.", "Knives": "The cat that beats her runs off for good, so beat her with one you can spare.",
    "The Yowling Stranger": "You then have him in your house, where he makes your hand worse, so better let them win him.", "Lord Tufts": "They get 4 points when he loses, so do not beat him for little.",
}


def beaten() -> list[str]:
    return [c.name for c in CATS.values() if c.name not in _OWN_WAY]


def _a(n: int) -> str:
    return f"{'an' if n in (8, 11) else 'a'} {n}"


def _beat(name: str) -> Row:
    c = next(c for c in CATS.values() if c.name == name)
    n = c.number
    lead = f"When you lead, {_a(n)} is enough, or a Scrappy cat with {_a(n)} or less."
    if c.breed == "scrappy":
        says = f"When it leads, the smaller number wins: answer with {_a(n - 1)} or less. When it answers you, it is {_a(n)}: lead {_a(n)} or more, or another Scrappy cat with {_a(n)} or less."
    elif c.breed == "sleek":
        says = f"It counts two more when it leads, so you need {_a(n + 3)} or more{', or [The Shadow Loaf]' if n in (6, 7) else ''}. " + ("No cat is that good alone, so answer with your worst one" + (". " if name == "The Brigadier" else ", or with [The Shadow Loaf], who beats it. ") if n + 3 > 10 else "") + lead
    elif c.breed == "fluffy":
        says = f"When it leads you need {_a(n + 1)} or more. {lead} It goes home even when it loses, so let it win rounds that are worth little."
    else:
        says = f"When it leads you see only a blanket, and {_a(n + 1)} or more beats what is under it. {lead}"
    if n >= 8 and "Shadow Loaf" not in says and name != "The Brigadier":
        says += " [The Shadow Loaf] beats it too."
    return (name, f"How do I beat {name}?", f"{says} {_MIND.get(name, 'Cats on a couch make their side better.')}", f"what beats {name}", f"how do i kill {name}", f"what do i do against {name}", f"what do i answer {name} with", f"how strong is {name}")


def about() -> list[Row]:
    return in_general([
        *(_beat(n) for n in beaten()),
        # ------------------------------------------------ Sleek
        ("The Magnificent Bartholomew", "Which cat does Bartholomew bring?", "The next one of your deck; nobody knows which. It lies down where he does, does what it does when it lies down, and your hand gets no smaller by it. "
         "Three cats come home at once then, so look whether your bowl has room for three.",
         "bartholomew brings a friend", "three cats at once with bartholomew", "does bartholomew take a card from my hand", "bartholomew made my bowl sick"),
        ("The Brigadier", "What does The Brigadier stop?", f"The other cat’s power, for this one round. The Shadow Loaf is only a {_N['The Shadow Loaf']} against him, One-Tooth Eduardo a {_N['One-Tooth Eduardo']}, and Knives does not chase him off. He does not stop its breed: when a Scrappy cat "
         "leads, the smaller number still wins. And what a cat does later, by lying in a house, still works.",
         "does brigadier beat the shadow loaf", "does the crossed out star stop the smaller number wins thing", "brigadier against a scrappy cat", "brigadier and knives", "brigadier and eduardo", "does he stop everything the other cat does",
         "does the brigadier stop a fluffy cat from going home", "whispertoes against brigadier"),
        ("The Landlord", "Which couch does The Landlord count?", "The one in the other house: 1 point for each cat on it, whoever led. If they take him from you, he counts the cats on yours. The points come and go with the cats there.",
         "landlord gives no points", "landlord on my own couch", "why does the landlord give them points", "the landlord and an empty couch", "does landlord need to lie on the couch"),
        ("Mister Whiskers", "Can Mister Whiskers pick the place when they led?", "Yes, whenever he wins, also as the answer. Both cats go to the place you pick, whatever the round was played for. You pick it after you have seen their cat.",
         "mr whiskers can i choose the place if they led", "whiskers pick the place", "when do i choose the place with whiskers", "send both cats where i want"),
        ("The Prima Donna", "When does The Prima Donna help me?", "When you lead her and she wins: then you lead the next round too. If she wins as the answer, you would have led the next one anyway, except against Greg. After that the lead changes as usual.",
         "should i lead the prima donna", "prima donna as the answer", "lead twice in a row", "do i keep the lead with prima donna"),
        ("The Prima Donna", "The Prima Donna wins against Greg. Who leads?", "Your side, though Greg leads after each round he loses. His next cat is still 2 better.",
         "prima donna vs greg who leads next", "prima donna against greg"),
        ("Duchess Velvet", "Which cat should I move with Duchess Velvet?", "One out of a sick bowl, so that the others get well, or one from the couch to the sunbeam or the bowl near the end, when only points matter. Also one of the two that have just come home. "
         "A cat that is moved does not do again what it does when it lies down.",
         "duchess velvet move a cat", "what to do with duchess velvet", "can i move the cat i just won", "does a moved cat use its power again"),
        ("Mittens McSophisticated", "Which cats does Mittens make worth 2 points?", "Every cat on the couch she lies on, herself too, for the house she lies in. Elsewhere she does nothing. Jealous Delilah stops the couch from making cats better, and not these points.",
         "mittens on the bowl", "mittens and delilah", "mittens gives no points", "does mittens count herself", "they have mittens on their couch"),
        ("Crumpet", "Where does Crumpet go when she loses?", "To your own couch, whatever place you played for. They take only their own cat home. So she is a good cat to lose a round with: you have one more on the couch. Only The Brigadier takes her with him.",
         "crumpet lost but is on my couch", "crumpet went to the couch", "why did they not get crumpet", "crumpet and the brigadier", "is crumpet good to lose with"),
        ("Lord Tufts", "Should I lose with Lord Tufts?", "Yes. You get 4 points at once and keep them, and he counts in their house as any other cat. So lose him where two more cats bring them little: for the couch late in the match, or for a full bowl. The Brigadier leaves you without the 4.",
         "lord tufts 4 points", "when to play lord tufts", "do i keep the points of lord tufts", "their lord tufts gave them 4 points", "should i beat lord tufts"),
        ("Tabitha", "Where should Tabitha lie?", "Anywhere in your house: her 5 points come on top of what the place gives, also at a sick bowl. If they win or steal her, they have the 5. So play her in a round you are sure to win.",
         "tabitha 5 points", "when to play tabitha", "they took tabitha", "tabitha at a sick bowl", "how do i get tabitha back"),
        # ------------------------------------------------ Fluffy
        ("Empress Pomf", "When should I play Empress Pomf?", "Late, for the place where most of your cats lie, and one she can win: 1 point for each cat that lay there before the round. You keep the points, also when those cats leave. If she loses, she comes home and brings nothing.",
         "empress pomf no points", "how does pomf count", "do the two cats of the round count for pomf", "pomf points stay"),
        ("Sergeant Snuggles", "What if I lose with Sergeant Snuggles?", "He is Fluffy, so he goes home to your house though he lost. At your bowl he makes room for 2 more, and he takes one of the places himself. So lead him for the bowl: win or lose, he eats at yours.",
         "snuggles lost but still went to my bowl", "sergeant snuggles bowl holds 6", "how many cats with snuggles", "snuggles on the couch", "is snuggles good to lose with"),
        ("Biscuit", "Which cat gets Biscuit’s 3 more?", "The next one you play, in the very next round, whether it leads or answers. He is Fluffy and comes home when he loses, so you get it either way. A Scrappy cat that you lead is worse for it, for there the smaller number wins.",
         "biscuit +3", "biscuit lost do i still get 3", "how long does biscuits +3 last"),
        ("Ottoman", "How much does Ottoman make my cats better?", "On the couch he gives 3 where another cat gives 1, and with Karen 4 where another gives 2. Elsewhere he does nothing. He is Fluffy, so lead him for the couch: win or lose, he lies down on yours.",
         "ottoman with karen", "ottoman on the couch", "ottoman does nothing", "is ottoman good to lose with", "ottoman and delilah"),
        ("Pillow Princess", "When is Pillow Princess 4 better?", "While you have fewer points than they have, counted before the round. With the same points she is only a 6.",
         "pillow princess is only 6", "why is pillow princess weaker now", "pillow princess at the same score", "when to play pillow princess"),
        ("Sir Reginald Loafington II", "How does Sir Reginald Loafington II count to 4?", "He is one of the 4, and Toby the Tubster is two. With 4 cats in his sunbeam each gives 3 points, 12 in all. When one leaves, each gives 2 again.",
         "loafington 4 cats in the sun", "sunbeam gives 3", "does he count himself", "loafington and zoomies"),
        ("Cinnamon Bun", "Is Cinnamon Bun worth it at a sick bowl?", "Yes, he gives his 5 there too. But he takes one of the places like any cat, and may be the one too many for the others. In the sunbeam and on the couch he is a cat like the rest.",
         "cinnamon bun sick", "cinnamon bun at a full bowl", "does cinnamon bun take a place", "where should i play cinnamon bun"),
        ("Doctor Naptime", "When should I play Doctor Naptime?", "When your bowl is sick, or about to be. As he lies down in your house, every cat at your bowl goes to the sunbeam, and gives 2 there. He is Fluffy, so this happens when he loses too, for whatever place you play him. "
         "At a healthy bowl he costs you 1 point a cat.",
         "doctor naptime when", "heal my bowl", "cure sick cats", "my bowl is sick what can i play", "doctor naptime lost", "naptime moved my cats to the sun", "should i play the doctor with a healthy bowl"),
        ("Marshmallow", "How big can Marshmallow get?", "2 better for each cat of yours that lay at that place before the round, when he leads and when he answers: 11 with four there. Couch and all else comes on top. Toby the Tubster counts for two.",
         "marshmallow number", "marshmallow is only 3", "where to play marshmallow", "marshmallow stronger"),
        ("Toby the Tubster", "Does Toby take two places at the bowl?", "Yes. He is two cats wherever he lies: two of the places at the bowl and 6 points while it is healthy, 4 points in the sunbeam, and twice what a cat gives on the couch. He is Fluffy, so he always comes home to you.",
         "does the big cat fill two bowls spots", "the big fat cat counts twice", "toby on the couch", "toby in the sun", "how much is toby worth", "how do i win with toby he is only 1"),
        # ------------------------------------------------ Scrappy
        ("Maximum Carnage", "What is a Scrappy cat with a 10 good for?", "As the answer, his 10 wins like any big number. When you lead him, the smaller number wins, so you mostly lose him, and that is his trick: lead him for the couch. He lands on theirs and everyone else runs off it, also the cat that beat him. "
         "Win the couch with him, and he empties yours.",
         "whats the point of a scrappy with a 10", "maximum carnage empties the couch", "should i win the couch with carnage", "how do i empty their couch", "clear their couch", "maximum carnage ran my cats off"),
        ("The Yowling Stranger", "How do I get rid of The Yowling Stranger?", "Send him away with Madam Inkblot, take him back to your hand with Midnight Pancake, or trade his place away with Princess Mayhem the Fourth. Better still, do not take him home: lead him yourself, for then the smaller number wins, and they mostly get him. "
         "He makes the hand of the house he lies in 3 worse.",
         "get rid of the yowling stranger", "my cats are all 3 worse", "why are all my cats weaker", "how do i get the stranger out of my house", "make them take the yowling stranger", "minus 3 on all my cats", "stranger in my house"),
        ("Eclipse", "Who should have Eclipse in the sunbeam?", "They should: she makes each cat in her sunbeam give 1 less, herself too. Lead her for the sunbeam, and the smaller number wins, so they mostly get her. In your own house she does no harm on the couch or at the bowl.",
         "eclipse in my sunbeam", "why does my sun give only 1", "sunbeam gives less", "eclipse and full sunbeam"),
        ("Loud Kevin", "Where do the cats run when Loud Kevin lies down?", "One place on: from the couch to the sunbeam, from the sunbeam to the bowl, from the bowl to the couch. Everyone else at that place runs, also the other cat of this round, in the house he lies down in. So lose him to them, and it is their cats that run.",
         "where does kevin send the cats", "kevin moved my cats", "which way do they run", "kevin on the couch", "kevin at the bowl", "should i win with kevin", "KEVIN", "why did all my couch cats run to the sunbeam", "my cats ran from the couch into the sun", "all my cats ran to another place", "why did my cats move to the bowl", "the cats at that place all ran on"),
        ("The Bedraggled Earl", "When should The Bedraggled Earl send the cats over?", "When their bowl becomes sick by it: three eat there already, and two more are one too many. With an emptier bowl you only give them points. A Fluffy cat that he beat is home already, so then only he goes.",
         "bedraggled earl send both cats", "earl their bowl or home", "should i send the cats to their bowl", "earl only sent one cat"),
        ("One-Tooth Eduardo", "Which cats does Eduardo beat?", "All that are 3 or less away from him, bigger or smaller, with the couch and all else counted. When he leads he beats the bigger ones too, because the smaller number wins then. So only a cat 4 or more below him beats him then.",
         "eduardo close enough", "how do i beat eduardo", "why did eduardo win", "what beats eduardo", "eduardo beat my 8", "what does 3 apart mean", "lead eduardo or answer with him"),
        ("Princess Mayhem the Fourth", "When is the swap of Princess Mayhem good for me?", "When two of your cats lie at that place and more of theirs, or yours are at a sick bowl. First all cats there change houses, and then both cats of the round lie down in yours. If you have more there than they, play her for another place.",
         "princess mayhem swap good or bad for me", "mayhem traded my cats", "where to play princess mayhem", "do i have to swap with princess mayhem", "how do i get their cats back after the swap"),
        ("Princess Mayhem the Fourth", "Why did Princess Mayhem not trade the cats?", "Fewer than two of your cats lay at that place, not counting the two of this round: a trade needs something to give. One round won there before is enough, for it brings two. So you both see a round before where she can trade, and a place where they have none or one is safe from her.",
         "mayhem did not swap", "why did nothing change places", "princess mayhem won and nothing happened", "when can princess mayhem trade", "how do i protect my cats from princess mayhem", "where is my sunbeam safe from mayhem", "what does the 2 on mayhem mean"),
        ("Hairball", "How do I make their bowl sick with Hairball?", "Lead him for the bowl. The smaller number wins, so they mostly get him, and their bowl holds 2 fewer. One cat that eats there already is enough: with him and the cat that beat him all are sick. At the bowl of Princess Mayhem the Third it takes four.",
         "hairball at their bowl", "hairball at my bowl", "bowl holds only 2", "should i win with hairball", "get rid of hairball"),
        ("The Alley Phantom", "Can I play The Alley Phantom again and again?", "Yes, as long as she loses. Each time she comes back to your hand, and they take only their own cat home. So she is good for every round you want to give away. The Brigadier is the exception: he keeps her.",
         "alley phantom came back", "phantom back in my hand", "why is the phantom in my hand again", "why did i not get the alley phantom", "good cat to lose with"),
        ("Gary Junior", "Whose hand do I see with Gary Junior?", "Theirs, as long as he lies in your house, and also who sits under a blanket. If they win him, they see yours. So win him, or keep him in your hand.",
         "gary junior lost", "they have gary junior", "see their hand with gary junior", "gary junior and the blanket"),
        # ------------------------------------------------ Sneaky
        ("The Unobserved", "They lead under a blanket and no place is lit. Who is it?", f"The Unobserved, a {_N['The Unobserved']}: she is the only cat that hides the place too. You learn where after you have answered. If you answer with a big cat and win, both cats lie down at the place she was led for.",
         "the place is a secret", "no place is lit", "where are we playing for", "which place is it", "question mark instead of a place", "how do i beat the unobserved"),
        ("Madam Inkblot", "Is it worth it to send a cat away for 4 points?", "Mostly. A cat in the sunbeam gives 2 points and one at the bowl 3, so you gain 1 or 2. Best is one from a sick bowl, or one that harms your house, such as Hairball or The Yowling Stranger. Keep Tabitha, and in the first rounds keep who lies on the couch.",
         "send a cat away for 4 points worth it", "who should i send away with inkblot", "madam inkblot which cat", "sacrifice a cat", "can i send the cat i just won away"),
        ("The Penumbra Twin", "Where should The Penumbra Twin lie?", "In the sunbeam or at the bowl: there she gives its points and helps your cats as if she lay on the couch too. On the couch itself she counts as two.",
         "penumbra twin on the couch", "penumbra twin counts twice", "twin couch as well"),
        ("Knives", "What happens to the cat that beats Knives?", "It runs off and is gone for this match. They only get Knives. So answer their best cat with her, or lead her where they must win. The Brigadier is not chased off.",
         "knives chased my cat away", "my cat won and ran off", "i won and my cat is gone", "should i beat knives", "when to play knives", "who beat knives runs away"),
        ("Two Dinners", "When should I play Two Dinners?", "For the bowl, when theirs is full and yours still has room: you get 3 points, and all their cats there are sick. While theirs has room he gives them 3 points as well, whoever wins him.",
         "when do i play two dinners", "is two dinners good", "how do i use two dinners", "make their bowl sick", "how do i make their cats sick"),
        ("#round", "Does the computer waste a big cat on my small one?", "Seldom. If a smaller cat wins the round as well, it takes that one. On Regular it looks no further than this round, so for a good place it may spend a big one. On Hard it also thinks of the rounds after it.",
         "does the computer keep its good cats", "will it use its best cat now", "does the computer save its big cats", "will they beat my small cat with a big one", "does the computer hold cats back", "bait out their best cat"),
        ("Two Dinners", "Why does Two Dinners eat at my bowl too?", "Wherever he lies, he counts at that place in both houses. At the bowl he gives both of you his 3 points and takes a place at both. If four eat at yours, he is the fifth and all are sick. So keep a place free while they may play him, and play him yourself when only theirs is full.",
         "their cat ate at my bowl too and now all sick", "a cat of theirs counts at my bowl", "ghost cat at my bowl", "two dinners in the sun", "two dinners on the couch", "five at my bowl but i only have four"),
        ("Midnight Pancake", "Which cat should I wake with Midnight Pancake?", "One you want to play again, or one that harms your house, such as The Yowling Stranger. It gives its points up when it leaves, so in the last round take nobody: there is no round left to play it in. Press “Let them sleep”.",
         "take a cat back to hand in the last round", "midnight pancake wake", "should i take a cat back", "let them sleep", "wake a cat in the last round", "can pancake wake itself"),
        ("Jealous Delilah", "What does Jealous Delilah stop?", "Their couch no longer makes their cats better, Ottoman and Karen included, as long as she lies in your house. The Landlord and Mittens still count the cats on it. If they win her, it is your couch that helps nobody.",
         "delilah their couch", "why does my couch not help", "my couch does nothing", "delilah and karen", "turn off their couch", "get rid of delilah"),
        ("The Cat Burglar", "Which cat should I steal?", "The one that gives them most: Tabitha, or one that their couch or a full sunbeam hangs on. It lies down at the same place in your house, so see that your bowl has room. You may also take the Fluffy cat she has just beaten.",
         "which cat should i steal", "cat burglar take which", "what is the best cat to take", "steal a fluffy cat", "does a stolen cat use its power", "do i have to steal"),
        ("Whispertoes", "When is Whispertoes 11?", "Only when she leads. As the answer she is a 3. She is Sneaky, so they do not see who comes. Keep her for a round you lead and want to win. Against The Brigadier she is a 3 either way.",
         "whispertoes was 11 now shes 3", "whispertoes only 3", "whispertoes as answer", "how do i beat whispertoes", "what beats whispertoes"),
        ("The Shadow Loaf", "Why did The Shadow Loaf beat my cat?", "Your cat was 8 or better in this round, with the couch and all else counted: a 6 with 2 from the couch is an 8. Then she wins, whether she leads or answers. A cat of 2 to 7 beats her, and The Brigadier. When a Scrappy cat leads, her 1 wins too.",
         "shadow loaf beat my 6 why", "how do i beat the shadow loaf", "what beats the shadow loaf", "a 1 beat my big cat", "shadow loaf against 7", "what is the shadow loaf good for", "lost to a cat with 1"),
        # ------------------------------------------------ the heads
        ("Karen the Dignified Calico", "How much does Karen’s couch give?", "2 for each cat on it, 4 for Ottoman. It helps when she leads and when she answers. Win the couch rounds early, or lead small Scrappy cats against her: there the smaller number wins, and her couch is in her way.",
         "karen couch 2", "how do i beat karen", "their cats are all so strong", "all their cats are 6 better", "couch too strong"),
        ("Sir Reginald Loafington", "I won the sunbeam against Sir Reginald and got one cat only. Why?", "With him at the head of the house, his cats lie down in his sunbeam even when they lose. You get only your own cat there. Play for the couch and the bowl instead.",
         "their cat lost but lies in their sun", "reginald sunbeam", "with reginald where does my cat lie when it loses", "why did i get only one cat in the sun"),
        ("Princess Mayhem the Third", "How many cats fit at the bowl of Princess Mayhem the Third?", "7. With Sergeant Snuggles there it is 9, with Hairball 5. Beyond that all are sick, as at any bowl.",
         "mayhem the third bowl", "snack rush bowl", "make the bowl of snack rush sick", "bowl with 7"),
        ("Gary the One-Eyed Tabby", "What can I do against Gary?", "He sees your hand all the time, and who sits under your blanket. So a Sneaky cat surprises nobody. He knows which rounds you cannot win, and plays Princess Mayhem the Fourth then, who trades a whole place. So do not collect all your cats at one.",
         "they see my hand", "how do i play against gary", "gary sees my cats", "hide my hand from gary"),
        ("Greg", "Does Greg’s 2 better add up?", "No. It is for the one cat he plays in the next round, and gone after it. If he loses again, he gets the 2 again, for the next. He leads after each round he loses.",
         "greg +2 does it add up if they keep losing", "greg keeps losing", "why does greg lead again", "how long is greg 2 better", "is it bad to win against greg"),
        ("The 3 a.m. Zoomies", "Why does my sunbeam give nothing?", "The 3 a.m. Zoomies make your sunbeam give 1 a cat, and Eclipse lying in it takes 1 more. It never costs you points. Play for the couch and the bowl, or get her out: move her with Duchess Velvet, or wake her with Midnight Pancake.",
         "zoomies and eclipse my sunbeam gives 0", "sun gives 0 points", "my sunbeam is worth 0", "zoomies sunbeam", "sunbeam gives only 1 each"),
    ])
