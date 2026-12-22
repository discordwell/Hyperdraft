#pragma once
#include "core.h"
#define GP(P) P(money,.45)P(bank,5)P(lie,.45)P(liecell,3.4)P(moncell,3.8)P(wide,.5)P(lieheat,1.5)P(monheat,1.8)P(heatrand,1)P(doors,2.6)P(stack,1.1)P(office,.5)P(close,1)P(bluffclose,.7)P(keep,2)P(bare,.8)
#define TP(P) P(money,.45)P(card,.9)P(risk,3)P(point,1.7)P(deny,1.6)P(bank,5)P(hand,4.5)P(office,1.6)P(unknown,.9)P(b0,.3)P(bheat,.25)P(bnight,.3)P(bdoor,.25)P(bmoved,.8)P(bpool,.6)P(bias,0)P(balarm,0)P(bstop,0)P(bnear,0)P(bites,0)
#define P(k,v) double k=v;
struct GPar{GP(P)}; struct TPar{TP(P)};
#undef P
#define P(k,v) #k,
static const char*GN[]={GP(P)},*TN[]={TP(P)};
#undef P
struct Par{GPar g;TPar t;}; static Par DEF;
struct Pool{double share,worth;int n;i8 need[32];};
static Pool pool(const Site&s){Pool p;p.n=0;int n=0,w=0;auto see=[&](int c){if(s.seen>>c&1)return;n++;const Card*k=s.cards[c];if(k->kind==MONSTER){w+=k->worth;p.need[p.n++]=k->need;}};
  for(int i=0;i<s.deck[G].n;i++)see(s.deck[G].a[i]);for(int i=0;i<s.hand[G].n;i++)see(s.hand[G].a[i]);for(auto&c:s.cells)if(c.card>=0)see(c.card);
  if(!p.n){p.share=0;p.worth=2;}else{p.share=(double)p.n/n;p.worth=(double)w/p.n;}return p;}
static double nearing(const Site&s){int left=n_tt-s.score[T];return left<=2?1:left<=4?.5:0;}
static void closedBefore(const Site&s,int pl,int&al,int&st){al=st=0;const Cell&c=s.cells[pl];for(int i=0;i<c.doors.n;i++){int d=c.doors.a[i];if(s.shut>>d&1){if(s.cards[d]->door==ALARM)al++;else st++;}}}
static double belief(const Site&s,int pl,const TPar&p,const Pool&o){double sh=o.share;const Cell&c=s.cells[pl];if(s.seen>>c.card&1)return s.kind(c.card)==MONSTER;if(sh<=0)return 0;
  if(c.laid<s.turn-1-(s.seat==G)){int k=0;for(int i=0;i<o.n;i++)k+=o.need[i]>c.heat;double still=(double)k/o.n;if(!k)return 0;sh=sh*still/(sh*still+1-sh);}
  if(sh>=1)return 1;double z=p.b0+p.bheat*(c.heat-2)+p.bnight*(((s.turn-c.laid)>>1)-1)+p.bdoor*(c.doors.n-1)+(c.moved==s.turn-1?p.bmoved:0)+p.bpool*log(sh/(1-sh));int al,st;closedBefore(s,pl,al,st);z+=p.balarm*al+p.bstop*st+p.bnear*nearing(s);return z>-30?1/(1+exp(-z)):0;}
static double urgent(const Site&s,int side){int left=(side==G?n_gt:n_tt)-s.score[side];return left<=2?2.2:left<=4?1.4:1;}
struct Way_{double k=99;bool ok=false;Move m;int money=0,cards=0,heat=0;};
static Way_ wayCost(const Site&s,int d,int pl,const TPar&p,double ch){int purse=s.money[T]+(s.run.on?s.run.purse:0);Way_ b;const Card*D=s.cards[d];
  for(int i=0;i<s.table[T].n;i++){int c=s.table[T].a[i];if(!(s.cards[c]->breaks&D->door))continue;int n=s.toll(d,c,pl);if(n<=purse){double k=n*p.money;if(s.key(c)==K_venn)k-=.8;if(k<b.k)b={k,true,{BREAK,(i8)c},n,0};}}
  int hand=s.hand[T].n;if(!s.holds(d)){int n=s.bite(d,pl);if(D->door==SHOT){double k=n*p.card+(n>=hand?p.risk*(n-hand+1):0)+(n>hand?60:0);if(D->key==K_team)k+=2;if(k<b.k)b={k,true,{TAKE},0,n};}
    else{double k=n*p.card*(1-ch)+.3*n;if(k<b.k)b={k,true,{TAKE},0,0,n};}}
  for(int i=0;i<s.table[T].n;i++){int c=s.table[T].a[i];if(!s.way(c,d))continue;int key=s.key(c),n=0;double k;if(key==K_redline){n=n_red_wall;k=n*p.card*.7+(n>=hand?p.risk*(n-hand+1):0)+(n>hand?60:0);}else k=key==K_borrowedlock?1.6:1;if(k<b.k)b={k,true,{WAY,(i8)c},0,n};}
  return b;}
