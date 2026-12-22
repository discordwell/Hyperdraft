import re
def ed(f,*prs):
    t=open(f).read()
    for a,b in prs:
        assert t.count(a)==1,(f,t.count(a),a[:80]); t=t.replace(a,b)
    open(f,'w').write(t)
ed('room.js',
# layout: my things on my side, theirs on theirs
("L={wall:285,bench:716,","L={wall:285,bench:728,"),
("lanes:[{y:398,h:216*Math.min(1,k*1.04)},{y:534,h:266*Math.min(1,k*1.04)},{y:682,h:352*Math.min(1,k*1.04)}]","lanes:[{y:404,h:222*Math.min(1,k*1.04)},{y:538,h:272*Math.min(1,k*1.04)},{y:686,h:366*Math.min(1,k*1.04)}]"),
("me:[[X(318),2],[X(588),1],[X(96),0]],op:[[X(-318),2],[X(-596),1],[X(-146),0]]","me:[[X(312),2],[X(592),1],[X(104),0]],op:[[X(-318),2],[X(-590),1],[X(-150),0]]"),
("core:[{x:X(772),y:356,h:300},{x:X(-764),y:352,h:252}],coreNut:[{x:X(786),y:292,r:45},{x:X(-764),y:300,r:45}]","core:[{x:X(738),y:352,h:282},{x:X(-734),y:350,h:240}],coreNut:[{x:X(742),y:374,r:44},{x:X(-734),y:374,r:44}]"),
("forge:{x:X(566),y:322,h:238}","forge:{x:X(520),y:318,h:236}"),
("hand:{x0:X(-650),x1:X(640),y:804,w:Math.min(214,1290*k/6),h:138},gauge:{x:X(-764),y:792,r:58},scrap:{x:X(-813),y:876,r:19},crate:{x:X(-764),y:876},heap:{x:X(-712),y:876},","hand:{x0:X(-846),x1:X(446),y:812,w:Math.min(214,1292*k/6),h:134},gauge:{x:X(536),y:797,r:55},scrap:{x:X(488),y:877,r:19},crate:{x:X(537),y:877},heap:{x:X(586),y:877},"),
("undo:{x:X(716),y:826,r:33},end:{x:X(796),y:800,r:46},opRow:{x:X(-808),y:392,dx:44,r:17.5}","undo:{x:X(680),y:806,r:35},end:{x:X(786),y:802,r:49},opRow:{x:X(-822),y:690,dx:54,r:20}"),
("core:[{x:352,y:176,h:128},{x:42,y:176,h:108}],coreNut:[{x:354,y:156,r:24},{x:42,y:156,r:24}]","core:[{x:346,y:166,h:112},{x:44,y:166,h:98}],coreNut:[{x:348,y:178,r:22},{x:44,y:178,r:22}]"),
# colour: the hall steps back, the windows glow
("'#a9441f','#c4633b','#cf8c6a'","'#9c4a2c','#b4684a','#c08f74'"),
("'#dc9db8','#d27aa6','#b94f86'","'#c9a0ae','#bf8299','#a86580'"),
("'#d3e2e2','#f3f1df','#fff8e2'","'#e6efe9','#fbf6e2','#fffbea'"),
("g.fillStyle='rgba(150,178,184,.55)'\n","g.fillStyle='rgba(172,196,198,.5)'\n"),
("g.fillStyle='rgba(150,178,184,.5)'}","g.fillStyle='rgba(172,196,198,.45)'}"),
("rgba(214,92,150,.72)","rgba(196,96,136,.62)"),("rgba(222,130,172,.34)","rgba(208,136,164,.30)"),
("'rgba(212,72,138,.75)'","'rgba(196,72,124,.6)'"),("'rgba(202,60,128,.7)'","'rgba(188,64,118,.55)'"),("'rgba(224,112,162,.7)'","'rgba(206,112,150,.55)'"),
)
t=open('room.js').read()
# thin lines are drawn after the brush, by hand, not sampled into dashes
a=t.index("  g.strokeStyle='rgba(92,94,84,.5)';for(let k=-14"); b=t.index("  // the sun comes through"); t=t[:a]+t[b:]
a=t.index("    g.strokeStyle='rgba(150,150,134,.62)';for(let k=1;k<4;k++){const t=k/4"); b=t.index("    g.restore()}\n  // lanes, painted"); t=t[:a]+"    g.restore()}\n"+t[b+len("    g.restore()}\n"):]
a=t.index("  edges.forEach((y,i)=>{const h="); b=t.index("  // spilled paint"); t=t[:a]+t[b:]
a=t.index("  for(let k=0;k<(phone?70:170);k++){const y=bn+R()*(H-bn)"); b=t.index("  ;[[.17,.7,20,"); t=t[:a]+t[b:]
t=t.replace("['#dcbb86','#d6b27b','#cda670'][k],['#d4ae76','#cca56c','#bf955d'][k]","['#d3b283','#cba878','#bd986a'][k],['#c9a574','#c09b69','#ab8558'][k]")
marks='''  // seams of the slabs, shadows of the window bars, and the lanes, worn by years of feet
  const [vx,vy]=L.vp,depth=y=>(y-vy)/(bn-vy),at=(x,y)=>vx+(x-vx)*depth(y),seam='rgba(84,84,80,.30)'
  for(let q=-14;q<=14;q++){const x=vx+q*(phone?82:188)+(phone?41:94);pen(g,R,at(x,fl+3),fl+3,x,bn,1.7*u,seam)}
  ;[.02,.15,.33,.57,.86].forEach(q=>pen(g,R,0,mix(fl,bn,q),W,mix(fl,bn,q),(1+q*1.3)*u,seam))
  for(const p of L.sun){for(let q=1;q<4;q++)soft(g,mix(p[0][0],p[1][0],q/4),p[0][1],mix(p[3][0],p[2][0],q/4),p[2][1],(4+q)*u);for(let q=1;q<4;q++){const s=(q/4)**1.25,y=mix(p[0][1],p[3][1],s);soft(g,mix(p[0][0],p[3][0],s),y,mix(p[1][0],p[2][0],s),y,(3+4*s)*u)}}
  function soft(g,x0,y0,x1,y1,w){g.strokeStyle='rgba(120,126,132,.20)';g.lineCap='butt';for(const m of[1.9,1.1]){g.lineWidth=w*m;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}}
  L.edges.forEach((y,i)=>{const w=(3.4+i*1.9)*(phone?.5:1);worn(0,y,W,y,w,'#fbf5e2',.8)})
  function worn(x0,y0,x1,y1,w,c,a){const n=Math.hypot(x1-x0,y1-y0)/(9*u)|0;g.strokeStyle=c;g.lineCap='butt';for(let h=0;h<5;h++){const o=(h/4-.5)*w*.8,ver=Math.abs(y1-y0)>Math.abs(x1-x0);let on=true;for(let i=0;i<n;i++){if(R()<(on?.05:.45))on=!on;if(!on)continue;const p=i/n,q=(i+1.15)/n;g.globalAlpha=a*(.55+R()*.45);g.lineWidth=w/4.2;g.beginPath();g.moveTo(mix(x0,x1,p)+(ver?o:0),mix(y0,y1,p)+(ver?0:o));g.lineTo(mix(x0,x1,q)+(ver?o:0),mix(y0,y1,q)+(ver?0:o));g.stroke()}}g.globalAlpha=1}
  // the middle of the hall: two yellow lines
  for(const s of[-1,1])for(let i=0;i<14;i++){const y0=mix(fl+2,bn-4,i/14),y1=mix(fl+2,bn-4,(i+1.02)/14),d=(phone?4.4:12);worn(vx+s*d*depth(y0),y0,vx+s*d*depth(y1),y1,(phone?4.4:12.5)*depth(y1),'#dc9c1c',.92)}
  // the bench: three boards, their grain and their gaps
  const bh=H-bn+4;for(let q=0;q<(phone?60:150);q++){const y=bn+R()*(H-bn),x=R()*W;g.strokeStyle=`rgba(96,58,26,${.06+R()*.13})`;g.lineWidth=(.8+R()*1.5)*u;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+80*u,y+(R()-.5)*8*u,x+160*u,y+(R()-.5)*8*u,x+(260+R()*320)*u,y+(R()-.5)*7*u);g.stroke()}
  for(const q of phone?[.36,.7]:[.33,.68]){pen(g,R,0,bn+q*bh,W,bn+q*bh,2.6*u,'rgba(52,30,14,.62)');pen(g,R,0,bn+q*bh+2.4*u,W,bn+q*bh+2.4*u,1.1*u,'rgba(255,238,200,.45)')}
'''
t=t.replace("  L.win.forEach(([x,w])=>{const [a,c]=L.winY,p='rgba(74,92,92,.85)'\n    for(let i=1;i<6;i++)pen(g,R,x+w*i/6,a,x+w*i/6,c,(i==3?3.4:2)*u,p)\n    for(let i=1;i<5;i++)pen(g,R,x,a+(c-a)*i/5,x+w,a+(c-a)*i/5,(i==2?3.4:2)*u,p)",
marks+"  L.win.forEach(([x,w])=>{const [a,c]=L.winY,p='rgba(98,116,114,.7)'\n    const gl=g.createRadialGradient(x+w/2,(a+c)/2,0,x+w/2,(a+c)/2,w*.95);gl.addColorStop(0,'rgba(255,248,222,.75)');gl.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=gl;g.fillRect(x-w*.5,0,w*2,fl)\n    for(let i=1;i<4;i++)pen(g,R,x+w*i/4,a,x+w*i/4,c,(i==2?3.2:1.9)*u,p)\n    for(let i=1;i<4;i++)pen(g,R,x,a+(c-a)*i/4,x+w,a+(c-a)*i/4,(i==2?3.2:1.9)*u,p)")
a=t.index("  // pencil left on the wood"); b=t.index("  // furnace light and pink light"); t=t[:a]+t[b:]
t=t.replace("  g.restore()\n}\n","""  // the edges of the picture go down a little, so that the middle of the hall is the lightest thing
  g.globalCompositeOperation='multiply';let v=g.createRadialGradient(L.mid,mix(fl,bn,.38),W*.2,L.mid,mix(fl,bn,.38),W*(phone?1.15:.66));v.addColorStop(0,'rgba(255,255,255,1)');v.addColorStop(1,'rgba(176,164,176,1)');g.fillStyle=v;g.fillRect(0,0,W,H)
  g.restore()
}
""") if t.rstrip().endswith("g.restore()\n}") else t
open('room.js','w').write(t)
