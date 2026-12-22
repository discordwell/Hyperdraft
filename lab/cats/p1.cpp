// Skeleton probe: vanilla cats (number + breed). ISMCTS (multi-observer) on both sides.
#include <bits/stdc++.h>
#include <thread>
#include <atomic>
using namespace std;
typedef uint64_t u64;
struct Rng{u64 s;Rng(u64 x=1):s(x*0x9E3779B97F4A7C15ull+12345){}u64 next(){s^=s<<13;s^=s>>7;s^=s<<17;return s;}int below(int n){return (int)((next()>>33)%n);}double u(){return (next()>>11)*(1.0/9007199254740992.0);}};
// ---- options
struct Opt{int placeBy=1;/*0 winner picks,1 leader picks*/ int leadOrder=0;/*0 alternate,1 winner leads,2 loser leads*/
 int boostPerCat=0;/*0: +1 per 2 cats, 1: +1 per cat*/ int couchPts=0,sunPts=2,bowlPts=3,bowlCap=4; int over=1;/*0 flat1,1 zero,2 minus one each,3 empties*/
 int tieLeader=1; int sleek=0,fluffy=0,scrappy=0,sneaky=0; int leadBonus=0; int rounds=10; int couchCap=99; int its=1500;int couchMax=99;int couchPlay=0,sharedBowl=0,refill=0;} ;
static Opt O;
enum{SLEEK,FLUFFY,SCRAPPY,SNEAKY};
struct Card{int num,breed;};
struct Game{Card c[2][20];int deck=15;};
struct St{const Game*g;signed char hand[2][8],nh[2],lib[2][20],nl[2];signed char np[2][3];signed char round,phase,leader;signed char lc,lp;signed char win,wn;int8_t cc;};
enum{LEAD,ANSWER,CHOOSE,OVER};
static int mover(const St&s){if(s.phase==LEAD)return s.leader;if(s.phase==ANSWER)return 1-s.leader;return s.win;}
static int boost(const St&s,int p){int n=min((int)s.np[p][0],O.couchMax);return O.boostPerCat?n:n/2;}
static int bowlPts(int n){if(n<=O.bowlCap)return n*O.bowlPts;switch(O.over){case 0:return n;case 1:return 0;case 2:return -n;}return 0;}
static int score(const St&s,int p){return s.np[p][0]*O.couchPts+s.np[p][1]*O.sunPts+bowlPts(s.np[p][2]);}
struct Stat{long tricks=0,leadw=0,place[3]={0,0,0},over=0,games=0,seat0=0,feeds=0;};
static thread_local Stat*LOG=nullptr;
static void deal(St&s,int p){while(s.nh[p]<5&&s.nl[p]>0)s.hand[p][s.nh[p]++]=s.lib[p][--s.nl[p]];}
static void addTo(St&s,int p,int pl,int n){if(pl==0&&s.np[p][0]+n>O.couchCap)pl=1;int b=s.np[p][pl];s.np[p][pl]+=n;if(pl==2&&b<=O.bowlCap&&b+n>O.bowlCap){if(LOG)LOG->over++;if(O.over==3)s.np[p][2]=0;}if(LOG&&n)LOG->place[pl]+=n;}
static void nextRound(St&s,int winner){if(s.nh[0]==0&&s.nh[1]==0){deal(s,0);deal(s,1);}s.round++;if(s.round>O.rounds){s.phase=OVER;return;}if(O.leadOrder==0)s.leader=1-s.leader;else if(O.leadOrder==3){if(s.round==6){int d=score(s,0)-score(s,1);s.leader=d<0?0:1;}else s.leader=1-s.leader;}else if(O.leadOrder==4){if(s.round!=6)s.leader=1-s.leader;}else if(O.leadOrder==5){int r=s.round-1;static const int L[10]={0,1,1,0,0,1,1,0,0,1};s.leader=L[r%10];}else if(O.leadOrder==1)s.leader=winner;else s.leader=1-winner;s.phase=LEAD;}
static void take(St&s,int w,int pl,int wc,int lc){int n=2;const Card&L=s.g->c[1-w][lc];if(O.fluffy&&L.breed==FLUFFY){n=1;addTo(s,1-w,pl,1);}addTo(s,w,pl,n);nextRound(s,w);}
static int val(const St&s,int p,int c,bool lead){const Card&k=s.g->c[p][c];return k.num+boost(s,p)+(lead?O.leadBonus:0);}
static bool leaderWins(const St&s,int ac){int l=s.leader,a=1-l;int lv=val(s,l,s.lc,true),av=val(s,a,ac,false);bool low=O.scrappy&&s.g->c[l][s.lc].breed==SCRAPPY;if(lv==av)return O.tieLeader;return low?lv<av:lv>av;}
static int moves(const St&s,int*m){int n=0;if(s.phase==LEAD){for(int i=0;i<s.nh[s.leader];i++)if(O.placeBy)for(int p=0;p<3;p++)m[n++]=s.hand[s.leader][i]*4+p;else m[n++]=s.hand[s.leader][i]*4;}
 else if(s.phase==ANSWER){int a=1-s.leader;for(int i=0;i<s.nh[a];i++)m[n++]=s.hand[a][i]*4;}else if(s.phase==CHOOSE){for(int p=0;p<3;p++)m[n++]=p;}return n;}
