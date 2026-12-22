exec(open('~/lab/printed-1/sc.py').read())
class OnTrigger(Passer):
    def decide(self, game, d, port):
        if d.kind=="respond" and not game.stack.items and self.wants:
            return next(a for a in port.legal(game,d) if a.id=="pass")
        return super().decide(game,d,port)
m=scene("Ouro 4/6 killed with trigger on the stack", {"board":[("Ouroboroid",{"counters":{"+1/+1":3}}),"Llanowar Elves"]+L(2)},{"hand":["Shoot the Sheriff"],"board":L(2,"Swamp")},[bd],bot=lambda:OnTrigger(["Shoot the Sheriff on your Ouro"]))
