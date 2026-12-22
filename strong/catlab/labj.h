// The cat house: full twin of the rules for fast probes.
#include <bits/stdc++.h>
#include <thread>
#include <atomic>
using namespace std;
typedef uint64_t u64;typedef uint32_t u32;typedef int8_t i8;
struct Rng{u64 s;Rng(u64 x=1):s(x*0x9E3779B97F4A7C15ull+12345){for(int i=0;i<4;i++)next();}u64 next(){s^=s<<13;s^=s>>7;s^=s<<17;return s;}int below(int n){return (int)((next()>>33)%n);}};
struct Opt{int its=2000,N=200,th=1;int couchPlay=0,cap=4,over=2,sleek=2,fluffy=1,scrappy=1,sneaky=1,order=0,deck=14,heads=1,jobs=1,pomf=1,marsh=2,pillow=4,pancake=5,tufts=4,tabitha=5,ink=4,karen=0,regh=0,greg=2,biscuit=3,mayhemSwap=1,princess=3,hair=2,snug=2,ottoman=3,barth=6,couchDiv=1,kevHead=1,whisp=11,karenB=1,reg4=4,close=3,yowl=3,shared=0,kevBowl=0,garyPlus=0,mitt=2,regKeep=1,garyEyes=1,gregLead=1;double c=0.6,roll=0;};
static Opt O;static thread_local double ROLL=0;
enum{SLEEK,FLUFFY,SCRAPPY,SNEAKY};enum{COUCH,SUN,BOWL};
enum Job{NONE,BARTH,BRIG,LANDLORD,WHISK,PRIMA,DUCHESS,MITTENS,CRUMPET,TUFTS,TABITHA,POMF,SNUGGLES,OTTOMAN,PILLOW,REGGIE,BISCUIT,CINN,MARSH,TOBY,DOCTOR,CARNAGE,STRANGER,EDUARDO,EARL,MAYHEM,PHANTOM,GARYJR,KEVIN,HAIRBALL,ZOOMIES,UNOBS,INKBLOT,TWIN,KNIVES,PANCAKE,WHISPER,LOAF,DINNERS,BURGLAR,JEALOUS,NJ};
struct Spec{const char*name;int num,breed,job;};
static Spec SP[NJ]={{"-",0,0,NONE},
{"Bartholomew",8,SLEEK,BARTH},{"Brigadier",9,SLEEK,BRIG},{"Landlord",8,SLEEK,LANDLORD},{"Whiskers",7,SLEEK,WHISK},{"PrimaDonna",7,SLEEK,PRIMA},{"Duchess",6,SLEEK,DUCHESS},{"Mittens",6,SLEEK,MITTENS},{"Crumpet",4,SLEEK,CRUMPET},{"Tufts",3,SLEEK,TUFTS},{"Tabitha",5,SLEEK,TABITHA},
{"Pomf",8,FLUFFY,POMF},{"Snuggles",6,FLUFFY,SNUGGLES},{"Ottoman",7,FLUFFY,OTTOMAN},{"Pillow",6,FLUFFY,PILLOW},{"ReggieII",3,FLUFFY,REGGIE},{"Biscuit",7,FLUFFY,BISCUIT},{"Cinnamon",4,FLUFFY,CINN},{"Marshmallow",3,FLUFFY,MARSH},{"Toby",1,FLUFFY,TOBY},{"Doctor",4,FLUFFY,DOCTOR},
{"Carnage",10,SCRAPPY,CARNAGE},{"Stranger",9,SCRAPPY,STRANGER},{"Eduardo",5,SCRAPPY,EDUARDO},{"Earl",5,SCRAPPY,EARL},{"MayhemIV",4,SCRAPPY,MAYHEM},{"Phantom",2,SCRAPPY,PHANTOM},{"GaryJr",2,SCRAPPY,GARYJR},{"Eclipse",8,SCRAPPY,KEVIN},{"Hairball",9,SCRAPPY,HAIRBALL},{"LoudKevin",7,SCRAPPY,ZOOMIES},
{"Unobserved",9,SNEAKY,UNOBS},{"Inkblot",6,SNEAKY,INKBLOT},{"Twin",6,SNEAKY,TWIN},{"Knives",6,SNEAKY,KNIVES},{"Pancake",5,SNEAKY,PANCAKE},{"Whispertoes",3,SNEAKY,WHISPER},{"ShadowLoaf",1,SNEAKY,LOAF},{"TwoDinners",8,SNEAKY,DINNERS},{"Burglar",3,SNEAKY,BURGLAR},{"Jealous",7,SNEAKY,JEALOUS}};
enum Head{H_NONE,KAREN,REGINALD,PRINCESS,GARY,GREG,KEVHEAD};
struct Deck{const char*name;int head;vector<int>cats;};
struct Game{Spec c[32];int head[2];int n[2];};   // cat id = seat*16+i
#define SEAT(id) ((id)>>4)
enum Phase{LEAD,ANSWER,PICK,CHOOSE,OVER};
struct St{const Game*g;i8 hand[2][14],nh[2],lib[2][16],nl[2],pl[2][3][28],np[2][3];int16_t pts[2];i8 nxt[2];i8 round,phase,leader,lc,lp,ac,w,wc,ls,again;u32 seen[2];};
struct Log{long cats[3]={0,0,0};long over=0,tricks=0,leadw=0;long trig[NJ]={};long low=0,hid=0;};
static thread_local Log*LG=nullptr;
#define T_(j) do{if(LG)LG->trig[j]++;}while(0)
static inline const Spec&sp(const St&s,int c){return s.g->c[c];}
static inline int jb(const St&s,int c){return O.jobs?s.g->c[c].job:NONE;}
static int hasHouse(const St&s,int p,int job);
static int count(const St&s,int p,int x){int n=0;if(x==COUCH)n+=hasHouse(s,p,TWIN);for(int i=0;i<s.np[p][x];i++)n+=jb(s,s.pl[p][x][i])==TOBY?2:1;for(int i=0;i<s.np[1-p][x];i++)if(jb(s,s.pl[1-p][x][i])==DINNERS)n++;return n;}
static int has(const St&s,int p,int x,int job){int n=0;for(int i=0;i<s.np[p][x];i++)n+=jb(s,s.pl[p][x][i])==job;return n;}
static int hasHouse(const St&s,int p,int job){return has(s,p,0,job)+has(s,p,1,job)+has(s,p,2,job);}
static int boost(const St&s,int p){int n=count(s,p,COUCH);n=n/O.couchDiv;n+=has(s,p,COUCH,OTTOMAN)*(O.ottoman-1);if(s.g->head[p]==KAREN)n+=O.karenB*count(s,p,COUCH);if(hasHouse(s,1-p,JEALOUS))n=0;return n-hasHouse(s,p,STRANGER)*O.yowl;}
static int cap(const St&s,int p){int c=O.cap+(s.g->head[p]==PRINCESS?O.princess:0)+has(s,p,BOWL,SNUGGLES)*O.snug-has(s,p,BOWL,HAIRBALL)*O.hair-(s.g->head[1-p]==KEVHEAD?O.kevBowl:0);return max(c,0);}
static bool sick(const St&s,int p){if(O.shared)return count(s,0,BOWL)+count(s,1,BOWL)>O.shared;return count(s,p,BOWL)>cap(s,p);}
static int sunPer(const St&s,int p){int v=2+(count(s,p,SUN)>=O.reg4?has(s,p,SUN,REGGIE):0)-has(s,p,SUN,KEVIN)-(s.g->head[1-p]==KEVHEAD?O.kevHead:0);return max(v,0);}
static int score(const St&s,int p){int t=s.pts[p];t+=count(s,p,SUN)*sunPer(s,p);int nb=count(s,p,BOWL),cb=has(s,p,BOWL,CINN);
 if(sick(s,p))t+=(O.over==2?-1:0)*(nb-cb)+5*cb;else t+=3*(nb-cb)+5*cb;
 if(s.g->head[p]==KAREN)t+=O.karen*count(s,p,COUCH);t+=O.mitt*has(s,p,COUCH,MITTENS)*count(s,p,COUCH);t+=O.tabitha*hasHouse(s,p,TABITHA);t+=hasHouse(s,p,LANDLORD)*count(s,1-p,COUCH);return t;}
