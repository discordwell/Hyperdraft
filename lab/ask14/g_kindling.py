from patch import Manual, asks
import looks
m=Manual('kindling')
m.add('feeding',"Why can I only feed one card a turn?","A side feeds one card or one ghost a turn. Some cards and places give you one more.",
 "it only lets me burn one card","burn a second card","feed two cards","cant burn another card","one card a turn")
m.add('feeding',"Can I feed any colour?","Yes, any card to any creature. But to grow it needs the lights of the shadow behind it.",
 "can i use any color","does the color matter","which color","wrong colour")
m.add('feeding',"Where do I get a light of one colour?","From a card or a ghost that shows it. A shadow whose lights are not in your deck is one you will not reach.",
 "where do i get the blue drop","i need a rain light","get a sun light","get a leaf","find the missing color","get the moon")
m.also("How does it lose them?","it went to the back and lost its light","why did my creature lose its light","where did my light go")
m.also("How many lights can one creature hold?","too many lights","how many cups")
m.add('growing',"How does a creature grow?","Feed it until it holds every light the shadow behind it wants. Then press the shadow, or drag the creature onto it.",
 "how do i grow my creature","make my creature bigger","evolve","upgrade a creature","become the shadow","how does my creature get larger")
m.also("When can it not grow?","why cant it grow","cups are full but it wont grow","it has all the lights and does not grow","why wont it evolve","grow twice in one turn")
m.also("Does growing heal it?","is it healed when it grows")
m.add('growing',"What are the shadows on the wall?","What your creature can become. The cups at a shadow are the lights it wants, and a full cup is one your creature has.",
 "the shadow behind my creature","the big coloured shadow","the dark shapes on the wall","shadow on the wall","what is the big creature behind mine")
m.add('attacking',"Does attacking use up its lights?","No, unless the attack itself says that it loses some.","does the attack cost lights","do i lose the lights when i attack","lights are used up")
m.add('attacking',"Can I attack more than once a turn?","No. One attack, and your turn is over.","attack twice","two attacks")
m.add('ghosts',"Why did my creature come back into my hand?","Its own power brings it back when it falls. It leaves no ghost then, and your candle goes out all the same.",
 "bird died and its card is back in my hand","the card of my dead creature is in my hand")
m.add('candles',"Why did I lose more than one candle?","For a small creature that falls {SMALL} goes out, for a grown one {GROWN}, for a vast one {VAST}.",
 "why did i lose two candles","lose 2 candles for one creature","three candles went out","why did so many candles go out")
m.add('candles',"Why did a candle go out?","A creature of yours fell, or you were attacked with nobody in front, or your turn began with an empty deck.",
 "how do candles go out","a candle went out and nobody attacked","candle went out by itself","what are the candles","what are the candles for")
m.also("Can a candle burn again?","light a candle again","get a candle back","relight a candle")
m.add('attacking',"Why can't I attack?","Only the one in front attacks, and only with the lights its attack asks for. Nobody attacks in the first turn of the match, or while asleep.",
 "why cant my creature attack","the big one cant attack","it has an attack but i cant use it","dragon has an attack but i cant use it","the paw is grey","attack does not work","not enough lights to attack")
m.add('attacking',"Why did my turn end?","An attack ends your turn. Do everything else first.",
 "my turn ended after i attacked","turn just ended after i hit him","turn is over after attacking","attack and then play a card","can i do something after attacking")
m.add('attacking',"Why did my attack do less than it says?","Something takes damage off each attack against that creature: a shield, a haunt, its own power or a place.",
 "my attack did so little","attack did less damage","my attack did nothing","damage is lower")
m.add('attacking',"Who fights whom?","Only the two in front. Those on the bench wait.",
 "why dont the ones at the back fight","the bench does not attack","can the bench attack","who attacks whom","who gets hit","attack the ones behind")
m.also("Does the other one hit back?","do they hit back when i attack","do i take damage when i attack")
m.also("What if their front is empty?","nobody in front of them","attack an empty front")
m.add('bench',"How do I change who stands in front?","Drag one from the bench onto the one in front, once a turn.",
 "swap the creature in front","switch the front creature","step back","retreat","bring another one forward","put my creature on the bench","change places")
