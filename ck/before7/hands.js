// ───────────────────────────── hands
const save=()=>undo.push(JSON.stringify({M:{...M,units:M.units.map(u=>({...u,block:u.block?M.units.indexOf(u.block):null}))}}))
function back(){if(blow){go(2);return}const s=undo.pop();if(!s)return;M=JSON.parse(s).M;M.units.forEach(u=>{u.block=u.block==null?null:M.units[u.block]});held=hover=weld=null;hideSheet();settle(M)}
const freeMount=(u,card)=>{const k=CARDS[card].kind,taken=u.parts.filter(p=>CARDS[p.card].kind==k).map(p=>p.at),n=(k=='weapon'?BODY[u.card].w:BODY[u.card].a).length;for(let i=0;i<n;i++)if(!taken.includes(i))return i;return 0}
const boxOf=u=>{const {w,h}=place(u);return{x0:u.x-w/2,x1:u.x+w/2,y0:u.y-h,y1:u.y+(phone?14:30)}}
function unitAt(x,y,ok){let best=null,bd=1e9;for(const u of M.units){if(u.dead||!ok(u))continue;const b=boxOf(u),m=phone?14:34;if(x<b.x0-m||x>b.x1+m||y<b.y0-m*1.6||y>b.y1+m)continue;const d=Math.hypot(x-u.x,(y-(b.y0+b.y1)/2)*1.1)-(u.lane||0)*8;if(d<bd){bd=d;best=u}}return best}
const handAt=(x,y)=>{if(y<L.bench-6)return null;let b=null,d=1e9;for(const it of M.hand){const dx=Math.abs(x-it.x);if(dx<Math.max(it.w/2,phone?32:60)+6&&Math.abs(y-it.y)<(phone?58:92)&&dx<d){d=dx;b=it}}return b}
function grab(it,x,y){const c=CARDS[it.card],w=it.w||120;held={kind:'card',it,x:it.x??x,y:it.y??y,hx:it.x??x,hy:(it.y??y)-cutH2(it.card,w)/2-(phone?14:28),vx:0,vy:0,ang:0,wv:0,w,r:0,f:false,snap:0,target:null,
  boost:it.card=='Hammer-On'?3:0,need:c.kind,px:x,py:y,full:w}}
function carry(dt){const h=held;if(h.kind=='unit'){const u=h.u;u.x+=(h.px+h.dx-u.x)*Math.min(1,dt*22);u.lean=mix(u.lean||0,clamp((h.px+h.dx-u.x)*.0016,-.09,.09),.3);return}
  // the hook goes where the finger goes; the load hangs from it and swings
  const lift=phone?46:0,tx=h.px,ty=h.py-lift,ax=(tx-h.hx)*310-h.vx*26,ay=(ty-(phone?26:52)-h.hy)*310-h.vy*26;h.vx+=ax*dt;h.vy+=ay*dt;h.hx+=h.vx*dt;h.hy+=h.vy*dt
  h.wv+=(-h.ang*95-h.wv*5.5-ax*.0034)*dt;h.ang=clamp(h.ang+h.wv*dt,-1,1)
  const c=CARDS[h.it.card],over=ty<L.bench-(phone?4:10)
  h.target=null;h.free=false
  if(over&&M.compute>=M.price[h.it.card]){if(c.kind=='weapon'||c.kind=='add_on')h.target=unitAt(tx,ty,u=>u.side=='me'&&room4(u,h.it.card));else if(h.boost)h.target=unitAt(tx,ty,u=>u.side=='me');else if(c.kind=='chassis')h.free=tx>L.mid}
  const inHall=over?1:0,len=cutH2(h.it.card,h.w)/2+(phone?14:28);let gx=h.hx-Math.sin(h.ang)*len,gy=h.hy+Math.cos(h.ang)*len,gw=h.full*mix(1,phone?1.25:1.12,inHall),gr=h.ang*.9+(c.kind=='chassis'?0:.02),k=0,m=null
  if(h.target&&!h.boost){m=mountAt(h.target,c.kind,freeMount(h.target,h.it.card));k=1}
  h.snap=mix(h.snap,k,k?.2:.3);if(m)h.m=m;if(h.m){const s=smooth(0,1,h.snap),off=phone?5:11;gx=mix(gx,h.m.x,s);gy=mix(gy,h.m.y-off,s);gw=mix(gw,h.m.w,s);gr=mix(gr,h.m.r,s);h.f=h.snap>.3?h.m.f:false}
  h.x=gx;h.y=gy;h.w=mix(h.w,gw,.3);h.r=gr;if(h.snap>.5){h.hx=mix(h.hx,gx,.2);h.hy=mix(h.hy,gy-cutH2(h.it.card,h.w)/2-(phone?16:44),.3)}}
