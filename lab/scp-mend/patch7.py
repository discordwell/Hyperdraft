D='~/lab/scp-mend/cc/'
p=D+'quick.h'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
sub("P(bnear,0)","P(bnear,0)P(bites,0)")
sub("int money=0,cards=0;};","int money=0,cards=0,heat=0;};")
sub("if(k<b.k)b={k,true,{TAKE},0,0};}}","if(k<b.k)b={k,true,{TAKE},0,0,n};}}")
sub("double ch=pl==0?o.share:belief(s,pl,p,o),cost=0,ok=1;int money=0,cards=0,","double ch=pl==0?o.share:belief(s,pl,p,o),cost=0,ok=1;int money=0,cards=0,hot=0,")
sub("cost+=w.k;money+=w.money;cards+=w.cards;","cost+=w.k;money+=w.money;cards+=w.cards;if(p.bites&&w.heat){hot+=w.heat;cost-=w.heat*p.card*(1-ch);}")
sub("inside(s,pl,p,ch,o.worth,cards,0,called)-cost;","inside(s,pl,p,ch,o.worth,cards,hot,called)-cost;")
sub("double rest=0;for(int i=u.at+1;i<u.path.n;i++)if(s.shut>>u.path.a[i]&1)rest+=min(8.0,wayCost(s,u.path.a[i],u.place,p,ch).k);",
"double rest=0;int hot=0;auto warm=[&](const Way_&z){if(!p.bites||!z.heat)return 0.0;hot+=z.heat;return z.heat*p.card*(1-ch);};rest-=warm(w);for(int i=u.at+1;i<u.path.n;i++)if(s.shut>>u.path.a[i]&1){Way_ z=wayCost(s,u.path.a[i],u.place,p,ch);rest+=min(8.0,z.k)-warm(z);}")
sub("inside(s,u.place,p,ch,o.worth,w.cards,u.heat,u.called)-w.k-rest","inside(s,u.place,p,ch,o.worth,w.cards,u.heat+hot,u.called)-w.k-rest")
open(p,'w').write(s)
for f,v in (('def.par','0'),('old.par','0'),('new.par','0')):
    L=open(D+f).read().split('\n'); L[1]=L[1].strip()+f' {v}'; open(D+f,'w').write('\n'.join(L))
L=open(D+'new.par').read().split('\n'); L[1]=L[1][:-1]+'1'; open(D+'newb.par','w').write('\n'.join(L))
