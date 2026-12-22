exec(open('/tmp/ck/edit1.py').read().split("ed('room.js',")[0])
ed('room.js',("hand:{x0:10,x1:380,y:b+67,w:108,h:56}","hand:{x0:22,x1:374,y:b+66,w:104,h:56}"))
ed('machines.js',
("const key=n+'|'+Math.round(wpx/6);let s=cache.get(key);if(s)return s","const st=Math.ceil(Math.log(Math.max(20,wpx))/Math.log(1.16)),key=n+'|'+st;let s=cache.get(key);if(s)return s;wpx=1.16**st"),
("h=(u.h||L.lanes[u.lane].h)*b.k","h=(u.h||u.hs||L.lanes[u.lane].h)*b.k"),
)
t=open('play.js').read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:100]); t=t.replace(a,b)
r("return{me:Math.max(0,i-Math.max(0,q-armor(u))),op:Math.max(0,j-p-hit(u)),p:p+hit(u),q}}","const h=u.side==M.seat?hit(u):0;return{me:Math.max(0,i-Math.max(0,q-armor(u))),op:Math.max(0,j-p-h),p:p+h,q}}\nconst laneOf=u=>u.block?u.block.lane:held&&held.u===u&&held.target?held.target.lane:u.lane\nconst goX=v=>L.mid-(phone?[60,104,92]:[130,415,205])[v.lane]*(phone?1:Math.min(1,W/1728)), blockX=()=>L.mid+(phone?86:104)")
r("(i%2?25:-25)","(i%2?26:-26)")
r("function handItem(g,it,i,n,t){const b=handBox(i,n),","function handItem(g,it,i,n,t){const b=handBox(i,n);it.cx=mix(it.cx??b.x,b.x,.24);it.cy=mix(it.cy??b.y,b.y,.24);b.x=it.cx;b.y=it.cy;const ")
open('play.js','w').write(t)
t=open('main.js').read()
# chalk lies on the floor: it goes down before the machines
i=t.index("  // chalk: where it would go"); j=t.index("  // numbers\n"); ch=t[i:j]; t=t[:i]+t[j:]
k=t.index("  const far=blow&&blow.k>0?"); t=t[:k]+ch+t[k:]
r("const vw=place(v).w;chalk(g,[[A.x-w*.5,y],[v.x+vw*.52,y]],phone?3:5.5,t);arrow(g,v.x+vw*.52,y,phone?8:15,Math.PI)}","const vw=place(v).w,xa=A.x-w*.42,xb=v.x+vw*.46;if(xa-xb>(phone?24:60)){chalk(g,[[xa,y],[xb,y]],phone?3:6.5,t);arrow(g,xb,y,phone?8:18,Math.PI)}}")
r("if(b){const x1=b.x-place(b).w*.5;if(x1>v.x+w*.5+10)chalk(g,[[v.x+w*.5,y],[x1,y]],phone?3:5.5,t)}","if(b){const x1=b.x-place(b).w*.4;if(x1>v.x+w*.5+30){chalk(g,[[v.x+w*.4,y],[x1,y]],phone?3:6.5,t)}}")
i=t.index("    else{const x1=L.nutAt[0]-L.coreNut[0].r*1.5"); j=t.index("\n",i)
t=t[:i]+"    else{const cx=L.core[0].x-cutW('FORGE-Δ',L.core[0].h)*.62,cy=L.core[0].y+(phone?20:58),xm=L.mid+(phone?120:v.lane==2?560:470);chalk(g,[[v.x+w*.4,y],[xm,y],[cx,cy]],phone?3:6.5,t);arrow(g,cx,cy,phone?8:18,Math.atan2(cy-y,cx-xm))}}"+t[j:]
r("(a.lane??-1)-(b.lane??-1)||(a.go||a.run?1:0)-(b.go||b.run?1:0)","(laneOf(a)??-1)-(laneOf(b)??-1)||(a.go||a.run||a.block||held&&held.u===a?1:0)-(b.go||b.run||b.block||held&&held.u===b?1:0)")
r("const r=L.token[u.lane??0]*","const r=L.token[laneOf(u)??0]*")
r("px=m.x+dx*w*(phone?.30:.9)*k,","px=phone?clamp(m.x+dx*w*.30*k,24,W-24):m.x+dx*w*.9*k,")
r("y:L.lanes[u.lane].y-(phone?74:168)}}","y:L.lanes[laneOf(u)].y-(phone?74:168)}}")
r("0,L.bench-8,W,H-L.bench+8)\n","0,L.bench-8,W,H-L.bench+8);g.restore();g.save();g.translate(0,by)\n")
r("if(c.op<=0){v.dead=true;M.opScrap++;M.units=M.units.filter(q=>q!==v)}settle(M)}","""const px=u.x,rest=c.op>0?v:null;if(c.op<=0){v.dead=true;if(M.seat=='me')M.opScrap++;M.units=M.units.filter(q=>q!==v)}else rest.dmg+=stats(rest)[1]-c.op
  if(M.seat=='op'){M.core[0]-=M.through||0;M.through=0;phase='';M.seat='me';M.compute=10;ringT=0;for(const q of M.units){q.go=false;q.block=null;q.chain=false;q.tired=false;q.lean=0;if(q.lane==null){q.lane=2;q.h=null}}$('#turn').textContent='Turn 9'}
  if(c.me<=0)M.units=M.units.filter(q=>q!==u);settle(M);for(const q of M.units)q.tx=q.x;u.x=px}""")