static void rem(St&s,int p,int c){for(int i=0;i<s.nh[p];i++)if(s.hand[p][i]==c){s.hand[p][i]=s.hand[p][--s.nh[p]];return;}abort();}
static void apply(St&s,int m){if(s.phase==LEAD){int c=m>>2;rem(s,s.leader,c);s.lc=c;s.lp=m&3;s.phase=ANSWER;return;}
 if(s.phase==ANSWER){int a=1-s.leader,c=m>>2;rem(s,a,c);bool lw=leaderWins(s,c);int w=lw?s.leader:a;int wc=lw?s.lc:c,lc=lw?c:s.lc;if(LOG){LOG->tricks++;LOG->leadw+=lw;}
  bool choose=!O.placeBy||(O.sleek&&s.g->c[w][wc].breed==SLEEK);if(choose){s.win=w;s.cc=lc;s.wn=wc;s.phase=CHOOSE;return;}take(s,w,s.lp,wc,lc);return;}
 take(s,s.win,m,s.wn,s.cc);}
// ---- MO-ISMCTS
struct Node{int first=-1;int n=0;double w=0;int avail=0;int key=0;int next=-1;};
struct Tree{vector<Node>v;Tree(){v.reserve(400000);v.push_back(Node());}int child(int nd,int key){for(int c=v[nd].first;c>=0;c=v[c].next)if(v[c].key==key)return c;Node x;x.key=key;x.next=v[nd].first;v.push_back(x);v[nd].first=v.size()-1;return v.size()-1;}};
static void redeal(St&s,int me,Rng&r){int o=1-me;int pool[20],n=0;bool hid=s.phase==ANSWER&&s.leader==o&&O.sneaky&&s.g->c[o][s.lc].breed==SNEAKY;
 for(int i=0;i<s.nh[o];i++)pool[n++]=s.hand[o][i];for(int i=0;i<s.nl[o];i++)pool[n++]=s.lib[o][i];if(hid)pool[n++]=s.lc;
 for(int i=n-1;i>0;i--)swap(pool[i],pool[r.below(i+1)]);
 if(hid){for(int i=0;i<n;i++)if(s.g->c[o][pool[i]].breed==SNEAKY){s.lc=pool[i];pool[i]=pool[--n];break;}for(int i=n-1;i>0;i--)swap(pool[i],pool[r.below(i+1)]);}
 for(int i=0;i<s.nh[o];i++)s.hand[o][i]=pool[--n];for(int i=0;i<s.nl[o];i++)s.lib[o][i]=pool[--n];
 for(int i=s.nl[me]-1;i>0;i--)swap(s.lib[me][i],s.lib[me][r.below(i+1)]);}
