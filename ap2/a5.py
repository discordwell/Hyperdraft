from real import *
L=["Plains"]*3+["Island"]*5
r=Laid(dict(hand=["Three Steps Ahead"],board=L+["Demon Wall"]),dict(board=["Demon Wall"]),quiet=True)
n=len(r.st.event_log); r.do("Cast Three Steps Ahead on your Demon Wall: Create")
for e in r.st.event_log[-12:]: print(e.type.name, {k:(v if not hasattr(v,'__dict__') else type(v).__name__) for k,v in e.payload.items()})
print([s.label for s in r.m.steps[-3:]])
