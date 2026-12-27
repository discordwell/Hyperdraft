// what the thieves can see about a laid card they have not seen: the row a better guess is learned from
static const int BF=56;
static int guessFacts(const Site&q,int p,double*f){ // returns how many
  Pool o=pool(q);const Cell&c=q.cells[p];int k=0;double sh=o.share;int turnT=q.turn;bool old=c.laid<q.turn-1;int a=0,soon=0;for(int j=0;j<o.n;j++){a+=o.need[j]>c.heat;soon+=o.need[j]<=c.heat+3;}double st=o.n?(double)a/o.n:0;
  if(old)sh=st>0?sh*st/(sh*st+1-sh):0;sh=min(.97,max(.02,sh));int al,sts;closedBefore(q,p,al,sts);
  f[k++]=log(sh/(1-sh));f[k++]=c.heat;f[k++]=(turnT-c.laid)/2-1;f[k++]=c.doors.n;f[k++]=al;f[k++]=sts;f[k++]=c.moved==q.turn-1;f[k++]=nearing(q);
  int laid=0,hotter=0,sumh=0,same=0,maxh=0,odoors=0,nd=0;for(int z=1;z<5;z++){if(z==p){continue;}const Cell&d=q.cells[z];odoors+=d.doors.n;if(d.card<0)continue;laid++;hotter+=d.heat>c.heat;sumh+=d.heat;same+=d.laid==c.laid;maxh=max(maxh,(int)d.heat);nd+=d.doors.n==0;}
  f[k++]=laid;f[k++]=hotter;f[k++]=sumh;f[k++]=same;f[k++]=c.heat-maxh;f[k++]=odoors;f[k++]=nd;
  f[k++]=q.hand[G].n;f[k++]=q.money[G];f[k++]=q.score[G];f[k++]=q.score[T];f[k++]=q.hand[T].n;f[k++]=q.money[T];f[k++]=q.turn/10.0;
  int kinds=0,crew=0;for(int i=0;i<q.table[T].n;i++){int x=q.table[T].a[i];if(q.kind(x)==CREW){crew++;kinds|=q.cards[x]->breaks;}}f[k++]=(kinds&WALL)!=0;f[k++]=(kinds&SHOT)!=0;f[k++]=(kinds&ALARM)!=0;f[k++]=crew;
  int str=0,open=0;for(int i=0;i<c.doors.n;i++){int d=c.doors.a[i];if(q.shut>>d&1)str+=q.strength(d,p);else open++;}f[k++]=str;f[k++]=open;f[k++]=q.cells[0].doors.n;
  f[k++]=st;f[k++]=o.n?(double)soon/o.n:0;f[k++]=o.share;f[k++]=o.worth;f[k++]=old;f[k++]=q.won[G].n;f[k++]=q.won[T].n;f[k++]=q.gone[G].n;f[k++]=q.table[G].n-1;
  for(int key:{K_annex,K_budget,K_archivist,K_ward,K_theatre,K_intake})f[k++]=q.count(G,key)>0;
  int gb=q.key(q.table[G].a[0]);for(int key:{K_vela,K_vale,K_rem,K_salt})f[k++]=gb==key;f[k++]=p;f[k++]=n_gt-q.score[G];f[k++]=n_tt-q.score[T];f[k++]=q.run.on?1:0;f[k++]=q.run.on?q.run.met:0;
  assert(k<=BF);while(k<BF)f[k++]=0;return k;}
