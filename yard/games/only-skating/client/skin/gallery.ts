import * as T from 'three';
import { standBack, type Stage } from './stage.ts';
import { P, random } from './palette.ts';
import { box, both, canvas, cord, egg, group, mesh, plate, ring, rod, weather, type Pt } from './materials.ts';
import { ground, poolOfLight, underSheet } from './pictures.ts';
import { player, stand, joint, contact, wall, ledge, rope, reach, hover, wallShadow, sitDown, emptySack } from './blocking.ts';
import { surface } from './collection.ts';
import { wheel } from './props.ts';
import { nibs } from './craters.ts';
import { limbs } from './limber.ts';
import { rail } from './world.ts';
import { symbols } from './flat.ts';

function hall(s:Stage) {
  ground(s,'bg.dome.pool');
  poolOfLight(s.actors,0x90a4cb,0,1.7,-9,11.2,4.3,.27);
}

function exhibit(p:T.Object3D,x:number,y:number,z:number,w:number,stairs:boolean) {
  const g=group(p,x,y,z); g.scale.setScalar(w);
  ledge(g,0,0,0,1,.32);
  if(stairs) {
    for(let j=0;j<7;j++) {
      const u=(j-3)*.121, h=(7-j)*.054;
      box(g,P.steps,u,h/2,0,.122,h,.4);
      box(g,P.pewter,u,h,.201,.125,.015,.027);
    }
    rail(g,[-.408,.553,.213],[.407,.187,.213],.139,.014,4);
  } else {
    cord(g,P.frost,[[-.47,.34,0],[-.337,.095,0],[0,.032,0],[.337,.095,0],[.47,.34,0]],.055);
    for(const d of both) {
      box(g,P.tile,.394*d,.074,0,.16,.141,.15);
      rod(g,P.nickel,[d*.375,.31,0],[d*.51,.31,0],.032);
    }
  }
  rope(g,-.488,-.196,.27,.976,.31,3);
  weather(g,.88,-46);
  return g;
}

export function threshold(s:Stage) {
  hall(s);
  const p=s.actors;
  // The two leaves seen almost edge-on. Light from the vault falls
  // across an otherwise black threshold, well above the dialogue.
  const floor=group(p,0,0,-4);
  plate(floor,P.dome,[[-.87,.064],[.87,.064],[5.6,-2.6],[-5.6,-2.6]],0,.024,0);
  for(let i=-6;i<=6;i++) rod(floor,P.iron,[i*.088,.06,.03],[i*1.27,-2.59,.03],.004,.037);
  for(let j=0;j<11;j++) box(floor,P.steel,0,-.032*j*j,.039,9,.008+j*.002,.017);
  weather(floor,2.8,-51);
  for(const d of both) {
    for(let i=0;i<3;i++) {
      const x=d*(.83+i*.86);
      exhibit(p,x,.28-i*.38,-3.46+i*.49,1.14+i*.46,(i+(d>0?1:0))%2===0);
    }
    const door=group(p,3.88*d,0,-.17);
    box(door,P.dusk,0,.5,-.35,2.08,6.4,.66);
    for(let j=0;j<7;j++) {
      const x=d*(j*.29-.93);
      box(door,P.iron,x,.5,.03,.139,6.4,.24,.024);
      for(let k=0;k<5;k++) box(door,P.slate,x,1.32*k-1.52,.217,.29,.081,.264,.022);
    }
    for(let j=0;j<4;j++) {
      const x=d*(-.71-j*.177);
      rod(door,P.iron,[x,.42,.23],[x,-1.64,.23],.11);
      cord(door,P.iron,[[x,.35,.23],[x*.36,.94,.23],[x+d*.73,1.6,.23],[x+d*1.39,2.65,.23]],.091);
      box(door,P.nickel,x,-1.48,.19,.29,.26,.45,.02);
    }
    for(let j=-2;j<=2;j++) {
      const x=-.47*d,y=j*.98;
      rod(door,P.bronze,[x,y-.21,.39],[x,y+.21,.39],.133);
      for(const u of both) ring(door,P.brass,x,y+u*.166,.39,.147,.025,true);
    }
    box(door,P.ion,-1.066*d,.5,.16,.022,5,.02);
    weather(door,3.7,-46);
    poolOfLight(p,P.ion,2.78*d,.64,.36,.67,5.65,.39);
    rope(p,.57*d,-.981,-.58,1.91*d,.61,3);
  }
  ledge(p,0,-1.32,.03,10,1.23);
  poolOfLight(p,P.ion,.01,-.41,-1.91,4.78,3.69,.48);
  stand(s,'hero',-.14,-1.31,.28,.573,'roll',3.54);
}

