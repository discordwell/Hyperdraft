f='~/hands/scp.balance.md'
s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r("round 9 and still open at 5 to 6: The Concrete Saint twice locked up;","won 7 to 7 in round 11 with the third Concrete Saint locked up:")
r("round 10 and still open at 0 to 6: nothing locked up by the guards in ten rounds.","won 9 to 0 in round 13: the guards locked nothing up in thirteen rounds, with 22 money lying there at the end.")
open(f,'w').write(s)
f='$LEAD/reports/h-scp.notes.md'
s=open(f).read(); s=s.replace("- 01:50 fourth landing","- 01:30 fourth landing"); open(f,'w').write(s)
