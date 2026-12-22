exec(open('~/lab/printed-1/sc.py').read())
S=lambda n:L(n,"Swamp")
class After(Passer):
    """Acts only once something waits on the stack (n = how many of its chances it lets go by)."""
    def decide(self, game, d, port):
        if d.kind=="respond" and not game.stack.items: return next(a for a in port.legal(game,d) if a.id=="pass")
        return super().decide(game,d,port)
class OnAbility(Passer):
    def decide(self, game, d, port):
        if d.kind=="respond" and (not game.stack.items or getattr(game.stack.items[-1],'card_id',None)): return next(a for a in port.legal(game,d) if a.id=="pass")
        return super().decide(game,d,port)
bat={"hand":["Deep-Cavern Bat"],"board":S(2)}
scene("Bat killed after: returns", bat, {"hand":["Ouroboroid","Forest","Bitter Triumph","Swamp"],"board":S(2)},["Cast Deep","Choose their Ouroboroid","End turn"],bot=["Bitter Triumph on your Deep","pay 3"])
scene("Bat killed in answer to its trigger", bat, {"hand":["Ouroboroid","Forest","Bitter Triumph","Swamp"],"board":S(2)},["Cast Deep"],bot=lambda:OnAbility(["Bitter Triumph on your Deep","pay 3"]))
scene("Bat exiles, The End on Bat", bat, {"hand":["Ouroboroid","The End","Swamp"],"board":S(4)},["Cast Deep","Choose their Ouroboroid","End turn"],bot=["The End on your Deep"])
scene("Bat exiles, Harvester", bat, {"hand":["Ouroboroid","Harvester of Misery","Swamp"],"board":S(5)},["Cast Deep","Choose their Ouroboroid","End turn"],bot=["Cast Harvester"])
scene("Bat blocks and dies", bat, {"hand":["Ouroboroid"],"board":S(5)+["Llanowar Elves"]},["Cast Deep","Choose their Ouroboroid","End turn","blocks"],bot=["Attack"])
scene("Bat lands only", bat, {"hand":["Forest","Forest"]},["Cast Deep"])
scene("Duress", {"hand":["Duress"],"board":S(2)}, {"hand":["Forest","Negate","Ouroboroid","Unholy Annex"]},["Cast Duress","Choose their Negate"])
scene("Duress nothing", {"hand":["Duress"],"board":S(2)}, {"hand":["Forest","Ouroboroid"]},["Cast Duress"])
scene("Duress no hand", {"hand":["Duress"],"board":S(2)}, {},[bd])
