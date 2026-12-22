"""varq.py secs "dict(...)" : one rule variant, both quick sides evolved, then the table"""
from rules import *
v=eval(sys.argv[2]); setup(v)
gp,tp=json.load(open('~/scp-lab/e1.json'))
gp={a:(gp[a]+Q.GUARD[a])/2 for a in Q.GUARD}; tp={a:(tp[a]+Q.THIEF[a])/2 for a in Q.THIEF}
gp,tp,k=evolve(float(sys.argv[1]),7,gp,tp)
print('=====',v,k,'rounds'); table(gp,tp,n=30)
if len(sys.argv)>3: json.dump([gp,tp],open(sys.argv[3],'w'))
