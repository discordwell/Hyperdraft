import sys; sys.path.insert(0,'/tmp/d'); from adv import *
p=get(f"/api/table/{sys.argv[1]}?since={sys.argv[2]}")
for s in p['steps']: print(s['n'],s['by'],s['kind'],s['label'],'| src',s['source'],'tg',s['targets'],'beats',len(s['beats']),'stack',[(i.get('id'),i.get('card'),i.get('targets')) for i in s['board']['stack']])
