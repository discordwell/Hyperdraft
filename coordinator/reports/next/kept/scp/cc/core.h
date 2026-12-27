// The SCP core and its quick and searching players in C++, for balance runs only. Checked move by move against the Python rules.
#pragma once
#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long u64; typedef signed char i8;
#define KEYS(X) X(vending)X(mold)X(knife)X(colony)X(saint)X(patient)X(moth)X(mirror)X(rain)X(static_)X(heaven)X(ocean)X(clockwork)X(moon) \
 X(zero)X(vault)X(lastdoor)X(hallway)X(labyrinth)X(lattice)X(desk)X(team)X(guillotine)X(rook)X(lowalarm)X(choir)X(siren)X(theater)X(front) \
 X(budget)X(archivist)X(theatre)X(anchor)X(intake)X(auditor)X(janitor)X(annex) \
 X(drill)X(lockdown)X(rotation)X(relocation)X(broadcast)X(directive)X(bonfire)X(coverstory)X(deepwell)X(rewrite) \
 X(answerbox)X(folder)X(curfew)X(box)X(ghost)X(portrait)X(ward)X(benefactor) X(vela)X(vale)X(rem)X(salt) \
 X(sato)X(venn)X(cross)X(king)X(noname)X(lucid)X(defector)X(helix) X(halokey)X(borrowedlock)X(motorcade)X(safehouse)X(redstring)X(briefcase)X(van)X(chapel) \
 X(sprint)X(press)X(blackout)X(sideways)X(oracle)X(photograph)X(embassy)X(coldtrail)X(fire)X(riot)X(picket)X(stampede)X(bell)X(injury)X(god)X(shepherd) \
 X(graves)X(redline)X(kane)X(ilya)
#define X(k) K_##k,
enum Key { KEYS(X) NKEYS };
#undef X
#define X(k) #k,
static const char* KEYNAME[]={KEYS(X)};
#undef X
enum Kind { MONSTER,DOOR,POST,ORDER,TRAP,CREW,GEAR,JOB,BOSS };
enum { WALL=1,SHOT=2,ALARM=4 };
enum { G=0,T=1 };
struct Card { int key=0,side=0,kind=0,cost=0,need=0,worth=0,door=0,strength=0,bite=0,breaks=0,power=0; };
static Card BOOK[NKEYS];
// numbers that sit in card functions
#define NUMS(N) N(vending,5)N(mold,3)N(knife,2)N(patient,2)N(static_,2)N(heaven,2)N(saint,2)N(ocean,3)N(lastdoor,2)N(budget,1)N(theatre,2)N(auditor,1)N(janitor_c,1)N(janitor_m,2) \
 N(drill,3)N(relocation,2)N(broadcast,1)N(directive,3)N(coverstory,6)N(deepwell,6)N(answerbox,2)N(vela,2)N(vale,0)N(salt_m,2)N(salt_c,1)N(rewrite,2) \
 N(helix,3)N(motorcade,3)N(safe_stake,1)N(safe_limit,2)N(redstring,2)N(van,2)N(sprint,5)N(press,4)N(sell,3)N(riot,4)N(picket,1)N(bell,2)N(injury,4)N(injury2,4)N(shepherd,2)N(graves,3)N(red_wall,2)N(red_alarm,1)N(annex,1)N(colony,1)N(rem,1)N(ilya,1)N(hot,5)N(ring,3)N(vale_m,2) \
 N(ga,4)N(ta,3)N(gain,2)N(start_money,5)N(start_hand,5)N(limit,6)N(gt,6)N(tt,9)N(lie,1)N(maxturns,60)N(liemax,99)N(bail,2)N(vale_l,0)N(vale_ld,1)N(ward,9)N(more_money,0)N(more_hand,0)
#define N(k,v) static int n_##k=v;
NUMS(N)
#undef N
static int* num(const string&s){
#define N(k,v) if(s==#k) return &n_##k;
NUMS(N)
#undef N
return nullptr;}
template<int M> struct Vec { i8 n=0; i8 a[M]; void push(int x){a[n++]=x; } int size()const{return n;} int at(int i)const{return a[i];}
  void removeAt(int i){for(int j=i+1;j<n;j++)a[j-1]=a[j]; n--;} bool has(int x)const{for(int i=0;i<n;i++)if(a[i]==x)return true; return false;}
  void remove(int x){for(int i=0;i<n;i++)if(a[i]==x){removeAt(i);return;}} int popAt(int i){int x=a[i];removeAt(i);return x;} void front(int x){for(int j=n;j>0;j--)a[j]=a[j-1];a[0]=x;n++;} void sort(){std::sort(a,a+n);} };
