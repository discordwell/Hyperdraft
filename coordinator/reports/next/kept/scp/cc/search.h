#pragma once
#include "quick.h"
static const int NF=26; static const char*FN[NF]={"one","g_score","t_score","g_near","t_near","g_money","t_money","g_hand","g_monsters","t_hand","t_thin","t_bare","laid","ready","lies","hot_lies","doors","shut","office","wall","shot","alarm","crew","gear","posts","watched"};
struct Wts{double w[2][NF];}; static Wts W0;
static void facts(const Site&s,double*f){double laid=0,ready=0,lies=0,hot=0,doors=0,shut=0;for(int p=1;p<5;p++){const Cell&c=s.cells[p];double gd=0,up=0;for(int i=0;i<c.doors.n;i++){int d=c.doors.a[i];double n=.5+.125*s.cards[d]->strength;gd+=n;if(s.shut>>d&1)up+=n;}
    if(c.card>=0){if(s.kind(c.card)==MONSTER){double w=s.cards[c.card]->worth;laid+=w;double near=min(1.0,(double)c.heat/max(1,s.need(c.card,p)));ready+=w*near*near;doors+=w*gd*.5;shut+=w*up*.5;}else{lies+=1;hot+=min((int)c.heat,5);doors+=gd*.4;shut+=up*.4;}}else{doors+=gd*.3;shut+=up*.3;}}
  double office=0;for(int i=0;i<s.cells[0].doors.n;i++)office+=.5+.125*s.cards[s.cells[0].doors.a[i]]->strength;int kinds=0,crew=0;for(int i=0;i<s.table[T].n;i++){int c=s.table[T].a[i];if(s.kind(c)==CREW){crew++;kinds|=s.cards[c]->breaks;}}int hand=s.hand[T].n,gl=max(0,n_gt-s.score[G]),tl=max(0,n_tt-s.score[T]),mons=0;for(int i=0;i<s.hand[G].n;i++)mons+=s.kind(s.hand[G].a[i])==MONSTER;
  double v[NF]={1,(double)s.score[G]/n_gt,(double)s.score[T]/n_tt,1.0/(1+gl),1.0/(1+tl),min(s.money[G],14)*.1,min(s.money[T],14)*.1,s.hand[G].n*.1,mons*.2,hand*.1,hand<=2?1.0:0,hand==0?1.0:0,laid*.2,ready*.2,lies*.25,hot*.1,doors*.1,shut*.1,office*.2,kinds&WALL?1.0:0,kinds&SHOT?1.0:0,kinds&ALARM?1.0:0,crew*.2,(s.table[T].n-1-crew)*.25,(s.table[G].n-1)*.25,(double)s.watch[0]-(double)s.watch[1]};memcpy(f,v,sizeof v);}
