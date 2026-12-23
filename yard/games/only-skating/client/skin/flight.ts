import * as T from 'three';
import type { Stage } from './stage.ts';
import { P, random } from './palette.ts';
import { both, box, cord, egg, group, loft, mesh, plate, ring, rod, soot, weather, type Pt } from './materials.ts';
import { ground, poolOfLight } from './pictures.ts';
import { bendLeg, contact, joint, player, reach } from './blocking.ts';
import { hand } from './limbs.ts';
import { batches } from './batches.ts';

// The front at first light. A low sun behind the
// batteries picks a narrow slit through the bands of cold smoke.
function dawn(s:Stage,aloft=false) {
  ground(s,aloft?'bg.front.trench':'art/front');
  if(aloft) s.sea.setViewOffset(s.w,s.h,366,-59,s.w,s.h);
  const haze=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{smoke:{value:soot()},sun:{value:aloft?-.96:-2.13}},
    vertexShader:`
      varying vec2 site;
      void main(){
        site=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 site;
      uniform sampler2D smoke;
      uniform float sun;
      void main(){
        vec2 p=site-vec2(sun,1.58);
        float grit=texture2D(smoke,p*vec2(.064,.36)).g-.5;
        float high=texture2D(smoke,p*vec2(.14,1.3)).r-.5;
        float gap=smoothstep(-.17,.078,grit+.45*high);
        float d=length(p);
        vec3 c=vec3(.61,.37,.32)*exp(-abs(p.y+.23+grit*.82)*2.1);
        c+=vec3(.26,.31,.48)*exp(-abs(p.y-.33+high*.4)*1.6);
        c*=.62+.48*gap;
        c+=vec3(.79,.61,.45)*exp(-d*1.78)*(.53+gap*.54);
        c+=vec3(1.,.94,.78)*(1.-smoothstep(.276,.284,d))*(.47+gap*.63);
        c+=vec3(.5,.26,.18)*exp(-abs(p.y+.09)*49.-abs(p.x));
        gl_FragColor=vec4(c,.63*smoothstep(-.32,.62,site.y));
      }`
  });
  mesh(s.sky,haze,new T.PlaneGeometry(10,5),0,0,-55).scale.setScalar(12);
}

