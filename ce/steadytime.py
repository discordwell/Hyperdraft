import os, sys, time, random; sys.path.insert(0, os.getcwd())
from tests.table.test_match import begin, enabled
import src.engine.priority as pr, src.engine.steady as st
from contextlib import contextmanager
tot=[0,0,0.0]
@contextmanager
def steady(state):
    t=time.perf_counter()
    with st.steady(state): yield
    tot[0]+=1; tot[1]+=time.perf_counter()-t; tot[2]=max(tot[2],time.perf_counter()-t)
pr.steady=steady
m=begin("mtg",1); rng=random.Random(1); L=0;n=0
for _ in range(100):
    while m.foe_step(): pass
    if m.ended: break
    t=time.perf_counter(); e=enabled(m); L+=time.perf_counter()-t; n+=1
    m.act(rng.choice(e).id)
print("steady blocks",tot[0],"sum ms",tot[1]*1e3,"max ms",tot[2]*1e3,"| legal calls",n,"sum ms",L*1e3)