static double chance(const Site&s,const Wts&w){if(s.over>=0)return s.over==G;double f[NF];facts(s,f);double z=0;for(int i=0;i<NF;i++)z+=w.w[s.seat][i]*f[i];return z>-40?1/(1+exp(-z)):0;}
template<class A>static void mix(A&v,Rng&r){for(int i=v.n-1;i>0;i--){int j=r.below(i+1);swap(v.a[i],v.a[j]);}}
static thread_local bool FIX=false;
static void redeal(Site&s,int side,Rng&r,const TPar&tp,const double*known=nullptr){s.rng=r.next();s.deck[side].sort();mix(s.deck[side],r);if(side==G){auto&h=s.hand[T];auto&d=s.deck[T];if(s.watch[G]){mix(d,r);return;}Vec<64> all;for(int i=0;i<h.n;i++)all.push(h.a[i]);for(int i=0;i<d.n;i++)all.push(d.a[i]);mix(all,r);for(int i=0;i<h.n;i++)h.a[i]=all.a[i];for(int i=0;i<d.n;i++)d.a[i]=all.a[h.n+i];return;}
  auto unk=[&](int c){return s.hiddenT(c);};int laid[4],nl=0;double ch[4];Pool o=pool(s);for(int p=1;p<5;p++)if(s.cells[p].card>=0&&unk(s.cells[p].card)){ch[nl]=known?known[p]:belief0(s,p,tp,o);laid[nl++]=p;}
  i8*slots0[16];int ns=0;for(auto&c:s.cells)for(int i=0;i<c.doors.n;i++)if(unk(c.doors.a[i]))slots0[ns++]=&c.doors.a[i];int hs[40],nh=0;for(int i=0;i<s.hand[G].n;i++)if(unk(s.hand[G].a[i]))hs[nh++]=i;
  Vec<64> hid;for(int i=0;i<nl;i++)hid.push(s.cells[laid[i]].card);for(int i=0;i<ns;i++)hid.push(*slots0[i]);for(int i=0;i<nh;i++)hid.push(s.hand[G].a[hs[i]]);for(int i=0;i<s.deck[G].n;i++)hid.push(s.deck[G].a[i]);mix(hid,r);
  Vec<64> kn;int slots=0;u64 K=tp.shown>0?s.lost():0,was=s.since;if(K){for(int i=0;i<hid.n;)if(K>>hid.a[i]&1)kn.push(hid.popAt(i));else i++;slots=nh;for(int i=0;i<nl;i++)slots+=s.since>>s.cells[laid[i]].card&1;for(int i=0;i<ns;i++)slots+=s.since>>*slots0[i]&1;s.since=0;}
  auto take=[&](auto want){for(int i=0;i<hid.n;i++)if(want(s.cards[hid.a[i]]))return hid.popAt(i);return (int)hid.a[--hid.n];};
  // a place filled since the thieves saw the hand: one of the cards they saw there, or, while there are places enough for all of those, another
  auto takeS=[&](int o,auto want){if(!K||!(was>>o&1))return take(want);int k=0;for(int i=0;i<kn.n;i++)k+=want(s.cards[kn.a[i]]);bool room=slots>kn.n,other=false;if(room)for(int i=0;i<hid.n&&!other;i++)other=want(s.cards[hid.a[i]]);slots--;
    int c;if(k&&(!other||r.rnd()*(k+slots+1-kn.n)<k)){int q=r.below(k),i=0;for(;;i++)if(want(s.cards[kn.a[i]])&&!q--)break;c=kn.popAt(i);}else if(other)c=take(want);else if(room)c=take(want);else c=kn.popAt(r.below(kn.n));s.since|=1ULL<<c;return c;};
  Run old=s.run;u64 pas=s.run.on?s.run.passed:0;for(int i=0;i<ns;i++){int o=*slots0[i],n=takeS(o,[](const Card*c){return c->door!=0;});*slots0[i]=n;if(s.run.on){for(int j=0;j<old.path.n;j++)if(old.path.a[j]==o)s.run.path.a[j]=n;if(old.passed>>o&1)pas=(pas&~(1ULL<<o));}}
  if(s.run.on){for(int j=0;j<old.path.n;j++)if(old.passed>>old.path.a[j]&1)pas|=1ULL<<s.run.path.a[j];s.run.passed=pas;}
  for(int i=0;i<nl;i++){Cell&c=s.cells[laid[i]];if(r.rnd()<ch[i]){bool waited=c.laid<s.turn-1;c.card=takeS(c.card,[&](const Card*k){return k->kind==MONSTER&&(k->need>c.heat||!waited);});}else if(r.rnd()<.4&&(!FIX||[&]{bool in=K&&(was>>c.card&1);if(!in||slots>kn.n)for(int j=0;j<hid.n;j++)if(s.cards[hid.a[j]]->kind==TRAP)return true;if(in)for(int j=0;j<kn.n;j++)if(s.cards[kn.a[j]]->kind==TRAP)return true;return false;}()))c.card=takeS(c.card,[](const Card*k){return k->kind==TRAP;});else c.card=takeS(c.card,[](const Card*k){return k->kind!=MONSTER;});}
  {for(int i=0;i<kn.n;i++)hid.push(kn.a[i]);}for(int i=0;i<nh;i++)s.hand[G].a[hs[i]]=hid.a[--hid.n];s.deck[G].n=0;for(int i=0;i<hid.n;i++)s.deck[G].push(hid.a[i]);}
