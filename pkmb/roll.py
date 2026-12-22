import sys,time,random; sys.path.insert(0,'.')
from src.ai.pokemon import registry, think
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.port import PORT
from src.engine import pokemon_core as C
P=Policy(); pairs=[("Charizard","Gardevoir"),("Miraidon","Chien-Pao"),("Dragapult","Festival")]
def run(moves_of):
    n=0;t=time.process_time()
    for s in range(12):
        a,b=pairs[s%3]; g=registry.build_match(s+5,a,b,lambda s:None,lambda s:None).game
        while not g.over and g.turn<60:
            m=moves_of(g); n+=1; C.make(g, m[0] if len(m)==1 else P.best(g,C.mover(g),m))
    t=time.process_time()-t; print(n,round(t,2),'s',round(1e6*t/n),'us a move')
for _ in range(2): run(PORT.moves); run(think.options)
import cProfile,pstats
p=cProfile.Profile(); p.enable(); run(think.options); p.disable(); pstats.Stats(p).sort_stats('tottime').print_stats(14)
