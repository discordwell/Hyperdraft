import json,re
p='src/wiki/hearthstone.py'; s=open(p).read()
def add(after, new):
    global s
    assert s.count(after)==1, (s.count(after), after); s=s.replace(after, after+new)
def sub(old,new):
    global s
    assert s.count(old)==1, (s.count(old), old); s=s.replace(old,new)
# the hearth
sub('''        ("Does a stone give mana in the turn I burn it?", "Yes, at once."),
        ("What does taking a card back cost?", "The burn of this turn, and the stone's {ONE} mana from then on. Its own cost you pay when you play it."),
        ("Do I lose that mana at once?", "Not if you have spent some of your mana first."),
''','''        ("How do I get more mana?", "Burn a card every turn. Each stone in your hearth gives {ONE} mana, now and in every later turn.",
         "get more mana faster", "not enough mana, only a little mana", "they have way more mana than me", "druid has more mana", "my mana is too low", "mana ramp"),
        ("Why can't I burn or take back another card?", "One card a turn goes into your hearth or out of it. If you burned one this turn, you can take none back, and the "
         "other way round. A full hand can take none back either.",
         "cant burn another card", "burn two cards in a turn", "why can i only burn one card", "wont let me take a card back out of the fire", "cant take my stone back", "once a turn"),
        ("Does a stone give mana in the turn I burn it?", "Yes, at once."),
        ("What does taking a card back cost?", "The burn of this turn, and the stone's {ONE} mana from then on. Its own cost you pay when you play it.",
         "why did i lose mana", "took my card back and now i have less mana", "my mana went down", "less mana than last turn"),
        ("Do I lose that mana at once?", "Not if you have spent some of your mana first."),
        ("What is the small number on a stone?", "What its card costs if you take it back now. It gets {LESS} less with each of your turns.",
         "tiny number on the burned cards", "numbers in the row of stones", "number on the cards in the fire", "number on the cards in the hearth"),
''')
sub('''        ("Can I play a card straight from the hearth?", "Yes. Drag it onto the table: it is taken back and played in one go."),''',
'''        ("Can I play a card straight from the hearth?", "Yes. Drag it onto the table: it is taken back and played in one go.",
         "how do i take a card back", "get a burned card back", "drag a stone out", "play a burned card", "use a card in the fire"),''')
# what burned cards do
sub('''        ("Can the enemy see my Trap?", "They see''','''        ("How do I play a Trap?", "Burn it. It lies face down in your hearth, gives its mana, and springs by itself on the enemy's turn.",
         "why cant i play my trap", "a trap is burned, not played", "how do traps work", "when does a trap go off"),
        ("What did their card in the hearth just do?", "It was a Trap. It lay there face down, and something you did in your turn set it off. It is used up now, and stays "
         "there as a stone like any other.",
         "one of their burned cards flipped over on my turn", "a card in their fire turned over", "why did my attack go wrong", "something happened when i attacked", "their stone hurt me"),
        ("Can the enemy see my Trap?", "They see''')
# a turn
sub('''        ("What if my hand is full?", "It holds {HAND} cards. One drawn into a full hand goes to the graveyard."),
        ("What if my deck is empty?", ''','''        ("How do I draw more cards?", "You draw {DRAWS} at the start of every turn. More come only from cards that say so.",
         "get more cards", "i have no cards in hand", "how many cards do i draw", "card draw"),
        ("Does mana I do not spend stay for the next turn?", "No, it is lost.", "do unspent mana carry over", "save mana", "keep mana for later", "leftover mana"),
        ("What if my hand is full?", "It holds {HAND} cards. One drawn into a full hand goes to the graveyard.",
         "how many cards can i hold", "hand size limit", "drew a card and it went straight to the graveyard", "card went to the discard", "my card was burned when i drew it"),
        ("What if my deck is empty?", ''')
sub('''"{THREE}, and so on."),
    ), "test_a_turn''','''"{THREE}, and so on.", "ran out of cards in my deck now what", "no cards left to draw", "deck runs out", "why do i lose life when i draw"),
    ), "test_a_turn''')
