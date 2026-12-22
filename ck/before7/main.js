// ───────────────────────────── one picture of the hall
let blow=null,weld=null,phase='',phaseT=0,bench=0,cam={z:1,r:0},dim=[0,0],ringT=1
const papers=(g,x,y,r,n)=>{g.save();g.translate(x,y);for(const a of[-.16,.1,-.02]){g.save();g.rotate(a);g.fillStyle='rgba(24,26,34,.22)';g.fillRect(-r*.78+1,-r*.95+3,r*1.56,r*1.9);g.fillStyle='#f6ecd2';g.strokeStyle='#6f6247';g.lineWidth=1.2;g.fillRect(-r*.78,-r*.95,r*1.56,r*1.9);g.strokeRect(-r*.78,-r*.95,r*1.56,r*1.9);g.restore()}num(g,n,0,0,r*1.02,'#20292c');g.restore()}
// sockets: which weapon and add-on places are taken, and which the held part would take
function pips(g,u,x,y,r,extra){const c=CARDS[u.card],e=extra&&CARDS[extra],z=r*(phone?.25:.27),cols=[['weapon',c.ws,used(u,'weapon'),e&&e.kind=='weapon'?e.sc:0],['add_on',c.as_,used(u,'add_on'),e&&e.kind=='add_on'?1:0]].filter(q=>q[1])
  cols.forEach(([k,n,on,add],j)=>{const px=x+(cols.length>1?(j-.5)*z*2.7:0);for(let i=0;i<n;i++){const py=y+(i-(n-1)/2)*z*2.5,f=i<on,p=i>=on&&i<on+add;g.save();g.translate(px,py);const q=k=='weapon'?saw(z*1.12,8,.4):hex(z*1.08);g.fillStyle=f?(k=='weapon'?'#c93a1c':'#235a87'):p?'#fffdf4':'rgba(255,250,232,.5)';g.fill(q);g.lineWidth=z*.3;g.strokeStyle=p?(k=='weapon'?'#c93a1c':'#235a87'):'rgba(38,34,40,.85)';g.stroke(q);g.restore()}})}
function tokens(g,u,t,o={}){
  const r=L.token[laneOf(u)??0]*(u.lane==null?(phone?.92:.94):1),y=u.chain?u.y+(phone?7:10):u.y-(phone?3:6),s=r*(phone?1.72:1.95)
  let [p,i]=stats(u),P={},I={};const extra=o.extra
  if(extra){const [a,b]=stats(u,M,extra);if(a!=p)P={was:p,t};if(b!=i)I={was:i,t,side:1};p=a;i=b}
  if(o.boost){P={was:p,t};p+=o.boost}
  if(o.after!=null&&o.after!=i){I={was:i,t,side:1,gone:o.after<=0};i=o.after}
  const ready=u.side==M.seat&&!u.chain&&!u.tired
  sign('blade',g,u.x-s,y,r,p,{...P,spin:u.go||ready&&hover&&hover.u===u?t*5:ready?t*.35:0,off:u.chain});pips(g,u,u.x,y,r,extra);sign('nut',g,u.x+s,y,r,i,I)}
function shafts(g,t){ // the morning, over everything that stands in it
  g.save();g.globalCompositeOperation='soft-light';for(let i=0;i<L.sun.length;i++){const p=L.sun[i],[x,w]=L.win[L.win.length-1-i],q=g.createLinearGradient(0,L.winY[0],0,p[2][1]),lo=Math.min(p[2][0],p[3][0]),hi=Math.max(p[2][0],p[3][0]);q.addColorStop(0,'rgba(255,248,220,.42)');q.addColorStop(.6,'rgba(255,240,200,.26)');q.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=q;g.beginPath();g.moveTo(x,L.winY[0]);g.lineTo(x+w,L.winY[0]);g.lineTo(hi,p[2][1]);g.lineTo(lo,p[2][1]);g.fill()}
  g.restore();const R=rng(5);g.fillStyle='rgba(255,250,228,.8)';for(let i=0;i<(phone?26:70);i++){const x=(R()*W+Math.sin(t*.13+i)*22+t*3*R())%W,y=R()*(L.bench-60)+Math.cos(t*.17+i*2)*14+60,a=.25+.6*Math.abs(Math.sin(t*.5+i));g.globalAlpha=a*.7;g.beginPath();g.arc(x,y,(.6+R()*1.3)*(phone?.7:1),0,TAU);g.fill()}g.globalAlpha=1}
