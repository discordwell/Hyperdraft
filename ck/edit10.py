D='$LEAD/looks/clankers/opus/scratch/'
t=open(D+'play.js').read()
i=t.index("// ───────────────────────────── the match"); j=t.index("const laneOf=u=>")
head="""// ───────────────────────────── the match (cutting/numbers_from_the_engine.py plays it in the engine; every number is from there)
let cv,G,M,T0=0,now=0,ptr={x:0,y:0,down:false},held=null,hover=null,sparks=[],crane={x:0,y:0,v:0},shake=0,undo=[],fights=[]
const robot=(card,side,lane,parts=[],o={})=>{const u={card,side,lane,parts:[],dmg:0,plus:0,extra:0,turn:0,...o};for(const c of parts)bolt(u,c,freeMount(u,c));return u}
function toYard(s,card,x,y){const taken=s.yard.map(q=>q.spot);let k=0;while(taken.includes(k))k++;s.yard.push({card,yard:true,spot:k,cx:x,cy:y})}
function match(m){
  const s={m,seat:'me',turn:13,compute:4,core:[24,19],crate:23,opCrate:21,opCompute:0,opHand:3,welded:2,machines:['Compounding Buttress'],yard:[],did:[],
    units:[robot('Hum-Swarm Alpha','op',2,['Joybuzzer','Scout Drone']),robot('Magenta Buzzer','op',1),robot('Crowd Marcher','op',0),
      robot('Ironclad Foreman','me',2,['Tungsten Carapace']),robot('Smelter Frame','me',1,['Anvil Drone']),robot('Salvager-7','me',0,['Tickle-Saw'],{chain:true})],
    hand:['Modular Railgun','Forge-Cannon','Tungsten Walker','Hammer-On'].map(c=>({card:c}))}
  toYard(s,'BUZZSAW MK-III');toYard(s,'Joybuzzer')
  if(m>2){const f=s.units[3];bolt(f,'Modular Railgun',freeMount(f,'Modular Railgun'));s.hand.shift();s.compute=2;s.welded=3}
  if(m==3)theirTurn(s)
  settle(s);return s}
// the other shop: it builds a Sparkbot, and takes the best thing lying in the yard for 1
function theirTurn(s){s.seat='op';s.turn++;s.opCompute=Math.min(10,2+(s.turn>>1));const n=Math.max(0,6-s.opHand);s.opHand+=n;s.opCrate-=n;s.did=[];s.gone=null
  for(const u of s.units){u.chain=false;u.go=false;if(u.side=='op')u.tired=false}
  if(!s.units.some(u=>u.card=='Sparkbot')){s.units.push(robot('Sparkbot','op',null,[],{chain:true}));s.opCompute--;s.opHand--;s.did.push('Sparkbot')}
  const best=[...s.yard].sort((a,b)=>CARDS[b.card].p-CARDS[a.card].p);s.plan=null
  for(const it of [...best,{card:'Tickle-Saw'}]){const u=s.units.find(u=>u.side=='op'&&u.lane!=null&&room4(u,it.card));if(u){s.plan={u:s.units.indexOf(u),card:it.card,cost:it.yard?1:3};if(it.yard){s.yard=s.yard.filter(q=>q!==it);s.gone=it.spot}else s.opHand--;s.did.push(it.card);break}}}
const homeOf=u=>u.lane==null?[u.side=='me'?(phone?204:L.mid+430*Math.min(1,W/1728)):(phone?186:L.mid-430*Math.min(1,W/1728)),phone?196:326]:[(u.side=='me'?L.me:L.op)[[2,1,0][u.lane]][0],L.lanes[laneOf(u)].y-(u.chain?(phone?17:42):0)]
function settle(s){for(const u of s.units){[u.x,u.y]=homeOf(u);if(u.lane==null)u.h=phone?88:176}}
// who would stand in its way: the robot across from it, if it can take a hit
const guard=u=>M.units.find(v=>v.lane===u.lane&&v.side!=u.side&&!v.chain&&body(v)>=4&&mayBlock(u,v))
"""
t=t[:i]+head+t[j:]
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:100]); t=t.replace(a,b)
r("w:Math.min(h.w,phone?108:k),h:h.h*(phone?1.08:1)}}","w:Math.min(h.w*(n<5?1.22:1),phone?200:k),h:h.h*(phone?(n<5?1.26:1.08):1.04)}}")
r("can=M.seat=='me'&&M.compute>=M.price[it.card]","cost=price(M,it.card),can=M.seat=='me'&&M.compute>=cost")
r("dial(g,lx,ly,r,M.price[it.card],{off:!can})","dial(g,lx,ly,r,cost,{off:!can})")
# the yard: what came off lies between the two shops
i=t.index("function press(g,b,on,kind)")
t=t[:i]+"""// the yard: what came off lies between the two shops, as good as new, and either may have it for 1
const LIE={'Modular Railgun':.12,'Forge-Cannon':.1,'BUZZSAW MK-III':-.1,'Joybuzzer':-.5,'Scout Drone':-.1,'Tickle-Saw':-.12,'Anvil Drone':.05,'Tungsten Carapace':1.2,'Buzzsaw Arm':.04,'Sacrificial Plating':.5}
const FAT={'Joybuzzer':.62,'Tungsten Carapace':.62,'Sacrificial Plating':.8,'Scout Drone':1.05}
const spotOf=it=>L.yard[it.spot%L.yard.length]
function yardItem(g,it,t){const [sx,sy,sw]=spotOf(it),up=it.up=mix(it.up||0,hover&&hover.it===it&&!held?1:0,soft(.22)),w=sw*(FAT[it.card]||1)*(1+up*.1);it.cx=mix(it.cx??sx,sx,soft(.13));it.cy=mix(it.cy??sy,sy,soft(.13));const x=it.cx,y=it.cy-up*(phone?5:12),r=LIE[it.card]||0,R=phone?9.5:17,q=phone?8.4:14.5;it.x=x;it.y=y;it.w=w;it.h=cutH(it.card,w)
  g.save();g.globalAlpha=.42;g.translate(x,it.cy+it.h*.34);g.scale(1,.34);const f=g.createRadialGradient(0,0,0,0,0,w*.62);f.addColorStop(0,'#2b2738');f.addColorStop(.6,'rgba(43,39,56,.7)');f.addColorStop(1,'rgba(43,39,56,0)');g.fillStyle=f;g.fillRect(-w*.7,-w*.7,w*1.4,w*1.4);g.restore()
  put(g,it.card,x,y,w,{r});const [a,b]=BON(it.card),can=M.seat=='me'&&!blow&&M.compute>=1&&M.units.some(u=>u.side=='me'&&room4(u,it.card));duo(g,x+w*.1,y+it.h*.16,q,a,b);dial(g,x-w*.40,y-it.h*.30,R,1,{off:!can})}
"""+t[i:]
open(D+'play.js','w').write(t)