function drop(){const h=held;if(!h)return
  if(h.kind=='unit'){const u=h.u;u.lean=0;if(M.seat=='me'){if(h.armed){save();u.go=true;u.tx=L.mid+(phone?96:215)}else{u.go=false;settleTo(u)}}
    else{if(h.target){save();for(const q of M.units)if(q.block===h.target){q.block=null;settleTo(q)}u.block=h.target;u.tx=blockX()}else{u.block=null;settleTo(u)}}held=null;return}
  const it=h.it,c=CARDS[it.card]
  if(h.target||h.free){save();M.compute-=M.price[it.card];M.hand=M.hand.filter(q=>q!==it)
    if(h.free){const u={card:it.card,side:'me',lane:null,parts:[],dmg:0,plus:0,chain:true};M.units.push(u);settle(M);u.x=phone?204:L.mid+430*Math.min(1,W/1728);u.y=phone?196:330;u.h=phone?92:190}
    else if(h.boost){M.heap++;h.target.plusP=(h.target.plusP||0)+h.boost}
    else{const u=h.target,at=freeMount(u,it.card);u.parts.push(part(it.card,at));if(u.card=='Smelter Frame'&&c.kind=='weapon')u.plus++;weld={u,card:it.card,at,t:0};const m=mountAt(u,c.kind,at);spray(m.x,m.y+m.w*.12,46,1.15);shake=phone?3:6}}
  else{it.cx=h.x;it.cy=h.y}
  held=null}
function settleTo(u){const x0=u.x,y=L.lanes[u.lane].y;u.y=y;const q=(u.side=='me'?L.me:L.op)[[2,1,0][u.lane]];u.tx=q[0];u.x=x0}
function beginAttack(){phase='attack';phaseT=0;if(weld){const {u,card,at}=weld;u.parts.push(part(card,at));weld=null}M.opCompute=3
  for(const u of M.units)if(u.side=='op'&&(u.card=='Magenta Buzzer'||u.card=='Conga Constructor')){u.go=true;u.tx=goX(u)}}
function go(m){M=match(m);undo=[];held=hover=weld=blow=null;phase='';phaseT=0;sparks=[];hideSheet();ringT=0;shake=0;cam.z=1;cam.r=0;for(const u of M.units)u.tx=null
  const U=n=>M.units.find(u=>u.card==n)
  if(m==2){ptr.auto=true;const it=M.hand[0],u=U('Ironclad Foreman');layHand();grab(it,it.x,it.y);const q=mountAt(u,'weapon',0);held.px=q.x;held.py=q.y;held.hx=q.x;held.hy=q.y-110;for(let i=0;i<90;i++)carry(.016);crane.x=q.x+(phone?0:6)}
  else if(m==3||m==5){const u=U('Magenta Buzzer');crane.x=mountAt(u,'weapon',0).x;if(m==3){phase='weld';weld={u,card:'Tickle-Saw',at:0,t:0,now:true};dim=[1,0]}else{M=match(3);const v=U('Magenta Buzzer');v.parts.push(part('Tickle-Saw'));phase='attack';M.opCompute=3;for(const n of['Magenta Buzzer','Conga Constructor']){const w=U(n);w.go=true;w.x=w.tx=goX(w)}const b=U('Smelter Frame');b.block=U('Conga Constructor');b.y=L.lanes[2].y;b.hs=L.lanes[2].h;b.x=b.tx=blockX();const f=U('Ironclad Foreman');f.x=f.tx=f.x+(phone?40:170);dim=[0,0]}}
  else if(m==4){undo=[JSON.stringify({M:match(2)})];strike(U('Ironclad Foreman'),U('Conga Constructor'),still)}
  else crane.x=L.hook[0]+(phone?60:230)
  $('#turn').textContent='Turn '+(M.seat=='op'?8:7);needle=M.compute;$('#bEnd').setAttribute('aria-label',M.seat=='op'?'Done blocking':'End turn')}