static double inside(const Site&s,int pl,const TPar&p,double ch,double worth,int cards=0,int heat=0,bool called=false){int hand=s.hand[T].n-cards;
  if(pl==0){double sh=0;if(s.hand[G].n){if(s.watch[T]){int k=0;for(int i=0;i<s.hand[G].n;i++)k+=s.kind(s.hand[G].a[i])==MONSTER;sh=(double)k/s.hand[G].n;}else sh=ch;}double lose=heat*p.card+(heat>hand?40:0);return p.office*sh*2-(1-sh)*lose;}
  const Cell&c=s.cells[pl];int tk=called?0:s.lieTakes(-1,c.heat+heat),pd=s.boughtOff(tk),n=tk-pd;double lose=n_bail*pd*p.money+n*p.card+(n>=hand?p.risk*(n-hand+1):0)+(n>hand?22:0);double near=min(1.0,(c.heat+heat+1)/3.0);if((s.seen>>c.card&1)&&s.kind(c.card)==MONSTER)worth=s.worth(c.card,T);
  double win=worth*p.point*urgent(s,T)+near*worth*p.deny*urgent(s,G);if(s.score[T]+worth>=n_tt)win+=12;return ch*win+(1-ch)*(.4*c.heat-lose+(called?c.heat*p.money:0));}
static double runValue(const Site&s,int pl,const TPar&p,const Pool&o,bool called=false,bool dark=false,int skip=-1){double ch=pl==0?o.share:belief(s,pl,p,o),cost=0,ok=1;int money=0,cards=0,hot=0,purse=s.money[T];const auto&ds=s.cells[pl].doors;int funds=s.money[G];bool walls=false;for(int i=0;i<s.table[T].n;i++)walls|=(s.cards[s.table[T].a[i]]->breaks&WALL)!=0;
  for(int i=0;i<ds.n;i++){if(ds.n-1-i==skip)continue;int d=ds.a[i];if(s.shut>>d&1){Way_ w=wayCost(s,d,pl,p,ch);if(w.k>=60)return -9;cost+=w.k;money+=w.money;cards+=w.cards;if(p.bites&&w.heat){hot+=w.heat;cost-=w.heat*p.card*(1-ch);}if(money>purse)return -9;}else if(!dark&&funds>0){double q=min(1.0,funds/3.0)*p.unknown;cost+=.9*q;if(!walls)ok*=1-.4*q;}}
  double v=inside(s,pl,p,ch,o.worth,cards,hot,called)-cost;return v*ok-(1-ok);}
static double gearValue(const Site&s,int c){int k=s.key(c);if(s.count(T,k)&&k!=K_borrowedlock)return(k==K_van||k==K_safehouse)?.4:-1;double late=max(0.0,1-s.turn/30.0),v=0;switch(k){case K_halokey:v=2.6;break;case K_van:v=2.8;break;case K_briefcase:v=2.4;break;case K_borrowedlock:v=2;break;case K_safehouse:v=2.8;break;case K_redstring:v=2.6;break;case K_chapel:v=2.4;break;case K_motorcade:v=1.8;break;case K_benefactor:v=2.4;break;}return v*(.5+.7*late);}
static int popc(int b){return __builtin_popcount(b);}
static double crewValue(const Site&s,int c){int have=0;for(int i=0;i<s.table[T].n;i++)have|=s.cards[s.table[T].a[i]]->breaks;int nw=s.cards[c]->breaks&~have;if(s.key(c)==K_king)return 1.5;if(!nw){bool better=false;for(int i=0;i<s.table[T].n;i++){int x=s.table[T].a[i];better|=(s.cards[x]->breaks&s.cards[c]->breaks)&&s.cards[x]->power+2<=s.cards[c]->power;}return better?1:-1;}
  int up=0;for(auto&x:s.cells)for(int i=0;i<x.doors.n;i++)if(s.shut>>x.doors.a[i]&1)up|=s.cards[x.doors.a[i]]->door;return 3+.8*popc(nw)+((nw&up)?1:0)+((nw&WALL)?.6:0);}
