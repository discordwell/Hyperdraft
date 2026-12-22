import sys,time,random; sys.path.insert(0,'.')
from src.ai.draft import bot, player
from src.engine import draft_core as D
import json
tot=[0,0]
o=bot.Mind.plan
def plan(self):
    t=time.perf_counter(); r=o(self); tot[0]+=self.nodes; tot[1]+=time.perf_counter()-t; print(self.level['nodes'],self.nodes, round(time.perf_counter()-t,3), end=' | '); return r
bot.Mind.plan=plan
r=json.loads(open('/tmp/pd-test/9001.jsonl').readlines()[9])
dice=random.Random('9002 3'); dice.getrandbits(31)
g=D.new_game([tuple(x) for x in r['lists']], r['seed'])
ps=[player.Player(s,'hard',dice) for s in (0,1)]
t=time.perf_counter()
while g.over is None:
    g.log=[]; D.apply(g, ps[g.ask.seat].move(g))
print(); print(g.turn, time.perf_counter()-t, tot, D.__file__)