# playing
sub('''        ("How many minions can I have?", "Up to {BOARD}. With a full side you can play no other, and what a card would summon does not come."),
''','''        ("Why can't I play this card?", "It costs more mana than you have left, your side is full, or a spell has nothing to aim at. A Trap is never played: burn it.",
         "card wont play", "card goes back to my hand", "why was my card refused", "cant play anything", "cant afford a card"),
        ("Why does a spell say 'Nothing to use it on'?", "It needs something to aim at, such as a minion, and there is none it may choose now.",
         "spell says nothing to use it on", "spell has no target", "why cant i use my spell"),
        ("How many minions can I have?", "Up to {BOARD}. With a full side you can play no other, and what a card would summon does not come.",
         "no room for more minions", "my side is full", "maximum minions", "board limit"),
        ("What is the round picture under my hero?", "The hero power. Pay the mana on it, once a turn, and it does what it says.",
         "how do i use my hero power", "the circle below my portrait", "round button under my hero", "hero ability"),
''')
# fighting
sub('''        ("Is my hero hurt when it attacks?", "By a minion, yes,''','''        ("Why can't my minion attack?", "It came this turn, it has attacked already, it is frozen, or it has no Attack. One with Rush or Charge can attack in the turn it comes.",
         "my minion wont attack", "why cant my new minion attack", "minion cant attack yet", "it arrived this turn", "summoning sickness"),
        ("Why can't I attack their hero?", "A minion of theirs has Taunt: attack that one first. A minion with Rush can attack only minions in the turn it comes.",
         "cant hit the enemy hero", "cant attack the face", "something stands in the way", "a taunt stands in the way", "it cannot attack that", "why must i attack this minion"),
        ("Why did their minion attack at once?", "It has Charge, or Rush, which lets it attack minions in the turn it comes.",
         "why did their minion attack right away", "their minion attacked the turn it came"),
        ("Why did my minion die?", "It had no health left. When minions fight, both are hurt, the one that attacks as well: look at the Attack of the other one first.",
         "why did my minion die when i attacked with it", "my attack hurt my own minion", "do they hit back", "does the other one strike back", "my minion was killed"),
        ("Do minions heal after the turn?", "No. Damage stays until something heals it.",
         "does damage heal", "does health come back", "do minions regenerate", "does damage stay"),
        ("Why did my hit do nothing?", "The minion had a Shield, and the first damage it takes does nothing. The next hit counts.",
         "hit it for 4 and nothing happened", "my attack did no damage", "damage did not work"),
        ("Can a minion attack twice?", "Only one with Windfury. All others attack once a turn.", "attack two times", "can i attack again", "it has attacked"),
        ("Can my hero attack?", "Yes, once a turn, while it has Attack from a weapon, a card or its power.",
         "can my hero hit too", "how do i attack with my hero", "your hero has no attack", "how do i use a weapon"),
        ("How do I get health back?", "Some cards heal, and what a minion with Lifesteal deals heals your hero. A hero never has more than {LIFE}.",
         "how do i heal my hero", "get life back", "restore health", "heal myself"),
        ("Is my hero hurt when it attacks?", "By a minion, yes,''')
sub('''        ("When does a frozen minion thaw?", "At the end of its owner's next turn."),''','''        ("When does a frozen minion thaw?", "At the end of its owner's next turn.", "my guy is frozen how long", "how long does freeze last", "unfreeze my minion"),''')
sub('''        ("Can a card I put back come straight back?"''','''        ("How many cards are in a deck?", "{DECK}, no more than {COPIES} of each.", "deck size", "how big is my deck", "how many copies of a card"),
        ("Can a card I put back come straight back?"''')
sub('''        ("Why is the diamond on a card dark?", "You do not have the mana for it now."),''','''        ("Why is the diamond on a card dark?", "You do not have the mana for it now.",
         "why is my card grey", "all my cards are grey", "greyed out card", "dark card in my hand", "dim card"),''')
open(p,'w').write(s)