struct Offer{double best=.05;Move pick{END};Rng&r;double w;Offer(Rng&r,double w):r(r),w(w){}void operator()(double v,Move m){v+=r.rnd()*w;if(v>best){best=v;pick=m;}}};
static double keepValue(const Site&s,int c);
static double burnValue(const Site&s,int c){switch(s.key(c)){case K_bell:return 1.6;case K_injury:return 1.2;case K_god:return .2;}return -.35*keepValue(s,c);}
static Move thievesMain(const Site&s,Rng&r,const TPar&p){int money=s.money[T],acts=s.acts;const auto&hand=s.hand[T];if(acts<=0&&!(s.once&O_FREE)&&s.key(s.table[T].a[0])!=K_ilya&&!s.count(T,K_briefcase))return{END};Pool o=pool(s);Offer offer(r,.5);double runs[5];bool has[5]={0};int order[5]={1,2,3,4,0};
  for(int q:order){if(q&&s.cells[q].card<0)continue;if(!s.canRun(q))continue;has[q]=true;double v=runs[q]=runValue(s,q,p,o)+p.bias;if(acts>=s.runCost(q))offer(v+1-s.runCost(q),{RUN,(i8)q});}
  if(acts>0){offer(max(.2,1.0+(money<p.bank?1:0)-.12*money),{GAIN});offer(.9+.55*(p.hand-hand.n),{DRAW});
  for(int i=0;i<hand.n;i++){i8 c=hand.a[i];const Card*k=s.cards[c];if(k->cost>money)continue;double cost=k->cost*p.money;Move m{PLAY,c};
    if(k->kind==CREW){offer(crewValue(s,c)-cost*.6,m);continue;}if(k->kind==GEAR){offer(gearValue(s,c)-cost*.6,m);continue;}
    switch(k->key){case K_sprint:if(s.deck[T].n>=5)offer(2.6+.5*(p.hand-hand.n),m);break;case K_bell:offer(1.6+.5*(p.hand-hand.n),m);break;case K_press:for(i8 q=1;q<5;q++)if(s.cells[q].card>=0&&!(s.seen>>s.cells[q].card&1))offer(1.9+.3*s.cells[q].heat+(money<p.bank?.5:0),{PLAY,c,q});break;
      case K_injury:{double b=-1e9;int x=-1;for(int j=0;j<hand.n;j++)if(hand.a[j]!=c){double v=burnValue(s,hand.a[j])+r.rnd()*.3;if(v>b){b=v;x=hand.a[j];}}if(x>=0)offer(1.4+(money<p.bank?1:0)-.12*money+burnValue(s,x),{PLAY,c,(i8)x});break;}
      case K_god:if(hand.n>1){double v=0;for(int j=0;j<hand.n;j++)if(hand.a[j]!=c)v+=burnValue(s,hand.a[j])+.5;offer(v-cost,m);}break;
      case K_shepherd:if(s.gone[T].n>=2)offer(2.2+.3*(p.hand-hand.n),m);break;
      case K_embassy:{int b=0;for(int j=0;j<s.table[T].n;j++)b|=s.cards[s.table[T].a[j]]->breaks;bool any=false;for(int j=0;j<s.deck[T].n;j++)any|=s.kind(s.deck[T].a[j])==CREW&&s.cards[s.deck[T].a[j]]->cost<=money;if(popc(b)<3&&any)offer(3.4,m);break;}
      case K_photograph:for(i8 q=1;q<5;q++)if(s.cells[q].card>=0&&!(s.seen>>s.cells[q].card&1))offer(2+.5*s.cells[q].heat,{PLAY,c,q});break;
      case K_oracle:for(i8 q=1;q<5;q++)if(s.cells[q].card>=0){double v=runValue(s,q,p,o,true);if(v>(has[q]?runs[q]:0)+.8)offer(v,{PLAY,c,q});}break;
      case K_blackout:for(int q:order)if(has[q]){int cl=0;const auto&d=s.cells[q].doors;for(int j=0;j<d.n;j++)cl+=s.shut>>d.a[j]&1;if(d.n-cl>=1&&s.money[G]>0)offer(runValue(s,q,p,o,false,true)-cost,{PLAY,c,(i8)q});}break;
      case K_sideways:for(int q:order)if(has[q]){const auto&d=s.cells[q].doors;double worst=0;int at=-1;for(int j=0;j<d.n;j++){double kk=(s.shut>>d.a[j]&1)?min(6.0,wayCost(s,d.a[j],q,p,.5).k):(s.money[G]?.9:0);if(kk>worst){worst=kk;at=d.n-1-j;}}if(at>=0&&worst>1.2)offer(runValue(s,q,p,o,false,false,at)-cost,{PLAY,c,(i8)q,(i8)at});}break;
      case K_coldtrail:for(i8 q=1;q<5;q++)if(s.cells[q].card>=0&&s.cells[q].heat)offer(.55*s.cells[q].heat-cost+(s.cells[q].heat>=2?1:0),{PLAY,c,q});break;
      case K_fire:for(i8 q=0;q<5;q++)for(int j=0;j<s.cells[q].doors.n;j++){i8 d=s.cells[q].doors.a[j];if((s.shut>>d&1)&&s.key(d)!=K_front)offer(1+.35*s.strength(d,q)+(q&&s.cells[q].card>=0?.6:0)-cost,{PLAY,c,q,d});}break;
      case K_riot:offer(.42*min(4,s.money[G])+.6-cost,m);break;case K_picket:offer(1.7,m);break;
      case K_stampede:{double g[5];int n=0;for(int q=0;q<5;q++)if(has[q]&&runs[q]>0)g[n++]=runs[q];sort(g,g+n,greater<double>());if(n>=2&&!(s.once&O_FREE))offer((g[0]+g[1]+(n>2?g[2]:0))*.5+.4*n,m);break;}}}}
  auto ilya=[&](){if(s.key(s.table[T].a[0])==K_ilya&&!(s.usedc>>s.table[T].a[0]&1)&&money>=n_ilya){double b=-1e9;int at=-1;for(int q=1;q<5;q++)if(s.cells[q].card>=0&&!(s.seen>>s.cells[q].card&1)){double v=s.cells[q].heat+r.rnd();if(v>b){b=v;at=q;}}if(at>0)offer(2.4,{USE,s.table[T].a[0],(i8)at});}};ilya();
  for(int i=1;i<s.table[T].n;i++){i8 c=s.table[T].a[i];if(s.key(c)!=K_briefcase||(s.usedc>>c&1))continue;if(hand.n>2&&money<p.bank){double b=1e9;int x=-1;for(int j=0;j<hand.n;j++){double v=keepValue(s,hand.a[j])+r.rnd()*.3;if(v<b){b=v;x=hand.a[j];}}offer(2.6-.2*money+.4*(hand.n-4)-.5*keepValue(s,x),{USE,c,(i8)x});}}
  return offer.pick;}
