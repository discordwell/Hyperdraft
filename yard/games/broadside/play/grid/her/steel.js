// steel.js: what both great ships are made of: old plate, pale where it has been scraped, dark where nothing gets at it, frost on what looks up. The bow is bare metal and full of the marks of what it has gone through.
import * as T from 'three'
import { GLSL, GREAT, LIT_F, LIT_V, U } from './look.js'

/** kind: '' the hull; 'PART' what moves, drawn as copies: each has its own place and `now`: how far it glows, the seconds since it fired (-1: long ago), which bay it is of, whether that is burnt */
/** own: what a ship has of its own, ownU() of look.js; lamp: the light in its bays; frost: how much of it lies on what looks up */
export const steel = (own, { lamp, frost = 0 }, kind = '') => new T.ShaderMaterial({ lights: true, toneMapped: false, vertexColors: true, side: T.DoubleSide, shadowSide: T.DoubleSide, defines: kind ? { [kind]: 1 } : {}, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...U, ...own, uLamp: { value: new T.Color(lamp) }, uFrost: { value: frost } },
  vertexShader: /* glsl */`attribute vec4 aMat; attribute vec2 aExt; varying vec3 vL, vN, vP, vC, vO; varying vec4 vNow; varying float vAo, vWear; flat varying float vKind; ${LIT_V}${GLSL}
    #ifdef PART
      attribute vec4 now;
    #endif
    void main(){ vec4 l = vec4(position, 1.0); vec3 n = normal; vO = position; vNow = vec4(0.0, -1.0, 0.0, 0.0);
      #ifdef PART
        l = instanceMatrix*l; n = mat3(instanceMatrix)*n; vNow = now;
      #endif
      vL = l.xyz; vN = normalize(mat3(modelMatrix)*n); vC = color; vKind = floor(aMat.x*8.0 + 0.5); vWear = aMat.y; vAo = aExt.x; vec4 worldPosition = modelMatrix*l; vP = worldPosition.xyz; vec3 transformedNormal = normalize(mat3(viewMatrix)*vN);
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix*viewMatrix*worldPosition; }`,
  fragmentShader: /* glsl */`varying vec3 vL, vN, vP, vC, vO; varying vec4 vNow; varying float vAo, vWear; flat varying float vKind; uniform vec3 uLamp; uniform float uRun, uFrost; ${LIT_F}${GLSL}${GREAT}
    float seam(float x, float every, float w0){ float w = max(fwidth(x), 1e-4), d = abs(fract(x/every + 0.5) - 0.5)*every; return clamp(0.5 - (d - w0*0.5)/w, 0.0, 1.0)*clamp(w0/w, 0.0, 1.0); }
    void main(){
      vec3 N = normalize(vN), V = normalize(cameraPosition - vP); if(dot(N, V) < 0.0) N = -N; float ao = vAo, k = vKind; vec3 al = vC, em = vec3(0.0); float metal = 0.10, gloss = 0.35, up = smoothstep(0.55, 0.9, N.y);
      vec2 q = up > 0.5 ? vL.xz : abs(N.x) > abs(N.z) ? vL.zy : vL.xy; float broad = soft(q*0.045 + 3.0), fine = softs(q*0.22 + 9.0);
      if(k < 0.5 || (k > 5.5 && k < 6.5) || (k > 1.5 && k < 2.5)){
        al *= 0.80 + 0.20*broad + 0.22*(fine - 0.5); // no two stretches of it are of one age
        float row = floor(q.y/2.6), lie = hash(vec2(row, 3.0))*7.0; vec2 c = vec2(floor((q.x + lie)/(5.0 + 4.0*hash(vec2(row, 9.0)))), row); al *= (0.94 + 0.12*hash(c))*(0.90 + 0.20*hash(floor(q/vec2(23.0, 17.0)) + 4.0))*(1.0 - 0.16*max(seam(q.y, 2.6, 0.16), seam(q.x, 34.0, 0.4))); // plates of fifty metres, hardly to be told apart from up there
        float runs = softs(vec2(q.x*0.42, q.y*0.035 + 5.0)); al *= 1.0 - (1.0 - up)*0.42*smoothstep(0.46, 0.74, runs); // what has run down her sides in all these years
        float frost = k > 5.5 ? 0.0 : up*smoothstep(0.55, 0.66, softs(vL.xz*0.075 + 21.0) + 0.28*(fine - 0.5)); al = mix(al, vec3(0.70, 0.78, 0.86), frost*uFrost); // it lies where nobody goes
        #ifndef PART
          float soot = 0.0; if(up < 0.5 || abs(vL.z) > 40.0){ float x = abs(vL.x + 14.0 - 98.0*floor((vL.x + 63.0)/98.0)) - 34.8; soot = smoothstep(16.0, 3.0, abs(x))*smoothstep(44.0, 59.0, abs(vL.z))*(0.35 + 0.65*fine); } al *= 1.0 - 0.45*soot; // under the mouths of her guns it stays black
        #endif
      }
      if(k > 1.5 && k < 2.5){ // the bow: scraped bright along the way she goes, gouged, and dark in the gouges
        vec2 b = abs(N.y) > 0.25 ? vL.xz : vL.xy; float lean = b.y + (abs(N.y) > 0.25 ? 0.42*sign(vL.z)*(b.x - 130.0) : 0.0), drag = softs(vec2(b.x*0.022, lean*0.24)), deep = smoothstep(0.66, 0.74, softs(vec2(b.x*0.030 + 40.0, lean*0.30))); al = mix(al, vec3(0.74, 0.78, 0.80), vWear*smoothstep(0.42, 0.70, drag)*0.70); al *= 1.0 - 0.50*deep; metal = 0.45; gloss = 0.6; }
      else if(k > 0.5 && k < 1.5){ al *= 0.35; }
      else if(k > 2.5 && k < 3.5){ em = uLamp*2.2; al = vec3(0.0); }
      else if(k > 3.5 && k < 4.5){ float y = -vO.z; al = mix(al, vec3(0.62, 0.68, 0.74), 0.35*smoothstep(0.5, 1.0, N.y)*smoothstep(0.40, 0.66, soft(vec2(vO.x*0.9, y*0.16)))) * (0.8 + 0.4*soft(vec2(vO.x, y*0.3))); metal = 0.35; gloss = 0.55; if(vNow.y >= 0.0) em = vec3(1.0, 0.42, 0.14)*1.6*smoothstep(26.0, 2.0, y)*exp(-vNow.y*0.9); }
      else if(k > 4.5 && k < 5.5){ em = vec3(1.0, 0.60, 0.26)*(vNow.y >= 0.0 ? 9.0*exp(-vNow.y*1.3) : 0.0); }
      else if(k > 6.5){ al *= 0.5; em = mix(uLamp, vec3(1.0), 0.4)*uRun*3.0; } // the throat of an engine
      else if(k > 5.5){ vec2 b = vec2(abs(vL.x + 14.0 - 98.0*floor((vL.x + 63.0)/98.0)), abs(vL.z)); em = (al*0.8 + 0.03)*uLamp*(0.30 + 1.5*exp(-(21.0 - b.x)*0.16) + 1.2*exp(-(b.y - 25.0)*0.16)); } // the floor of a bay has the light of its lamps
      if(abs(vL.z) > 23.5 && vL.y < 17.5 && vL.y > 0.5 && k < 0.5){ vec2 b = vec2(abs(vL.x + 14.0 - 98.0*floor((vL.x + 63.0)/98.0)), abs(vL.z)); em += (al*0.8 + 0.02)*uLamp*0.6*smoothstep(23.6, 22.2, b.x)*step(b.y, 57.0)*smoothstep(18.0, 1.0, vL.y); } // and so have its walls
      // where she has been hurt it is burnt black, and it goes on glowing for a while in the cracks
      float well = clamp(living(vL.xz), 0.0, 1.0); if(k < 2.5 || k > 3.5){ float b = softs(vL.xz*0.10 + vL.y*0.07 + 5.0), hole = smoothstep(0.02, 0.10, (1.0 - well)*0.62 - b + 0.02); al = mix(al, vec3(0.022, 0.022, 0.026), hole*0.92); em *= 1.0 - hole; em += vec3(1.0, 0.30, 0.06)*0.55*(1.0 - well)*smoothstep(0.10, 0.02, abs((1.0 - well)*0.62 - b))*(0.7 + 0.3*sin(uT*1.3 + vL.x*0.4)); } else em *= smoothstep(0.1, 0.6, well);
      float nl = max(dot(N, uSun), 0.0), sun = nl > 0.0 ? sunOn(1) : 0.0; vec3 S = vec3(1.0, 0.95, 0.90)*2.0*(1.0 - 0.72*uHush)*sun, sky = vec3(0.25, 0.27, 0.31), low = vec3(0.13, 0.14, 0.17), amb = mix(low, sky, N.y*0.5 + 0.5)*(0.35 + 0.65*ao)*(1.0 - 0.35*uHush);
      amb += vec3(0.42, 0.44, 0.50)*0.55*max(dot(N, uRim[0]), 0.0)*ao; float fl = full(vL, 26.0); vec3 F = vec3(1.0, 0.62, 0.28)*fl*3.0, R = reflect(-V, N);
      vec3 env = mix(vec3(0.11, 0.12, 0.15), vec3(0.38, 0.41, 0.47), smoothstep(-0.4, 0.9, R.y))*ao, dif = al*(1.0 - metal)*(S*nl + amb + F), spec = mix(vec3(0.05), al, metal)*(env + S*pow(max(dot(R, uSun), 0.0), mix(6.0, 26.0, gloss))*1.5 + S*nl*0.5*metal + F*0.5)*max(gloss, metal);
      gl_FragColor = vec4(finish(dif + spec + em), 1.0); }` })
