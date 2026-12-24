import * as T from 'three';
import { P, random } from './palette.ts';
import { box, both, canvas, group, cord, egg, plate, rod, loft, ring, weather, mesh, type Pt } from './materials.ts';
import { wheel } from './props.ts';
import { chain } from './monuments.ts';
import { ground, poolOfLight } from './pictures.ts';
import { standBack, type Stage } from './stage.ts';
import { player, stand, wall, joint, reach, hover, wallShadow, contact, ledge } from './blocking.ts';
import { limbs, type Limbs } from './limber.ts';

/** Cloth and leather in the light of the bodies out of files (studio-light.ts). */
const worn = (color: number, map: T.Texture | null = null) => new T.MeshStandardMaterial({ color: map ? 0xffffff : color, map, roughness: .92, metalness: 0, side: T.DoubleSide });

/** Nibs's kerchief: tied at his neck, its corner on his chest, stained by a dinner. It lies on him as he stands. */
function kerchief(his: Limbs): T.Mesh {
  const c = canvas(256, 256), r = random(907);
  c.fillStyle = '#56251f'; c.fillRect(0, 0, 256, 256);
  // Spots washed thin, folds, and what he has eaten.
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(206,182,142,${.2+r()*.3})`; c.beginPath(); c.arc((i%10)*27+(Math.floor(i/10)%2)*13+r()*4, Math.floor(i/10)*29+8+r()*4, 3.4+r()*1.6, 0, 7); c.fill(); }
  for (let i = 0; i < 22; i++) { const x = 18+r()*220; c.strokeStyle = i%3 ? 'rgba(20,8,8,.42)' : 'rgba(178,96,74,.3)'; c.lineWidth = 2+r()*7; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x+(128-x)*.2, 120, x+(128-x)*.9, 256); c.stroke(); }
  for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(34,22,16,${.14+r()*.3})`; c.beginPath(); c.ellipse(r()*256, 40+r()*216, 6+r()*26, 5+r()*16, r()*3, 0, 7); c.fill(); }
  const cloth = new T.CanvasTexture(c.canvas), shape = new T.PlaneGeometry(1, 1, 14, 12), at = shape.getAttribute('position');
  cloth.colorSpace = T.SRGBColorSpace;
  // From his left collar round under the chin to his right: three corners, hanging by two of them. Past his chest there is
  // his arm, or nothing: the cloth goes round behind there.
  const most = his.front('body', -7, 55, 5);
  for (let i = 0; i < at.count; i++) {
    const across = at.getX(i)*2, down = .5-at.getY(i), x = -7+12*across*(1-down**1.7), y = 65+3*across*across*(1-down)-15*down;
    const round = most+1-13*across*across*(1-down);
    at.setXYZ(i, x, y, Math.min(round+4, Math.max(round, his.front('body', x, y, 4)))+1.2+.9*Math.sin(8*across+5*down)*(1-.7*down));
  }
  shape.computeVertexNormals();
  return new T.Mesh(shape, worn(0x56251f, cloth));
}

/** A Greedygut with nothing in his hands. The strap that held his crate has left a cuff round his wrist. */
function unladen(a:T.Group): Limbs {
  const his=limbs(a);
  his.without('weapon-crate');
  const wrist=his.hand(-1), cuff=new T.Group(), hem=[[3.4,-3.6],[6.5,-4.3],[7.1,-3.6],[6.7,0],[6.2,3.6],[5.6,4.3],[3.2,3.4]] as const;
  cuff.add(new T.Mesh(new T.LatheGeometry(hem.map(([r,y])=>new T.Vector2(r,y)),24),worn(0x3c2a1e)));
  for(const y of [-2.2,1.9]) {
    const strap=new T.Mesh(new T.TorusGeometry(6.7-.12*y,.55,6,24),worn(0x1f1712));
    strap.rotation.x=Math.PI/2; strap.position.y=y;
    cuff.add(strap);
  }
  cuff.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.7,.42,.43).normalize());
  cuff.position.set(8.4,-5,-5.2);
  wrist.add(cuff);
  return his;
}