// A scratch has a dark cut and one pale side. The same four outlines
// printed in the zine are incised here without any light of their own.
function scratches(p:T.Object3D) {
  const c=canvas(1536,1152),r=random(76);
  function name(word:string,x:number,y:number,size:number,angle:number,opacity:number) {
    c.save();
    c.translate(x,y); c.rotate(angle); c.transform(1,0,-.23,1,0,0);
    c.globalAlpha=opacity;
    c.font=size+'px "Courier Prime"';
    for(const letter of word) {
      c.save(); c.rotate((r()-.5)*.14);
      c.fillStyle='#131828'; c.fillText(letter,0,-3);
      c.fillStyle='#d5d5bf'; c.fillText(letter,1,1);
      c.restore();
      c.translate(size*.59,r()*6-3);
    }
    c.restore();
  }
  for(let i=0;i<60;i++) {
    const x=r()*1490,y=338+r()*821;
    if(y>461&&y<663&&x>506&&x<1234) continue;
    // Earlier, nearly scoured-away hands, no additional named characters.
    c.strokeStyle='rgba(200,209,217,'+(.21+r()*.41)+')'; c.lineWidth=1+r()*4;
    c.beginPath(); c.moveTo(x,y);
    const slope=r()*.36-.21, n=3+Math.floor(r()*6);
    for(let k=0;k<n;k++) {
      const u=x+k*27, b=y+(u-x)*slope, h=k===0?57:14+r()*23;
      c.lineTo(u+r()*23,b-h);
      if(r()<.52) c.bezierCurveTo(u+35,b-h*1.3,u+19,b-10,u+2,b-.66*h);
      if(r()<.65) c.quadraticCurveTo(u-7,b+12,u+21,b-4);
      else c.lineTo(u+17,b+6);
      if(r()<.19) c.quadraticCurveTo(u-5,b+44,u+25,b-h*.68);
    }
    if(r()<.42) c.lineTo(x-4,y+14);
    c.stroke();
  }
  name('VELVET',274,246,164,-.065,.98);
  name('WHEELS',692,540,119,.082,.96);
  for(let i=0;i<2;i++) Object.values(symbols).forEach((path,j)=>{
    c.save();
    c.translate(984+j*109,113+i*123);
    c.scale(3.12,3.12); c.rotate(r()*.18-.09);
    c.fillStyle='#161824'; c.fill(new Path2D(path));
    c.translate(.62,1.16);
    c.fillStyle='#ced1b7'; c.fill(new Path2D(path)); c.restore();
  });
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<6900;i++) c.fillRect(r()*1536,r()*1152,1+r()*13,1+r()*3);
  mesh(p,new T.MeshBasicMaterial({map:new T.CanvasTexture(c.canvas),transparent:true,depthWrite:false}),
    new T.PlaneGeometry(5.17,3.88),-.65,.31,-2.16);
}

export function names(s:Stage) {
  hall(s);
  const p=s.actors;
  wall(p,-.69,.45,-2.55,5.49,5);
  scratches(p);
  ledge(p,-.69,-1.19,-2.12,5.73,.68);
  poolOfLight(p,P.fill,-.11,1.38,-2.26,5.42,3.81,.31);
  const w=stand(s,'wheels',1.63,-1.2,-.01,2.16,'idle',-.12,true);
  reach(w,1,[25,64,7],[51,74,3]);
  joint(w,'crown').rotation.x=-.28;
  const scuff=stand(s,'hero',-.5,-1.13,1.06,1.36,'idle',3.43,true);
  joint(scuff,'crown').rotation.x=-.43;
  // He points at hers, and looks up at the one over it.
  const n=nibs(s,-2.32,-1.3,.45,2.5);
  n.scale.x*=-1;
  limbs(n).turn('crown',-.1,0,-.24);
  reach(n,-1,[-44,54,20],[-70,70,30]);
  contact(s,-2.31,-1.26,-.43,2.42);
}

