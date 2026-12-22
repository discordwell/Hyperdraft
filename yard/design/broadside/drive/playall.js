(async()=>{ // play whole fights through the page: what was promised must be what happens, on the state and on the page
 const out=[],T=drive.T;
 const pick=(s)=>{let best={v:-1e9};let cur=s;const plan=[];for(let n=0;n<7;n++){let b=null,bv=T.value?T.value(T.forecast(cur).next):0;for(const a of T.legal(cur)){if(a.kind==='end')continue;let r;try{r=T.step(cur,a).state}catch{continue}const v=T.value(T.forecast(r).next);if(v>bv+1e-6){bv=v;b=a}}if(!b)break;plan.push(b);cur=T.step(cur,b).state}return plan}
 const [fight,deck,seed,max]=ARGS; drive.set.fight=fight;drive.set.deck=deck;drive.set.seed=seed;drive.begin();
 for(let t=0;t<max&&!T.over(drive.S);t++){for(const a of pick(drive.S))drive.act(a);const f=drive.fc();drive.end();let g=0;while(drive.fight.busy&&g++<800)TICK;const S=drive.S;if(f.health!==S.hp)out.push('hull '+f.health+' '+S.hp);for(const q of f.foes){const h=S.foes.find(o=>o.id===q.id);if((h?.hp??0)!==q.health)out.push('foe')}if(g>=800)out.push('stuck');if(drive.fight.board.jump>0.02)out.push('jump '+drive.fight.board.jump.toFixed(2));out.push(t+':'+S.hp+'/'+S.foes.map(q=>q.hp).join(',')+' '+g)}
 return [T.over(drive.S),out]})()
