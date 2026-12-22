from real import *
def has(r,n): 
    c=[v for v in r.m.board()["cards"].values() if v["name"]==n]; return [("T" if x.get("tapped") else "U") for x in c]
print("--- entering tapped or not")
for land,board in (("Agna Qel'a",["Steam Vents"]),("Agna Qel'a",["Mountain"]),("Mistrise Village",["Island"]),("Mistrise Village",["Steam Vents"]),("Mistrise Village",["Mountain"]),
      ("Spirebluff Canal",["Island"]*2),("Spirebluff Canal",["Island"]*3),("Meticulous Archive",["Island"]),("Elegant Parlor",["Island"]),("Thundering Falls",["Island"]),("Restless Anchorage",[]),("Floodfarm Verge",[]),("Riverpyre Verge",[]),("Sunbillow Verge",[]),("Demolition Field",[])):
    r=Laid(dict(hand=[land],board=board),dict(board=[]),quiet=True); r.do("Play "+land); a=r.m.board()["ask"]
    print(land,board[:1],len(board),has(r,land),a["kind"],a["prompt"],r.labels()[:3], r.m.board()["you"]["mana"])
print("--- Verges' second colour")
for v,on,cards in (("Floodfarm Verge","Plains",["No More Lies"]),("Floodfarm Verge","Island",[]),("Floodfarm Verge","Hallowed Fountain",[]),("Floodfarm Verge","Mountain",[]),("Riverpyre Verge","Island",[]),("Riverpyre Verge","Mountain",[]),("Riverpyre Verge","Steam Vents",[]),("Riverpyre Verge","Plains",[]),("Sunbillow Verge","Plains",[]),("Sunbillow Verge","Mountain",[]),("Sunbillow Verge","Island",[])):
    r=Laid(dict(hand=["Spell Snare"],board=[v,on]),dict(board=[]),quiet=True); print(v,on,r.m.board()["you"]["mana"], [a.label for a in r.m.legal() if a.kind=="mana"])
