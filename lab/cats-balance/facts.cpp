#include "lab.h"
static int ITS2=0;static double C2=0;static double ROLL2=0,ROLL1=0;
static vector<Deck> DK={
{"Couch",KAREN,{MITTENS,CRUMPET,OTTOMAN,BRIG,WHISK,PRIMA,POMF,BISCUIT,TOBY,MARSH,DUCHESS,BURGLAR,PANCAKE,LANDLORD}},
{"Naptime",REGINALD,{BARTH,REGGIE,POMF,PILLOW,MARSH,TOBY,DOCTOR,CINN,BISCUIT,SNUGGLES,BRIG,TABITHA,DUCHESS,TUFTS}},
{"Snack",PRINCESS,{SNUGGLES,CINN,DINNERS,DOCTOR,TOBY,POMF,EDUARDO,EARL,WHISK,LANDLORD,CARNAGE,PANCAKE,ZOOMIES,TABITHA}},
{"Shadow",GARY,{UNOBS,INKBLOT,TWIN,KNIVES,WHISPER,LOAF,BURGLAR,JEALOUS,PANCAKE,DINNERS,STRANGER,GARYJR,EDUARDO,MAYHEM}},
{"Greg",GREG,{TUFTS,PHANTOM,PILLOW,STRANGER,INKBLOT,KNIVES,REGGIE,OTTOMAN,MAYHEM,BISCUIT,BARTH,CARNAGE,TWIN,GARYJR}},
{"Denial",KEVHEAD,{KEVIN,HAIRBALL,EARL,DINNERS,PHANTOM,LOAF,JEALOUS,ZOOMIES,LANDLORD,WHISPER,UNOBS,EDUARDO,PRIMA,CRUMPET}}};
static void readSpec(const char*path){ifstream f(path);string l;while(getline(f,l)){istringstream q(l);string k,n;q>>k;if(k=="num"){int x;q>>n>>x;bool ok=false;for(auto&s:SP)if(n==s.name){s.num=x;ok=true;}if(!ok){fprintf(stderr,"no cat %s\n",n.c_str());exit(1);}}
 if(k=="deck"){string h;q>>n>>h;const char*hn[7]={"-","karen","reginald","mayhem3","gary","greg","zoomies"};int hh=-1;for(int i=1;i<7;i++)if(h==hn[i])hh=i;vector<int>c;string x;while(q>>x){int j=-1;for(int i=1;i<NJ;i++)if(x==SP[i].name)j=i;if(j<0){fprintf(stderr,"no cat %s\n",x.c_str());exit(1);}c.push_back(j);}if(hh<0||c.size()!=14){fprintf(stderr,"deck %s %zu\n",n.c_str(),c.size());exit(1);}bool ok=false;for(auto&d:DK)if(n==d.name){d.cats=c;d.head=hh;ok=true;}if(!ok){fprintf(stderr,"no deck %s\n",n.c_str());exit(1);}}}}
