import * as T from 'three';
import { both, box, canvas, cord, egg, group, loft, mesh, plate, rgb, ring, rod, soot, type Pt } from './materials.ts';
import { levels } from './terraces.ts';
import { SET } from '../shape.tsx';
import { P, random } from './palette.ts';
import { sign } from './signs.ts';

// Inside the dome the only light is from the four cuts in the concrete
// and any cracks carried into the park. White concrete has no patina.
export function surface(width:number, beyond:boolean, finish:'sheet'|'concrete'|'rail'|'pipe'|'wall', dye=0xffffff) {
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,
    defines:{ [finish.toUpperCase()]:1 },
    uniforms:{ dye:{value:rgb(dye)}, span:{value:width}, grit:{value:soot()}, dim:{value:beyond?.71:1} },
    vertexShader:`
      varying vec3 n,point;
      void main(){
        n=normalMatrix*normal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        point=p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 n,point;
      uniform vec3 dye;
      uniform sampler2D grit;
      uniform float span,dim;
      float pool(vec2 d,vec2 radius) {
        vec2 v=d/radius;
        return exp(-dot(v,v));
      }
      #ifdef CONCRETE
        uniform vec2 signs[4];
        uniform vec4 board, blades[4];
        // The light follows a cut along its length. Soften the ends.
        float spill(vec4 cut,vec2 p,vec2 radius) {
          vec2 along=(cut.zw-cut.xy)/radius;
          vec2 d=(p-cut.xy)/radius;
          float t=clamp(dot(d,along)/max(.0001,dot(along,along)),0.,1.);
          d-=along*t;
          return exp(-dot(d,d));
        }
      #endif
      void main() {
        vec3 N=normalize(n);
        if(N.z<0.) N=-N;
        vec2 uv=point.xy/-point.z;
        uv.x*=1000./span;
        float key=max(0.,dot(N,normalize(vec3(-.53,.72,.47))));
        float grazing=pow(1.-abs(N.z),2.);
        float cold=smoothstep(-.36,.55,N.y);
        float worn=texture2D(grit,point.xy/-point.z*1.8).g-.5;
        vec3 violet=vec3(.706,.463,1.);
        vec3 c;
        #if defined(PIPE) || defined(WALL)
          // Reflected firelight follows the wall and dies at the second
          // downpipe. The brightest light stays at the stove door.
          float wall=(1.-smoothstep(-.25,-.067,uv.x))*
            (1.-smoothstep(.065,.379,uv.y))*(.49+.51*smoothstep(-.47,-.315,uv.x));
          float stove=pool(uv-vec2(-.412,-.052),vec2(.091,.153));
          float foot=pool(uv-vec2(-.4,-.179),vec2(.126,.057));
          vec3 amber=vec3(.52,.302,.108);
          #ifdef PIPE
            float reflection=pow(key,13.)*.42+grazing*.32;
            c=dye*(.06+.38*key+reflection+worn*.49)*(.65+1.21*wall+.7*stove);
            c+=amber*stove*key*.59+vec3(.019,.034,.076)*(1.-wall);
          #else
            float floor=smoothstep(.65,.97,abs(N.y));
            c=vec3(.062,.068,.092)+vec3(.58,.552,.502)*wall+vec3(worn*.085);
            c+=amber*stove*.64;
            c=mix(c,vec3(.039,.037,.049)+vec3(.128,.122,.115)*wall*
              (1.-smoothstep(.11,.216,-uv.y))+amber*foot*.88,floor);
          #endif
          c+=vec3(.014,.017,.032);
        #else
          float farLeft=pool(uv-vec2(-.261,.28),vec2(.086,.12));
          float farRight=pool(uv-vec2(.154,.295),vec2(.078,.123));
          float nearLeft=pool(uv-vec2(-.315,-.181),vec2(.104,.084));
          float nearRight=pool(uv-vec2(.385,-.124),vec2(.093,.114));
          float corner=farLeft+farRight+nearLeft+nearRight;
          vec3 light=vec3(.68,.746,.87);
          #ifdef SHEET
            #ifdef PANEL
              float direction=smoothstep(-.12,.12,uv.x)*2.-1.;
            #else
              float direction=sign(uv.x);
            #endif
            float side=pow(max(0.,dot(N,normalize(vec3(direction,.26,.3)))),2.);
            float rise=1.-smoothstep(.22,.59,uv.y);
            float fall=(.136+.47*corner+.51*rise)*dim;
            c=(light*(.078+.56*side+.26*cold+worn*.22)+violet*.35*grazing)*fall;
            c+=vec3(.014,.004,.081)*side*(1.-dim)*3.;
          #elif defined(RAIL)
            c=vec3(.042,.059,.089)+vec3(.45,.69,.96)*(.21*key+.58*pow(key,12.))+violet*.21*grazing;
          #else
            // Light spreads down each bank and across the flat from
            // the two low cuts. Keep the heart on the mark itself.
            vec2 stair=uv-signs[2];
            stair.x+=.15*stair.y;
            float bank=pool(uv-signs[0],vec2(.107,.176))+
                       pool(uv-signs[1],vec2(.094,.161));
            float low=pool(uv-signs[3],vec2(.081,.174));
            float riser=pool(stair,vec2(.091,.437));
            float heart=0.;
            for(int i=0;i<4;i++) heart+=pool(uv-signs[i],vec2(.053,.076));
            float hooks=0.;
            for(int i=0;i<4;i++) hooks+=spill(blades[i],uv,vec2(.076,.178));
            float deck=spill(board,uv,vec2(.074,.18));
            float contact=spill(board,uv,vec2(.034,.042));
            float sources=.347*bank+.336*low+1.235*riser+.632*heart;
            #ifdef CLOSING
              // The close of Free and Clear. The lip is out, the last
              // diffuse reflection still travelling around the four banks.
              sources=.22*bank+.36*low+.51*riser+.086*heart;
              heart=0.;
            #endif
            sources+=.605*hooks+.513*deck+.474*contact;
            // The grain-free quarter pipe takes a longer reflection
            // around its turn. The deck behind the coping dies away.
            float turn=clamp(N.y,0.,1.);
            float bend=pow(max(0.,1.-abs(turn-.88)),8.);
            float roll=.957-.318*sin(3.14159*turn)+.62*bend+.16*abs(N.x);
            // Face, tread and cheek take different amounts of the same spill.
            roll*=1.-.36*smoothstep(.58,.95,abs(N.x));
            roll*=1.-.27*smoothstep(.961,.997,turn);
            float back=1.-smoothstep(-7.7,-6.8,point.z);
            roll*=1.-.56*back*pow(turn,5.);
            roll*=1.-.88*smoothstep(.203,.268,-uv.y);
            roll*=1.-.53*smoothstep(.401,.493,abs(uv.x));
            roll*=1.-.36*smoothstep(.34,.463,uv.y);
            float amount=(1.-exp(-1.42*sources*roll))*mix(.89,1.,dim);
            amount-=.111*smoothstep(.675,1.,amount);
            vec3 white=vec3(.962,.947,1.);
            float lip=.105+.269*heart+.105*contact;
            vec3 tint=mix(white,violet,lip*(1.-smoothstep(.53,.871,amount)));
            c=vec3(.017,.017,.027)+amount*tint;
            float shade=pow(max(0.,1.-abs(.296-amount)),9.);
            c+=vec3(.004,.012,.116)*shade;
          #endif
        #endif
        gl_FragColor=vec4(c,1.);
      }`
  });
  mat.userData['rigid']=true;
  return mat;
}

