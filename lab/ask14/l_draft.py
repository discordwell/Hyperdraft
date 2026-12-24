import looks
from words_magic import signs as all_, called
no=("{open}","{closed}","{cheaper:1}","{either:2}","{flag:20}","{speed:2}","{plate:2/3}","{plate:3/3:grown}","{plate:2/1:hurt}","{after:3/1}","{falls}","{coin:2}","{alike:3}","{leaves}","{loyal:3}","{seal:2}","{blade:3}","{dawn}","{first}","{swords}","{second}","{dusk}","{mine}","{theirs}","{palm}","{staff}","{R/G}","{tick}","{doesCounter}","{gone}","{isIndestructible}","{isWard}")
s={k:v for k,v in all_.items() if k not in no and not k.startswith("{does")}
s.update({
 "{R/W}":["Mana of either of the two colours.","the circle with two colours","the half red half white circle"],
 "{open}":["This land has mana for you.","the open window","the window","the land that looks like a window"],
 "{shut}":["This land has given its mana. The blind goes up again when your next turn begins.","the window with the blind down","the closed window","my land went dark"],
 "{die:20}":["Your life. At nothing you have lost.","the blue die","the blue dice","the die with a number"],
 "{die:20:foe}":["Their life. At nothing they have lost.","the red die","the red dice"],
 "{ends}":["Nothing will be left of that life.","the arrow with a skull"],
 "{lamp}":["The match waits for you.","the lamp by a player","the lamp"],
 "{plate:2/2}":["How much damage this creature deals, and how much damage in one turn kills it.","the two numbers on a creature","the two numbers with a line between","the numbers at the bottom of a creature","the 2/2 on a card","what does 2/1 under the creature mean","attack and health of a creature","what is power and toughness"],
 "{plate:2/2:up}":["More than is printed on the card.","a blue number on a creature","why are the numbers blue"],
 "{plate:1/1:down}":["Less than is printed on the card.","a red number on a creature","why is the number red"],
 "{ball:2}":["","the blue ball with a number","the blue marble on a creature"],
 "{wound:1}":["Damage it has taken this turn. When the turn ends it is gone.","the red ball with a number","the red circle on a creature"],
 "{isFirstStrike}":["","the sword on a creature","the single sword"],
 "{isIndestructible}":["","the diamond on a creature","the gem on a creature"],
 "{isShadow}":["","the ghost on a creature"],
 "{isEvolve}":["","the two dots with an arrow","the growing dots"],
 "{isRegenerate}":["","the round arrow on a creature"],
 "{isMustAttack}":["It has to attack.","the exclamation mark on a creature"],
 "{isCantBlock}":["It cannot block.","the forbidden sign on a creature","the circle with a line through it"],
 "{isCantBeBlockedByPowerOrLess}":["Small creatures cannot block it.","the arrow with dots on a creature"],
 "{isStaysTapped}":["It will not stand up in its next turn.","the lock on a creature"],
 "{isGoesBack}":["It is only borrowed and goes back to its owner.","the house on a creature"],
 "{isEvoked}":["It leaves once it has done its thing.","the hourglass on a creature"],
 "{damage:2}":["So much damage gets through to you.","the red tag with a number","the red arrows with a number","the number on the arrow","red arrows with a number in front of their creatures"],
 "{damage:2:foe}":["So much damage gets through to them.","the green tag with a number"],
 "{crack}":["This creature dies in the fight.","the cracked card","the crack on a creature"],
 "{gone}":["","the arrow out of a box","the white arrow up on a creature"],
 "{perhaps}":["It may die. That depends on what is still to be chosen.","the card with a question mark"],
 "{takes:1}":["It takes so much damage and lives.","the red minus number on a creature"],
 "{tick}":["You have chosen this card.","the red circle with a tick","the check mark"],
 "{crossed}":["","the red circle with a cross","the red x"],
})
s["{snail}"]=["It came this turn and cannot attack yet. It can in your next turn.","the snail","the little snail on a creature","the orange snail"]
looks.write('draft',s,called)
