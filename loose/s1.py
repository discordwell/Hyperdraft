exec(open('~/lab/printed-1/sc.py').read())
m=scene("Fecund Greenshell with Sapling Nursery landfall tokens", {"hand":["Forest"],"board":["Fecund Greenshell","Sapling Nursery"]+L(4),"library":["Swamp","Plains","Forest","Llanowar Elves"]*3},{},["Play Forest"])
print([x for x in dir(m) if not x.startswith('_')]); print(list(m.board().keys()), list(m.board()["you"].keys())); 
c=list(m.board()["cards"].values())[0]; print(c)