// A heavy cloth pulled across the park's high returns. Load the folds
// against two ridges. As one comes free the same hem sweeps up to the right.
function sheet(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,sliding=false) {
  const g=group(p,x,y,z);
  function fold(u:number,v:number):Pt {
    const bend=Math.sin(u*8-1.2)*.071+.12*Math.sin(u*6.3)**2;
    const a=u*92+Math.sin(26*u)*1.75+v*3.4+v*v*Math.cos(u*15)*2.9;
    const crease=Math.sin(a)+.42*Math.sin(a*2.14+v)+.28*Math.cos(a*.47);
    const crown=.87+bend+.013*crease;
    const hem=.018*Math.sin(u*46)+.016*crease+(sliding?.025+.73*u*u+.12*Math.sin(7*u)**2:0);
    return [w*((u-.5)*(.64+v*.37)+.008*crease+(sliding?.18*v*v:0)),h*((1-v)*crown+v*hem),
      w*(.016*crease*(.59+.41*v)+.026*Math.sin(u*15)+.05*v*v)];
  }
  const geo=new T.PlaneGeometry(1,1,256,30);
  const pos=geo.getAttribute('position');
  for(let i=0;i<=30;i++) for(let j=0;j<=256;j++) pos.setXYZ(i*257+j,...fold(j/256,i/30));
  geo.computeVertexNormals();
  const fabric=surface(1300,false,'sheet');
  fabric.defines['PANEL']=1;
  mesh(g,fabric,geo);
  cord(g,P.slate,Array.from({length:161},(_,j)=>fold(j/160,1)),.009*h);
  for(let i=0;i<7;i++) cord(g,P.slate,Array.from({length:14},(_,j)=>fold(.03+.155*i,j/13)),.005);
  weather(g,h);
}

// He has his broom's light on the step before his feet, and his eyes on it.
function polish(s:Stage,x:number,y:number,z:number,h:number) {
  const a=stand(s,'attendant',x,y,z,h,'idle',.06);
  limbs(a).turn('crown',.16,0,.08);
  poolOfLight(s.actors,P.ion,x-.27*h,y+.07*h,z+.3,.8*h,.5*h,.74);
  poolOfLight(s.actors,P.ice,x-.27*h,y+.05*h,z+.32,.4*h,.14*h,.61);
  return a;
}

export function exhibits(s:Stage) {
  hall(s);
  const p=s.actors;
  sheet(p,-2.91,.49,-5.79,3.63,1.73);
  ledge(p,-2.91,.505,-6.2,3.76,.64);
  poolOfLight(p,P.fill,-2.61,.72,-4.97,4.92,2.06,.44);
  for(let j=0;j<3;j++) exhibit(p,-.37+1.85*j,.64,-4.08,1.83,j===2);
  for(let i=0;i<11;i++) {
    const x=i*.516-3.67,y=-1.21+i*.146;
    ledge(p,x,y,-1.12,.527,1.84+i*.146);
    box(p,P.pewter,x,y+.052,-.58,.526,.106,.037);
    if(i<6) for(const d of both) {
      const v=y+.057+d*.028;
      rod(p,P.deep,[x-.251,v-.01,-.42],[x+.25,v+.01,-.42],.016);
    }
  }
  const railings=group(p);
  rail(railings,[-3.91,-.71,-1.32],[1.72,.89,-1.32],.51,.031,9);
  weather(railings,1.83,-50);
  polish(s,-1.08,-.44,.22,1.38);
  polish(s,.44,-.026,-.03,1.21);
  stand(s,'hero',-2.36,-1.42,1.26,1.65,'roll',-.19,true);
  ledge(p,3.07,-1.21,-.81,2.74,1.58);
  const v=player(s,'velvet',2.37,-1.12,.24,2.03,'roll',0,true);
  hover(v,-1.21,.092);
  poolOfLight(p,P.fill,3.05,.95,-3.25,4.25,4.3,.39);
  wallShadow(s,v,3.04,.34,-2.4,1.93,.21);
  poolOfLight(p,P.violet,2.43,-1.09,.12,2.08,.46,.41);
  rope(p,-.55,-1.36,1.39,2.56,.57,2);
}

