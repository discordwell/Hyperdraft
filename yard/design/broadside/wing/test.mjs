import assert from 'node:assert/strict'
import * as T from './rules.mjs'
const fights=T.FIGHTS.map(x=>x.id), decks=Object.keys(T.DECKS), clone=x=>structuredClone(x)
function end(s){return T.step(s,{kind:'end'}).state}
function act(s,id,ship='wall',x,y,h){const sh=s.ships.find(x=>x.id===ship);s.hand=[id];s.energy=3;return{kind:'card',card:id,idx:0,ship,x:x??sh.x,y:y??sh.y,heading:h??sh.heading}}
function isolated(id,ship='wall'){const s=T.start({seed:1,fight:'first',deck:'starter'});s.foes=[{id:'target',name:'Target',kind:'gunner',hp:60,maxHp:60,x:4,y:2,heading:2,damage:0,dodged:true}];for(const x of s.ships)if(x.id!==ship){x.x=0;x.y=4}const sh=s.ships.find(x=>x.id===ship);sh.x=1;sh.y=2;sh.heading=0;return s}
function dmg(s,a){const before=T.health(s).foes;return before-T.health(T.step(s,a).state).foes}
for(const fight of fights)for(const deck of decks)for(let seed=1;seed<=18;seed++){
 const s=T.start({seed,fight,deck}),before=clone(s),e=end(s),f=T.forecast(s)
 assert.deepEqual(s,before,'step mutates input');assert.deepEqual(end(clone(s)),e,'seed drift');assert.equal(f.health,T.health(e).you);assert.deepEqual(f.foes.map(x=>[x.id,x.health,x.x,x.y,x.heading]),e.foes.map(x=>[x.id,x.hp,x.x,x.y,x.heading]));assert.deepEqual(f.ships.map(x=>[x.id,x.health,x.x,x.y,x.heading,x.alive]),e.ships.map(x=>[x.id,x.hp,x.x,x.y,x.heading,x.alive]))
 let q=s, ends=0;for(let i=0;i<60&&!T.over(q);i++){const L=T.legal(q);assert.ok(L.some(a=>a.kind==='end'));const a=L[(seed+i*11)%L.length];if(a.kind==='end')ends++;q=T.step(q,a).state;const o=[...q.ships.filter(x=>x.alive),...q.foes.filter(x=>x.hp>0)],k=o.map(x=>x.x+','+x.y);assert.equal(new Set(k).size,k.length,'overlap')}assert.ok(ends>0,'locked')
}
for(const fight of fights){const hp=T.start({seed:1,fight,deck:'starter'}).foes.map(x=>x.hp);for(const d of decks)assert.deepEqual(T.start({seed:1,fight,deck:d}).foes.map(x=>x.hp),hp,'hidden deck bonus')}
let s=isolated('bolt','wall');assert.equal(dmg(s,act(s,'bolt','wall')),5);s=isolated('bolt','wall');s.foes[0].y=4;assert.equal(dmg(s,act(s,'bolt','wall')),8);s=isolated('bolt','dart');assert.equal(dmg(s,act(s,'bolt','dart')),4);s=isolated('turn');assert.equal(dmg(s,act(s,'turn')),4);s=isolated('dash');assert.equal(dmg(s,act(s,'dash')),5);s=isolated('lunge','dart');assert.equal(dmg(s,act(s,'lunge','dart')),7);for(const id of ['guard','tag','patch','screen','resupply']){s=isolated(id);assert.equal(dmg(s,act(s,id)),0,`${id} fired secretly`)}
s=isolated('pincer','wall');s.ships.find(x=>x.id==='wall').x=4;s.ships.find(x=>x.id==='wall').y=1;s.ships.find(x=>x.id==='dart').x=4;s.ships.find(x=>x.id==='dart').y=3;s.foes[0].x=4;s.foes[0].y=2;assert.equal(dmg(s,act(s,'pincer')),9)
s=T.start({seed:2,fight:'first',deck:'starter'});s.hand=['guard','guard','guard'];for(let i=0;i<3;i++)s=T.step(s,{kind:'card',card:'guard',idx:0,ship:'wall',x:2,y:1,heading:0}).state;assert.equal(s.ships[0].guard,8)
s=T.start({seed:3,fight:'first',deck:'starter'});s.foes[0].x=3;s.foes[0].y=1;const b=T.forecast(s).health;const fe=T.step(s,act(s,'feint')).state;assert.ok(T.forecast(fe).health>=b,'feint failed');s=T.start({seed:4,fight:'first',deck:'starter'});assert.notDeepEqual(T.guess(s,99).draw,s.draw,'guess kept order')
console.log('wing tests passed')
