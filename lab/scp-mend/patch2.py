p='~/lab/scp-mend/cc/search.h'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
sub("struct Spec{const Net*net=nullptr;","struct Spec{double cover=0,eager=0;const Net*net=nullptr;")
sub("static double playOn(Site&s,Rng&r,int until,const Spec&sp){int i=0,from=s.turn;for(;i<220;i++){if(s.over>=0||(s.turn>=until&&!s.run.on&&!s.nask))break;s.apply(quick(s,r,sp.p));}",
"static double covered(const Site&s){double n=0,k=0;for(int p=1;p<5;p++)if(s.cells[p].card>=0){n++;k+=s.cells[p].doors.n>0;}return n?k/n:0;}\nstatic double playOn(Site&s,Rng&r,int until,const Spec&sp,double*cov=nullptr){int i=0,from=s.turn;for(;i<220;i++){if(cov&&s.turn==from+1){*cov=covered(s);cov=nullptr;}if(s.over>=0||(s.turn>=until&&!s.run.on&&!s.nask))break;s.apply(quick(s,r,sp.p));}")
a="Rng rr(luck);double v=playOn(x,rr,until,sp);sum[i]+=side==G?v:1-v;tr[i]++;}}\n    stable_sort(ord.begin(),ord.end(),[&](int a,int b){return sum[a]/tr[a]>sum[b]/tr[b];});if(ord.size()<=2)break;ord.resize((ord.size()+1)/2);}\n  if(val)*val"
sub(a,a.replace("double v=playOn(x,rr,until,sp);","double cv=0;double v=playOn(x,rr,until,sp,side==G&&k==MAIN&&sp.cover>0?&cv:nullptr);v+=sp.cover*cv;"))
open(p,'w').write(s)
p='~/lab/scp-mend/cc/main.cpp'; s=open(p).read()
sub("static Spec spec(string s){Spec p;p.p=DEF;p.w=W0;","static Spec spec(string s){Spec p;p.p=DEF;p.w=W0;for(size_t e;(e=s.rfind('!'))!=string::npos;s=s.substr(0,e)){string q=s.substr(e+1);double v=stod(q.substr(q.find(':')+1));string k=q.substr(0,q.find(':'));if(k=='cover'+string())p.cover=v;}".replace("k=='cover'+string()",'k=="cover"')+'')
open(p,'w').write(s)
