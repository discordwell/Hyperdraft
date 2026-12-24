import * as T from 'three';
import { CRACKED, crackUniforms } from './cracks.ts';

// What the god of grinds has made of her cloth over one elbow and on one knee: stone. It is that cloth, in its own folds and
// in the light she stands in, gone grey and grained; it has the gods' cracks in it (cracks.ts), and it ends where chips have
// broken off along them, as thin there as the cloth is.

/** Its grey, as a lamp finds it; and how far its broken edge slopes, in units. */
const GREY = 'vec3(.160,.159,.164)', SLOPE = '.62';
/** How many times smaller the picture of her cloth is where it says no more than how light it is all about. */
const ABOUT = '5.';

const MADE = `
  varying vec2 vLaid;
  ${CRACKED}
  float speck(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float grain(vec2 p){
    vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(speck(i),speck(i+vec2(1.,0.)),f.x),mix(speck(i+vec2(0.,1.)),speck(i+1.),f.x),f.y);
  }
  float rough(vec2 p){ return .55*grain(p*2.3)+.3*grain(p*6.1+7.)+.15*grain(p*13.+3.); }
  // Where it ends it is not as smooth as its cracks are.
  float inFrom(vec2 p){ return onStone(p)+.16*(grain(p*3.7)-.5)+.1*(grain(p*9.)-.5); }
  // How high it stands over the cloth, in units: down a slope at its edge, and into every crack.
  float high(vec2 p,float fine){ return .5*smoothstep(0.,${SLOPE},inFrom(p))-.16*(1.-smoothstep(.1,.42,inCrack(p)))+.22*fine*rough(p); }
`;

/** The material of a piece of her cloth, `laid` on the net, in stone. */
export function stoneOf(cloth: T.Material): T.Material {
  // As the cloth is now: a picture's light (studio-light.ts) is laid on both later, each for itself.
  const it = cloth.clone(), told = crackUniforms(true), before = cloth.onBeforeCompile.bind(cloth), key = cloth.customProgramCacheKey();
  // It is drawn over the cloth, and its shadow falls on it.
  Object.assign(it, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  it.onBeforeCompile = (shader, renderer) => {
    before(shader, renderer);
    Object.assign(shader.uniforms, told);
    shader.vertexShader = `attribute vec2 laid;\nvarying vec2 vLaid;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvLaid=laid;')}`;
    shader.fragmentShader = MADE+shader.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec2 stoneX=dFdx(vLaid), stoneY=dFdy(vLaid);
        float point=.5*max(length(stoneX),length(stoneY)), fine=1.-smoothstep(.12,.4,point), rim=inFrom(vLaid);
        float whole=smoothstep(-point,point,rim), shadow=.55*exp(-pow(max(0.,-rim)/.5,2.));
        if(whole+shadow<.02) discard;
        #ifdef USE_MAP
          const vec3 LIGHT=vec3(.3,.59,.11);
          float folds=clamp(pow((dot(diffuseColor.rgb,LIGHT)+.004)/(dot(textureLod(map,vMapUv,${ABOUT}).rgb,LIGHT)+.004),.75),.42,1.8);
        #else
          float folds=1.;
        #endif
        // Paler where it is freshly broken.
        diffuseColor.rgb=${GREY}*folds*(.86+.28*grain(vLaid*.45))*mix(1.,.62+.76*rough(vLaid),fine)*(1.+.7*(1.-smoothstep(.05,.4,rim)));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n\troughnessFactor=.88;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), a=cross(sy,normal), b=cross(normal,sx);
          float is=high(vLaid,fine), unit=length(vec2(length(sx),length(sy)))/max(1e-5,length(vec2(length(stoneX),length(stoneY)))), det=dot(sx,a);
          vec3 slope=sign(det)*unit*((high(vLaid+stoneX,fine)-is)*a+(high(vLaid+stoneY,fine)-is)*b);
          normal=normalize(abs(det)*normal-slope);
        }`)
      .replace('#include <dithering_fragment>', `{
          vec4 crack=cracked(vLaid,point,.3+.7*(.62+.38*sin(vLaid.x*.62+vLaid.y*.35))*smoothstep(0.,1.6,rim));
          float hides=whole+(1.-whole)*shadow;
          gl_FragColor=vec4(mix(gl_FragColor.rgb,crack.rgb,crack.a)*whole/hides,hides);
        }
        #include <dithering_fragment>`);
  };
  it.customProgramCacheKey = () => `stone ${key}`;
  return it;
}
