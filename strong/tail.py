"""tail.py RECORD N [WIDTH]   the last N messages of a match, long lines cut, the list of moves left out"""
import json,re,sys
out=[]
for l in open(sys.argv[1]):
    try: d=json.loads(l)
    except: continue
    if d.get('type') not in('assistant','user'): continue
    c=d['message']['content']
    for p in c if isinstance(c,list) else []:
        if p['type']=='tool_use': out.append('CALL '+p['name'].split('__')[-1]+' '+json.dumps(p['input']))
        elif p['type']=='tool_result':
            r=p['content']; out.append('BACK '+(r if isinstance(r,str) else '\n'.join(x.get('text','') for x in r)))
        elif p['type']=='text': out.append('SAID '+p['text'])
w=int(sys.argv[3]) if len(sys.argv)>3 else 260
print('\n-----\n'.join('\n'.join(l[:w] for l in x.splitlines() if not re.match(r'^[a-z]+(:[^ ]+)*  ',l)) for x in out[-int(sys.argv[2]):]))
