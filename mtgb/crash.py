import sys,os,traceback
src=open('/tmp/mtgb/arena.py').read()
src=src.replace("import traceback; traceback.print_exc();","import traceback; tb=e.__traceback__\n        while tb.tb_next: tb=tb.tb_next\n        L=tb.tb_frame.f_locals; g2=L['game']; bad=str(e).strip(chr(39)); o=g2.state.objects[bad]; print(bad,[(g2.state.objects[a].name,g2.state.objects[a].zone.name,str(getattr(__import__('src.engine.queries',fromlist=['x']),'get_types')(g2.state.objects[a],g2.state)),g2.state.objects[a].state.counters,g2.state.objects[a].controller) for a,_ in L['declared']],o.name,o.zone,o.controller,o.characteristics.types,g2.turn_manager.step,L['declared'],[ (u.id) for u in L['snapshot'].units], [ (x.type,x.payload) for x in []], o.state.damage, 0); ")
src=src.replace("for k in range(games):","for k in [1]:")
sys.path.insert(0,'/tmp/mtgb')
exec(compile(src,'arena','exec'))