static bool hiddenLead(const St&s){return (O.sneaky&&sp(s,s.lc).breed==SNEAKY)||(!O.garyEyes&&s.g->head[s.leader]==GARY);}
static bool eyes(const St&s,int p){return hasHouse(s,p,GARYJR)||(O.garyEyes&&s.g->head[p]==GARY);}
static int strength(const St&s,int c,int p,bool lead,int place,int other){int j=jb(s,c);if(other>=0&&jb(s,other)==BRIG)j=NONE;int n=sp(s,c).num;
 if(j==WHISPER&&lead)n=O.whisp;
 if(lead&&sp(s,c).breed==SLEEK)n+=O.sleek;
 if(j==MARSH)n+=O.marsh*count(s,p,place);if(j==PILLOW&&score(s,p)<score(s,1-p))n+=O.pillow;
 if(s.g->head[p]==REGINALD&&place==SUN)n+=O.regh;if(s.g->head[p]==GARY)n+=O.garyPlus;return n+boost(s,p)+s.nxt[p];}
static bool lowWins(const St&s,int lc){return O.scrappy&&sp(s,lc).breed==SCRAPPY;}
static bool leaderWins(const St&s,int ac){int l=s.leader,a=1-l;int x=strength(s,s.lc,l,true,s.lp,ac),y=strength(s,ac,a,false,s.lp,s.lc);int jl=jb(s,s.lc),ja=jb(s,ac);if(ja==BRIG)jl=NONE;if(jb(s,s.lc)==BRIG)ja=NONE;
 bool cl=(jl==LOAF&&y>=8)||(jl==EDUARDO&&abs(x-y)<=O.close),ca=(ja==LOAF&&x>=8)||(ja==EDUARDO&&abs(x-y)<=O.close);if(cl)return true;if(ca)return false;
 if(x==y)return true;return lowWins(s,s.lc)?x<y:x>y;}
