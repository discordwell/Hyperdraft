// a learned judge of a position at the start of a round, as side p has it over the other
enum{F_LEAD=0,F_LEADU=1,F_NXT=2,F_EYES=3,F_SUM=4,F_MAX=5,F_MIN=6,F_SCR=7,F_SUN=8,F_BWL=9,F_CCH=10,F_SD=11,F_BD=21,F_ROOM=31,F_ROOMU=39,F_HEAD=47,F_HOUSE=54,F_HOUSEU=F_HOUSE+NJ,F_HAND=F_HOUSEU+NJ,F_LIB=F_HAND+NJ,F_MID=F_LIB+NJ,NF=F_MID+3};
static float JW[NF];static bool JUDGE=false;
static void feats(const St&s,int p,float*f){memset(f,0,sizeof(float)*NF);int R=11-s.round;if(R<1)R=1;float u=R/10.f;
 f[F_LEAD]=s.leader==p?1:-1;f[F_LEADU]=f[F_LEAD]*u;
 int sc[2]={score(s,0),score(s,1)},bo[2]={boost(s,0),boost(s,1)};int o=1-p;f[F_SD+R-1]=(sc[p]-sc[o])/10.f;f[F_BD+R-1]=(bo[p]-bo[o])/5.f;
 for(int k=0;k<2;k++){int q=k?o:p;float g=k?-1:1;f[F_NXT]+=g*s.nxt[q];f[F_EYES]+=g*eyes(s,q)*u;int nb=count(s,q,BOWL);int rm=cap(s,q)-nb;rm=max(-2,min(5,rm))+2;f[F_ROOM+rm]+=g;f[F_ROOMU+rm]+=g*u;
  f[F_SUN]+=g*count(s,q,SUN)*u/5;f[F_BWL]+=g*nb*u/5;f[F_CCH]+=g*count(s,q,COUCH)*u/5;f[F_HEAD+s.g->head[q]]+=g*u;
  for(int x=0;x<3;x++)for(int i=0;i<s.np[q][x];i++){int j=jb(s,s.pl[q][x][i]);f[F_HOUSE+j]+=g;f[F_HOUSEU+j]+=g*u;}
  int sum=0,mx=0,mn=12;for(int i=0;i<s.nh[q];i++){const Spec&c=sp(s,s.hand[q][i]);f[F_HAND+c.job]+=g;sum+=c.num;mx=max(mx,c.num);mn=min(mn,c.num);if(c.breed==SCRAPPY)f[F_SCR]+=g*(bo[1-q]-bo[q])/5.f;}
  if(s.nh[q]){f[F_SUM]+=g*sum/10.f;f[F_MAX]+=g*mx/10.f;f[F_MIN]+=g*mn/10.f;}
  if(s.round<=5)for(int i=0;i<s.nl[q];i++)f[F_LIB+jb(s,s.lib[q][i])]+=g;}
}
static double judged(const St&s,int p){float f[NF];feats(s,p,f);double z=0;for(int i=0;i<NF;i++)z+=JW[i]*f[i];return 1/(1+exp(-z));}
static void readJudge(const char*path){ifstream in(path);for(int i=0;i<NF;i++)if(!(in>>JW[i])){fprintf(stderr,"judge\n");exit(1);}JUDGE=true;}