// The same young Greedygut through the front and into the dome: a head too big for him, a kerchief at his neck and nothing
// in his hands.
export function nibs(s:Stage,x:number,y:number,z:number,h:number,yaw=0) {
  const a=player(s,'brute',x,y,z,h,'idle',yaw), his=unladen(a);
  joint(a,'crown').scale.multiplyScalar(1.1);
  const neck=group(joint(a,'chest'));
  neck.add(kerchief(his));
  his.pinned(neck,[0,0,0]);
  return a;
}

/** The door Nibs rides: a real one, four wheels on its straps, its brass handle still on. */
export function nibsDoor(p:T.Object3D,x:number,y:number,z:number,k=1) {
  const door=group(p,x,y,z);
  door.scale.setScalar(k);
  door.rotation.z=-.37;
  box(door,P.bark,0,0,0,.866,1.79,.138,.027);
  for(let j=-2;j<=2;j++) box(door,j%2?P.rubbed:P.wood,j*.155,0,.066,.147,1.69,.051,.019);
  for(const d of both) {
    box(door,P.iron,0,d*.58,.126,.778,.116,.08,.014);
    rod(door,P.nickel,[-.387,.58*d,.199],[.387,.58*d,.199],.047);
    for(const u of both) wheel(door,u*.329,d*.58,.27,.121,P.wax).rotation.y=.4;
  }
  ring(door,P.brass,.29,.048,.14,.088,.022);
  box(door,P.bronze,.29,.129,.13,.082,.12,.031);
  weather(door,1.93,-46);
  return door;
}

function load(p:T.Object3D,x:number,y:number,z:number,w:number,crater=true) {
  const g=group(p,x,y,z);
  g.scale.setScalar(w);
  if(crater) {
    const rock=group(g);
    rock.rotation.x=.3;
    loft(rock,P.mud,[[-.29,.16,.24],[-.18,.42,.36],[-.023,.49,.41],[0,.39,.39]],.83,.14,.04,49);
    ring(rock,P.stone,0,0,0,.36,.051,true);
    egg(rock,P.deep,0,0,0,.351,.035,.34);
    const r=random(98);
    for(let i=0;i<63;i++) {
      const t=i*.67;
      egg(rock,i%2?P.mud:P.war,.432*Math.cos(t),-.013,.417*Math.sin(t),.036+r()*.04,r()*.086,.065);
    }
    for(let i=0;i<6;i++) {
      const u=i*.102-.34;
      rod(rock,P.iron,[u,.046,-.32],[u-.057,r()*.21+.079,-.29],.012);
    }
  } else {
    ledge(g,0,0,0,1,.21);
    for(let j=0;j<6;j++) box(g,P.steps,-.38+j*.094,.017*j,0,.1,.046+.034*j,.21);
    rod(g,P.iron,[-.44,.15,0],[.18,.37,0],.017);
    for(let j=0;j<3;j++) rod(g,P.nickel,[-.4+j*.25,0,0],[-.4+j*.25,.16+j*.088,0],.018);
  }
  for(const d of both) {
    chain(g,d*.45,-.08,.23,42,.026);
    ring(g,P.brass,.45*d,-.08,.23,.034,.009);
    chain(g,d*.32,.03,-.33,48,.022);
  }
  weather(g,.84,-40);
  poolOfLight(p,P.fill,x,y-.35*w,z-.45,w*1.8,w,.44);
}

