exec(open('/tmp/ck/edit1.py').read().split("ed('room.js',")[0])
ed('room.js',
("hand:{x0:0,x1:390,y:b+62,w:112,h:92},gauge:{x:40,y:H-39,r:28},scrap:{x:92,y:H-39,r:17},crate:{x:134,y:H-39},heap:{x:176,y:H-39},","hand:{x0:10,x1:380,y:b+67,w:108,h:56},gauge:{x:38,y:H-38,r:27},scrap:{x:88,y:H-38,r:16},crate:{x:128,y:H-38},heap:{x:168,y:H-38},"),
("undo:{x:268,y:H-39,r:24},end:{x:338,y:H-41,r:33}","undo:{x:262,y:H-47,r:24},end:{x:335,y:H-47,r:31}"),
("+t*run*(phone?1:1)+(phone?4:18)","+t*run+(phone?4:18)"),
("'rgba(255,246,214,.98)','rgba(255,242,204,.88)','rgba(255,240,200,.52)'","...(phone?['rgba(255,247,216,1)','rgba(255,243,206,.98)','rgba(255,240,200,.72)']:['rgba(255,246,214,.98)','rgba(255,242,204,.88)','rgba(255,240,200,.52)'])"),
("for(const p of L.sun){for(let q=1;q<4;q++)soft(","for(const p of L.sun){for(let q=phone?2:1;q<(phone?3:4);q++)soft("),
("'#d5d1be','#c9c6b4','#b5b3a2'","...(phone?['#d8d2bb','#d2cbb2','#c2baa2']:['#d5d1be','#c9c6b4','#b5b3a2'])"),
)
ed('play.js',
("y:h.y+(phone?(i%2?9:-7):(i%2?7:-5)),w:Math.min(h.w,phone?76:k*1),h:h.h}}","y:h.y+(phone?(i%2?25:-25):(i%2?7:-5)),w:Math.min(h.w,phone?108:k),h:h.h*(phone?1.08:1)}}"),
("g.save();g.strokeStyle=chalkInk(g);","g.save();g.strokeStyle=phone?'#fffdf4':chalkInk(g);"),
("const r=(phone?12.5:22)*(1+up*.12),q=(phone?10.5:18)*(1+up*.12)","const r=(phone?12.5:22)*(1+up*.12),q=(phone?11:18)*(1+up*.12)"),
)
ed('signs.js',
("f(g,x+d*r*1.2,y-r*.8,r*.64,o.was,","f(g,x+d*r*1.3,y-r*.9,r*.7,o.was,"),
("g.strokeStyle='#fffaf0';g.lineCap='round';g.lineWidth=r*.1;g.beginPath();g.moveTo(x+d*r*1.2-r*.58,y-r*.8+r*.46);g.lineTo(x+d*r*1.2+r*.58,y-r*.8-r*.46);g.stroke()","g.lineCap='round';for(const [c,w] of[['#fffaf0',.15],['#1c1a22',.085]]){g.strokeStyle=c;g.lineWidth=r*w;g.beginPath();g.moveTo(x+d*r*1.3-r*.66,y-r*.9+r*.56);g.lineTo(x+d*r*1.3+r*.66,y-r*.9-r*.56);g.stroke()}"),
)
ed('main.js',
("w:W-L.undo.x+40,h:84}","w:W-L.undo.x+27,h:78}"),
("{haze:.36}","{haze:.24}"),
("px=m.x+dx*w*.9*k","px=m.x+dx*w*(phone?.30:.9)*k"),
("v.x-w*.1*k,v.y-(phone?2:4)","v.x-w*.1*k*(phone?0:1),v.y-(phone?6:20)"),
("mix(fx,L.mid,.35*f)","mix(fx,L.mid,.13*f)"),
("  const o=L.opRow;dial(","  const o=L.opRow;if(!far)dial("),
("cog(g,o.x+o.dx,o.y,o.r*.94,M.opScrap);papers(g,o.x+o.dx*2,o.y,o.r*.9,M.opHand);if(!phone)crate","if(!far){cog(g,o.x+o.dx,o.y,o.r*.94,M.opScrap);papers(g,o.x+o.dx*2,o.y,o.r*.9,M.opHand)}if(!phone&&!far)crate"),
("g.strokeStyle='#fffaf0';g.lineWidth=r*.075;g.lineCap='round';g.beginPath();g.moveTo(x+r*.68,y-r*.6);g.lineTo(x+r*1.28,y-r*1.12);g.stroke()","g.lineCap='round';for(const [c,w] of[['#fffaf0',.09],['#1c1a22',.05]]){g.strokeStyle=c;g.lineWidth=r*w;g.beginPath();g.moveTo(x+r*.68,y-r*.6);g.lineTo(x+r*1.28,y-r*1.12);g.stroke()}"),
("dial(g,x+r*.98,y-r*.86,r*k,M.compute,{off:true})","dial(g,x+r*.98,y-r*.86,r*k,M.compute)"),
)