r("  for(const u of M.units){if(u.tx!=null&&!u.run)","  for(const u of M.units){const ln=laneOf(u);if(ln!=null){const h=L.lanes[ln].h;u.hs=mix(u.hs||h,h,.2);if(u.block||held&&held.u===u&&held.target)u.y=mix(u.y,L.lanes[ln].y,.3)}\n    const guest=M.units.find(q=>q.block&&q!==u&&q.block.lane===u.lane&&u.side=='me'&&!u.block);if(attackOn()&&u.side=='me'&&u.lane!=null&&!u.block&&!(held&&held.u===u)){const [hx]=L.me[[2,1,0][u.lane]];u.tx=hx+(guest?(phone?40:170):0)}\n    if(u.tx!=null&&!u.run)")
open('main.js','w').write(t)
t=open('hands.js').read()
r("u.block=h.target;u.tx=L.mid+(phone?98:250);u.ly=u.y;u.y=L.lanes[h.target.lane].y}","for(const q of M.units)if(q.block===h.target){q.block=null;settleTo(q)}u.block=h.target;u.tx=blockX()}")
r("u.go=true;u.tx=L.mid-(phone?92:205)}}\nfunction go","u.go=true;u.tx=goX(u)}}\nfunction go")
r("w.go=true;w.x=w.tx=L.mid-(phone?92:205)}","w.go=true;w.x=w.tx=goX(w)}")
r("b.y=L.lanes[2].y;b.x=b.tx=L.mid+(phone?98:250);","b.y=L.lanes[2].y;b.hs=L.lanes[2].h;b.x=b.tx=blockX();const f=U('Ironclad Foreman');f.x=f.tx=f.x+(phone?40:170);")
r("if(M.seat=='op'){if(phase=='attack')go(1);return}","if(M.seat=='op'){if(phase!='attack')return;save();const b=M.units.find(u=>u.block);M.through=M.units.filter(v=>v.go&&v.side=='op'&&!blockerOf(v)).reduce((a,v)=>a+stats(v)[0],0);if(b)strike(b,b.block,false);else{blow={u:M.units.find(u=>u.side=='me'&&u.lane===2),v:{dead:true},c:{me:1e9,op:1}};const f=blow.u,d=f.dmg,t0=f.tired;blow=null;M.core[0]-=M.through;M.through=0;shake=10;go2me()}return}")
r("const at=e=>","function go2me(){phase='';M.seat='me';M.compute=10;ringT=0;for(const q of M.units){q.go=false;q.block=null;q.chain=false;q.tired=false;q.lean=0;if(q.lane==null)q.lane=2;q.h=null}settle(M);$('#turn').textContent='Turn 9'}\nconst at=e=>")
r("  held=null}\nfunction settleTo","  else{it.cx=h.x;it.cy=h.y}\n  held=null}\nfunction settleTo")
r("draw(now);requestAnimationFrame(loop)})}","draw(now);requestAnimationFrame(loop)});setTimeout(()=>{if(!blow)blast({x:L.mid+(phone?-22:-78*Math.min(1,W/1728)),y:L.lanes[2].y-(phone?74:168)})},1600)}")
open('hands.js','w').write(t)
