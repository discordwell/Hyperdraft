import sys,json,asyncio; sys.path.insert(0,'.'); sys.path.insert(0,'/tmp/m')
import laid
from src.server.routes import table as T
F=json.load(open('/tmp/m/bl.json'))
async def main():
    i=await laid.laid(F); m=T._seated[i].match
    print(m.now.mover==m.you, len(m.steps)); a=next(x for x in m.legal() if x.id=='pass'); print(m.act(a.id))
    for _ in range(12):
        if m.now.mover==m.you: break
        d=m.rules.port.decision(m.game); print(d.kind, m.game.turn_manager.phase, m.foe_step(), m.faults[-1:] )
    print(m.now.mover==m.you, len(m.steps), m.steps[-1].board['step'], [s.kind for s in m.steps])
asyncio.run(main())
