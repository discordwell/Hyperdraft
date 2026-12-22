exec(open('/tmp/ck/edit1.py').read().split("ed('room.js',")[0])
t=open('room.js').read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:100]); t=t.replace(a,b)
# the hall and the bench are two paintings: the floor goes on under the bench
r("function washes(g){\n","function washes(g,only){\n")
r("  // upper wall: whitewash","  const under=bn+(phone?46:110)\n  if(only=='hall'){\n  // upper wall: whitewash")
r("g.fillRect(0,fl,W,bn-fl)\n  let q=","g.fillRect(0,fl,W,under-fl)\n  let q=")
r("g.fillRect(0,fl,L.mid,bn-fl)","g.fillRect(0,fl,L.mid,under-fl)"); r("g.fillRect(L.mid,fl,W-L.mid,bn-fl)","g.fillRect(L.mid,fl,W-L.mid,under-fl)")
i=t.index("  // the bench under your hands: birch"); j=t.index("  // the crane's girder"); k=t.index("  g.restore();L.sun=L.sun.map")
benchpart=t[i:j]; girder=t[j:k]
t=t[:i]+girder+"  }else{\n"+benchpart+"  }\n"+t[k:]
r("  g.restore();L.sun=L.sun.map(p=>p.map(([x,y])=>[W-x,y]))","  g.restore();if(only=='hall')L.sun=L.sun.map(p=>p.map(([x,y])=>[W-x,y]))")
r("let room\n","let room,board\n")
r("const base=sheetOf(W,H),b=base.getContext('2d',{willReadFrequently:true});washes(b)","const base=sheetOf(W,H),b=base.getContext('2d',{willReadFrequently:true});washes(b,'hall')")
r("[0,1.15]:y>fl?","[0,1.15]:y>fl?") 
r("  // ink: the same confident dark line the paintings have\n","""  {const bb=sheetOf(W,H),c=bb.getContext('2d',{willReadFrequently:true});washes(c,'bench');board=sheetOf(W*k,H*k);board.getContext('2d').drawImage(bb,0,0,board.width,board.height);const flat=()=>[0,1.2]
  brush(bb,board,{seed:13,step:(phone?6:12),keep:1,len:60*u,wid:12*u,hairs:4,loose:.12,lift:18,hair:15,warm:10,alpha:.7,dir:flat,clear:1});brush(bb,board,{seed:14,step:(phone?4:9),keep:.7,len:30*u,wid:5*u,hairs:2,loose:.2,lift:20,hair:12,warm:10,alpha:.55,dir:flat,clear:1})}
  // ink: the same confident dark line the paintings have
""")
# bench marks go on the board
i=t.index("  // the bench: three boards, their grain and their gaps"); j=t.index("  L.win.forEach(([x,w])=>{const [a,c]=L.winY,p="); grain=t[i:j]; t=t[:i]+t[j:]
i=t.index("  // the edge of the bench and its bolts"); j=t.index("  // furnace light and pink light"); edge=t[i:j]; t=t[:i]+t[j:]
r("  // furnace light and pink light","  {const hall=g;{const g=board.getContext('2d');g.save();g.scale(k,k)\n"+grain+edge+"  g.globalCompositeOperation='source-atop';const v=g.createLinearGradient(0,0,W,0);v.addColorStop(0,'rgba(92,60,72,.34)');v.addColorStop(.3,'rgba(92,60,72,0)');v.addColorStop(.75,'rgba(92,50,40,0)');v.addColorStop(1,'rgba(92,50,40,.3)');g.fillStyle=v;g.fillRect(0,bn-8,W,H)\n  g.restore()}}\n  // furnace light and pink light")
# paint worn off in runs, not in stitches
i=t.index("  function worn("); j=t.index("  // the middle of the hall: two yellow lines")
t=t[:i]+"""  function worn(x0,y0,x1,y1,w0,w1,c,a){const ver=Math.abs(y1-y0)>Math.abs(x1-x0),N=13,len=Math.hypot(x1-x0,y1-y0);g.strokeStyle=c;g.lineCap='round';for(let h=0;h<N;h++){const o=h/(N-1)-.5;let p=-R()*.05;while(p<1){const q=Math.min(1,p+(90+R()*330)*u/len),e=Math.abs(o)>.36?.55:1;if(R()<.93*e+.05){g.globalAlpha=a*(.62+R()*.38);const f=s=>{const v=clamp(s),j=o*mix(w0,w1,v)+(R()-.5)*1.1*u;return[mix(x0,x1,v)+(ver?j:0),mix(y0,y1,v)+(ver?0:j)]};g.lineWidth=mix(w0,w1,(p+q)/2)/N*1.75;g.beginPath();g.moveTo(...f(p));g.lineTo(...f((p+q)/2));g.lineTo(...f(q));g.stroke()}p=q+R()*R()*36*u/len}}g.globalAlpha=1}
"""+t[j:]
r("L.edges.forEach((y,i)=>{const w=(3.4+i*1.9)*(phone?.5:1);worn(0,y,W,y,w,'#fbf5e2',.8)})","L.edges.forEach((y,i)=>{const w=(4.2+i*2.3)*(phone?.5:1);worn(0,y,W,y,w,w,'#fffaea',.82)})")
i=t.index("  for(const s of[-1,1])for(let i=0;i<14;i++){const y0=mix(fl+2"); j=t.index("\n",i)
t=t[:i]+"  const fl2=bn+(phone?40:100);for(const s of[-1,1]){const d=(phone?4.6:12.5),w=(phone?4.6:13);worn(vx+s*d*depth(fl+2),fl+2,vx+s*d*depth(fl2),fl2,w*depth(fl+2),w*depth(fl2),'#dd9b16',.95)}"+t[j:]
r("pen(g,R,at(x,fl+3),fl+3,x,bn,1.7*u,seam)","pen(g,R,at(x,fl+3),fl+3,at(x,bn+(phone?40:100)),bn+(phone?40:100),1.7*u,seam)")
r("pen(g,R,x-3*u,a-2*u,x+w+3*u,a-2*u,3.6*u,ink);pen(g,R,x-3*u,a,x-3*u,c+3*u,3.2*u,ink);pen(g,R,x+w+3*u,a,x+w+3*u,c+3*u,3.2*u,ink);pen(g,R,x-9*u,c+5*u,x+w+9*u,c+5*u,5*u,'rgba(60,72,72,.8)')","const fr='rgba(74,96,94,.72)';pen(g,R,x-3*u,a-2*u,x+w+3*u,a-2*u,2.6*u,fr);pen(g,R,x-3*u,a,x-3*u,c+3*u,2.4*u,fr);pen(g,R,x+w+3*u,a,x+w+3*u,c+3*u,2.4*u,fr);pen(g,R,x-9*u,c+5*u,x+w+9*u,c+5*u,4.4*u,'rgba(84,104,100,.85)')")
r("if(R()>.05){g.beginPath();g.moveTo(px,py)","if(R()>.012){g.beginPath();g.moveTo(px,py)")
r("n=Math.max(2,Math.round(len/14))","n=Math.max(2,Math.round(len/22))")
open('room.js','w').write(t)
ed('signs.js',
("for(const [s,dx,rot] of R){g.save();g.translate(s*r*.24,s*r*.09);g.rotate(rot*.9);g.beginPath()","for(const [s,dx,rot] of R){g.save();g.translate(s*r*.24,s*r*.09);g.rotate(rot*.9);g.clip(p);g.beginPath()"),
("{...o,off:kind!='nut',spin:0,gone:false,flat:true}","{...o,off:false,spin:0,gone:false,flat:true}"),
)
t=open('main.js').read()
i=t.index("function broken("); j=t.index("function front(")
t=t[:i]+"function broken(g,b){const {v,k}=b,{w,h,flip}=place(v);shards(g,v.card,v.x,v.y-h*.5,w,flip,k)}\n"+t[j:]
r("  // the two shops at the ends of the hall\n","  if(blow&&blow.k>0)blasted(g,blow)\n  // the two shops at the ends of the hall\n")
r("  if(blow&&blow.k>0)blasted(g,blow)\n  for(const u of us){","  const far=blow&&blow.k>0?Math.min(1,blow.k*1.3):0\n  for(const u of us){")
r("standing(g,'Heavy Forge',L.forge);const f=","standing(g,'Heavy Forge',L.forge);put(g,'Heavy Forge',L.forge.x,L.forge.y-L.forge.h/2,cutW('Heavy Forge',L.forge.h),{haze:.36});const f=")
r("    else broken(g,blow,t)}","    else continue\n    if(far&&u!==blow.u){const {w,h,flip}=place(u);put(g,u.card,u.x,u.y-h/2,w,{haze:.5*far,f:flip,r:0});for(const p of u.parts){const m=mountAt(u,CARDS[p.card].kind,p.at);put(g,p.card,m.x,m.y,m.w,{haze:.5*far,f:m.f,r:m.r})}}}\n  if(far)broken(g,blow)")
r("if(!(blow&&blow.v===u&&blow.k>0))partTags(g,u)","if(!far||u===blow.u)partTags(g,u)")
r("if(blow&&blow.k>0){if(blow.v===u)continue;if(blow.u===u)o.after=blow.c.me}","if(far){if(blow.u!==u)continue;o.after=blow.c.me}")
r("const by=bench*(phone?40:64),k=room.height/H;","const by=bench*(phone?16:26),k=board.height/H;")
r("g.drawImage(room,0,(L.bench-8)*k,room.width,room.height-(L.bench-8)*k,0,L.bench-8,W,H-L.bench+8)","g.fillStyle='#8d6a45';g.fillRect(0,L.bench+30,W,H);g.drawImage(board,0,(L.bench-8)*k,board.width,board.height-(L.bench-8)*k,0,L.bench-8,W,H-L.bench+8)")
r("g.save();g.beginPath();g.rect(0,L.bench-8,W,H);g.clip();g.translate(0,by)","g.save();g.beginPath();g.rect(0,L.bench-8+by,W,H);g.clip();g.translate(0,by)")
open('main.js','w').write(t)
ed('machines.js',
("if(o.chalk){","if(o.haze){g.globalAlpha*=o.haze;g.drawImage(s.sil,-w/2,-h/2,w,h)}else if(o.chalk){"))
t=open('play.js').read()
r("  g.fillStyle='#fffbe9';g.beginPath();g.ellipse(x-8*u,y,58*u,48*u","  const fy=y+(phone?74:168);for(let i=0;i<30;i++){const a=R()*TAU,d=(60+R()*330)*u,px=x-190*u+Math.cos(a)*d,py=fy+4*u+Math.sin(a)*d*.2;g.fillStyle=i%5?'rgba(190,52,112,.92)':'rgba(44,36,46,.8)';g.beginPath();g.ellipse(px,py,(10+R()*44)*u,(3+R()*9)*u,0,0,TAU);g.fill()}\n  g.fillStyle='#fffbe9';g.beginPath();g.ellipse(x-8*u,y,58*u,48*u")
open('play.js','w').write(t)
