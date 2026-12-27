p='~/lab/scp-mend/cc/search.h'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
sub("if(cov&&s.turn>mine){*cov=covered(s);cov=nullptr;}","if(cov&&s.turn>mine){cv=sp.cover*covered(s);cov=nullptr;}")
sub("{int i=0,from=s.turn;for(;i<220;i++){if(cov","{double cv=0;int i=0,from=s.turn;for(;i<220;i++){if(cov")
sub("return s.over==G?1-late:late;}return sp.net?netChance(s,*sp.net):chance(s,sp.w);}","return s.over==G?1-late:late;}double z=sp.net?netChance(s,*sp.net):chance(s,sp.w);return z+cv*(1-z);}")
sub("v+=sp.cover*cv;","")
open(p,'w').write(s)
p='~/wt/scp/src/ai/scp/bot.py'; s=open(p).read()
sub('''``care`` is
    added for the doors that stand when turn ``mine`` is over."""''','''The doors
    that stand when turn ``mine`` is over bring an open match nearer to won by ``care``."""''')
sub("pick, start, extra = quick.pick, s.turn, 0.0","pick, start, safer = quick.pick, s.turn, 0.0")
sub("            extra, care = care * behind_doors(s), 0.0","            safer, care = care * behind_doors(s), 0.0")
sub("return extra + (1 - late if s.over[0] == GUARDS else late)","return 1 - late if s.over[0] == GUARDS else late")
sub("    return extra + value.guards_chance(s)\n","    chance = value.guards_chance(s)\n    return chance + safer * (1 - chance)\n")
open(p,'w').write(s)
