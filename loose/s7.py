exec(open('~/lab/printed-1/sc.py').read())
class OnTrigger(Passer):
    def decide(self, game, d, port):
        if d.kind=="respond" and not game.stack.items and self.wants:
            return next(a for a in port.legal(game,d) if a.id=="pass")
        return super().decide(game,d,port)
scene("Ouro 4/6 killed with trigger on the stack", {"board":[("Ouroboroid",{"counters":{"+1/+1":3}}),"Llanowar Elves"]+L(2)},{"hand":["Shoot the Sheriff"],"board":L(2,"Swamp")},["Go to combat"],bot=lambda:OnTrigger(["Shoot the Sheriff on your Ouro"]))
scene("Ouro 4/6 alive", {"board":[("Ouroboroid",{"counters":{"+1/+1":3}}),"Llanowar Elves"]+L(2)},{},["Go to combat"])
scene("Two Ouro", {"board":["Ouroboroid","Ouroboroid"]+L(2)},{"board":["Llanowar Elves"]},[bd,"Go to combat"])
scene("Pollinator alone", {"hand":["Llanowar Elves"],"board":["Gene Pollinator"]},{},[bd])
scene("Pollinator + tapped land", {"hand":["Llanowar Elves"],"board":["Gene Pollinator","Ouroboroid",("Forest",{"tapped":True})]},{},["Cast Llanowar"])
scene("Pollinator + land + creature", {"hand":["Ouroboroid"],"board":["Gene Pollinator","Ouroboroid","Forest","Forest","Forest"]},{},["Cast Ouro"])
scene("Pollinator tap by hand", {"hand":["Ouroboroid"],"board":["Gene Pollinator","Ouroboroid","Forest","Forest"]},{},["Tap Gene Pollinator for U"])
scene("Pollinator sick", {"hand":["Llanowar Elves"],"board":[("Gene Pollinator",{"sick":True}),("Llanowar Elves",{"sick":True})]},{},[bd])
