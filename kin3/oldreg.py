import sys,random; sys.path.insert(0,'~/wt/kin')
import importlib.util
def load(n,p):
    s=importlib.util.spec_from_file_location(n,p); m=importlib.util.module_from_spec(s); sys.modules[n]=m; s.loader.exec_module(m); return m
T=load('T','~/wt/kin/tests/table/test_kindling.py'); m=load('ob','/tmp/kin3/old_bot.py')
st = T.scene("skyfork", "gryphon", hand=["temper", "sizzle", "deepbreath", "stormglass", "pack"], bench=["bookdrop", "sizzle"], foe_bench=["quillkit", "furnace"], lights=["ember", "ember"])
st.sides[1].bench[0].hurt, st.sides[1].candles = 3, 2
print('old regular',sum(T.turn_of(m.Bot("p1", m.REGULAR, random.Random(k)), st).winner==0 for k in range(40)),'of 40')