function standing(g,n,b,o={}){const w=cutW(n,b.h);g.save();g.translate(b.x,b.y-b.h*.03);g.globalAlpha=.42;g.transform(1,0,.42,-.34,0,0);put(g,n,0,-b.h/2,w,{shade:1});g.restore();put(g,n,b.x,b.y-b.h/2,w,o)}
function plinth(g,b,who,n,lip){ // the box each AI stands in, cables and all
  const c=CORES[who],w=cutW(n,b.h)*1.0,h=b.h*.20,d=h*.52,y=b.y-b.h*.03,x0=b.x-w/2,x1=b.x+w/2;g.save()
  if(!lip){g.fillStyle='rgba(44,38,58,.38)';g.beginPath();g.moveTo(x0+8,y+h);g.lineTo(x1,y+h);g.lineTo(x1+w*.34,y+h*1.95);g.lineTo(x0+w*.34,y+h*1.95);g.fill();g.fillStyle='#2b2f30';g.beginPath();g.moveTo(x0,y);g.lineTo(x0+d*.5,y-d);g.lineTo(x1-d*.5,y-d);g.lineTo(x1,y);g.fill();g.restore();return}
  const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,c.wash);q.addColorStop(1,c.deep);g.fillStyle=q;g.strokeStyle='#241a1c';g.lineWidth=phone?1.2:2.4;g.beginPath();g.rect(x0,y-h*.12,w,h*1.12);g.fill();g.save();g.clip();g.fillStyle='rgba(30,22,26,.72)';const s=h*.52;for(let i=-1;i<w/s+1;i+=2){g.beginPath();g.moveTo(x0+i*s,y+h);g.lineTo(x0+i*s+s,y+h);g.lineTo(x0+i*s+s*1.5,y+h*.62);g.lineTo(x0+i*s+s*.5,y+h*.62);g.fill()}g.fillStyle='rgba(255,240,212,.5)';g.fillRect(x0,y-h*.12,w,h*.07);g.restore();g.stroke();for(const e of[.05,.95]){g.fillStyle='#e6d9b8';g.beginPath();g.arc(x0+w*e,y+h*.2,h*.07,0,TAU);g.fill();g.lineWidth=1;g.stroke()}g.restore()}
// what the other shop has done this turn, hung on the girder in order: the last one is happening
function tags(g,t){if(M.seat!='op')return;const n=phase=='attack'?3:2,y=L.girder[1],k=phone?.5:1,x0=L.mid-(phone?74:372),dx=(phone?0:0)+66*k;for(let i=0;i<n;i++){const last=i==n-1,w=(last?66:54)*k,x=x0+i*dx*1.02,yy=y+(last?62:50)*k+w*.1;g.save();g.strokeStyle='#4a3a22';g.lineWidth=1.6*k;g.beginPath();g.moveTo(x,y);g.lineTo(x,yy-w*.5);g.stroke();g.translate(x,yy);g.rotate((i%2?1:-1)*.03+Math.sin(t*1.1+i)*.012);g.fillStyle='rgba(30,26,40,.28)';g.fillRect(-w/2+3*k,-w/2+5*k,w,w);g.fillStyle=last?'#fff8e6':'#d9cfb6';g.fillRect(-w/2,-w/2,w,w);g.lineWidth=(last?3:1.4)*k;g.strokeStyle=last?'#9c3a6d':'#7c7058';g.strokeRect(-w/2,-w/2,w,w);if(i==0)put(g,'Sparkbot',0,0,w*.8,{f:1});else if(i==1)put(g,'Tickle-Saw',0,0,w*.86,{});else blade(g,0,0,w*.27,M.units.filter(u=>u.go).length,{spin:t*3,flat:1});g.restore()}}
const attackOn=()=>M.seat=='op'&&phase=='attack'
const blockerOf=v=>M.units.find(u=>u.side=='me'&&(u.block===v||held&&held.kind=='unit'&&held.u===u&&held.target===v))

