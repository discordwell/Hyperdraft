"""names2.py: names of the cards into those ways of a general question that speak of a card of that kind; e -> e1"""
import json,re,sys,os
from lab import ALL
from names import toks,STOP
L=os.path.expanduser('~/lab/ask18')
HEADS={ # what a kind is called in the questions: word -> pattern of card kinds
 'finance':{'trader':'Trader','animal':'Trader','guy':'Trader','order':'rder','fixture':'Fixture','gear':'Gear'},
 'hearthstone':{'minion':'Minion','guy':'Minion','spell':'Spell','trap':'Trap','weapon':'Weapon','creature':'Minion'},
 'kindling':{'creature':'Small|Grown|Vast','charm':'Charm','place':'Place','guy':'Small|Grown|Vast'},
 'minecraft':{'mob':'Monster|Folk','monster':'Monster','folk':'Folk','building':'Building','guy':'Monster|Folk','event':'Event'},
 'mtg':{'creature':'Creature','guy':'Creature','land':'Land','spell':'Instant|Sorcery','enchantment':'Enchantment'},
 'draft':{'creature':'Creature','guy':'Creature','spell':'Instant|Sorcery','enchantment':'Enchantment','equipment':'Equipment'},
 'pokemon':{'pokemon':'Basic|Stage','pokémon':'Basic|Stage','supporter':'Supporter','item':'Item','stadium':'Stadium','tool':'Tool','trainer':'Supporter|Item|Tool','guy':'Basic|Stage'},
 'scp':{'monster':'Monster','door':'Door','crew':'Crew','guy':'Crew','leader':'Leader'},
 'yugioh':{'monster':'Level','guy':'Level','spell':'pell','trap':'rap'},
 'depths':{'boat':'Boat','ship':'Boat','submarine':'Boat','sub':'Boat','flagship':'Flagship','order':'rder'},
 'cats':{'cat':'Cat','head':'Head'},
 'clankers':{'robot':'Chassis','guy':'Chassis','part':'Weapon|Armour|Gadget','gun':'Weapon','program':'Program','machine':'Machine','drone':'drone'},
}
def make(g, ways=2, suffix='x'):
    e=json.load(open(f'{L}/e/{g}.json'))
    gen=[a for a in e['asks'] if a['on'][0]=='u']
    used={t for a in gen for s in (a['q'],*a.get('also',[])) for t in toks(s)}|{t for w in e['words'] for s in (w['name'],*w.get('asks',[])) for t in toks(s)}
    def names(pat):
        out=[]
        for c in e['cards']:
            if re.search(pat,c['kind']):
                for t in toks(c['name']):
                    if t not in used and t not in STOP and len(t)>2 and t not in out and not any(t.startswith(u) and len(u)>1 for u in used): out.append(t)
        return out
    N={h:names(p) for h,p in HEADS[g].items()}; N['card']=names('')
    n=size=0
    for a in gen:
        fit=sorted((s for s in a.get('also',[]) if any(re.search(rf'\b{h}s?\b',s.lower()) for h in N)),key=lambda s:len(toks(s)))
        # the most usual wording first: with the most words shared with the question
        q=set(toks(a['q']))
        fit.sort(key=lambda s:-len([t for t in set(toks(s)) if t not in STOP]))
        if not fit and any(re.search(rf'\b{h}s?\b',a['q'].lower()) for h in N): fit=[a['q']]; a.setdefault('also',[]).append(a['q'])
        for s in fit[:ways]:
            hs=[h for h in N if re.search(rf'\b{h}s?\b',s.lower())]
            more=list(dict.fromkeys(t for h in hs for t in N[h]))
            a['also'].append(s+' '+' '.join(t+suffix for t in more)); n+=1; size+=len(more)
    json.dump(e,open(f'{L}/e1/{g}.json','w'))
    return n,size
if __name__=='__main__':
    ways=int(sys.argv[1]); suffix=sys.argv[2] if len(sys.argv)>2 else ''
    for g in ALL: print(g,make(g,ways,suffix),end=' ')
    print()
