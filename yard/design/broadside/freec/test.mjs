import assert from 'node:assert/strict'
import * as T from './rules.mjs'
const fights=T.FIGHTS.map(f=>f.id), decks=Object.keys(T.DECKS)
const rng=(seed)=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function compareForecast(s){const end=T.legal(s).find(a=>a.kind==='end');assert.ok(end,'end is always legal');const f=T.forecast(s), r=T.step(s,end).state;assert.equal(f.health,r.hp);assert.deepEqual(f.ship,r.ship);assert.deepEqual(f.foes.map(x=>[x.id,x.health,x.x,x.y,x.heading]),r.foes.map(x=>[x.id,Math.max(0,x.hp),x.x,x.y,x.heading]));assert.deepEqual(f.wake,r.wake)}
// Hundreds of random turns for every fight, with purity and no-lock checks.
for(const fight of fights) for(let seed=1;seed<=120;seed++){
  let s=T.start({seed,fight,deck:T.DECKS.starter}), random=rng(seed*97+11), actions=0
  while(!T.over(s)&&actions<1000){compareForecast(s);const legal=T.legal(s);assert.ok(legal.length&&legal.some(a=>a.kind==='end'));const a=legal[Math.floor(random()*legal.length)], snap=JSON.stringify(s);const out=T.step(s,a);assert.equal(JSON.stringify(s),snap,'step mutated its input');s=out.state;actions++}
  assert.ok(T.over(s)||actions===1000,`locked ${fight}/${seed}`)
}
// Same seed is the same complete opening and every opening has a zero-to-five damage line.
for(const fight of fights){const seen=T.start({seed:9,fight,deck:T.DECKS.starter});const guessed=T.guess(seen,999);assert.deepEqual(guessed.hand,seen.hand,`guess changed visible hand ${fight}`)}
for(const fight of fights) for(let seed=1;seed<=200;seed++){
  const a=T.start({seed,fight,deck:T.DECKS.starter}), b=T.start({seed,fight,deck:T.DECKS.starter});assert.deepEqual(a,b,`seed ${fight}/${seed}`)
  const best=Math.max(...T.legal(a).map(x=>T.forecast(T.step(a,x).state).health));assert.ok(a.maxHp-best<=5,`unavoidable opening ${fight}/${seed}`)
}
// Every card has a legal action and produces a named effect in a deliberately useful position.
for(const id of Object.keys(T.CARDS)){
  const s=T.start({seed:7,fight:'hard',deck:[id,id,id,id,id]});s.hand=[id];s.draw=[];s.discard=[];s.energy=3;s.ship={x:5,y:7,heading:0};s.wake=[{x:5,y:6,power:1,ttl:2},{x:5,y:5,power:1,ttl:2}]
  s.foes.forEach((f,i)=>Object.assign(f,{x:[5,7,3,7,5][i],y:[6,5,7,7,4][i],heading:0,hp:f.maxHp}))
  const acts=T.legal(s).filter(a=>a.kind==='card'&&a.card===id);assert.ok(acts.length,`no action for ${id}`);const out=T.step(s,acts[0]);const meaningful=(x)=>JSON.stringify({...x,hand:[],draw:[],discard:[],energy:0,r:0}) ;assert.ok(out.events.length>1||meaningful(out.state)!==meaningful(s),`no named effect for ${id}`)
}
// Artifacts are real effects, not labels.
assert.equal(T.start({seed:1,fight:'first',deck:{cards:T.DECKS.starter,artifacts:['turbine']}}).energy,3) // energy is reset after first end, not a starting action
const turbine=T.start({seed:1,fight:'first',deck:{cards:T.DECKS.starter,artifacts:['turbine']}});const normal=T.start({seed:1,fight:'first',deck:T.DECKS.starter});assert.equal(T.step(turbine,{kind:'end'}).state.energy,4);assert.equal(T.step(normal,{kind:'end'}).state.energy,3)
const charged=T.start({seed:1,fight:'first',deck:{cards:T.DECKS.starter,artifacts:['chargedWake']}}), plain=T.start({seed:1,fight:'first',deck:T.DECKS.starter});const move=T.legal(plain).find(a=>a.kind==='move');assert.ok(move);assert.equal(T.step(charged,move).state.wake[0].power,2);assert.equal(T.step(plain,move).state.wake[0].power,1)
const echo=T.start({seed:1,fight:'first',deck:{cards:T.DECKS.starter,artifacts:['echoCore']}});echo.wake=[{x:2,y:1,power:1,ttl:2,route:true}];const er=T.step(echo,{kind:'end'});assert.ok(er.events.some(e=>e.why==='wake scorch'&&e.amount===6))
const hook=T.start({seed:1,fight:'hard',deck:{cards:['towline'],artifacts:['towHook']}});hook.hand=['towline'];hook.wake=[{x:5,y:5,power:1,ttl:2}];const ta=T.legal(hook).find(a=>a.card==='towline');assert.ok(ta);const hs=T.step(hook,ta).state;assert.ok(hs.foes.find(f=>f.id===ta.target).x!==hook.foes.find(f=>f.id===ta.target).x||hs.foes.find(f=>f.id===ta.target).y!==hook.foes.find(f=>f.id===ta.target).y)
for(const [name,artifact] of [['wideKeel','wideKeel'],['gravityLens','gravityLens']]) assert.ok(T.ARTIFACTS[artifact],name)
console.log('freec tests passed',fights.length*120,'random fights,',Object.keys(T.CARDS).length,'cards, artifacts')
const mkTurnfire=(artifacts)=>{const s=T.start({seed:2,fight:'first',deck:{cards:['turnfire'],artifacts}});s.hand=['turnfire'];s.foes.forEach((f,i)=>{f.x=0;f.y=0});s.foes[0].x=10;s.foes[0].y=2;s.foes[0].hp=20;return s}
const wf=mkTurnfire([]), wfWide=mkTurnfire(['wideKeel']), tf=T.legal(wf).find(a=>a.card==='turnfire'&&a.d===7);assert.ok(tf);assert.equal(T.step(wf,tf).events.filter(e=>e.type==='hit').length,0);assert.ok(T.step(wfWide,tf).events.some(e=>e.type==='hit'))
const gl=T.start({seed:2,fight:'first',deck:{cards:['brace'],artifacts:['gravityLens']}}), gl0=T.start({seed:2,fight:'first',deck:{cards:['brace'],artifacts:[]}});for(const s of [gl,gl0]){s.wake=[{x:5,y:5,power:1,ttl:2,route:true}];s.foes.forEach((f,i)=>{f.x=0;f.y=0});s.foes[0].x=5;s.foes[0].y=5;s.foes[0].stagger=1}
const gld=T.step(gl,{kind:'end'}).events.find(e=>e.why==='wake scorch'),gld0=T.step(gl0,{kind:'end'}).events.find(e=>e.why==='wake scorch');assert.equal(gld.amount,gld0.amount+2)
console.log('artifact effect checks passed')
