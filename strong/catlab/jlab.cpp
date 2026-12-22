#include "labj.h"
static vector<Deck> DK={
{"Couch",KAREN,{MITTENS,CRUMPET,OTTOMAN,BRIG,WHISK,PRIMA,POMF,BISCUIT,TOBY,MARSH,DUCHESS,BURGLAR,PANCAKE,LANDLORD}},
{"Naptime",REGINALD,{BARTH,REGGIE,POMF,PILLOW,MARSH,TOBY,DOCTOR,CINN,BISCUIT,SNUGGLES,BRIG,TABITHA,DUCHESS,TUFTS}},
{"Snack",PRINCESS,{SNUGGLES,CINN,DINNERS,DOCTOR,TOBY,POMF,EDUARDO,EARL,WHISK,LANDLORD,CARNAGE,PANCAKE,ZOOMIES,TABITHA}},
{"Shadow",GARY,{UNOBS,INKBLOT,TWIN,KNIVES,WHISPER,LOAF,BURGLAR,JEALOUS,PANCAKE,DINNERS,STRANGER,GARYJR,EDUARDO,MAYHEM}},
{"Greg",GREG,{TUFTS,PHANTOM,PILLOW,STRANGER,INKBLOT,KNIVES,REGGIE,OTTOMAN,MAYHEM,BISCUIT,BARTH,CARNAGE,TWIN,GARYJR}},
{"Denial",KEVHEAD,{KEVIN,HAIRBALL,EARL,DINNERS,PHANTOM,LOAF,JEALOUS,ZOOMIES,LANDLORD,WHISPER,UNOBS,EDUARDO,PRIMA,CRUMPET}}};
static void readSpec(const char*path){ifstream f(path);string l;while(getline(f,l)){istringstream q(l);string k,n;q>>k;if(k=="num"){int x;q>>n>>x;bool ok=false;for(auto&s:SP)if(n==s.name){s.num=x;ok=true;}if(!ok){fprintf(stderr,"no cat %s\n",n.c_str());exit(1);}}
 if(k=="deck"){string h;q>>n>>h;const char*hn[7]={"-","karen","reginald","mayhem3","gary","greg","zoomies"};int hh=-1;for(int i=1;i<7;i++)if(h==hn[i])hh=i;vector<int>c;string x;while(q>>x){int j=-1;for(int i=1;i<NJ;i++)if(x==SP[i].name)j=i;if(j<0){fprintf(stderr,"no cat %s\n",x.c_str());exit(1);}c.push_back(j);}if(hh<0||c.size()!=14){fprintf(stderr,"deck %s %zu\n",n.c_str(),c.size());exit(1);}bool ok=false;for(auto&d:DK)if(n==d.name){d.cats=c;d.head=hh;ok=true;}if(!ok){fprintf(stderr,"no deck %s\n",n.c_str());exit(1);}}}}

struct Who{int its=2600,ahead=0;double c=.6;int sees=0;};
static Who parse(const char*a){Who w;sscanf(a,"%d,%d,%lf,%d",&w.its,&w.ahead,&w.c,&w.sees);return w;}
static int pick(const St&s,int p,const Who&w,Rng&r){if(w.its==1)return greedy(s,p,r);AHEAD=w.ahead;CUR=w.c;SEES=w.sees;int m=search(s,p,w.its,r);AHEAD=0;SEES=0;return m;}
static St begin(int d0,int d1,Game&g,Rng&r){memset(&g,0,sizeof g);const Deck*D[2]={&DK[d0],&DK[d1]};for(int p=0;p<2;p++){g.head[p]=D[p]->head;g.n[p]=D[p]->cats.size();for(int i=0;i<g.n[p];i++)g.c[p*16+i]=SP[D[p]->cats[i]];}return start(g,r,0);}
// jlab spec.txt gen OUT seconds threads seed A          positions of A against itself
// jlab spec.txt duel weights matches threads seed A B   A against B, the same deck on both sides, every deal from both seats
int main(int c,char**v){readSpec(v[1]);string what=v[2];int th=atoi(v[5]);u64 sd=atoll(v[6]);vector<thread>ts;
 if(what=="gen"){double secs=atof(v[4]);Who a=parse(v[7]);if(c>8)readJudge(v[8]);atomic<long>n(0);auto t0=chrono::steady_clock::now();
  for(int t=0;t<th;t++)ts.emplace_back([&,t]{FILE*o=fopen((string(v[3])+"."+to_string(t)).c_str(),"wb");Rng r(sd*1000+t);while(chrono::duration<double>(chrono::steady_clock::now()-t0).count()<secs){Game g;St s=begin(r.below(6),r.below(6),g,r);vector<array<float,NF+1>>rows;int day=0;
    while(s.phase!=OVER){if(s.phase==LEAD&&s.round!=day){day=s.round;if(day>1){rows.emplace_back();feats(s,0,rows.back().data()+1);}}int p=mover(s),m;if(r.below(12)==0){int mm[256];int k=moves(s,mm);m=mm[r.below(k)];}else m=pick(s,p,a,r);apply(s,m);}
    int d=score(s,0)-score(s,1);if(!d)continue;for(auto&x:rows){x[0]=d>0;fwrite(x.data(),4,NF+1,o);}n++;}fclose(o);});
  for(auto&t:ts)t.join();printf("%ld matches, %d names\n",n.load(),NF);return 0;}
 if(string(v[3])!="-")readJudge(v[3]);int N=atoi(v[4]);Who A=parse(v[7]),B=parse(v[8]);vector<array<double,2>>won(6);atomic<int>nx(0);mutex mu;double ca=0,cb=0;
 for(int t=0;t<th;t++)ts.emplace_back([&]{int i;while((i=nx++)<N){int d=i%6;double w=0,ta=0,tb=0;for(int me=0;me<2;me++){Rng r(sd+i);Rng r2(sd*7+i*2+me);Game g;St s=begin(d,d,g,r);while(s.phase!=OVER){int p=mover(s);timespec x,y;clock_gettime(CLOCK_THREAD_CPUTIME_ID,&x);int m=pick(s,p,p==me?A:B,r2);clock_gettime(CLOCK_THREAD_CPUTIME_ID,&y);(p==me?ta:tb)+=(y.tv_sec-x.tv_sec)+1e-9*(y.tv_nsec-x.tv_nsec);apply(s,m);}int q=score(s,me)-score(s,1-me);w+=q>0?1:q<0?0:.5;}lock_guard<mutex>l(mu);won[d][0]+=w;won[d][1]+=2;ca+=ta;cb+=tb;}});
 for(auto&t:ts)t.join();double w=0,n=0;for(auto&x:won){w+=x[0];n+=x[1];}double p=w/n;printf("%s v %s: %.1f%% of %.0f (+-%.0f), cpu %.2f v %.2f s a match |",v[7],v[8],100*p,n,196*sqrt(p*(1-p)/n),ca/n,cb/n);for(int d=0;d<6;d++)printf(" %s %.0f",DK[d].name,100*won[d][0]/max(1.,won[d][1]));puts("");}