function hold(s:Stage) {
  const bay=group(s.actors,0,0,-6.4);
  box(bay,P.dusk,2.5,0,0,5.7,6,.5);
  for(let j=0;j<5;j++) {
    const x=.25+j*1.1;
    box(bay,P.deep,x,0,.21,.95,5.1,.27);
    for(const d of both) box(bay,P.iron,x+d*.51,0,.38,.12,5,.17,.038);
    for(let i=0;i<4;i++) box(bay,P.blue,x,-.86+i*.69,.41,.88,.61,.19,.048);
    for(let i=0;i<3;i++) rod(bay,P.steel,[x-.3+i*.26,1.06,.5],[x-.3+i*.26,2.64,.5],.08);
    box(bay,P.iron,x,1.72,.58,.99,.32,.25,.065);
    box(bay,P.ion,x,1.68,.73,.73,.098,.036);
    poolOfLight(s.actors,P.ion,x,1.68,-5.31,1.71,1.12,.55);
    for(let i=0;i<7;i++) box(bay,P.deep,x,-.21+i*.067,.55,.59,.046,.21);
  }
  const deck=group(bay,0,-1.91,1.74);
  deck.rotation.z=.215;
  box(deck,P.shadow,2.7,-.71,0,6.5,2.2,.29);
  for(let j=-4;j<=2;j++) box(deck,P.iron,2.7,j*.142,.17,6,.036,.095);
  for(let i=0;i<3;i++) {
    const x=1.72+i*1.27-i*i*.054, h=2.54-.261*i, feet=1.14-h;
    const knight=player(s,'knight',x,feet,-1.12-i*1.08,h,'idle',-.28,false,i);
    contact(s,x,feet,-1.91-i*1.08,h*.88);
    // A file of motionless helmets in the blue light of the hold.
    joint(knight,'crown').rotation.set(.054,-.04,0);
    poolOfLight(s.actors,0x0d1725,x,.03,-.31-i*1.08,h*1.91,4.92,.19+.116*i,true);
  }
  const arch=group(s.actors,0,0,-.2);
  plate(arch,P.deep,[[-5,2.57],[-4.7,1.41],[-3.86,2.13],[-.83,2.1],[.44,1.64],
    [.68,1.18],[.69,-2.6],[1.07,-2.6],[1.06,1.14],[1.53,1.65],[4.6,1.88],[4.6,2.8]],-.3,.42,.04);
  for(let i=0;i<3;i++) {
    const x=.49+i*.16;
    cord(arch,i===1?P.iron:P.blue,[[x,-1.51,.13],[x,1.11,.13],[x+.57,1.64+i*.17,.13],[4.62,1.88+i*.17,.13]],.076,false);
    rod(arch,P.shadow,[-2.2-.18*i,2.7,0],[-1.16,-.35,0],.074);
    rod(arch,P.shadow,[-3.87-.086*i,2.4,0],[-4.68,.56,0],.061);
  }
  for(let i=0;i<9;i++) {
    const x=-2.33+.152*i,y=2.37-.315*i;
    egg(arch,P.nickel,x,y,.082,.034);
    box(arch,P.iron,.77,-1.04+i*.24,.17,.49,.067,.066);
  }
  box(arch,P.iron,.81,1.49,.12,.45,.25,.32,.046,-.39);
  for(let j=0;j<3;j++) box(arch,P.vigil,.69+j*.114,1.55-.044*j,.309,.042,.14,.01,0,-.39);
  // Seat back and footwell below the sill.
  plate(arch,P.dusk,[[-4.7,-.19],[-1.66,-.45],[.84,-.38],[1,-3],[-4.7,-3]],-.6,.36);
  rod(arch,P.iron,[-4.7,-.19,0],[-1.66,-.45,0],.123);
  box(arch,P.tyre,.21,-.29,.13,.87,2.94,.42,.16);
  for(let i=0;i<9;i++) box(arch,P.shadow,.21,.81-i*.26,.38,.89,.24,.14,.067);
  for(const g of [bay,arch]) {
    weather(g,3.9,-60);
    batches(g,[],true);
  }
}

// Braid over the seams of her own long velvet coat. Cuff rings, a high
// rolled collar and a speaking tube at the jaw, no service insignia.
function uniform(v:T.Group) {
  const crown=joint(v,'crown');
  const coat=group(crown.parent!);
  loft(coat,P.dusk,[[24,9.4,7],[29,6,6],[33,6.42,6.11]],.82,.01);
  loft(coat,P.brass,[[32.3,6.5,6.2],[33,6.54,6.24]],.82);
  for(const d of both) {
    const shoulder=group(coat,d*9,26,0);
    shoulder.rotation.z=-d*.27;
    box(shoulder,P.blue,0,0,0,8.1,2.64,11,1.2);
    for(let i=0;i<7;i++) {
      const x=3.07-i*.95;
      cord(shoulder,i%2?P.brass:P.bronze,[[x,1,-4],[x,1.57,0],[x,1.38,4],[x,.42,5.47],[x,-1.42,5.69]],.4);
    }
    for(let i=0;i<3;i++) cord(coat,i%2?P.aged:P.brass,[
      [d*11,25,5],[d*9,20-i,8],[d*7.8,19-i,8.77],[d*5.5,22,9.08]],.32);
    const wrist=group(joint(v,'fore'+d));
    for(let j=0;j<3;j++) ring(wrist,P.brass,0,15+j*1.49,0,2.79,j===1?.5:.26,true);
    weather(wrist,22,-79);
    for(let j=0;j<6;j++) {
      const y=23-j*3.43,z=[8.6,8.7,8.57,7.56,6.57,6.18][j]!;
      egg(coat,P.brass,d*4.34,y,z,.75,.74,.58);
      cord(coat,P.aged,[[0,y-.51,z],[d*2.51,y-.67,z+.32],[d*4.4,y,z]],.21);
    }
  }
  cord(coat,P.bronze,[[0,29,6.91],[0,24,9.14],[0,16,9.15],[0,10,7.56],[0,1,7.44]],.21);
  weather(coat,39,-27);
  const phones=group(crown);
  rod(phones,P.deep,[6,-1,.22],[9,-1,.22],3.45);
  rod(phones,P.nickel,[8.5,-1,.22],[9.44,-1,.22],2.92);
  rod(phones,P.blue,[9.43,-1,.22],[9.87,-1,.22],2.54);
  rod(phones,P.ion,[9.87,-1,.22],[9.98,-1,.22],.68);
  cord(phones,P.tyre,[[8,-1,0],[8,4,0],[5,9,0],[0,10.44,0],[-6,8,0],[-8,-1,0]],.64);
  cord(phones,P.nickel,[[9,-2.5,.41],[9,-4,4],[6,-5,7],[3,-5.7,8]],.21);
  egg(phones,P.tyre,3,-5.7,8,1.75,.69,.85);
  weather(phones,20,-62);
}

