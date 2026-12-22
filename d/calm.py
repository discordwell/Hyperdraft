import sys; sys.path.insert(0,'/tmp/d'); from adv import *
seed=int(sys.argv[1]); turn=int(sys.argv[2]); kind=sys.argv[3] if len(sys.argv)>3 else 'calm'; deck=sys.argv[4].split(',') if len(sys.argv)>4 else None
d=post('/api/table',{'game':'draft','level':'regular','seed':seed,**({'deck':deck[0],'foe_deck':deck[1]} if deck else {})})
def ok(p):
    b=p['steps'][-1]['board']
    if b['turn']<turn: return False
    if kind=='calm': return p['ask']=='main' and b['combat'] is None
    if kind=='attack': return b['combat'] and b['combat']['by']=='you' and len(b['combat']['lanes'])>1
    if kind=='block': return p['ask']=='block'
    if kind=='blocked': return p['ask']=='block' and any(l['blockers'] for l in b['combat']['lanes'])
    if kind=='stack': return len(b['stack'])>0 and p['ask']!='choice'
    return p['ask']==kind
p=until(d['id'],ok,400); print(d['id'],p['last'],p['ask'],bool(p['over']))
