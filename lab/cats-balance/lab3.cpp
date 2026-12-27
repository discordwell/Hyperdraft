#include "lab.h"
// random decks and heads: what each cat is worth, by head
struct A{double w[7][NJ][2]={},n[7][NJ][2]={};double hw[7]={},hn[7]={};};
static void one(u64 seed,A&a,int its){Rng r(seed);Game g;memset(&g,0,sizeof g);int hd[2];bool in[2][NJ]={};for(int p=0;p<2;p++){hd[p]=1+r.below(6);g.head[p]=hd[p];g.n[p]=14;int o[NJ];int n=0;for(int j=1;j<NJ;j++)o[n++]=j;for(int i=0;i<14;i++){swap(o[i],o[i+r.below(n-i)]);g.c[p*16+i]=SP[o[i]];in[p][o[i]]=1;}}
 St s=start(g,r,0);Rng b(seed*31+5);while(s.phase!=OVER)apply(s,search(s,mover(s),its,b));int d=score(s,0)-score(s,1);double w=d>0?1:d<0?0:.5;for(int p=0;p<2;p++){double x=p?1-w:w;for(int h:{0,hd[p]}){a.hw[h]+=x;a.hn[h]++;for(int j=1;j<NJ;j++){a.w[h][j][in[p][j]]+=x;a.n[h][j][in[p][j]]++;}}}}
int main(int c,char**v){int N=20000,its=300;for(int i=1;i<c;i++){string a=v[i];auto e=a.find('=');string k=a.substr(0,e);double x=atof(a.c_str()+e+1);if(k=="N")N=x;if(k=="th")O.th=x;if(k=="its")its=x;
#define K(q) if(k==#q)O.q=x;
 K(regh)K(karenB)K(reg4)K(close)K(yowl)K(kevBowl)K(garyPlus)K(kevHead)K(princess)K(greg)K(karen)K(sleek)}
 vector<A>t(O.th);atomic<int>nx(0);vector<thread>th;for(int k=0;k<O.th;k++)th.emplace_back([&,k]{int i;while((i=nx++)<N)one(500000+i,t[k],its);});for(auto&x:th)x.join();A a;for(auto&x:t)for(int h=0;h<7;h++){a.hw[h]+=x.hw[h];a.hn[h]+=x.hn[h];for(int j=0;j<NJ;j++)for(int q=0;q<2;q++){a.w[h][j][q]+=x.w[h][j][q];a.n[h][j][q]+=x.n[h][j][q];}}
 const char*hn[7]={"all","Karen","Regin","Princ","Gary","Greg","Denia"};printf("heads:");for(int h=1;h<7;h++)printf(" %s %.3f",hn[h],a.hw[h]/a.hn[h]);puts("");printf("%-14s","cat");for(int h=0;h<7;h++)printf("%7s",hn[h]);puts("");vector<pair<double,int>>o;auto df=[&](int h,int j){return 100*(a.w[h][j][1]/a.n[h][j][1]-a.w[h][j][0]/a.n[h][j][0]);};for(int j=1;j<NJ;j++)o.push_back({df(0,j),j});sort(o.rbegin(),o.rend());for(auto&q:o){printf("%-11s %2d",SP[q.second].name,SP[q.second].num);for(int h=0;h<7;h++)printf("%+7.1f",df(h,q.second));puts("");}}
