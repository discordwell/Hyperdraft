// agree.cpp: plays the matches it reads (as match.cpp) at the table's Hard and prints, at each decision that is one, how often two searches took each move
#include "lab.h"
int main(){string l;const int L=10000;
 while(getline(cin,l)){istringstream q(l);long id;u64 sd;int first,looks,k0,k1,dk;q>>id>>sd>>first>>looks>>k0>>k1;Game g;memset(&g,0,sizeof g);
  for(int p=0;p<2;p++){q>>dk>>g.head[p];g.n[p]=14;for(int i=0;i<14;i++){int j;q>>j;g.c[p*16+i]=SP[j];}}
  O=Opt();Rng r(sd),r2(sd*31+7);St s=start(g,r,first);printf("G %d %d %d",g.head[0],g.head[1],first);for(int p=0;p<2;p++)for(int k=0;k<14;k++)printf(" %d",g.c[p*16+k].job);puts("");
  for(int p=0;p<2;p++){printf("H");for(int k=0;k<O.hand;k++)printf(" %d",s.hand[p][k]);for(int k=s.nl[p]-1;k>=0;k--)printf(" %d",s.lib[p][k]);puts("");}
  while(s.phase!=OVER){int p=mover(s),m[256],n=moves(s,m),x;
   if(n==1)x=m[0];else{printf("D %d",p);search(s,p,L,r2);double w=0;for(int i=0;i<RK;i++){printf(" %d:%d",RM[i]==PASS?-1:RM[i],RN[i]);w+=RN[i]*RW[i];}printf(" | %.4f |",w/L);x=search(s,p,L,r2);w=0;for(int i=0;i<RK;i++){printf(" %d:%d",RM[i]==PASS?-1:RM[i],RN[i]);w+=RN[i]*RW[i];}printf(" | %.4f\n",w/L);}
   apply(s,x);printf("M %d\n",x==PASS?-1:x);}
  fflush(stdout);}}
