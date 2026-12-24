// Lord Alabaster's dome by itself, as Act 2's map has it at the end of the road (`thing.dome`, render/page.ts).

import * as T from 'three';
import { P, random } from './palette.ts';
import { box, cord, egg, group, mesh, weather, type Pt } from './materials.ts';
import { poolOfLight } from './pictures.ts';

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
