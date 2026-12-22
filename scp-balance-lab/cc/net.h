#pragma once
// a small net for the guards' chance at the start of a turn, on the facts and what they leave out
static const int XF=NF+26, NH=24;
static void wide(const Site&s,double*f){facts(s,f);double*x=f+NF;int k=0;auto clip=[](double v,double lo,double hi){return v<lo?0.0:v>hi?1.0:(v-lo)/(hi-lo);};
  x[k++]=s.seat;for(int z:{1,0}){x[k++]=clip(s.money[z],0,4);x[k++]=clip(s.money[z],4,10);x[k++]=clip(s.money[z],10,30);}x[k++]=s.turn/60.0;
  int acts=max(1,n_ga+(s.seat==T?s.fewer:0));if(s.seat==G)acts=s.acts;int cost[4],pts[4],n=0;double bare=0,blie=0,klie=0,kmon=0;
  for(int p=1;p<5;p++){const Cell&c=s.cells[p];if(c.card<0)continue;bool mon=s.kind(c.card)==MONSTER,seen=s.seen>>c.card&1;int w=s.cards[c.card]->worth;if(mon){cost[n]=max(0,s.need(c.card,p)-(int)c.heat)+1;pts[n++]=w;if(!c.doors.n)bare+=w;if(seen)kmon+=w;}else{if(!c.doors.n)blie++;if(seen)klie++;}}
  int best=0;for(int m=1;m<(1<<n);m++){int c=0,w=0;for(int i=0;i<n;i++)if(m>>i&1){c+=cost[i];w+=pts[i];}if(c<=acts&&w>best)best=w;}int gl=max(1,n_gt-s.score[G]);
  x[k++]=min(1.0,(double)best/gl);x[k++]=best>=gl;x[k++]=bare*.2;x[k++]=blie*.25;int pw[3]={0,0,0};for(int i=0;i<s.table[T].n;i++){const Card*c=s.cards[s.table[T].a[i]];if(c->kind==CREW)for(int b=0;b<3;b++)if(c->breaks>>b&1)pw[b]=max(pw[b],c->power+1);}for(int b=0;b<3;b++)x[k++]=pw[b]*.2;
  int hc=0;for(int i=0;i<s.hand[T].n;i++)hc+=s.kind(s.hand[T].a[i])==CREW;x[k++]=hc*.2;x[k++]=klie*.25;x[k++]=kmon*.2;
  int gb=s.key(s.table[G].a[0]),tb=s.key(s.table[T].a[0]);x[k++]=gb==K_vela;x[k++]=gb==K_vale;x[k++]=gb==K_rem;x[k++]=gb==K_salt;x[k++]=tb==K_graves;x[k++]=tb==K_redline;x[k++]=tb==K_kane;x[k++]=tb==K_ilya;assert(k==XF-NF);}
struct Net{double a[NH][XF],b[NH],o[NH],l[XF],c;};
static double run(const Net&n,const double*f,double*h=nullptr){double z=n.c;for(int j=0;j<XF;j++)z+=n.l[j]*f[j];for(int i=0;i<NH;i++){double u=n.b[i];for(int j=0;j<XF;j++)u+=n.a[i][j]*f[j];if(u<0)u=0;if(h)h[i]=u;z+=n.o[i]*u;}return z;}
static double netChance(const Site&s,const Net&n){double f[XF];wide(s,f);double z=run(n,f);return z>-40?1/(1+exp(-z)):0;}
static bool loadNet(const string&f,Net&n){ifstream i(f);if(!i)return false;double*p=(double*)&n;for(size_t k=0;k<sizeof(Net)/8;k++)i>>p[k];return (bool)i;}
static void saveNet(const string&f,const Net&n){ofstream o(f);o.precision(5);const double*p=(const double*)&n;for(size_t k=0;k<sizeof(Net)/8;k++)o<<p[k]<<((k+1)%XF?" ":"\n");}