static Move thievesDoor(const Site&s,Rng&r,const TPar&p){const Run&u=s.run;int d=u.path.a[u.at];Pool o=pool(s);double ch=u.place==0?o.share:belief(s,u.place,p,o);Way_ w=wayCost(s,d,u.place,p,ch);double rest=0;int hot=0;auto warm=[&](const Way_&z){if(!p.bites||!z.heat)return 0.0;hot+=z.heat;return z.heat*p.card*(1-ch);};rest-=warm(w);for(int i=u.at+1;i<u.path.n;i++)if(s.shut>>u.path.a[i]&1){Way_ z=wayCost(s,u.path.a[i],u.place,p,ch);rest+=min(8.0,z.k)-warm(z);}
  if(!w.ok){if(!u.trapped)return{BACK};vector<Move> m;s.moves(m);return m[0];}if(u.trapped)return w.m;double v=inside(s,u.place,p,ch,o.worth,w.cards,u.heat+hot,u.called)-w.k-rest+.8;return v>0?w.m:Move{BACK};}
static Move thievesLast(const Site&s,Rng&r,const TPar&p){const Run&u=s.run;Pool o=pool(s);double ch=u.place==0?o.share:belief(s,u.place,p,o);return inside(s,u.place,p,ch,o.worth,0,u.heat,u.called)+.3>0?Move{OPEN}:Move{BACK};}
static double site_(const Site&s,int p){double v=0;const auto&d=s.cells[p].doors;for(int i=0;i<d.n;i++)v+=1+.12*s.strength(d.a[i],p)+((s.shut>>d.a[i]&1)?.4:0);return v;}
static double rotVal(const Site&s,int q,int x,int laid){if(s.kind(x)!=MONSTER)return .25*s.cells[q].heat;int lack=s.need(x)-s.cells[q].heat;double w=s.cards[x]->worth;return w*(lack<=0&&laid<s.turn?3.0:1.4-.35*max(0,lack))+.3*site_(s,q);}
static Move guardsMain(const Site&s,Rng&r,const GPar&p){int money=s.money[G],acts=s.acts;const auto&hand=s.hand[G];bool freeHeat=s.heatCost()==0;if(acts<=0&&!freeHeat&&s.layCost())return{END};
  double rb=-1e9;int rq=-1;for(i8 q=1;q<5;q++){int x=s.cells[q].card;if(x>=0&&s.kind(x)==MONSTER&&s.cells[q].laid<s.turn){int sh=max(0,s.need(x,q)-s.cells[q].heat);if(sh==0){if(acts>0)return{LOCK,q};}else if(sh+1-(int)freeHeat<=acts){double w=s.worth(x,G)-.1*sh;if(w>rb){rb=w;rq=q;}}}}
  if(rq>0)return{HEAT,(i8)rq};Offer offer(r,.7);int mons[40],nm=0;for(int i=0;i<hand.n;i++)if(s.kind(hand.a[i])==MONSTER)mons[nm++]=hand.a[i];
  if(acts>0){offer(max(.2,1.0+(money<p.bank?1.2:0)-.12*money),{GAIN});offer(1.3+.3*(4-hand.n),{DRAW});}
  int full=0;bool anyEmpty=false;for(int q=1;q<5;q++){if(s.cells[q].card>=0)full++;else anyEmpty=true;}
  auto trap=[&](int c){return s.kind(c)==TRAP;};
  if(anyEmpty&&acts>=s.layCost()){double b=-1e9;i8 spot=0;for(i8 q=1;q<5;q++)if(s.cells[q].card<0){double v=site_(s,q)+r.rnd()*.6;if(v>b){b=v;spot=q;}}double gd=site_(s,spot);int bonus=1-s.layCost();
    for(int i=0;i<nm;i++){const Card*k=s.cards[mons[i]];offer(p.moncell-p.wide*full+.35*min(gd,4.0)-p.bare*(gd<1)*k->worth*.5-.15*k->need+bonus,{LAY,(i8)mons[i],spot});}
    if(r.rnd()<p.lie&&nm<hand.n){double b2=-1e9;int c=-1;for(int i=0;i<hand.n;i++){int x=hand.a[i];if(s.kind(x)==MONSTER)continue;double v=(trap(x)?3:0)+r.rnd()*2-(s.cards[x]->cost?1.5:0);if(v>b2){b2=v;c=x;}}offer(p.liecell-p.wide*full+(trap(c)?.6:0)+bonus,{LAY,(i8)c,spot});}}
  if(acts>0){double bd=-1e9;int bc=-1;bool doors=false;for(int i=0;i<hand.n;i++)doors|=s.cards[hand.a[i]]->door!=0;
    if(doors){double bs=-1e9,want=0;i8 at=-1;for(i8 q=0;q<5;q++){int n=s.cells[q].doors.n;if(n>=3)continue;int x=s.cells[q].card;double w=p.doors-p.stack*n;if(q==0)w+=p.office*nm-1;else if(x>=0)w+=s.kind(x)==MONSTER?1.2:.5;double v=w+r.rnd()*.5;if(v>bs){bs=v;want=w;at=q;}}
      if(at>=0){for(int i=0;i<hand.n;i++){int x=hand.a[i];if(!s.cards[x]->door)continue;double v=s.cards[x]->strength*.3+r.rnd()*2-max(0,s.cards[x]->cost-money);if(v>bd){bd=v;bc=x;}}offer(want,{PUT,(i8)bc,at});}}}
  if(acts>0||freeHeat)for(i8 q=1;q<5;q++){int x=s.cells[q].card;if(x<0)continue;bool real=s.kind(x)==MONSTER;double lv=(real?p.monheat:p.lieheat)+(r.rnd()-.5)*2*p.heatrand;int nd=real?s.need(x,q):0;if(real)lv=min(lv,(double)nd);int h=s.cells[q].heat;if(h>=n_hot)continue;if(h<lv||(freeHeat&&(!real||h<nd)))offer(2.7-.2*h+(freeHeat?2:0),{HEAT,q});}
  if(acts>0){for(int i=0;i<hand.n;i++){i8 c=hand.a[i];const Card*k=s.cards[c];if(k->cost>money||k->kind==MONSTER||k->kind==DOOR||k->kind==TRAP)continue;double cost=k->cost*p.money*.6;Move m{PLAY,c};
      if(k->kind==POST){if(s.count(G,k->key)&&k->key!=K_budget&&k->key!=K_auditor)continue;double late=max(0.0,1-s.turn/30.0),v=0;switch(k->key){case K_budget:v=3.0;break;case K_archivist:v=2.2;break;case K_theatre:v=2.4;break;case K_anchor:v=3.2;break;case K_intake:v=3.4;break;case K_auditor:v=2.4;break;case K_janitor:v=2.2;break;case K_annex:v=3;break;case K_ward:v=1.6+.8*s.won[T].n;break;}offer(v*(.5+.7*late)-cost,m);continue;}
      switch(k->key){case K_coverstory:offer(3.2+(money<p.bank?1:0)-.15*money-.3*nm,m);break;case K_deepwell:offer(1.9+(nm?0:1),m);break;case K_directive:offer(2.4-cost,m);break;case K_bonfire:offer(!nm&&hand.n>=3?2:-1,m);break;
        case K_broadcast:{int n=n_broadcast+min(2,s.runs);offer(.9*n-cost+(n>s.hand[T].n?30:0)+(s.hand[T].n<=3?1:0),m);break;}
        case K_drill:for(i8 q=1;q<5;q++){int x=s.cells[q].card;if(x<0)continue;bool real=s.kind(x)==MONSTER;int lack=real?s.need(x,q)-s.cells[q].heat:0;double v=real?1.2+.7*min(3,lack):1+(s.cells[q].heat<=1?.8:0);if(real&&s.cells[q].laid<s.turn&&lack<=3&&acts>=2)v+=4;offer(v-cost,{PLAY,c,q});}break;
        case K_lockdown:for(i8 q=0;q<5;q++){double pr=0;for(int j=0;j<s.cells[q].doors.n;j++){int d=s.cells[q].doors.a[j];if(!(s.shut>>d&1))pr+=s.cards[d]->cost+.5;}if(pr&&(q==0||s.cells[q].card>=0))offer(pr*.8+(q&&s.kind(s.cells[q].card)==MONSTER?.8:0)-cost,{PLAY,c,q});}break;
        case K_rotation:for(i8 a=1;a<5;a++)for(i8 b=a+1;b<5;b++)if(s.cells[a].card>=0&&s.cells[b].card>=0){const Cell&A=s.cells[a],&B=s.cells[b];offer(rotVal(s,a,B.card,B.laid)+rotVal(s,b,A.card,A.laid)-rotVal(s,a,A.card,A.laid)-rotVal(s,b,B.card,B.laid),{PLAY,c,a,b});}break;
        case K_relocation:for(i8 q=1;q<5;q++)if(s.cells[q].card>=0&&s.kind(s.cells[q].card)!=MONSTER)offer(.3+.75*s.cells[q].heat+(money<p.bank?.8:0),{PLAY,c,q});break;
        case K_rewrite:if(anyEmpty&&s.won[T].n){double b=-1e9;i8 spot=0;for(i8 q=1;q<5;q++)if(s.cells[q].card<0){double v=site_(s,q);if(v>b){b=v;spot=q;}}int x=-1,w=-1;for(int j=0;j<s.won[T].n;j++)if(s.plus[s.won[T].a[j]]>w){w=s.plus[s.won[T].a[j]];x=s.won[T].a[j];}offer(1.6*w+.5*min(3.0,site_(s,spot))-cost,{PLAY,c,(i8)x,spot});}break;}}
    for(int i=0;i<s.table[G].n;i++){i8 c=s.table[G].a[i];if(s.key(c)==K_archivist&&!(s.usedc>>c&1))for(i8 q=1;q<5;q++){int x=s.cells[q].card;if(x>=0&&s.kind(x)!=MONSTER&&s.cells[q].heat>=2)for(int j=0;j<nm;j++)offer(2+.5*min((int)s.cells[q].heat,s.need(mons[j]))+.4*s.cards[mons[j]]->worth,{USE,c,q,(i8)mons[j]});}}}
  return offer.pick;}