struct Move { i8 v=0,a=-9,b=-9,c=-9; bool operator==(const Move&o)const{return v==o.v&&a==o.a&&b==o.b&&c==o.c;} bool operator<(const Move&o)const{return tie(v,a,b,c)<tie(o.v,o.a,o.b,o.c);} };
enum Verb { GAIN,DRAW,END,HEAT,LOCK,LAY,PUT,PLAY,USE,RUN,CLOSE,LEAVE,BREAK,TAKE,WAY,BACK,OPEN,DROP,PICK };
static const char* VERBNAME[]={"gain","draw","end","heat","lock","lay","door","play","use","run","close","leave","break","take","way","back","open","drop","pick"};
enum { MAIN,ACLOSE,ADOOR,ALAST,ADROP,AFIND,ABACK,ACREW,ATRADE,AHEAT,APRESS };
enum { O_OFFICE=1,O_HEAT=2,O_LAY=4,O_CLOSED=8,O_BROKE=16,O_STOLE=32,O_FREE=64,O_MOTOR=128,O_RAN=256 };
struct Cell { i8 card=-1; short heat=0; Vec<4> doors; short laid=-1,moved=-1; };
struct Run { bool on=false; i8 place=0; Vec<4> path; i8 at=0; short heat=0; i8 met=0; short purse=0; u64 passed=0; bool trapped=false,dark=false,called=false,asked=false; };
struct Ask { i8 seat,kind,card,n; i8 o[32][2]; };
struct Stats { map<string,double> m; double used[NKEYS]={0}; };
typedef Vec<40> Zone;
struct Rng { u64 s; bool flat=false; Rng(u64 x=1):s(x*0x9E3779B97F4A7C15ULL+0x1234567){} u64 next(){u64 z=(s+=0x9E3779B97F4A7C15ULL);z=(z^(z>>30))*0xBF58476D1CE4E5B9ULL;z=(z^(z>>27))*0x94D049BB133111EBULL;return z^(z>>31);}
  double rnd(){return flat?.5:(next()>>11)*(1.0/9007199254740992.0);} int below(int n){return (next()>>11)%n;} double gauss(){double u=rnd()+1e-12,v=rnd();return sqrt(-2*log(u))*cos(6.283185307179586*v);} };