struct Tot{long n=0;double seat0=0;double m[6][6]={},mn[6][6]={};Log lg;long dec=0,same=0,lead=0,feed=0,rp[10][3]={};double half=0,halfn=0,pts=0,margin=0;long ch=0;double cw[NJ]={},cn[NJ]={};long cl[NJ]={},ca[NJ]={};double a=0;long nchoice=0;double dw[6][NJ]={},dn[6][NJ]={};};
static void add(Tot&T,const Tot&x){T.n+=x.n;T.seat0+=x.seat0;for(int i=0;i<6;i++)for(int j=0;j<6;j++){T.m[i][j]+=x.m[i][j];T.mn[i][j]+=x.mn[i][j];}for(int i=0;i<3;i++)T.lg.cats[i]+=x.lg.cats[i];T.lg.over+=x.lg.over;T.lg.tricks+=x.lg.tricks;T.lg.leadw+=x.lg.leadw;T.lg.low+=x.lg.low;T.lg.hid+=x.lg.hid;T.dec+=x.dec;T.same+=x.same;T.lead+=x.lead;T.feed+=x.feed;T.half+=x.half;T.halfn+=x.halfn;T.pts+=x.pts;T.margin+=x.margin;T.ch+=x.ch;T.a+=x.a;T.nchoice+=x.nchoice;for(int i=0;i<6;i++)for(int j=0;j<NJ;j++){T.dw[i][j]+=x.dw[i][j];T.dn[i][j]+=x.dn[i][j];}for(int i=0;i<10;i++)for(int j=0;j<3;j++)T.rp[i][j]+=x.rp[i][j];for(int j=0;j<NJ;j++){T.cw[j]+=x.cw[j];T.cn[j]+=x.cn[j];T.lg.trig[j]+=x.lg.trig[j];T.cl[j]+=x.cl[j];T.ca[j]+=x.ca[j];}}
// kinds 0 search 1 greedy 2 couch-rusher 3 random
static void play(int d0,int d1,int k0,int k1,u64 seed,u64 bot,Tot&T,bool stat){Game g;memset(&g,0,sizeof g);const Deck*D[2]={&DK[d0],&DK[d1]};for(int p=0;p<2;p++){g.head[p]=O.heads?D[p]->head:0;g.n[p]=D[p]->cats.size();for(int i=0;i<g.n[p];i++)g.c[p*16+i]=SP[D[p]->cats[i]];}
 Rng r(seed),r2(bot);St s=start(g,r,0);int kd[2]={k0,k1};int last=0,hs=0;Log lg;bool saw[2][NJ]={};
 while(s.phase!=OVER){int p=mover(s),k=kd[p],m;int mm[256];int n=moves(s,mm);if(k==0){ROLL=O.roll;m=search(s,p,O.its,r2);ROLL=0;}else if(k==4){ROLL=ROLL2;CC=C2;m=search(s,p,ITS2,r2);ROLL=0;CC=O.c;}else if(k==5)m=thinker(s,p,r2,TK);else if(k==1)m=greedy(s,p,r2);else if(k==2){m=search(s,p,O.its,r2);if(s.phase==LEAD)m=m&~3;if(s.phase==PICK)m=0;}else m=mm[r2.below(n)];
  if(stat&&n>1&&s.phase<=ANSWER){T.dec++;T.same+=greedy(s,p,r2)==m;}
  if(s.phase==LEAD){T.lead++;T.rp[s.round-1][m&3]++;T.cl[sp(s,m>>2).job]++;saw[p][sp(s,m>>2).job]=1;if((m&3)==BOWL&&!sick(s,1-p)&&count(s,1-p,BOWL)+2>cap(s,1-p))T.feed++;}
  if(s.phase==ANSWER){T.ca[sp(s,m>>2).job]++;saw[p][sp(s,m>>2).job]=1;}if(s.phase>=PICK)T.nchoice++;
  int rd=s.round;LG=&lg;apply(s,m);LG=nullptr;if(s.round!=rd){int d=score(s,0)-score(s,1);int g2=(d>0)-(d<0);if(g2&&last&&g2!=last)T.ch++;if(g2)last=g2;if(rd==5)hs=g2;}}
 int d=score(s,0)-score(s,1);double w=d>0?1:d<0?0:.5;T.n++;T.seat0+=w;T.m[d0][d1]+=w;T.mn[d0][d1]++;T.pts+=(score(s,0)+score(s,1))/2.;T.margin+=abs(d);if(hs&&d){T.halfn++;T.half+=(hs>0)==(d>0);}
 for(int p=0;p<2;p++)for(int j=1;j<NJ;j++)if(saw[p][j]){T.cn[j]++;T.cw[j]+=p?1-w:w;if(d0!=d1){T.dn[p?d1:d0][j]++;T.dw[p?d1:d0][j]+=p?1-w:w;}}
 T.lg.over+=lg.over;T.lg.tricks+=lg.tricks;T.lg.leadw+=lg.leadw;T.lg.low+=lg.low;T.lg.hid+=lg.hid;for(int i=0;i<3;i++)T.lg.cats[i]+=lg.cats[i];for(int i=0;i<NJ;i++)T.lg.trig[i]+=lg.trig[i];}