function layHand(){const n=M.hand.length;M.hand.forEach((it,i)=>{const b=handBox(i,n);it.x=b.x;it.y=b.y;it.w=CUTS[fileOf(it.card)]?Math.min(b.w*.98,b.h*.98*CUTS[fileOf(it.card)][2]/CUTS[fileOf(it.card)][3]):b.w*.66})}
function endTurn(){if(blow){if(blow.t>2){afterBlow();phase=''}return}if(M.seat=='op'){if(phase!='attack')return;save();const b=M.units.find(u=>u.block);M.through=M.units.filter(v=>v.go&&v.side=='op'&&!blockerOf(v)).reduce((a,v)=>a+stats(v)[0],0);if(b)strike(b,b.block,false);else{M.core[0]-=M.through;M.through=0;shake=10;go2me()}return}
  if(held)drop();const a=M.units.find(u=>u.go&&u.side=='me');if(a){const v=foe(a);if(v){save();strike(a,v,false);return}const d=stats(a)[0]+hit(a);save();M.core[1]-=d;a.go=false;a.tired=true;settleTo(a);shake=8;return}
  const keep=M;go(3);if(!keep.units.some(u=>u.parts.some(p=>p.card=='Modular Railgun'))){const f=M.units.find(u=>u.card=='Ironclad Foreman');f.parts=f.parts.filter(p=>p.card!='Modular Railgun')}}
function go2me(){phase='';M.seat='me';M.compute=10;ringT=0;for(const q of M.units){q.go=false;q.block=null;q.chain=false;q.tired=false;q.lean=0;if(q.lane==null)q.lane=2;q.h=null}settle(M);$('#turn').textContent='Turn 9'}
const at=e=>({x:e.clientX/S,y:(e.clientY-STRIP())/S})
function down(e){if(e.button>0){if(held)held=null;return}const p=at(e);Object.assign(ptr,p,{down:true,sx:p.x,sy:p.y,auto:false});hideSheet()
  if(blow){if(blow.t>2)afterBlow();return}
  if(held&&held.kind=='card'){held.px=p.x;held.py=p.y+(phone?46:0);return}
  if(M.seat=='me'){const it=handAt(p.x,p.y);if(it){grab(it,p.x,p.y);press0(it);return}}
  if(M.seat=='me'||attackOn()){const u=unitAt(p.x,p.y,q=>q.side=='me'&&!q.chain&&!q.tired);if(u){held={kind:'unit',u,px:p.x,py:p.y,dx:u.x-p.x,armed:false,target:null};u.tx=null;press0({u});return}}
  const u=unitAt(p.x,p.y,()=>true);if(u)press0({u})}
let pressT=0;const press0=o=>{clearTimeout(pressT);const p={...ptr};pressT=setTimeout(()=>{if(ptr.down&&Math.hypot(ptr.x-p.sx,ptr.y-p.sy)<8)showSheet(o.u?o.u.card:o.card,o.u||o)},phone?380:900)}
function move(e){const p=at(e);Object.assign(ptr,p);if(held&&!ptr.auto){held.px=p.x;held.py=p.y
    if(held.kind=='unit'){if(M.seat=='me')held.armed=p.x+held.dx<L.mid+(phone?120:270);else{const v=unitAt(Math.min(p.x,L.mid-(phone?30:80)),p.y,q=>q.side=='op'&&q.go);held.target=p.x<L.mid+(phone?120:330)?v:null}}
    if(Math.hypot(p.x-ptr.sx,p.y-ptr.sy)>8)hideSheet();return}
  if(e.pointerType=='touch')return
  const it=handAt(p.x,p.y),u=it?null:unitAt(p.x,p.y,()=>true),h=it?{it}:u?{u}:null;if((h&&(h.it||h.u))!==(hover&&(hover.it||hover.u))){hover=h;hideSheet();clearTimeout(pressT);if(h)pressT=setTimeout(()=>hover===h&&!held&&showSheet((h.it||h.u).card,h.it||h.u),420)}
  cv.style.cursor=h?'grab':'default'}