#include "net.h"
struct ReadNet{int h=0,n=0;vector<double> b,o,a;double c=0;double at(const double*f)const{double z=c;for(int i=0;i<h;i++){double u=b[i];for(int j=0;j<n;j++)u+=a[i*n+j]*f[j];if(u>0)z+=o[i]*u;}return 1/(1+exp(-z));}bool load(const string&f){ifstream i(f);if(!i)return false;double x,y;i>>x>>y;h=x;n=y;b.resize(h);o.resize(h);a.resize(h*n);for(int k=0;k<h;k++){i>>b[k]>>o[k];for(int j=0;j<n;j++)i>>a[k*n+j];}return (bool)(i>>c);}};
#include "rows.h"
struct Spec{int waste=0,first=0,nextT=0;bool fix=false;int guest=0,gt1=4000,gt2=6000;const ReadNet*judge=nullptr;Spec*sub=nullptr;mutable int me=0;bool subMine=false;int subTurns=1;const ReadNet*read=nullptr;bool inner=false;double mixr=1;bool cheat=false,cheatHand=false;double cover=0,eager=0,deep=0,full=0;int deepto=0,room=5,drops=-9,gdeepto=1;double gdeep=0;const Net*net=nullptr;bool tree=false,nolie=false;double wide=1,ucb=.25;bool quick=true;int tries=0,ahead=0;double keep=0;int lines=0;Par p;Wts w;mutable vector<Move> plan;mutable int planTurn=-1;};
// cheat: the world as it is, deck order too; cheatHand: where every card lies, but the decks shuffled
static void reading(const Site&s,const Spec&sp,double*ch){Pool o=pool(s);for(int p=1;p<5;p++){ch[p]=0;if(s.cells[p].card<0||(s.seen>>s.cells[p].card&1))continue;double b=belief0(s,p,sp.p.t,o);if(b<=0||b>=1){ch[p]=b;continue;}double f[BF];guessFacts(s,p,f);ch[p]=sp.mixr*sp.read->at(f)+(1-sp.mixr)*b;}}
static void deal2(Site&w,int side,Rng&r,const Spec&sp,const double*known=nullptr){if(sp.cheat){return;}if(sp.cheatHand){w.rng=r.next();for(int z:{G,T}){w.deck[z].sort();mix(w.deck[z],r);}return;}redeal(w,side,r,sp.p.t,known);}
static u64 sameKey(const Site&s,const Move&m,int side){int a=m.a,c=m.c;if(m.v==PLAY||m.v==LAY||m.v==PUT||m.v==DROP)a=s.key(m.a);int b=m.b;if(m.v==USE&&s.key(m.a)==K_archivist)c=s.key(m.c);if((m.v==USE&&s.key(m.a)==K_briefcase)||(m.v==PLAY&&s.key(m.a)==K_injury))b=s.key(b);return ((u64)m.v<<48)|((u64)(a+10)<<32)|((u64)(b+10)<<16)|(u64)(c+10);}
static void choices(const Site&s,vector<Move>&o){vector<Move> all;s.moves(all);o.clear();int side,k;s.toMove(side,k);bool alike[5];u64 sig[5];for(int p=1;p<5;p++){alike[p]=true;if(s.cells[p].card>=0)continue;u64 h=1;for(int i=0;i<s.cells[p].doors.n;i++){int d=s.cells[p].doors.a[i];h=h*512+s.key(d)*2+(s.shut>>d&1);}sig[p]=h;for(int q=1;q<p;q++)if(s.cells[q].card<0&&sig[q]==h)alike[p]=false;}
  set<u64> seen;for(auto&m:all){if(m.v==END&&s.acts>0)continue;if((m.v==LAY||m.v==PUT)&&m.b&&s.cells[m.b].card<0&&!alike[m.b])continue;if(seen.insert(sameKey(s,m,side)).second)o.push_back(m);}}
