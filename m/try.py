import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
L=lambda m:[l for l in labels(m) if not l.startswith(('Stop at','Do not stop','Keep priority'))]
B=lambda m,s='you':{k:v for k,v in m.board()[s].items() if k in('life','mana','pool','library')}
def show(m,n=''): b=m.board(); print(n,'|',b['active'],b['step'] if 'step' in b else '',b.get('ask') and b['ask']['kind'],B(m),B(m,'foe'),'\n   you',names(m,'you','creatures'),names(m,'you','others'),names(m,'you','hand'),names(m,'you','graveyard'),'foe',names(m,'foe','creatures'),names(m,'foe','graveyard'),'\n   ',L(m))
m=table({"board":["Mountain"]*5,"hand":["Burst Lightning"]},{"board":["Llanowar Elves"]}); show(m,'kicker')
m=table({"board":["Forest"]*3,"hand":["Mightform Harmonizer","Forest"]},{}); show(m,'warp')
m=table({"board":["Swamp"]*4,"hand":["Insatiable Avarice"]},{}); show(m,'spree')
m=table({"board":["Mountain"]*3,"hand":["Shock"]},{"board":["Hexing Squelcher"]}); show(m,'ward')
m=table({"board":["Forest"]*3+["Sazh's Chocobo"],"hand":["Forest","Llanowar Elves"]},{}); do(m,"Play Forest"); show(m,'landfall')
m=table({"board":["Bristly Bill, Spine Sower"]+["Forest"]*4,"hand":["Bristly Bill, Spine Sower"]},{}); do(m,"Cast Bristly"); show(m,'legend')
m=table({"board":["Forest"]*2,"hand":["Llanowar Elves","Forest"]*4+["Shock"]},{}); do(m,"End turn"); show(m,'hand 9')
m=table({"board":["Forest"]},{"library":[]}); show(m,"empty"); do(m,"End turn"); show(m,"empty2"); print(m.ended, m.over() if hasattr(m,"over") else "")
m=table({"board":["Llanowar Elves","Sentinel of the Nameless City"]},{"board":["Badgermole Cub"]}); show(m,'fight')
from src.table.match import Match
from src.table.games.mtg import MagicTable
from src.table.game import Setup
m=Match("x",Setup("mtg",("golgari_midrange_netdeck","simic_ouroboroid_netdeck"),0,"regular",1),MagicTable()); foe_moves(m); show(m,'open'); do(m,'Mulligan'); show(m,'mull1');
do(m,'Keep'); show(m,'keep')
