import * as T from "three";
import { random } from "./forms.ts";
import type { Optics } from "./engraving.ts";

// Rough rings around a rising axis. Cliffs, ledges and vent stacks share a mesh and one draw.
export function geology(o: Optics, route = false) {
  const rand = random(359), positions: number[] = [], index: number[] = [], attr: number[] = [];
  function rock(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tone: number,
    fog = 0,
    vent = false,
  ) {
    const start = positions.length / 3, rows = vent ? 25 : 14, cols = 36;
    const seed = rand() * 521;
    const lean = (rand() - .5) * .29;
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      let R = vent ? 1 - .47 * v : Math.pow(Math.max(.001, Math.sin(v * 3.14159)), .376);
      if (vent && j === rows) R = .014;
      const axis = w * (lean * v + .047 * Math.sin(v * 7 + seed));
      for (let i = 0; i <= cols; i++) {
        const u = 6.283185 * i / cols;
        const ridge = .12 * Math.sin(u * 5 + seed + v) + .06 * Math.cos(u * 9 - seed + v * 3);
        const r = R * (1 + ridge + .094 * Math.sin(v * 17 + u * 3) + .106 * (rand() - .5));
        const q = x + axis + w * Math.cos(u) * r;
        const b = y -
          h * (v + .039 * Math.sin(u * 4 + seed + v * 2) + .028 * Math.sin(u * 7 + v * 5) + .027 * (rand() - .5));
        positions.push(q, o.h - b, z + d * Math.sin(u) * r);
        attr.push(tone, fog, seed);
        const k = start + (cols + 1) * j + i;
        if (j < rows && i < cols) index.push(k, k + cols + 1, k + 1, k + 1, k + cols + 1, k + cols + 2);
      }
    }
  }
  function mesh() {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("stone", new T.Float32BufferAttribute(attr, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return new T.Mesh(
      geo,
      new T.ShaderMaterial({
        uniforms: {
          route: { value: +route },
          mist: { value: o.mist },
          white: { value: +o.white },
          h: { value: o.h },
          calm: { value: +o.calm },
        },
        vertexShader: `
        attribute vec3 stone;
        varying vec3 N,P,S;
        void main(){
          N=normal;P=position;S=stone;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
        fragmentShader: `
        varying vec3 N,P,S;
        uniform vec3 mist;
        uniform float white,h,calm,route;
        float cut(float t,float weight,float gap){
          float d=max(.001,length(vec2(dFdx(t),dFdy(t))));
          return (1.-smoothstep(weight-.48,weight+.48,abs(fract(t)-.5)/d))*
            (1.-smoothstep(.82,1.,d*gap));
        }
        void main(){
          vec3 n=normalize(N);
          float a=gl_FragCoord.y/h;
          float q=calm*smoothstep(.11,.19,a)*(1.-smoothstep(.61,.72,a));
          vec3 p=P*1080./h+S.z;
          float f=.5+.5*dot(n,vec3(.44,.86,.23));
          float stratum=p.y+p.z*.24+sin(p.x*.035+p.y*.013)*3.+sin(.018*p.z)*4.;
          float grain=fract(52.98*fract(dot(p.xy,vec2(.06711,.005838))));
          float r=sin(.061*stratum+sin(p.x*.015));
          float gap=mix(2.,10.*h/1080.,q);
          float lines=cut(stratum/8.,.8,gap);
          lines=max(lines,cut(stratum/3.6,.69,gap)*(1.-f));
          lines=max(lines,cut((p.x+p.y*.55+p.z*.15)/5.1,.71,gap)*(1.-smoothstep(.19,.49,f)));
          float y=S.x+(f-.58)*(104.-63.*q)+r*(9.-4.*q)+(grain-.5)*8.;
          y+=mix(-1.,1.,white)*mix(52.,8.,q)*lines;
          y-=(1.-smoothstep(0.,.26,abs(n.z)))*(39.-26.*q);
          vec3 col=(S.x>180.?vec3(5.,0.,-8.):vec3(1.,-2.,6.))+vec3(clamp(y,62.,218.));
          if(white>.5)col+=vec3(0.,0.,5.);
          float haze=route*smoothstep(.064,.18,a)*(1.-smoothstep(.62,.75,a))*.54;
          gl_FragColor=vec4(mix(mix(col,mist,S.y),vec3(133.,133.,136.),haze)/255.,1.);
        }`,
      }),
    );
  }
  return { rock, mesh };
}
