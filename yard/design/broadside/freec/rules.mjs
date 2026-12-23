export const meta={id:'freec',title:'Wake Cartography',heart:'A heavy hull draws a glowing ribbon through space, and that remembered route becomes the weapon.'}
export const FIGHTS=[
 {id:'first',name:'First Light',what:'Three ships teach the ribbon, a side arc, and a safe landing.'},
 {id:'hard',name:'Crosscurrent',what:'Five different movers turn every landing into a forecast.'},
 {id:'boss',name:'The Loom',what:'A command ship and escorts chase the routes you leave behind.'}
]
export const CARD_NUMBERS={
 ping:{damage:2,range:5,mark:2},wakecut:{move:2,damage:3},brace:{shield:6,wakeShield:2},turnfire:{damage:5,range:4},stitch:{tiles:2},ramjet:{move:2,damage:4},
 wakebrand:{base:3,wake:11,range:6},retrace:{range:3,damage:4},afterglow:{extend:1},wakeburst:{cost:1,damage:6},ribbon:{power:2},lantern:{range:4,damage:2},
 crossfire:{side:8,front:3,range:6},slipangle:{move:1,damage:3},oversteer:{move:2,turn:2,damage:2},pursuit:{base:3,moved:10},splitshot:{damage:2,count:2,range:4},rudder:{move:1,damage:3},
 towline:{range:5,pull:1,base:4,wake:8},gravitywell:{turns:3,range:5,pull:1},ballast:{shield:8,damage:3},keelshot:{range:6,damage:8},mooring:{shield:5,damage:8},anchorpoint:{turns:2,range:2,damage:3},
 crosswake:{range:2,cross:4,wake:2},dragnet:{pull:1,damage:2,count:2},slipstream:{move:2,damage:2,shield:2}
}
export const CARDS={
 ping:{name:'Signal Burst',cost:1,text:'Deal 2 to a foe in range 5. Mark it for +2 on your next hit.',build:'starter',job:'marks one target so the next route strike grows.'},
 wakecut:{name:'Wake Cut',cost:1,text:'Move 2 ahead and deal 3 to each foe crossed.',build:'starter',job:'turns a straight course into a crossing attack.'},
 brace:{name:'Brace',cost:1,text:'Gain 6 shield, plus 2 on wake.',build:'starter',job:'makes a remembered route a defensive stance.'},
 turnfire:{name:'Swing Fire',cost:1,text:'Turn left or right, then deal 5 in your side arc.',build:'starter',job:'changes heading while opening a broadside.'},
 stitch:{name:'Stitch',cost:1,text:'Lay 2 wake knots ahead. Draw 1.',build:'starter',job:'seeds a route without moving the hull.'},
 ramjet:{name:'Ramjet',cost:1,text:'Move 2 to a place. Deal 4 to foes beside the landing.',build:'starter',job:'commits to a close landing for a sharp burst.'},
 wakebrand:{name:'Brand',cost:1,text:'Deal 3, or 11 if the foe is on wake. Extend that wake.',build:'wakewright',job:'makes one occupied ribbon knot multiply damage.'},
 retrace:{name:'Retrace',cost:1,text:'Move to wake within 3. Deal 4 to each foe crossed.',build:'wakewright',job:'uses old route as a teleport-like helm.'},
 afterglow:{name:'Afterglow',cost:1,text:'Add 1 turn to every wake knot. Draw 1.',build:'wakewright',job:'keeps a route alive for a later turn.'},
 wakeburst:{name:'Wake Burst',cost:1,text:'Detonate the ribbon. Deal 6 to each foe on or beside wake, then clear it.',build:'wakewright',job:'trades a map of route for one spectacular blast.'},
 ribbon:{name:'Double Ribbon',cost:1,text:'Your next move leaves wake power 2.',build:'wakewright',job:'raises the value of the next drag without raising its cost.'},
 lantern:{name:'Lantern Wake',cost:1,text:'Place wake at a point in range 4. Foes beside it take 2. Draw 1.',build:'wakewright',job:'places a route where the hull cannot yet go.'},
 crossfire:{name:'Crossfire',cost:1,text:'Deal 8 from a side or 3 from the front to a foe in range 6, then face it.',build:'harrier',job:'rewards a crossing angle and corrects heading.'},
 slipangle:{name:'Slip Angle',cost:1,text:'Move 1 diagonal. Deal 3 to the nearest foe in your side arc.',build:'harrier',job:'a small dodge that changes who bears the broadside.'},
 oversteer:{name:'Oversteer',cost:1,text:'Move 2, turn 2 points, and deal 2 to each foe crossed.',build:'harrier',job:'buys a violent heading change at a low hit.'},
 pursuit:{name:'Pursuit',cost:1,text:'Deal 3, or 10 if you moved this turn. Draw 1.',build:'harrier',job:'pays off motion already taken this turn.'},
 splitshot:{name:'Split Shot',cost:1,text:'Deal 2 to up to 2 foes in your side arc.',build:'harrier',job:'turns one good angle into two small hits.'},
 rudder:{name:'Rudder Feint',cost:1,text:'Move 1 and turn 1 point. The first foe that misses this turn takes 3.',build:'harrier',job:'makes a defensive dodge threaten a counter-hit.'},
 towline:{name:'Towline',cost:1,text:'Pull a foe in range 5 one hex toward wake. Deal 4, or 8 if it lands on wake.',build:'anchor',job:'puts an enemy onto the route you prepared.'},
 gravitywell:{name:'Gravity Well',cost:2,text:'Place a 3-turn well in range 5. Foes ending beside it are pulled 1.',build:'anchor',job:'creates a future destination enemies must respect.'},
 ballast:{name:'Ballast',cost:1,text:'Gain 8 shield. Foes beside you take 3 and are pushed 1 away.',build:'anchor',job:'holds ground while making close enemies leave it.'},
 keelshot:{name:'Keel Shot',cost:1,text:'Fire straight ahead for 8 through every foe. Pull the last foe 1.',build:'anchor',job:'turns a line of ships into a linked target.'},
 mooring:{name:'Mooring',cost:1,text:'If you did not move, gain 5 shield and deal 8 to every foe on wake.',build:'anchor',job:'makes a deliberate hold useful without making it safe.'},
 anchorpoint:{name:'Anchor Point',cost:1,text:'Place a 2-turn tether here. The next foe ending within 2 takes 3 and misses its shot.',build:'anchor',job:'turns your present place into a temporary trap.'},
 crosswake:{name:'Crosswake',cost:1,text:'Move to wake within 2. Deal 4 to foes crossed and 2 to foes on wake.',build:'bridge',job:'joins route travel to side-angle damage.'},
 dragnet:{name:'Dragnet',cost:1,text:'Pull up to 2 foes 1 hex toward wake. Each takes 2.',build:'bridge',job:'makes several enemies share one planned route.'},
 slipstream:{name:'Slipstream',cost:1,text:'Move 2. Draw 1, deal 2 to foes crossed, and gain 2 shield.',build:'bridge',job:'turns a safe escape into a small attack and refill.'}
}
export const DECKS={
 starter:['ping','ping','wakecut','wakecut','brace','brace','turnfire','turnfire','stitch','ramjet'],
 wakewright:{cards:['ping','wakecut','brace','stitch','wakebrand','wakebrand','retrace','afterglow','wakeburst','ribbon','lantern','wakecut','brace','stitch'],artifacts:['chargedWake','echoCore']},
 harrier:{cards:['ping','wakecut','turnfire','ramjet','crossfire','crossfire','slipangle','oversteer','pursuit','splitshot','rudder','wakecut','turnfire','pursuit'],artifacts:['wideKeel','turbine']},
 anchor:{cards:['ping','brace','stitch','turnfire','towline','towline','gravitywell','ballast','keelshot','mooring','anchorpoint','brace','stitch','keelshot'],artifacts:['gravityLens','towHook']},
 bridge:{cards:['wakecut','brace','crosswake','crosswake','dragnet','dragnet','slipstream','slipstream','wakebrand','crossfire','towline','wakeburst','pursuit','ballast'],artifacts:['chargedWake','wideKeel']}
}
export const ARTIFACTS={
 chargedWake:{name:'Charged Wake',text:'Your first move each turn leaves power 2 wake.'},
 wideKeel:{name:'Wide Keel',text:'Your side arc reaches 1 extra hex and 1 extra angle.'},
 turbine:{name:'Turbine',text:'Start each turn with 4 energy.'},
 echoCore:{name:'Echo Core',text:'The first wake scorch each turn deals 2 more.'},
 gravityLens:{name:'Gravity Lens',text:'A foe beside wake takes 2 more from scorch.'},
 towHook:{name:'Tow Hook',text:'Your first pull each turn moves 2 hexes.'}
}
const DX=[0,1,1,1,0,-1,-1,-1],DY=[-1,-1,0,1,1,1,0,-1],W=11,H=9
const clone=x=>JSON.parse(JSON.stringify(x)), wrap=n=>((n%8)+8)%8, inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H
const key=(x,y)=>`${x},${y}`, dist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))
function dirTo(a,b){const ang=Math.atan2(b.x-a.x,-(b.y-a.y));return wrap(Math.round(ang/(Math.PI/4)))}
const add=(p,d,n=1)=>({x:p.x+DX[wrap(d)]*n,y:p.y+DY[wrap(d)]*n})
function pathCells(a,b){const n=Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y)),d=dirTo(a,b),out=[];for(let i=1;i<=n;i++)out.push(add(a,d,i));return out}
const wakeAt=(s,x,y)=>s.wake.find(w=>w.x===x&&w.y===y), foeAt=(s,x,y,ignore)=>s.foes.find(f=>f.hp>0&&f.id!==ignore&&f.x===x&&f.y===y)
const occupied=(s,x,y,ignore)=>s.ship.x===x&&s.ship.y===y||!!foeAt(s,x,y,ignore)
function rand(s){s.r=(s.r*1664525+1013904223)>>>0;return s.r/4294967296}
function shuffle(s,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rand(s)*(i+1));[a[i],a[j]]=[a[j],a[i]]}}
function draw(s,n=1){for(let i=0;i<n;i++){if(!s.draw.length){s.draw=s.discard.splice(0);shuffle(s,s.draw)}if(s.draw.length)s.hand.push(s.draw.pop())}}
function createFoe(id,type,x,y,hp,heading=0){return{id,type,x,y,hp,maxHp:hp,heading,mark:0,stagger:0}}
function fightFoes(f){
 if(f==='first')return[createFoe('ram','rammer',2,1,18,3),createFoe('orbit','orbit',8,2,18,5),createFoe('gun','gunner',9,6,20,6)]
 if(f==='hard')return[createFoe('ram','rammer',1,1,10,3),createFoe('orbit','orbit',9,1,10,5),createFoe('gun','gunner',9,4,12,6),createFoe('sweep','sweeper',1,6,8,1),createFoe('ram2','rammer',5,1,8,4)]
 return[createFoe('loom','weaver',5,1,25,4),createFoe('guardL','orbit',2,1,8,3),createFoe('guardR','orbit',8,1,8,5),createFoe('guardG','gunner',9,6,10,6)]
}
function actionText(c){return CARDS[c].text}
function inRange(s,r){return s.foes.filter(f=>f.hp>0&&dist(s.ship,f)<=r).map(f=>f.id)}
function moveEnds(s,max=2){const out=[];for(let d=0;d<8;d++)for(let n=1;n<=max;n++){const p=add(s.ship,d,n);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))out.push({x:p.x,y:p.y,d,n})}return out}
function samplePlaces(s,r,limit=8){const all=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(inside(x,y)&&dist(s.ship,{x,y})<=r&&!occupied(s,x,y))all.push({x,y});if(all.length<=limit)return all;const out=[];for(let i=0;i<limit;i++)out.push(all[Math.floor(i*(all.length-1)/(limit-1))]);return out}
function nearestWake(s,from=s.ship){return s.wake.slice().sort((a,b)=>dist(from,a)-dist(from,b))[0]}
function sideHit(s,f,range=4){const rel=wrap(dirTo(s.ship,f)-s.ship.heading),wide=s.artifacts.includes('wideKeel');return dist(s.ship,f)<=range+(wide?1:0)&&(rel===2||rel===6||(wide&&(rel===1||rel===7)))}
function damageFoe(s,f,n,events,why='hit'){if(!f||f.hp<=0||n<=0)return 0;const amount=n+(f.mark||0),before=f.hp;f.hp-=amount;f.mark=0;s.attacked=true;events.push({type:'hit',target:f.id,amount,why,from:{x:s.ship.x,y:s.ship.y}});if(f.hp<=0)events.push({type:'destroy',target:f.id});return Math.min(before,amount)}
function damageShip(s,n,events,why,source){const blocked=Math.min(s.shield,n),hp=n-blocked;s.shield-=blocked;s.hp-=hp;events.push({type:'hurt',amount:n,blocked,why,source,shipHp:s.hp})}
function threatFor(f,ship){let range,arc,amount;if(f.type==='rammer'){range=3;arc=1;amount=5}else if(f.type==='orbit'){range=4;arc=2;amount=3}else if(f.type==='gunner'){range=6;arc=1;amount=4}else if(f.type==='sweeper'){range=4;arc=3;amount=3}else{range=6;arc=2;amount=5}const rel=wrap(dirTo(f,ship)-f.heading);return{range,arc,amount,hit:dist(f,ship)<=range&&(rel<=arc||rel>=8-arc)}}
function leaveWake(s,from,to,power=1){const cells=pathCells(from,to);for(const p of cells){if(!inside(p.x,p.y))continue;const old=wakeAt(s,p.x,p.y);if(old){old.power=Math.max(old.power,power);old.ttl=Math.max(old.ttl,2)}else s.wake.push({x:p.x,y:p.y,power,ttl:2})}}
function moveShip(s,p,events,power=1){const from={x:s.ship.x,y:s.ship.y};if(s.nextWakePower){power=Math.max(power,s.nextWakePower);s.nextWakePower=0}if(s.artifacts.includes('chargedWake')&&!s.moved)power=Math.max(power,2);const cells=pathCells(from,p);s.ship={x:p.x,y:p.y,heading:wrap(p.d??dirTo(from,p))};leaveWake(s,from,s.ship,power);s.moved=true;events.push({type:'move',from,to:{x:s.ship.x,y:s.ship.y},path:cells});for(const f of s.foes)if(f.hp>0&&cells.some(q=>q.x===f.x&&q.y===f.y))damageFoe(s,f,2,events,'crossing')}
function foeStep(f,s){const cur={x:f.x,y:f.y},ship=s.ship;let to=cur,h=f.heading;if(f.type==='rammer'){h=dirTo(cur,ship);to=add(cur,h)}else if(f.type==='orbit'){const toward=dirTo(cur,ship);h=wrap(toward+((s.turn+f.id.length)%2?2:6));to=add(cur,h)}else if(f.type==='gunner'){const d=dist(cur,ship);if(d<=4){h=dirTo(ship,cur);to=add(cur,h)}else if(d>=7){h=dirTo(cur,ship);to=add(cur,h)}}else if(f.type==='sweeper'){h=s.turn%2?1:7;to=add(cur,h)}else if(f.type==='weaver'){const w=nearestWake(s,cur);h=w?dirTo(cur,w):dirTo(cur,ship);to=add(cur,h)}if(!inside(to.x,to.y)||occupied(s,to.x,to.y,f.id))to=cur;f.x=to.x;f.y=to.y;f.heading=h;return{from:cur,to,heading:h}}
function scorchAt(s,f,events,why='wake scorch'){const w=wakeAt(s,f.x,f.y);if(!w)return false;let n=3*w.power;if(s.artifacts.includes('echoCore')&&!s.wakeEcho){n+=2;s.wakeEcho=true}if(s.artifacts.includes('gravityLens')&&s.wake.some(q=>dist(q,f)<=1))n+=2;damageFoe(s,f,n,events,why);return true}
function scorchPaths(s,moves,events){for(const f of s.foes){if(f.hp<=0)continue;const mv=moves.find(m=>m.id===f.id);const crossed=mv&&mv.path?.some(p=>wakeAt(s,p.x,p.y));if(crossed||wakeAt(s,f.x,f.y))scorchAt(s,f,events,crossed?'wake crossing':'wake scorch')}}
function enemyTurn(s,events){
 const moves=[]
 for(const f of s.foes){
  if(f.hp<=0)continue
  const mv=foeStep(f,s)
  mv.id=f.id;mv.path=pathCells(mv.from,mv.to);moves.push(mv)
  events.push({type:'foeMove',id:f.id,from:mv.from,to:mv.to,heading:mv.heading,path:mv.path})
 }
 for(const f of s.foes){
  if(f.hp<=0)continue
  if(s.well&&s.well.ttl>0&&dist(f,s.well)<=1){
   const d=dirTo(f,s.well),p=add(f,d)
   if(inside(p.x,p.y)&&!occupied(s,p.x,p.y,f.id)){f.x=p.x;f.y=p.y;events.push({type:'pull',id:f.id,by:'well',to:{x:f.x,y:f.y}})}
  }
  if(s.anchor&&s.anchor.ttl>0&&!s.anchor.used&&dist(f,s.anchor)<=2){
   s.anchor.used=true;f.stagger=1;damageFoe(s,f,CARD_NUMBERS.anchorpoint.damage,events,'anchor point');events.push({type:'hold',id:f.id})
  }
  if(s.turn===0||f.stagger>0){if(f.stagger>0)f.stagger--;continue}
  const t=threatFor(f,s.ship)
  events.push({type:'shot',source:f.id,from:{x:f.x,y:f.y},to:{x:s.ship.x,y:s.ship.y},amount:t.amount,hit:t.hit,blocked:t.hit?Math.min(s.shield,t.amount):0})
  if(t.hit){damageShip(s,t.amount,events,`${f.type} fire`,f.id);f.heading=dirTo(f,s.ship)}
  else if(s.rudderFeint&&!s.rudderUsed){damageFoe(s,f,CARD_NUMBERS.rudder.damage,events,'rudder feint');s.rudderUsed=true;events.push({type:'counter',source:f.id})}
 }
 return moves
}
function endTurn(s,events){s.wakeEcho=false;for(const f of s.foes)if(f.hp>0)scorchAt(s,f,events);if(over(s))return;enemyTurn(s,events);if(over(s))return;scorchPaths(s,s.foes.map(f=>({id:f.id,path:[]})),events); // endpoint scorch after movement
 for(const w of s.wake)w.ttl--;s.wake=s.wake.filter(w=>w.ttl>0);s.turn++;if(!over(s)&&s.turn>=7&&!s.attacked){s.hp-=5;events.push({type:'hurt',amount:5,blocked:0,why:'pressure',shipHp:s.hp})}s.energy=s.artifacts.includes('turbine')?4:3;s.shield=0;s.moved=false;s.coastUsed=false;s.attacked=false;s.rudderFeint=false;s.rudderUsed=false;s.towUsed=false;s.well=s.well&&s.well.ttl>1?{...s.well,ttl:s.well.ttl-1}:null;s.anchor=s.anchor&&s.anchor.ttl>1?{...s.anchor,ttl:s.anchor.ttl-1,used:false}:null;s.discard.push(...s.hand);s.hand=[];draw(s,5)}
