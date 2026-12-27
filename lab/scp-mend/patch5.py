p='~/lab/scp-mend/cc/search.h'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
sub("const Spec&sp,double*cov=nullptr){","const Spec&sp,double*cov=nullptr,int mine=0){")
sub("if(cov&&s.turn==from+1)","if(cov&&s.turn>mine)")
sub("sp.cover>0?&cv:nullptr)","sp.cover>0?&cv:nullptr,s.turn)")
open(p,'w').write(s)
p='~/wt/scp/src/ai/scp/bot.py'; s=open(p).read()
sub('''def play_on(s: Site, r: random.Random, until: int) -> float:
    """The guards' chance after the quick player has played both sides up to the start of turn ``until``. A win soon is
    worth a little more than the same win later, or a bot with the match in hand would put it off for ever."""
    pick, start = quick.pick, s.turn
    for step in range(MOST_STEPS):
        if s.over is not None:
            late = min(.1, .01 * (s.turn - start) + .001 * step)
            return 1 - late if s.over[0] == GUARDS else late
''','''def behind_doors(s: Site) -> float:
    """The share of the laid cards that have a door before them."""
    laid = s.laid()
    return sum(bool(s.cells[p].doors) for p in laid) / len(laid) if laid else 0.0


def play_on(s: Site, r: random.Random, until: int, care: float = 0.0, mine: int = 0) -> float:
    """The guards' chance after the quick player has played both sides up to the start of turn ``until``. A win soon is
    worth a little more than the same win later, or a bot with the match in hand would put it off for ever. ``care`` is
    added for the doors that stand when turn ``mine`` is over."""
    pick, start, extra = quick.pick, s.turn, 0.0
    for step in range(MOST_STEPS):
        if care and s.turn > mine:
            extra, care = care * behind_doors(s), 0.0
        if s.over is not None:
            late = min(.1, .01 * (s.turn - start) + .001 * step)
            return extra + (1 - late if s.over[0] == GUARDS else late)
''')
sub("    return value.guards_chance(s)\n","    return extra + value.guards_chance(s)\n")
sub('''    order = left[:]
    start,''','''    care = budget.care if seat == GUARDS and s.to_move()[1] == "main" else 0.0
    order = left[:]
    start,''')
sub("v = play_on(w, random.Random(luck), until)","v = play_on(w, random.Random(luck), until, care, s.turn)")
open(p,'w').write(s)
