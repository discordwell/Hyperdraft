'use strict'
const PAINT={
 forge:{wall:['#9c4a2c','#b4684a','#c08f74'],stain:['186,84,44','196,110,70'],spill:['178,72,34','120,66,42'],glow:'255,120,40',high:'#dcc7a6'},
 mirth:{wall:['#a86580','#bf8299','#c9a0ae'],stain:['196,96,136','208,136,164'],spill:['196,72,124','206,112,150'],glow:'255,110,170',high:'#e6c3c4'},
 ethos:{wall:['#2d6a70','#4a8a8c','#8bb0aa'],stain:['44,118,122','92,152,150'],spill:['30,110,118','74,150,148'],glow:'90,220,225',high:'#c6d8cf'},
 bulwark:{wall:['#3d5680','#5f7a9f','#9aabb6'],stain:['66,94,140','112,134,166'],spill:['206,150,34','62,90,136'],glow:'255,190,70',high:'#d3d3c4'}}
let ME=PAINT.forge,FOE=PAINT.forge

// ───────────────────────────── small tools
const $=s=>document.querySelector(s), TAU=Math.PI*2
const mix=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2, out3=t=>1-(1-t)**3
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)}
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function sheetOf(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
const CORES_OLD={forge:{wash:'#c4572f',deep:'#7d3018',pale:'#dba07f'},mirth:{wash:'#d873a4',deep:'#9c3a6d',pale:'#ecb3c9'}}

// ───────────────────────────── where everything stands. One world unit is one pixel at 1728 by 934.
let W,H,S,DPR,phone,L
const STRIP=()=>phone?34:30
function layout(){
  DPR=1
  if(phone){ S=1;W=390;H=800
    const b=H-204, f=b-150
    L={wall:150,bench:b,vp:[195,-120],win:[[97,40],[149,40],[201,40],[253,40]],winY:[34,112],girder:[13,27],
      lanes:[{y:150+f*.315,h:104},{y:150+f*.612,h:120},{y:150+f*.962,h:146}],
      me:[[294,2],[312,1],[258,0]],op:[[92,2],[78,1],[142,0]],
      core:[{x:346,y:166,h:112},{x:44,y:166,h:98}],coreNut:[{x:348,y:178,r:22},{x:44,y:178,r:22}],face:{x:195,y:46,w:66},hook:[196,92],
      forge:{x:268,y:166,h:92},token:[15,16.5,18.5],mid:195,
      hand:{x0:27,x1:376,y:b+59,w:104,h:56},gauge:{x:38,y:H-38,r:27},crate:{x:90,y:H-38},
      yard:[[190,398,76],[192,474,60],[196,334,56],[150,440,54],[234,440,54]],undo:{x:262,y:H-51,r:24},end:{x:335,y:H-51,r:31},opRow:{x:90,y:172,dx:25,r:10.5}} }
  else { S=1;W=1728;H=904
    const c=W/2,k=Math.min(1,W/1728),X=d=>c+d*k, w5=[-532,-266,0,266,532]
    L={wall:285,bench:728,vp:[c,-40],win:w5.map(d=>[X(d-109),218*k]),winY:[46,214],girder:[54,82],
      lanes:[{y:404,h:222*Math.min(1,k*1.04)},{y:538,h:272*Math.min(1,k*1.04)},{y:686,h:366*Math.min(1,k*1.04)}],
      me:[[X(312),2],[X(592),1],[X(104),0]],op:[[X(-318),2],[X(-590),1],[X(-126),0]],
      core:[{x:X(738),y:352,h:282},{x:X(-734),y:350,h:240}],coreNut:[{x:X(742),y:374,r:44},{x:X(-734),y:374,r:44}],face:{x:X(0),y:124,w:128},hook:[X(-20),200],
      forge:{x:X(520),y:318,h:236},token:[23,26,31],mid:c,
      hand:{x0:X(-846),x1:X(446),y:812,w:Math.min(214,1292*k/6),h:134},gauge:{x:X(536),y:797,r:55},crate:{x:X(537),y:877},yard:[[X(-36),658,184],[X(-4),494,146],[X(62),580,134],[X(-112),580,140],[X(-122),492,126]],
      undo:{x:X(680),y:806,r:35},end:{x:X(786),y:802,r:49},opRow:{x:X(-822),y:690,dx:54,r:20}} }
}

// ───────────────────────────── the hall, laid down as a drawing first and then gone over with a brush
function washes(g,only){
  g.save();g.translate(W,0);g.scale(-1,1)
  const [vx,vy]=L.vp, R=rng(11), fl=L.wall, bn=L.bench, u=phone?.42:1
  const lin=(x0,y0,x1,y1,...s)=>{const q=g.createLinearGradient(x0,y0,x1,y1);s.forEach((c,i)=>q.addColorStop(i/(s.length-1),c));return q}
  const under=bn+(phone?46:110)
  const spill=(x,y,r,c)=>{g.fillStyle=c;for(let k=0;k<9;k++){const a=R()*TAU,d=r*R()*.9;g.beginPath();g.ellipse(x+Math.cos(a)*d*1.7,y+Math.sin(a)*d*.42,r*(.12+R()*.34)*1.5,r*(.12+R()*.34)*.42,0,0,TAU);g.fill()}}
  if(only=='hall'){
  // upper wall: whitewash, warmer to the left where the furnace is, pinker to the right
  g.fillStyle=lin(0,0,W,0,ME.high,'#e7dfc9','#e9e4d2','#ebdccd',FOE.high);g.fillRect(0,0,W,fl)
  g.fillStyle=lin(0,0,0,fl,'rgba(96,110,108,.42)','rgba(96,110,108,0)');g.fillRect(0,0,W,fl*.55)
  // the lower wall is painted in the colour of whoever works there
  const dy=L.winY[1]+(phone?8:18)
  g.fillStyle=lin(0,0,L.mid,0,...ME.wall);g.fillRect(0,dy,L.mid,fl-dy)
  g.fillStyle=lin(L.mid,0,W,0,...[...FOE.wall].reverse());g.fillRect(L.mid,dy,W-L.mid,fl-dy)
  g.fillStyle='rgba(250,240,215,.75)';g.fillRect(0,dy-4*u,W,5*u)
  // windows: morning, a chimney or two in the haze
  L.win.forEach(([x,w],i)=>{const [a,b]=L.winY
    g.fillStyle='#8f9c93';g.fillRect(x-7*u,a-6*u,w+14*u,b-a+14*u)
    g.fillStyle=lin(0,a,0,b,'#e6efe9','#fbf6e2','#fffbea');g.fillRect(x,a,w,b-a)
    g.fillStyle='rgba(172,196,198,.5)'
    const base=b-(b-a)*.2
    g.fillRect(x,base,w,b-base)
    for(let k=0;k<3;k++){const cx=x+w*(.16+.3*k+R()*.1),ch=(b-a)*(.22+R()*.42),cw=w*(.035+R()*.03);g.fillRect(cx,base-ch,cw,ch);g.fillStyle='rgba(252,246,230,.8)';g.beginPath();g.ellipse(cx+w*.1,base-ch-6*u,w*.13,(b-a)*.055,-.25,0,TAU);g.fill();g.fillStyle='rgba(172,196,198,.45)'}
    if(i%2){g.beginPath();g.moveTo(x,base);for(let k=0;k<=4;k++){g.lineTo(x+w*k/4,base-(b-a)*.16);g.lineTo(x+w*k/4,base-(b-a)*.04)}g.lineTo(x+w,base);g.fill()}
  })
  // columns between them
  const cols=[];for(let i=0;i<=L.win.length;i++){const l=i?L.win[i-1][0]+L.win[i-1][1]:L.win[0][0]-(phone?10:38),r=i<L.win.length?L.win[i][0]:l+(phone?10:38);cols.push((l+r)/2)}
  L.cols=cols
  for(const x of cols){const w=(phone?5:15);g.fillStyle=lin(x-w,0,x+w,0,'#5d7873','#9db7a8','#7d9a90','#4f6863');g.fillRect(x-w,0,w*2,fl+3*u)}
  // floor: pale concrete, each half stained by its owner's paint
  g.fillStyle=lin(0,fl,0,bn,...(phone?['#d8d2bb','#d2cbb2','#c2baa2']:['#d5d1be','#c9c6b4','#b5b3a2']));g.fillRect(0,fl,W,under-fl)
  let q=g.createRadialGradient(-W*.03,bn,10,-W*.03,bn,W*.42);q.addColorStop(0,`rgba(${ME.stain[0]},.62)`);q.addColorStop(.55,`rgba(${ME.stain[1]},.26)`);q.addColorStop(1,`rgba(${ME.stain[1]},0)`);g.fillStyle=q;g.fillRect(0,fl,L.mid,under-fl)
  q=g.createRadialGradient(W*1.03,bn,10,W*1.03,bn,W*.46);q.addColorStop(0,`rgba(${FOE.stain[0]},.62)`);q.addColorStop(.55,`rgba(${FOE.stain[1]},.30)`);q.addColorStop(1,`rgba(${FOE.stain[1]},0)`);g.fillStyle=q;g.fillRect(L.mid,fl,W-L.mid,under-fl)
  // slabs
  const depth=y=>(y-vy)/(bn-vy), at=(x,y)=>vx+(x-vx)*depth(y)
  // the sun comes through the windows and lies on the floor
  const run=(phone?34:150)
  L.sun=L.win.map(([x,w])=>{const y0=mix(fl,bn,phone?.05:.045),y1=mix(fl,bn,phone?.86:.83),f=y=>{const t=(y-y0)/(y1-y0);return p=>vx+(p-vx)*(1.02+t*.62)+t*run+(phone?4:18)}
    return [[f(y0)(x+4),y0],[f(y0)(x+w-4),y0],[f(y1)(x+w-4),y1],[f(y1)(x+4),y1]]})
  for(const p of L.sun){g.save();g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip()
    g.fillStyle=lin(0,p[0][1],0,p[2][1],...(phone?['rgba(255,247,216,1)','rgba(255,243,206,.98)','rgba(255,240,200,.72)']:['rgba(255,246,214,.98)','rgba(255,242,204,.88)','rgba(255,240,200,.52)']));g.fillRect(0,fl,W,bn-fl)
    g.restore()}
  // lanes, painted on the floor and walked on for years
  const edges=[mix(fl,L.lanes[0].y,.45),mix(L.lanes[0].y,L.lanes[1].y,phone?.24:.27),mix(L.lanes[1].y,L.lanes[2].y,phone?.24:.25)]
  L.edges=edges
  // spilled paint
  ;[[.93,.62,60,`rgba(${FOE.spill[0]},.6)`],[.79,.4,34,`rgba(${FOE.spill[1]},.55)`],[.66,.78,46,`rgba(${FOE.spill[0]},.5)`],[.98,.9,80,`rgba(${FOE.spill[0]},.55)`],[.6,.3,20,`rgba(${FOE.spill[1]},.6)`]].forEach(([x,y,r,c])=>spill(W*x,mix(fl,bn,y),r*u*(phone?.8:1),c))
  ;[[.05,.7,60,`rgba(${ME.spill[0]},.6)`],[.2,.86,50,`rgba(${ME.spill[1]},.42)`],[.33,.5,26,'rgba(90,84,72,.35)'],[.12,.35,28,`rgba(${ME.spill[0]},.5)`]].forEach(([x,y,r,c])=>spill(W*x,mix(fl,bn,y),r*u*(phone?.8:1),c))
  // the crane's girder
  const [ga,gb]=L.girder;g.fillStyle=lin(0,ga,0,gb,'#f2c24a','#dfa021','#a86d12');g.fillRect(0,ga,W,gb-ga)
  }else{
  // the bench under your hands: birch, scrubbed
  const planks=phone?[0,.36,.7,1]:[0,.31,.66,1],bh=H-bn+4
  for(let k=0;k<planks.length-1;k++){const y=bn+planks[k]*bh,h=(planks[k+1]-planks[k])*bh;g.fillStyle=lin(0,y,0,y+h,['#d3b283','#cba878','#bd986a'][k],['#c9a574','#c09b69','#ab8558'][k]);g.fillRect(0,y,W,h+1)}
  g.fillStyle=lin(0,0,W,0,'rgba(190,120,70,.18)','rgba(255,238,196,.42)','rgba(255,240,205,.3)','rgba(190,120,70,.18)');g.fillRect(0,bn,W,H-bn)
  ;[[.17,.7,20,'rgba(196,78,34,.6)'],[.62,.2,16,'rgba(60,124,122,.5)'],[.8,.86,22,'rgba(216,86,148,.5)'],[.44,.9,14,'rgba(226,166,40,.6)']].forEach(([x,y,r,c])=>spill(W*x,mix(bn+14*u,H,y),r*u,c))
  // its steel edge
  const e=phone?7:13;g.fillStyle=lin(0,bn-e*.4,0,bn+e,'#8fa79c','#55706a','#2f4643');g.fillRect(0,bn-e*.4,W,e*1.4)
  }
  g.restore();if(only=='hall')L.sun=L.sun.map(p=>p.map(([x,y])=>[W-x,y]))
}
function brush(src,out,o){
  const w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h).data,g=out.getContext('2d'),R=rng(o.seed),k=out.width/w,n=Math.ceil(w/o.step)*Math.ceil(h/o.step)
  g.lineCap='butt'
  for(let i=0;i<n;i++){ if(o.keep<1&&R()>o.keep)continue
    const x=R()*w,y=R()*h,p=((y|0)*w+(x|0))*4,[ang,wd]=o.dir(x,y),a=ang+(R()-.5)*o.loose,len=o.len*(.55+R()*.8)*wd,wid=o.wid*(.6+R()*.7)*Math.sqrt(wd),nx=-Math.sin(a),ny=Math.cos(a),cx=Math.cos(a),cy=Math.sin(a),lift=(R()-.5)*o.lift,warm=(R()-.5)*o.warm
    const al=o.clear?d[p+3]/255:1;if(al<.12)continue
    // a brush does not carry colour across a hard edge: look at the far end and shorten the stroke
    const q=((clamp(y+cy*len*.5,0,h-1)|0)*w+(clamp(x+cx*len*.5,0,w-1)|0))*4,far=Math.abs(d[p]-d[q])+Math.abs(d[p+1]-d[q+1])+Math.abs(d[p+2]-d[q+2]),l=far>70?len*.35:len,bend=(R()-.5)*l*.16
    for(let b=0;b<o.hairs;b++){const t=(b+.5)/o.hairs-.5,j=lift+(R()-.5)*o.hair
      g.strokeStyle=`rgba(${d[p]+j+warm|0},${d[p+1]+j|0},${d[p+2]+j-warm|0},${o.alpha*al})`;g.lineWidth=wid/o.hairs*1.35*k
      const x0=(x+nx*t*wid-cx*l/2*(1-R()*.2))*k,y0=(y+ny*t*wid-cy*l/2*(1-R()*.2))*k,x1=(x+nx*t*wid+cx*l/2*(1-R()*.25))*k,y1=(y+ny*t*wid+cy*l/2*(1-R()*.25))*k
      g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2+nx*bend*k,(y0+y1)/2+ny*bend*k,x1,y1);g.stroke()}
  }
}
function pen(g,R,x0,y0,x1,y1,w,c){ // a line drawn by a hand, pressed harder in places
  const len=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(len/22)),nx=-(y1-y0)/len,ny=(x1-x0)/len;let j=0;g.strokeStyle=c;g.lineCap='round'
  let px=x0,py=y0;for(let i=1;i<=n;i++){j=j*.7+(R()-.5)*w*.7;const t=i/n,x=mix(x0,x1,t)+nx*j,y=mix(y0,y1,t)+ny*j;g.lineWidth=w*(.55+R()*.7);if(R()>.012){g.beginPath();g.moveTo(px,py);g.lineTo(x,y);g.stroke()}px=x;py=y}
}
let room,board
function paintRoom(){
  const base=sheetOf(W,H),b=base.getContext('2d',{willReadFrequently:true});washes(b,'hall')
  const k=phone?2:1.2;room=sheetOf(W*k,H*k);const g=room.getContext('2d');g.drawImage(base,0,0,room.width,room.height)
  const fl=L.wall,bn=L.bench,wb=L.winY[1],u=phone?.42:1
  const dir=(x,y)=>y>bn?[0,1.15]:y>fl?[(x-L.vp[0])/(phone?390:1728)*.05,.7+(y-fl)/(bn-fl)*.7]:y>wb?[Math.PI/2+.08,.7]:[-1.02,.85]
  brush(base,room,{seed:3,step:(phone?6:12.5),keep:1,len:46*u,wid:13*u,hairs:4,loose:.5,lift:20,hair:16,warm:12,alpha:.78,dir})
  g.globalAlpha=.3;g.drawImage(base,0,0,room.width,room.height);g.globalAlpha=1
  brush(base,room,{seed:9,step:(phone?4:8),keep:.85,len:21*u,wid:5.4*u,hairs:2,loose:.8,lift:22,hair:14,warm:14,alpha:.62,dir})
  {const bb=sheetOf(W,H),c=bb.getContext('2d',{willReadFrequently:true});washes(c,'bench');board=sheetOf(W*k,H*k);board.getContext('2d').drawImage(bb,0,0,board.width,board.height);const flat=()=>[0,1.2]
  brush(bb,board,{seed:13,step:(phone?6:12),keep:1,len:60*u,wid:12*u,hairs:4,loose:.12,lift:18,hair:15,warm:10,alpha:.7,dir:flat,clear:1});brush(bb,board,{seed:14,step:(phone?4:9),keep:.7,len:30*u,wid:5*u,hairs:2,loose:.2,lift:20,hair:12,warm:10,alpha:.55,dir:flat,clear:1})}
  // ink: the same confident dark line the paintings have
  g.save();g.scale(k,k);const R=rng(21),ink='rgba(38,46,50,.62)',thin='rgba(38,46,50,.4)'
  // seams of the slabs, shadows of the window bars, and the lanes, worn by years of feet
  const [vx,vy]=L.vp,depth=y=>(y-vy)/(bn-vy),at=(x,y)=>vx+(x-vx)*depth(y),seam='rgba(84,84,80,.30)'
  for(let q=-14;q<=14;q++){const x=vx+q*(phone?82:188)+(phone?41:94);pen(g,R,at(x,fl+3),fl+3,at(x,bn+(phone?40:100)),bn+(phone?40:100),1.7*u,seam)}
  ;[.02,.15,.33,.57,.86].forEach(q=>pen(g,R,0,mix(fl,bn,q),W,mix(fl,bn,q),(1+q*1.3)*u,seam))
  for(const p of L.sun){for(let q=phone?2:1;q<(phone?3:4);q++)soft(g,mix(p[0][0],p[1][0],q/4),p[0][1],mix(p[3][0],p[2][0],q/4),p[2][1],(4+q)*u);for(let q=1;q<4;q++){const s=(q/4)**1.25,y=mix(p[0][1],p[3][1],s);soft(g,mix(p[0][0],p[3][0],s),y,mix(p[1][0],p[2][0],s),y,(3+4*s)*u)}}
  function soft(g,x0,y0,x1,y1,w){g.strokeStyle='rgba(120,126,132,.20)';g.lineCap='butt';for(const m of[1.9,1.1]){g.lineWidth=w*m;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}}
  L.edges.forEach((y,i)=>{const w=(4.2+i*2.3)*(phone?.5:1);worn(0,y,W,y,w,w,'#fffaea',.82)})
  function worn(x0,y0,x1,y1,w0,w1,c,a){const ver=Math.abs(y1-y0)>Math.abs(x1-x0),N=13,len=Math.hypot(x1-x0,y1-y0);g.strokeStyle=c;g.lineCap='round';for(let h=0;h<N;h++){const o=h/(N-1)-.5;let p=-R()*.05;while(p<1){const q=Math.min(1,p+(90+R()*330)*u/len),e=Math.abs(o)>.36?.55:1;if(R()<.93*e+.05){g.globalAlpha=a*(.62+R()*.38);const f=s=>{const v=clamp(s),j=o*mix(w0,w1,v)+(R()-.5)*1.1*u;return[mix(x0,x1,v)+(ver?j:0),mix(y0,y1,v)+(ver?0:j)]};g.lineWidth=mix(w0,w1,(p+q)/2)/N*1.75;g.beginPath();g.moveTo(...f(p));g.lineTo(...f((p+q)/2));g.lineTo(...f(q));g.stroke()}p=q+R()*R()*36*u/len}}g.globalAlpha=1}
  // the middle of the hall: two yellow lines
  const fl2=bn+(phone?40:100);for(const s of[-1,1]){const d=(phone?4.6:12.5),w=(phone?4.6:13);worn(vx+s*d*depth(fl+2),fl+2,vx+s*d*depth(fl2),fl2,w*depth(fl+2),w*depth(fl2),'#dd9b16',.95)}
  L.win.forEach(([x,w])=>{const [a,c]=L.winY,p='rgba(98,116,114,.7)'
    const gl=g.createRadialGradient(x+w/2,(a+c)/2,0,x+w/2,(a+c)/2,w*.95);gl.addColorStop(0,'rgba(255,248,222,.75)');gl.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=gl;g.fillRect(x-w*.5,0,w*2,fl)
    for(let i=1;i<4;i++)pen(g,R,x+w*i/4,a,x+w*i/4,c,(i==2?3.2:1.9)*u,p)
    for(let i=1;i<4;i++)pen(g,R,x,a+(c-a)*i/4,x+w,a+(c-a)*i/4,(i==2?3.2:1.9)*u,p)
    const fr='rgba(74,96,94,.72)';pen(g,R,x-3*u,a-2*u,x+w+3*u,a-2*u,2.6*u,fr);pen(g,R,x-3*u,a,x-3*u,c+3*u,2.4*u,fr);pen(g,R,x+w+3*u,a,x+w+3*u,c+3*u,2.4*u,fr);pen(g,R,x-9*u,c+5*u,x+w+9*u,c+5*u,4.4*u,'rgba(84,104,100,.85)')
    pen(g,R,x-9*u,c+9*u,x+w+9*u,c+9*u,2*u,'rgba(255,248,226,.7)')})
  for(const x of L.cols){const w=phone?5:15;pen(g,R,x-w,L.girder[1],x-w,fl,2.6*u,ink);pen(g,R,x+w,L.girder[1],x+w,fl,2.6*u,ink);pen(g,R,x-w*.35,L.girder[1],x-w*.35,fl,1.4*u,thin)
    for(let y=L.girder[1]+14*u;y<fl;y+=17*u)for(const s of[-.68,.68]){g.fillStyle='rgba(36,48,48,.65)';g.beginPath();g.arc(x+w*s,y,1.9*u,0,TAU);g.fill();g.fillStyle='rgba(235,245,230,.5)';g.beginPath();g.arc(x+w*s-.6*u,y-.7*u,.8*u,0,TAU);g.fill()}}
  pen(g,R,0,fl,W,fl,3*u,'rgba(52,44,40,.6)');pen(g,R,0,fl-(phone?5:13),W,fl-(phone?5:13),1.6*u,thin)
  // girder: chords, lattice, rivets
  const [ga,gb]=L.girder,gh=gb-ga,st=phone?15:37
  g.fillStyle='rgba(70,42,8,.16)';g.fillRect(0,gb,W,6*u)
  for(let x=-st;x<W+st;x+=st){const up=Math.round(x/st)%2;pen(g,R,x,up?ga+gh*.22:gb-gh*.22,x+st,up?gb-gh*.22:ga+gh*.22,3.4*u,'rgba(88,52,8,.72)')}
  for(const [y,w,c] of[[ga,3,'rgba(60,38,10,.8)'],[ga+gh*.24,1.6,'rgba(70,42,8,.6)'],[gb-gh*.24,1.6,'rgba(70,42,8,.6)'],[gb,3.6,'rgba(50,30,8,.9)']])pen(g,R,0,y,W,y,w*u,c)
  pen(g,R,0,ga+2.6*u,W,ga+2.6*u,1.6*u,'rgba(255,236,170,.85)')
  for(let x=6;x<W;x+=st/2)for(const y of[ga+gh*.12,gb-gh*.12]){g.fillStyle='rgba(70,40,6,.7)';g.beginPath();g.arc(x,y,1.5*u,0,TAU);g.fill()}
  {const hall=g;{const g=board.getContext('2d');g.save();g.scale(k,k)
  // the bench: three boards, their grain and their gaps
  const bh=H-bn+4;for(let q=0;q<(phone?60:150);q++){const y=bn+R()*(H-bn),x=R()*W;g.strokeStyle=`rgba(96,58,26,${.06+R()*.13})`;g.lineWidth=(.8+R()*1.5)*u;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+80*u,y+(R()-.5)*8*u,x+160*u,y+(R()-.5)*8*u,x+(260+R()*320)*u,y+(R()-.5)*7*u);g.stroke()}
  for(const q of phone?[.36,.7]:[.33,.68]){pen(g,R,0,bn+q*bh,W,bn+q*bh,2.6*u,'rgba(52,30,14,.62)');pen(g,R,0,bn+q*bh+2.4*u,W,bn+q*bh+2.4*u,1.1*u,'rgba(255,238,200,.45)')}
  // the edge of the bench and its bolts
  const e=phone?7:13;pen(g,R,0,bn-e*.4,W,bn-e*.4,1.8*u,'rgba(214,232,214,.75)');pen(g,R,0,bn+e,W,bn+e,3*u,'rgba(46,28,14,.7)')
  g.fillStyle='rgba(60,36,14,.2)';g.fillRect(0,bn+e,W,5*u)
  for(let x=(phone?20:46);x<W;x+=(phone?70:172)){g.fillStyle='#22302e';g.beginPath();g.arc(x,bn+e*.32,3.4*u,0,TAU);g.fill();g.strokeStyle='rgba(200,220,205,.6)';g.lineWidth=1.1*u;g.beginPath();g.arc(x,bn+e*.32,3.4*u,3.4,5.4);g.stroke()}
  g.globalCompositeOperation='source-atop';const v=g.createLinearGradient(0,0,W,0);v.addColorStop(0,'rgba(92,60,72,.34)');v.addColorStop(.3,'rgba(92,60,72,0)');v.addColorStop(.75,'rgba(92,50,40,0)');v.addColorStop(1,'rgba(92,50,40,.3)');g.fillStyle=v;g.fillRect(0,bn-8,W,H)
  g.restore()}}
  // furnace light and pink light creep in from the two ends
  for(const [x,c] of[[W,ME.glow],[0,FOE.glow]]){const q=g.createRadialGradient(x,fl*.9,0,x,fl*.9,phone?120:360);q.addColorStop(0,`rgba(${c},.34)`);q.addColorStop(1,`rgba(${c},0)`);g.globalCompositeOperation='soft-light';g.fillStyle=q;g.fillRect(0,0,W,bn);g.globalCompositeOperation='source-over'}
  // the edges of the picture go down a little, so that the middle of the hall is the lightest thing
  g.globalCompositeOperation='multiply';let v=g.createRadialGradient(L.mid,mix(fl,bn,.38),W*.2,L.mid,mix(fl,bn,.38),W*(phone?1.15:.66));v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(1,'rgba(176,164,176,1)');g.fillStyle=v;g.fillRect(0,0,W,H)
  g.restore()
}