function up(){ptr.down=false;clearTimeout(pressT);if(held&&!ptr.auto)drop();if(phone)hideSheet()}
// ── what it is and what it does: only when you ask
function hideSheet(){$('#sheet').classList.remove('on')}
function showSheet(n,o){const c=CARDS[n],el=$('#sheet');if(!c)return;el.innerHTML=`<img src="${SRC(n)}" alt=""><div class="k"></div><h2>${n}</h2>${c.text?`<p>${c.text}</p>`:''}${c.rem?`<p class="r">${c.rem}</p>`:''}${o.chain?'<p class="r">Built this turn: it attacks from the next one.</p>':''}`
  const k=el.querySelector('.k'),add=f=>{const q=document.createElement('canvas');q.width=q.height=76;const g=q.getContext('2d');g.translate(38,36);f(g);k.append(q)};add(g=>dial(g,0,0,30,M.price[n]??c.cost));if(c.p)add(g=>blade(g,0,0,28,c.p));if(c.i)add(g=>nut(g,0,0,28,c.i))
  const r=el.getBoundingClientRect(),h=el.offsetHeight,w=el.offsetWidth,sx=(o.x||0)*S,sy=(o.y||0)*S+STRIP();let x=o.lane!==undefined?sx-w-(phone?40:210):sx-w/2,y=o.lane!==undefined?sy-h-10:sy-h-(phone?70:112);if(x<10)x=Math.min(innerWidth-w-10,sx+(phone?40:210));el.style.left=clamp(x,10,innerWidth-w-10)+'px';el.style.top=clamp(y,STRIP()+8,innerHeight-h-10)+'px';el.classList.add('on')}
// ── start
let still=true,ready=false
function fit(){layout();shardC={};blastK='';cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;cache.clear();paintRoom();for(const [id,b] of[['#bUndo',L.undo],['#bEnd',L.end]]){const s=$(id).style,r=b.r*1.1*S;s.left=b.x*S-r+'px';s.top=b.y*S+STRIP()-r+'px';s.width=s.height=2*r+'px'}if(M){settle(M);layHand()}}
function boot(){cv=$('#c');G=cv.getContext('2d');M=null;fit();still=true;go(clamp(+new URLSearchParams(location.search).get('m')||1,1,5));fit();if(blow)strike(blow.u,blow.v,true);if(M.m==2||blow||M.m==3)go(+new URLSearchParams(location.search).get('m'));ready=true;layHand();step(performance.now()/1000);draw(now)
  requestAnimationFrame(function loop(ms){step(ms/1000);draw(now);requestAnimationFrame(loop)});setTimeout(()=>{if(!blow)blast({x:L.mid+(phone?-22:-78*Math.min(1,W/1728)),y:L.lanes[2].y-(phone?74:168)})},1600)}
Object.keys(CARDS).forEach(n=>CUTS[fileOf(n)]&&pic(n));['Hammer-On','Big Swing'].forEach(pic)
addEventListener('load',()=>Promise.all(Object.values({...IMG}).concat(Object.values(MASK)).map(i=>i.complete?0:new Promise(r=>i.onload=i.onerror=r))).then(boot))
addEventListener('resize',()=>ready&&fit())
addEventListener('keydown',e=>{if(!ready)return;if('12345'.includes(e.key)&&e.key){still=false;go(+e.key)}else if(e.key=='Escape'){if(held){if(held.kind=='unit')settleTo(held.u);held=null}hideSheet()}else if(e.key=='z'||e.key=='Backspace')back();else if(e.key=='e')endTurn()})
{const c=$('#c');c.addEventListener('pointerdown',e=>{if(ready){c.setPointerCapture(e.pointerId);down(e)}});c.addEventListener('pointermove',e=>ready&&move(e));c.addEventListener('pointerup',()=>ready&&up());c.addEventListener('pointercancel',()=>ready&&up());c.addEventListener('contextmenu',e=>e.preventDefault())}
for(const [id,k,f] of[['#bUndo','undo',back],['#bEnd','end',endTurn]]){const b=$(id);b.addEventListener('pointerdown',()=>L[k].down=true);for(const n of['pointerup','pointerleave'])b.addEventListener(n,()=>L[k].down=false);b.addEventListener('click',()=>ready&&f())}
