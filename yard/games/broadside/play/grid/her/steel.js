// steel.js: what both great ships are made of: flat paint. A face has one tone, by where it looks and whether the sun comes to it, and the edge of every slab is pale: ../pieces/palette.js.
import * as T from 'three'
import { FLAT, INK, rgb, vec } from '../pieces/palette.js'
import { GREAT, LIT_F, LIT_V, ONCE, U } from './look.js'
import { GLSL as SCARS, PAINT } from './scars.js'
import { HEAT } from '../pieces/hulls.js'

/** own: what a ship has of its own, ownU() of look.js; edge: the color of the edge of a slab; kind: '' the hull; 'PART' what moves, drawn as copies: each has its own place and `now`: [1 when its bay is taken, the seconds since it fired (-1: long ago), which bay it is of, 1 for a plate of the bow, which is whole or gone]; side: whose it is, for what is taken has the color of the others */
export const steel = (own, { edge }, kind = '', side = 'you') => new T.ShaderMaterial({ lights: true, toneMapped: false, vertexColors: true, shadowSide: T.DoubleSide, defines: kind ? { [kind]: 1 } : {}, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...U, ...own, uLine: { value: new T.Vector3(...rgb(edge)) } },
  vertexShader: /* glsl */`attribute vec4 aMat; varying vec3 vL, vN, vC; varying vec4 vNow; flat varying float vKind; ${LIT_V}
    #ifdef PART
      attribute vec4 now;
    #endif
    void main(){ vec4 l = vec4(position, 1.0); vec3 n = normal; vNow = vec4(0.0, -1.0, 0.0, 0.0);
      #ifdef PART
        l = instanceMatrix*l; n = mat3(instanceMatrix)*n; vNow = now;
      #endif
      vL = l.xyz; vN = normalize(mat3(modelMatrix)*n); vC = color; vKind = floor(aMat.x*8.0 + 0.5); if(vKind > 6.5 && vKind < 7.5) vNow.z = abs(n.x); /* how deep in an engine: 1 is its ground */ vec4 worldPosition = modelMatrix*l; vec3 transformedNormal = normalize(mat3(viewMatrix)*vN);
      #include <shadowmap_vertex>
      gl_Position = projectionMatrix*viewMatrix*worldPosition; }`,
  fragmentShader: /* glsl */`varying vec3 vL, vN, vC; varying vec4 vNow; flat varying float vKind; uniform vec3 uLine, uSun; uniform vec2 uEnd; uniform vec3 uBreak; uniform vec4 uBay[6]; uniform float uRun, uHush, uDark, uCold; uniform vec2 uEng[8]; uniform float uHot[6], uRam, uArm; ${HEAT} ${LIT_F}${GREAT}${FLAT}
    float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
    ${SCARS}
    /** which piece of plate this is, when it breaks: pieces with straight sides, each with a number of its own */
    float piece(vec2 p){ vec2 i = floor(p); float d = 9.0, h = 0.0; for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 c = i + vec2(x, y); vec2 o = c + vec2(hash(c), hash(c + 7.3)) - p; float l = dot(o, o); if(l < d){ d = l; h = hash(c + 31.0); } } return h; }
    void main(){ vec3 N = normalize(vN), c = back(vNow.x > 0.5 && vKind < 2.5 ? ${vec(side === 'you' ? INK.him : INK.hers)} : vC); vec2 lies = vL.xz; ${ONCE('uDark > 0.5')} lies.x += 26.0*(piece(vec2(vL.x*0.075, (vL.z + vL.y)*0.075)) - 0.5); // where a part is burnt out it ends in tatters, and not at a line
      float k = vKind, up = dot(N, uSun), sun = up > 0.3 ? smoothstep(0.35, 0.65, sunOn(1)) : step(0.0, up) /* so flat to the sun a face throws a shadow on itself, in spots */, well = clamp(living(lies), 0.0, 1.0), over = step(abs(floor(vL.x/24.5)*24.5 + 12.0 - uEnd.x), uEnd.y); vec3 line = mix(uLine, c*0.8, over); // a ship that is lost has no bright edge any more
      float row = clamp(floor((133.0 - vL.x)/98.0), 0.0, 2.0), along = abs(vL.x - 84.0 + 98.0*row), out1 = max(along - 22.0, 24.0 - abs(vL.z)); vec4 bay = uBay[int(row) + (vL.z > 0.0 ? 3 : 0)]; bool black = bay.x > 0.5; // the bay that is nearest, and how far out of it this lies
      if(k > 2.5 && k < 3.5) c = mix(c*0.3, c.g - c.b > 0.4 ? ${vec(INK.haul)} : ${vec(INK.lamp)} /* that of a freighter and of a foundry is the one yellow there is */, step(0.5, well)*(black ? 0.0 : 1.0)); // the lamps of an open bay
      else if(k > 5.5 && k < 6.5) { float in1 = min(22.0 - abs(vL.x + 14.0 - 98.0*floor((vL.x + 63.0)/98.0)), abs(vL.z) - 24.0), open = uCold > 0.5 ? 1.0 - clamp(bay.w, 0.0, 1.0) : 1.0; c = well < 0.5 || black ? ${vec(INK.space)} : mix(c, ${vec(INK.lamp)}, open * (in1 < 8.0 + 9.0*bay.w ? 0.40 + 0.24*bay.w : 0.20*bay.w)); { int w = int(row) + (vL.z > 0.0 ? 3 : 0); float h = 0.0; for(int i = 0; i < 6; i++) if(i == w) h = uHot[i]; c = mix(c, mix(vec3(0.66, 0.0, 0.10), vec3(1.0, 0.25, 0.36), smoothstep(12.0, 0.0, in1)), h); } } // a cold bay gives no light until its lid has moved away
      else if(k > 3.5 && k < 4.5) { float h = 0.0; int w = int(vNow.z + 0.5); for(int i = 0; i < 6; i++) if(i == w) h = uHot[i]; c = mix(N.y > 0.86 ? mix(c, line, 0.55*sun) : c, N.y > 0.95 ? vec3(1.0, 0.50, 0.57) : mix(vec3(0.50, 0.01, 0.09), vec3(1.0, 0.17, 0.28), smoothstep(-0.2, 0.5, N.y)), h); } // a gun: dark, and one line of light along it; red while it is about to strike her
      else if(k > 4.5 && k < 5.5) c = vNow.y >= 0.0 && vNow.y < 0.5 ? ${vec(INK.fire)} : c;
      else if(k > 7.5) c = mix(line*(well < 0.5 && vNow.w < 0.5 ? 0.80 : 1.0), vec3(1.0, 0.18, 0.28), uRam*step(57.5, vL.x)); // the edge of a bow is seen even when it is burnt out: it says which way she lies. It is red when he may ram her; a rail or a stern with the same edge is not (Sealed, 24 December 2026)
      else if(k > 6.5) { float eng = 1.0, by = 13.0; for(int i = 0; i < 8; i++){ float d = abs(vL.z - uEng[i].x); if(d < by){ by = d; eng = uEng[i].y; } } c = uRun*eng > 0.02 ? mix(c, vNow.z > 0.8 ? ${vec(INK.fire)} : ${vec(side === 'you' ? INK.hersShot : INK.foe)}, clamp(uRun*eng + (vNow.z > 0.8 ? 0.45 : vNow.z > 0.35 ? 0.0 : -0.3), 0.0, 1.0)) : c*(eng < 0.5 ? 0.5 : 1.0); } // the throat of an engine: hottest at its ground
      else if(k > 1.5) c = tone(c, N, uSun, sun); else c = lined(c, line, N, uSun, sun);
      if(bay.z > 0.0 && k < 2.5 && out1 > 0.0 && along < 47.0 && abs(vL.z) > 53.0) c = mix(c, line, 0.7); // armor that holds: for a moment the whole edge of her side there is bright
      if(k < 2.5) c *= full(vL, 26.0) > 0.22 ? 1.35 : 1.0; // when a gun fires, what lies about it is one tone lighter
      if(well < 0.5 && vNow.x < 0.5 && vNow.w < 0.5 && (k < 2.5 || k > 3.5 && k < 5.0)){ float h = piece(vL.xz*0.062 + vL.y*0.03); c = h > 0.90 ? ${vec(INK.space)} : piece(vL.xz*0.42 + vL.y*0.2) > 0.985 && over < 0.5 ? uLine*0.8 : c*(uScars.x > 0.5 ? 0.74 : k < 1.5 && N.y > 0.30 && N.y < 0.90 ? 0.80 : 0.62); } // a part that is burnt out is a tone darker from wall to wall; a few plates of it are gone, and somewhere it still burns. (Its edges keep more, for with one hull left her bays have to be found on her: 24 December 2026. It kept 0.42, and she was black on black)
      if(bay.x > 0.02 && k < 5.0 && out1 < 18.0*bay.x){ float h = piece(vL.xz*0.085 + vL.y*0.05); if(out1 < (2.0 + 16.0*h)*bay.x) c = h > 0.80 && out1 > 0.0 ? ${vec(INK.space)} : c*0.30; } // a bay that is shot out is black, and so are the plates round it, as far as it reached
      if(bay.y > 0.0 && out1 < 5.0 && piece(vL.xz*0.17 + vL.y*0.1) > 1.0 - 0.13*bay.y) c = uLine*0.72; // and somewhere in there it still burns
      if(k < 6.5 || k > 7.5){ ${PAINT({ space: vec(INK.space), fire: vec(INK.fire), hot: vec(INK.told), steel: vec(INK.hersToo) })} } // the wounds of a run, when it is over (scars.js)
      float at1 = vL.z/18.0 + vL.y/15.0 + 0.7*sin(vL.y*0.29) /* down her side no two teeth are alike either */, torn = min(abs(vL.x - uBreak.x), abs(vL.x - uBreak.y)) - uBreak.z*(8.0 + 44.0*hash(vec2(floor(at1), 3.0))*abs(fract(at1) - 0.5)); c *= (1.0 - 0.22*uHush)*(1.0 - (uScars.x > 0.5 ? 0.0 : 0.25)*over); // where it broke it is hot, and that goes back to the edge and out
      if(k < 6.5) c = mix(c, heated(c), uArm);
      gl_FragColor = vec4(uBreak.z > 0.0 && torn < 0.0 ? torn < -9.0*uBreak.z ? ${vec(INK.fire)} : uLine : c, 1.0); }` })
