exec(open('/tmp/ck/edit1.py').read().split("ed('room.js',")[0])
t=open('play.js').read(); a=t.index("function shards("); b=t.index("function bolts(")
t=t[:a]+'''const SHARD=[{p:[[0,0],[.40,0],[.45,.16],[.40,.30],[.31,.38],[.28,.5],[.12,.49],[0,.56]],to:[-.70,-.40,-.62],cut:[1,6]},{p:[[.40,0],[1,0],[1,.62],[.80,.60],[.64,.67],[.52,.60],[.50,.5],[.40,.30],[.45,.16]],to:[-.10,-.52,.36],cut:[2,7]},
  {p:[[0,.56],[.12,.49],[.28,.5],[.31,.38],[.40,.30],[.50,.5],[.52,.60],[.47,.78],[.5,1],[0,1]],to:[-.72,.13,-.8],cut:[0,8]},{p:[[.52,.60],[.64,.67],[.80,.60],[1,.62],[1,1],[.5,1],[.47,.78]],to:[.16,.13,.62],cut:[5,5]}]
let shardC={}
function shards(g,n,x,y,w,f,k){ // the hull goes in four pieces along its own seams, and the torn steel is still hot
  const h=cutH(n,w),z=DPR*S,key=n+f+Math.round(w);let C=shardC[key];if(!C){C=shardC[key]=SHARD.map(({p,cut})=>{const c=sheetOf(w*z,h*z),q=c.getContext('2d'),X=([a,b])=>[(f?1-a:a)*w,b*h];q.scale(z,z);q.save();q.beginPath();p.forEach((v,j)=>q[j?'lineTo':'moveTo'](...X(v)));q.closePath();q.clip();put(q,n,w/2,h/2,w,{f});q.restore()
      q.globalCompositeOperation='source-atop';q.lineJoin='round';for(const [col,lw,al] of[['#8f2208',.05,.5],['#ea5420',.026,.95],['#ffc14a',.014,1],['#fff6d2',.005,1]]){q.globalAlpha=al;q.strokeStyle=col;q.lineWidth=w*lw*2;q.beginPath();for(let j=0;j<=cut[1];j++)q[j?'lineTo':'moveTo'](...X(p[(cut[0]+j)%p.length]));q.stroke()}return c})}
  SHARD.forEach(({p,to:[dx,dy,r]},i)=>{const s=f?-1:1,cx=s*(p.reduce((a,q)=>a+q[0],0)/p.length-.5)*w,cy=(p.reduce((a,q)=>a+q[1],0)/p.length-.5)*h;g.save();g.translate(x+cx+dx*w*.66*k,y+cy+dy*h*.66*k);g.rotate(r*k*.75);g.drawImage(C[i],-cx-w/2,-cy-h/2,w,h);g.restore()})}
'''+t[b:]
a=t.index("function star("); b=t.index("function weldLight(")
t=t[:a]+'''// the blast is painted with the same brush as the hall: once, then kept
let blastC=null,blastK=''
function blast(at){const key=[at.x|0,at.y|0,W|0].join();if(blastK==key)return blastC;blastK=key
  const u=phone?.46:1,w=Math.ceil(W),h=Math.ceil(L.bench),b=sheetOf(w,h),g=b.getContext('2d',{willReadFrequently:true}),R=rng(12),{x,y}=at,wedge=(a,s,l,c,sq=.86)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-Math.cos(a)*10,y);for(let i=0;i<=6;i++){const q=a-s+i/6*2*s,d=l*(.86+R()*.24);g.lineTo(x+Math.cos(q)*d,y+Math.sin(q)*d*sq)}g.fill()}
  for(let i=0;i<13;i++){const a=i/13*TAU+R()*.22,l=(560+R()*620)*u;wedge(a,.035+R()*.06,l,['rgba(255,247,222,.62)','rgba(196,72,40,.52)','rgba(255,246,220,.5)','rgba(196,92,134,.46)'][i%4])}
  const puff=(px,py,r,c)=>{for(let i=0;i<11;i++){const a=R()*TAU,d=r*R()*.75;g.fillStyle=c[i%c.length];g.beginPath();g.ellipse(px+Math.cos(a)*d,py+Math.sin(a)*d*.8,r*(.28+R()*.34),r*(.24+R()*.28),R(),0,TAU);g.fill()}}
  for(const [dx,dy,r] of[[-190,-70,120],[-70,-190,120],[80,-170,92],[-250,60,96],[-60,110,104],[-150,-190,90],[110,70,64]])puff(x+dx*u,y+dy*u,r*u,['rgba(72,58,70,.95)','rgba(98,78,84,.95)','rgba(140,112,106,.95)','rgba(196,162,140,.95)'])
  for(let i=0;i<22;i++){const a=Math.PI+(R()-.5)*3.5+(i%5==0?Math.PI:0),l=(150+R()*165)*u;wedge(a,.07+R()*.08,l,i%2?'#b8361a':'#d9551f')}
  for(let i=0;i<20;i++){const a=Math.PI+(R()-.5)*4.4,l=(95+R()*125)*u;wedge(a,.09+R()*.08,l,i%2?'#ee8527':'#f6a636')}
  for(let i=0;i<16;i++){const a=R()*TAU,l=(60+R()*80)*u;wedge(a,.13,l,i%2?'#ffd766':'#ffe99e')}
  g.fillStyle='#fffbe9';g.beginPath();g.ellipse(x-8*u,y,58*u,48*u,0,0,TAU);g.fill()
  const out=sheetOf(w,h),dir=(px,py)=>{const d=Math.hypot(px-x,py-y);return[Math.atan2(py-y,px-x)+(d<260*u?.16:0),clamp(d/(260*u),.45,1.7)]};out.getContext('2d').globalAlpha=1
  brush(b,out,{seed:41,step:phone?4.2:9,keep:1,len:46*u,wid:12*u,hairs:4,loose:.42,lift:26,hair:20,warm:16,alpha:.86,dir,clear:1});brush(b,out,{seed:42,step:phone?3:6,keep:.8,len:24*u,wid:5*u,hairs:2,loose:.6,lift:24,hair:16,warm:16,alpha:.8,dir,clear:1})
  return blastC=out}
'''+t[b:]
t=t.replace("['#c84a86','#4d4a46','#8d8472','#2f3436'][i%4]","['#b8477c','#57524d','#8d8472','#2f3436'][i%4]")
open('play.js','w').write(t)
ed('room.js',
("w=w".replace("w=w","    // a brush does not carry colour"),"    const al=o.clear?d[p+3]/255:1;if(al<.12)continue\n    // a brush does not carry colour"),
("${d[p+2]+j-warm|0},${o.alpha})`","${d[p+2]+j-warm|0},${o.alpha*al})`"))
t=open('main.js').read()
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:90]); t=t.replace(a,b)
a=t.index("function rays("); b=t.index("function broken("); t=t[:a]+'''function blasted(g,b){const {x,y}=b.at,s=.35+.65*Math.min(1,b.k*1.25);g.save();g.translate(x,y);g.scale(s,s);g.translate(-x,-y);g.globalAlpha=Math.min(1,b.k*3);g.drawImage(blast(b.at),0,0,Math.ceil(W),Math.ceil(L.bench));g.restore()}
'''+t[b:]
r("  if(blow&&blow.k>0)rays(g,blow,t)\n","  if(blow&&blow.k>0)blasted(g,blow)\n")
r("  star(g,x,y,(phone?92:215)*(.5+.5*Math.min(1,k*1.5)),3,['#c8391b','#f08a2c','#ffd76a','#fffbe8']);bolts(g,x-60*z,y+10*z,k,t)","  {const q=g.createRadialGradient(x,y,0,x,y,200*z);q.addColorStop(0,'rgba(255,252,236,1)');q.addColorStop(.2,'rgba(255,226,140,.8)');q.addColorStop(.6,'rgba(255,150,60,.22)');q.addColorStop(1,'rgba(255,130,50,0)');g.save();g.globalCompositeOperation='screen';g.fillStyle=q;g.fillRect(x-220*z,y-220*z,440*z,440*z);g.restore()}bolts(g,x-60*z,y+10*z,k,t)")
r("{z:phone?1.10:1.17,r:phone?-.03:-.042}","{z:phone?1.05:1.085,r:phone?-.022:-.036}")
r("f=clamp((cam.z-1)/.15)","f=clamp((cam.z-1)/.07)")
# plinths
r("  standing(g,'FORGE-Δ',L.core[0]);standing(g,'MIRTHBOT-1',L.core[1])","  plinth(g,L.core[0],'forge','FORGE-Δ');standing(g,'FORGE-Δ',L.core[0]);plinth(g,L.core[1],'mirth','MIRTHBOT-1');standing(g,'MIRTHBOT-1',L.core[1])\n  plinth(g,L.core[0],'forge','FORGE-Δ',1);plinth(g,L.core[1],'mirth','MIRTHBOT-1',1)")
r("const attackOn=","""function plinth(g,b,who,n,lip){ // the box each AI stands in, cables and all
  const c=CORES[who],w=cutW(n,b.h)*1.0,h=b.h*.20,d=h*.52,y=b.y-b.h*.03,x0=b.x-w/2,x1=b.x+w/2;g.save()
  if(!lip){g.fillStyle='rgba(44,38,58,.38)';g.beginPath();g.moveTo(x0+8,y+h);g.lineTo(x1,y+h);g.lineTo(x1+w*.34,y+h*1.95);g.lineTo(x0+w*.34,y+h*1.95);g.fill();g.fillStyle='#2b2f30';g.beginPath();g.moveTo(x0,y);g.lineTo(x0+d*.5,y-d);g.lineTo(x1-d*.5,y-d);g.lineTo(x1,y);g.fill();g.restore();return}
  const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,c.wash);q.addColorStop(1,c.deep);g.fillStyle=q;g.strokeStyle='#241a1c';g.lineWidth=phone?1.2:2.4;g.beginPath();g.rect(x0,y-h*.12,w,h*1.12);g.fill();g.save();g.clip();g.fillStyle='rgba(30,22,26,.72)';const s=h*.52;for(let i=-1;i<w/s+1;i+=2){g.beginPath();g.moveTo(x0+i*s,y+h);g.lineTo(x0+i*s+s,y+h);g.lineTo(x0+i*s+s*1.5,y+h*.62);g.lineTo(x0+i*s+s*.5,y+h*.62);g.fill()}g.fillStyle='rgba(255,240,212,.5)';g.fillRect(x0,y-h*.12,w,h*.07);g.restore();g.stroke();for(const e of[.05,.95]){g.fillStyle='#e6d9b8';g.beginPath();g.arc(x0+w*e,y+h*.2,h*.07,0,TAU);g.fill();g.lineWidth=1;g.stroke()}g.restore()}
// what the other shop has done this turn, hung on the girder in order: the last one is happening
function tags(g,t){if(M.seat!='op')return;const n=phase=='attack'?3:2,y=L.girder[1],k=phone?.5:1,x0=L.mid-(phone?74:372),dx=(phone?0:0)+66*k;for(let i=0;i<n;i++){const last=i==n-1,w=(last?66:54)*k,x=x0+i*dx*1.02,yy=y+(last?62:50)*k+w*.1;g.save();g.strokeStyle='#4a3a22';g.lineWidth=1.6*k;g.beginPath();g.moveTo(x,y);g.lineTo(x,yy-w*.5);g.stroke();g.translate(x,yy);g.rotate((i%2?1:-1)*.03+Math.sin(t*1.1+i)*.012);g.fillStyle='rgba(30,26,40,.28)';g.fillRect(-w/2+3*k,-w/2+5*k,w,w);g.fillStyle=last?'#fff8e6':'#d9cfb6';g.fillRect(-w/2,-w/2,w,w);g.lineWidth=(last?3:1.4)*k;g.strokeStyle=last?'#9c3a6d':'#7c7058';g.strokeRect(-w/2,-w/2,w,w);if(i==0)put(g,'Sparkbot',0,0,w*.8,{f:1});else if(i==1)put(g,'Tickle-Saw',0,0,w*.86,{});else blade(g,0,0,w*.27,M.units.filter(u=>u.go).length,{spin:t*3,flat:1});g.restore()}}
const attackOn=""")
r("  // the crane, over everything\n","  if(!phone||phase!='weld')tags(g,t)\n  // the crane, over everything\n")
r("q.addColorStop(0,`rgba(255,150,50,${f})`)","q.addColorStop(0,`rgba(255,150,50,${f*.45})`)")
r("(phone?95:230)*k*(q.now?1:1.25)","(phone?62:138)*k*(q.now?1:1.5)")
r("m.y+m.w*.12,(phone?62","m.y+m.w*.2,(phone?62")
r("s=r*1.78","s=r*(phone?1.72:1.95)"); r("z=r*.235","z=r*(phone?.25:.27)")
r("hy=h.hang.y-cutH(h.card,h.hang.w)*.5-(phone?14:30)","hy=h.hang.y-cutH(h.card,h.hang.w)*.5-(phone?16:44)")
r("g.strokeStyle='#23292c';g.lineWidth=3.4*s;g.lineCap='round';for(const k of[-.26,.26]){g.beginPath();g.moveTo(hx,hy+9*s);g.lineTo(p.x+Math.cos(p.r)*p.w*k,p.y+Math.sin(p.r)*p.w*k-H2*.38);g.stroke()}","for(const [col,lw] of[['#2a2420',6.4],['#c98f2a',3.2]]){g.strokeStyle=col;g.lineWidth=lw*s;g.lineCap='round';for(const k of[-.27,.27]){g.beginPath();g.moveTo(hx,hy+15*s);g.lineTo(p.x+Math.cos(p.r)*p.w*k,p.y+Math.sin(p.r)*p.w*k-H2*.3);g.stroke()}}")
r("{x:L.undo.x-50,y:L.bench+22,w:L.end.x-L.undo.x+118,h:172},rr=phone?14:26","{x:L.undo.x-53,y:L.bench+16,w:L.end.x-L.undo.x+118,h:157},rr=phone?14:22")
r("g.fillText('UNDO',L.undo.x,L.undo.y+L.undo.r*1.08+(phone?9.5:16));","const ly=L.end.y+L.end.r*1.08+(phone?9.5:15);g.fillText('UNDO',L.undo.x,ly);")
r("L.end.x,L.end.y+L.end.r*1.08+(phone?9.5:17))","L.end.x,ly)")
r("  dim[0]=mix(dim[0],M.seat=='op'&&phase!='attack'?1:0,.12)","  dim[0]=mix(dim[0],M.seat=='op'&&phase!='attack'?1.15:0,.12)")
open('main.js','w').write(t)
ed('hands.js',
("h.w)/2-(phone?14:30),.3)","h.w)/2-(phone?16:44),.3)"),
("held.hx=q.x;held.hy=q.y-60;","held.hx=q.x;held.hy=q.y-110;"),
("function fit(){layout();","function fit(){layout();shardC={};blastK='';"),
)