m.add('bench',"Why can't it step back?","It is asleep or held, one has stepped back this turn already, or it holds too few lights: a grown one leaves {GROWN_STEP}, a vast one {VAST_STEP}.",
 "cant swap the one in front","cannot step back","cant retreat","cant change the front")
m.add('bench',"How many creatures can I have?","One in front and {BENCH} on the bench.",
 "cant put any more creatures down","no more room for a creature","bench is full","how many creatures fit on the bench","cant lay another creature")
m.also("And if my bench is empty?","what happens if i have nobody in front","no creatures left","nobody on the bench")
m.also("What if the one in front falls?","my creature died who comes next")
m.add('ghosts',"How do I use a ghost?","Drag it onto one of your creatures. That is your feeding for this turn: it leaves its lights and its haunt.",
 "what is a ghost for","what do i do with a ghost","feed a ghost","take their ghost")
m.add('charms',"Why can't I play this card?","It would do nothing now, such as a charm that heals while nobody is hurt. You can still feed it.",
 "card in my hand is dark","my card is grey","card does nothing","cant play my charm","why is my card dark")
m.add('charms',"How do I heal a creature?","With cards that say they heal, or with a ghost whose haunt does. Stepping back and growing heal nothing.",
 "how to heal","get health back","heal my creature","does the bench heal")
m.also("Can I wake it?","my creature fell asleep","how do i wake it up","it is sleeping")
m.add('asleep',"Why does it lose health every turn?","It burns. That gets one less each time, and it stops when the creature leaves the front.",
 "my creature lost health at the end of the turn","loses health by itself","damage every turn","it is on fire")
m.also("Can I put out a burn?","stop the burning","stop the fire")
m.add('turn',"How do I get more cards?","You draw {DRAW} at the start of each turn, and one when a creature of yours falls. Some cards draw more.",
 "draw more cards","i have no cards left in my hand","how many cards do i draw")
m.add('turn',"What happens when my deck is empty?","A candle of yours goes out at the start of each of your turns.",
 "run out of cards","no more cards in the deck","deck runs out","empty deck")
