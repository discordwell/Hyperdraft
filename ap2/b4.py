from real import *
J=["Island"]*3+["Mountain"]*3+["Plains"]*3
r=Laid(dict(hand=["Jeskai Revelation"],board=J+["Demon Wall","Swamp"]),dict(board=["Forest"]),quiet=True)
r.do("Cast Jeskai Revelation on your Demon Wall and your Demon Wall"); print([ (o.zone.name,o.state.damage) for o in r.st.objects.values() if o.name=="Demon Wall"]); r.show(False)