static double result(const St&s){int d=score(s,0)-score(s,1);double b=d>0?1:d<0?0:.5;return .85*b+.15*(1/(1+exp(-d/6.0)));}
static int search(const St&root,int me,int its,Rng&r,double*val0=nullptr){int m0[64];int n0=moves(root,m0);if(n0==1)return m0[0];static thread_local Tree*tp[2]={new Tree,new Tree};for(int k=0;k<2;k++){tp[k]->v.clear();tp[k]->v.push_back(Node());}Tree&A=*tp[0];Tree&B=*tp[1];Tree*T[2]={&A,&B};
 for(int it=0;it<its;it++){St s=root;redeal(s,me,r);int nd[2]={0,0};int path[2][64],pl[2]={0,0};bool ex[2]={false,false};
  while(s.phase!=OVER){int p=mover(s);int m[64];int n=moves(s,m);int mv;Tree&t=*T[p];
   if(ex[p]||nd[p]<0){mv=m[r.below(n)];}
   else{int ch[64];int un[64],nu=0;for(int i=0;i<n;i++){ch[i]=t.child(nd[p],m[i]);t.v[ch[i]].avail++;if(!t.v[ch[i]].n)un[nu++]=i;}
    int k;if(nu){k=un[r.below(nu)];ex[p]=true;}else{double best=-1;k=0;for(int i=0;i<n;i++){Node&c=t.v[ch[i]];double u=c.w/c.n+0.5*sqrt(log((double)c.avail)/c.n)+1e-9*r.below(100);if(u>best){best=u;k=i;}}}
    mv=m[k];nd[p]=ch[k];path[p][pl[p]++]=ch[k];}
   int q=1-p;int key=1000+mv;bool hid=false;int lc=s.lc,ld=s.leader;int ph=s.phase;if(ph==LEAD&&O.sneaky&&s.g->c[p][mv>>2].breed==SNEAKY){key=5000+(mv&3);}
   if(ph==ANSWER&&O.sneaky&&s.g->c[ld][lc].breed==SNEAKY)hid=true;
   apply(s,mv);
   if(!ex[q]&&nd[q]>=0){int c=T[q]->child(nd[q],key);nd[q]=c;path[q][pl[q]++]=c;}
   if(hid&&!ex[p]&&nd[p]>=0){int c=T[p]->child(nd[p],9000+lc);nd[p]=c;path[p][pl[p]++]=c;}
  }
  double v=result(s);for(int p=0;p<2;p++)for(int i=0;i<pl[p];i++){Node&c=T[p]->v[path[p][i]];c.n++;c.w+=p==0?v:1-v;}
 }
 Tree&t=*T[me];int best=m0[0],bn=-1;for(int i=0;i<n0;i++){int c=t.child(0,m0[i]);if(t.v[c].n>bn){bn=t.v[c].n;best=m0[i];if(val0)*val0=t.v[c].w/max(1,t.v[c].n);}}return best;}