// what spends a move on what is known, empty or there already: a category, 0 when it does something
enum Waste{W_NONE,W_HEAT,W_DRILL,W_DOOR,W_FIRE_EASY,W_FIRE_HARD,W_FIRE_DARK,W_FIRE_FREE,W_CREW_SAME,W_CREW_LESS,W_HIRE,W_GEAR,W_POST,W_ORACLE,W_BLACKOUT,W_HEATC,W_CLOSE,W_RUN,W_N};
static const char*WN[]={"-","w heat lie","w drill lie","w door lie","w fire empty easy","w fire empty hard","w fire empty dark","w fire full free","w crew same","w crew less","w hire","w gear 2","w post 2","w oracle seen","w blackout","w heat lie carry","w close lie","w run nowhere"};
static bool addsNothing(const Site&s,int c){const Card*k=s.cards[c];if(k->key==K_king)return false;if(k->kind!=CREW)return false;for(int i=0;i<s.table[T].n;i++)if(s.key(s.table[T].a[i])==k->key)return true;return false;}
static bool lesser(const Site&s,int c){const Card*k=s.cards[c];if(k->kind!=CREW||k->key==K_king||k->key==K_venn||k->key==K_lucid||k->key==K_helix)return false;for(int b:{1,2,4})if(k->breaks&b){bool has=false;for(int i=0;i<s.table[T].n;i++){const Card*x=s.cards[s.table[T].a[i]];has|=x->kind==CREW&&(x->breaks&b)&&x->power>=k->power;}if(!has)return false;}return true;}
static bool nowhere(const Site&s,int pl){Site w=s.clone();w.apply({RUN,(i8)pl});int a,k;if(!w.run.on||!w.toMove(a,k)||k!=ADOOR)return false;vector<Move> v;w.moves(v);if(v.size()!=1||v[0].v!=BACK)return false;w.apply({BACK});return w.money[T]<=s.money[T]&&w.hand[T].n<=s.hand[T].n;}
static int waste(const Site&s,const Move&m){int side,k;if(!s.toMove(side,k))return 0;
  auto lie=[&](int p){int c=s.cells[p].card;return p>0&&c>=0&&s.kind(c)!=MONSTER&&(s.seen>>c&1);};
  auto carry=[&](bool door){bool y=s.count(G,K_archivist)>0;for(int i=0;i<s.hand[G].n;i++){int q=s.key(s.hand[G].a[i]);y|=q==K_archivist||q==K_rotation||(door&&q==K_relocation);}return y;};
  if(k==MAIN&&side==G){if(m.v==HEAT&&lie(m.a)){bool moon=false;if(!s.cells[m.a].heat){for(int i=0;i<s.hand[G].n;i++)moon|=s.key(s.hand[G].a[i])==K_moon;for(int p=1;p<5;p++)moon|=s.cells[p].card>=0&&s.key(s.cells[p].card)==K_moon;}return moon?0:carry(true)?W_HEATC:W_HEAT;}
    if(m.v==PLAY&&s.key(m.a)==K_drill&&lie(m.b))return carry(true)?0:W_DRILL;if(m.v==PUT&&lie(m.b))return carry(true)?0:W_DOOR;if(m.v==PLAY&&s.key(m.a)==K_intake&&s.count(G,K_intake))return W_POST;return 0;}
  if(k==ACLOSE&&m.v==CLOSE&&lie(s.run.place)&&s.price(s.run.path.a[s.run.at],s.run.place)>0)return W_CLOSE;
  if(k==AFIND&&side==T&&s.key(s.asks[s.nask-1].card)==K_embassy)return addsNothing(s,m.a)||lesser(s,m.a)?W_HIRE:0;
  if(k==MAIN&&side==T&&m.v==RUN)return nowhere(s,m.a)?W_RUN:0;
  if(k!=MAIN||side!=T||m.v!=PLAY)return 0;int key=s.key(m.a);
  if(s.kind(m.a)==CREW)return addsNothing(s,m.a)?W_CREW_SAME:lesser(s,m.a)?W_CREW_LESS:0;
  if((key==K_motorcade||key==K_benefactor||key==K_halokey)&&s.count(T,key))return W_GEAR;
  if(key==K_oracle){int c=s.cells[m.b].card;return (s.seen>>c&1)&&s.kind(c)==MONSTER?W_ORACLE:0;}
  if(key==K_blackout){bool open=false;const auto&d=s.cells[m.b].doors;for(int i=0;i<d.n;i++)open|=!(s.shut>>d.a[i]&1);return open?0:W_BLACKOUT;}
  if(key==K_fire){int d=s.cells[m.b].doors.a[m.c];bool known=!s.hiddenT(d);Way_ w;int n=99;for(int i=0;i<s.table[T].n;i++){int c=s.table[T].a[i];if(s.cards[c]->breaks&s.cards[d]->door)n=min(n,s.toll(d,c,m.b));}
    if(m.b&&s.cells[m.b].card<0)return !known?W_FIRE_DARK:n>=4?W_FIRE_HARD:W_FIRE_EASY;return known&&n==0?W_FIRE_FREE:0;}
  return 0;}