// Cut the pale bowl in courses. All the courses and the coping use the
// same half-ellipse. The bottom curls away from the wall into shade.
// `k` is how near the far wall is, and `bow` how far its lip falls to the sides: below nought it rises, as it does to an eye in the bottom of the pool.
function bowl(s:Stage,k=1,bow=.85,down=0) {
  hall(s);
  const p=group(s.actors,0,-down,0);
  p.scale.setScalar(k);
  const shell=group(p,0,0,-4.76);
  const edge=(t:number,v:number):Pt=>{
    const q=1-Math.cos(v*Math.PI/2);
    return [(4.84-q*.92)*Math.sin(t),.51+bow*(Math.cos(t)-1)-2.37*Math.sin(v*Math.PI/2),q];
  };
  const geo=new T.PlaneGeometry(1,1,100,30);
  const pos=geo.getAttribute('position');
  for(let j=0;j<=30;j++) for(let i=0;i<=100;i++)
    pos.setXYZ(j*101+i,...edge((i-50)*.0314,j/30));
  geo.computeVertexNormals();
  mesh(shell,P.aged,geo);
  box(shell,P.frost,0,-2.17,-.34,10,1.69,.21);
  for(let j=0;j<4;j++) {
    const path=Array.from({length:65},(_,i)=>edge((i-32)*.049,.027*j));
    cord(shell,j===0?P.pewter:P.tile,path,j===0?.057:.045);
    if(j===0) cord(shell,P.edge,path.map(([x,y,z])=>[x,y+.04,z+.034]),.011);
  }
  for(let i=-29;i<=29;i++) {
    const t=i*.053;
    rod(shell,P.frost,edge(t,.017),edge(t,.09),.013);
    if(i%5===0) {
      const path=Array.from({length:13},(_,j)=>edge(t,j/13));
      cord(shell,P.ash,path,.006);
    }
  }
  weather(shell,3,-67);
  poolOfLight(p,P.bone,0,-.49,-3.51,8.1,3.94,.32);
  poolOfLight(p,P.dusk,0,-2.28,-3.04,11.6,2.56,.77,true);
  const c=canvas(512,310),r=random(720);
  c.font='302px "League Gothic"'; c.textAlign='center';
  c.fillStyle='#2c445b'; c.fillText('720',256,263);
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<3200;i++) c.fillRect(r()*512,r()*310,r()*7,r()*5);
  mesh(p,new T.MeshBasicMaterial({map:new T.CanvasTexture(c.canvas),transparent:true,depthWrite:false,opacity:.74}),
    new T.PlaneGeometry(1.71,1.047),.02,-.38,-3.36);
}

function handcart(p:T.Object3D,x:number,y:number,z:number) {
  const g=group(p,x,y,z);
  plate(g,P.iron,[[-.34,.15],[.27,.15],[.38,.46],[-.41,.46]],-.14,.33,.012);
  for(const d of both) {
    wheel(g,d*.22,.099,.2,.109,P.tyre);
    rod(g,P.nickel,[.27,.26,d*.12],[.65,.47,d*.12],.016);
    box(g,P.bronze,d*.23,.32,.198,.052,.31,.045,.012,-d*.13);
  }
  box(g,P.nickel,0,.46,0,.84,.041,.43,.011);
  egg(g,P.gum,0,.46,0,.37,.166,.154);
  weather(g,.57);
  return g;
}

export function pool(s:Stage) {
  // From the bottom of the empty pool: his wall is under them, and everyone who talks over it stands on its lip.
  bowl(s,1.72,-.62,.77);
  standBack(s,1,-.35);
  const p=s.actors, lip=.13;
  poolOfLight(p,P.fill,0,.9,-11.5,13,2.8,.5);
  for(const d of both) {
    player(s,'attendant',.35+1.12*d,lip,-10,1.15,'idle',.063,d<0);
    handcart(p,.35+.58*d,lip,-9.8);
  }
  // As far off the one at his left as his rod is long.
  player(s,'lord',.64,lip,-10,1.5,'idle',.1);
  player(s,'wheels',-2.42,lip+.05,-10,1.24,'idle',.13);
  player(s,'hero',-1.5,lip+.03,-9.9,1.2,'idle',.24);
  const velvet=player(s,'velvet',2.3,lip,-10,1.36,'idle',-.03,true);
  hover(velvet,lip+.05,.04);
  poolOfLight(p,P.violet,2.3,lip+.08,-8.1,1.8,.3,.5);
}