function world(g,t){
  L.nutAt=[L.coreNut[0].x,L.coreNut[1].x]
  g.drawImage(room,0,0,W,H)
  const E=held&&held.target,ex=held&&held.kind=='card'&&E&&!held.boost?held.it.card:null
  if(blow&&blow.k>0)blasted(g,blow)
  // the two shops at the ends of the hall
  if(!phone){standing(g,'Heavy Forge',L.forge);put(g,'Heavy Forge',L.forge.x,L.forge.y-L.forge.h/2,cutW('Heavy Forge',L.forge.h),{haze:.24});const f=.5+.12*Math.sin(t*7)+.08*Math.sin(t*17),x=L.forge.x-10,y=L.forge.y-L.forge.h*.24;g.save();g.globalCompositeOperation='screen';const q=g.createRadialGradient(x,y,0,x,y,150);q.addColorStop(0,`rgba(255,150,50,${f*.45})`);q.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=q;g.fillRect(x-150,y-150,300,300);g.restore()}
  plinth(g,L.core[0],'forge','FORGE-Δ');standing(g,'FORGE-Δ',L.core[0]);plinth(g,L.core[1],'mirth','MIRTHBOT-1');standing(g,'MIRTHBOT-1',L.core[1])
  plinth(g,L.core[0],'forge','FORGE-Δ',1);plinth(g,L.core[1],'mirth','MIRTHBOT-1',1)
  const us=M.units.filter(u=>!u.dead).sort((a,b)=>(laneOf(a)??-1)-(laneOf(b)??-1)||(a.go||a.run||a.block||held&&held.u===a?1:0)-(b.go||b.run||b.block||held&&held.u===b?1:0))
  // chalk: where it would go
  const A=held&&held.kind=='unit'&&held.armed?held.u:ex&&!E.chain&&CARDS[ex].kind=='weapon'?E:null
  let ghost=null
  if(A&&M.seat=='me'){const v=foe(A),y=A.y-(phone?20:44),{w}=place(A);if(v){ghost=clash(A,v,ex);const vw=place(v).w,xa=A.x-w*.42,xb=v.x+vw*.46;if(xa-xb>(phone?24:60)){chalk(g,[[xa,y],[xb,y]],phone?3:6.5,t);arrow(g,xb,y,phone?8:18,Math.PI)}}ghost={...ghost,v,core:stats(A,M,ex)[0]+hit(A)}}
  if(attackOn())for(const v of us)if(v.go&&v.side=='op'){const b=blockerOf(v),{w}=place(v),y=v.y-(phone?20:44)
    if(b){const x1=b.x-place(b).w*.4;if(x1>v.x+w*.5+30){chalk(g,[[v.x+w*.4,y],[x1,y]],phone?3:6.5,t)}}
    else{const cx=L.core[0].x-cutW('FORGE-Δ',L.core[0].h)*.62,cy=L.core[0].y+(phone?20:58),xm=L.mid+(phone?120:v.lane==2?560:470);chalk(g,[[v.x+w*.4,y],[xm,y],[cx,cy]],phone?3:6.5,t);arrow(g,cx,cy,phone?8:18,Math.atan2(cy-y,cx-xm))}}
  const far=blow&&blow.k>0?Math.min(1,blow.k*1.3):0
  for(const u of us){
    // built this turn: still hanging in its chains, its feet off the floor
    if(u.chain){const {w,h}=place(u),y=u.y-h*.93;for(const s of[-.24,.24])chain(g,u.x+s*w*.5,L.girder[1],u.x+s*w,y);trolley2(g,u.x)}
    const can=held&&held.kind=='card'&&u.side=='me'&&!held.free&&(room4(u,held.it.card)||held.boost)
    if(!(blow&&blow.v===u&&blow.k>0))machine(g,u,t,{halo:u===E?(phone?1.1:1.9):can?(phone?.7:1.1)*(.8+.2*Math.sin(t*5)):hover&&hover.u===u&&!held?(phone?.6:1):0})
    else continue
    if(far&&u!==blow.u){const {w,h,flip}=place(u);put(g,u.card,u.x,u.y-h/2,w,{haze:.5*far,f:flip,r:0});for(const p of u.parts){const m=mountAt(u,CARDS[p.card].kind,p.at);put(g,p.card,m.x,m.y,m.w,{haze:.5*far,f:m.f,r:m.r})}}}
  if(far)broken(g,blow)
  shafts(g,t)
  // a cloud over the side that waits
  for(const s of[0,1]){if(dim[s]<.01)continue;const q=g.createLinearGradient(L.mid,0,s?0:W,0);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,`rgba(${mix(255,176,dim[s])|0},${mix(255,184,dim[s])|0},${mix(255,206,dim[s])|0},1)`);q.addColorStop(1,`rgba(${mix(255,138,dim[s])|0},${mix(255,146,dim[s])|0},${mix(255,180,dim[s])|0},1)`);g.save();g.globalCompositeOperation='multiply';g.fillStyle=q;g.fillRect(s?0:L.mid,0,L.mid+2,L.bench);g.restore()}
  // numbers
  for(const u of us)if(!far||u===blow.u)partTags(g,u)
  for(const u of us){let o={};if(u===E&&held.kind=='card')o=held.boost?{boost:held.boost}:{extra:ex}
    if(ghost&&ghost.v){if(u===ghost.v)o.after=ghost.op;if(u===A&&held.kind=='unit')o.after=ghost.me}
    if(attackOn()){if(u.side=='me'){const b=u.block||held&&held.kind=='unit'&&held.u===u&&held.target;if(b)o.after=clash(u,b).me}else{const a=blockerOf(u);if(a)o.after=clash(a,u).op}}
    if(far){if(blow.u!==u)continue;o.after=blow.c.me}
    if(weld&&weld.now&&weld.u===u)o.extra=weld.card
    tokens(g,u,t,o)}
  let c0={},c1={};if(ghost)c1={was:M.core[1],now:M.core[1]-ghost.core,t,side:1}
  if(attackOn()){const d=us.filter(v=>v.go&&v.side=='op'&&!blockerOf(v)).reduce((a,v)=>a+stats(v)[0],0);if(d)c0={was:M.core[0],now:M.core[0]-d,t}}
  const n=L.coreNut;sign('nut',g,n[0].x,n[0].y,n[0].r,c0.now??M.core[0],c0);sign('nut',g,n[1].x,n[1].y,n[1].r,c1.now??M.core[1],c1)
  const o=L.opRow;if(!far)dial(g,o.x,o.y,o.r,M.opCompute,{off:M.seat!='op'});if(!far){cog(g,o.x+o.dx,o.y,o.r*.94,M.opScrap);papers(g,o.x+o.dx*2,o.y,o.r*.9,M.opHand)}if(!phone&&!far)crate(g,o.x+o.dx*3.05,o.y,o.r*.92,38)
  if(!phone||phase!='weld')tags(g,t)
  // the crane, over everything
  craneDraw(g,t)
  if(weld){const q=weld,m=mountAt(q.u,CARDS[q.card].kind,q.at),k=q.now?1:1-q.t/.55;if(k>0)weldLight(g,m.x,m.y+m.w*.2,(phone?62:138)*k*(q.now?1:1.5),t)}
  if(blow&&blow.k>0)front(g,blow,t)
  runSparks(g,DT)
}
const arrow=(g,x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='#fffdf4';g.lineWidth=s*.4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-s,-s*.8);g.lineTo(0,0);g.lineTo(-s,s*.8);g.stroke();g.restore()}
function trolley2(g,x){const [a,b]=L.girder,h=b-a;g.save();g.translate(x,a+h*.5);g.fillStyle='#2f3b3c';g.strokeStyle='#141a1b';g.lineWidth=h*.06;g.beginPath();g.roundRect(-h*.85,-h*.34,h*1.7,h*.9,h*.1);g.fill();g.stroke();for(const s of[-1,1]){g.fillStyle='#93a19a';g.beginPath();g.arc(s*h*.5,-h*.1,h*.15,0,TAU);g.fill()}g.restore()}
function craneDraw(g,t){
  if(blow&&blow.k>0)return
  plate(g,M.seat=='me'?'o_o':weld&&weld.now?'^_^':'O_O',M.seat,Math.max(.03,Math.abs(Math.cos((1-ringT)*Math.PI))))
  const h=held&&held.kind=='card'?held:weld&&weld.now?{hang:mountAt(weld.u,CARDS[weld.card].kind,weld.at),card:weld.card}:null
  let hx,hy;if(h&&h.hang){hx=h.hang.x+Math.sin(t*2)*2;hy=h.hang.y-cutH(h.card,h.hang.w)*.5-(phone?16:44)}else if(h){hx=h.hx;hy=h.hy}else{hx=crane.x+Math.sin(t*.9)*(phone?1.5:3);hy=L.hook[1]}
  chain(g,crane.x,L.girder[1],hx,hy-13);trolley(g,crane.x)
  if(h){const card=h.card||h.it.card,p=h.hang||h,H2=cutH2(card,p.w)/2,s=phone?.5:1
    for(const [col,lw] of[['#2a2420',6.4],['#c98f2a',3.2]]){g.strokeStyle=col;g.lineWidth=lw*s;g.lineCap='round';for(const k of[-.27,.27]){g.beginPath();g.moveTo(hx,hy+15*s);g.lineTo(p.x+Math.cos(p.r)*p.w*k,p.y+Math.sin(p.r)*p.w*k-H2*.3);g.stroke()}}
    if(h.snap>.5)for(const [dx,dy] of[[-2,0],[2,0],[0,-2],[0,2]])put(g,card,p.x+dx,p.y+dy,p.w,{chalk:.9,r:p.r,f:p.f})
    putAny(g,card,p.x,p.y,p.w,{r:p.r,f:p.f});hook(g,hx,hy,phone?.55:1)
    if(!h.hang){const r=phone?11:19,[a,b]=BON(card);let x=p.x-(a&&b?r*1.1:0);if(a){blade(g,x,p.y,r,a);x+=r*2.2}if(b)nut(g,x,p.y,r,b)}else partTags(g,{...weld.u,parts:[part(weld.card,weld.at)]})}
  else hook(g,hx,hy,phone?.55:1)}
