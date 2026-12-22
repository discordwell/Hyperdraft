// ───────────────────────────── the match (every number checked against src/engine/clankers_core.py)
let cv,G,M,T0=0,now=0,ptr={x:0,y:0,down:false},held=null,hover=null,sparks=[],crane={x:0,y:0,v:0},shake=0,undo=[]
const part=(card,at=0)=>({card,at})
function match(m){
  const u=(card,side,lane,parts=[],o={})=>({card,side,lane,parts,dmg:0,plus:0,...o})
  const s={m,seat:m==3?'op':'me',compute:m==1||m==2?8:m==3?4:5,scrap:2,core:[17,14],opScrap:m==3?3:m==4?4:3,opCompute:m==3?6:0,opHand:m==3?4:6,crate:39,heap:2,
    units:[u('Conga Constructor','op',2,[part('Magenta Coil'),part('Glee Plating')]),u('Magenta Buzzer','op',1),u('Joyful Walker','op',0,[part('Speedlink')]),
      u('Ironclad Foreman','me',2,[part('Thick Hide')]),u('Smelter Frame','me',1,[part('Anvil Drone')],{plus:1}),u('Salvager-7','me',0,[],{chain:m!=3})],
    hand:['Modular Railgun','BUZZSAW MK-III','Brace Plate','Tungsten Walker','Hammer-On','Big Swing'].map(c=>({card:c})),price:{'Modular Railgun':3,'BUZZSAW MK-III':2,'Brace Plate':2,'Tungsten Walker':4,'Hammer-On':2,'Big Swing':4}}
  if(m>2){s.units[3].parts.push(part('Modular Railgun'));s.hand.shift()}
  if(m==3)s.units.push(u('Sparkbot','op',null,[],{chain:true}))
  settle(s);return s}
function settle(s){for(const u of s.units){if(u.lane==null){u.x=phone?186:L.mid-430*Math.min(1,W/1728);u.y=phone?196:326;u.h=phone?88:176;continue}
    const [x]=(u.side=='me'?L.me:L.op)[[2,1,0][u.lane]];u.x=x;u.y=L.lanes[u.lane].y-(u.chain?(phone?17:42):0)}}
const stats=(u,s=M,extra=null)=>{const c=CARDS[u.card];let p=c.p+(u.plusP||0),i=c.i+u.plus-u.dmg;for(const q of[...u.parts,...(extra?[{card:extra}]:[])]){p+=CARDS[q.card].p;i+=CARDS[q.card].kind=='weapon'?0:CARDS[q.card].i}
  if(/Synchronize/.test(c.text)){const n=s.units.filter(v=>v.side==u.side&&/Synchronize/.test(CARDS[v.card].text)).length;if(n==2||n==3)p++}
  if(extra&&u.card=='Smelter Frame'&&CARDS[extra].kind=='weapon')i++;return[p,i]}
const armor=(u,extra)=>u.parts.some(p=>p.card=='Thick Hide'&&!p.used)?2:0
const hit=u=>u.parts.some(p=>p.card=='Anvil Drone')?1:0
const used=(u,k)=>u.parts.filter(p=>CARDS[p.card].kind==k).reduce((a,p)=>a+(k=='weapon'?CARDS[p.card].sc:1),0)
const room4=(u,card)=>{const c=CARDS[card],b=CARDS[u.card];return c.kind=='weapon'?used(u,'weapon')+c.sc<=b.ws:c.kind=='add_on'?used(u,'add_on')<b.as_:false}
const foe=u=>M.units.find(v=>v.lane===u.lane&&v.side!=u.side)
function clash(u,v,extra){const [p,i]=stats(u,M,extra),[q,j]=stats(v);const h=u.side==M.seat?hit(u):0;return{me:Math.max(0,i-Math.max(0,q-armor(u))),op:Math.max(0,j-p-h),p:p+h,q}}
const laneOf=u=>u.block?u.block.lane:held&&held.u===u&&held.target?held.target.lane:u.lane
const goX=v=>L.mid-(phone?[60,104,92]:[130,415,205])[v.lane]*(phone?1:Math.min(1,W/1728)), blockX=()=>L.mid+(phone?86:104)