p='src/wiki/signs.json'; d=json.load(open(p)); g=d['hearthstone']
g['looks']={
 "{mana:3}":["the white diamond with a number","the blue diamond","the number in the diamond","the number at the top of a card","white diamond next to the row"],
 "{attack:3}":["the yellow number on a minion","the yellow house with a number","the gold shield with a number"],
 "{life:3}":["the red circle with a number","the red ball","the red number at the corner","the big number at my hero"],
 "{plate:3}":["the grey shield with a number"],
 "{uses:2}":["the grey square on a weapon","the number on my weapon"],
 "{mana:2:down}{attack:3:up}":["a gold number","why is this number yellow","a number with an arrow up","the small triangle at a number"],
 "{mana:3:up}{attack:1:down}":["a red number on a card","why is this number red","a number with an arrow down"],
 "{mana:3:next}":["the dark diamond with a number"],
 "{deals:-3}":["the red minus number on my hero","the red -1 next to my hero","the minus under my portrait","the red number under my guy"],
 "{adds:-2}":["the red flame with a minus"],
 "{kills:3}":["the red skull with a number on my hero"],
 "{flame}":["the small flame on a card","the orange tag with a flame","the fire sign on a card"],
 "{shines}":["the sun on a card","the little yellow sun","the sun","the yellow tag"],
 "{jaws}":["the purple mouth with teeth","the purple tag","the mouth sign"],
 "{spark:3}":["the star with a number","the explosion sign"],
 "{all:2}":["the three stars with a number"],
 "{skull}":["the skull on a card","the skull"],
 "{splinters}":["the broken skull"],
 "{snow}":["the snowflake"],
 "{body:2}":["the person with a number","the little man on a card"],
 "{up:+2/+2}":["the arrow up on a card","the arrow with two numbers"],
 "{sword:+1}":["the sword on a card"],
 "{heart:3}":["the heart on a card"],
 "{guard:3}":["the black shield on a card"],
 "{card:2}":["the little card with a number"],
 "{back}":["the bent arrow on a card"],
 "{molten}":["the drip sign","the melting sign"],
 "{drop}":["the red drop","the blood drop on a minion"],
 "{venom}":["the green skull on a minion"],
 "{gust}":["the blue swirl","the wind sign"],
 "{dash}":["the orange arrow against a line","the arrow pointing at a line"],
 "{gallop}":["the double arrow on a minion","the two orange arrows"],
 "{bell}":["the bell on a minion","the bell"],
 "{broken}":["the broken stone on a minion","the cracked grey sign"],
 "{aglow}":["the orange glow round a minion","why is my minion glowing"],
 "{iron}":["the black metal frame round a minion","the iron frame","the dark border"],
 "{double}":["the golden frame round a minion","the yellow border"],
 "{curtain}":["the curtain over a minion"],
 "{frost}":["the white ice on a minion"],
 "{cracked}":["the cracked glass on a minion"],
 "{blind}":["the question mark in their fire","the blue stone with a question mark"],
 "{grille}":["the dark grid on my stone"],
 "{lit}":["the yellow sun in the row of stones"],
 "{taken}":["the red arrow on a stone"],
 "{kindle}":["the flame in the fireplace"],
 "{sun}":["the big sun by the button"],
 "{moon}":["the moon by the button"]}
g['says']={
 "{mana:3}":"On a card it is the mana it costs. Beside your row of stones it is the mana you have left this turn.",
 "{attack:3}":"Attack: so much damage it deals when it fights.",
 "{life:3}":"Health. A minion with none left dies, and a hero with none left has lost.",
 "{plate:3}":"Armor. It is lost before life.",
 "{uses:2}":"How many blows the weapon has left.",
 "{mana:2:down}{attack:3:up}":"Gold is better than printed: a lower cost, or more Attack or Health.",
 "{mana:3:up}{attack:1:down}":"Red is worse than printed: a higher cost, or less Attack or Health.",
 "{mana:3:next}":"The mana of a turn still to come. It is not there to be spent now.",
 "{deals:-3}":"So much damage the other side can deal to this hero in its next turn, with what lies on the table. Cards in the hand are not counted.",
 "{adds:-2}":"So much more damage they could deal with one card taken out of their hearth.",
 "{kills:3}":"What they have on the table is enough to kill this hero in their next turn.",
 "{spark:3}":"So much damage the card deals.","{all:2}":"So much damage the card deals to many at once.","{skull}":"The card destroys a minion, however much health it has.",
 "{splinters}":"The card destroys all minions but one.","{body:2}":"So many minions the card brings.","{up:+2/+2}":"The card gives a minion so much Attack and Health.",
 "{sword:+1}":"The card gives so much Attack.","{heart:3}":"The card heals so much.","{guard:3}":"The card gives so much Armor.","{card:2}":"The card draws so many cards.",
 "{back}":"The card takes something back into a hand.","{bell}":"This minion does something for as long as it stands there. Point at it to read what.",
 "{broken}":"This minion does something when it dies.","{aglow}":"This minion can attack now.","{frost}":"Frozen: it misses its next attack.","{cracked}":"This minion has been hurt.",
 "{blind}":"A Trap of theirs. It lies face down, and springs when you do what it waits for in your turn.","{grille}":"A Trap of yours. It lies face down and springs on their turn.",
 "{lit}":"The Glow of this stone works now.","{taken}":"Your deck is empty, so the next draw takes this stone back into your hand.","{sun}":"It is your turn.","{moon}":"It is their turn."}