static void trim(const Site&s,vector<Move>&o,int mask){if(!mask)return;vector<Move> k;for(auto&m:o){int w=waste(s,m);if(!w||!(mask>>w&1))k.push_back(m);}if(!k.empty())o=k;}
static double covered(const Site&s){double n=0,k=0;for(int p=1;p<5;p++)if(s.cells[p].card>=0){n++;k+=s.cells[p].doors.n>0;}return n?k/n:0;}
static Move think(const Site&s,Rng&r,const Spec&sp,double*val=nullptr);
static double playOn(Site&s,Rng&r,int until,const Spec&sp,double*cov=nullptr,int mine=0){double cv=0;int i=0,from=s.turn;for(;i<220;i++){if(cov&&s.turn>mine){cv=sp.cover*covered(s);cov=nullptr;}if(s.over>=0||(s.turn>=until&&!s.run.on&&!s.nask))break;if(sp.sub&&s.turn<=from+sp.subTurns){int a,b;s.toMove(a,b);if(a!=sp.me||sp.subMine){ReadNow keep=RN;Move m=think(s,r,*sp.sub);RN=keep;s.apply(m);continue;}}s.apply(quick(s,r,sp.p));}if(s.over>=0){double late=min(.1,.01*(s.turn-from)+.001*i);return s.over==G?1-late:late;}double z;if(sp.judge){double f[XF];wide(s,f);z=sp.judge->at(f);}else z=sp.net?netChance(s,*sp.net):chance(s,sp.w);return z+cv*(1-z);}
static bool legal(const Site&s,const Move&m){static thread_local vector<Move> v;s.moves(v);for(auto&x:v)if(x==m)return true;return false;}
static bool turnsUp(const Site&s,const Move&m){if(m.v==DRAW||m.v==RUN)return true;if(m.v==PLAY||m.v==USE)switch(s.key(m.a)){case K_broadcast:case K_bonfire:case K_deepwell:case K_sprint:case K_bell:case K_picket:case K_photograph:case K_oracle:case K_blackout:case K_sideways:case K_ilya:case K_press:case K_god:case K_injury:case K_embassy:case K_shepherd:return true;}if(m.v==LOCK)return true;return false;}
// whole lines of this turn, up to the first thing they turn up, each played on by the quick player
static Move thinkLines(const Site&s,Rng&r,const Spec&sp,const vector<Move>&first,int side){vector<vector<Move>> L;set<vector<Move>> seen;auto add=[&](const vector<Move>&l){if(seen.insert(l).second)L.push_back(l);};
  Rng wild(r.next());auto grow=[&](Move m,double noise){Site w=s.clone();redeal(w,side,r,sp.p.t);vector<Move> l;for(int i=0;i<14;i++){l.push_back(m);if(turnsUp(w,m)||m.v==END)break;w.apply(m);int a,b;if(!w.toMove(a,b)||a!=side||b!=MAIN)break;Spec q;m=quick(w,wild,sp.p);if(m.v==END&&w.acts>0)m={GAIN};}add(l);};
  if(sp.planTurn==s.turn&&!sp.plan.empty()&&legal(s,sp.plan[0]))add(sp.plan);
  for(auto&m:first)grow(m,1);for(int i=0;i<sp.lines;i++)grow(first[wild.below(first.size())],1);for(int i=0;i<sp.lines;i++){Move m=quick(s,wild,sp.p);if(m.v==END&&s.acts>0)m={GAIN};grow(m,1);}
  int n=L.size();vector<double> sum(n,0);vector<int> tr(n,0),ord(n);iota(ord.begin(),ord.end(),0);int bits=32-__builtin_clz(n);int rounds=max(1,bits-1),each=max(1,sp.tries/rounds),until=s.turn+1+sp.ahead;
  while(true){int reps=max(2,each/(int)ord.size());for(int q=0;q<reps;q++){Site w=s.clone();redeal(w,side,r,sp.p.t);u64 luck=r.next();for(int i:ord){Site x=w.clone();for(auto&m:L[i]){if(x.over>=0)break;x.apply(m);}Rng rr(luck);double v=playOn(x,rr,until,sp);sum[i]+=side==G?v:1-v;tr[i]++;}}
    stable_sort(ord.begin(),ord.end(),[&](int a,int b){return sum[a]/tr[a]>sum[b]/tr[b];});if(ord.size()<=2)break;ord.resize((ord.size()+1)/2);}
  auto&b=L[ord[0]];sp.plan.assign(b.begin()+1,b.end());sp.planTurn=s.turn;return b[0];}