struct Site {
  const Card** cards; int ncards; u64 rng; int turn,seat,acts; int money[2],score[2]; Zone hand[2],deck[2],gone[2],won[2],table[2]; Cell cells[5];
  u64 shut,seen,marks,once; int flags1; i8 plus[64]; bool watch[2]; Run run; i8 nask; Ask asks[3]; bool ending; int less,fewer,runs; int over; u64 shown=0,since=0; const char* cause; Stats* st;
  static constexpr u64 bit(int c){return 1ULL<<c;}
  Site clone()const{Site s; memcpy((void*)&s,(const void*)this,offsetof(Site,asks)+sizeof(Ask)*nask); s.ending=ending;s.less=less;s.fewer=fewer;s.runs=runs;s.over=over;s.cause=cause;s.st=nullptr;s.usedc=usedc;s.shown=shown;s.since=since;return s;}
  Site(){}
  void tell(const char*k,double n=1){if(st)st->m[k]+=n;}
  int roll(int n){rng+=0x9E3779B97F4A7C15ULL;u64 z=rng;z=(z^(z>>30))*0xBF58476D1CE4E5B9ULL;z=(z^(z>>27))*0x94D049BB133111EBULL;return ((z^(z>>31))>>11)%n;}
  template<class A> void shuffle(A&v){for(int i=v.n-1;i>0;i--){int j=roll(i+1);swap(v.a[i],v.a[j]);}}
  int key(int c)const{return cards[c]->key;} int kind(int c)const{return cards[c]->kind;}
  int count(int side,int k)const{int n=0;for(int i=0;i<table[side].n;i++)n+=key(table[side].a[i])==k;return n;}
  void finish(int w,const char*why){if(over<0){over=w;cause=why;nask=0;run.on=false;}}
  void gain(int side,int n){money[side]=max(0,money[side]+n);}
  void draw(int side,int n=1){for(int i=0;i<n;i++){if(!deck[side].n){if(!gone[side].n)return;deck[side]=gone[side];gone[side].n=0;deck[side].sort();shuffle(deck[side]);}hand[side].push(deck[side].a[--deck[side].n]);}}
  void burn(int n){Vec<40> lost;for(int i=0;i<n;i++){if(!hand[T].n){finish(G,"burned out");return;}int c=hand[T].popAt(roll(hand[T].n));gone[T].push(c);lost.push(c);}
    burnt(lost);}
  void burnThis(int c){hand[T].remove(c);gone[T].push(c);Vec<40> l;l.push(c);burnt(l);}
  template<class A> void burnt(const A&lost){tell("burn",lost.n);if(lost.n){for(int i=0;i<lost.n;i++){int c=lost.a[i];if(over>=0)continue;switch(key(c)){case K_bell:draw(T,n_bell);break;case K_injury:gain(T,n_injury2);break;case K_god:if(gone[T].has(c)){gone[T].remove(c);hand[T].push(c);}break;}}
      Zone t=table[T];for(int i=0;i<t.n;i++)if(over<0&&key(t.a[i])==K_chapel)gain(T,lost.n);}}
  void heat(int p,int n){n=min(n_hot-(int)cells[p].heat,max(-(int)cells[p].heat,n));cells[p].heat+=n;}
  int empty(int p){int c=cells[p].card;cells[p].card=-1;cells[p].heat=0;return c;}
  void discard(int c){gone[cards[c]->side].push(c);shown&=~bit(c);since&=~bit(c);shut&=~bit(c);plus[c]=0;marks&=~bit(c);}
  void wreck(int d){for(auto&c:cells)if(c.doors.has(d)){c.doors.remove(d);seen&=~bit(d);discard(d);tell("wreck");}}
  void loseTable(int c){table[cards[c]->side].remove(c);discard(c);}
  int worth(int c,int side)const{if(key(c)==K_colony){int n=0;for(int i=0;i<won[side].n;i++)n+=key(won[side].a[i])==K_colony;return cards[c]->worth+n_colony*n;}return cards[c]->worth;}
  int scoreUp(int side,int c){shown&=~bit(c);since&=~bit(c);int w=worth(c,side);won[side].push(c);plus[c]=w;score[side]+=w;return w;}
  void check(){for(int k=0;k<2;k++){int side=k?1-seat:seat;if(score[side]>=(side==G?n_gt:n_tt))finish(side,side==G?"locked up":"stolen");}}
  Ask& ask(int s,int kd,int c){Ask&a=asks[nask++];assert(nask<=3);a.seat=s;a.kind=kd;a.card=c;a.n=0;return a;}
  static void opt(Ask&a,int x,int y=-9){a.o[(int)a.n][0]=x;a.o[(int)a.n][1]=y;a.n++;}
  void unask(){if(!asks[nask-1].n)nask--;}
  int need(int c,int p=-1)const{int k=key(c),n=cards[c]->need;if(k==K_clockwork)return max(1,n-(p>0?max(0,(turn-cells[p].laid)>>1):0));
    if(k==K_moon){for(int q=1;q<5;q++)if(q!=p&&cells[q].heat>0)n--;return max(1,n);}return n;}
  int strength(int d,int p)const{const Card*c=cards[d];int n=c->strength+plus[d];if(c->key==K_lastdoor){for(int i=0;i<cells[p].doors.n;i++){int x=cells[p].doors.a[i];if(x!=d&&(shut>>x&1))n+=n_lastdoor;}}else if(c->key==K_labyrinth)n+=hand[T].n;
    return n;}
  bool holds(int d)const{return cards[d]->door==WALL||count(G,K_anchor);}
  int price(int d,int p)const{int n=cards[d]->cost;if(key(table[G].a[0])==K_vela&&!(once>>0&O_CLOSED))n-=n_vela;return max(0,n);}
  int toll(int d,int w,int p)const{int pw=cards[w]->power;if(key(w)==K_helix&&run.on&&run.met>1)pw+=n_helix;int n=max(0,strength(d,p)-pw);return max(0,n);}
  int bite(int d,int p)const{int k=key(d);if(k==K_rook)return max(1,p?(int)cells[p].heat:run.on?(int)run.heat:0);if(k==K_choir){int n=1;for(auto&x:cells)for(int i=0;i<x.doors.n;i++){int e=x.doors.a[i];if(e!=d&&(shut>>e&1)&&cards[e]->door==ALARM)n++;}return n;}return cards[d]->bite;}
  int lieBurns(int c,int h)const{int n=lieTakes(c,h);return n-boughtOff(n);}
  int boughtOff(int n)const{return count(T,K_benefactor)?min(n,money[T]/n_bail):0;}
  int lieTakes(int c,int h)const{int n=min(n_lie+h,n_liemax);if(c>=0&&key(c)==K_answerbox)n+=n_answerbox;if(key(table[G].a[0])==K_vale)n+=n_vale;n-=n_safe_stake*count(T,K_safehouse);return max(0,n);}
  // once: low bits flags (<<0..8+5), cards tracked in usedc
  u64 usedc;
  bool canLock(int p)const{const Cell&c=cells[p];return c.card>=0&&kind(c.card)==MONSTER&&c.laid<turn&&c.heat>=need(c.card,p);}
  int layCost()const{return (!(once&O_LAY)&&count(G,K_intake))?0:1;}
  int heatCost()const{return 1;}
  int runCost(int p)const{return ((once&O_FREE)&&!(once&((u64)O_RAN<<p)))?0:1;}
  bool canRun(int p)const{return p==0?!(once&O_OFFICE):cells[p].card>=0;}
  bool toMove(int&s,int&k)const{if(over>=0)return false;if(nask){s=asks[nask-1].seat;k=asks[nask-1].kind;return true;}
    if(run.on){if(run.at<run.path.n){if(shut>>run.path.a[run.at]&1){s=T;k=ADOOR;}else{s=G;k=ACLOSE;}}else{s=T;k=ALAST;}return true;}s=seat;k=ending?ADROP:MAIN;return true;}
  bool way(int c,int d)const{switch(key(c)){case K_king:return cards[d]->door==SHOT;case K_borrowedlock:return true;case K_redline:return hand[T].n>=n_red_wall&&!(usedc>>c&1);}return false;}
  void doorMoves(vector<Move>&o)const{int d=run.path.a[run.at];int purse=money[T]+run.purse;size_t n0=o.size();for(int i=0;i<table[T].n;i++){int c=table[T].a[i];if((cards[c]->breaks&cards[d]->door)&&toll(d,c,run.place)<=purse)o.push_back({BREAK,(i8)c});}
    for(int i=0;i<table[T].n;i++){int c=table[T].a[i];if(way(c,d))o.push_back({WAY,(i8)c});}if(!holds(d))o.push_back({TAKE});if(!run.trapped||o.size()==n0)o.push_back({BACK});}
  void plays(int side,vector<Move>&o)const{int m=money[side];
    if(acts>0)for(int i=0;i<hand[side].n;i++){i8 c=hand[side].a[i];const Card*k=cards[c];if(k->kind==MONSTER||k->kind==DOOR||k->kind==TRAP||k->cost>m)continue;
      switch(k->key){
        case K_bonfire:if(hand[G].n>1)o.push_back({PLAY,c});break;
        case K_embassy:{bool any=false;for(int j=0;j<deck[T].n;j++)any|=kind(deck[T].a[j])==CREW&&cards[deck[T].a[j]]->cost<=money[T];if(any)o.push_back({PLAY,c});break;}
        case K_shepherd:if(gone[T].n)o.push_back({PLAY,c});break;
        case K_drill:case K_relocation:case K_oracle:for(i8 p=1;p<5;p++)if(cells[p].card>=0)o.push_back({PLAY,c,p});break;
        case K_lockdown:for(i8 p=0;p<5;p++){bool any=false;for(int j=0;j<cells[p].doors.n;j++)any|=!(shut>>cells[p].doors.a[j]&1);if(any)o.push_back({PLAY,c,p});}break;
        case K_rotation:for(i8 a=1;a<5;a++)for(i8 b=a+1;b<5;b++)if(cells[a].card>=0&&cells[b].card>=0)o.push_back({PLAY,c,a,b});break;
        case K_rewrite:for(int j=0;j<won[T].n;j++)for(i8 p=1;p<5;p++)if(cells[p].card<0)o.push_back({PLAY,c,won[T].a[j],p});break;
        case K_blackout:for(i8 p=0;p<5;p++)if(canRun(p))o.push_back({PLAY,c,p});break;
        case K_sideways:for(i8 p=0;p<5;p++)if(canRun(p))for(i8 j=0;j<cells[p].doors.n;j++)o.push_back({PLAY,c,p,j});break;
        case K_sprint:if(deck[T].n>=5)o.push_back({PLAY,c});break;case K_god:if(hand[T].n>1)o.push_back({PLAY,c});break;case K_injury:for(int j=0;j<hand[T].n;j++)if(hand[T].a[j]!=c)o.push_back({PLAY,c,hand[T].a[j]});break;
        case K_press:case K_photograph:for(i8 p=1;p<5;p++)if(cells[p].card>=0&&!(seen>>cells[p].card&1))o.push_back({PLAY,c,p});break;
        case K_coldtrail:for(i8 p=1;p<5;p++)if(cells[p].card>=0&&cells[p].heat)o.push_back({PLAY,c,p});break;
        case K_fire:for(i8 p=0;p<5;p++)for(int j=0;j<cells[p].doors.n;j++){i8 d=cells[p].doors.a[j];if(key(d)!=K_front)o.push_back({PLAY,c,p,(i8)j});}break;
        default:o.push_back({PLAY,c});}}
    for(int i=0;i<table[side].n;i++){i8 c=table[side].a[i];if(usedc>>c&1)continue;if(key(c)==K_archivist&&acts>=1){for(i8 p=1;p<5;p++)if(cells[p].card>=0)for(int j=0;j<hand[G].n;j++)o.push_back({USE,c,p,hand[G].a[j]});}
      if(key(c)==K_briefcase)for(int j=0;j<hand[T].n;j++)o.push_back({USE,c,hand[T].a[j]});
      if(key(c)==K_ilya&&m>=n_ilya)for(i8 p=1;p<5;p++)if(cells[p].card>=0&&!(seen>>cells[p].card&1))o.push_back({USE,c,p});}}
  void moves(vector<Move>&o)const{o.clear();int s,k;if(!toMove(s,k))return;
    switch(k){
      case MAIN:o.push_back({END});if(s==G){if(acts>=heatCost())for(i8 p=1;p<5;p++)if(cells[p].card>=0&&cells[p].heat<n_hot)o.push_back({HEAT,p});
          if(acts>0){o.push_back({GAIN});o.push_back({DRAW});for(i8 p=1;p<5;p++)if(canLock(p))o.push_back({LOCK,p});for(int i=0;i<hand[G].n;i++){i8 c=hand[G].a[i];if(cards[c]->door)for(i8 p=0;p<5;p++)if(cells[p].doors.n<3)o.push_back({PUT,c,p});}}
          if(acts>=layCost())for(int i=0;i<hand[G].n;i++)for(i8 p=1;p<5;p++)if(cells[p].card<0)o.push_back({LAY,hand[G].a[i],p});plays(G,o);
        }else{if(acts>0){o.push_back({GAIN});o.push_back({DRAW});}for(i8 p=0;p<5;p++)if(acts>=runCost(p)&&canRun(p))o.push_back({RUN,p});plays(T,o);}return;
      case ACLOSE:o.push_back({CLOSE});o.push_back({LEAVE});return; case ADOOR:doorMoves(o);return; case ALAST:o.push_back({OPEN});o.push_back({BACK});return;
      case ADROP:for(int i=0;i<hand[s].n;i++)o.push_back({DROP,hand[s].a[i]});return;
      default:{const Ask&a=asks[nask-1];for(int i=0;i<a.n;i++)o.push_back({PICK,a.o[i][0],a.o[i][1]});}}}
  int handLimit(int side)const{return n_limit+(side==T?n_safe_limit*count(T,K_safehouse):0);}
  void act(const Move&m){switch(m.v){
      case GAIN:acts--;gain(seat,n_gain);tell(seat?"T gain":"G gain");break; case DRAW:acts--;draw(seat);tell(seat?"T draw":"G draw");break; case END:ending=true;break;
      case DROP:hand[seat].remove(m.a);discard(m.a);tell(seat?"T drop":"G drop");break; case HEAT:acts-=heatCost();once|=O_HEAT;heat(m.a,1);tell("heat");break;
      case LAY:{acts-=layCost();once|=O_LAY;fromHand(m.a);Cell&c=cells[m.b];c.card=m.a;c.laid=turn;c.moved=-1;for(int i=count(G,K_ward);i>0;i--)heat(m.b,min(n_ward,(int)won[T].n));tell(kind(m.a)==MONSTER?"laid true":"laid lie");if(st)st->used[key(m.a)]++;break;}
      case PUT:acts--;fromHand(m.a);cells[m.b].doors.front(m.a);if(st){st->used[key(m.a)]++;tell(m.b?"door cell":"door office");}break;
      case LOCK:{acts--;int c=empty(m.a);seen&=~bit(c);scoreUp(G,c);tell("lock");wonIt(c,G);break;}
      case PLAY:play(m);break; case USE:{int c=m.a;if(st)st->used[key(c)]++;usedc|=bit(c);if(key(c)==K_archivist){acts--;Cell&x=cells[m.b];int old=x.card;x.card=m.c;x.laid=turn;x.moved=turn;fromHand(m.c);hand[G].push(old);tell("swap");}else if(key(c)==K_briefcase){hand[T].remove(m.b);discard(m.b);gain(T,n_sell);}else{money[T]-=n_ilya;look(m.b);}break;}
      case PICK:pick(m);break; case RUN:{acts-=runCost(m.a);breakIn(m.a);break;}
      case CLOSE:{int d=run.path.a[run.at];money[G]-=price(d,run.place);once|=O_CLOSED;shut|=bit(d);tell("close");break;}
      case LEAVE:run.passed|=bit(run.path.a[run.at]);run.at++;tell("leave");break;
      case BREAK:{int d=run.path.a[run.at];int n=toll(d,m.a,run.place);int f=min((int)run.purse,n);run.purse-=f;money[T]-=n-f;tell("break");tell("break paid",n);passed(d,true);if(over<0){if(key(m.a)==K_venn){if(key(d)!=K_front)wreck(d);}else if(key(m.a)==K_lucid&&run.on&&run.place!=0)look(run.place);}break;}
      case WAY:{int c=m.a,d=run.path.a[run.at];tell("way");if(key(c)==K_redline){usedc|=bit(c);burn(n_red_wall);if(over<0&&run.on)passed(d,false);}else{loseTable(c);passed(d,false);}break;}
      case TAKE:{int d=run.path.a[run.at],n=bite(d,run.place);const Card*k=cards[d];run.at++;tell("take");if(k->door==SHOT)burn(n);else if(run.place==0)run.heat+=n;else heat(run.place,n);
        if(over<0){if(k->key==K_team)taken(d);else if(k->key==K_siren){for(int p=1;p<5;p++)if(cells[p].card>=0&&(!run.on||p!=run.place))heat(p,1);}else if(k->key==K_theater)run.trapped=true;}break;}
      case BACK:run.on=false;tell("back");{Zone t=table[G];for(int i=0;i<t.n;i++)if(key(t.a[i])==K_janitor){draw(G,n_janitor_c);gain(G,n_janitor_m);}for(int i=0;i<table[T].n;i++)if(key(table[T].a[i])==K_motorcade&&!(once&O_MOTOR)){once|=O_MOTOR;gain(T,n_motorcade);}}break;
      case OPEN:open();break;}}
  void look(int p){int x=cells[p].card;if(x>=0&&!(seen>>x&1)){seen|=bit(x);tell("look");if(key(x)==K_portrait){burn(cells[p].heat);if(cells[p].heat)tell("gazed");}if(over<0&&key(table[G].a[0])==K_vale&&kind(x)!=MONSTER){gain(G,n_vale_l);draw(G,n_vale_ld);}}}
  void taken(int d){Ask&a=ask(G,ACREW,d);for(int i=0;i<table[T].n;i++)if(kind(table[T].a[i])==CREW)opt(a,table[T].a[i]);if(a.n==1){nask--;loseTable(a.o[0][0]);tell("arrest");}else unask();}
  void fromHand(int c){u64 h=0;for(int i=0;i<hand[G].n;i++)h|=bit(hand[G].a[i]);hand[G].remove(c);if(watch[T])seen|=bit(c);else{u64 k=seen&h;if(!(shown&~seen&~shut))shown=since=0;shown|=k;seen&=~h;if(shown)since|=bit(c);}}
  u64 lost()const{return watch[T]?0:shown&~seen&~shut;} // cards the thieves have seen in the guards' hand and cannot place any more: they lie there still or were laid since
  void wonIt(int c,int side){check();if(over>=0)return;switch(key(c)){case K_vending:if(side==G)gain(G,n_vending);break;case K_mold:if(side==G)draw(G,n_mold);break;
      case K_knife:burn(n_knife);break;
      case K_patient:(side==G?less:fewer)-=n_patient;break;case K_moth:watch[side]=true;break;case K_rain:if(side==T)money[T]=0;break;case K_static_:for(int p=1;p<5;p++)if(cells[p].card>=0)heat(p,n_static_);break;
      case K_heaven:backs(side,side,c,n_heaven,-1);break;}}
  void backs(int seat_,int side,int c,int left,int notc){if(!gone[side].n)return;Ask&a=ask(seat_,ABACK,c);opt(a,-2,0);for(int i=0;i<gone[side].n&&a.n<32;i++)if(gone[side].a[i]!=notc)opt(a,gone[side].a[i],left);}
  void play(const Move&m){int c=m.a,side=seat;const Card*k=cards[c];acts--;money[side]-=k->cost;hand[side].remove(c);shown&=~bit(c);since&=~bit(c);if(st)st->used[k->key]++;if(k->kind==ORDER||k->kind==JOB)gone[side].push(c);else table[side].push(c);
    switch(k->key){case K_drill:heat(m.b,n_drill);break;case K_lockdown:for(int i=0;i<cells[m.b].doors.n;i++)shut|=bit(cells[m.b].doors.a[i]);break;
      case K_rotation:{Cell&a=cells[m.b],&b=cells[m.c];swap(a.card,b.card);swap(a.laid,b.laid);a.moved=b.moved=turn;break;}
      case K_relocation:{int h=cells[m.b].heat,x=empty(m.b);hand[G].push(x);gain(G,n_relocation*h+n_relocation);break;}
      case K_broadcast:burn(n_broadcast+min(2,runs));break;case K_directive:fewer+=n_directive;break;
      case K_bonfire:{int n=hand[G].n;for(int i=0;i<n;i++){seen&=~bit(hand[G].a[i]);discard(hand[G].a[i]);}hand[G].n=0;draw(G,n);break;}
      case K_coverstory:for(int i=0;i<hand[G].n;i++)seen|=bit(hand[G].a[i]);gain(G,n_coverstory);break;
      case K_deepwell:{Zone t;for(int i=max(0,deck[G].n-n_deepwell);i<deck[G].n;i++)t.push(deck[G].a[i]);t.sort();Ask&a=ask(G,AFIND,c);for(int i=0;i<t.n;i++)opt(a,t.a[i]);unask();break;}
      case K_rewrite:{int x=m.b,p=m.c;won[T].remove(x);score[T]-=plus[x];plus[x]=0;cells[p].card=x;cells[p].laid=turn;cells[p].moved=-1;seen|=bit(x);heat(p,n_rewrite);tell("rescue");break;}
      case K_sprint:{Zone t;for(int i=max(0,deck[T].n-n_sprint);i<deck[T].n;i++)t.push(deck[T].a[i]);t.sort();Ask&a=ask(T,AFIND,c);for(int i=0;i<t.n;i++)opt(a,t.a[i]);unask();break;}
      case K_press:if(money[G]<n_press)look(m.b);else{Ask&a=ask(G,APRESS,c);opt(a,0,m.b);opt(a,1,m.b);}break;
      case K_blackout:breakIn(m.b);if(run.on)run.dark=true;break;case K_sideways:breakIn(m.b);if(run.on)run.path.removeAt(run.path.n-1-m.c);break;case K_oracle:breakIn(m.b);if(run.on)run.called=true;break;
      case K_photograph:look(m.b);for(int i=0;i<cells[m.b].doors.n;i++)seen|=bit(cells[m.b].doors.a[i]);break;
      case K_embassy:{Zone t;for(int i=0;i<deck[T].n;i++)if(kind(deck[T].a[i])==CREW&&cards[deck[T].a[i]]->cost<=money[T])t.push(deck[T].a[i]);t.sort();Ask&a=ask(T,AFIND,c);for(int i=0;i<t.n;i++)opt(a,t.a[i]);unask();break;}
      case K_coldtrail:{int n=cells[m.b].heat;heat(m.b,-n);gain(T,n);break;}case K_fire:wreck(cells[m.b].doors.a[m.c]);break;case K_riot:gain(G,-n_riot);break;case K_picket:fewer-=n_picket;draw(T,1);break;
      case K_stampede:once|=O_FREE;break;case K_bell:draw(T,n_ring);break;case K_injury:burnThis(m.b);gain(T,n_injury);break;case K_god:{int n=hand[T].n;burn(n);draw(T,n);break;}
      case K_shepherd:{Ask&a=ask(T,ABACK,c);opt(a,-2,0);for(int i=0;i<gone[T].n&&a.n<32;i++)if(gone[T].a[i]!=c)opt(a,gone[T].a[i],n_shepherd);break;}}}
  void pick(const Move&m){Ask a=asks[--nask];int c=a.card,x=m.a;switch(a.kind){case APRESS:if(x){gain(G,-n_press);gain(T,n_press);tell("press paid");}else{look(m.b);tell("press shown");}break;
      case AFIND:deck[a.seat].remove(x);if(key(c)==K_embassy){money[T]-=cards[x]->cost;table[T].push(x);shuffle(deck[T]);break;}hand[a.seat].push(x);if(key(c)==K_sprint&&a.n>4){Ask&b=ask(T,AFIND,c);for(int i=0;i<a.n;i++)if(a.o[i][0]!=x)opt(b,a.o[i][0]);}else shuffle(deck[a.seat]);break;case ACREW:loseTable(x);tell("arrest");break;case AHEAT:heat(x,m.b);break;
      case ATRADE:{int p=run.place;if(x<0){takeAway(c,p);break;}hand[G].remove(x);hand[G].push(c);marks&=~bit(c);cells[p].card=x;seen&=~bit(c);tell("trade");reveal(p);break;}
      case ABACK:{if(x==-2)break;int side=cards[x]->side;gone[side].remove(x);hand[side].push(x);if(m.b>1){if(key(c)==K_shepherd){bool any=false;for(int i=0;i<gone[T].n;i++)any|=gone[T].a[i]!=c;if(any){Ask&b=ask(T,ABACK,c);opt(b,-2,0);for(int i=0;i<gone[T].n&&b.n<32;i++)if(gone[T].a[i]!=c)opt(b,gone[T].a[i],m.b-1);}}else backs(side,side,c,m.b-1,-1);}break;}}}
  void breakIn(int p){once|=(u64)O_RAN<<p;if(p==0)once|=O_OFFICE;runs++;run=Run();run.on=true;run.place=p;run.path=cells[p].doors;tell("runs");if(!p)tell("runs office");
    for(int i=0;i<table[G].n;i++){int k=key(table[G].a[i]);if(k==K_auditor)gain(G,n_auditor);if(k==K_rem)for(int q=1;q<5;q++)if(q!=p&&cells[q].card>=0)heat(q,n_rem);}for(int i=0;i<table[T].n;i++)if(key(table[T].a[i])==K_van)run.purse+=n_van;}
  void passed(int d,bool broken){run.at++;if(broken){bool first=!(once&O_BROKE);once|=O_BROKE;if(key(d)==K_hallway)plus[d]++;else if(key(d)==K_lattice)wreck(d);Zone t=table[T];for(int i=0;i<t.n;i++){int k=key(t.a[i]);if(k==K_kane&&first&&key(d)!=K_front)wreck(d);if(k==K_halokey&&run.on&&run.at>=run.path.n&&run.place!=0)look(run.place);}}}
  bool walk(){if(run.at>=run.path.n){if(run.met&&!run.trapped&&!run.asked){run.asked=true;return false;}open();return true;}
    int d=run.path.a[run.at];if(!cells[run.place].doors.has(d)){run.at++;return true;}
    if(shut>>d&1){if(!(run.passed>>d&1)){run.passed|=bit(d);run.met++;tell("met");}return false;}
    if(run.dark||(run.passed>>d&1)||price(d,run.place)>money[G]){run.at++;return true;}return false;}
  void open(){int p=run.place;if(p==0){if(!hand[G].n){run.on=false;return;}int c=hand[G].a[roll(hand[G].n)];seen|=bit(c);tell("open office");if(kind(c)==MONSTER)face(c,p);else{int h=run.heat;run.on=false;if(h)burn(h);}return;}reveal(p);}
  void reveal(int p){int c=cells[p].card;if(c<0){run.on=false;return;}tell(kind(c)==MONSTER?"open true":"open lie");seen|=bit(c);if(kind(c)==MONSTER){face(c,p);return;}int h=cells[p].heat,n=run.called?0:lieTakes(c,h);empty(p);seen&=~bit(c);discard(c);bool called=run.called;run.on=false;if(called)gain(T,h);{int saved=boughtOff(n);n-=saved;gain(T,-n_bail*saved);if(saved)tell("bailed",saved);}tell("lie burn",n);tell("lie heat",h);burn(n);
    if(over<0)switch(key(c)){case K_folder:{bool any=false;for(int i=0;i<table[T].n;i++)any|=kind(table[T].a[i])==CREW;if(any)taken(c);break;}case K_curfew:acts=0;break;case K_ghost:gone[G].remove(c);hand[G].push(c);seen|=bit(c);break;
        case K_box:if(h){Ask&a=ask(G,AHEAT,c);for(int q=1;q<5;q++)if(cells[q].card>=0)opt(a,q,h);unask();}break;}
    if(over<0){for(int i=count(G,K_theatre);i>0;i--)draw(G,n_theatre);if(key(table[G].a[0])==K_vale)gain(G,n_vale_m);for(int i=count(T,K_redstring);i>0;i--)draw(T,n_redstring);}}
  void face(int c,int p){int k=key(c);if(k==K_saint){burn(n_saint);if(over>=0)return;}else if(k==K_ocean){if(money[T]<n_ocean){run.on=false;tell("stays");return;}gain(T,-n_ocean);}else if(k==K_mirror&&p!=0&&!(marks>>c&1)){marks|=bit(c);empty(p);hand[G].push(c);run.on=false;tell("slips");return;}takeAway(c,p);}
  void takeAway(int c,int p){run.on=false;if(p==0)hand[G].remove(c);else empty(p);seen&=~bit(c);scoreUp(T,c);once|=O_STOLE;tell(p?"steal cell":"steal office");wonIt(c,T);if(over<0){if(key(table[G].a[0])==K_salt){gain(G,n_salt_m);draw(G,n_salt_c);}if(key(table[T].a[0])==K_graves)gain(T,n_graves);}}
  void settle(){while(over<0&&!nask){if(run.on){if(!walk())return;}else if(ending){if(hand[seat].n>handLimit(seat))return;nextTurn();}else return;}}
  void apply(const Move&m){act(m);settle();}
  void nextTurn(){ending=false;if(seat==T)for(auto&x:cells)for(int i=0;i<x.doors.n;i++)if(key(x.doors.a[i])==K_vault&&(shut>>x.doors.a[i]&1)){shut&=~bit(x.doors.a[i]);seen|=bit(x.doors.a[i]);}startTurn(1-seat);}
  void startTurn(int side){turn++;seat=side;if(turn>n_maxturns){finish(T,"time");return;}once=0;usedc=0;int&l=side==G?fewer:less;acts=max(1,(side==G?n_ga:n_ta)+l);l=0;if(side==T)runs=0;draw(side);
    Zone t=table[side];for(int i=0;i<t.n;i++){int k=key(t.a[i]);if(k==K_budget){int n=0;for(int p=1;p<5;p++)n+=cells[p].card>=0;gain(G,n_budget*n);}else if(k==K_annex){for(int p=1;p<5;p++)if(cells[p].card>=0&&cells[p].heat>0)heat(p,n_annex);}}}
  bool hiddenT(int c)const{if((seen>>c&1)||(shut>>c&1))return false;if(hand[G].has(c))return !watch[T];if(deck[G].has(c))return true;for(auto&x:cells)if(x.card==c||x.doors.has(c))return true;return false;}
};
struct Deck { string name; int side; int boss; vector<int> cards; };
static Site deal(const Deck&g,const Deck&t,u64 seed){Site s;static thread_local const Card* STORE[256][64];static thread_local int ring=0;s.cards=STORE[ring++&255];s.st=nullptr;s.rng=seed;s.turn=0;s.seat=G;s.acts=0;s.over=-1;s.cause="";s.nask=0;s.ending=false;s.less=s.fewer=s.runs=0;s.once=s.usedc=0;s.shut=s.seen=s.marks=0;s.shown=s.since=0;s.watch[0]=s.watch[1]=false;s.flags1=0;memset(s.plus,0,sizeof s.plus);int k=0;
  for(int side=0;side<2;side++){const Deck&d=side?t:g;Vec<40> mixed;static thread_local vector<int> keys;keys=d.cards;for(int i=(int)keys.size()-1;i>0;i--){int j=s.roll(i+1);swap(keys[i],keys[j]);}for(size_t i=0;i<keys.size();i++){s.deck[side].push(k+i);s.cards[k+i]=&BOOK[keys[i]];}k+=keys.size();s.shuffle(s.deck[side]);}
  s.table[0].push(k);s.table[1].push(k+1);s.cards[k]=&BOOK[g.boss];s.cards[k+1]=&BOOK[t.boss];k+=2;s.cells[0].doors.push(k);s.shut|=1ULL<<k;s.cards[k]=&BOOK[K_front];k++;s.ncards=k;s.money[0]=n_start_money;s.money[1]=n_start_money+n_more_money;s.score[0]=s.score[1]=0;s.draw(0,n_start_hand);s.draw(1,n_start_hand+n_more_hand);s.startTurn(G);return s;}