const cutH2=(n,w)=>CUTS[fileOf(n)]?cutH(n,w):w*.86
function putAny(g,n,x,y,w,o){if(CUTS[fileOf(n)])return put(g,n,x,y,w,o);const im=pic(n),h=w*.86,m=w*.045;g.save();g.translate(x,y);g.rotate(o.r||0);g.fillStyle='rgba(50,30,30,.3)';g.fillRect(-w/2+8,-h/2+12,w,h);g.fillStyle='#fbf4e0';g.fillRect(-w/2,-h/2,w,h);if(im.complete&&im.naturalWidth)g.drawImage(im,0,im.naturalHeight*.1,im.naturalWidth,im.naturalHeight*.84,-w/2+m,-h/2+m,w-2*m,h-2*m);g.restore()}

// ───────────────────────────── the blow
function blasted(g,b){const {x,y}=b.at,s=.35+.65*Math.min(1,b.k*1.25);g.save();g.translate(x,y);g.scale(s,s);g.translate(-x,-y);g.globalAlpha=Math.min(1,b.k*3);g.drawImage(blast(b.at),0,0,Math.ceil(W),Math.ceil(L.bench));g.restore()}
function broken(g,b){const {v,k}=b,{w,h,flip}=place(v);shards(g,v.card,v.x,v.y-h*.5,w,flip,k)}
function front(g,b,t){const {u,v,k}=b,z=phone?.46:1,{x,y}=b.at,f=b.flash
  {const q=g.createRadialGradient(x,y,0,x,y,200*z);q.addColorStop(0,'rgba(255,252,236,1)');q.addColorStop(.2,'rgba(255,226,140,.8)');q.addColorStop(.6,'rgba(255,150,60,.22)');q.addColorStop(1,'rgba(255,130,50,0)');g.save();g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(x-220*z,y-220*z,440*z,440*z);g.restore()}bolts(g,x-60*z,y+10*z,k,t)
  // what was bolted on comes off with it, number and all
  const {w,h}=place(v);v.parts.forEach((p,i)=>{const m=mountAt(v,CARDS[p.card].kind,p.at),[dx,dy,r]=[[-.44,-1.02,-.8],[-1.02,-.30,1.1]][i%2],px=phone?clamp(m.x+dx*w*.30*k,24,W-24):m.x+dx*w*.9*k,py=m.y+dy*h*.62*k,s=1+.22*k,rr=m.r+r*k*.5;for(const [a,c] of[[3,-3],[-3,3]])put(g,p.card,px+a*z,py+c*z,m.w*s,{chalk:.8,f:m.f,r:rr});put(g,p.card,px,py,m.w*s,{f:m.f,r:rr});const q=phone?11:22,[A,B]=BON(p.card);if(A)blade(g,px,py+q*.4,q,A);else if(B)nut(g,px,py+q*.4,q,B)})
  sign('nut',g,v.x-w*.1*k*(phone?0:1),v.y-(phone?6:20),L.token[2]*1.25,0,{was:stats(v)[1],gone:true,t,side:-1})
  if(b.armor){const m=mountAt(u,'add_on',0),r=phone?13:25;g.save();g.translate(m.x-m.w*.1,m.y);g.strokeStyle='#fffdf4';g.lineWidth=r*.16;g.lineCap='round';for(let i=0;i<7;i++){const a=Math.PI*.62+i*.26;g.beginPath();g.moveTo(Math.cos(a)*r*1.9,Math.sin(a)*r*1.9);g.lineTo(Math.cos(a)*r*2.6,Math.sin(a)*r*2.6);g.stroke()}g.restore()}
  if(f>0){g.save();g.globalAlpha=f;g.fillStyle='#fffbee';g.fillRect(-W,-H,W*3,H*3);g.restore()}}