function cauldron(p:T.Object3D,x:number,y:number,z:number,h:number) {
  const g=group(p,x,y,z); g.scale.setScalar(h);
  loft(g,P.iron,[[0,.49,.52],[.13,.68,.64],[.43,.77,.73],[.96,.74,.71],[1,.72,.71]]);
  for(const t of [.16,.83,1]) ring(g,t===1?P.nickel:P.bronze,0,t,0,t<.2?.69:.749,.037,true);
  for(const d of both) ring(g,P.iron,d*.76,.69,0,.158,.044);
  for(let i=-5;i<=5;i++) egg(g,P.brass,.73*Math.sin(i*.23),.755,.72*Math.cos(i*.23),.026);
  weather(g,1);
  for(let i=0;i<7;i++) poolOfLight(p,P.pewter,x+h*.29*Math.sin(i*4),y+h*(1.16+.16*i),z,h,h*1.2,.27);
}

function sandbags(p:T.Object3D,x:number,y:number,z:number,n:number,rows:number) {
  const g=group(p,x,y,z), r=random(68);
  for(let j=0;j<rows;j++) for(let i=0;i<n;i++) {
    const b=group(g,(i-(n-1)/2)*.61+j%2*.28,-j*.203,r()*.09);
    b.rotation.z=r()*.11-.06;
    box(b,i%2?P.drab:P.fern,0,0,0,.67,.248,.45,.096);
    cord(b,P.khaki,[[-.31,0,.15],[0,-.031,.227],[.32,.01,.16]],.009);
    egg(b,P.drab,.325,.02,0,.074,.05,.11);
  }
  weather(g,1.75,-29);
}

function planks(p:T.Object3D,x:number,y:number,z:number,w:number) {
  const g=group(p,x,y,z);
  for(let j=0;j<19;j++) {
    const a=group(g,(j-9)*w/19,.028*Math.sin(j*46),0);
    a.rotation.set(.35,.03,.035*Math.sin(j*37));
    box(a,j%3?P.hide:P.rubbed,0,0,0,w/20,.126,.94,.024);
    for(const d of both) egg(a,P.iron,d*w/67,.071,.33,.023);
  }
  weather(g,2,-32);
}

export function dinner(s:Stage,his=true) {
  ground(s,'bg.front.trench');
  const p=s.actors;
  load(p,-.94,1.53,-3.4,1.82);
  if(his) {
    cauldron(p,-2.49,.038,-2.04,.87);
    const cook=player(s,'cook',-3.65,.068,-1.9,.655,'idle',.08,true);
    joint(cook,'weapon').rotation.z=.93;
  }
  ledge(p,-3.12,.037,-2.25,2.92,.39);
  // An open hand held up, well off hers.
  const n=nibs(s,1.95,-2.28,.09,3.98), arms=limbs(n);
  arms.turn('chest',.08,0,.07);
  arms.turn('crown',.06,.16,.06);
  reach(n,-1,[-37,46,24],[-46,66,40]);
  sandbags(p,2.37,-1.45,.95,8,7);
  stand(s,'hero',-1.61,-1.27,1.9,1.68,'idle',.1);
  planks(p,-2.17,-1.35,1.01,4.58);
  poolOfLight(p,P.flare,1.11,1.35,-2.1,4.41,3.31,.26);
}

// Split through the maple, one truck on each half.
function snapped(p:T.Object3D,x:number,y:number,z:number,angle:number) {
  const g=group(p,x,y,z);
  g.rotation.z=angle;
  plate(g,P.maple,[[-.07,.025],[.04,.018],[-.023,-.024],[.14,-.022],[.52,-.022],[.79,.059],[.82,.11],[.71,.112],[.49,.044],[.07,.043]],-.174,.35,.006);
  box(g,P.tyre,.301,.045,0,.49,.016,.354);
  box(g,P.tyre,.67,.086,0,.29,.018,.354,0,.26);
  box(g,P.iron,.476,-.072,0,.12,.096,.147);
  for(const d of both) wheel(g,.476,-.124,.145*d,.082);
  weather(g,1,-43);
  return g;
}