static void rem(i8*z,i8&n,int c){for(int i=0;i<n;i++)if(z[i]==c){for(int k=i;k+1<n;k++)z[k]=z[k+1];n--;return;}fprintf(stderr,"rem\n");abort();}
static void lay(St&s,int p,int x,int c){bool was=sick(s,p),wo=sick(s,1-p);s.pl[p][x][s.np[p][x]++]=c;if(LG){LG->cats[x]++;if(!was&&sick(s,p))LG->over++;if(!wo&&sick(s,1-p))LG->over++;}}
static bool find(const St&s,int c,int&p,int&x){for(p=0;p<2;p++)for(x=0;x<3;x++)for(int i=0;i<s.np[p][x];i++)if(s.pl[p][x][i]==c)return true;return false;}
static void moveCat(St&s,int c,int p2,int x2){int p,x;if(!find(s,c,p,x))abort();rem(s.pl[p][x],s.np[p][x],c);lay(s,p2,x2,c);}
static void draw(St&s,int p,int k){while(k-->0&&s.nl[p]>0)s.hand[p][s.nh[p]++]=s.lib[p][--s.nl[p]];}
static void endRound(St&s){bool lost=true;(void)lost;
 for(int p=0;p<2;p++)if(eyes(s,p))for(int i=0;i<s.nh[1-p];i++)s.seen[p]|=1u<<s.hand[1-p][i];
 int prev=s.round;s.round++;if(prev==5){draw(s,0,5);draw(s,1,5);for(int p=0;p<2;p++)if(eyes(s,p))for(int i=0;i<s.nh[1-p];i++)s.seen[p]|=1u<<s.hand[1-p][i];}
 if(s.round>10){s.phase=OVER;return;}
 if(s.again)s.again=0;else if(O.gregLead&&s.g->head[1-s.w]==GREG)s.leader=1-s.w;else if(O.order==3&&s.round==6){int d=score(s,0)-score(s,1);s.leader=d<0?0:d>0?1:1;}else if(O.order==4&&s.round==6){}else s.leader=1-s.leader;
 s.phase=LEAD;s.lc=s.ac=-1;}