function strike(u,v,hold){const my=u.side=='me'?1:-1,X=d=>L.mid+my*d*(phone?1:Math.min(1,W/1728))
  blow={u,v,k:hold?1:0,t:hold?9:0,flash:0,c:clash(u,v),armor:armor(u),x0:u.x,v0:v.x,x1:X(phone?96:208),v1:X(phone?-88:-262),at:{x:X(phone?-22:-78),y:L.lanes[laneOf(u)].y-(phone?74:168)}}
  u.run=true;u.tx=v.tx=null;if(hold){u.x=blow.x1;v.x=blow.v1}}
function runBlow(dt){const b=blow,c=.42,i=.11,back=phone?14:40;b.t+=dt
  if(b.t<9){if(b.t<c){b.u.x=mix(b.x0,b.x1,(b.t/c)**2.4);b.v.x=b.v0}
    else{if(!b.hitDone){b.hitDone=true;b.flash=.95;shake=phone?7:15;spray(b.at.x,b.at.y,70,1.7)}
      const s=clamp((b.t-c-i)/1.5);b.k=b.t>c+i?.12+.88*out3(s)**1.4:.001;b.u.x=b.x1;b.v.x=mix(b.v1+back,b.v1,out3(s))}}
  b.u.lean=-.055;b.flash=Math.max(0,b.flash-dt*3.4);if(Math.random()<dt*14&&b.k>.5)spray(b.at.x,b.at.y,3,.8)}