function targetAction(card,extra={}){return{kind:'card',card,key:`card:${card}:${extra.target??extra.x??'self'}`,...extra,moves:!!extra.moves,text:actionText(card)}}
function playCard(s,a,events){const c=a.card,i=s.hand.indexOf(c);if(i<0||!CARDS[c]||CARDS[c].cost>s.energy)return;s.energy-=CARDS[c].cost;s.hand.splice(i,1);s.discard.push(c);events.push({type:'card',card:c});const foe=a.target?s.foes.find(f=>f.id===a.target&&f.hp>0):null;
 if(c==='ping'){if(foe){damageFoe(s,foe,CARD_NUMBERS.ping.damage,events,'signal');foe.mark=CARD_NUMBERS.ping.mark}}
 else if(c==='wakecut'){const p=add(s.ship,s.ship.heading,CARD_NUMBERS.wakecut.move);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))moveShip(s,p,events);for(const f of s.foes)if(f.hp>0&&pathCells(s.ship,p).some(q=>q.x===f.x&&q.y===f.y))damageFoe(s,f,CARD_NUMBERS.wakecut.damage,events,'wake cut')}
 else if(c==='brace')s.shield+=CARD_NUMBERS.brace.shield+(wakeAt(s,s.ship.x,s.ship.y)?CARD_NUMBERS.brace.wakeShield:0)
 else if(c==='turnfire'){s.ship.heading=a.d??wrap(s.ship.heading+1);for(const f of s.foes)if(f.hp>0&&sideHit(s,f,CARD_NUMBERS.turnfire.range))damageFoe(s,f,CARD_NUMBERS.turnfire.damage,events,'swing fire')}
 else if(c==='stitch'){for(const p of [add(s.ship,s.ship.heading),add(s.ship,s.ship.heading,2)])if(inside(p.x,p.y)){const w=wakeAt(s,p.x,p.y);if(w)w.ttl=Math.max(w.ttl,2);else s.wake.push({x:p.x,y:p.y,power:1,ttl:2})}draw(s,1);events.push({type:'draw',count:1})}
 else if(c==='ramjet'){const p={x:a.x,y:a.y};if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))moveShip(s,p,events);for(const f of s.foes)if(f.hp>0&&dist(s.ship,f)<=1)damageFoe(s,f,CARD_NUMBERS.ramjet.damage,events,'ramjet')}
 else if(c==='wakebrand'){if(foe){const on=!!wakeAt(s,foe.x,foe.y),n=on?CARD_NUMBERS.wakebrand.wake:CARD_NUMBERS.wakebrand.base;damageFoe(s,foe,n,events,'brand');if(on)for(let d=0;d<8;d++){const p=add(foe,d);if(inside(p.x,p.y)&&!wakeAt(s,p.x,p.y))s.wake.push({x:p.x,y:p.y,power:1,ttl:2})}}}
 else if(c==='retrace'){const p={x:a.x,y:a.y},from={x:s.ship.x,y:s.ship.y},cells=pathCells(from,p);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))moveShip(s,p,events);for(const f of s.foes)if(f.hp>0&&cells.some(q=>q.x===f.x&&q.y===f.y))damageFoe(s,f,CARD_NUMBERS.retrace.damage,events,'retrace')}
 else if(c==='afterglow'){for(const w of s.wake)w.ttl+=CARD_NUMBERS.afterglow.extend;draw(s,1);events.push({type:'draw',count:1})}
 else if(c==='wakeburst'){const had=s.wake.length>0;for(const f of s.foes)if(f.hp>0&&s.wake.some(w=>dist(w,f)<=1))damageFoe(s,f,CARD_NUMBERS.wakeburst.damage,events,'wake burst');s.wake=[];events.push({type:'detonate',hadWake:had})}
 else if(c==='ribbon')s.nextWakePower=CARD_NUMBERS.ribbon.power
 else if(c==='lantern'){const p={x:a.x,y:a.y};if(inside(p.x,p.y)){const w=wakeAt(s,p.x,p.y);if(w)w.ttl=Math.max(w.ttl,2);else s.wake.push({x:p.x,y:p.y,power:1,ttl:2});for(const f of s.foes)if(f.hp>0&&dist(f,p)<=1)damageFoe(s,f,CARD_NUMBERS.lantern.damage,events,'lantern');draw(s,1);events.push({type:'draw',count:1})}}
 else if(c==='crossfire'){if(foe){const rel=wrap(dirTo(s.ship,foe)-s.ship.heading),wide=s.artifacts.includes('wideKeel'),side=rel===2||rel===6||(wide&&(rel===1||rel===7));damageFoe(s,foe,side?CARD_NUMBERS.crossfire.side:CARD_NUMBERS.crossfire.front,events,'crossfire');s.ship.heading=dirTo(s.ship,foe)}}
 else if(c==='slipangle'){const p={x:a.x,y:a.y};if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))moveShip(s,p,events);const f=s.foes.filter(f=>f.hp>0&&sideHit(s,f,4)).sort((a,b)=>dist(s.ship,a)-dist(s.ship,b))[0];if(f)damageFoe(s,f,CARD_NUMBERS.slipangle.damage,events,'slip angle')}
 else if(c==='oversteer'){const p={x:a.x,y:a.y},from={x:s.ship.x,y:s.ship.y},cells=pathCells(from,p);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))moveShip(s,p,events);s.ship.heading=wrap(s.ship.heading+CARD_NUMBERS.oversteer.turn);for(const f of s.foes)if(f.hp>0&&cells.some(q=>q.x===f.x&&q.y===f.y))damageFoe(s,f,CARD_NUMBERS.oversteer.damage,events,'oversteer')}
 else if(c==='pursuit'){const f=s.foes.filter(f=>f.hp>0).sort((a,b)=>dist(s.ship,a)-dist(s.ship,b))[0];if(f)damageFoe(s,f,s.moved?CARD_NUMBERS.pursuit.moved:CARD_NUMBERS.pursuit.base,events,'pursuit');draw(s,1);events.push({type:'draw',count:1})}
 else if(c==='splitshot'){let n=0;for(const f of s.foes)if(f.hp>0&&n<CARD_NUMBERS.splitshot.count&&sideHit(s,f,CARD_NUMBERS.splitshot.range)){damageFoe(s,f,CARD_NUMBERS.splitshot.damage,events,'split shot');n++}}
 else if(c==='rudder'){s.ship.heading=wrap(s.ship.heading+1);const p=add(s.ship,s.ship.heading);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))moveShip(s,p,events);s.rudderFeint=true;s.rudderUsed=false}
 else if(c==='towline'){if(foe){const w=nearestWake(s,foe),d=w?dirTo(foe,w):dirTo(foe,s.ship),pull=s.artifacts.includes('towHook')&&!s.towUsed?2:CARD_NUMBERS.towline.pull;s.towUsed=true;let p=add(foe,d,pull);while(pull>1&&(!inside(p.x,p.y)||occupied(s,p.x,p.y,foe.id))){pull--;p=add(foe,d,pull)}if(inside(p.x,p.y)&&!occupied(s,p.x,p.y,foe.id)){foe.x=p.x;foe.y=p.y}damageFoe(s,foe,wakeAt(s,foe.x,foe.y)?CARD_NUMBERS.towline.wake:CARD_NUMBERS.towline.base,events,'towline')}}
 else if(c==='gravitywell')s.well={x:a.x,y:a.y,ttl:CARD_NUMBERS.gravitywell.turns}
 else if(c==='ballast'){s.shield+=CARD_NUMBERS.ballast.shield;for(const f of s.foes)if(f.hp>0&&dist(s.ship,f)<=1){damageFoe(s,f,CARD_NUMBERS.ballast.damage,events,'ballast');const p=add(f,dirTo(s.ship,f));if(inside(p.x,p.y)&&!occupied(s,p.x,p.y,f.id)){f.x=p.x;f.y=p.y}}}
 else if(c==='keelshot'){const line=[];for(let n=1;n<=CARD_NUMBERS.keelshot.range;n++){const p=add(s.ship,s.ship.heading,n);if(!inside(p.x,p.y))break;line.push(p)}const hits=s.foes.filter(f=>f.hp>0&&line.some(p=>p.x===f.x&&p.y===f.y)).sort((a,b)=>dist(s.ship,b)-dist(s.ship,a));for(const f of hits)damageFoe(s,f,CARD_NUMBERS.keelshot.damage,events,'keel shot');const last=hits.at(-1);if(last){const p=add(last,s.ship.heading);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y,last.id)){last.x=p.x;last.y=p.y}}}
 else if(c==='mooring'){if(!s.moved){s.shield+=CARD_NUMBERS.mooring.shield;for(const f of s.foes)if(f.hp>0&&wakeAt(s,f.x,f.y))damageFoe(s,f,CARD_NUMBERS.mooring.damage,events,'mooring')}}
 else if(c==='anchorpoint')s.anchor={x:s.ship.x,y:s.ship.y,ttl:CARD_NUMBERS.anchorpoint.turns,used:false}
 else if(c==='crosswake'){const p={x:a.x,y:a.y},from={x:s.ship.x,y:s.ship.y},cells=pathCells(from,p);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))moveShip(s,p,events);for(const f of s.foes)if(f.hp>0){if(cells.some(q=>q.x===f.x&&q.y===f.y))damageFoe(s,f,CARD_NUMBERS.crosswake.cross,events,'crosswake');else if(wakeAt(s,f.x,f.y))damageFoe(s,f,CARD_NUMBERS.crosswake.wake,events,'crosswake wake')}}
 else if(c==='dragnet'){const w=nearestWake(s);if(w){let n=0;for(const f of s.foes)if(f.hp>0&&n<CARD_NUMBERS.dragnet.count){const p=add(f,dirTo(f,w));if(inside(p.x,p.y)&&!occupied(s,p.x,p.y,f.id)){f.x=p.x;f.y=p.y;n++;damageFoe(s,f,CARD_NUMBERS.dragnet.damage,events,'dragnet')}}}}
 else if(c==='slipstream'){const p=add(s.ship,s.ship.heading,CARD_NUMBERS.slipstream.move),from={x:s.ship.x,y:s.ship.y},cells=pathCells(from,p);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))moveShip(s,p,events);for(const f of s.foes)if(f.hp>0&&cells.some(q=>q.x===f.x&&q.y===f.y))damageFoe(s,f,CARD_NUMBERS.slipstream.damage,events,'slipstream');s.shield+=CARD_NUMBERS.slipstream.shield;draw(s,1);events.push({type:'draw',count:1})}
}
function start({seed=1,fight='first',deck='starter',health=30}){const d=typeof deck==='string'?DECKS[deck]:(Array.isArray(deck)?{cards:deck,artifacts:[]}:deck||DECKS.starter),s={r:(seed>>>0)||1,fight,turn:0,hp:health,maxHp:health,shield:0,energy:3,ship:{x:5,y:7,heading:0},foes:fightFoes(fight),wake:[],hand:[],draw:[...(d.cards||DECKS.starter)],discard:[],artifacts:[...(d.artifacts||[])],moved:false,coastUsed:false,nextWakePower:0,well:null,anchor:null,rudderFeint:false,rudderUsed:false,towUsed:false,attacked:false,wakeEcho:false};shuffle(s,s.draw);draw(s,5);return s}
function cardActions(s,c){const out=[],addTarget=id=>out.push(targetAction(c,{target:id}));if(c==='ping')inRange(s,CARD_NUMBERS.ping.range).forEach(addTarget);else if(c==='wakebrand')inRange(s,CARD_NUMBERS.wakebrand.range).forEach(addTarget);else if(c==='crossfire')inRange(s,CARD_NUMBERS.crossfire.range).forEach(addTarget);else if(c==='towline')inRange(s,CARD_NUMBERS.towline.range).forEach(addTarget);else if(c==='ramjet')for(const p of moveEnds(s,2))out.push(targetAction(c,{x:p.x,y:p.y,d:p.d,moves:true}));else if(c==='retrace'||c==='crosswake'){const r=c==='retrace'?3:2;for(const w of s.wake.filter(w=>dist(s.ship,w)<=r&&!occupied(s,w.x,w.y)))out.push(targetAction(c,{x:w.x,y:w.y,d:dirTo(s.ship,w),moves:true}))}else if(c==='turnfire')for(const d of [wrap(s.ship.heading-1),wrap(s.ship.heading+1)])out.push(targetAction(c,{d,moves:true}));else if(c==='slipangle')for(const d of [1,3,5,7]){const p=add(s.ship,d);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))out.push(targetAction(c,{x:p.x,y:p.y,d,moves:true}))}else if(c==='oversteer')for(const p of moveEnds(s,2))out.push(targetAction(c,{x:p.x,y:p.y,d:p.d,moves:true}));else if(c==='lantern'||c==='gravitywell')for(const p of samplePlaces(s,CARD_NUMBERS[c].range))out.push(targetAction(c,{x:p.x,y:p.y}));else if(c==='wakecut')out.push(targetAction(c,{moves:true}));else if(c==='splitshot'||c==='dragnet'||c==='wakeburst'||c==='ribbon'||c==='stitch'||c==='afterglow'||c==='brace'||c==='pursuit'||c==='rudder'||c==='slipstream'||c==='ballast'||c==='keelshot'||c==='mooring'||c==='anchorpoint')out.push(targetAction(c,{moves:['rudder','slipstream'].includes(c)}));return out}
function targetAction(card,extra={}){return{kind:'card',card,key:`card:${card}:${extra.target??extra.x??'self'}`,...extra,moves:!!extra.moves,text:actionText(card)}}
export function legal(s){if(over(s))return[];const out=[{key:'end',kind:'end',moves:false,text:'End turn'}];if(s.energy>0){for(const p of moveEnds(s,2))out.push({key:`move:${p.x},${p.y}`,kind:'move',moves:true,x:p.x,y:p.y,d:p.d,text:'Drag here · leave wake'});for(const c of [...new Set(s.hand)])if(CARDS[c]&&CARDS[c].cost<=s.energy)out.push(...cardActions(s,c))}if(!s.coastUsed){const p=add(s.ship,s.ship.heading);if(inside(p.x,p.y)&&!occupied(s,p.x,p.y))out.push({key:'coast',kind:'coast',moves:true,x:p.x,y:p.y,d:s.ship.heading,text:'Coast along heading · free'})}
 // Keep every card represented. Target lists are sampled evenly when the hand is crowded.
 const keep=[out[0],...out.filter(a=>a.kind==='move').slice(0,16),...out.filter(a=>a.kind==='coast')];for(const c of [...new Set(s.hand)]){const as=out.filter(a=>a.kind==='card'&&a.card===c);if(as.length)keep.push(as[Math.floor(as.length/2)])}for(const a of out)if(keep.length<78&&!keep.includes(a))keep.push(a);return keep}
