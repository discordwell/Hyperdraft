// match.cpp: plays the matches it reads, one a line, in O.th threads:  id seed first looks kind0 kind1  head j*14  head j*14  [name=value ..]
// kinds 0 Hard (search) 1 Regular 2-4 Hard with a habit.  Out: id diff. facts=FILE: also a line for each trick, as ~/lab/cats-balance/facts.cpp wrote them (after "G deck deck ..").
#include "lab.h"
static bool put(Opt&o,Game&g,const string&k,double x){
#define F(n) if(k==#n){o.n=x;return true;}
 F(tufts)F(tabitha)F(ink)F(karenB)F(greg)F(biscuit)F(princess)F(hair)F(snug)F(ottoman)F(kevHead)F(whisp)F(close)F(yowl)F(mitt)F(pillow)F(marsh)F(sleek)F(cap)F(hand)F(regh)F(kevBowl)F(garyPlus)
 if(k[0]=='#'){int j=stoi(k.substr(1));for(auto&c:g.c)if(c.job==j)c.num=x;return true;}return false;}
int main(int c,char**v){int th=4;string facts;for(int i=1;i<c;i++){string a=v[i];auto e=a.find('=');string k=a.substr(0,e),x=a.substr(e+1);if(k=="th")th=stoi(x);if(k=="facts")facts=x;}
 FILE*ff=facts.size()?fopen(facts.c_str(),"a"):nullptr;mutex in,out;vector<thread>T;
 for(int t=0;t<th;t++)T.emplace_back([&]{string l;for(;;){{lock_guard<mutex>q(in);if(!getline(cin,l))return;}istringstream q(l);long id;u64 sd;int first,looks,kd[2];q>>id>>sd>>first>>looks>>kd[0]>>kd[1];Game g;memset(&g,0,sizeof g);int dk[2];
  for(int p=0;p<2;p++){q>>dk[p]>>g.head[p];g.n[p]=14;for(int i=0;i<14;i++){int j;q>>j;g.c[p*16+i]=SP[j];}}
  O=Opt();string o;while(q>>o){auto e=o.find('=');if(!put(O,g,o.substr(0,e),stod(o.substr(e+1)))){fprintf(stderr,"no %s\n",o.c_str());exit(1);}}
  Rng r(sd),r2(sd*31+7);St s=start(g,r,first);ostringstream f,h;auto state=[&](ostringstream&q){for(int p=0;p<2;p++)q<<' '<<score(s,p)<<' '<<boost(s,p)<<' '<<count(s,p,0)<<' '<<count(s,p,1)<<' '<<count(s,p,2)<<' '<<cap(s,p);};
  if(ff){h<<"H";for(int p=0;p<2;p++)for(int i=0;i<s.nh[p];i++)h<<' '<<(int)sp(s,s.hand[p][i]).job;}
  while(s.phase!=OVER){int p=mover(s);int m=kd[p]==1?greedy(s,p,r2):search(s,p,looks,r2);
   if(kd[p]>1){int mm[256];int n=moves(s,mm);          // Hard with one habit: 2 names the place at random, 3 takes every trick it can as cheaply as it can, 4 leads its highest number
    if(kd[p]==2&&s.phase==LEAD)m=(m&~3)|r2.below(3);
    if(kd[p]==4&&s.phase==LEAD){int hi=0;for(int i=0;i<n;i++)if(sp(s,mm[i]>>2).num>sp(s,mm[hi]>>2).num)hi=i;m=(mm[hi]&~3)|(m&3);}
    if(kd[p]==3&&s.phase==ANSWER){St w=s;redeal(w,p,r2);int b=-1,lo=0;for(int i=0;i<n;i++){int c=mm[i]>>2;St z=w;take(z,p,c);if(!leaderWins(z,c)&&(b<0||sp(s,c).num<sp(s,mm[b]>>2).num))b=i;if(sp(s,c).num<sp(s,mm[lo]>>2).num)lo=i;}m=mm[b>=0?b:lo];}}
   if(ff){if(s.phase==LEAD){f<<"T "<<(int)s.round<<' '<<p<<' '<<(int)sp(s,m>>2).job<<' '<<(m&3)<<' '<<(int)s.nh[p];state(f);}
    if(s.phase==ANSWER){f<<" A "<<(int)sp(s,m>>2).job;St z=s;z.ac=m>>2;take(z,1-z.leader,m>>2);bool lw=leaderWins(z,m>>2);f<<' '<<(lw?(int)s.leader:1-(int)s.leader);int mm[256],nn=moves(s,mm),wi=0;for(int i=0;i<nn;i++){St y=s;take(y,1-y.leader,mm[i]>>2);wi+=!leaderWins(y,mm[i]>>2);}f<<" V "<<wi<<' '<<nn;}
    if(s.phase==PICK)f<<" P "<<m;if(s.phase==CHOOSE){if(m==PASS)f<<" C -1 0";else{int ct=m>>2,cp,cx;::find(s,ct,cp,cx);f<<" C "<<(int)jb(s,ct)<<' '<<cx*10+(m&3);}}}
   int rd=s.round;apply(s,m);if(ff&&s.round!=rd)f<<"\n";}
  lock_guard<mutex>w(out);printf("%ld %d\n",id,score(s,0)-score(s,1));fflush(stdout);
  if(ff){fprintf(ff,"G %d %d %d %d\n%s\n%s",dk[0],dk[1],score(s,0),score(s,1),h.str().c_str(),f.str().c_str());fflush(ff);}}});for(auto&x:T)x.join();}