// ───────────────────────────── the bench under your hands
function handBox(i,n){const h=L.hand,k=(h.x1-h.x0)/n;return{x:h.x0+k*(i+.5),y:h.y+(phone?(i%2?26:-26):(i%2?7:-5)),w:Math.min(h.w,phone?108:k),h:h.h*(phone?1.08:1)}}
const TILT=[-.05,.04,-.03,.02,-.045,.035]
function handItem(g,it,i,n,t){const b=handBox(i,n);it.cx=mix(it.cx??b.x,b.x,.24);it.cy=mix(it.cy??b.y,b.y,.24);b.x=it.cx;b.y=it.cy;const c=CARDS[it.card],up=it.up=mix(it.up||0,hover&&hover.it===it&&!held?1:0,.22),y=b.y-up*(phone?16:26),z=1+up*(phone?.35:.2),can=M.seat=='me'&&M.compute>=M.price[it.card]
  if(CUTS[fileOf(it.card)]){const cu=CUTS[fileOf(it.card)],w=Math.min(b.w*(c.kind=='chassis'?.9:.98),b.h*(c.kind=='chassis'?1.04:.98)*cu[2]/cu[3])*z,r=c.kind=='chassis'?0:TILT[i%6]
    put(g,it.card,b.x+5+up*8,y+9+up*22,w,{shade:1,a:.55-.2*up,r});put(g,it.card,b.x,y,w,{r,a:can?1:.86});it.w=w;it.h=cutH(it.card,w)}
  else{const w=b.w*.66*z,h=w*.86,r=TILT[i%6]*1.4;g.save();g.translate(b.x,y);g.rotate(r);g.fillStyle='rgba(50,30,30,.35)';g.fillRect(-w/2+5+up*8,-h/2+7+up*20,w,h);g.fillStyle='#fbf4e0';g.fillRect(-w/2,-h/2,w,h);const im=pic(it.card),m=w*.045;if(im.complete&&im.naturalWidth){const S0=im.naturalWidth;g.drawImage(im,0,S0*.1,S0,S0*.84,-w/2+m,-h/2+m,w-2*m,h-2*m);g.globalCompositeOperation='soft-light';g.fillStyle='rgba(255,236,196,.42)';g.fillRect(-w/2+m,-h/2+m,w-2*m,h-2*m)}g.restore();it.w=w;it.h=h}
  it.x=b.x;it.y=y;const r=(phone?12.5:22)*(1+up*.12),q=(phone?11:18)*(1+up*.12),lx=b.x-Math.min(it.w/2,b.w*.47)+r*.62,ly=y-Math.min(it.h/2,b.h*.48)+r*.2
  dial(g,lx,ly,r,M.price[it.card],{off:!can})
  const [p,k]=BON(it.card);let x=b.x+Math.min(it.w/2,b.w*.47)-q*.6;const yb=y+Math.min(it.h/2,b.h*.5)-q*.25;if(k){nut(g,x,yb,q,k);x-=q*2.25}if(p)blade(g,x,yb,q,p)}
function press(g,b,on,kind){const {x,y,r}=b;g.save();g.translate(x,y);g.fillStyle='rgba(40,26,20,.35)';g.beginPath();g.ellipse(4,r*.24,r*1.1,r*1.06,0,0,TAU);g.fill();let q=g.createLinearGradient(-r,-r,r,r);['#dfe6da','#8fa096','#4a5a55'].forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q;g.beginPath();g.arc(0,0,r*1.08,0,TAU);g.fill();g.strokeStyle='#26312f';g.lineWidth=r*.04;g.stroke()
  for(let i=0;i<6;i++){const a=i*TAU/6+.5;g.fillStyle='#2f3b39';g.beginPath();g.arc(Math.cos(a)*r*.95,Math.sin(a)*r*.95,r*.05,0,TAU);g.fill()}
  const d=b.down?r*.02:-r*.09,cols=kind=='end'?(on?['#58a07b','#2c7453','#134732']:['#a9aa9d','#868879','#5c5e53']):on?['#fbf1d6','#e2d2a6','#a8925f']:['#cfcabb','#b5b0a1','#8b8778'];g.fillStyle=cols[2];g.beginPath();g.arc(0,r*.05,r*.82,0,TAU);g.fill();q=g.createRadialGradient(-r*.25,-r*.35+d,r*.05,0,d,r*.85);cols.forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q;g.beginPath();g.arc(0,d,r*.8,0,TAU);g.fill()
  g.translate(0,d);g.scale(r/40,r/40);g.strokeStyle=kind=='end'?'#fff6de':'#2b2a22';g.lineWidth=6;g.lineCap='butt';g.lineJoin='miter';g.beginPath();if(kind=='end'){g.moveTo(-17,0);g.lineTo(5,0);g.moveTo(-4,-11);g.lineTo(7,0);g.lineTo(-4,11);g.moveTo(15,-14);g.lineTo(15,14)}else{g.moveTo(-14,-6);g.lineTo(4,-6);g.arc(4,4,10,-Math.PI/2,Math.PI/2);g.lineTo(-6,14);g.moveTo(-6,-15);g.lineTo(-15,-6);g.lineTo(-6,3)}g.stroke();g.restore()}