static Tot run(int ka,int kb,int per,u64 sd,bool stat){vector<array<int,4>>jobs;for(int k=0;k<per;k++)for(int a=0;a<6;a++)for(int b=0;b<6;b++)jobs.push_back({a,b,k,0});int th=O.th;vector<Tot>tt(th);atomic<int>nx(0);vector<thread>v;
 for(int t=0;t<th;t++)v.emplace_back([&,t]{int i;while((i=nx++)<(int)jobs.size()){auto&j=jobs[i];u64 seed=sd+j[2]*1000+j[0]*6+j[1];if(ka==kb)play(j[0],j[1],ka,ka,seed,seed*31+7,tt[t],stat);else{double b=tt[t].seat0;play(j[0],j[1],ka,kb,seed,seed*31+7,tt[t],false);tt[t].a+=tt[t].seat0-b;b=tt[t].seat0;play(j[0],j[1],kb,ka,seed,seed*37+11,tt[t],false);tt[t].a+=1-(tt[t].seat0-b);}}});for(auto&x:v)x.join();Tot T;for(auto&x:tt)add(T,x);return T;}


// facts: served decks, search against search; one line for each trick with who plays what, and the state before it
int main(int c,char**v){int N=1000;u64 sd=1;O.its=2600;O.th=4;for(int i=1;i<c;i++){string a=v[i];if(a.rfind("spec=",0)==0){readSpec(a.c_str()+5);continue;}auto e=a.find('=');string k=a.substr(0,e);double x=atof(a.c_str()+e+1);if(k=="n")N=x;if(k=="its")O.its=x;if(k=="th")O.th=x;if(k=="seed")sd=x;}
 atomic<int>nx(0);mutex mu;vector<thread>th;for(int t=0;t<O.th;t++)th.emplace_back([&]{int i;while((i=nx++)<N){Rng r(sd*1000003+i);int a=r.below(6),b=r.below(5);if(b>=a)b++;Game g;memset(&g,0,sizeof g);int de[2]={a,b};
  for(int p=0;p<2;p++){auto&cs=DK[de[p]].cats;g.head[p]=DK[de[p]].head;g.n[p]=14;for(int k=0;k<14;k++)g.c[p*16+k]=SP[cs[k]];}
  St s=start(g,r,0);ostringstream o;o<<"G "<<a<<' '<<b;string T;
  auto state=[&](ostringstream&q){for(int p=0;p<2;p++)q<<' '<<score(s,p)<<' '<<boost(s,p)<<' '<<count(s,p,0)<<' '<<count(s,p,1)<<' '<<count(s,p,2)<<' '<<cap(s,p);};
  ostringstream q;while(s.phase!=OVER){int p=mover(s);int m=search(s,p,O.its,r);
   if(s.phase==LEAD){q<<"T "<<(int)s.round<<' '<<p<<' '<<(int)sp(s,m>>2).job<<' '<<(m&3)<<' '<<(int)s.nh[p];state(q);}
   if(s.phase==ANSWER){q<<" A "<<(int)sp(s,m>>2).job;St z=s;z.ac=m>>2;take(z,1-z.leader,m>>2);bool lw=leaderWins(z,m>>2);q<<' '<<(lw?(int)s.leader:1-(int)s.leader);int mm[256],nn=moves(s,mm),wi=0;for(int i=0;i<nn;i++){St y=s;take(y,1-y.leader,mm[i]>>2);wi+=!leaderWins(y,mm[i]>>2);}q<<" V "<<wi<<' '<<nn;}
   if(s.phase==PICK)q<<" P "<<m;if(s.phase==CHOOSE){if(m==PASS)q<<" C -1 0";else{int ct=m>>2,cp,cx;::find(s,ct,cp,cx);q<<" C "<<(int)jb(s,ct)<<' '<<cx*10+(m&3);}}
   int rd=s.round;apply(s,m);if(s.round!=rd)q<<"\n";}
  o<<' '<<score(s,0)<<' '<<score(s,1);
  lock_guard<mutex>l(mu);printf("%s\n%s",o.str().c_str(),q.str().c_str());}});for(auto&x:th)x.join();}