static int earlHome(const St&s){int p,x;for(int c:{(int)s.wc,(int)s.ls})if(find(s,c,p,x)&&p==s.w)return c;return -1;}
static void settle(St&s,int place){int w=s.w,l=1-w,wc=s.wc,ls=s.ls;int jw=jb(s,wc),jl=jb(s,ls);int bw=jb(s,wc),bl=jb(s,ls);if(bl==BRIG)jw=NONE;if(bw==BRIG)jl=NONE;
 int before=count(s,w,place);s.nxt[w]=s.nxt[l]=0;
 if(jw==POMF){s.pts[w]+=before*O.pomf;if(before)T_(POMF);}
 if(jl==TUFTS){s.pts[l]+=O.tufts;T_(TUFTS);}
 if(jw==MAYHEM){T_(MAYHEM);if(O.mayhemSwap){i8 a[28],na=s.np[w][place];memcpy(a,s.pl[w][place],28);i8 b[28],nb=s.np[l][place];memcpy(b,s.pl[l][place],28);bool s0=sick(s,0),s1=sick(s,1);memcpy(s.pl[w][place],b,28);s.np[w][place]=nb;memcpy(s.pl[l][place],a,28);s.np[l][place]=na;if(LG){LG->over+=(!s0&&sick(s,0))+(!s1&&sick(s,1));}}}
 // the loser's cat first, then the winner's
 int pL=w,xL=place;bool goL=true;if((O.fluffy&&sp(s,ls).breed==FLUFFY)||(O.regKeep&&place==SUN&&s.g->head[l]==REGINALD))pL=l;if(jl==CRUMPET){xL=COUCH;pL=l;T_(CRUMPET);}if(jl==PHANTOM){goL=false;s.hand[l][s.nh[l]++]=ls;s.seen[w]|=1u<<ls;T_(PHANTOM);}
 int pW=w,xW=place;bool goW=true;if(jw==CRUMPET){xW=COUCH;if(place!=COUCH)T_(CRUMPET);}if(jl==KNIVES){goW=false;T_(KNIVES);}
 if(goL)lay(s,pL,xL,ls);if(goW)lay(s,pW,xW,wc);if(jw==BARTH&&s.nl[w]>0){T_(BARTH);lay(s,w,place,s.lib[w][--s.nl[w]]);}
 for(int k=0;k<2;k++){int c=k?wc:ls,j=k?jw:jl;if(k?!goW:!goL)continue;int p=k?pW:pL,x=k?xW:xL;{bool in=false;for(int i=0;i<s.np[p][x];i++)in|=s.pl[p][x][i]==c;if(!in)continue;}
  if(j==CARNAGE&&x==COUCH){if(s.np[p][COUCH]>1)T_(CARNAGE);s.np[p][COUCH]=0;s.pl[p][COUCH][s.np[p][COUCH]++]=c;}
  if(j==ZOOMIES){T_(ZOOMIES);int y=(x+1)%3;i8 a[28];int n=s.np[p][x];memcpy(a,s.pl[p][x],28);s.np[p][x]=0;for(int i=0;i<n;i++)if(a[i]!=c)lay(s,p,y,a[i]);else s.pl[p][x][s.np[p][x]++]=c;}
  if(j==DOCTOR){int n=s.np[p][BOWL];if(n)T_(DOCTOR);i8 a[28];memcpy(a,s.pl[p][BOWL],28);s.np[p][BOWL]=0;for(int i=0;i<n;i++)lay(s,p,SUN,a[i]);}
  if(j==BISCUIT){s.nxt[p]+=O.biscuit;T_(BISCUIT);}
 }
 if(s.g->head[l]==GREG)s.nxt[l]+=O.greg;
 if(jw==PRIMA){s.again=1;s.leader=w;T_(PRIMA);}
 s.lp=place;
 bool ask=false;if(jw==DUCHESS)ask=s.np[w][0]+s.np[w][1]+s.np[w][2]>0;if(jw==BURGLAR)ask=s.np[l][0]+s.np[l][1]+s.np[l][2]>0;if(jw==INKBLOT||jw==PANCAKE)ask=true;if(jw==EARL)ask=earlHome(s)>=0;if(jw==MAYHEM&&!O.mayhemSwap)ask=s.np[l][place]>0;
 if(ask){s.phase=CHOOSE;return;}endRound(s);}