// ---- greedy: one trick ahead with plain worths
static double worth(const St&s,int p,int pl,int n){int left=O.rounds-s.round;if(pl==0)return n*(O.boostPerCat?0.55:0.28)*left*O.sunPts/2+n*O.couchPts;if(pl==1)return n*O.sunPts;return bowlPts(s.np[p][2]+n)-bowlPts(s.np[p][2]);}
static double trickWorth(const St&s,int w,int wc,int lc,int me){int pl=s.lp;int n=2;int lo=1-w;double e=0;if(O.fluffy&&s.g->c[lo][lc].breed==FLUFFY)n=1;bool ch=!O.placeBy||(O.sleek&&s.g->c[w][wc].breed==SLEEK);if(ch){double b=-99;for(int p=0;p<3;p++){double x=worth(s,w,p,n);if(x>b){b=x;pl=p;}}}e=worth(s,w,pl,n);if(n==1)e-=worth(s,lo,pl,1);return w==me?e:-e;}
static int greedy(const St&s,int me,Rng&r){int m[64];int n=moves(s,m);if(n==1)return m[0];
 if(s.phase==CHOOSE){int b=0;double bv=-99;for(int i=0;i<n;i++){double x=worth(s,me,m[i],2);if(x>bv){bv=x;b=m[i];}}return b;}
 if(s.phase==ANSWER){bool hid=O.sneaky&&s.g->c[1-me][s.lc].breed==SNEAKY;double bv=-1e9;int b=m[0];for(int i=0;i<n;i++){double v=0;for(int k=0;k<(hid?6:1);k++){St t=s;if(hid)redeal(t,me,r);bool lw=leaderWins(t,m[i]>>2);int w=lw?t.leader:me;v+=trickWorth(t,w,lw?t.lc:m[i]>>2,lw?m[i]>>2:t.lc,me)/(hid?6:1);}v-=0.15*s.g->c[me][m[i]>>2].num;if(v>bv){bv=v;b=m[i];}}return b;}
 double tot[64]={0};for(int k=0;k<6;k++){St t=s;redeal(t,me,r);for(int i=0;i<n;i++){St u=t;apply(u,m[i]);int o=1-me;int am[64];int an=moves(u,am);double bv=-1e9,mine=0;for(int j=0;j<an;j++){bool lw=leaderWins(u,am[j]>>2);double v=trickWorth(u,lw?me:o,lw?u.lc:am[j]>>2,lw?am[j]>>2:u.lc,o);double vv=v-0.15*u.g->c[o][am[j]>>2].num;if(vv>bv){bv=vv;mine=-v;}}tot[i]+=mine;}}
 int b=0;double bv=-1e9;for(int i=0;i<n;i++){double v=tot[i]/6-0.15*s.g->c[me][m[i]>>2].num;if(v>bv){bv=v;b=m[i];}}return b;}
// couch rusher: search picks the card, the place is always the couch while it is his to pick
static int rush(const St&s,int me,int its,Rng&r){int m=search(s,me,its,r);if(s.phase==LEAD&&O.placeBy)return (m&~3);if(s.phase==CHOOSE)return 0;return m;}
static Game mkGame(Rng&r){Game g;for(int p=0;p<2;p++){for(int i=0;i<15;i++){g.c[p][i].num=1+ (i*10)/15;g.c[p][i].breed=0;}int b[15];for(int i=0;i<15;i++)b[i]=i%4;for(int i=14;i>0;i--)swap(b[i],b[r.below(i+1)]);for(int i=0;i<15;i++)g.c[p][i].breed=b[i];}return g;}
static St start(const Game&g,Rng&r){St s;memset(&s,0,sizeof s);s.g=&g;for(int p=0;p<2;p++){s.nl[p]=15;for(int i=0;i<15;i++)s.lib[p][i]=i;for(int i=14;i>0;i--)swap(s.lib[p][i],s.lib[p][r.below(i+1)]);deal(s,p);}s.round=1;s.leader=0;s.phase=LEAD;return s;}
struct Tot{long n=0;double a=0,seat0=0;Stat st;long dec=0,same=0;double pts=0;double half=0,halfn=0;long feed=0,lead=0;long rp[10][3]={};long changes=0;double margin=0;};
// kinds: 0 search,1 greedy,2 rush,3 random
static void play(int ka,int kb,u64 seed,Tot&T,int swapSeats){Rng r(seed);Game g=mkGame(r);St s=start(g,r);Rng r2(seed*77+swapSeats);Stat st;int kinds[2]={swapSeats?kb:ka,swapSeats?ka:kb};int hs=0;int lastSign=0;
 while(s.phase!=OVER){int p=mover(s);int k=kinds[p];int m;if(k==0)m=search(s,p,O.its,r2);else if(k==1)m=greedy(s,p,r2);else if(k==2)m=rush(s,p,O.its,r2);else{int mm[64];int n=moves(s,mm);m=mm[r2.below(n)];}
  if(k==0&&ka==0&&kb==0){int mm[64];if(moves(s,mm)>1){T.dec++;T.same+=greedy(s,p,r2)==m;}if(s.phase==LEAD){T.lead++;T.rp[s.round-1][m&3]++;int o=1-p;if(O.placeBy&&(m&3)==2&&s.np[o][2]+2>O.bowlCap&&s.np[o][2]<=O.bowlCap)T.feed++;}}
  int rd=s.round;LOG=&st;apply(s,m);LOG=nullptr;if(s.round!=rd){int d=score(s,0)-score(s,1);int sg=(d>0)-(d<0);if(sg&&lastSign&&sg!=lastSign)T.changes++;if(sg)lastSign=sg;if(rd==5)hs=sg;}
 }
 int d=score(s,0)-score(s,1);double w0=d>0?1:d<0?0:.5;T.n++;T.a+=swapSeats?1-w0:w0;T.seat0+=w0;T.pts+=(score(s,0)+score(s,1))/2.0;T.margin+=abs(d);if(hs&&d){T.halfn++;T.half+=(hs>0)==(d>0);}
 T.st.tricks+=st.tricks;T.st.leadw+=st.leadw;for(int i=0;i<3;i++)T.st.place[i]+=st.place[i];T.st.over+=st.over;}