// The control column and both grips live in the same space as the
// wrists. Seat the fingers round each handle as the yoke banks left.
function controls(v:T.Group) {
  const column=group(joint(v,'stance'));
  rod(column,P.shadow,[-28,16,19],[-28,54,19],3.21);
  rod(column,P.nickel,[-28,42,19],[-28,54,19],2.31);
  rod(column,P.iron,[-38,53,9],[-18,52,29],2);
  for(const d of both) {
    const x=-28+10*d, z=19+10*d;
    rod(column,P.iron,[x,51.7,z],[x,64,z],1.64);
    rod(column,P.tyre,[x,55,z],[x,63,z],1.95);
    rod(column,P.brass,[x,63,z],[x,64,z],2.1);
    egg(column,P.vigil,x,64,z,1.32,.91,1.32);
    reach(v,d,d>0?[4,51,20]:[-23,52,-2],[x+1.36,59,z]);
    joint(v,'fist'+d).visible=false;
    hand(group(column,x,59,z+1.08),P.boot,false,.94);
  }
  weather(column,55);
}

function dash(s:Stage) {
  const console=group(s.actors,-3.62,-1.32,3.43);
  console.rotation.z=-.19;
  plate(console,P.blue,[[-2,1.18],[.42,1.18],[1.08,.47],[1.08,-2],[-2,-2]],-.96,.91,.067);
  box(console,P.iron,-.59,1.15,.037,2.14,.13,.57,.033);
  for(let i=0;i<3;i++) {
    const dial=group(console,-.68+i*.59,.58,.07);
    dial.scale.setScalar(i===1?1:.75);
    rod(dial,P.tyre,[0,0,0],[0,0,.05],.34);
    ring(dial,P.steel,0,0,.06,.31,.036);
    ring(dial,P.ion,0,0,.08,.241,.009);
    for(let j=-9;j<=9;j++) {
      const a=j*.274;
      box(dial,j>6?P.vigil:P.ice,-.214*Math.sin(a),.214*Math.cos(a),.081,.014,.049,.018,0,a);
    }
    const a=.83-i*1.06;
    rod(dial,P.blush,[0,0,.08],[.21*Math.sin(a),.21*Math.cos(a),.08],.014);
    egg(dial,P.brass,0,0,.117,.049);
  }
  for(let i=0;i<12;i++) for(let j=0;j<4;j++) {
    const x=-1.08+i*.164,y=-.07-j*.159;
    box(console,P.deep,x,y,.09,.141,.136,.21,.024);
    box(console,j===2?P.iron:(i+3*j)%5?P.ion:P.vigil,x,y,.202,.089,.035,.055,.01);
  }
  weather(console,2.1,-62);
  batches(console,[],true);
  poolOfLight(s.actors,P.ion,-3.32,-.93,4,2.64,1.21,.23);
}

