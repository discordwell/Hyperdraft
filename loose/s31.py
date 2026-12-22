exec(open('~/lab/printed-1/sc.py').read())
scene("Harvester cast then", {"board":L(9,"Swamp"),"hand":["Harvester of Misery"]},{"board":["Ouroboroid"]},["Cast Harvester"])
scene("Regent cast, coil from play", {"board":L(10,"Island"),"hand":["Marang River Regent"],"library":["Negate"]*9},{},["~Cast Marang River Regent","Marang River Regent: Coil"])