static Tot run(int ka,int kb,int N,int threads,u64 seed0){vector<Tot>tt(threads);atomic<int>nx(0);vector<thread>th;for(int t=0;t<threads;t++)th.emplace_back([&,t]{int i;while((i=nx++)<N)play(ka,kb,seed0+i/2,tt[t],i&1);});for(auto&x:th)x.join();Tot T;for(auto&x:tt){T.n+=x.n;T.a+=x.a;T.seat0+=x.seat0;T.st.tricks+=x.st.tricks;T.st.leadw+=x.st.leadw;for(int i=0;i<3;i++)T.st.place[i]+=x.st.place[i];T.st.over+=x.st.over;T.dec+=x.dec;T.same+=x.same;T.pts+=x.pts;T.half+=x.half;T.halfn+=x.halfn;T.feed+=x.feed;for(int i=0;i<10;i++)for(int j=0;j<3;j++)T.rp[i][j]+=x.rp[i][j];T.lead+=x.lead;T.changes+=x.changes;T.margin+=x.margin;}return T;}
int main(int c,char**v){int N=200,th=3;string name="";for(int i=1;i<c;i++){string a=v[i];auto e=a.find('=');string k=a.substr(0,e);int x=e==string::npos?1:atoi(a.c_str()+e+1);
#define K(n) if(k==#n)O.n=x;
 K(placeBy)K(leadOrder)K(boostPerCat)K(couchPts)K(sunPts)K(bowlPts)K(bowlCap)K(over)K(tieLeader)K(sleek)K(fluffy)K(scrappy)K(sneaky)K(leadBonus)K(rounds)K(couchCap)K(its)K(couchMax)K(couchPlay)K(sharedBowl)
 if(k=="N")N=x;if(k=="th")th=x;if(k=="breeds")O.sleek=O.fluffy=O.scrappy=O.sneaky=x;}
 for(int i=1;i<c;i++)name+=string(v[i])+" ";
 Tot h=run(0,0,N,th,1000);double pl=h.st.place[0]+h.st.place[1]+h.st.place[2];
 printf("%s\n  self: seat0 %.2f lead wins %.2f | cats couch %.2f sun %.2f bowl %.2f | overflow/game %.2f feeds/lead %.2f | as greedy %.2f | halftime leader wins %.2f lead changes %.1f | pts %.1f margin %.1f\n",name.c_str(),h.seat0/h.n,(double)h.st.leadw/h.st.tricks,h.st.place[0]/pl,h.st.place[1]/pl,h.st.place[2]/pl,(double)h.st.over/h.n,(double)h.feed/max(1L,h.lead),(double)h.same/max(1L,h.dec),h.half/max(1.0,h.halfn),(double)h.changes/h.n,h.pts/h.n,h.margin/h.n);
 printf("  leads c/s/b by round:");for(int i=0;i<10;i++)printf(" %ld/%ld/%ld",100*h.rp[i][0]/h.n,100*h.rp[i][1]/h.n,100*h.rp[i][2]/h.n);puts("");Tot g=run(0,1,N,th,5000);Tot ru=run(2,0,N,th,9000);Tot rn=run(1,3,N,th,3000);
 printf("  search v greedy %.2f | couch-rusher v search %.2f | greedy v random %.2f  (+-%.2f)\n",g.a/g.n,ru.a/ru.n,rn.a/rn.n,0.5/sqrt((double)N));fflush(stdout);}