export function step(s0,a){const s=clone(s0),events=[];if(over(s))return{state:s,events};if(a.kind==='move'&&s.energy>0){const p={x:a.x,y:a.y};if(inside(p.x,p.y)&&!occupied(s,p.x,p.y)){s.energy--;moveShip(s,p,events)}}else if(a.kind==='coast'&&!s.coastUsed){const p={x:a.x,y:a.y};if(inside(p.x,p.y)&&!occupied(s,p.x,p.y)){s.coastUsed=true;moveShip(s,p,events)}}else if(a.kind==='card')playCard(s,a,events);else if(a.kind==='end')endTurn(s,events);return{state:s,events}}
export function forecast(s){const r=step(s,{kind:'end',key:'end'}).state;return{health:Math.max(0,r.hp),shield:r.shield,turn:r.turn,ship:{...r.ship},foes:r.foes.map(f=>({id:f.id,health:Math.max(0,f.hp),x:f.x,y:f.y,heading:f.heading,type:f.type})),wake:r.wake.map(w=>({...w})),energy:r.energy}}
export function forecastDetail(s){const out=step(s,{kind:'end',key:'end'});return{forecast:forecast(s),events:out.events,state:out.state}}
export function over(s){return s.foes.every(f=>f.hp<=0)?'won':s.hp<=0?'lost':null}
export function health(s){return{you:Math.max(0,s.hp),youMax:s.maxHp,foes:s.foes.reduce((n,f)=>n+Math.max(0,f.hp),0),foesMax:s.foes.reduce((n,f)=>n+f.maxHp,0)}}
export function value(s){const h=health(s),alive=s.foes.filter(f=>f.hp>0),near=alive.reduce((n,f)=>n+(dist(f,s.ship)<=3?3:0),0),route=s.wake.reduce((n,w)=>n+w.power*(w.ttl+1),0),angle=alive.reduce((n,f)=>n+(sideHit(s,f,4)?2:0),0);return h.you-h.foes*.7+route*.5+angle-near*.7+s.energy*.12}
export function guess(s,seed){const q=clone(s);q.r=(seed>>>0)||1;shuffle(q,q.draw);return q}
export function shape(s,line){const moves=line.filter(a=>a.kind==='move'||a.kind==='coast'||(a.kind==='card'&&a.moves)),cards=line.filter(a=>a.kind==='card').map(a=>a.card);if(!moves.length)return`hold · ${cards.length?cards.join(' + '):'watch wake'}`;const last=moves.at(-1),d=dirTo(s.ship,{x:last.x??s.ship.x,y:last.y??s.ship.y}),side=d===1||d===2||d===3?'right':d===5||d===6||d===7?'left':'ahead';return`${side} course · ${cards.length?cards.join(' + '):'wake watch'}`}