function afterBlow(){const {u,v,c}=blow;blow=null;u.run=u.go=false;u.tired=true;u.lean=0;u.dmg+=stats(u)[1]-c.me;u.parts.forEach(p=>{if(p.card=='Thick Hide')p.used=true});const px=u.x,rest=c.op>0?v:null;if(c.op<=0){v.dead=true;if(M.seat=='me')M.opScrap++;M.units=M.units.filter(q=>q!==v)}else rest.dmg+=stats(rest)[1]-c.op
  if(M.seat=='op'){M.core[0]-=M.through||0;M.through=0;go2me()}
  if(c.me<=0)M.units=M.units.filter(q=>q!==u);settle(M);for(const q of M.units)q.tx=q.x;u.x=px}

// ───────────────────────────── under your hands
function desk(g,t){
  const by=bench*(phone?16:26),k=board.height/H;g.save();g.beginPath();g.rect(0,L.bench-8+by,W,H);g.clip();g.translate(0,by);g.fillStyle='#8d6a45';g.fillRect(0,L.bench+30,W,H);g.drawImage(board,0,(L.bench-8)*k,board.width,board.height-(L.bench-8)*k,0,L.bench-8,W,H-L.bench+8);g.restore();g.save();g.translate(0,by)
  const n=M.hand.length;M.hand.forEach((it,i)=>{if(held&&held.it===it){const b=handBox(i,n);g.save();g.globalAlpha=.4;g.strokeStyle='#5a3b1c';g.setLineDash([7,7]);g.lineWidth=phone?1.2:2;g.beginPath();g.ellipse(b.x,b.y+4,b.w*.34,b.h*.3,0,0,TAU);g.stroke();g.restore()}else if(!(hover&&hover.it===it))handItem(g,it,i,n,t)})
  M.hand.forEach((it,i)=>{if(hover&&hover.it===it&&!(held&&held.it===it))handItem(g,it,i,n,t)});g.restore()
  gauge(g,t);cog(g,L.scrap.x,L.scrap.y,L.scrap.r,M.scrap);crate(g,L.crate.x,L.crate.y,phone?13:18,M.crate);crate(g,L.heap.x,L.heap.y,phone?13:18,M.heap,true)
  // the crane's yellow control box: Undo and End turn
  const pend=phone?{x:L.undo.x-34,y:H-79,w:W-L.undo.x+27,h:78}:{x:L.undo.x-53,y:L.bench+16,w:L.end.x-L.undo.x+118,h:157},rr=phone?14:22;g.save();g.fillStyle='rgba(50,28,20,.35)';g.beginPath();g.roundRect(pend.x+5,pend.y+8,pend.w,pend.h,rr);g.fill();const q=g.createLinearGradient(0,pend.y,0,pend.y+pend.h);['#f4c545','#e0a322','#a96c12'].forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q;g.strokeStyle='#4c2f08';g.lineWidth=phone?1.4:2.4;g.beginPath();g.roundRect(pend.x,pend.y,pend.w,pend.h,rr);g.fill();g.stroke();g.strokeStyle='rgba(255,242,190,.75)';g.lineWidth=phone?1.2:2;g.beginPath();g.roundRect(pend.x+4,pend.y+4,pend.w-8,pend.h-8,rr-4);g.stroke();g.restore()
  press(g,L.undo,undo.length>0,'undo');press(g,L.end,M.seat=='me'||phase=='attack','end')
  g.save();g.font=`700 ${phone?9.5:14}px "Avenir Next Condensed","Barlow Condensed","Lato",sans-serif`;g.textAlign='center';g.fillStyle='#3c2606';const ly=L.end.y+L.end.r*1.08+(phone?9.5:15);g.fillText('UNDO',L.undo.x,ly);g.fillText(M.seat=='op'?'BLOCK':M.units.some(u=>u.go)?'ATTACK':'END TURN',L.end.x,ly);g.restore()
}
let needle=8
function gauge(g){const {x,y,r}=L.gauge,cost=held&&held.kind=='card'?M.price[held.it.card]:0,after=M.compute-(held&&(held.target||held.free)&&cost<=M.compute?cost:0);needle=mix(needle,after,.14)
  dial(g,x,y,r,after,{big:true});const A=n=>Math.PI*.78+n/10*Math.PI*1.44;g.save();g.translate(x,y);g.lineCap='butt'
  for(let i=0;i<10;i++){const a=A(i)+.035,b=A(i+1)-.035,on=i<after,ghost=!on&&i<M.compute;g.beginPath();g.arc(0,0,r*.7,a,b);g.lineWidth=r*.17;g.strokeStyle=on?'#2c7453':ghost?'#fffdf4':'rgba(60,54,40,.2)';g.stroke();if(ghost){g.lineWidth=r*.045;g.strokeStyle='#c93a1c';g.beginPath();g.arc(0,0,r*.785,a,b);g.arc(0,0,r*.615,b,a,true);g.closePath();g.stroke()}}
  g.restore();if(after!=M.compute){const k=phone?.36:.34;dial(g,x+r*.98,y-r*.86,r*k,M.compute);g.lineCap='round';for(const [c,w] of[['#fffaf0',.09],['#1c1a22',.05]]){g.strokeStyle=c;g.lineWidth=r*w;g.beginPath();g.moveTo(x+r*.68,y-r*.6);g.lineTo(x+r*1.28,y-r*1.12);g.stroke()}}}

