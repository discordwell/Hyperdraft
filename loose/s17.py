exec(open('~/lab/printed-1/sc.py').read())
S=lambda n:L(n,"Swamp")
G=S(5)+L(5)
scene("Sheriff on animated lands", {"hand":["Badgermole Cub","Shoot the Sheriff"],"board":["Restless Cottage","Soulstone Sanctuary"]+G},{},["~Cast Badgermole","~Choose your Forest (5","~Restless Cottage:","Soulstone Sanctuary:"])
scene("Hex blight", {"hand":["Requiting Hex"],"board":["Demon Wall","Llanowar Elves"]+S(3)},{"board":["Llanowar Elves","Badgermole Cub"]},["blight 1) on their Badger","Choose your Demon"])
scene("Hex target gone", {"hand":["Requiting Hex"],"board":["Demon Wall"]+S(3)},{"board":["Llanowar Elves","Badgermole Cub"]+S(2),"hand":["Shoot the Sheriff"]},["blight 1) on their Badger"],bot=["Shoot the Sheriff on their Badger"])
scene("Sanctuary + Annex demon", {"hand":["Unholy Annex"],"board":["Soulstone Sanctuary"]+S(8)},{},["~Cast Unholy","~Soulstone Sanctuary:","End turn"])
class AtEnd(Passer):
    def decide(self, game, d, port):
        if d.kind=="respond" and self.wants:
            print("   foe may answer at", port.prompt(d) if hasattr(port,'prompt') else getattr(d,'segment',None), game.turn_manager.turn_state.step if hasattr(game.turn_manager.turn_state,'step') else '', [getattr(i,'source_id',None) and game.state.objects[i.source_id].name for i in game.stack.items])
            if not any(game.state.objects[i.source_id].name=="Unholy Annex" and not getattr(i,'card_id',None) for i in game.stack.items): return next(a for a in port.legal(game,d) if a.id=="pass")
        return super().decide(game,d,port)
scene("Annex: Demon killed with the trigger waiting", {"hand":["Unholy Annex"],"board":["Demon Wall"]+S(3)},{"hand":["Shoot the Sheriff"],"board":S(2)},["~Cast Unholy","End turn"],bot=lambda:AtEnd(["Shoot the Sheriff on your Demon"]))