static int mover(const St&s){return s.phase==LEAD?s.leader:s.phase==ANSWER?1-s.leader:s.w;}
static const int PASS=999;
static int moves(const St&s,int*m){int n=0;int p=mover(s);if(s.phase==LEAD){for(int i=0;i<s.nh[p];i++)for(int x=0;x<3;x++)m[n++]=s.hand[p][i]*4+x;if(O.couchPlay)for(int i=0;i<s.np[p][0];i++)for(int x=0;x<3;x++)m[n++]=s.pl[p][0][i]*4+x;}
 else if(s.phase==ANSWER){for(int i=0;i<s.nh[p];i++)m[n++]=s.hand[p][i]*4;if(O.couchPlay)for(int i=0;i<s.np[p][0];i++)m[n++]=s.pl[p][0][i]*4;}
 else if(s.phase==PICK){for(int x=0;x<3;x++)m[n++]=x;}
 else if(s.phase==CHOOSE){int j=jb(s,s.wc);if(j==DUCHESS){m[n++]=PASS;for(int x=0;x<3;x++)for(int i=0;i<s.np[p][x];i++)for(int y=0;y<3;y++)if(y!=x)m[n++]=s.pl[p][x][i]*4+y;}
  else if(j==BURGLAR){for(int x=0;x<3;x++)for(int i=0;i<s.np[1-p][x];i++)m[n++]=s.pl[1-p][x][i]*4;m[n++]=PASS;}
  else if(j==MAYHEM){for(int i=0;i<s.np[1-p][s.lp];i++)m[n++]=s.pl[1-p][s.lp][i]*4;m[n++]=PASS;}
  else if(j==EARL){m[n++]=PASS;int h=earlHome(s);if(h>=0)m[n++]=h*4;}
  else if(j==INKBLOT||j==PANCAKE){m[n++]=PASS;for(int x=0;x<3;x++)for(int i=0;i<s.np[p][x];i++)m[n++]=s.pl[p][x][i]*4;}}
 return n;}
