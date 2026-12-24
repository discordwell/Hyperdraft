import json
import ways2_lib as L
from patch import Manual, W
m=Manual('depths'); m.sub('"the big boat with the number"','"my flagship"'); m.also("Why did my shot do less damage?","it says 3 damage but did only 1"); m.write()
m=Manual('hearthstone'); m.also("When does a card get cheaper?","how did he get out a 10 mana dragon on turn 6"); m.write()
p=W/'src/wiki/hints/minecraft.json'; s=p.read_text(); assert s.count('do i have to break the bed')==1; s=s.replace("The Bed. While it stands they wake up with all their health again when you bring them down.","The Bed. While it stands, they only wake up with all their health again the first time you bring them down."); h=json.loads(s)
for a in h['asks']: a['also']=[x for x in a.get('also',[]) if x!='do i have to break the bed']
p.write_text(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
f=W/'tests/wiki/asked/hearthstone.json'; d=json.loads(f.read_text()); d.setdefault("Why do they have more mana than I?",[]).append("druid has way more mana than me")
f.write_text('{\n'+',\n'.join(f" {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}" for k,v in sorted(d.items()))+'\n}\n')