struct Node{int n=0;double w=0;vector<pair<u64,int>> kids;};
// each first move keeps a tree of what may follow it this turn; the quick player's move is tried first, others as visits grow
static double treeOn(Site&x,vector<Node>&N,int at,int side,int turn,Rng&rr,Rng&r,int until,const Spec&sp){int path[16],np=0;path[np++]=at;u64 h=0;vector<Move> c;
  while(np<14&&x.over<0&&x.turn==turn){int who,k;if(!x.toMove(who,k))break;if(who!=side){Move m=quick(x,rr,sp.p);h=h*31+m.v+1;x.apply(m);continue;}
    choices(x,c);if(c.empty())break;if(c.size()==1){x.apply(c[0]);continue;}
    Node&A=N[at];int best=-1,bi=-1,have=0;double bv=-1;static thread_local vector<char> used;used.assign(c.size(),0);double L=log(A.n+1.0);
    for(size_t j=0;j<c.size();j++){u64 key=sameKey(x,c[j],side)*1000003ULL+h;for(auto&kd:A.kids)if(kd.first==key){used[j]=1;have++;Node&B=N[kd.second];double v=B.w/B.n+sp.ucb*sqrt(L/B.n);if(v>bv){bv=v;best=kd.second;bi=j;}break;}}
    size_t allow=1+(size_t)(sp.wide*sqrt((double)max(0,A.n-3)));
    if((size_t)have<min(allow,c.size())){int j=-1;if(!have){Move q=quick(x,rr,sp.p);if(q.v==END&&x.acts>0)q={GAIN};u64 qk=sameKey(x,q,side);for(size_t z=0;z<c.size();z++)if(sameKey(x,c[z],side)==qk){j=z;break;}}
      if(j<0){int free=c.size()-have,t=r.below(free);for(size_t z=0;z<c.size();z++)if(!used[z]&&t--==0){j=z;break;}}
      u64 key=sameKey(x,c[j],side)*1000003ULL+h;int id=N.size();N[at].kids.push_back({key,id});N.push_back(Node());path[np++]=id;x.apply(c[j]);break;}
    x.apply(c[bi]);at=best;path[np++]=at;h=0;}
  double v=playOn(x,rr,until,sp);if(side==T)v=1-v;for(int i=0;i<np;i++){N[path[i]].n++;N[path[i]].w+=v;}return v;}
