p='~/lab/scp-mend/cc/main.cpp'; s=open(p).read()
new='''  if(mode=="doors"){// doors n specG specT : rounds 1 to 4, what stands before the laid cards when the thieves' turn begins, and who wins
    int n=stoi(pos[0]);const int TH=getenv("TH")?atoi(getenv("TH")):1;struct S{map<string,array<double,2>> c;};vector<S> ps(TH);vector<thread> th;double t0=now();
    for(int w=0;w<TH;w++)th.emplace_back([&,w](){Spec g=spec(pos[1]),t=spec(pos[2]);auto&C=ps[w].c;for(int i=w;i<n;i+=TH)for(int x:SI)for(int y:CR){auto add=[&](const string&k,double v){for(const string&d:{DECKS[x].name,string("all")}){auto&q=C[d+" "+k];q[0]+=v;q[1]++;}};
      int last=0;bool scene=false,by2=false;double closes=0;
      Site e=match(x,y,8000000+(u64)seed*100000+i,g,t,nullptr,[&](const Site&q,const Move&m){if(q.turn<=8){if(m.v==LAY&&m.b)add("at the laying",q.cells[m.b].doors.n>0);if(m.v==CLOSE){closes++;scene=true;}
          if(q.seat==T&&q.turn!=last&&!q.run.on&&!q.nask){last=q.turn;bool any=false;int k=0;for(int p=1;p<5;p++){const Cell&c=q.cells[p];if(c.card<0)continue;k++;add("laid",c.doors.n>0);add("laid round "+to_string(q.turn/2),c.doors.n>0);if(c.heat)add("hot",c.doors.n>0);if(q.kind(c.card)==MONSTER)add("monster",c.doors.n>0);any|=c.doors.n>0&&c.heat>0;}if(q.turn<=4)by2|=any;add("cells",k);}}});
      add("wins",e.over==G);add("rounds",(e.turn+1)/2);add("behind by2",by2);add("scene by4",scene);add("closes",closes);add("out by4",e.turn<=8);add("P "+DECKS[y].name,e.over==G);}});
    for(auto&x:th)x.join();map<string,array<double,2>> all;for(auto&p:ps)for(auto&kv:p.c){all[kv.first][0]+=kv.second[0];all[kv.first][1]+=kv.second[1];}
    vector<string> cols{"wins","laid","hot","monster","at the laying","laid round 1","laid round 2","laid round 3","laid round 4","behind by2","scene by4","closes","cells","out by4","rounds"};printf("G %s T %s\\n%-13s",pos[1].c_str(),pos[2].c_str(),"");for(auto&c:cols){string k=c;auto a=k.find("laid round ");if(a==0)k="r"+k.substr(11);if(k=="at the laying")k="at-lay";printf("%10s",k.substr(0,10).c_str());}for(int y:CR)printf("%10s",DECKS[y].name.substr(0,9).c_str());puts("");
    vector<string> rows;for(int x:SI)rows.push_back(DECKS[x].name);rows.push_back("all");for(auto&r:rows){printf("%-13s",r.c_str());auto pr=[&](const string&c){auto&q=all[r+" "+c];double v=q[1]?q[0]/q[1]:0;bool raw=c=="closes"||c=="cells"||c=="rounds";if(raw)printf("%10.2f",v);else printf("%9.0f%%",100*v);};for(auto&c:cols)pr(c);for(int y:CR)pr("P "+DECKS[y].name);puts("");}printf("%d matches a deck, %.0f s\\n",(int)(n*CR.size()),now()-t0);return 0;}
'''
a='  if(mode=="watch"){'
assert s.count(a)==1; s=s.replace(a,new+a); open(p,'w').write(s)
