// ───────────────────────────── machines: every one is its painting cut out, and every part another painting bolted on
const FILE={'FORGE-Δ':'forge_δ','MIRTHBOT-1':'mirthbot_1','BUZZSAW MK-III':'buzzsaw_mk_iii','Salvager-7':'salvager_7'}, fileOf=n=>FILE[n]||n.toLowerCase().replace(/[^a-z0-9]+/g,'_')
const SRC=n=>`pics/frontend/public/clankers-art/CLAN/${encodeURIComponent(fileOf(n).normalize('NFC'))}.png`
const IMG={},MASK={}
function pic(n){if(!IMG[n]){IMG[n]=new Image();IMG[n].src=SRC(n);const c=CUTS[fileOf(n)];if(c){MASK[n]=new Image();MASK[n].src='data:image/webp;base64,'+c[4]}}return IMG[n]}
// where things bolt on, in the painting's own directions (0..1 of the cut). `f` turns the part to point the same way as the machine
const BODY={
 'Ironclad Foreman':{k:1,face:-1,w:[{x:.63,y:.235,s:.80,r:.33,f:1}],a:[{x:.145,y:.515,s:.235,r:.02,f:0}],hold:.5},
 'Smelter Frame':{k:.93,face:-1,w:[{x:.40,y:.045,s:.70,r:.06,f:0},{x:.72,y:.2,s:.55,r:.1,f:0}],a:[{x:.60,y:.40,s:.22,r:0,f:0},{x:.2,y:.4,s:.2,r:0,f:0}],hold:.5},
 'Salvager-7':{k:.80,face:-1,w:[{x:.45,y:.03,s:.66,r:.1,f:0}],a:[{x:.50,y:.40,s:.2,r:0,f:0},{x:.2,y:.4,s:.2,r:0,f:0}],hold:.42},
 'Conga Constructor':{k:.76,face:1,w:[{x:.46,y:.01,s:.66,r:-.06,f:1},{x:.6,y:.2,s:.5,r:0,f:1}],a:[{x:.255,y:.40,s:.24,r:-.12,f:0}],hold:.45},
 'Magenta Buzzer':{k:.84,face:-1,w:[{x:.47,y:.02,s:.86,r:-.22,f:1}],a:[],hold:.5},
 'Joyful Walker':{k:.92,face:1,w:[{x:.5,y:.05,s:.8,r:0,f:1}],a:[{x:.16,y:.20,s:.62,r:-.16,f:0}],hold:.4},
 'Sparkbot':{k:.72,face:-1,w:[{x:.5,y:.05,s:.7,r:0,f:1}],a:[],hold:.45}}
BODY['Tungsten Walker']={k:1.04,face:-1,w:[{x:.5,y:.02,s:.75,r:.1,f:0}],a:[{x:.62,y:.3,s:.2,r:0,f:0}],hold:.5}
const cache=new Map()
function sprite(n,wpx){ // the painting, cut, brought up into this room's light
  const st=Math.ceil(Math.log(Math.max(20,wpx))/Math.log(1.16)),key=n+'|'+st;let s=cache.get(key);if(s)return s;wpx=1.16**st
  const im=pic(n),m=MASK[n],[x,y,w,h]=CUTS[fileOf(n)];if(!im.complete||!im.naturalWidth||!m.complete)return null
  const k=Math.min(wpx/w,1.15),cw=Math.ceil(w*k),ch=Math.ceil(h*k),pad=4,c=sheetOf(cw,ch),g=c.getContext('2d');g.imageSmoothingQuality='high'
  g.drawImage(im,x,y,w,h,0,0,cw,ch);g.globalCompositeOperation='lighter';g.globalAlpha=.55;g.drawImage(im,x,y,w,h,0,0,cw,ch);g.globalAlpha=1
  g.globalCompositeOperation='soft-light';let q=g.createLinearGradient(0,0,0,ch);q.addColorStop(0,'rgba(255,244,214,.75)');q.addColorStop(.5,'rgba(255,240,214,.12)');q.addColorStop(1,'rgba(70,66,104,.45)');g.fillStyle=q;g.fillRect(0,0,cw,ch)
  g.globalCompositeOperation='destination-in';g.drawImage(m,0,0,cw,ch)
  const sil=sheetOf(cw,ch),t=sil.getContext('2d');t.drawImage(m,0,0,cw,ch);t.globalCompositeOperation='source-in';t.fillStyle='#fff';t.fillRect(0,0,cw,ch)
  const tint=col=>{const z=sheetOf(cw,ch),b=z.getContext('2d');b.drawImage(sil,0,0);b.globalCompositeOperation='source-in';b.fillStyle=col;b.fillRect(0,0,cw,ch);return z}
  const out=sheetOf(cw+pad*2,ch+pad*2),o=out.getContext('2d');o.drawImage(tint('#211d24'),pad+1,pad+2);o.globalAlpha=.62;o.drawImage(tint('#fff1cb'),pad-1.2,pad-1.8);o.globalAlpha=1;o.drawImage(c,pad,pad)
  const z=sheetOf(cw/5,ch/5);z.getContext('2d').drawImage(tint('#3a3550'),0,0,z.width,z.height)
  s={c:out,sil:tint('#fffdf2'),shade:z,w:cw,h:ch,pad,k};cache.set(key,s);return s}