static void take(St&s,int p,int c){for(int i=0;i<s.nh[p];i++)if(s.hand[p][i]==c){rem(s.hand[p],s.nh[p],c);return;}rem(s.pl[p][0],s.np[p][0],c);}
static void apply(St&s,int m){
 if(s.phase==LEAD){int c=m>>2;take(s,s.leader,c);s.lc=c;s.lp=m&3;s.phase=ANSWER;return;}
 if(s.phase==ANSWER){int a=1-s.leader,c=m>>2;take(s,a,c);s.ac=c;bool lw=leaderWins(s,c);s.w=lw?s.leader:a;s.wc=lw?s.lc:c;s.ls=lw?c:s.lc;if(LG){LG->tricks++;LG->leadw+=lw;LG->low+=lowWins(s,s.lc);LG->hid+=hiddenLead(s);}
  if(jb(s,s.wc)==WHISK&&jb(s,s.ls)!=BRIG){s.phase=PICK;return;}settle(s,s.lp);return;}
 if(s.phase==PICK){T_(WHISK);settle(s,m);return;}
 int j=jb(s,s.wc),w=s.w;if(m!=PASS){T_(j);int c=m>>2;if(j==DUCHESS)moveCat(s,c,w,m&3);else if(j==BURGLAR||j==MAYHEM){int p,x;find(s,c,p,x);moveCat(s,c,w,x);}else if(j==EARL){for(int c2:{(int)s.ls,(int)s.wc}){int p,x;if(find(s,c2,p,x)&&p==w)moveCat(s,c2,1-w,BOWL);}}else if(j==PANCAKE){int p,x;find(s,c,p,x);rem(s.pl[p][x],s.np[p][x],c);s.hand[w][s.nh[w]++]=c;s.seen[1-w]|=1u<<c;}else if(j==INKBLOT){int p,x;find(s,c,p,x);rem(s.pl[p][x],s.np[p][x],c);s.pts[w]+=O.ink;}}
 endRound(s);}
#include "judge.h"
static thread_local double CUR=.6;static thread_local int SEES=0;static thread_local int AHEAD=0; // >0: the judge speaks at the start of the AHEADth round after the tree is left
// ---- search: multi-observer ISMCTS
struct Node{int first=-1,n=0,avail=0,key=0,next=-1;float w=0;};
struct Tree{vector<Node>v;Tree(){v.reserve(200000);}void clear(){v.clear();v.push_back(Node());}int child(int nd,int key){for(int c=v[nd].first;c>=0;c=v[c].next)if(v[c].key==key)return c;Node x;x.key=key;x.next=v[nd].first;v.push_back(x);v[nd].first=(int)v.size()-1;return (int)v.size()-1;}};
static void redeal(St&s,int me,Rng&r){int o=1-me;int pool[32],n=0;bool hid=s.phase==ANSWER&&s.leader==o&&hiddenLead(s);int keep[16],nk=0;
 for(int i=0;i<s.nh[o];i++){int c=s.hand[o][i];if(s.seen[me]>>c&1)keep[nk++]=c;else pool[n++]=c;}int un=s.nh[o]-nk;for(int i=0;i<s.nl[o];i++)pool[n++]=s.lib[o][i];bool lcSeen=false;
 if(hid){/* a hidden lead: any cat that could be hidden, unless the hand was seen and it went missing */ if(s.seen[me]>>s.lc&1)lcSeen=true;else pool[n++]=s.lc;}
 for(int i=n-1;i>0;i--)swap(pool[i],pool[r.below(i+1)]);
 if(hid&&!lcSeen){bool secret=jb(s,s.lc)==UNOBS;if(secret)s.lp=r.below(3);for(int i=0;i<n;i++)if(((!O.garyEyes&&s.g->head[o]==GARY)||sp(s,pool[i]).breed==SNEAKY)&&(jb(s,pool[i])==UNOBS)==secret){s.lc=pool[i];pool[i]=pool[--n];break;}for(int i=n-1;i>0;i--)swap(pool[i],pool[r.below(i+1)]);}
 for(int i=0;i<nk;i++)s.hand[o][i]=keep[i];for(int i=0;i<un;i++)s.hand[o][nk+i]=pool[--n];for(int i=0;i<s.nl[o];i++)s.lib[o][i]=pool[--n];
 for(int i=s.nl[me]-1;i>0;i--)swap(s.lib[me][i],s.lib[me][r.below(i+1)]);}
