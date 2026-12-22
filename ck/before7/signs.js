// ───────────────────────────── numbers: a stencil cut for this shop, 6 wide and 10 high, with the bridges left in
const CUT={0:['M2.6 1Q1 1 1 2.8V7.2Q1 9 2.6 9','M3.4 1Q5 1 5 2.8V7.2Q5 9 3.4 9'],1:['M1.1 3.3 3.3 1.2','M3.6.4V9.6'],
2:['M1 3.3V2.8Q1 1 2.8 1H3.2Q5 1 5 2.8V3.5Q5 4.5 4.2 5.4L1.6 8','M.6 9H5.5'],3:['M1 2.8Q1 1 2.8 1H3.2Q5 1 5 2.8V3.1Q5 4.7 3.5 4.9','M2.1 5H3.4Q5 5.2 5 6.9V7.2Q5 9 3.2 9H2.8Q1 9 1 7.2'],
4:['M3.5.6 1 6.4H5.8','M4.3 3.6V5.4','M4.3 7.4V9.6'],5:['M5.3 1H1.3V4.4','M1.3 4.9Q2.1 4.3 3 4.3 5 4.3 5 6.4V7Q5 9 3.1 9H2.8Q1 9 1 7.3'],
6:['M4.9 2.6Q4.8 1 3.1 1 1 1 1 3V7.1Q1 9 2.6 9','M3.4 9Q5 9 5 7.1V6.4Q5 4.5 3.2 4.5H2.1'],7:['M.7 1H5.6','M4.9 2.1 2.4 9.6'],
8:['M2.6 1Q1.2 1 1.2 2.6V3.2Q1.2 4.8 2.6 4.9','M3.4 1Q4.8 1 4.8 2.6V3.2Q4.8 4.8 3.4 4.9','M2.6 5Q1 5.1 1 6.8V7.2Q1 9 2.6 9','M3.4 5Q5 5.1 5 6.8V7.2Q5 9 3.4 9'],
9:['M1.1 7.4Q1.2 9 2.9 9 5 9 5 7V2.9Q5 1 3.4 1','M2.6 1Q1 1 1 2.9V3.6Q1 5.5 2.8 5.5H3.9'],'+':['M.9 5H5.1','M3 2.9V7.1'],'-':['M1 5H5'],'x':['M1.2 3.2 4.8 6.8','M4.8 3.2 1.2 6.8']}
for(const k in CUT)CUT[k]=CUT[k].map(p=>new Path2D(p))
const ADV={1:4.9,'+':5.6,'-':5.6}
function num(g,s,x,y,h,col,heavy=1.95){s=String(s);const k=h/10,w=[...s].reduce((a,c)=>a+(ADV[c]||6.4),0)-.5
  g.save();g.translate(x-w*k/2,y-h/2);g.scale(k,k);g.lineWidth=heavy;g.lineCap='butt';g.lineJoin='miter';g.strokeStyle=col;for(const c of s){for(const p of CUT[c]||[])g.stroke(p);g.translate(ADV[c]||6.4,0)}g.restore()}

// ───────────────────────────── the four signs, one form each: saw blade = attack, hex nut = what holds it together, dial = compute, cog = scrap
function saw(r,n=15,tw=.5){const p=new Path2D();for(let i=0;i<n;i++){const a=i/n*TAU,b=a+TAU/n*tw,c=a+TAU/n;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);p.quadraticCurveTo(Math.cos(b)*r*.93,Math.sin(b)*r*.93,Math.cos(c-.035)*r*.83,Math.sin(c-.035)*r*.83)}p.closePath();return p}
function hex(r,a0=0){const p=new Path2D();for(let i=0;i<6;i++){const a=a0+i*TAU/6;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}p.closePath();return p}
const CREAM='#fff3d8'
function under(g,r){g.save();g.translate(0,r*.16);g.fillStyle='rgba(24,26,34,.34)';g.beginPath();g.ellipse(0,0,r*1.06,r*1.04,0,0,TAU);g.fill();g.restore()}
function blade(g,x,y,r,n,o={}){g.save();g.translate(x,y);if(!o.flat)under(g,r)
  g.save();g.rotate(o.spin||0);const q=g.createRadialGradient(-r*.3,-r*.4,r*.1,0,0,r*1.05);const c=o.off?['#a39a8d','#857b70','#5f574f']:['#ee6a41','#cf3f1f','#9d2710'];c.forEach((v,i)=>q.addColorStop(i/2,v));g.fillStyle=q;const p=saw(r*1.13);g.fill(p);g.lineWidth=Math.max(1,r*.06);g.strokeStyle=o.off?'#48413a':'#5d1407';g.stroke(p);g.restore()
  g.lineWidth=Math.max(.8,r*.045);g.strokeStyle='rgba(255,226,196,.5)';g.beginPath();g.arc(0,0,r*.8,-2.7,-.5);g.stroke()
  num(g,n,0,0,r*(String(n).length>1?.98:1.12),CREAM);g.restore()}