export function bunker(s:Stage) {
  ground(s,'bg.front.trench');
  const p=s.actors;
  // The eye is near the floor. The light of the slit in the wall falls on the pegs, and he is down where they are.
  standBack(s,1,-.3);
  wall(p,0,1.9,-6,10.4,7);
  box(p,P.iron,0,1.72,-5.6,9.4,.62,.2);
  box(p,P.edge,0,1.72,-5.48,9.1,.3,.05);
  for(const [w,h,k] of [[13,.52,1],[9,1.9,.7]] as const) poolOfLight(p,P.bone,.3,1.72,-5.3,w,h,k);
  poolOfLight(p,P.bone,-1.5,-.9,-5.2,4.6,3.4,.62);
  sandbags(p,0,-1.1,-5,17,3);
  planks(p,0,-1.28,-1.4,9.4);
  const w=stand(s,'wheels',-1.5,-1.28,1.2,3.5,'idle',.14);
  joint(w,'crown').rotation.set(.2,.42,0);
  const n=nibs(s,1.95,-1.47,-2.2,3.66), his=limbs(n);
  his.turn('chest',.2,0,.7);
  his.turn('crown',-.1,.1,-.12);
  reach(n,-1,[-46,30,22],[-63,34,46]);
  const held=snapped(his.hand(-1),-6,-4,8,.78);
  held.scale.setScalar(34);
  contact(s,1.95,-1.2,-3.2,3.4);
  poolOfLight(p,P.bone,.3,-1.08,-1.1,5.6,.7,.5);
}

export function fire(s:Stage,his=true) {
  ground(s,'bg.front.trench');
  const p=s.actors;
  wall(p,-1.84,.65,-3.73,6.16,5.1);
  sandbags(p,-.9,-1.49,-2.46,17,4);
  poolOfLight(p,P.fill,-1.71,.77,-3.35,5.73,4.79,.43);
  poolOfLight(p,P.wick,-1.74,-.04,-3.28,4.35,3.94,.28);
  if(his) {
    const cook=stand(s,'cook',2.57,-1.27,.11,2.29);
    const blade=joint(cook,'weapon');
    blade.position.set(-48,45,24);
    blade.rotation.z=.19;
    reach(cook,-1,[-44,57,4],[-48,45,27]);
    poolOfLight(blade,P.violet,-11,32,-3,69,79,.63);
  }
  const v=stand(s,'velvet',-.52,-1.29,1.04,2.32,'idle',.17);
  hover(v,-1.29,.042);
  reach(v,1,[26,57,7],[49,63,17]);
  reach(v,-1,[-16,62,9],[-26,82,11]);
  joint(v,'fist-1').rotation.z=-.17;
  joint(v,'crown').rotation.y=-1.07;
  wallShadow(s,v,-1.64,.039,-3.14,1.45,-.24,true);
  poolOfLight(p,P.violet,.23,.89,.69,2.09,2.35,.39);
  const coals=group(p,-1.58,-1.28,-.28), r=random(611);
  for(let i=0;i<61;i++) {
    const x=(r()-.5)*.64,y=r()**3;
    rod(coals,i%4?P.wick:P.ice,[x,.05+y,0],[x-.023,y+.08+r()*.13,0],.005+.025*(1-y)**6,.002);
  }
  for(let j=0;j<3;j++) box(coals,P.iron,0,j*.109,.1,.88,.054,.49,.011);
  for(const d of both) rod(coals,P.iron,[d*.39,-.096,.27],[d*.34,.35,.27],.039);
  poolOfLight(coals,P.wick,0,.36,.05,1.86,1.77,.61);
  poolOfLight(coals,P.wick,0,.31,.04,1.39,.42,.66);
  sandbags(p,-3.44,-1.29,1.85,4,6);
  const scuff=player(s,'hero',-2.98,-2.5,3.23,2.99,'land',2.89,true);
  joint(scuff,'crown').rotation.x=-.32;
  reach(scuff,1,[25,36,4],[21,25,14]);
}