function part(p:T.Group,name:string) {
  const g=group(p);
  g.name=name;
  return g;
}

// Ruled surfaces for the sheet and the smooth transitions of the park.
function skin(p:T.Group,mat:T.Material,cols:number,rows:number,at:(u:number,v:number)=>Pt) {
  const geo=new T.PlaneGeometry(1,1,cols,rows);
  const pos=geo.getAttribute('position');
  for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++)
    pos.setXYZ(i*(cols+1)+j,...at(j/cols,i/rows));
  geo.computeVertexNormals();
  return mesh(p,mat,geo);
}

function glow(p:T.Group,x:number,y:number,z:number,w:number,h:number,color:number,opacity:number) {
  const c=canvas(128,128);
  const a=c.createRadialGradient(64,64,0,64,64,64);
  for(const f of [0,.14,.29,.5,.8,1]) a.addColorStop(f,'rgba(255,255,255,'+(1-f)**3+')');
  c.fillStyle=a;c.fillRect(0,0,128,128);
  mesh(p,new T.MeshBasicMaterial({color:rgb(color),map:new T.CanvasTexture(c.canvas),opacity,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending}),new T.PlaneGeometry(w,h),x,y,z);
}

function drape(p:T.Group,width:number,beyond:boolean) {
  const sheet=part(p,'dust-sheet'), linen=surface(width,beyond,'sheet');
  const sag=beyond?138:0;
  // The lifted centre and the two much heavier wings sag between
  // suspension points. Tight pleats open out into broad folds below.
  skin(sheet,linen,360,40,(u,v)=>{
    const x=(u-.5)*width*1.72, phase=u*141+v*4.7+Math.sin(u*38)*1.78;
    const crease=51*Math.cos(phase)+14*Math.cos(phase*2.26+v);
    const bottom=182+152*Math.cos(u*10-4.7)+68*Math.sin(27*u)+crease*.4-sag;
    return [x+(u-.5)*v*126,870*(1-v)+v*bottom,-602+crease*(1.69-.53*v)];
  });
  for(const side of both){
    skin(sheet,linen,192,64,(u,v)=>{
      const a=u*33+v*3.2+Math.sin(u*12)*1.31;
      const bulge=Math.sin(v*4.38+1.1)*96;
      const fold=67*Math.sin(a)+17*Math.cos(2*a-.5)+23*Math.sin(a*1.47);
      const x=width*(.653+u*.41)+bulge-53*Math.cos(v*8+u*4)-sag*.95;
      return [side*x,730-1020*v+fold*v*v,-530+fold*(.62+v*.54)+102*v];
    });
  }
  // The two spilled corners gather at the sides of the run. The hem
  // is doubled back on itself, pinched high and flared on the flat.
  for(const side of both){
    const front=group(sheet,0,0,516);
    front.scale.setScalar(.484);
    skin(front,linen,160,64,(u,v)=>{
      const a=u*29+2*Math.sin(v*3.6)+1.7*Math.cos(u*11.4+2*v);
      const f=Math.sin(a)+.33*Math.sin(a*2.26+.66);
      const x=width*(.451+.19*u+.058*Math.sin(v*3.28)-.024*v*v);
      return [side*(x-sag*.31),620-862*v+42*f*v*v,-54+67*f*(1.15-v*.57)];
    });
    skin(front,linen,150,44,(u,v)=>{
      const fold=Math.cos(u*41+v*3.4)+.33*Math.cos(u*79+v*6.1);
      const z=v*298-108+37*Math.sin(15*u);
      const x=width*(.439+u*.196-.05*v)-sag*.33;
      return [side*x,-228+91*(.67+.34*fold+.19*Math.sin(v*5+u*11))*(1-v)*(1-v)+23*fold,z];
    });
  }
  for(let j=0;j<4;j++){
    skin(sheet,linen,290,28,(u,v)=>{
      const x=(u-.5)*width*1.61, hem=424-67*j+47*Math.sin(u*18+j*.43)+102*Math.cos(9*u-.7);
      const fold=31*Math.cos(6*v+1.8*Math.sin(u*27)+j*.76)+12*Math.sin(u*41+j+2*v);
      return [x,hem-313*v+fold*.64,-620+j*54+fold+v*43];
    });
  }
}