static Move thinkTree(const Site&s,Rng&r,const Spec&sp,const vector<Move>&left,int side,double*val){int n=left.size();vector<double> sum(n,0);vector<int> tr(n,0),ord(n);iota(ord.begin(),ord.end(),0);int bits=32-__builtin_clz(n);int rounds=max(1,bits-1),each=max(1,sp.tries/rounds),until=s.turn+1+sp.ahead;
  vector<vector<Node>> N(n);for(auto&v:N){v.reserve(each);v.push_back(Node());}
  while(true){int reps=max(2,each/(int)ord.size());for(int q=0;q<reps;q++){Site w=s.clone();redeal(w,side,r,sp.p.t);u64 luck=r.next();for(int i:ord){Site x=w.clone();x.apply(left[i]);Rng rr(luck);double v=treeOn(x,N[i],0,side,s.turn,rr,r,until,sp);sum[i]+=v;tr[i]++;}}
    auto worth=[&](int i){return sum[i]/tr[i];};
    stable_sort(ord.begin(),ord.end(),[&](int a,int b){return worth(a)>worth(b);});if(ord.size()<=2)break;ord.resize((ord.size()+1)/2);}
  RN.turn=-1;if(val)*val=sum[ord[0]]/tr[ord[0]];return left[ord[0]];}

// as the harness does it for a visiting AI: guest 1 = the eight best first moves, each played on by the quick player in one deal, weighed whole;
// 2 = the best first moves are played on by thinking again after each (gt1/4 tries), up to what turns something up
static void flat(const Site&s,Rng&r,const Spec&sp,vector<Move>&left,int side,int tries,const double*kn){int n=left.size();vector<double> sum(n,0);vector<int> tr(n,0),ord(n);iota(ord.begin(),ord.end(),0);int rounds=max(1,31-__builtin_clz(n)),each=max(1,tries/rounds),until=s.turn+1+sp.ahead;
  while(true){int reps=max(2,each/(int)ord.size());for(int q=0;q<reps;q++){Site w=s.clone();deal2(w,side,r,sp,kn);u64 luck=r.next();for(int i:ord){Site x=w.clone();x.apply(left[i]);Rng rr(luck);double v=playOn(x,rr,until,sp);sum[i]+=side==G?v:1-v;tr[i]++;}}
    stable_sort(ord.begin(),ord.end(),[&](int a,int b){return sum[a]/tr[a]>sum[b]/tr[b];});if(ord.size()<=2)break;ord.resize((ord.size()+1)/2);}
  vector<int> all(n);iota(all.begin(),all.end(),0);stable_sort(all.begin(),all.end(),[&](int a,int b){return sum[a]/tr[a]>sum[b]/tr[b];});vector<Move> o;for(int i:all)o.push_back(left[i]);left=o;}
static Move thinkGuest(const Site&s,Rng&r,const Spec&sp,vector<Move> left,int side){
  if(sp.planTurn==s.turn&&!sp.plan.empty()&&legal(s,sp.plan[0])){Move m=sp.plan[0];sp.plan.erase(sp.plan.begin());return m;}
  sp.plan.clear();double kn[5];bool rd=sp.read&&side==T;RN.turn=-1;const double*k=nullptr;if(rd){k=kn;reading(s,sp,kn);if(sp.inner){for(int p=1;p<5;p++){RN.ch[p]=kn[p];RN.laid[p]=s.cells[p].card>=0?s.cells[p].laid:-99;}RN.turn=s.turn;}}
  flat(s,r,sp,left,side,sp.gt1,k);if(left.size()>8)left.resize(8);if(sp.guest==3)left.resize(1);vector<vector<Move>> L;
  for(size_t i=0;i<left.size();i++){Move m=left[i];Site w=s.clone();deal2(w,side,r,sp,k);vector<Move> l;bool deep=(sp.guest==2&&i<2)||(sp.guest>2&&i<1);for(int j=0;j<12;j++){l.push_back(m);if(turnsUp(w,m)||m.v==END)break;w.apply(m);int a,b;if(!w.toMove(a,b)||a!=side)break;
      if(deep){vector<Move> c;choices(w,c);if(c.size()>1){if(rd)for(int p=1;p<5;p++)if(w.cells[p].card>=0&&w.cells[p].laid!=RN.laid[p])kn[p]=0;flat(w,r,sp,c,side,sp.guest==2?sp.gt1/4:sp.gt1/2,k);}m=c[0];}else{m=quick(w,r,sp.p);if(m.v==END&&w.acts>0)m={GAIN};}}
    L.push_back(l);}
  int n=L.size();vector<double> sum(n,0);vector<int> tr(n,0),ord(n);iota(ord.begin(),ord.end(),0);int rounds=max(1,n>1?32-__builtin_clz(n-1):1),each=max(1,sp.gt2/rounds),until=s.turn+1+sp.ahead;
  if(n>1)for(int round=0;round<rounds;round++){int reps=max(2,each/(int)ord.size());for(int q=0;q<reps;q++){Site w=s.clone();deal2(w,side,r,sp,k);u64 luck=r.next();for(int i:ord){Site x=w.clone();for(auto&m:L[i]){if(x.over>=0||!legal(x,m))break;x.apply(m);}Rng rr(luck);double v=playOn(x,rr,until,sp);sum[i]+=side==G?v:1-v;tr[i]++;}}
    stable_sort(ord.begin(),ord.end(),[&](int a,int b){return sum[a]/tr[a]>sum[b]/tr[b];});if(round+1<rounds)ord.resize((ord.size()+1)/2);}
  RN.turn=-1;auto&b=L[ord[0]];sp.plan.assign(b.begin()+1,b.end());sp.planTurn=s.turn;return b[0];}
