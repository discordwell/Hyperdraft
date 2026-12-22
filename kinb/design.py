"""design.py DECK N OUT SPEC : DECK with 8 cards swapped at random against the other decks as served; a row a match"""
from kinlab import *
POOL={'orchard':'greenwolf munch mossling gryphon downy doorstone halberds acornguard petal lamplighter twiglet quillkit tangle sunfort stairtree harvest secondhelping spring dew mending relight holdfast archive reliefguard'.split(),
'thieves':'alleyreaper eightlet sip bookdrop indexowl prismweasel candle_eater capelet snitch flitter undertow slipaway deepbreath workshop wake callback bargain snuff homesick lullaby lure fingers moonhouse prism pourover'.split(),
'tent':'rattle cackle sip alleyreaper sizzle emberchick windup musketeer sparkwright candle_eater firecracker temper pack bargain lure snuff homesick wake callback redtent bellows lullaby moonhouse eightlet'.split(),
'dawn':'downy emberchick gryphon musketeer halberds doorstone lamplighter reliefguard holdfast mending archive relight temper firecracker sunfort pack bellows sparkwright redtent'.split()}
def one(job):
    d,seed,spec=job; rng=random.Random(seed); foe=rng.choice([x for x in DECKS if x!=d]); mine=list(DECKS[d].cards)
    stones=[c for c in mine if c.endswith('stone') and c!='doorstone' or c.endswith('glass')]; rest=[c for c in mine if c not in stones]; rng.shuffle(rest); rest=rest[8:]
    while len(rest)+len(stones)<40:
        c=rng.choice(POOL[d])
        if rest.count(c)<4: rest.append(c)
    z=seed%2; lists=(tuple(stones+rest),tuple(DECKS[foe].cards)); st=C.new_state(BOOK,lists if z==0 else lists[::-1],seed); bots=(mk(spec,0,seed*2),mk(spec,1,seed*2+1))
    while st.winner is None and st.turn<120: C.do(st,bots[C.to_move(st)[0]](st))
    return dict(d=d,foe=foe,first=z==0,deck=collections.Counter(rest),won=st.winner==z)
if __name__=='__main__':
    d,n,out,spec=sys.argv[1:5]; n=int(n)
    with Pool(PROCS) as p, open(out,'a') as f:
        for r in p.imap_unordered(one,[(d,SEED*100000+i,spec) for i in range(n)]): f.write(json.dumps(r)+'\n'); f.flush()
    print('done')
