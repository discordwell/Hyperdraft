exec(open('~/lab/printed-1/sc.py').read())
m=scene("tunnel", {"board":["Escape Tunnel","Llanowar Elves","Demon Wall"]},{"board":["Demon Wall"]},["Escape Tunnel on your Llan","Attack them with Llan","Declare"],bot=Hard)
print([s.label for s in m.steps])
