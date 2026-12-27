p='rounds.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("if (key === 'pomf' && paid) return","if (key === 'pomf' && cat === best) return")
r("(round, here, was?.side !== here.side)","(round, here, cat !== best && was?.side !== here.side)")
r("return most.cat === best ? tells(most) : `${lay}, and ${name(most.cat)} ${most.does}`;","return most.cat !== best ? `${lay}, and ${name(most.cat)} ${most.does}` : /^(won|you|they)\\b/.test(most.does!) ? tells(most) : `${over}, and ${most.does}`;")
open(p,'w').write(s)