// ───────────────────────────── sparks, bolts, the blow
function spray(x,y,n,k=1,up=-1.2){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(60+Math.random()*330)*k*(phone?.5:1);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8+up*110*k,l:.35+Math.random()*.55,t:0,w:1+Math.random()*2})}}
function runSparks(g,dt){sparks=sparks.filter(s=>(s.t+=dt)<s.l);for(const s of sparks){s.vy+=620*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;const f=1-s.t/s.l;g.strokeStyle=f>.66?'#fffbe6':f>.33?'#ffc04a':'#e4571d';g.lineWidth=s.w*f*(phone?.7:1.25);g.lineCap='round';g.beginPath();g.moveTo(s.x,s.y);g.lineTo(s.x-s.vx*.035,s.y-s.vy*.035);g.stroke()}}
// the blast is painted with the same brush as the hall: once, then kept
let blastC=null,blastK=''
function blast(at){const key=[at.x|0,at.y|0,W|0].join();if(blastK==key)return blastC;blastK=key
  const u=phone?.46:1,w=Math.ceil(W),h=Math.ceil(L.bench),b=sheetOf(w,h),g=b.getContext('2d',{willReadFrequently:true}),R=rng(12),{x,y}=at,wedge=(a,s,l,c,sq=.86)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-Math.cos(a)*10,y);for(let i=0;i<=6;i++){const q=a-s+i/6*2*s,d=l*(.86+R()*.24);g.lineTo(x+Math.cos(q)*d,y+Math.sin(q)*d*sq)}g.fill()}
  for(let i=0;i<13;i++){const a=i/13*TAU+R()*.22,l=(560+R()*620)*u;wedge(a,.035+R()*.06,l,['rgba(255,247,222,.62)','rgba(196,72,40,.52)','rgba(255,246,220,.5)','rgba(196,92,134,.46)'][i%4])}
  const puff=(px,py,r,c)=>{for(let i=0;i<11;i++){const a=R()*TAU,d=r*R()*.75;g.fillStyle=c[i%c.length];g.beginPath();g.ellipse(px+Math.cos(a)*d,py+Math.sin(a)*d*.8,r*(.28+R()*.34),r*(.24+R()*.28),R(),0,TAU);g.fill()}}
  for(const [dx,dy,r] of[[-190,-70,120],[-70,-190,120],[80,-170,92],[-250,60,96],[-60,110,104],[-150,-190,90],[110,70,64]])puff(x+dx*u,y+dy*u,r*u,['rgba(72,58,70,.95)','rgba(98,78,84,.95)','rgba(140,112,106,.95)','rgba(196,162,140,.95)'])
  for(let i=0;i<22;i++){const a=Math.PI+(R()-.5)*3.5+(i%5==0?Math.PI:0),l=(150+R()*165)*u;wedge(a,.07+R()*.08,l,i%2?'#b8361a':'#d9551f')}
  for(let i=0;i<20;i++){const a=Math.PI+(R()-.5)*4.4,l=(95+R()*125)*u;wedge(a,.09+R()*.08,l,i%2?'#ee8527':'#f6a636')}
  for(let i=0;i<16;i++){const a=R()*TAU,l=(60+R()*80)*u;wedge(a,.13,l,i%2?'#ffd766':'#ffe99e')}
  const fy=y+(phone?74:168);for(let i=0;i<30;i++){const a=R()*TAU,d=(60+R()*330)*u,px=x-190*u+Math.cos(a)*d,py=fy+4*u+Math.sin(a)*d*.2;g.fillStyle=i%5?'rgba(190,52,112,.92)':'rgba(44,36,46,.8)';g.beginPath();g.ellipse(px,py,(10+R()*44)*u,(3+R()*9)*u,0,0,TAU);g.fill()}
  g.fillStyle='#fffbe9';g.beginPath();g.ellipse(x-8*u,y,58*u,48*u,0,0,TAU);g.fill()
  const out=sheetOf(w,h),dir=(px,py)=>{const d=Math.hypot(px-x,py-y);return[Math.atan2(py-y,px-x)+(d<260*u?.16:0),clamp(d/(260*u),.45,1.7)]};out.getContext('2d').globalAlpha=1
  brush(b,out,{seed:41,step:phone?4.2:9,keep:1,len:46*u,wid:12*u,hairs:4,loose:.42,lift:26,hair:20,warm:16,alpha:.86,dir,clear:1});brush(b,out,{seed:42,step:phone?3:6,keep:.8,len:24*u,wid:5*u,hairs:2,loose:.6,lift:24,hair:16,warm:16,alpha:.8,dir,clear:1})
  return blastC=out}
