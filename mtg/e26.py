import re
R='~/wt/mtg/src/cards/'
def sub(f, pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('foundations.py',[('''        if CardType.CREATURE in obj.characteristics.types:
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': obj_id},
            ))
    return events


# --- AETHERIZE ---''','''        if is_creature(obj, state):
            events.append(Event(
                type=EventType.OBJECT_DESTROYED,
                payload={'object_id': obj_id},
            ))
    return events


# --- AETHERIZE ---''')])
sub('the_big_score.py',[('''o.id != obj.id and CardType.CREATURE in o.characteristics.types]''','''o.id != obj.id and is_creature(o, st)]''')])
sub('tarkir_dragonstorm.py',[('''        mine = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.controller == obj.controller
                and CardType.CREATURE in o.characteristics.types]
        x = len(mine)''','''        mine = [o for o in st.objects.values() if o.zone == ZoneType.BATTLEFIELD and o.controller == obj.controller
                and is_creature(o, st)]
        x = len(mine)''')])
sub('outlaws_thunder_junction.py',[('''                and CardType.CREATURE in c.characteristics.types and c.state.counters.get('+1/+1', 0) > 0]''','''                and c.state.counters.get('+1/+1', 0) > 0 and is_creature(c, st)]''')])
for f in "lorwyn_eclipsed edge_of_eternities murders_karlov_manor avatar_tla final_fantasy bloomburrow foundations the_big_score tarkir_dragonstorm outlaws_thunder_junction".split():
    p=R+f+'.py'; s=open(p).read()
    top=s[:s.index('\ndef ')]
    need=[n for n in('get_types','is_creature') if re.search(r'\b%s\('%n,s)]
    have=re.findall(r'^from src\.engine(?:\.\w+)? import [^(\n]*$|^from src\.engine(?:\.\w+)? import \([^)]*\)',top,flags=re.M)
    miss=[n for n in need if not any(re.search(r'\b%s\b'%n,h) for h in have)]
    print(f,miss,len(have))
    if miss:
        h=have[0]; s=s.replace(h,h+'\nfrom src.engine.queries import '+', '.join(miss),1); open(p,'w').write(s)
