D='~/lab/scp-mend/cc/'
p=D+'quick.h'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
sub("P(bpool,.6)P(bias,0)","P(bpool,.6)P(bias,0)P(balarm,0)P(bstop,0)P(bnear,0)")
sub("static double belief(","static double nearing(const Site&s){int left=n_tt-s.score[T];return left<=2?1:left<=4?.5:0;}\nstatic void closedBefore(const Site&s,int pl,int&al,int&st){al=st=0;const Cell&c=s.cells[pl];for(int i=0;i<c.doors.n;i++){int d=c.doors.a[i];if(s.shut>>d&1){if(s.cards[d]->door==ALARM)al++;else st++;}}}\nstatic double belief(")
sub("+p.bpool*log(sh/(1-sh));return z>-30","+p.bpool*log(sh/(1-sh));int al,st;closedBefore(s,pl,al,st);z+=p.balarm*al+p.bstop*st+p.bnear*nearing(s);return z>-30")
open(p,'w').write(s)
for f in ('def.par',):
    L=open(D+f).read().split('\n'); L[1]=L[1].strip()+' 0 0 0 '; open(D+f,'w').write('\n'.join(L))
p=D+'main.cpp'; s=open(p).read()
new='''  if(mode=="guess"){// guess rounds n spec out : what a closed curtain is, from the thieves' turns and their stops at a door; fits belief, round after round
    int rounds=stoi(pos[0]),n=stoi(pos[1]);Spec g=spec(pos[2]),t=g;const int TH=getenv("TH")?atoi(getenv("TH")):1;typedef array<double,10> B;
    for(int k=0;k<rounds;k++){vector<vector<B>> ps(TH);vector<thread> th;vector<double> wins(TH,0);double t0=now();
      for(int w=0;w<TH;w++)th.emplace_back([&,w](){auto&R=ps[w];for(int i=w;i<n;i+=TH)for(int x:SI)for(int y:CR){int last=0;Site e=match(x,y,3300000+(u64)(seed+k)*100000+i,g,t,nullptr,[&](const Site&q,const Move&){if(q.seat!=T)return;int seat,kd;if(!q.toMove(seat,kd)||seat!=T)return;bool start=q.turn!=last&&!q.run.on&&!q.nask;bool stop=q.run.on&&(kd==ADOOR||kd==ALAST)&&q.run.place>0;if(!start&&!stop)return;if(start)last=q.turn;Pool o=pool(q);if(o.share<=0)return;
          for(int p=1;p<5;p++){if(stop&&p!=q.run.place)continue;const Cell&c=q.cells[p];if(c.card<0||(q.seen>>c.card&1))continue;double sh=o.share;if(c.laid<q.turn-1){int a=0;for(int j=0;j<o.n;j++)a+=o.need[j]>c.heat;double st=(double)a/o.n;if(!a)continue;sh=sh*st/(sh*st+1-sh);}if(sh>=1||sh<=0)continue;int al,st;closedBefore(q,p,al,st);
            R.push_back({1,(double)c.heat-2,(double)((q.turn-c.laid)/2-1),(double)c.doors.n-1,c.moved==q.turn-1?1.0:0.0,log(sh/(1-sh)),(double)al,(double)st,nearing(q),(q.kind(c.card)==MONSTER?1.0:0.0)+10*min(9,n_tt-q.score[T])+1000*belief(q,p,t.p.t,o)*0+(stop?100:0)});}});wins[w]+=e.over==G;}});
      for(auto&x:th)x.join();vector<B> D;double gw=0;for(auto&p:ps)D.insert(D.end(),p.begin(),p.end());for(double v:wins)gw+=v;printf("round %d: %zu rows, guards %.0f%%, %.0f s\\n",k,D.size(),100*gw/(n*SI.size()*CR.size()),now()-t0);
      map<string,array<double,3>> cal;TPar&q=t.p.t;auto z=[&](const B&b){return q.b0*b[0]+q.bheat*b[1]+q.bnight*b[2]+q.bdoor*b[3]+q.bmoved*b[4]+q.bpool*b[5]+q.balarm*b[6]+q.bstop*b[7]+q.bnear*b[8];};
      double L0=0;for(auto&b:D){int code=(int)b[9];double y=code%10;int left=code/10%10;bool stop=code>=100;double pr=1/(1+exp(-z(b)));L0-=y?log(pr):log(1-pr);for(string key:{"left "+to_string(left),"alarms "+to_string((int)b[6]),"stops "+to_string((int)b[7]),string(stop?"at a door":"turn begins")+(left<=2?" near":" far"),"heat "+to_string((int)b[1]+2),"doors "+to_string((int)b[3]+1)}){auto&a=cal[key];a[0]++;a[1]+=pr;a[2]+=y;}}
      for(auto&kv:cal)printf("%-20s %6.0f believed %.2f monster %.2f\\n",kv.first.c_str(),kv.second[0],kv.second[1]/kv.second[0],kv.second[2]/kv.second[0]);
      double v[9]={q.b0,q.bheat,q.bnight,q.bdoor,q.bmoved,q.bpool,q.balarm,q.bstop,q.bnear};Rng r(k+5);auto rows=D;int m=rows.size();for(int e=0;e<16;e++){for(int i=m-1;i>0;i--)swap(rows[i],rows[r.below(i+1)]);double lr=.05/(1+e);for(auto&b:rows){double zz=0;for(int j=0;j<9;j++)zz+=v[j]*b[j];double d=((int)b[9]%10)-1/(1+exp(-zz));for(int j=0;j<9;j++)v[j]+=lr*(d*b[j]-1e-3*v[j]);}}
      double mix=k?.6:1;double*dst[9]={&q.b0,&q.bheat,&q.bnight,&q.bdoor,&q.bmoved,&q.bpool,&q.balarm,&q.bstop,&q.bnear};const char*nm[9]={"b0","bheat","bnight","bdoor","bmoved","bpool","balarm","bstop","bnear"};for(int j=0;j<9;j++){*dst[j]+=mix*(v[j]-*dst[j]);printf("%s=%.3f ",nm[j],*dst[j]);}double L1=0;for(auto&b:D){double pr=1/(1+exp(-z(b)));L1-=((int)b[9]%10)?log(pr):log(1-pr);}printf("\\nloss %.4f -> %.4f\\n\\n",L0/m,L1/m);fflush(stdout);g.p.t=q;savePar(pos[3]+".par",t.p);}
    return 0;}
'''
a='  if(mode=="watch"){'
assert s.count(a)==1; s=s.replace(a,new+a); open(p,'w').write(s)
