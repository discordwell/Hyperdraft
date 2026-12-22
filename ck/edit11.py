D='$LEAD/looks/clankers/opus/scratch/'
t=open(D+'play.js').read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:100]); t=t.replace(a,b)
r("function shards(g,n,x,y,w,f,k){","function shards(g,n,x,y,w,f,k,way=1){")
r("g.translate(x+cx+dx*w*.66*k,y+cy+dy*h*.66*k);g.rotate(r*k*.75)","g.translate(x+cx+way*dx*w*.66*k,y+cy+dy*h*.66*k);g.rotate(way*r*k*.75)")
r("function blast(at){const key=[at.x|0,at.y|0,W|0].join()","function blast(at,to=null){const key=[at.x|0,at.y|0,W|0,to].join()")
r("  const fy=y+(phone?74:168);for(let i=0;i<30;i++)","""  if(to!=null){const n=L.coreNut[to],a=Math.atan2(n.y-y,n.x-x),l=Math.hypot(n.x-x,n.y-y);for(const [c,b0,b1,k] of[['#a8301a',62,30,1],['#e0601f',46,20,.97],['#f8b13c',30,11,.94],['#fff3c4',15,5,.9]]){g.fillStyle=c;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-b0*u);g.quadraticCurveTo(l*.45,-b1*1.2*u,l*k,-b1*.3*u);g.lineTo(l*k,b1*.3*u);g.quadraticCurveTo(l*.45,b1*1.2*u,0,b0*u);g.fill();g.restore()}}
  const fy=y+(phone?74:168);for(let i=0;i<30;i++)""")
open(D+'play.js','w').write(t)
t=open(D+'main.js').read()
r("g.drawImage(blast(b.at),0,0","g.drawImage(blast(b.at,b.c.left?(b.d.side=='me'?0:1):null),0,0")
open(D+'main.js','w').write(t)