static double result(const St&s){int d=score(s,0)-score(s,1);double b=d>0?1:d<0?0:.5;return .85*b+.15*(1/(1+exp(-d/6.0)));}
static thread_local int RM[256],RN[256];static thread_local double RW[256];static thread_local int RK=0;
static int search(const St&root,int me,int its,Rng&r){int m0[256];int n0=moves(root,m0);if(n0==1)return m0[0];static thread_local Tree A,B;A.clear();B.clear();Tree*T[2]={&A,&B};
 for(int it=0;it<its;it++){St s=root;if(!SEES)redeal(s,me,r);int nd[2]={0,0};int path[2][80],pl[2]={0,0};bool ex[2]={false,false};int until=-1;bool cut=false;
  while(s.phase!=OVER){if(AHEAD&&ex[0]&&ex[1]){if(until<0)until=s.round+AHEAD;if(s.phase==LEAD&&s.round>=until){cut=true;break;}}int p=mover(s);int m[256];int n=moves(s,m);int mv;Tree&t=*T[p];
   if(ex[p]){if(ROLL>0&&s.phase==ANSWER&&n>1&&ex[1-p]&&r.below(1000)<1000*ROLL){int b=0;double bv=-1e9;for(int i=0;i<n;i++){St w=s;apply(w,m[i]);double x=score(w,p)-score(w,1-p)+0.45*(10-min<int>(w.round,10))*(boost(w,p)-boost(w,1-p));if(x>bv){bv=x;b=i;}}mv=m[b];}else mv=m[r.below(n)];}
   else{int ch[256],un[256],nu=0;for(int i=0;i<n;i++){ch[i]=t.child(nd[p],m[i]);Node&c=t.v[ch[i]];c.avail++;if(!c.n)un[nu++]=i;}
    int k=0;if(nu){k=un[r.below(nu)];ex[p]=true;}else{double best=-1;for(int i=0;i<n;i++){Node&c=t.v[ch[i]];double u=c.w/c.n+CUR*sqrt(log((double)c.avail)/c.n);if(u>best){best=u;k=i;}}}
    mv=m[k];nd[p]=ch[k];path[p][pl[p]++]=ch[k];}
   int q=1-p,key=10000+mv,ph=s.phase,lc=-1;bool rev=false;
   if(ph==LEAD){s.lc=mv>>2;s.lp=mv&3;if(hiddenLead(s))key=20000+(jb(s,s.lc)==UNOBS?3:(mv&3));}
   if(ph==ANSWER&&hiddenLead(s)){rev=true;lc=s.lc*4+s.lp;}
   apply(s,mv);
   if(!ex[q]){int c=T[q]->child(nd[q],key);nd[q]=c;path[q][pl[q]++]=c;}
   if(rev&&!ex[p]){int c=T[p]->child(nd[p],30000+lc);nd[p]=c;path[p][pl[p]++]=c;}
  }
  double v=cut?judged(s,0):result(s);for(int p=0;p<2;p++)for(int i=0;i<pl[p];i++){Node&c=T[p]->v[path[p][i]];c.n++;c.w+=p==0?v:1-v;}
 }
 Tree&t=*T[me];int best=m0[0],bn=-1;RK=n0;for(int i=0;i<n0;i++){int c=t.child(0,m0[i]);RM[i]=m0[i];RN[i]=t.v[c].n;RW[i]=t.v[c].n?t.v[c].w/t.v[c].n:0;if(t.v[c].n>bn){bn=t.v[c].n;best=m0[i];}}return best;}
