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

// six hand= its= n=<matches a pair and seat> kind=hh|rr|hr th= spec= seed= : one line a match
struct Rec{int d0,d1,k0,diff,forcedA,forcedAby[11],decA,leadw,over,left,half;};
static Rec play(int d0,int d1,int k0,int k1,u64 seed,u64 bot){Rec R{};R.d0=d0;R.d1=d1;R.k0=k0;Game g;memset(&g,0,sizeof g);const Deck*D[2]={&DK[d0],&DK[d1]};for(int p=0;p<2;p++){g.head[p]=D[p]->head;g.n[p]=14;for(int i=0;i<14;i++)g.c[p*16+i]=SP[D[p]->cats[i]];}
 Rng r(seed),r2(bot);St s=start(g,r,0);int kd[2]={k0,k1};Log lg;
 while(s.phase!=OVER){int p=mover(s),m;int mm[256];int n=moves(s,mm);if(s.phase<=ANSWER){R.decA++;if(n==1){R.forcedA++;R.forcedAby[s.round]++;}}
  m=kd[p]==0?search(s,p,O.its,r2):greedy(s,p,r2);int rd=s.round;LG=&lg;apply(s,m);LG=nullptr;if(s.round!=rd&&rd==5)R.half=score(s,0)-score(s,1);}
 R.diff=score(s,0)-score(s,1);R.leadw=lg.leadw;R.over=lg.over;R.left=s.nh[0]+s.nh[1];return R;}
int main(int c,char**v){int n=4;u64 seed=1;string kind="hh",only;for(int i=1;i<c;i++){string a=v[i];auto e=a.find('=');string k=a.substr(0,e),x=a.substr(e+1);if(k=="spec")readSpec(x.c_str());if(k=="hand")O.hand=stoi(x);if(k=="its")O.its=stoi(x);if(k=="n")n=stoi(x);if(k=="kind")kind=x;if(k=="only")only=x;if(k=="th")O.th=stoi(x);if(k=="seed")seed=stoll(x);}
 vector<array<int,5>>J;for(int k=0;k<n;k++)for(int a=0;a<6;a++)for(int b=0;b<6;b++){if(only.size()&&only.find(string(1,'0'+min(a,b))+string(1,'0'+max(a,b)))==string::npos)continue;if(kind=="hr"){J.push_back({a,b,k,0,1});J.push_back({a,b,k,1,0});}else J.push_back({a,b,k,kind=="rr",kind=="rr"});}
 atomic<int>nx(0);mutex mu;vector<thread>T;for(int t=0;t<O.th;t++)T.emplace_back([&]{int i;while((i=nx++)<(int)J.size()){auto j=J[i];u64 sd=seed*1000003+j[2]*1000+j[0]*6+j[1];Rec R=play(j[0],j[1],j[3],j[4],sd,sd*31+7+j[3]);lock_guard<mutex>q(mu);printf("%d %d %d %d %d %d %d %d %d %d",R.d0,R.d1,R.k0,R.diff,R.half,R.forcedA,R.decA,R.leadw,R.over,R.left);for(int k=1;k<11;k++)printf(" %d",R.forcedAby[k]);puts("");fflush(stdout);}});for(auto&t:T)t.join();}