// ───────────────────────────── time
let DT=.016
function step(t){DT=clamp(t-now,.001,.033);now=t
  const wantX=held&&held.kind=='card'?held.hx:weld&&weld.now?mountAt(weld.u,CARDS[weld.card].kind,weld.at).x:M.seat=='op'?L.mid-(phone?60:250):L.hook[0]+(phone?60:230)
  crane.v+=((wantX-crane.x)*70-crane.v*13)*DT;crane.x+=crane.v*DT
  if(held)carry(DT);if(weld){weld.t+=DT;if(weld.now&&Math.random()<DT*22){const m=mountAt(weld.u,CARDS[weld.card].kind,weld.at);spray(m.x,m.y+m.w*.12,5,.8)}if(!weld.now&&weld.t>.6)weld=null}
  if(blow)runBlow(DT);if(phase)phaseT+=DT;if(phase=='weld'&&phaseT>2.6)beginAttack()
  ringT=Math.min(1,ringT+DT*2.4);shake*=.86
  dim[0]=mix(dim[0],M.seat=='op'&&phase!='attack'?1.15:0,.12);dim[1]=mix(dim[1],M.seat=='me'&&!blow?.3:0,.12);bench=mix(bench,blow&&blow.k>0?1:0,.2)
  for(const u of M.units){const ln=laneOf(u);if(ln!=null){const h=L.lanes[ln].h;u.hs=mix(u.hs||h,h,.2);if(u.block||held&&held.u===u&&held.target)u.y=mix(u.y,L.lanes[ln].y,.3)}
    const guest=M.units.find(q=>q.block&&q!==u&&q.block.lane===u.lane&&u.side=='me'&&!u.block);if(attackOn()&&u.side=='me'&&u.lane!=null&&!u.block&&!(held&&held.u===u)){const [hx]=L.me[[2,1,0][u.lane]];u.tx=hx+(guest?(phone?40:170):0)}
    if(u.tx!=null&&!u.run)u.x=mix(u.x,u.tx,.16);if(u.go&&u.side=='op'&&u.lane!=null)u.lean=Math.sin(t*9+u.lane)*.008}
  const to=blow&&blow.k>0?{z:phone?1.05:1.085,r:phone?-.022:-.036}:{z:1,r:0};if(blow&&blow.t>8.9){Object.assign(cam,to);bench=1}else for(const k in to)cam[k]=mix(cam[k],to[k],.16)}
function draw(t){
  const g=G,k=DPR*S;g.setTransform(1,0,0,1,0,0);g.fillStyle='#d8d2bd';g.fillRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,0,STRIP()*DPR)
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip()
  if(cam.z>1.001||shake>.2){const fx=blow?blow.at.x:L.mid,fy=blow?blow.at.y:H/2,f=clamp((cam.z-1)/.07);g.translate(mix(fx,L.mid,.13*f)+(Math.random()-.5)*shake,fy+(Math.random()-.5)*shake);g.rotate(cam.r);g.scale(cam.z,cam.z);g.translate(-fx,-fy)}
  world(g,t);g.restore();desk(g,t);if(held&&held.kind=='card'&&held.y>L.bench-90)craneDraw(g,t)}