static Move guardsClose(const Site&s,Rng&r,const GPar&p,const TPar&foe){const Run&u=s.run;int pl=u.place,d=u.path.a[u.at],x=pl?s.cells[pl].card:-1,pr=s.price(d,pl);bool real=x>=0&&s.kind(x)==MONSTER;double st;if(pl==0){int w=0;for(int i=0;i<s.hand[G].n;i++)if(s.kind(s.hand[G].a[i])==MONSTER)w+=s.cards[s.hand[G].a[i]]->worth;st=1.6*w/max(1,(int)s.hand[G].n);}else if(real)st=1.8*s.worth(x,T)*urgent(s,T);else st=p.bluffclose;
  double cost=wayCost(s,d,pl,foe,.5).k;bool stops=cost>4;double v=(stops?st+1.2:min(cost,3.0)*.8+.35*st)+.8;int left=s.money[G]-pr;v-=pr*p.money+(left<p.keep&&!real?.4:0);return v*p.close+(r.rnd()-.5)*.8>0?Move{CLOSE}:Move{LEAVE};}
static double keepValue(const Site&s,int c){const Card*k=s.cards[c];switch(k->kind){case MONSTER:return 3+k->worth*.3;case DOOR:return 2;case TRAP:return 1.6;case POST:return 1.8;case ORDER:return 1.9;case CREW:return 1+crewValue(s,c);case GEAR:return 1+gearValue(s,c);}
  switch(k->key){case K_god:return .2;case K_bell:return 1.6;case K_injury:return 1.5;case K_sprint:return 2.8;case K_press:return 2.4;case K_photograph:return 2;case K_oracle:return 2.2;case K_blackout:case K_sideways:return 2.4;}return 1.9;}
