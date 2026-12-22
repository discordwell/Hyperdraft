exec(open("~/lab/look20/door.py").read().split("async def person_step")[0])
from src.cards.depths.fleets import cards as K
def put(sea,side,card,depth):
    s=sea.sides[side]
    for z in (s.library,s.hand):
        for h in z:
            if h.card is card:
                z.remove(h); s.contacts+=1
                b=sea.boats[h.id]=C.Boat(h.id,card,side,depth,s.contacts,sea.turn); b.fresh=False; b.loaded=True; return b
async def main():
    async with guests.running():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,raise_app_exceptions=False),base_url="http://t") as c:
          for seed in range(12):
            # the guest is wolfpack, the other side Silent Hunter: one mine and the decoy lie dark, the second mine is in the wreck
            seated=await table.seat(table.Open(game="depths",level="regular",guest="foe",seed=seed,deck="silent",foe_deck="wolfpack"))
            m=seated.match; sea=m._game.sea; me=SIDE[m.guest]; foe=1-me
            if m.mover!=m.guest: continue
            s=sea.sides[foe]
            for z in (s.library,s.hand):
                for h in z:
                    if h.card is K.MAGNETIC_MINE: s.wreck.append(h); z.remove(h); break
                else: continue
                break
            put(sea,foe,K.MAGNETIC_MINE,1); put(sea,foe,K.RUBBER_DECOY,2)
            a=put(sea,me,K.WOLF_CUB,1); b=put(sea,me,K.SEA_SCOUT,2)
            for x in (a,b): x.known=True
            m._listed=m._list(); m._publish(); await seated.save()
            print(seed,"shapes",[(q.card.name,q.depth) for q in T.shapes_of(sea,foe)],a.card.hull,b.card.hull)
            code=seated.guest.guest.code
            for tool,args in (("try_moves",{"moves":["end"]}),("look",{}),("think",{"lines":[["end"]]})):
                d,x=await call(c,tool,code=code,**args); print("  ",tool,d,ascii(x[:260]))
            look=next((q for q in m.legal(m.guest) if q.kind=="look" and not q.disabled_reason),None)
            if look: d,x=await call(c,"try_moves",code=code,moves=[look.id]); print("  LOOK",look.label,"\n",x[:900])
asyncio.run(asyncio.wait_for(main(),57))