export function park(root:T.Group,width:number,beyond:boolean,playing=false) {
  const p=group(root);
  p.scale.setScalar(.005);
  const concrete=surface(width,beyond,'concrete'), steel=surface(width,beyond,'rail');
  const folds=group(p,0,0,-966);
  folds.scale.setScalar(1.966);
  drape(folds,width,beyond);
  const stairs=part(p,'park:stairs'), rail=part(p,'park:rail');
  const bowl=part(p,'park:bowl'), ramp=part(p,'park:ramp');
  const [skate,velvet,left,right]=levels[3], set=SET['last-park'];
  const floor=500-1000*(playing?set.floor:velvet[1]);
  // The deep transition meets a deck behind the coping. Its centre
  // dips down and away, with a shorter platform at the far left.
  // Place the top of the six-unit tube at the contact. The bank is
  // 258 units behind the plane of the feet, the right lip 48 in front.
  const lip=playing ? 500-1000*set.perches[0]!.y-6/1.258 : 500-1000*left[1]+96;
  const bank=(u:number,v:number):Pt=>{
    const x=(u-.5)*1.55, a=v*Math.PI*.5;
    const dip=T.MathUtils.smoothstep(x,playing?-.044:-.123,.19);
    const back=258+157*dip;
    const h=lip*(1+back*.001)-160*dip;
    return [x*width,floor+(h-floor)*(1-Math.cos(a)),-31-(back-31)*Math.sin(a)];
  };
  skin(ramp,concrete,144,44,bank);
  const coping=Array.from({length:129},(_,i)=>bank(i/128,1));
  cord(rail,steel,coping,6);
  skin(ramp,concrete,144,4,(u,v)=>{
    const [x,y,z]=bank(u,1);
    return [x,y,z-v*516];
  });
  // At the rear the coping swings away behind the landing. The
  // returns at its ends face each other across the empty centre.
  const crest=(u:number):Pt=>{
    const z=-806+119*Math.cos((u+.04)*14);
    const notch=T.MathUtils.smoothstep(u,-.112,-.035)*(1-T.MathUtils.smoothstep(u,.035,.144));
    const height=357-248*notch-143*T.MathUtils.smoothstep(-u,.258,.5)-85*T.MathUtils.smoothstep(u,.144,.46);
    return [u*width*(1-z*.001),height*(1-z*.001),z];
  };
  const high=(u:number,v:number):Pt=>{
    const [x,h,z]=crest(u), a=v*Math.PI*.5;
    const root=lip*1.255-160*T.MathUtils.smoothstep(x/width,-.123,.19);
    return [x,root+(h-root)*(1-Math.cos(a)),z+(1-Math.sin(a))*259];
  };
  skin(ramp,concrete,188,46,(u,v)=>high((u-.5)*1.18,v));
  skin(ramp,concrete,188,2,(u,v)=>{
    const [x,y,z]=crest((u-.5)*1.18);
    return [x,y,z-v*163];
  });
  cord(rail,steel,Array.from({length:181},(_,i)=>crest(1.18*(i/180-.5))),7);
  // Conform the actual ink to the turn. The raised tube breaks its upper edge.
  function carving(u:number, kind:'spin'|'grind',size:number,tilt:number) {
    const [x,h,z]=crest(u);
    const g=sign(ramp,kind,size*(beyond?1.14:1),false,true);
    g.position.set(x,h-size*(kind==='spin'?.447:.383),z);
    const m=g.children[0] as T.Mesh;
    const pos=m.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      const dx=pos.getX(i),dy=pos.getY(i)+dx*tilt;
      const t=u+dx/width/(1-z*.001)*.83;
      const [X,H,Z]=crest(t);
      const y=Math.min(H-2,g.position.y+dy+dx*tilt*.7);
      const base=lip*1.255-160*T.MathUtils.smoothstep(X/width,-.123,.19);
      const amount=(H-y)/(H-base);
      const depth=259*(1-Math.sqrt(Math.max(0,1-amount*amount)));
      pos.setXYZ(i,X-x,y-g.position.y,Z+depth+4-z);
    }
    m.geometry.computeBoundingSphere();
  }
  carving(-.264,'spin',204,.136);
  carving(.156,'grind',151,-.24);
  const stairX=(playing?set.hero.x+.105-.5:-.238)*width, top=500-1000*(playing?set.hero.y:skate[1]);
  const rise=(top-floor-76)/8;
  for(let j=0;j<8;j++){
    const end=stairX+j*39, h=floor+(8-j)*rise;
    box(stairs,concrete,end-width/2,(h+floor-3)/2,-120,width,h-floor+4,250);
  }
  function bar(a:Pt,b:Pt,base:number,count:number){
    rod(rail,steel,a,b,7);
    for(let i=0;i<=count;i++){
      const u=i/count,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=a[2]+(b[2]-a[2])*u;
      rod(rail,steel,[x,base,z],[x,y,z],4);
      rod(rail,steel,[x,base,z],[x,base+9,z],7);
    }
  }
  const bend:Pt=[stairX-9,top-7,8];
  bar([-.69*width,top-7,8],bend,top-86,4);
  rod(rail,steel,bend,[stairX+295,floor+45,8],7);
  rod(rail,steel,[stairX+280,floor+48,8],[stairX+280,floor,8],4);
  // The shallow return under the stair tread turns away at the landing.
  const riser=group(stairs,-.309*width,-170,27);
  riser.rotation.y=-.38;
  box(riser,concrete,0,-12,-39,width*.129,91,78);
  const cut=sign(riser,'flip',beyond?124:111);
  cut.position.z=1;
  cut.rotation.z=-.135;
  box(riser,concrete,0,31,2,width*.133,9,9,3);
  // Cut the basin into the foreground apron. Join it to the surrounding
  // flat at the coping, leaving clear concrete beneath Velvet's wheels.
  const radius=.226*width, center=.04*width;
  const edge=(u:number,v:number):Pt=>{
    const a=u*2*Math.PI, d=.7+.3*Math.sin(v*Math.PI/2);
    return [center+d*radius*Math.cos(a),floor-168*Math.cos(v*Math.PI/2),320+d*231*Math.sin(a)];
  };
  skin(bowl,concrete,160,32,edge);
  skin(bowl,concrete,160,2,(u,v)=>{
    const [x,y,z]=edge(u,0);
    return [center+(x-center)*v,y,320+(z-320)*v];
  });
  skin(bowl,concrete,160,1,(u,v)=>{
    const [x,,z]=edge(u,1);
    const d=Math.max(Math.abs((x-center)/width),Math.abs((z-320)/363));
    return [center+(x-center)*(v?1/d:1),floor,320+(z-320)*(v?1/d:1)];
  });
  cord(bowl,steel,Array.from({length:161},(_,i)=>edge(i/160,1)),5,true);
  // Quarter pipe on the right, with a closed cheek under the lip.
  // The far roll of the coping also forms the second perch.
  const peak=playing ? (500-1000*set.perches[1]!.y)*.952-7 : 500-1000*right[1]+96;
  const end=width*(playing?(set.perches[1]!.x-.59)*.952:right[0]-.5);
  const quarter=(v:number,z:number):Pt=>{
    const a=v*Math.PI*.5;
    return [end-296*(1-Math.sin(a)),floor+(peak-floor)*(1-Math.cos(a)),z];
  };
  // The riding surface widens towards the rear of the run.
  skin(ramp,concrete,16,52,(u,v)=>quarter(v,u*252-204));
  cord(rail,steel,Array.from({length:37},(_,i)=>quarter(i/36,-204)),4);
  skin(ramp,concrete,52,1,(u,v)=>{
    const [x,y,z]=quarter(u,48);
    return [x,v?y:floor,z];
  });
  const deck=width*(playing?.39:.23);
  const cheek=group(ramp,end,-96,48);
  cheek.rotation.y=.38;
  const foot=floor+96, lipHeight=peak+96;
  skin(cheek,concrete,16,3,(u,v)=>[deck*u,foot+(lipHeight-foot)*v,0]);
  skin(ramp,concrete,16,2,(u,v)=>[end+deck*u,peak,48-v*252]);
  cord(rail,steel,Array.from({length:39},(_,i)=>quarter(i/38,48)),4.5);
  rod(rail,steel,[end,peak,-204],[end,peak,53],7);
  rod(cheek,steel,[0,lipHeight,0],[deck,lipHeight,0],7);
  const grasp=sign(cheek,'hands',beyond?142:123);
  grasp.position.set(width*(playing?.19:.071),-25,1);
  grasp.rotation.z=-.09;
  // The small step at the foot cuts off the bottom of the palm.
  box(cheek,concrete,deck/2,-98,13,deck,62,28);

  // Project the four marks through the same perspective as the concrete.
  const aspect=width/1000;
  const signs=['spin','grind','flip','hands'].map(kind=>{
    const v=p.getObjectByName('sign:'+kind)!.getWorldPosition(new T.Vector3());
    return new T.Vector2(v.x/aspect,v.y).divideScalar(5-v.z);
  });
  const unlit=()=>new T.Vector4(-10,-10,-10,-10);
  const board=unlit(), blades=Array.from({length:4},unlit);
  Object.assign(concrete.uniforms,{signs:{value:signs},board:{value:board},blades:{value:blades}});

  // Actors use an orthographic camera in front of the set. Only a
  // composed fight adds light from the posed deck and the four hooks.
  return (actors:T.Scene,height:number,centre:number)=>{
    function cut(joint:T.Object3D,a:Pt,b:Pt,target:T.Vector4) {
      const project=(point:Pt)=>{
        const v=joint.localToWorld(new T.Vector3(...point));
        return new T.Vector2(v.x/aspect,v.y-centre).divideScalar(height);
      };
      const start=project(a), end=project(b);
      target.set(start.x,start.y,end.x,end.y);
    }
    let next=0;
    for(const actor of actors.children) {
      if(actor.name==='velvet') cut(actor.getObjectByName('board')!,[-31,0,7.6],[31,0,7.6],board);
      if(actor.name==='bailiff') actor.traverse(o=>{
        if(o.name==='hook') cut(o,[0,11,2],[-6,48,2],blades[next++]!);
      });
    }
  };
}

