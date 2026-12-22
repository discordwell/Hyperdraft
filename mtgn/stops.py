import sys,os,io,contextlib,collections,re
sys.path[:0]=[os.environ["TREE"]]
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, port as P, stops as S
    from src.ai.mtg.port import PORT
    from src.ai.mtg.words import item_text
    from src.ai.core.uncollected import uncollected
import gc,random
off=uncollected(); off.__enter__()
ids=list(R._decks()); n0,n1=int(sys.argv[1]),int(sys.argv[2])
ANS=re.compile(r"\b(counter|copy) target|new targets|phases? out|hexproof|indestructible|protection from|can't be countered",re.I)
EACH=re.compile(r"\b(destroy|exile|return) (all|each)|to each|each (opponent|player|creature)|all creatures|discard",re.I)
def bears(g,item,offers):
    if any(ANS.search(S._text(g,la)) for la in offers): return 'answer'
    if any(t for t in (item.chosen_targets or [])): return 'aimed'
    if EACH.search(item_text(g,item) or ''): return 'each'
    return None
C=collections.Counter(); turns=0; ex=collections.Counter(); lost=[]
for k in range(n0,n1):
    r=random.Random(k); a,b=r.sample(ids,2)
    m=R.build_match(k,a,b,R.BOTS['regular'](k,a),R.BOTS['regular'](k+7,b)); g=m.game
    gc.collect(); gc.disable(); PORT.start(g); n=0
    while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<60:
        n+=1
        act=m.bots[d.seat].decide(g,d,PORT)
        if d.kind=='respond':
            ps=g.priority_system; offers=[la for la in ps.get_legal_actions(d.seat) if P._offerable(g,la)]
            asked=S.asks(g,S.new_person(d.seat),offers)
            if asked:
                own=g.turn_manager.active_player==d.seat
                if g.stack.is_empty(): why=('own ' if own else 'foe ')+S.step_name(g)
                else:
                    top=g.stack.top(); b_=bears(g,top,offers); why='stack '+str(b_)
                    if b_ is None:
                        o=g.state.objects.get(top.source_id or top.card_id); ex[(o.name if o else '?')+' '+top.type.name]+=1
                        if act.id!='pass': lost.append((g.state.objects[top.source_id].name if top.source_id in g.state.objects else '?',act.label))
                C[why]+=1; C[why+' ACTED']+=act.id!='pass'
        elif d.kind=='main': C['main']+=0
        if not PORT.apply(g,act).ok: print('refused'); break
    turns+=g.state.turn_number
print(turns,'turns',n1-n0,'matches')
for k,v in sorted(C.items()): print(f'{k:28} {v:5} {v/turns:.2f}')
print(ex.most_common(25)); print(lost)