m.ask("How does it lose them?","How does a creature lose its lights?")
m.ask("When can it not grow?","When can a creature not grow?")
m.ask("Can I wake it?","Can I wake a creature?")
m.sub("In a glass, a creature holds it. ","In a cup, a creature holds it. ")
m.sub("An empty glass in front of a shadow","An empty cup in front of a shadow")
m.write()
asks('kindling',[
 ("Which card should I feed?","One whose light is still missing in a cup of the shadow you want. Give up a second copy, or a card you will not need in your next two turns.",
  "which card should i burn","what should i feed","which card do i give up","what do i burn"),
 ("How do I beat a big one?","Damage stays on it, so wear it down over several turns. Meanwhile put small ones in front, who cost you one candle each, and grow your own on the bench.",
  "how do i beat a big dragon","beat the huge red dragon","kill a vast creature","their creature is too strong","it is too big to kill","how do i win against the wyrm","against a big creature"),
 ("Feed one creature or several?","One, until it has the form you want. A vast form needs four lights, and you usually feed once a turn.",
  "feed one creature or all of them","spread the lights","who should i feed"),
 ("Who should stand in front?","A small one, while you grow another on the bench: if it falls, only one candle goes out.",
  "who should go in front first","which creature do i put in front","who do i start with in front"),
 ("Grow first, or attack first?","Grow first. The attack ends your turn, and the larger form can attack at once if it holds the lights for it.",
  "attack before growing","should i grow or attack"),
 ("Which deck is good to begin with?","The Old Orchard: its bench gains light without being fed. In matches on Regular it won most often.",
  "easiest deck","which deck should i start with","best deck for a beginner","which deck is best","simplest deck"),
 ("How do I grow faster?","Feed cards with two lights and the ghosts of large creatures. A creature on the bench can be fed too, and keeps its lights while others fight.",
  "fill the cups faster","get more lights","how to fill the glasses","grow quicker"),
 ("How do I hit harder?","Grow the one in front and give it the lights its attack asks for. A ghost with the haunt Claw makes its attacks stronger for good.",
  "do more damage","stronger attack","my attack is too weak"),
])
looks.write('kindling',{
 "{seal ember}":["Ember, one of the five lights. A card or ghost that shows it gives it when fed.","the orange circle with a flame","the coloured circles on a card","the colored circles","the red circle with a fire","the round signs on a card"],
 "{seal rain}":["Rain, one of the five lights. A card or ghost that shows it gives it when fed.","the blue circle with a drop","the blue drop"],
 "{seal leaf}":["Leaf, one of the five lights. A card or ghost that shows it gives it when fed.","the green circle with a leaf","the green leaf"],
 "{seal sun}":["Sun, one of the five lights. A card or ghost that shows it gives it when fed.","the yellow circle with a sun","the yellow sun"],
 "{seal moon}":["Moon, one of the five lights. A card or ghost that shows it gives it when fed.","the purple circle with a moon","the purple moon"],
 "{cup ember}":["A light this creature holds. The cups hang at the shadow it can become.","the cup with a flame in it","the cups","the glass with a flame","what are the cups for","glasses with flames in them on the wall","the glasses on the wall","full cup"],
 "{cup rain empty}":["This light is still missing. Feed it to the creature, and it can become the shadow.","the empty cup","the empty glass","a grey cup"],
 "{cup any empty}":["A light of any colour will do here.","the glass with a star","the cup with a white star"],
 "{heart 3}":["Its health. When none is left, it falls.","the red heart with a number","the heart"],
 "{heart 7 3}":["Its health now, and what this blow would leave it.","the heart with a small number","two numbers on a heart"],
 "{heart 3 ×}":["This blow would make it fall.","the heart with a cross","the black x on a heart","the torn paper"],
 "{burst 3}":["The damage it takes.","the white star with a number","the spiky star with a number"],
 "{paw 3}":["The damage its attack does now.","the paw with a number","the paw","the number on the paw","the paw number","the animal foot"],
 "{dots 3}":["One for each light the attack asks for. Gold: the creature has it.","a little dot under the paw","the little dots under the paw","the yellow dots under the paw","the small dots"],
 "{paw ?}":["This attack counts something that is not known yet, such as a card it will draw.","the paw with a question mark","a question mark on the paw"],
 "{hand}":["It has a power you can still use this turn. Press the creature.","the yellow circle with a hand","the pointing finger","the hand sign on a creature"],
 "{zz}":["","the blue circle with zz","the two z","the zz sign"],
 "{web}":["","the grey circle with a star","the star with six points","the spider web","the snowflake on a creature"],
 "{fire 1}":["","the red circle with a flame and a number","the fire on a creature"],
 "{shield 5}":["Attacks do this much less to it until its next turn.","the green shield with a number","the green shield"],
 "{arrow 3}":["Its attacks do this much more this turn.","the red arrow up with a number","the red circle with an arrow"],
 "{claw}":["","the three scratches in a white circle","three stripes","the scratches"],
 "{drift}":["","the two waves in a white circle","the wavy lines"],
 "{sap}":["","the heart with a plus in a white circle","the heart with a plus"],
 "{hide}":["","the black shield in a white circle","the dark shield"],
 "{moss}":["","the little plant in a white circle","the sprout"],
 "{sting}":["","the feather in a white circle","the thorn"],
 "{fang}":["","the two teeth in a white circle","the teeth"],
 "{knack}":["","the card in a white circle","the little card on a creature"],
 "{spite}":["","the black star in a white circle","the spiky black star"],
 "{grudge}":["","the angry eyes in a white circle","the angry face"],
 "{swoop}":["","the bent arrow in a white circle","the curved arrow"],
 "{glow}":["","the lamp in a white circle","the little lantern"],
 "{candle}":["A candle of that side that still burns. When all are out, that side has lost.","a burning candle","the row of candles"],
 "{candle out}":["One of the candles has gone out.","the candle with smoke","a candle that is out"],
 "{candle goes −1}":["Nobody stands in front: an attack would put out this candle.","the candle with a minus one","minus one at a candle"],
 "{match}":["A card you may still feed this turn.","the match on the table","the red match","the matchstick"],
 "{pile 3}":["So many cards lie in this pile.","the number on the pile","the number on the deck"],
 "{bell}":["It ends your turn.","the golden bell","the bell"],
 "{spool}":["It takes back what you did last.","the red spool","the red thread","the red reel"],
},{
 "t:ghost":["the see through creature above my candles","the grey bird","the pale creature on the table"],
 "t:bench":["the row behind","the creatures at the back"],
 "t:charm":["spell","magic card"],
 "t:crystal":["the stone card","gem"],
})