static Move think(const Site&s,Rng&r,const Spec&sp,double*val){int side,k;s.toMove(side,k);sp.me=side;FIX=sp.fix;if(sp.quick)return quick(s,r,sp.p);vector<Move> left;choices(s,left);trim(s,left,sp.waste);if(sp.nolie&&side==G)left.erase(remove_if(left.begin(),left.end(),[&](const Move&m){return m.v==LAY&&s.kind(m.a)!=MONSTER;}),left.end());if(left.size()==1)return left[0];if(sp.guest)return thinkGuest(s,r,sp,left,side);if(sp.tree)return thinkTree(s,r,sp,left,side,val);if(sp.lines&&k==MAIN)return thinkLines(s,r,sp,left,side);if(sp.keep&&r.rnd()<sp.keep)return quick(s,r,sp.p);int n=left.size();vector<double> sum(n,0);vector<int> tr(n,0),ord(n);iota(ord.begin(),ord.end(),0);int bits=32-__builtin_clz(n);int rounds=max(1,bits-1),each=max(1,(sp.first&&(k!=MAIN||s.acts>=(side==G?4:3))?sp.first:sp.nextT?sp.nextT:sp.tries)/rounds),until=s.turn+1+(side==T&&sp.deep>0&&r.rnd()<sp.deep?sp.deepto:side==G&&sp.gdeep>0&&r.rnd()<sp.gdeep?sp.gdeepto:side==G&&k!=MAIN&&sp.drops>-9&&left[0].v==DROP?sp.drops:sp.ahead);double kn[5];bool rd=sp.read&&side==T;RN.turn=-1;if(rd){reading(s,sp,kn);if(sp.inner){for(int p=1;p<5;p++){RN.ch[p]=kn[p];RN.laid[p]=s.cells[p].card>=0?s.cells[p].laid:-99;}RN.turn=s.turn;}}
  while(true){int reps=max(2,each/(int)ord.size());for(int q=0;q<reps;q++){Site w=s.clone();deal2(w,side,r,sp,rd?kn:nullptr);u64 luck=r.next();for(int i:ord){Site x=w.clone();x.apply(left[i]);Rng rr(luck);double cv=0;double v=playOn(x,rr,until,sp,side==G&&k==MAIN&&sp.cover>0?&cv:nullptr,s.turn);if(side==T&&sp.full>0&&x.over<0)v+=sp.full*max(0,x.hand[T].n-sp.room)*(1-v);sum[i]+=side==G?v:1-v;tr[i]++;}}
    stable_sort(ord.begin(),ord.end(),[&](int a,int b){return sum[a]/tr[a]>sum[b]/tr[b];});if(ord.size()<=2)break;ord.resize((ord.size()+1)/2);}
  RN.turn=-1;if(val)*val=sum[ord[0]]/tr[ord[0]];return left[ord[0]];}