t=open(D+'hands.js').read()
i=t.index("const save=()=>"); j=t.index("const boxOf=u=>")
t=t[:i]+"""const save=()=>undo.push(JSON.stringify({phase,M:{...M,units:M.units.map(u=>({...u,run:false,block:u.block?M.units.indexOf(u.block):null}))}}))
function back(){const was=blow;blow=null;fights=[];if(was&&was.show){go(2);return}const s=undo.pop();if(!s)return;const o=JSON.parse(s);M=o.M;phase=o.phase;M.units.forEach(u=>{u.block=u.block==null?null:M.units[u.block]});held=hover=weld=null;hideSheet();settle(M);for(const u of M.units){u.tx=u.go&&u.side=='op'?goX(u):u.go?L.mid+(phone?96:215):null;if(u.tx)u.x=u.tx}}
const costOf=(it,u)=>price(M,it.card,u&&u.side?u:null,it.yard)
"""+t[j:]
r("function grab(it,x,y){","const yardAt=(x,y)=>{let b=null,d=1e9;for(const it of M.yard){const q=Math.hypot(x-it.x,(y-it.y)*1.2);if(q<it.w*.5+(phone?8:6)&&q<d){d=q;b=it}}return b}\nfunction grab(it,x,y){")
r("boost:it.card=='Hammer-On'?3:0","boost:it.card=='Hammer-On'?4:0")
i=t.index("  if(over&&M.compute>=M.price[h.it.card]){"); j=t.index("  const inHall=over?1:0")
t=t[:i]+"""  if(over){if(isPart(c.kind))h.target=unitAt(tx,ty,u=>u.side=='me'&&room4(u,h.it.card)&&M.compute>=costOf(h.it,u));else if(h.boost&&M.compute>=costOf(h.it))h.target=unitAt(tx,ty,u=>u.side=='me');else if(c.kind=='chassis')h.free=tx>L.mid&&M.compute>=costOf(h.it)&&!M.units.some(u=>u.side=='me'&&u.lane==null)}
"""+t[j:]
r("m=mountAt(h.target,c.kind,freeMount(h.target,h.it.card))","m=mountAt(h.target,h.it.card,freeMount(h.target,h.it.card))")
i=t.index("function drop(){"); j=t.index("function layHand()")
t=t[:i]+r"""function drop(){const h=held;if(!h)return
  if(h.kind=='unit'){const u=h.u;u.lean=0;if(M.seat=='me'){if(h.armed){if(!u.go)save();u.go=true;u.tx=L.mid+(phone?96:215)}else{u.go=false;settleTo(u)}}
    else{if(h.target){save();for(const q of M.units)if(q.block===h.target){q.block=null;settleTo(q)}u.block=h.target;u.tx=blockX(u.block)}else{u.block=null;settleTo(u)}}held=null;return}
  const it=h.it,c=CARDS[it.card]
  if(h.target||h.free){save();M.compute-=costOf(it,h.target);if(it.yard)M.yard=M.yard.filter(q=>q!==it);else M.hand=M.hand.filter(q=>q!==it)
    if(h.free){const u=robot(it.card,'me',null,[],{chain:true});M.units.push(u);[u.x,u.y]=homeOf(u);u.h=phone?92:190}
    else if(h.boost)h.target.turn+=h.boost
    else{const u=h.target,at=freeMount(u,it.card);bolt(u,it.card,at);M.welded++;weld={u,card:it.card,at,t:0};const m=mountAt(u,it.card,at);spray(m.x,m.y+m.w*.12,46,1.15);shake=phone?3:6}}
  else{it.cx=h.x;it.cy=h.y}
  held=null}
function settleTo(u){u.tx=homeOf(u)[0]}
// their crane has something on it: the weld, then the attack
function theirWeld(){const p=M.plan;if(!p){beginAttack();return}const u=M.units[p.u];phase='weld';phaseT=0;weld={u,card:p.card,at:freeMount(u,p.card),t:0,now:true}}
function beginAttack(){phase='attack';phaseT=0;if(weld){const {u,card,at}=weld;bolt(u,card,at);weld=null;M.opCompute-=M.plan.cost;M.plan=null}
  const f=M.units.filter(u=>u.side=='op'&&u.lane!=null&&!u.chain),best=f.filter(u=>u.card!='Crowd Marcher'),out=best.length?best:f;for(const u of out){u.go=true;starts(u,M,out.length);u.tx=goX(u)}}
const PILE=['Buzzsaw Arm','Sacrificial Plating','Modular Railgun','Smelter Frame','Hammer-On','Forge-Cannon']
function myTurn(){phase='';M.seat='me';M.turn++;M.compute=Math.min(10,2+(M.turn>>1));M.welded=0;M.fought=false;M.gone=null;ringT=0;while(M.hand.length<6){M.hand.push({card:PILE[M.crate%PILE.length],cx:L.crate.x,cy:L.crate.y});M.crate--}
  for(const q of M.units){q.block=null;q.stand=null;q.lean=0;q.turn=0;if(q.side=='me'){q.tired=q.chain=false;if(q.lane==null){const l=[2,1,0].find(l=>!M.units.some(u=>u.side=='me'&&u.lane===l));if(l!=null){q.lane=l;q.h=null}}}settleTo(q)}}
function go(m){held=hover=weld=blow=null;fights=[];phase='';M=match(m);undo=[];phaseT=0;sparks=[];hideSheet();ringT=0;shake=0;cam.z=1;cam.r=0;for(const u of M.units)u.tx=null
  const U=n=>M.units.find(u=>u.card==n)
  if(m==2){ptr.auto=true;const it=M.hand[0],u=U('Ironclad Foreman');layHand();grab(it,it.x,it.y);const q=mountAt(u,it.card,0);held.px=q.x;held.py=q.y;held.hx=q.x;held.hy=q.y-110;for(let i=0;i<90;i++)carry(.016);crane.x=q.x+(phone?0:6)}
  else if(m==3||m==5){if(m==5){M=match(3)}theirWeld();crane.x=mountAt(weld.u,weld.card,weld.at).x;dim=[1,0];if(m==5){beginAttack();crane.x=L.mid-(phone?92:128);const b=U('Smelter Frame');b.block=U('Hum-Swarm Alpha');stands();for(const u of M.units)if(u.lane!=null){const l=L.lanes[laneOf(u)];u.y=l.y;u.hs=l.h;u.x=u.go?goX(u):u.block?blockX(u.block):homeOf(u)[0]}b.tx=b.x;dim=[0,0]}}
  else if(m==4){strike(U('Ironclad Foreman'),U('Hum-Swarm Alpha'),still);blow.show=true}
  else crane.x=L.hook[0]+(phone?60:230)
  needle=M.compute}
"""+t[j:]
i=t.index("function endTurn(){"); j=t.index("const at=e=>")
t=t[:i]+r"""function endTurn(){if(blow){if(blow.t>1.1)afterBlow();return}
  if(M.seat=='op'){if(phase!='attack')return;if(held){settleTo(held.u);held=null}save();const all=M.units.filter(v=>v.go&&v.side=='op').map(v=>({v,u:blockerOf(v),hit:power(v)}));M.through=sum(all.filter(f=>!f.u),f=>f.hit);fights=all.filter(f=>f.u).map(f=>({...f,back:power(f.u)}));nextFight();return}
  if(held)drop();const mine=M.units.filter(u=>u.go&&u.side=='me')
  if(mine.length){save();mine.forEach(u=>starts(u));const all=mine.map(u=>({u,v:guard(u),hit:power(u)}));M.through=sum(all.filter(f=>!f.v),f=>f.hit);fights=all.filter(f=>f.v).map(f=>({...f,back:power(f.v)}));nextFight();return}
  save();theirTurn(M);ringT=0;for(const u of M.units)if(u.lane==null&&u.card=='Sparkbot'&&u.x==null){[u.x,u.y]=homeOf(u);u.h=phone?88:176}else settleTo(u);theirWeld()}
"""+t[j:]
r("if(blow){if(blow.t>1.1)afterBlow();return}\n  if(held&&held.kind=='card')","if(blow){if(blow.t>1.1&&!blow.show)afterBlow();return}\n  if(held&&held.kind=='card')")
r("const it=handAt(p.x,p.y);if(it){grab(it,p.x,p.y);press0(it);return}}","const it=handAt(p.x,p.y)||yardAt(p.x,p.y);if(it){grab(it,p.x,p.y);press0(it);return}}")
r("q=>q.side=='me'&&!q.chain&&!q.tired);if(u){held=","q=>q.side=='me'&&!q.tired&&(M.seat=='op'||!q.chain&&!M.fought));if(u){held=")
r("q=>q.side=='op'&&q.go);held.target=p.x<L.mid+(phone?120:330)?v:null}}","q=>q.side=='op'&&q.go),near=p.x<L.mid+(phone?120:330);held.target=near&&v&&mayBlock(v,held.u)?v:null;held.no=near&&v&&!held.target?v:null}}")
r("const it=handAt(p.x,p.y),u=it?null:unitAt(p.x,p.y,()=>true),h=it?{it}:u?{u}:null;","const it=handAt(p.x,p.y)||yardAt(p.x,p.y),u=it?null:unitAt(p.x,p.y,()=>true),h=it?{it}:u?{u}:thing(p.x,p.y);")
r("function up(){","// the shops themselves and the machine at the back can be asked about too\nconst THINGS={};function thing(x,y){for(const [n,b] of[['FORGE-Δ',L.core[0]],['MIRTHBOT-1',L.core[1]],['Compounding Buttress',L.forge]]){const w=cutW(n,b.h);if(Math.abs(x-b.x)<w*.45&&y>b.y-b.h&&y<b.y+b.h*.3)return{it:THINGS[n]||(THINGS[n]={card:n,thing:true,x:b.x,y:b.y,lane:-1})}}return null}\nfunction up(){")
r("if(u.x==null)","if(u.x==null)") if False else None
r("${c.rem?`<p class=\"r\">${c.rem}</p>`:''}${o.chain?'<p class=\"r\">Built this turn: it attacks from the next one.</p>':''}","${more.map(m=>`<p class=\"r\">${m}</p>`).join('')}")
r("if(!c)return;el.innerHTML","if(!c)return;const more=[];if(c.drone)more.push('A drone may also be built alone, and climb onto a robot later.');if(c.size>1)more.push('Takes two mounts.');if(c.keeps!='hand'&&isPart(c.kind)&&o.yard)more.push('In the yard: either shop may weld it on for 1.');if(c.mounts)more.push(`Carries ${c.mounts} ${c.mounts>1?'parts':'part'}. The last one welded on is hit first.`);if(o.chain)more.push('Built this turn: it attacks from the next one.');el.innerHTML")
r("add(g=>dial(g,0,0,30,M.price[n]??c.cost))","if(!o.thing)add(g=>dial(g,0,0,30,o.yard?1:o.lane===undefined?price(M,n):c.cost))")
r("if(c.i)add(g=>nut(g,0,0,28,c.i))","if(c.b)add(g=>nut(g,0,0,28,c.b))")
r("else if(e.key=='Escape'){if(held){","else if(e.key=='Escape'){if(held){if(held.kind=='card'){held.it.cx=held.x;held.it.cy=held.y}")
r("if(M){settle(M);layHand()}}","if(M){settle(M);layHand()}}")
r("Object.keys(CARDS).forEach(n=>CUTS[fileOf(n)]&&pic(n));['Hammer-On','Big Swing'].forEach(pic)","Object.keys(CARDS).filter(n=>CUTS[fileOf(n)]).forEach(pic);pic('Hammer-On')")
r("blast({x:L.mid+(phone?-22:-78*Math.min(1,W/1728)),y:L.lanes[2].y-(phone?74:168)})","blast({x:L.mid+(phone?-22:-78*Math.min(1,W/1728)),y:L.lanes[2].y-(phone?74:168)},1)")
open(D+'hands.js','w').write(t)
t=open(D+'play.js').read()
r("blockX=()=>L.mid+(phone?86:104)","blockX=v=>L.mid+(phone?[70,100,86]:[70,470,104])[v.lane]*(phone?1:Math.min(1,W/1728))")
open(D+'play.js','w').write(t)
b=open(D+'build').read().replace("cuts.js machines.js","cuts.js rules.js machines.js"); open(D+'build','w').write(b)