g['called']={"t:hearth":["the row of stones","the row of diamonds","the burned cards","what do the stones on top do","the row at the top"],
 "t:burn":["the fireplace","what is the fireplace for","the oven at the bottom left","the brick fire","the kiln"],
 "t:taunt":["guard","protect"],"t:shield":["the bubble"]}
json.dump(d,open(p,'w'),ensure_ascii=False,indent=2)
p='src/wiki/hints/hearthstone.json'; h=json.load(open(p))
h['asks']=[
 {"ask":"What should I burn?","answer":"What you cannot pay for soon, and the expensive cards first: each turn in the hearth makes them 1 cheaper. Keep what you can play in the next two turns.",
  "also":["which card should i burn first","which card do i burn","what goes into the fire","what do i put in the hearth","burn cheap or expensive cards"]},
 {"ask":"When should I take a card back?","answer":"When you can play it in the same turn. From about the fifth turn a large minion you can play at once is worth more than one more stone.",
  "also":["when is it worth taking a card back","should i take it back or burn another","is taking back good"]},
 {"ask":"How do I beat a large minion?","answer":"Damage stays on it, so attack it with several minions over a turn or two. Or use a card that kills a minion of any size, and keep such a card for the large ones. A minion with Taunt holds it off your hero.",
  "also":["how do i beat a big minion","how do i kill a big dragon","their 8/8 is too strong","giant monster","how do i deal with a huge minion"]},
 {"ask":"Should I attack the minions or the hero?","answer":"Attack a minion when yours lives through it, or when it takes a better one with it. If their side is empty or yours is the stronger one, attack the hero.",
  "also":["hit the minions or go for the face","who should i attack","when should i attack the hero","what should i attack"]},
 {"ask":"Which hero is best for a beginner?","answer":"The Paladin. The Tutorial teaches him, and he won most often when we let the decks play each other on Regular. You burn a card each turn and fill your side with small soldiers.",
  "also":["best hero for beginners","which class should i play first","easiest deck","which deck should i start with","best class"]},
 {"ask":"How do I get many small soldiers?","answer":"Play the Paladin. His hero power brings a Retainer, a 1/1 soldier, every turn, and each Glow in your hearth makes it 1 cheaper. Burn [Candle Priestess], [Banner Bearer] and [Drill Captain], and it is free.",
  "also":["how do i get lots of little soldiers","more minions on my side","get more attackers","summon many minions"]},
 {"ask":"How do I make my minions larger?","answer":"Cards with an arrow and two numbers do that, such as [Golden Oath]. Play them on a minion that can attack this turn.",
  "also":["make my minions bigger","make my minion stronger","buff a minion","more attack for my minion"]},
 {"ask":"All my minions died at once. What can I do?","answer":"Every deck has a card that hurts all minions, such as [Red Sky Dragon] or [Break of Day]. When you are ahead, keep one or two minions in your hand.",
  "also":["why did all my minions die at once","one card killed my whole side","they swept my board","board wipe"]}]
json.dump(h,open(p,'w'),ensure_ascii=False,indent=1)
