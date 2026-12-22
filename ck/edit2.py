exec(open('/tmp/ck/edit1.py').read().split("ed('room.js',")[0])
ed('signs.js',
("num(g,0,0,0,r*1.12,'#ffd9c4');g.restore()}g.restore();return}","g.strokeStyle='#ffd9b0';g.lineWidth=r*.09;g.beginPath();g.moveTo(s*r*.02,-2*r);g.lineTo(r*.16,-r*.5);g.lineTo(-r*.16,-r*.1);g.lineTo(r*.12,r*.35);g.lineTo(-r*.05,2*r);g.stroke();g.restore()}g.restore();return}"),
("const R=[[-1,-.13,-.16],[1,.12,.2]];for(const [s,dx,rot] of R){g.save();g.translate(s*r*.17,s*r*.06);g.rotate(rot*.8)","const R=[[-1,-.13,-.22],[1,.12,.26]];for(const [s,dx,rot] of R){g.save();g.translate(s*r*.24,s*r*.09);g.rotate(rot*.9)"),
("f(g,x+d*r*1.12,y-r*.72,r*.6,o.was,","f(g,x+d*r*1.2,y-r*.8,r*.64,o.was,"),
("g.lineWidth=r*.13;g.beginPath();g.moveTo(x+d*r*1.12-r*.5,y-r*.72+r*.42);g.lineTo(x+d*r*1.12+r*.5,y-r*.72-r*.42);g.stroke()","g.lineWidth=r*.1;g.beginPath();g.moveTo(x+d*r*1.2-r*.58,y-r*.8+r*.46);g.lineTo(x+d*r*1.2+r*.58,y-r*.8-r*.46);g.stroke()"),
)
ed('machines.js',
("o.drawImage(tint('#fff1cb'),pad-1.4,pad-2)","o.globalAlpha=.62;o.drawImage(tint('#fff1cb'),pad-1.2,pad-1.8);o.globalAlpha=1"),
)
ed('play.js',
("u.y=L.lanes[u.lane].y-(u.chain?(phone?10:26):0)","u.y=L.lanes[u.lane].y-(u.chain?(phone?17:42):0)"),
("// chalk: anything drawn in it has not happened yet\nfunction chalk(g,pts,w,t,dash=true){g.save();g.strokeStyle='#fffdf4';","""// chalk: anything drawn in it has not happened yet
let chalkP;function chalkInk(g){if(!chalkP){const c=sheetOf(96,96),q=c.getContext('2d'),R=rng(4);q.fillStyle='rgba(255,253,244,.62)';q.fillRect(0,0,96,96);for(let i=0;i<2600;i++){q.fillStyle=R()<.62?'rgba(255,254,248,.9)':'rgba(255,255,255,0)';const x=R()*96,y=R()*96,s=1+R()*2.2;if(R()<.3)q.clearRect(x,y,s,s*.8);else q.fillRect(x,y,s*1.6,s*.7)}chalkP=g.createPattern(c,'repeat')}return chalkP}
function chalk(g,pts,w,t,dash=true){g.save();g.strokeStyle='rgba(60,54,70,.22)';g.lineWidth=w*1.7;g.lineCap='round';g.beginPath();pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y+w*.5));if(dash){g.setLineDash([w*3.4,w*2.6]);g.lineDashOffset=-t*w*9}g.stroke();g.restore();g.save();g.strokeStyle=chalkInk(g);"""),
("P=[[[0,0],[.42,0],[.36,.34],[.2,.52],[0,.6]],[[.42,0],[1,0],[1,.4],[.62,.46],[.36,.34]],[[0,.6],[.2,.52],[.36,.34],[.5,.62],[.4,1],[0,1]],[[.36,.34],[.62,.46],[1,.4],[1,1],[.4,1],[.5,.62]]],D=[[-.62,-.50,-.5],[.36,-.66,.42],[-.66,.10,-.7],[.44,.12,.62]]",
 "P=[[[0,0],[.40,0],[.45,.16],[.40,.30],[.31,.38],[.28,.5],[.12,.49],[0,.56]],[[.40,0],[1,0],[1,.62],[.80,.60],[.64,.67],[.52,.60],[.50,.5],[.40,.30],[.45,.16]],[[0,.56],[.12,.49],[.28,.5],[.31,.38],[.40,.30],[.50,.5],[.52,.60],[.47,.78],[.5,1],[0,1]],[[.52,.60],[.64,.67],[.80,.60],[1,.62],[1,1],[.5,1],[.47,.78]]],D=[[-.66,-.44,-.62],[-.02,-.60,.40],[-.62,.16,-.85],[.24,.10,.72]],CUTAT=[[1,5],[8,3],[0,8],[0,3]]"),
("p.forEach(([a,b],j)=>g[j?'lineTo':'moveTo']((a-.5)*w,(b-.5)*h));g.closePath();g.clip();put(g,n,0,0,w,{f});g.restore()})}",
 "const X=([a,b])=>[(f?.5-a:a-.5)*w,(b-.5)*h];p.forEach((q,j)=>g[j?'lineTo':'moveTo'](...X(q)));g.closePath();g.save();g.clip();put(g,n,0,0,w,{f});\n    // the torn steel is still hot\n    const m=CUTAT[i],c=p.length;for(const [col,lw,al] of[['#e2481a',.032,.85],['#ffb13c',.017,1],['#fff3c8',.007,1]]){g.globalCompositeOperation='source-atop';g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=w*lw;g.lineJoin='round';g.beginPath();for(let j=0;j<=m[1];j++)g[j?'lineTo':'moveTo'](...X(p[(m[0]+j)%c]));g.stroke()}g.restore();g.restore()})}"),
)
t=open('play.js').read(); i=t.index("function shards("); print(t[i:i+1700])
