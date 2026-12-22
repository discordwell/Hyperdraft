import sys,io,contextlib,re; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
    from src.decks.served import ALL_DECKS
    from src.decks.deck import load_deck
names_=sorted({x.name for d in ALL_DECKS.values() for x in load_deck(ALL_CARDS,d)})
for n in names_:
    cd=ALL_CARDS[n]; T={t.name for t in cd.characteristics.types}
    if T&{"INSTANT","SORCERY"}: continue
    lines=[l for l in (cd.text or '').split('\n') if re.match(r'^(\{[^:]*:|[+−-]\d+:|0:|Waterbend.*:|Renew)',l.strip()) or 'Warp' in l or 'Cycling' in l or 'Channel' in l]
    g,me,foe=lay({"board":["Forest","Island","Plains","Swamp","Mountain"]*3+[n]},{"board":[("Llanowar Elves",{}),"Steam Vents"],"graveyard":["Shock"]})
    o=next((o for o in g.state.objects.values() if o.name==n and o.zone==ZoneType.BATTLEFIELD),None)
    if o is None: print("GONE",n); continue
    ab=[a.description for a in getattr(o.state,'activated_abilities',[])]
    acts=[a for a in g.priority_system.get_legal_actions(me) if (a.source_id or a.card_id)==o.id]
    if len(lines)!=len(ab) or any('Restless' in n for _ in [0]): print(n,'| text',len(lines),'reg',len(ab),'offered',len(acts),'|',[l[:60] for l in lines],'|',[str(a)[:60] for a in ab],[a.description[:60] for a in acts])