function nut(g,x,y,r,n,o={}){g.save();g.translate(x,y);if(!o.flat)under(g,r);const p=hex(r*1.12)
  if(o.gone){const R=[[-1,-.13,-.22],[1,.12,.26]];for(const [s,dx,rot] of R){g.save();g.translate(s*r*.24,s*r*.09);g.rotate(rot*.9);g.clip(p);g.beginPath();g.moveTo(s*2*r,-2*r);g.lineTo(s*r*.02,-2*r);g.lineTo(r*.16,-r*.5);g.lineTo(-r*.16,-r*.1);g.lineTo(r*.12,r*.35);g.lineTo(-r*.05,2*r);g.lineTo(s*2*r,2*r);g.closePath();g.clip();face(p);g.strokeStyle='#ffd9b0';g.lineWidth=r*.09;g.beginPath();g.moveTo(s*r*.02,-2*r);g.lineTo(r*.16,-r*.5);g.lineTo(-r*.16,-r*.1);g.lineTo(r*.12,r*.35);g.lineTo(-r*.05,2*r);g.stroke();g.restore()}g.restore();return}
  face(p);function face(p){const q=g.createLinearGradient(-r*.5,-r,r*.5,r);['#5f97bf','#2b6491','#173c5c'].forEach((v,i)=>q.addColorStop(i/2,v));g.fillStyle=q;g.fill(p);g.lineWidth=Math.max(1,r*.07);g.strokeStyle='#0f2536';g.stroke(p);g.lineWidth=Math.max(.8,r*.05);g.strokeStyle='rgba(214,236,250,.55)';g.save();g.beginPath();g.rect(-r*2,-r*2,r*4,r*2);g.clip();g.stroke(hex(r*.9));g.restore()}
  num(g,n,0,0,r*(String(n).length>1?.98:1.12),CREAM);g.restore()}
function dial(g,x,y,r,n,o={}){g.save();g.translate(x,y);if(!o.flat)under(g,r)
  let q=g.createLinearGradient(-r,-r,r,r);['#f3d48a','#b98a2e','#6f4c12'].forEach((v,i)=>q.addColorStop(i/2,v));g.fillStyle=q;g.beginPath();g.arc(0,0,r*1.08,0,TAU);g.fill();g.lineWidth=Math.max(.8,r*.04);g.strokeStyle='#3e2a0a';g.stroke()
  q=g.createRadialGradient(-r*.2,-r*.3,r*.1,0,0,r);q.addColorStop(0,o.off?'#d3cdbd':'#fffaf0');q.addColorStop(1,o.off?'#b7b1a2':'#efe3c6');g.fillStyle=q;g.beginPath();g.arc(0,0,r*.88,0,TAU);g.fill()
  if(!o.big)for(let i=0;i<8;i++){const a=i/8*TAU+.39;g.strokeStyle='rgba(50,44,34,.55)';g.lineWidth=Math.max(.8,r*.06);g.beginPath();g.moveTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72);g.lineTo(Math.cos(a)*r*.83,Math.sin(a)*r*.83);g.stroke()}
  num(g,n,0,o.big?r*.04:0,r*(o.big?.86:String(n).length>1?.92:1.04),o.off?'#77736a':'#20292c');g.restore()}
const cogP=(()=>{const p=new Path2D(),n=9;for(let i=0;i<n;i++){const a=i/n*TAU,s=TAU/n;[[0,.86],[.12,1.12],[.42,1.12],[.54,.86]].forEach(([t,k],j)=>{const b=a+s*t;p[i+j?'lineTo':'moveTo'](Math.cos(b)*k,Math.sin(b)*k)})}p.closePath();return p})()
function cog(g,x,y,r,n){g.save();g.translate(x,y);under(g,r);g.save();g.scale(r,r);const q=g.createLinearGradient(-1,-1,1,1);['#b78d5f','#7f5831','#4a2f16'].forEach((v,i)=>q.addColorStop(i/2,v));g.fillStyle=q;g.fill(cogP);g.lineWidth=.07;g.strokeStyle='#2c1a0a';g.stroke(cogP);g.restore();num(g,n,0,0,r*1.02,CREAM);g.restore()}
function crate(g,x,y,r,n,heap){ // cards left to draw: a crate. Heap: what has been broken
  g.save();g.translate(x,y);const w=r*1.9,h=r*1.7;g.fillStyle='rgba(24,26,34,.3)';g.fillRect(-w/2+2,-h/2+4,w,h);g.fillStyle=heap?'#6d6a63':'#b98a4e';g.fillRect(-w/2,-h/2,w,h);g.fillStyle=heap?'#514e49':'#96692f';g.fillRect(-w/2,-h/2,w,h*.17);g.fillRect(-w/2,h/2-h*.17,w,h*.17);g.strokeStyle=heap?'#24231f':'#4e3210';g.lineWidth=1.5;g.strokeRect(-w/2,-h/2,w,h)
  num(g,n,0,0,r*.94,CREAM);g.restore()}
function sign(kind,g,x,y,r,n,o={}){ // a sign with what it is about to become: the old number drops behind, the new one stands in front in a chalk ring
  const f={blade,nut,dial,cog}[kind]
  if(o.was!=null&&(o.was!==n||o.gone)){const d=o.side||-1;g.save();g.globalAlpha=.92;f(g,x+d*r*1.3,y-r*.9,r*.7,o.was,{...o,off:false,spin:0,gone:false,flat:true});g.restore()
    g.save();g.lineCap='round';for(const [c,w] of[['#fffaf0',.15],['#1c1a22',.085]]){g.strokeStyle=c;g.lineWidth=r*w;g.beginPath();g.moveTo(x+d*r*1.3-r*.66,y-r*.9+r*.56);g.lineTo(x+d*r*1.3+r*.66,y-r*.9-r*.56);g.stroke()};g.restore()
    const pulse=o.t!=null?.5+.5*Math.sin(o.t*5):.6;g.save();g.translate(x,y);for(let i=0;i<3;i++){g.strokeStyle=`rgba(255,252,240,${.95-.28*i})`;g.lineWidth=r*(.12-.03*i);g.beginPath();g.arc(0,0,r*(1.34+i*.09+pulse*.05),i,i+5.4);g.stroke()}g.restore()}
  f(g,x,y,r,n,o)}