// The highway's broken paint leads to the blue inside the ribs. The two
// hoists at its mouth carry a stair and a torn-out crater at different depths.
// The run's page has it at the end of the road (`thing.dome`).
export function dome(p:T.Object3D,x:number,y:number,z:number,w:number) {
  const g=group(p,x,y,z);
  g.scale.setScalar(w);
  const sky=new T.MeshBasicMaterial({color:0x456795});
  mesh(g,sky,new T.CircleGeometry(.5,96,0,Math.PI)).scale.y=.694;
  const r=random(711);
  for(let i=0;i<97;i++) {
    const u=(r()-.5)*.93,h=.014+.062*r();
    box(g,P.dome,u,h*.5,.018,.018,h,.016);
    if(i%3===0) box(g,P.flare,u,h,.023,.002,.003,.004);
  }
  for(let j=-6;j<=6;j++) {
    const points:Pt[]=[];
    for(let i=0;i<=18;i++) {
      const a=i*Math.PI/36;
      points.push([.5*Math.sin(j*Math.PI/12)*Math.cos(a),.347*Math.sin(a),.031]);
    }
    cord(g,P.dusk,points,.008);
    cord(g,P.nickel,points.map(([a,b,c])=>[a+.002,b,c+.006]),.0023);
  }
  for(let i=1;i<5;i++) {
    const h=.076*i,v=.5*Math.sqrt(1-(h/.347)**2);
    cord(g,P.iron,[[-v,h,.047],[0,h-.018,.047],[v,h,.047]],.0057);
  }
  box(g,P.slate,0,.014,.04,1.062,.064,.072);
  box(g,P.iron,0,.07,.073,.24,.15,.04);
  box(g,P.deep,0,.06,.094,.193,.126,.026);
  for(let i=-23;i<24;i++) if(Math.abs(i)>5) {
    box(g,P.nickel,i*.022,.026,.08,.009,.076,.026);
    egg(g,P.ion,i*.022,.05,.095,.0026);
  }
  weather(g,.47);
  poolOfLight(g,P.ion,.09,.138,.025,.78,.32,.44);
  poolOfLight(g,P.fill,0,.01,.117,1.27,.19,.54);
}

function highway(s:Stage) {
  ground(s,'bg.front.trench');
  const p=s.actors;
  const road=group(p,0,0,-4.72);
  plate(road,P.asphalt,[[-.42,.03],[.48,.03],[6.6,-2.6],[-6.6,-2.6]],0,.03,0);
  for(const d of both) {
    rod(road,P.nickel,[d*.43,.03,.02],[d*6.68,-2.62,.021],.016,.097);
    rod(road,P.chalk,[d*.31,.03,.04],[d*6.42,-3,.04],.009,.074);
    for(let j=0;j<10;j++) {
      const t=j*j*.034;
      box(road,P.iron,d*(.52+2.27*t),.047-t,.08,.081+t*.09,.166+t*.22,.13);
      box(road,P.linen,d*(.52+2.27*t),.107-t*.91,.15,.074+t*.07,.024+t*.08,.02);
    }
  }
  for(let j=1;j<9;j++) box(road,P.ochre,0,-j*j*.043,.044,.021+j*.017,j*.044,.01);
  weather(road,3,-61);
  poolOfLight(p,P.fill,.04,-.37,-4.42,5.12,1.02,.34);
}