// Pump room units are the same 768ths as the words on the masonry.
// The wall recedes slightly behind the stove and the hanging kit.
export function pump(root:T.Group,span:number) {
  const p=group(root), w=span*.768;
  p.scale.setScalar(5/768);
  const wall=surface(span,false,'wall',0x90959f), iron=surface(span,false,'pipe',0x939ca7);
  const sootBlack=surface(span,false,'pipe',0x444351), polished=surface(span,false,'pipe',0xbfc0ba);
  const back=group(p,0,0,-91);
  back.scale.setScalar(859/768);
  box(back,wall,0,30,-19,w*1.42,1180,28);
  box(back,sootBlack,0,-86,4,1.22*w,21,16);
  box(p,wall,0,-209,0,w*1.62,201,1400);
  const pipes=part(back,'pipes');
  function valve(x:number,y:number,z:number,r:number) {
    rod(pipes,iron,[x,y,z-18],[x,y,z],r*.26);
    ring(pipes,iron,x,y,z,r,3.4);
    for(let i=0;i<5;i++){
      const a=i*1.257;
      rod(pipes,iron,[x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],2.1);
    }
    egg(pipes,polished,x,y,z+3,4);
  }
  for(const [x,d] of [[-.47,11],[-.19,9],[-.165,9],[.35,28],[.42,14],[.46,18]] as const){
    rod(pipes,iron,[w*x,-118,17],[w*x,530,17],d);
    for(const y of [-43,227,335]) rod(pipes,polished,[w*x,y,17],[w*x,y+12,17],d+4);
  }
  for(const [i,y] of [272,317,357,-46].entries()){
    const d=i===1?21:10;
    rod(pipes,iron,[-w,y,16],[w,y,16],d);
    for(let j=-4;j<=4;j++) {
      const x=j*.13*w-61*(i%2);
      rod(pipes,iron,[x,y,16],[x+11,y,16],d+7);
      for(const k of both) box(pipes,polished,x+6,y+k*d,34,8,8,9);
    }
  }
  valve(-.327*w,282,48,31);
  valve(-.18*w,112,49,21);
  valve(.31*w,266,41,64);
  const stove=part(p,'stove'), burner=group(stove,-.405*w,-99,0);
  for(const side of both) box(burner,iron,side*37,16,5,11,32,38);
  box(burner,sootBlack,0,70,0,97,102,56,8);
  box(burner,polished,0,118,0,106,8,65);
  for(const y of [24,38,112]) box(burner,iron,0,y,0,102,6,63);
  const flue=-.029*w;
  cord(burner,iron,[[flue,118,0],[flue,147,0],[flue-20,183,0],[flue-20,270,0],[flue-20,335,0],[flue-47,370,0],[flue-47,515,0]],13);
  for(const y of [204,288]) rod(burner,polished,[flue-20,y,0],[flue-20,y+10,0],15);
  box(burner,iron,0,74,31,83,67,7);
  box(burner,sootBlack,0,74,36,73,59,5);
  // Coals behind the crosspiece and an uneven tongue of flame above.
  const fire=canvas(256,208), r=random(217);
  const heat=fire.createRadialGradient(116,135,12,118,120,139);
  heat.addColorStop(0,'#ffec93');
  heat.addColorStop(.44,'#d47a2a');
  heat.addColorStop(.82,'#52240e');
  heat.addColorStop(1,'#190f0d');
  fire.fillStyle=heat;fire.fillRect(0,0,256,208);
  fire.fillStyle='#ffe278';
  fire.beginPath();
  fire.moveTo(23,164);
  fire.bezierCurveTo(97,127,2,96,83,52);
  fire.bezierCurveTo(50,136,105,103,113,74);
  fire.bezierCurveTo(135,26,103,33,154,14);
  fire.bezierCurveTo(136,66,205,94,166,125);
  fire.bezierCurveTo(184,138,195,66,223,88);
  fire.quadraticCurveTo(186,113,226,163);
  fire.fill();
  for(let i=0;i<73;i++){
    fire.fillStyle=['#763418','#3c1f16','#ffb638','#ffdb78','#fff4ba'][i%5]!;
    fire.beginPath();
    fire.ellipse(256*r(),154+54*r(),5+24*r(),4+7*r(),r()-.5,0,Math.PI*2);
    fire.fill();
  }
  mesh(burner,new T.MeshBasicMaterial({map:new T.CanvasTexture(fire.canvas)}),
    new T.PlaneGeometry(67,53),0,74,39.35);
  for(let i=-2;i<=2;i++) box(burner,sootBlack,i*12,74,43,4,56,4);
  box(burner,sootBlack,0,60,44,71,4,5);
  box(burner,polished,43,75,43,18,6,8);
  glow(burner,0,73,47,178,156,P.wick,.37);
  glow(burner,56,-11,113,224,56,P.wick,.28);

  const bed=part(back,'bed');
  bed.position.set(-.226*w,224,17);
  rod(bed,iron,[0,0,-22],[0,0,12],4);
  ring(bed,polished,0,-9,13,11,2);
  const roll=group(bed,0,-49,9);
  roll.rotation.z=.14;
  loft(roll,surface(span,false,'pipe',0xcec9bb),[[-45,17,14],[-42,23,17],[-27,27,20],[8,24,19],[30,20,18],[34,16,15]],.73,.079,3);
  for(const y of [-28,12]) rod(roll,sootBlack,[0,y,0],[0,y+9,0],26);
  box(roll,polished,0,-9,24,5,63,2);
  for(const y of [-24,16]) box(roll,iron,0,y,27,12,8,4);
  const board=part(back,'worn-board');
  board.position.set(-.327*w,228,24);
  board.rotation.z=-.22;
  plate(board,surface(span,false,'pipe',0xb49d66),[[-64,-11],[-55,-16],[49,-16],[46,-9],[36,-6],[49,-4],[41,1],[58,4],[51,9],
    [62,13],[39,15],[-54,15],[-65,9],[-69,1]],0,5,1);
  for(const x of [-39,29]){
    rod(board,iron,[x,-17,9],[x,17,9],3);
    for(const side of both) rod(board,sootBlack,[x,side*11,9],[x,side*19,9],6);
  }
  const blot=sign(back,'hands',56,true);
  blot.position.set(-.409*w,133,3);
  blot.rotation.z=.18;
  for(let i=0;i<29;i++){
    const a=i*2.4,d=r()*34;
    egg(blot,P.fissure,d*Math.cos(a),d*Math.sin(a),0,.8+1.5*r(),1+r()*3,.5);
  }
}