function weldLight(g,x,y,r,t){const f=.8+.2*Math.sin(t*47)*Math.sin(t*31);g.save();g.globalCompositeOperation='screen';let q=g.createRadialGradient(x,y,0,x,y,r*f);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.12,'rgba(226,244,255,.95)');q.addColorStop(.4,'rgba(255,214,140,.4)');q.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore();g.save();g.fillStyle='#fff';for(let i=0;i<4;i++){g.save();g.translate(x,y);g.rotate(i*Math.PI/4+t*.4);g.beginPath();g.ellipse(0,0,r*(i%2?.2:.42)*f,r*.014,0,0,TAU);g.fill();g.restore()}g.restore()}
const SHARD=[{p:[[0,0],[.40,0],[.45,.16],[.40,.30],[.31,.38],[.28,.5],[.12,.49],[0,.56]],to:[-.70,-.40,-.62],cut:[1,6]},{p:[[.40,0],[1,0],[1,.62],[.80,.60],[.64,.67],[.52,.60],[.50,.5],[.40,.30],[.45,.16]],to:[-.10,-.52,.36],cut:[2,7]},
  {p:[[0,.56],[.12,.49],[.28,.5],[.31,.38],[.40,.30],[.50,.5],[.52,.60],[.47,.78],[.5,1],[0,1]],to:[-.72,.13,-.8],cut:[0,8]},{p:[[.52,.60],[.64,.67],[.80,.60],[1,.62],[1,1],[.5,1],[.47,.78]],to:[.16,.13,.62],cut:[5,5]}]
let shardC={}
function shards(g,n,x,y,w,f,k){ // the hull goes in four pieces along its own seams, and the torn steel is still hot
  const h=cutH(n,w),z=DPR*S,key=n+f+Math.round(w);let C=shardC[key];if(!C){C=shardC[key]=SHARD.map(({p,cut})=>{const c=sheetOf(w*z,h*z),q=c.getContext('2d'),X=([a,b])=>[(f?1-a:a)*w,b*h];q.scale(z,z);q.save();q.beginPath();p.forEach((v,j)=>q[j?'lineTo':'moveTo'](...X(v)));q.closePath();q.clip();put(q,n,w/2,h/2,w,{f});q.restore()
      q.globalCompositeOperation='source-atop';q.lineJoin='round';for(const [col,lw,al] of[['#8f2208',.05,.5],['#ea5420',.026,.95],['#ffc14a',.014,1],['#fff6d2',.005,1]]){q.globalAlpha=al;q.strokeStyle=col;q.lineWidth=w*lw*2;q.beginPath();for(let j=0;j<=cut[1];j++)q[j?'lineTo':'moveTo'](...X(p[(cut[0]+j)%p.length]));q.stroke()}return c})}
  SHARD.forEach(({p,to:[dx,dy,r]},i)=>{const s=f?-1:1,cx=s*(p.reduce((a,q)=>a+q[0],0)/p.length-.5)*w,cy=(p.reduce((a,q)=>a+q[1],0)/p.length-.5)*h;g.save();g.translate(x+cx+dx*w*.66*k,y+cy+dy*h*.66*k);g.rotate(r*k*.75);g.drawImage(C[i],-cx-w/2,-cy-h/2,w,h);g.restore()})}
function bolts(g,x,y,k,t){const R=rng(77),z=phone?.45:1;for(let i=0;i<34;i++){const a=R()*TAU,d=(120+R()*230)*k*z,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.72-40*k*z+R()*20,r=(3+R()*6)*z;g.save();g.translate(px,py);g.rotate(R()*6+t*.3);g.fillStyle=['#b8477c','#57524d','#8d8472','#2f3436'][i%4];if(i%3)g.fill(hex(r));else g.fillRect(-r*1.5,-r*.4,r*3,r*.8);g.restore()}}
// chalk: anything drawn in it has not happened yet
let chalkP;function chalkInk(g){if(!chalkP){const c=sheetOf(96,96),q=c.getContext('2d'),R=rng(4);q.fillStyle='rgba(255,253,244,.62)';q.fillRect(0,0,96,96);for(let i=0;i<2600;i++){q.fillStyle=R()<.62?'rgba(255,254,248,.9)':'rgba(255,255,255,0)';const x=R()*96,y=R()*96,s=1+R()*2.2;if(R()<.3)q.clearRect(x,y,s,s*.8);else q.fillRect(x,y,s*1.6,s*.7)}chalkP=g.createPattern(c,'repeat')}return chalkP}
function chalk(g,pts,w,t,dash=true){g.save();g.strokeStyle='rgba(60,54,70,.22)';g.lineWidth=w*1.7;g.lineCap='round';g.beginPath();pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y+w*.5));if(dash){g.setLineDash([w*3.4,w*2.6]);g.lineDashOffset=-t*w*9}g.stroke();g.restore();g.save();g.strokeStyle=phone?'#fffdf4':chalkInk(g);g.lineCap='round';g.lineJoin='round';for(let k=0;k<2;k++){g.globalAlpha=k?.55:.95;g.lineWidth=w*(k?.5:1);if(dash){g.setLineDash([w*3.4,w*2.6]);g.lineDashOffset=-t*w*9}g.beginPath();pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+k*w*.6,y+k*w*.7));g.stroke()}g.restore()}