export function pilot(s:Stage) {
  dawn(s,true);
  hold(s);
  const v=player(s,'velvet',-.18,-3.85,1.37,5.95);
  const head=joint(v,'crown');
  head.parent!.rotation.y=-.52;
  head.parent!.updateMatrix();
  head.rotation.set(.068,-.41,-.135);
  joint(v,'board').visible=false;
  for(const d of both) joint(v,'sleeve'+d).position.set(7.82*d,24,0).applyMatrix4(head.parent!.matrix);
  uniform(v);
  controls(v);
  dash(s);
  poolOfLight(s.actors,P.fill,-.79,1.15,.28,3.48,3.07,.41);
  poolOfLight(s.actors,P.ion,-1.37,-.76,4.17,2.61,1.74,.184);
}

// Developed from the four lamps, recessed square hatch and paired short
// outriggers of the far ships in world.ts. Positive X runs towards the bow.
// All sill, ramp and keel heights are measured from the same flat underside.
function nacelle(hull:T.Group,side:number) {
  const wing=group(hull,1.05,1.06,1.04*side);
  wing.scale.z=side;
  box(wing,P.shadow,1,0,.48,2.14,.65,1.33,.083);
  for(let j=0;j<5;j++) box(wing,P.iron,.26+j*.36,.3,.38,.27,.214,1.13,.056);
  const pod=group(wing,.063,0,1.06);
  plate(pod,P.blue,[[0,.31],[.33,.62],[2.36,.62],[2.75,.14],[2.47,-.57],
    [.21,-.57],[0,-.33]],-.43,.86,.056);
  for(const x of [.53,2.03]) {
    rod(pod,P.tyre,[x,-.36,0],[x,-.77,0],.46,.37,28);
    ring(pod,P.steel,x,-.66,0,.40,.057,true);
    rod(pod,P.ion,[x,-.74,0],[x,-.81,0],.38,.32,28);
    rod(pod,P.shadow,[x,-.81,0],[x,-.88,0],.35,.39,28);
    for(let j=0;j<5;j++)
      box(pod,P.nickel,x-.26+j*.13,-.538,.367,.043,.22,.1,.009);
  }
  rod(pod,P.deep,[-.15,0,0],[.23,0,0],.47,.51,32);
  for(const [x,r] of [[-.17,.45],[-.184,.36],[-.196,.15]] as const)
    ring(pod,P.iron,x,0,0,r,.058).rotation.y=Math.PI/2;
  for(let i=0;i<14;i++) {
    const a=i*Math.PI/7;
    box(pod,P.steel,-.176,Math.sin(a)*.251,Math.cos(a)*.251,.034,.055,.19).rotation.x=-a;
  }
  egg(pod,P.ion,-.23,0,0,.042,.088,.088);
  for(let j=0;j<3;j++) {
    const g=group(pod,.55+j*.661,.043,.44);
    box(g,P.iron,0,0,0,.618,.95,.126,.047);
    box(g,P.dusk,0,.05,.063,.46,.58,.068,.023);
    for(let i=0;i<6;i++) box(g,P.nickel,0,.255-i*.085,.11,.449,.032,.061,.008,-.046);
    for(const d of both) for(const k of both) egg(g,P.bronze,d*.244,k*.387,.066,.028);
  }
  rod(pod,P.deep,[.18,.57,.31],[2.31,.57,.31],.084);
  box(pod,P.vigil,.1,.47,.16,.061,.081,.286);
  for(let j=0;j<3;j++) box(pod,P.ion,.51+j*.111,-.346,.514,.061,.043,.026);
}

