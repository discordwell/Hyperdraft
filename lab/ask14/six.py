"""The six questions everybody asks, in every game: what its manual lacks of them, and what questions.json then points to."""
import json,sys,subprocess
from patch import Manual, W
def game(g):
    subprocess.run(['git','-C',str(W),'checkout','HEAD','--',f'src/wiki/{g}.py'],check=True); return Manual(g)
m=game('hearthstone')
m.add('fighting',"How do I attack?","Drag a minion onto one of theirs, or onto their hero. Each can attack once a turn, from the turn after it came. If a minion of theirs has Taunt, attack that one first.",
 "drag my minion to attack","hit their hero")
m.add('fighting',"How do I block?","You do nothing for it: in their turn they choose what each minion attacks. But a minion of yours with Taunt must be attacked first, before your hero and the others.",
 "protect my hero","defend my hero","guard my hero from attacks")
m.write()
m=game('kindling')
m.add('candles',"How do I win?","Put out their {CANDLES} candles. When a creature of theirs falls, some go out: {SMALL} for a small one, {GROWN} for a grown one, {VAST} for a vast one. One also goes out when you attack while nobody stands in front on their side.")
m.add('attacking',"How do I attack?","Drag your creature in front onto theirs. A small one attacks for free, a larger one when it holds as many lights as its attack asks for. It ends your turn, so do it last.",
 "how do i strike","make my creature fight")
m.add('bench',"How do I block?","Nobody blocks here: an attack hits the creature in front. Put one there that can take it, and let a hurt one step back to the bench.",
 "protect my creature","defend my creature")
m.write()
m=game('minecraft')
m.add('bed',"How do I win?","Strike until they have no health left. The first time they wake up in their Bed with {HEALTH} health again, unless you have broken it. The next time you have won. You also win when they have {OIL} oil.")
m.add('strikes',"How do I attack?","Drag a mob onto what it should strike in its lane. A mob of theirs on guard comes first. If there is none, it can strike their base, and what is left of the strike goes through to the player. Once a turn you can strike yourself too.",
 "how do i strike","make my mob fight","how do i fight")
m.add('mobs',"How do I block?","You do nothing for it. A mob that is not tired guards its lane, and their strikes there must hit it first. So leave one untired in each lane. Where nobody guards, walls take the hits before you do.",
 "guard my base","defend my lane","protect myself from mobs")
m.write()
m=game('scp')
m.add('game',"How does a turn go?","Draw a card, and then spend your actions: {GUARDS_ACT} as the guards, {THIEVES_ACT} as the thieves. The guards lay cards in cells, put doors before them, and heat a monster until they can lock it up. The thieves break in. Both can play a card, draw one, or gain {GAIN} money.")
m.add('break-in',"How do I attack?","As the thieves you break in: drag a match onto a cell with a card in it, or onto the office. That is one action. The guards never attack.",
 "how do i break in","how do i steal","start a break in","get into a cell")
m.add('break-in',"How do I block?","As the guards you stop thieves with doors. Drag a door before a cell. When they stand before it, you may pay its price, and it closes. The thieves are never attacked.",
 "how do i stop the thieves","protect my cells","defend a cell","keep thieves out")
m.write()
m=game('cats')
m.add('round',"Can my cats attack?","No, and nobody is hurt here. Play a cat for a place, and they answer with one. The bigger number wins, and the winner takes both cats home.",
 "why cant my cat fight","can cats hurt each other")
m.add('round',"How do I block?","There is nothing to block: nobody attacks your house. To keep a place from them, win the round that is played for it. You need not win it if two more cats at their bowl make them sick.",
 "protect my cats","defend my house")
m.write()
m=game('clankers')
m.add('end',"How do I win?","Bring their workshop from {WORKSHOP} to nothing. Send your robots to attack: what nobody stops comes off it.")
m.write()
m=game('finance')
m.add('start',"How do I win?","Bring their Capital from {CAPITAL} to {ZERO}. Attack with your Traders: what nobody blocks comes off it. Their own Debts cost them Capital too, and yours cost you.")
m.write()
m=game('yugioh')
m.add('monsters',"Why can’t I play this card?","You have summoned a monster already this turn, or this one is too strong to come without giving up others. Or a spell has nothing to do now. A trap is laid face-down first, and works from the next turn on.")
m.sub(', "how do i defend"),', '),')
m.write()