// greedy: the best margin right after this trick, a cat on the couch worth half a point a round left
static double lean(const St&s,int p){double v=0;for(int q=0;q<2;q++){double x=score(s,q)+0.45*boost(s,q)*(10-min<int>(s.round,10));v+=q==p?x:-x;}return v;}
static int bestReply(const St&s,int p,Rng&r,int depth);
static double after(St s,int p,int m,Rng&r){int me=p;apply(s,m);int guard=0;while(s.phase==ANSWER||s.phase==PICK||s.phase==CHOOSE){int q=mover(s);int mm=bestReply(s,q,r,0);apply(s,mm);if(++guard>4)break;}double v=lean(s,me);return v;}
static int bestReply(const St&s,int p,Rng&r,int){int m[256];int n=moves(s,m);int b=m[0];double bv=-1e9;for(int i=0;i<n;i++){double v=after(s,p,m[i],r)-(s.phase<=ANSWER?0.15*sp(s,m[i]>>2).num:0);if(v>bv){bv=v;b=m[i];}}return b;}
static int greedy(const St&s,int p,Rng&r){int m[256];int n=moves(s,m);if(n==1)return m[0];vector<double>t(n,0);for(int k=0;k<4;k++){St w=s;redeal(w,p,r);for(int i=0;i<n;i++)t[i]+=after(w,p,m[i],r)-(s.phase<=ANSWER?0.15*sp(s,m[i]>>2).num:0);}int b=0;for(int i=1;i<n;i++)if(t[i]>t[b])b=i;return m[b];}
// both sides play on, each for the best house after this trick (the engine's bot.play_on), seeing everything
static void playOn(St&s,Rng&r){while(s.phase!=OVER){int p=mover(s);int m[256];int n=moves(s,m);int b=m[0];if(n>1){double bv=-1e9;for(int i=0;i<n;i++){double v=after(s,p,m[i],r)-(s.phase<=ANSWER?0.15*sp(s,m[i]>>2).num:0)+r.below(1000)/1000.;if(v>bv){bv=v;b=m[i];}}}apply(s,b);}}
// search, then the best K lines played out PL times in all, half of the lines dropping out each round
struct Thk{int its=1300,K=4,PL=120;double mix=0;};static Thk TK;
static int thinker(const St&root,int me,Rng&r,const Thk&k){int m0[256];int n0=moves(root,m0);if(n0==1)return m0[0];int best=search(root,me,k.its,r);int n=RK;vector<array<double,4>>L;for(int i=0;i<n;i++)L.push_back({(double)RN[i],(double)RM[i],RW[i],0});sort(L.begin(),L.end(),[](auto&a,auto&b){return a[0]>b[0];});if((int)L.size()>k.K)L.resize(k.K);if(L.size()<2)return best;
 vector<double>sum(L.size(),0);vector<int>al(L.size());iota(al.begin(),al.end(),0);int rounds=0;while((1<<rounds)<(int)L.size())rounds++;int deals=0;
 for(int q=0;q<rounds;q++){int per=max(1,k.PL/rounds/(int)al.size());for(int d=0;d<per;d++){St w=root;redeal(w,me,r);u64 sd=r.next();for(int i:al){St z=w;Rng rr(sd%1000003+1);apply(z,(int)L[i][1]);playOn(z,rr);double v=result(z);sum[i]+=me==0?v:1-v;}}deals+=per;sort(al.begin(),al.end(),[&](int a,int b){return sum[a]/deals+k.mix*L[a][2]>sum[b]/deals+k.mix*L[b][2];});al.resize((al.size()+1)/2);}
 return (int)L[al[0]][1];}
static St start(const Game&g,Rng&r,int first){St s;memset(&s,0,sizeof s);s.g=&g;for(int p=0;p<2;p++){s.nl[p]=g.n[p];for(int i=0;i<g.n[p];i++)s.lib[p][i]=p*16+i;for(int i=g.n[p]-1;i>0;i--)swap(s.lib[p][i],s.lib[p][r.below(i+1)]);draw(s,p,5);}s.round=1;s.leader=first;s.phase=LEAD;s.lc=s.ac=-1;for(int p=0;p<2;p++)if(eyes(s,p))for(int i=0;i<s.nh[1-p];i++)s.seen[p]|=1u<<s.hand[1-p][i];return s;}
