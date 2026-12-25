import sys; src=open('/tmp/cframe/plant.py').read().split("WHERE='4'"); exec(src[0])
YB=['tests/table/test_yugioh_bots.py','tests/table/test_mtg.py']
F.update({
'p7b':("22 whoever waits at the end of a bot's turn waits 25 seconds (told before it is saved, nobody told after)",'src/server/routes/table.py','                await self.save()\n                self.tell()\n        finally:  # whatever happened, nobody goes on waiting\n            asyncio.get_running_loop().call_soon(self.tell)','                self.tell()\n                await self.save()\n        finally:\n            pass',[Wt,O]),
'p15b':(*F['p15_turned'][:4],[V]),
'p13b':('24 the last trick of a lost match is warned of too','src/table/match.py','return self.ahead(move_ids, seat)["lost"] and any(','return self.ahead(move_ids, seat)["lost"] or any(() for _ in ()) and any(',[Wt]),
'p19_code':('22 the link to watch opens the seat of the AI: its code is shown after it sat down','src/table/guest.py','None if self.name else self.code','self.code',[O,V]),
'g4b':('22 "is thinking" for ever: the look that ends while it is our move is followed by none',T+'useTable.ts','          else timer = setTimeout(next, RETRY_MS);\n        })','        })',P('line')),
'g17_meant':('24 with a mouse the card with the raised edge is taken, not the one whose place lies under the pointer',T+'play.tsx','const target = inHand && !hit.closest(OWN) ? meantOf(inHand, e.clientX) : hit;','const target = hit;',P('spends','hands')),
})
exec("WHERE='4'"+src[1])