t=open(D+'main.js').read()
# mounts
i=t.index("// sockets: which weapon"); j=t.index("function tokens(")
t=t[:i]+"""// its mounts, filled from the bottom: the top one was welded on last and is hit first. White: the part in your hand
function pips(g,u,x,y,r,extra,lost=0){const n=CARDS[u.card].mounts,row=[];u.parts.forEach((p,i)=>{for(let k=0;k<(CARDS[p.card].size||1);k++)row.push([CARDS[p.card].kind,i>=u.parts.length-lost?2:1])});if(extra)for(let k=0;k<(CARDS[extra].size||1);k++)row.push([CARDS[extra].kind,3])
  const z=r*(phone?.25:.255),cols=n>3?2:1,per=Math.ceil(n/cols);for(let i=0;i<n;i++){const c=i/per|0,px=x+(cols>1?(c-.5)*z*2.7:0),py=y+((per-1)/2-i%per)*z*2.55,[k,st]=row[i]||[],arm=k=='weapon';g.save();g.translate(px,py);const q=arm?saw(z*1.14,8,.4):hex(z*1.08);g.fillStyle=st==1?(arm?'#c93a1c':'#235a87'):st?'#fffdf4':'rgba(255,250,232,.5)';g.fill(q);g.lineWidth=z*.32;g.strokeStyle=st>1?(arm?'#c93a1c':'#235a87'):'rgba(38,34,40,.85)';g.stroke(q);if(st==2){g.lineWidth=z*.42;g.strokeStyle='#1c1a22';g.beginPath();g.moveTo(-z,z*.8);g.lineTo(z,-z*.8);g.stroke()}g.restore()}}
"""+t[j:]
i=t.index("function tokens("); j=t.index("function shafts(")
t=t[:i]+"""function tokens(g,u,t,o={}){
  const r=L.token[laneOf(u)??0]*(u.lane==null?(phone?.92:.94):1),y=u.chain?u.y+(phone?7:10):u.y-(phone?3:6),s=r*(phone?1.72:1.95),P={},I={}
  let [p,i]=stats(u);if(o.next){if(o.next[0]!=p)Object.assign(P,{was:p,t});if(o.next[1]!=i)Object.assign(I,{was:i,t,side:1});[p,i]=o.next}
  if(o.after!=null&&o.after!=i){Object.assign(I,{was:i,t,side:1,gone:o.after<=0});i=o.after}
  const ready=u.side==M.seat&&!u.chain&&!u.tired
  sign('blade',g,u.x-s,y,r,p,{...P,spin:u.go||ready&&hover&&hover.u===u?t*5:ready?t*.35:0,off:u.chain||u.tired});pips(g,u,u.x,y,r,o.extra,o.lost);sign('nut',g,u.x+s,y,r,i,I)}
"""+t[j:]
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:100]); t=t.replace(a,b)
# tags on the girder
i=t.index("function tags(g,t){"); j=t.index("const attackOn=")
t=t[:i]+"""function tags(g,t){if(M.seat!='op')return;const list=[...M.did,...(phase=='attack'?[0]:[])],n=list.length,y=L.girder[1],k=phone?.5:1,x0=L.mid-(phone?60:372)+(3-n)*(phone?0:66),dx=(phone?59:66)*k;list.forEach((c,i)=>{const last=i==n-1,w=(last?66:54)*k,x=x0+i*dx*1.02,yy=y+(last?62:50)*k+w*.1;g.save();g.strokeStyle='#4a3a22';g.lineWidth=1.6*k;g.beginPath();g.moveTo(x,y);g.lineTo(x,yy-w*.5);g.stroke();g.translate(x,yy);g.rotate((i%2?1:-1)*.03+Math.sin(t*1.1+i)*.012);g.fillStyle='rgba(30,26,40,.28)';g.fillRect(-w/2+3*k,-w/2+5*k,w,w);g.fillStyle=last?'#fff8e6':'#d9cfb6';g.fillRect(-w/2,-w/2,w,w);g.lineWidth=(last?3:1.4)*k;g.strokeStyle=last?'#9c3a6d':'#7c7058';g.strokeRect(-w/2,-w/2,w,w);if(c)put(g,c,0,0,w*.84,{f:!(HANG[c]||{}).right});else blade(g,0,0,w*.27,M.units.filter(u=>u.go&&u.side=='op').length,{spin:t*3,flat:1});g.restore()})}
"""+t[j:]
i=t.index("function world(g,t){"); j=t.index("const arrow=(g,x,y,s,a)")
t=t[:i]+r"""// what would happen if you let go now: worked out on a copy, by the same rules
function foresee(){const F=new Map(),loss=[0,0],lines=[],set=(u,o)=>F.set(u,{...F.get(u),...o}),h=held,E=h&&h.target
  const fight=(s,a,d,begins,show)=>{const r=foretell(s,a,d,begins);for(const [u,x] of[[a,r.a],[d,r.d]])if(show!=='them'||u.side=='op')set(u.src||u,{after:x.body,lost:x.off.length});loss[a.side=='me'?1:0]+=r.left;lines.push([a.src||a,d.src||d,r.left])}
  const open=(s,a,begins)=>{const c=copy(s),x=twin(c,a);if(begins)starts(x,c);loss[a.side=='me'?1:0]+=power(x,c);lines.push([a.src||a,null,1])}
  if(h&&h.kind=='card'&&E){if(h.boost)set(E,{next:[power(E)+h.boost,body(E)]});else{const s=copy(M),x=twin(s,E);bolt(x,h.it.card,0);for(const q of s.units)if(q.side=='me')set(q.src,{next:stats(q,s)});set(E,{extra:h.it.card})
      if(!E.chain&&!E.tired&&!M.fought&&(CARDS[h.it.card].p||0)>1){const v=guard(E);v?fight(s,x,twin(s,v),true,'them'):open(s,x,true)}}}
  if(M.seat=='me'&&!blow)for(const u of M.units)if(u.side=='me'&&(u.go||h&&h.u===u&&h.armed)){const v=guard(u);v?fight(M,u,v,true):open(M,u,true)}
  if(attackOn()&&!blow)for(const v of M.units)if(v.go&&v.side=='op'){const b=blockerOf(v);b?fight(M,v,b):open(M,v)}
  if(weld&&weld.now){const s=copy(M);bolt(twin(s,weld.u),weld.card,weld.at);set(weld.u,{next:stats(twin(s,weld.u),s),extra:weld.card})}
  if(blow&&blow.k>0){const i=blow.d.side=='me'?0:1;loss[i]+=blow.c.left;if(M.seat=='op'||i==1)loss[i]+=M.through||0;set(blow.u,{after:blow.cu.body});set(blow.v,{after:blow.cv.body})}
  return{F,loss,lines}}
// a line in chalk to a workshop's own number
function toShop(g,i,x0,y,lane,t){const n=L.coreNut[i],d=i?-1:1,xm=n.x-d*(phone?(i?-26:33):lane==2?58:132),a=Math.atan2(n.y-y,n.x-xm),R=n.r*(phone?1.75:1.95),x=n.x-Math.cos(a)*R,yy=n.y-Math.sin(a)*R;if((xm-x0)*d<10)return;chalk(g,[[x0,y],[xm,y],[x,yy]],phone?3:6.5,t);arrow(g,x,yy,phone?8:18,a)}
// the hose from the Buttress to the robot it holds up
function hose(g,u,t){const f=L.forge,{w,h}=place(u),x0=f.x+(phone?4:-26),y0=f.y-f.h*.80,x1=u.x+(phone?.18:.16)*w,y1=u.y-h*.74,sag=(phone?16:46)+Math.sin(t*1.1)*2;g.lineCap='round';for(const [c,lw,o] of[['rgba(34,30,40,.9)',10,0],['#2f7f7a',6.4,0],['rgba(206,238,222,.75)',1.8,-1.6]]){g.strokeStyle=c;g.lineWidth=lw*(phone?.46:1);g.beginPath();g.moveTo(x0,y0+o);g.bezierCurveTo(mix(x0,x1,.25),y0+sag*1.7+o,mix(x0,x1,.7),Math.min(y0,y1)+sag+o,x1,y1+o);g.stroke()}}

function world(g,t){
  L.nutAt=[L.coreNut[0].x,L.coreNut[1].x]
  g.drawImage(room,0,0,W,H)
  const E=held&&held.target,{F,loss,lines}=foresee(),far=blow&&blow.k>0?Math.min(1,blow.k*1.3):0
  if(far)blasted(g,blow)
  // the machine at the back holds up the robot with the most parts
  if(M.machines.length){const n=M.machines[0],f=L.forge;standing(g,n,f);put(g,n,f.x,f.y-f.h/2,cutW(n,f.h),{haze:far?.5:.16})}
  plinth(g,L.core[0],'forge','FORGE-Δ');standing(g,'FORGE-Δ',L.core[0]);plinth(g,L.core[1],'mirth','MIRTHBOT-1');standing(g,'MIRTHBOT-1',L.core[1])
  plinth(g,L.core[0],'forge','FORGE-Δ',1);plinth(g,L.core[1],'mirth','MIRTHBOT-1',1)
  const us=M.units.filter(u=>!u.dead).sort((a,b)=>(laneOf(a)??-1)-(laneOf(b)??-1)||(a.go||a.run||a.block||held&&held.u===a?1:0)-(b.go||b.run||b.block||held&&held.u===b?1:0))
  // chalk lies on the floor: where it would go, and what is left of it goes on
  if(!far)for(const [a,d,left] of lines){const e=a.side=='me'?-1:1,y=L.lanes[laneOf(a)].y-(phone?20:44),A=place(a).w,x0=a.x+e*A*.42;let x=x0;if(d){const D=place(d).w,x1=d.x-e*D*.44;if((x1-x0)*e>(phone?24:60)){chalk(g,[[x0,y],[x1,y]],phone?3:6.5,t);arrow(g,x1,y,phone?8:18,e<0?Math.PI:0)}x=d.x+e*D*.46}if(left)toShop(g,e<0?1:0,x,y,laneOf(a),t)}
  const br=braced(M);if(br&&!far)hose(g,br,t)
  // the yard
  if(M.gone!=null||held&&held.it&&held.it.yard){const [x,y,w]=spotOf({spot:held&&held.it&&held.it.yard?held.it.spot:M.gone});g.save();g.strokeStyle='#fffdf4';g.globalAlpha=.85;g.setLineDash(phone?[4,4]:[9,8]);g.lineWidth=phone?1.4:3;g.beginPath();g.ellipse(x,y+(phone?6:14),w*.44,w*.15,0,0,TAU);g.stroke();g.restore()}
  for(const it of [...M.yard].sort((a,b)=>spotOf(a)[1]-spotOf(b)[1]))if(!(held&&held.it===it)){g.save();if(far)g.globalAlpha=.5;yardItem(g,it,t);g.restore()}
  for(const u of us){
    // built this turn: still hanging in its chains, its feet off the floor
    if(u.chain){const {w,h}=place(u),y=u.y-h*.93;for(const s of[-.24,.24])chain(g,u.x+s*w*.5,L.girder[1],u.x+s*w,y);trolley2(g,u.x)}
    const can=held&&held.kind=='card'&&u.side=='me'&&!held.free&&(held.boost||isPart(CARDS[held.it.card].kind)&&room4(u,held.it.card)),fu=F.get(u)||{},c=far?blow.u===u?blow.cu:blow.v===u?blow.cv:null:null
    if(c&&c.dead){const {w,h,flip}=place(u);shards(g,u.card,u.x,u.y-h*.5,w,flip,blow.k,u.side=='me'?-1:1);continue}
    machine(g,u,t,{off:c?c.off.length:0,lost:far?0:fu.lost,halo:u===E?(phone?1.1:1.9):can?(phone?.7:1.1)*(.8+.2*Math.sin(t*5)):hover&&hover.u===u&&!held?(phone?.6:1):0})
    if(far&&!c){const {w,h,flip}=place(u);put(g,u.card,u.x,u.y-h/2,w,{haze:.5*far,f:flip,r:0});for(const p of u.parts){const m=mountAt(u,p.card,p.at);put(g,p.card,m.x,m.y,m.w,{haze:.5*far,f:m.f,r:m.r})}}}
  shafts(g,t)
  // a cloud over the side that waits
  for(const s of[0,1]){if(dim[s]<.01)continue;const q=g.createLinearGradient(L.mid,0,s?0:W,0);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,`rgba(${mix(255,176,dim[s])|0},${mix(255,184,dim[s])|0},${mix(255,206,dim[s])|0},1)`);q.addColorStop(1,`rgba(${mix(255,138,dim[s])|0},${mix(255,146,dim[s])|0},${mix(255,180,dim[s])|0},1)`);g.save();g.globalCompositeOperation='multiply';g.fillStyle=q;g.fillRect(s?0:L.mid,0,L.mid+2,L.bench);g.restore()}
  // numbers
  const inIt=u=>!far||u===blow.u||u===blow.v
  for(const u of us)if(inIt(u)&&!(far&&(u===blow.u?blow.cu:blow.cv).dead))partTags(g,u,{lost:far?0:(F.get(u)||{}).lost,off:far?(u===blow.u?blow.cu:blow.cv).off.length:0})
  if(M.machines.length&&!far){const f=L.forge;blade(g,f.x-(phone?2:6),f.y-f.h*.30,phone?9.5:17,'+3')}
  for(const u of us)if(inIt(u)&&!(far&&(u===blow.u?blow.cu:blow.cv).dead))tokens(g,u,t,F.get(u))
  L.coreNut.forEach((n,i)=>{const v=M.core[i]-loss[i];sign('nut',g,n.x,n.y,n.r,Math.max(0,v),loss[i]?{was:M.core[i],t,side:i?1:-1,gone:v<=0}:{})})
  const o=L.opRow;if(!far){let x=o.x;if(M.seat=='op'){dial(g,x,o.y,o.r,M.opCompute);x+=o.dx}papers(g,x,o.y,o.r*.9,M.opHand);if(!phone)crate(g,x+o.dx*1.05,o.y,o.r*.92,M.opCrate)}
  if(!phone||phase!='weld')tags(g,t)
  // the crane, over everything
  craneDraw(g,t)
  if(weld){const q=weld,m=mountAt(q.u,q.card,q.at),k=q.now?1:1-q.t/.55;if(k>0)weldLight(g,m.x,m.y+m.w*.2,(phone?62:138)*k*(q.now?1:1.5),t)}
  if(far)front(g,blow,t)
  runSparks(g,DT)
}
"""+t[j:]
# crane
r("{hang:mountAt(weld.u,CARDS[weld.card].kind,weld.at),card:weld.card}","{hang:mountAt(weld.u,weld.card,weld.at),card:weld.card}")
r("if(!h.hang){const r=phone?11:19,[a,b]=BON(card);let x=p.x-(a&&b?r*1.1:0);if(a){blade(g,x,p.y,r,a);x+=r*2.2}if(b)nut(g,x,p.y,r,b)}else partTags(g,{...weld.u,parts:[part(weld.card,weld.at)]})}","duo(g,p.x,p.y,h.hang?(phone?8.6:14.5):phone?11:19,...BON(card))}")
# the blow
i=t.index("function broken(g,b)"); j=t.index("function runBlow(dt)")
t=t[:i]+r"""// what is knocked off flies, number and all. Theirs to the left, mine to the right
const FLY={op:[[-.40,-1.00,-.75],[-1.10,-.12,.9]],me:[[.06,-.44,.30],[.62,-.62,.9]]}
function flying(b,u,c,z){const {w,h}=place(u),n=u.parts.length;return u.parts.slice(n-c.off.length).map((p,i,all)=>{const m=mountAt(u,p.card,p.at),[dx,dy,r]=FLY[u.side][(c.off.length>1?i:u.side=='me'?0:1)%2],x=m.x+dx*w*(phone?.30:.9)*b.k;return{p,x:phone?clamp(x,24,W-24):x,y:m.y+dy*h*.62*b.k,w:m.w*(1+.16*b.k),r:m.r+r*b.k*.5,f:m.f}})}
function front(g,b,t){const {k}=b,z=phone?.46:1,{x,y}=b.at,f=b.flash
  {const q=g.createRadialGradient(x,y,0,x,y,200*z);q.addColorStop(0,'rgba(255,252,236,1)');q.addColorStop(.2,'rgba(255,226,140,.8)');q.addColorStop(.6,'rgba(255,150,60,.22)');q.addColorStop(1,'rgba(255,130,50,0)');g.save();g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(x-220*z,y-220*z,440*z,440*z);g.restore()}bolts(g,x-60*z,y+10*z,k,t)
  // what is left of the hit goes on into the workshop
  if(b.c.left){const n=L.coreNut[b.d.side=='me'?0:1],s=mix(.2,phone?.60:.70,out3(k)),px=mix(x,n.x,s),py=mix(y,n.y,s);blade(g,px,py,phone?14:29,b.c.left,{spin:t*9})}
  for(const [u,c] of[[b.v,b.cv],[b.u,b.cu]])for(const q of flying(b,u,c)){for(const [a,e] of[[3,-3],[-3,3],[3,3],[-3,-3]])put(g,q.p.card,q.x+a*z,q.y+e*z,q.w,{chalk:.8,f:q.f,r:q.r});put(g,q.p.card,q.x,q.y,q.w,{f:q.f,r:q.r});const [A,B]=BON(q.p.card);duo(g,q.x,q.y+(phone?4:8),phone?10.5:20,A+(q.p.plus||0),B)}
  for(const [u,c] of[[b.v,b.cv],[b.u,b.cu]])if(c.dead)sign('nut',g,u.x-(u.side=='op'?1:-1)*place(u).w*.1*k*(phone?0:1),u.y-(phone?6:20),L.token[2]*1.25,0,{was:body(u),gone:true,t,side:u.side=='op'?-1:1})
  if(f>0){g.save();g.globalAlpha=f;g.fillStyle='#fffbee';g.fillRect(-W,-H,W*3,H*3);g.restore()}}
// u is mine, v is theirs; whoever's turn it is attacks
function strike(u,v,hold,hit,back){const X=d=>L.mid+d*(phone?1:Math.min(1,W/1728)),[a,d]=M.seat=='me'?[u,v]:[v,u],c=foretell(M,a,d,false,hit,back),[cu,cv]=a===u?[c.a,c.d]:[c.d,c.a]
  blow={u,v,a,d,c,cu,cv,hit:c.hit,back:c.back,k:hold?1:0,t:hold?9:0,flash:0,x0:u.x,v0:v.x,x1:X(phone?96:208),v1:X(phone?-88:-262),at:{x:X(phone?-22:-78),y:L.lanes[laneOf(u)].y-(phone?74:168)}}
  u.run=v.run=true;u.tx=v.tx=null;if(hold){u.x=blow.x1;v.x=blow.v1}}
"""+t[j:]
i=t.index("function afterBlow()"); j=t.index("// ───────────────────────────── under your hands")
t=t[:i]+r"""// now it has happened: the same sum, this time on the robots themselves
function afterBlow(){const b=blow,{u,v,a,d}=b,fl=[...flying(b,u,b.cu),...flying(b,v,b.cv)],r=duel(a,d,b.hit,b.back);blow=null
  for(const [w,c] of[[a,r.a],[d,r.d]]){w.run=false;w.lean=0;for(const p of c.off){const q=fl.find(f=>f.p===p)||w;if(CARDS[p.card].keeps=='hand'){if(w.side=='me')M.hand.push({card:p.card,cx:q.x,cy:q.y});else M.opHand++}else toYard(M,p.card,q.x,q.y)}if(c.dead)M.units=M.units.filter(q=>q!==w)}
  M.core[d.side=='me'?0:1]-=r.left;a.go=false;a.tired=true;d.block=null;for(const w of[u,v])if(M.units.includes(w))w.tx=homeOf(w)[0];nextFight()}
function nextFight(){const f=fights.shift();if(f){strike(f.u,f.v,false,f.hit,f.back);blow.auto=true;return}
  const i=M.seat=='me'?1:0;if(M.through){M.core[i]-=M.through;shake=phone?6:12;spray(L.coreNut[i].x,L.coreNut[i].y,60,1.4)}M.through=0
  for(const u of M.units)if(u.go){u.go=false;u.tired=true;u.tx=homeOf(u)[0]}
  if(M.seat=='op')myTurn();else{M.fought=true;phase=''}}

"""+t[j:]
# the bench
r("cog(g,L.scrap.x,L.scrap.y,L.scrap.r,M.scrap);crate(g,L.crate.x,L.crate.y,phone?13:18,M.crate);crate(g,L.heap.x,L.heap.y,phone?13:18,M.heap,true)","crate(g,L.crate.x,L.crate.y,phone?13:18,M.crate)")
r("cost=held&&held.kind=='card'?M.price[held.it.card]:0","cost=held&&held.kind=='card'?costOf(held.it,held.target):0")
r("mountAt(weld.u,CARDS[weld.card].kind,weld.at).x","mountAt(weld.u,weld.card,weld.at).x"); r("const m=mountAt(weld.u,CARDS[weld.card].kind,weld.at);spray","const m=mountAt(weld.u,weld.card,weld.at);spray")
r("M.units.some(u=>u.go)?'ATTACK'","M.units.some(u=>u.go&&u.side=='me')?'ATTACK'")
r("if(mine)u.y=mix(u.y,l.y,soft(.24))","if(!u.run&&!(held&&held.u===u&&!held.target))u.y=mix(u.y,l.y-(u.chain?(phone?17:42):0),soft(.24))")
r("function tick(t){stands();","function tick(t){if(M.turn!==shown)$('#turn').textContent='Turn '+(shown=M.turn);stands();")
r("let bench","let bench") if t.count("let bench")==1 else None
r("dim=[0,0],ringT=1","dim=[0,0],ringT=1,shown=0")
open(D+'main.js','w').write(t)