// Seen from where she stands: the Cook has the young one by the shoulder, and wants her brought.
export function road(s:Stage) {
  highway(s);
  standBack(s,.62,.2,1);
  const p=s.actors;
  dome(p,-1.57,.16,-5.64,3.89);
  cauldron(p,-3.55,.19,-3.39,.91);
  sandbags(p,-1.88,.01,-3.86,9,3);
  const table=group(p,-1.36,.056,-1.97);
  box(table,P.hide,0,0,0,5.97,.138,.62,.018);
  for(const d of both) {
    for(const x of [-2.71,0,2.71]) rod(table,P.scrap,[x,-.036,0],[x+.26*d,-.97,0],.061);
    for(let j=0;j<7;j++) {
      const x=-2.14+.76*j;
      rod(table,P.pewter,[x,.07,d*.16],[x,.136,d*.16],.14,.218);
      box(table,P.brass,x+.28,.087,d*.16,.042,.032,.25);
    }
  }
  box(table,P.linen,-2.6,.08,.04,.53,.04,.61,.031);
  box(table,P.bone,-2.6,-.206,.33,.53,.59,.053,.027);
  weather(table,1.4,-54);
  // The two who brought him in: one shoves him on, one looks on from behind.
  const shoves=player(s,'brute',-1.32,-.98,-1.2,2.2,'idle',0,true,1), pushed=unladen(shoves);
  pushed.turn('chest',0,0,.34);
  reach(shoves,-1,[-40,50,24],[-66,46,30]);
  const looks=player(s,'brute',1.02,-.72,-2,2.3,'idle',-.12,false,3), down=unladen(looks);
  down.turn('chest',0,0,-.08);
  down.turn('crown',.1,0,.24);
  const boy=nibs(s,-.16,-1.22,.1,1.8), his=limbs(boy);
  boy.scale.x*=-1;
  his.turn('chest',0,0,-.1);
  his.turn('crown',0,.12,-.12);
  reach(boy,-1,[-36,42,18],[-34,18,26]);
  const cook=stand(s,'cook',2.72,-1.31,.5,2.2,'idle',-.024);
  joint(cook,'weapon').visible=false;
  reach(cook,-1,[-45,40,9],[-64,38,20]);
  poolOfLight(p,P.flare,.17,.32,-1.63,3.96,2.64,.31);
}

export function journey(s:Stage,his=true) {
  highway(s);
  const p=s.actors;
  dome(p,-.27,.06,-6.34,6.16);
  load(p,-1.36,1.27,-4.05,.88,false);
  load(p,.29,.76,-3.43,1.04);
  for(let j=0;j<4;j++) player(s,his&&j===3?'cook':'brute',3.06+j*.42,.5+j*.035,-2.8,.432,'march',2.72,false,j);
  ledge(p,2.99,.56,-3.04,3.12,.61).rotation.z=.067;
  stand(s,'wheels',-2.36,-1.28,.36,1.72);
  stand(s,'hero',-.78,-1.36,1.22,1.46,'idle',.16);
  const n=nibs(s,2.56,-1.31,.61,2.26);
  reach(n,-1,[-40,51,23],[-56,40,30]);
  nibsDoor(p,1.04,-.41,1.16);
  contact(s,2.52,-1.29,-.66,2.13);
}

/** The pump room (story a4-rest): Velvet's bed rolled up on its hook over the stove, never used, and the three who found it. */
export function pumpRoom(s:Stage) {
  ground(s,'pump-room');
  const p=s.actors;
  poolOfLight(p,P.wick,-3.5,-.35,-2.6,4.4,3.2,.3);
  const w=stand(s,'wheels',-2.25,-1.3,.5,2.2,'idle',.3);
  joint(w,'crown').rotation.set(-.12,.3,0);
  const scuff=stand(s,'hero',-.45,-1.3,.7,1.9,'idle',2.7);
  joint(scuff,'crown').rotation.x=-.3;
  // He has his hand at his chin: a bed nobody slept in.
  const n=nibs(s,2.3,-1.25,.1,3,-.2), his=limbs(n);
  his.turn('crown',-.06,.14,-.1);
  reach(n,-1,[-40,36,30],[-30,50,56]);
  contact(s,2.3,-1.27,-.8,3.1);
  poolOfLight(p,P.fill,2.4,.6,-2.4,4.6,3.8,.3);
}