function transport(s:Stage) {
  const hull=group(s.actors,-.69,-.903,0);
  hull.rotation.y=.68;
  const side: [number,number][]=[[.01,.11],[.01,2.38],[.31,2.67],[3.62,2.67],
    [4.18,2.39],[5.27,1.33],[5.27,.63],[4.61,.12]];
  plate(hull,P.blue,side,-1.19,2.38,.063);
  box(hull,P.shadow,2.41,.106,0,4.78,.21,2.39,.062);
  box(hull,P.iron,1.92,2.71,0,3.27,.12,1.81,.035);
  for(let i=0;i<4;i++) {
    const x=.48+i*.84;
    box(hull,P.shadow,x,2.75,.11,.64,.145,1.51,.035);
    for(let j=0;j<6;j++) box(hull,P.iron,x-.21+j*.083,2.811,.11,.036,.07,1.33);
  }
  for(const d of both) {
    const flank=group(hull);
    flank.scale.z=d;
    plate(flank,P.iron,[[3.59,2.43],[4.13,2.32],[5.23,1.31],[3.66,1.31]],1.23,.075,.029);
    plate(flank,P.tyre,[[3.76,2.26],[4.09,2.19],[4.89,1.44],[3.78,1.44]],1.31,.035,.012);
    plate(flank,P.tile,[[3.83,2.16],[4.06,2.11],[4.64,1.53],[3.83,1.53]],1.36,.02,.015);
    rod(flank,P.shadow,[4.14,2.13,1.4],[4.14,1.42,1.4],.046);
    box(flank,P.iron,4.6,.89,1.19,1.29,.56,.19,.074);
    for(let j=0;j<6;j++) box(flank,P.deep,4.21+j*.14,.91,1.293,.071,.34,.07,.012,-.154);
    for(let i=0;i<5;i++) {
      const x=.42+i*.66;
      box(flank,i%2?P.iron:P.blue,x,1.45,1.23,.61,2.22,.18,.052);
      box(flank,P.shadow,x,2.03,1.34,.49,.72,.11,.046);
      box(flank,P.slate,x,2.03,1.41,.38,.58,.09,.026);
      box(flank,P.shadow,x,2.47,1.33,.36,.086,.041);
      for(const k of both) egg(flank,P.brass,x+k*.124,2.47,1.36,.025);
    }
    for(const y of [.28,1.56,2.61])
      rod(flank,P.nickel,[.14,y,1.31],[3.39,y,1.31],.043);
    box(flank,P.shadow,2.66,.19,1.23,3.86,.22,.24,.052);
    for(let j=0;j<10;j++) box(flank,P.steel,1.09+j*.359,.21,1.36,.156,.21,.092,.012);
    rod(flank,P.deep,[3.07,2.68,.72],[2.9,3.27,.72],.033,.012);
    nacelle(hull,d);
  }
  // The bay recedes into darkness between thick jambs. Four hooded
  // lamps and an inclined, ribbed tongue are all there is at this end.
  box(hull,P.fissure,-.071,1.28,0,.043,1.91,1.81);
  for(let j=0;j<3;j++) {
    const w=1.79-.28*j;
    box(hull,P.dusk,-.108,2.14-.14*j,0,.04,.084,w);
    for(const d of both) box(hull,P.shadow,-.122,1.34-.14*j,d*w*.5,.045,1.61,.051);
    box(hull,P.tile,-.145,2.137-.14*j,-.19,.027,.027,w*.42);
  }
  for(const d of both) {
    const z=d*1.091;
    box(hull,P.iron,-.11,1.36,z,.34,2.29,.42,.069);
    box(hull,P.shadow,-.28,1.32,z,.11,1.83,.23,.028);
    rod(hull,P.nickel,[-.36,.47,z],[-.36,2.13,z],.061);
    for(let j=0;j<4;j++) box(hull,P.iron,-.36,.53+j*.51,z,.13,.144,.27,.02);
    box(hull,P.ion,-.19,1.72,z*.79,.043,.7,.082);
    box(hull,P.vigil,-.33,2.28,z,.056,.083,.19);
  }
  box(hull,P.shadow,-.22,2.431,0,.49,.384,1.91,.054);
  for(let j=0;j<4;j++) {
    const z=-.66+j*.44;
    box(hull,P.iron,-.46,2.41,z,.161,.29,.412,.042);
    box(hull,P.ion,-.55,2.426,z,.041,.159,.298,.01);
  }
  box(hull,P.shadow,-.07,.238,0,.35,.37,2.47,.056);
  const ramp=group(hull,-.12,.413,0);
  ramp.rotation.z=.167;
  box(ramp,P.iron,-.979,-.068,0,2.091,.136,1.89,.017);
  for(let j=0;j<12;j++) {
    const x=-.114-j*.17;
    box(ramp,P.shadow,x,.014,0,.098,.039,1.69,.01);
    for(const d of both) box(ramp,j%2?P.tyre:P.aged,x,-.066,d*.953,.14,.104,.019,.007,-.28);
  }
  for(const d of both) {
    const z=d*.92;
    rod(hull,P.shadow,[-.274,1.14,z],[-.92,.49,z],.064);
    rod(hull,P.nickel,[-.92,.49,z],[-1.13,.25,z],.041);
    egg(hull,P.iron,-1.13,.25,z,.085);
  }
  weather(hull,3,-19);
  batches(hull,[],true);
}