export function session(s:Stage) {
  bowl(s);
  const p=s.actors,r=random(173);
  ledge(p,-2.74,.39,-2.48,3.6,.32);
  stand(s,'wheels',-2.81,.412,-1.79,1.24);
  // Both arms he has for it: she has done it.
  reach(nibs(s,-1.54,.425,-1.89,1.67),-1,[-38,70,20],[-50,92,30]);
  ledge(p,2.38,1.11,-3.82,3.59,.46);
  const gate=group(p,2.37,1.76,-4.57);
  box(gate,P.deep,0,0,0,3.64,2,.42);
  for(const d of both) for(let j=0;j<3;j++) box(gate,P.iron,(1.48+j*.14)*d,0,.26,.09,2.1,.29);
  for(let j=-4;j<=4;j++) box(gate,P.iron,j*.31,.52,.24,.039,1.61,.051);
  weather(gate,2);
  for(let i=0;i<5;i++) {
    const x=.95+i*.654;
    const guard=player(s,i===0?'sergeant':'levy',x,1.12,-3.38,.954,'idle',.14,false,i);
    if(i!==0) joint(guard,'weapon').rotation.z=1.27;
    sitDown(guard,.954);
    emptySack(p,x+.21,1.08,-2.93,.55);
  }
  const sand=group(p,-4.14,-2.07,-1.57);
  // Use the faded canvas and grain colours for sand in the dome's cold
  // light. The deck's warm maple response belongs on the board alone.
  egg(sand,P.linen,0,0,0,2.23,1.19,.32);
  for(let i=0;i<920;i++) {
    const x=r()*3.28-.57,y=Math.max(0,1.18-x*x*.198)*r(),a=r()*.038;
    egg(sand,i%3?P.khaki:P.gum,x,y,.3,a,a*.53,a*.39);
  }
  weather(sand,1);
  const path:Pt[]=[[-3.12,-.637,.16],[-2.39,-1.18,.16],[-1.83,-1.33,.16],[-.72,-1.31,.16],[.57,-1.23,.16],[1.78,-1.01,.16],[3.16,-.68,.16]];
  for(const d of both) cord(p,P.tyre,path.map(([x,y,z])=>[x,y+d*.053,z]),.022);
  const a=stand(s,'hero',-2.21,-1.16,1.02,1.85,'roll',.22);
  a.rotation.z=-.68;
  const lord=stand(s,'lord',1.17,-1.12,.19,1.58,'idle',.036,true);
  reach(lord,-1,[-31,67,12],[-54,53,19]);
  // His broom stopped in the air, over her line.
  const swept=stand(s,'attendant',2.95,-.81,-.23,1.52,'idle',.06);
  reach(swept,1,[17,55,11],[-3,60,11]);
  limbs(swept).turn('crown',-.1,0,-.06);
  rope(p,.12,-1.35,.61,2.54,.59,2);
  cord(p,P.velvet,[[.12,-.82,.61],[.66,-.98,.66],[.98,-.3,.69]],.028);
}

export function lastPark(s:Stage) {
  ground(s,'bg.park.last');
  const p=s.actors;
  sheet(p,-1.31,-.13,-3.56,9.21,3.63,true);
  poolOfLight(p,P.violet,1.05,.48,-4.31,6.3,1.99,.64);
  poolOfLight(p,P.violet,-2.49,-.27,-3.16,3.36,.82,.38);
  ledge(p,0,-1.28,-.87,10,1.68);
  // Before what is his no longer, the little hand on his rod held out to it.
  const lord=stand(s,'lord',-2.86,-1.27,.21,2.5,'idle',-.2,true);
  const scuff=stand(s,'hero',.66,-1.26,.97,1.88,'idle',3.18);
  joint(scuff,'crown').rotation.x=-.3;
  const v=stand(s,'velvet',2.42,-1.28,.37,2.28,'idle',0,true);
  hover(v,-1.28,.049);
  for(const a of [v,lord,scuff]) underSheet(a);
  poolOfLight(p,P.violet,2.42,-1.18,.11,2.17,.416,.55);
}