static Move answer(const Site&s,Rng&r,const Par&p){const Ask&a=s.asks[s.nask-1];if(a.kind==APRESS){const Cell&c=s.cells[a.o[0][1]];bool real=s.kind(c.card)==MONSTER;bool pay=(real?1.6:.3+.35*c.heat)+(r.rnd()-.5)>.55+(s.money[G]<4+p.g.keep?.8:0);return{PICK,(i8)pay,a.o[0][1]};}
  double b=-1e9;int at=0;if(a.kind==ATRADE){bool any=false;for(int i=0;i<a.n;i++)any|=a.o[i][0]>=0&&s.kind(a.o[i][0])!=MONSTER;if(!any)return{PICK,-1};}
  for(int i=0;i<a.n;i++){int x=a.o[i][0];double v=0;switch(a.kind){case AFIND:v=keepValue(s,x)+r.rnd()*.4;break;case ABACK:v=(x==-2?-1:keepValue(s,x))+r.rnd()*.4;break;case ACREW:v=s.cards[x]->power+popc(s.cards[x]->breaks)+s.cards[x]->cost+r.rnd()*.3;break;
      case ATRADE:if(x<0||s.kind(x)==MONSTER)continue;v=(s.kind(x)==TRAP?3:0)-keepValue(s,x)+r.rnd();break;case AHEAT:v=(s.kind(s.cells[x].card)==MONSTER?3:0)+r.rnd();break;}if(v>b){b=v;at=i;}}return{PICK,a.o[at][0],a.o[at][1]};}
static Move quick(const Site&s,Rng&r,const Par&p=DEF,const TPar*foe=nullptr){int seat,k;s.toMove(seat,k);switch(k){case MAIN:return seat==G?guardsMain(s,r,p.g):thievesMain(s,r,p.t);case ACLOSE:return guardsClose(s,r,p.g,DEF.t);case ADOOR:return thievesDoor(s,r,p.t);case ALAST:return thievesLast(s,r,p.t);
    case ADROP:{double b=1e9;int c=-1;for(int i=0;i<s.hand[seat].n;i++){double v=keepValue(s,s.hand[seat].a[i])+r.rnd()*.2;if(v<b){b=v;c=s.hand[seat].a[i];}}return{DROP,(i8)c};}}return answer(s,r,p);}