function downdraft(s:Stage) {
  const p=s.actors,r=random(1288);
  contact(s,1.18,-1.126,-1,5.5);
  contact(s,-2.17,-1.142,-1.25,1.95);
  poolOfLight(p,P.fill,.69,-1.007,-.74,7.1,.191,.86);
  poolOfLight(p,P.ice,-2.04,-1.033,.21,2.17,.115,.84);
  for(const x of [1.83,3]) {
    poolOfLight(p,P.ion,x,-.915,2.01,1.36,.639,.53);
    poolOfLight(p,P.ice,x,-1.076,2.11,1.31,.117,.84);
    for(let i=0;i<110;i++) {
      const u=(r()-.5)*3.43,y=-1.11+r()**3*.318;
      rod(p,i%5?P.clay:P.ion,[x+u,y,2.12],[x+u*1.09,y+r()*.033,2.12],.003+r()*.006,.001);
    }
  }
  // Ruts in the water, broken by the wash from the lift engines.
  for(let i=0;i<160;i++) {
    const x=r()*9.2-4.6, y=-1.29-r()*1.36;
    const w=.05+r()**3*.47;
    egg(p,i%4?P.clay:P.steel,x,y,2.56,w,.002+r()*.009,.016,.016);
  }
}

export function disembark(s:Stage) {
  dawn(s);
  transport(s);
  downdraft(s);
  // The sole on the lower tread leads. Leave daylight below the end
  // of the ramp and separate the strides of the successive knights.
  for(const [i,[x,y,h]] of ([
    [-.67,-.454,1.23],[-1.64,-.66,1.33],[-3.074,-1.187,1.61]
  ] as Pt[]).entries()) {
    const a=player(s,'knight',x,y,.33+i*.8,h,'idle',-.59-i*.065,false,i);
    const lead=i===1?20:14, back=i===0?10:16;
    bendLeg(a,-1,[-15,29,11],[-lead,6.9,6]).rotation.z=i===2?0:.17;
    bendLeg(a,1,[7,27,1],[back,i===0?7:13,-7]).rotation.z=i===2?-.42:.18;
    if(i===2) {
      const hammer=joint(a,'weapon');
      hammer.rotation.z=.31;
      hammer.updateMatrix();
      for(const d of both) {
        const grip=new T.Vector3(0,d===1?0:15,0).applyMatrix4(hammer.matrix);
        reach(a,d,[-7+d*21,52,18],grip.toArray());
        joint(a,'fist'+d).rotation.z=hammer.rotation.z;
      }
      contact(s,x-.19,y,1.45,h);
    } else contact(s,x,y,.18+i*.7,1.02);
  }
  poolOfLight(s.actors,P.ion,-.99,1.02,-1.48,2.74,2.23,.4);
}
