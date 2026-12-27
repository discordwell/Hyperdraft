p='~/lab/scp-mend/cc/main.cpp'; s=open(p).read()
new='''  if(mode=="doubt"){// doubt n specG specT : at a closed door before an unseen card, what the thieves believe, what lies there, and how the match ends when they go on or turn back
    int n=stoi(pos[0]);const int TH=getenv("TH")?atoi(getenv("TH")):1;struct S{map<string,array<double,6>> c;};vector<S> ps(TH);vector<thread> th;double t0=now();
    for(int w=0;w<TH;w++)th.emplace_back([&,w](){Spec g=spec(pos[1]),t=spec(pos[2]);auto&C=ps[w].c;Rng r(w+77);for(int i=w;i<n;i+=TH)for(int x:SI)for(int y:CR){struct Row{string k;double b,m;bool back;double vb,vo;};vector<Row> rows;
      Site e=match(x,y,6000000+(u64)seed*100000+i,g,t,nullptr,[&](const Site&q,const Move&m){if(q.seat!=T||!q.run.on||q.run.place==0)return;int seat,k;if(!q.toMove(seat,k)||seat!=T||(k!=ADOOR&&k!=ALAST))return;int c=q.cells[q.run.place].card;if(c<0||(q.seen>>c&1))return;
          int alarms=0,shut=0,left=0;for(int j=0;j<q.run.path.n;j++){int d=q.run.path.a[j];if(!(q.shut>>d&1))continue;bool al=q.cards[d]->door==ALARM;if(j<=q.run.at){shut++;alarms+=al;}else left++;}
          int hand=q.hand[T].n,heat=q.cells[q.run.place].heat+q.run.heat;int tk=q.lieBurns(-1,heat);bool lethal=tk>hand||(k==ADOOR&&q.run.at<q.run.path.n&&q.cards[q.run.path.a[q.run.at]]->door==ALARM&&q.lieBurns(-1,heat+q.bite(q.run.path.a[q.run.at],q.run.place))>hand);
          Pool o=pool(q);double b=belief(q,q.run.place,t.p.t,o);bool real=q.kind(c)==MONSTER;bool win=n_tt-q.score[T]<=2;
          string key=string(k==ADOOR?"door ":"last ")+(alarms?"alarm ":"other ")+(lethal?"LETHAL ":"safe   ")+(win?"near ":"far  ");
          double vb=-1,vo=-1;if(lethal){vector<Move> cs;choices(q,cs);double best=-1;for(auto&z:cs){double v=0;const int N=300;for(int u=0;u<N;u++){Site f=q.clone();redeal(f,T,r,t.p.t);f.apply(z);Rng rr(r.next());v+=1-playOn(f,rr,q.turn+1+t.ahead,t);}v/=N;if(z.v==BACK)vb=v;else best=max(best,v);}vo=best;}
          rows.push_back({key,b,(double)real,m.v==BACK,vb,vo});rows.push_back({"all "+string(k==ADOOR?"door ":"last ")+"alarms "+to_string(alarms)+" shut "+to_string(shut),b,(double)real,m.v==BACK,vb,vo});});
      for(auto&q:rows){auto&a=C[q.k+(q.back?" BACK":" on")];a[0]++;a[1]+=q.b;a[2]+=q.m;a[3]+=e.over==T;a[4]+=q.vb;a[5]+=q.vo;}}});
    for(auto&x:th)x.join();map<string,array<double,6>> all;for(auto&p:ps)for(auto&kv:p.c)for(int j=0;j<6;j++)all[kv.first][j]+=kv.second[j];
    printf("%-40s %7s %9s %9s %9s %9s %9s\\n","","n","believed","monster","won","v(back)","v(on)");for(auto&kv:all){auto&a=kv.second;printf("%-40s %7.0f",kv.first.c_str(),a[0]);for(int j=1;j<6;j++)printf(" %9.2f",a[j]/a[0]);puts("");}printf("%.0f s\\n",now()-t0);return 0;}
'''
a='  if(mode=="watch"){'
assert s.count(a)==1; s=s.replace(a,new+a); open(p,'w').write(s)