function put(g,n,x,y,w,o={}){ // draws the cut centred at x,y, w wide
  const s=sprite(n,w*DPR*S*(o.sharp||1));if(!s)return;const c=CUTS[fileOf(n)],h=w*c[3]/c[2],p=s.pad*w/s.w
  g.save();g.translate(x,y);g.rotate(o.r||0);if(o.f)g.scale(-1,1);if(o.a!=null)g.globalAlpha*=o.a
  if(o.haze){g.globalAlpha*=o.haze;g.drawImage(s.sil,-w/2,-h/2,w,h)}else if(o.chalk){g.globalAlpha*=o.chalk;g.drawImage(s.sil,-w/2,-h/2,w,h)}else if(o.shade)g.drawImage(s.shade,-w/2,-h/2,w,h)
  else g.drawImage(s.c,-w/2-p,-h/2-p,w+2*p,h+2*p)
  g.restore()}
const cutH=(n,w)=>w*CUTS[fileOf(n)][3]/CUTS[fileOf(n)][2], cutW=(n,h)=>h*CUTS[fileOf(n)][2]/CUTS[fileOf(n)][3]
// a machine's own frame: feet at 0,0; flipped as a whole when it must face the other way
const flipOf=u=>u.side=='me'?BODY[u.card].face>0:BODY[u.card].face<0
function place(u){const b=BODY[u.card],h=(u.h||u.hs||L.lanes[u.lane].h)*b.k,w=cutW(u.card,h);return{w,h,flip:flipOf(u)}}
function mountAt(u,kind,i){const b=BODY[u.card],{w,h,flip}=place(u),m=(kind=='weapon'?b.w:b.a)[i]||b.a[0]||b.w[0],s=flip?-1:1;return{x:u.x+s*(m.x-.5)*w,y:u.y+(m.y-1)*h,w:m.s*w,r:s*m.r,f:!!m.f!==flip}}
function machine(g,u,t,o={}){
  const {w,h,flip}=place(u),y=u.y+(u.lift||0),x=u.x,lean=u.lean||0,breath=u.chain?0:Math.sin(t*1.3+u.x)*.5
  if(!o.noShadow){g.save();g.translate(x,u.y-(u.chain?0:h*.045));g.globalAlpha=(u.chain?.26:.5);g.transform(1,0,.42,-.36,0,0);put(g,u.card,0,-h/2+(u.chain?h*.1:0),w,{shade:1,f:flip});g.restore()
    if(!u.chain){g.save();g.globalAlpha=.34;const q=g.createRadialGradient(x,0,0,x,0,w*.5);g.translate(0,u.y-h*.075);g.scale(1,.2);q.addColorStop(0,'#2b2738');q.addColorStop(1,'rgba(43,39,56,0)');g.fillStyle=q;g.fillRect(x-w*.6,-w*.5,w*1.2,w);g.restore()}}
  g.save();g.translate(x,y);g.rotate(lean+(u.chain?Math.sin(t*1.1)*.012:0));g.translate(-x,-y)
  if(o.halo)for(const [dx,dy] of[[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,-2]])put(g,u.card,x+dx*o.halo,y-h/2+dy*o.halo,w,{chalk:.9,f:flip})
  const parts=u.parts.map((p,i)=>({p,m:mountAt({...u,y},CARDS[p.card].kind,p.at)}))
  put(g,u.card,x,y-h/2+breath,w,{f:flip})
  for(const {p,m} of parts){put(g,p.card,m.x+3,m.y+5+breath,m.w,{shade:1,f:m.f,r:m.r,a:.6});put(g,p.card,m.x,m.y+breath,m.w,{f:m.f,r:m.r})}
  g.restore()
  if(u.tired){g.save();g.globalAlpha=.3;put(g,u.card,x,y-h/2,w,{shade:1,f:flip});g.restore()}
}
const BON=n=>{const c=CARDS[n];return[c.p,c.i]}
function partTags(g,u,o={}){const r=phone?8.6:14.5;for(const p of u.parts){const m=mountAt(u,CARDS[p.card].kind,p.at),[a,b]=BON(p.card),y=m.y+(CARDS[p.card].kind=='weapon'?-m.w*.02:0);let x=m.x-(a&&b?r*1.15:0);if(a){blade(g,x,y,r,a);x+=r*2.3}if(b)nut(g,x,y,r,b)}}
// ── chains and the crane
function chain(g,x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),k=phone?.55:1,step=8.4*k,n=Math.max(1,Math.floor(d/step)),a=Math.atan2(y1-y0,x1-x0);for(let i=0;i<n;i++){const t=(i+.5)/n;g.save();g.translate(mix(x0,x1,t),mix(y0,y1,t));g.rotate(a);g.beginPath();g.ellipse(0,0,step*.68,i%2?1.2*k:3.1*k,0,0,TAU);g.lineWidth=2.9*k;g.strokeStyle='#23292c';g.stroke();g.lineWidth=1*k;g.strokeStyle='#a9b4ac';g.stroke();g.restore()}}
function trolley(g,x){const [a,b]=L.girder,h=b-a,w=h*2.2;g.save();g.translate(x,b);g.fillStyle='#2c3638';for(const s of[-1,1]){g.beginPath();g.arc(s*w*.34,-h*1.02,h*.2,0,TAU);g.fill()}g.fillStyle='#c64a22';g.strokeStyle='#3b150a';g.lineWidth=h*.06;g.beginPath();g.roundRect(-w/2,-h*.98,w,h*1.22,h*.12);g.fill();g.stroke();g.save();g.clip();g.fillStyle='#f1c13f';for(let i=-4;i<5;i++){g.beginPath();g.moveTo(i*h*.5,h*.26);g.lineTo(i*h*.5+h*.25,h*.26);g.lineTo(i*h*.5+h*.48,-h*.06);g.lineTo(i*h*.5+h*.23,-h*.06);g.fill()}g.restore();g.fillStyle='rgba(255,236,206,.5)';g.fillRect(-w*.44,-h*.88,w*.88,h*.08);g.fillStyle='#20282a';g.beginPath();g.arc(0,-h*.42,h*.2,0,TAU);g.fill();g.restore()}
function hook(g,x,y,k=1){g.save();g.translate(x,y);g.scale(k,k);g.lineCap='round';for(const [c,w] of[['#1f2527',9],['#d2a02a',5.4],['rgba(255,240,196,.7)',1.4]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,-13);g.lineTo(0,-2);g.arc(0,8,10,-Math.PI/2,Math.PI*.86);g.stroke()}g.restore()}
// ── the shop's face: whose hands are on the crane
const EYE={o:g=>{g.beginPath();g.ellipse(0,0,5,6,0,0,TAU);g.stroke()},'^':g=>{g.beginPath();g.moveTo(-6,3);g.lineTo(0,-5);g.lineTo(6,3);g.stroke()},O:g=>{g.beginPath();g.arc(0,-1,8,0,TAU);g.stroke();g.beginPath();g.arc(0,-1,1.2,0,TAU);g.stroke()},x:g=>{g.beginPath();g.moveTo(-5,-5);g.lineTo(5,5);g.moveTo(5,-5);g.lineTo(-5,5);g.stroke()},'>':g=>{g.beginPath();g.moveTo(-4,-6);g.lineTo(5,0);g.lineTo(-4,6);g.stroke()},'<':g=>{g.beginPath();g.moveTo(4,-6);g.lineTo(-5,0);g.lineTo(4,6);g.stroke()}}
function plate(g,face,side,flip=1){const {x,y,w}=L.face,h=w*.42,top=L.girder[1];chain(g,x-w*.36,top,x-w*.36,y-h/2);chain(g,x+w*.36,top,x+w*.36,y-h/2)
  g.save();g.translate(x,y);g.scale(1,flip);g.fillStyle='rgba(30,30,40,.25)';g.fillRect(-w/2+4,-h/2+5,w,h);const c=CORES[side=='me'?'forge':'mirth'];g.fillStyle=c.deep;g.beginPath();g.roundRect(-w/2,-h/2,w,h,w*.03);g.fill();g.lineWidth=w*.018;g.strokeStyle='#fff1d4';g.beginPath();g.roundRect(-w/2+w*.035,-h/2+w*.035,w*.93,h-w*.07,w*.02);g.stroke()
  for(const s of[-1,1])for(const v of[-1,1]){g.fillStyle='#e9d7a8';g.beginPath();g.arc(s*(w/2-w*.07),v*(h/2-w*.07),w*.012,0,TAU);g.fill()}
  g.scale(w/118,w/118);g.strokeStyle='#fff6e2';g.lineWidth=4.4;g.lineCap='square';g.lineJoin='miter';for(const s of[-1,1]){g.beginPath();g.moveTo(s*32,-14);g.lineTo(s*41,-14);g.lineTo(s*41,14);g.lineTo(s*32,14);g.stroke();g.save();g.translate(s*17,-1);EYE[face[s<0?0:2]](g);g.restore()}g.beginPath();g.moveTo(-6,9);g.lineTo(6,9);g.stroke();g.restore()}
