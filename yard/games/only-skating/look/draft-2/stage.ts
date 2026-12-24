import * as T from 'three';
import { makeCast, setPose } from './cast.ts';
import type { Move } from './poses.ts';

export function stage(w: number, h: number) {
  const aspect = w/h, sky = new T.Scene(), actors = new T.Scene();
  const sea = new T.PerspectiveCamera(53.13, aspect, .05, 250);
  sea.position.z = 5;
  const eye = new T.OrthographicCamera(-2.5*aspect, 2.5*aspect, 2.5, -2.5, .01, 50);
  eye.position.z = 10;
  function place(key: string, x: number, feet: number, size: number, action: Move = 'idle', time = 0, rank = 0) {
    const actor = makeCast(key, rank); setPose(actor, action, time);
    actor.root.scale.setScalar(size); actor.root.position.set(x, feet+size/2, 0);
    actors.add(actor.root); return actor.root;
  }
  return { w, h, aspect, sky, actors, sea, eye, place, contrast: false, interior: false, mist: 0, landscape: false, procession: false };
}
export type Stage = ReturnType<typeof stage>;

export function portrait(stage: Stage, key: string, move: Move) {
  const model = stage.place(key, 0, 0, 1, move);
  const b = new T.Box3().setFromObject(model, true);
  const s = Math.min(4.47/(b.max.y-b.min.y), 3.35/(b.max.x-b.min.x));
  model.scale.setScalar(s);
  model.position.set(-s*(b.max.x+b.min.x)*.5, -2.24+s*(.5-b.min.y), 0);
}

function release(scene: T.Scene) {
  scene.traverse(o => {
    if (o instanceof T.Mesh || o instanceof T.Sprite) {
      if (o instanceof T.Mesh) o.geometry.dispose();
      const m = o.material;
      m.dispose();
      if (m.map) m.map.dispose();
      if (m.uniforms) for (const u of Object.values(m.uniforms) as T.IUniform[]) if (u.value instanceof T.Texture) u.value.dispose();
    }
  });
}

// The actor depth buffer gives contact darkening between overlapping solids,
// even on transparent portraits. Light scattered in air stays out of the alpha.
export function expose(renderer: T.WebGLRenderer, s: Stage, mask = false, cutout = false) {
  const { w, h, actors, sky, sea, eye } = s;
  renderer.setSize(w, h, false);
  renderer.autoClear = false;
  renderer.setClearColor(0, cutout ? 0 : 1);
  if (mask) {
    renderer.clear(); actors.overrideMaterial = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
    renderer.render(actors, eye); actors.overrideMaterial.dispose();
  } else {
    const film = new T.WebGLRenderTarget(w, h, { samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) });
    renderer.setRenderTarget(film); renderer.clear();
    renderer.render(sky, sea);
    renderer.clearDepth(); renderer.render(actors, eye);
    renderer.setRenderTarget(null);
    const pass = new T.ShaderMaterial({
      uniforms: { march: { value: +s.procession }, landscape: { value: +s.landscape }, mist: { value: s.mist }, living: { value: +s.interior }, actors: { value: +s.contrast }, tex: { value: film.texture }, depth: { value: film.depthTexture }, res: { value: new T.Vector2(w, h) }, cut: { value: +cutout } },
      vertexShader: `varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
      varying vec2 p;
      uniform sampler2D tex,depth;
      uniform vec2 res;
      uniform float cut,actors,living,mist,landscape,march;
      void main(){
        vec4 src=texture2D(tex,p);
        if(src.a<.01){gl_FragColor=vec4(0.);return;}
        vec3 c=src.rgb/src.a;
        float z=texture2D(depth,p).x;
        // A narrow sun seen over the right parapet. Approximate grazing
        // incidence at the contour with the visible fraction of that source.
        float gun=0., key=0., occl=0.;
        vec3 glow=vec3(0.);
        vec2 q=vec2(.61,.79);
        float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        for(int i=0;i<16;i++){
          float r=(float(i)+.5)/16.;
          q=mat2(-.737,-.676,.676,-.737)*q;
          vec2 offset=(.001+.021*r*r)*q*res.y/res;
          vec3 light=texture2D(tex,p+offset).rgb;
          glow+=max(light-.66,0.)*(1.-.64*r);
          float d=(z-texture2D(depth,p+offset*.52).r)*50.;
          if(actors>.5 && z<.99){
            vec2 delta=q*(.63+2.5*r)*max(1.,res.y/950.)/res;
            float exposed=step(.99,texture2D(depth,p+delta).r);
            gun+=exposed*pow(max(0.,dot(q,vec2(.97,.24))),3.);
            key+=exposed*pow(max(0.,dot(q,vec2(-.92,.39))),1.64);
          }
          occl+=smoothstep(.002,.046,d)*(1.-smoothstep(.19,.56,d));
        }
        c*=1.-.051*occl;
        c+=glow*.082;
        if(landscape+march>.5){
          // Retain architecture at infinity. Take the high frequencies out
          // of wet slate and close rubble with a small circle of confusion.
          float foot=march>.5?.54:1.-smoothstep(.32,.61,p.y);
          vec2 stepUV=vec2(march>.5?.73:1.29)/res;
          vec3 diffuse=vec3(0.);
          for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
            diffuse+=texture2D(tex,p+vec2(float(i),float(j))*stepUV).rgb/9.;
          }
          c+=.86*foot*(diffuse-src.rgb);
        }
        if(actors>.5){
          // A short depth of field for the city, and a much smaller circle of
          // confusion on the players. Keep the rim light on the focused plane.
          float distanceToFocus=z<.99?0.:1.;
          float aperture=mix(.55+living*.075+smoothstep(900.,1440.,res.y)*.157,mist>0.?.79:1.61,distanceToFocus);
          vec2 blur=vec2(1.25)*aperture*res.y/(res*920.);
          vec3 soft=vec3(0.);
          for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
            vec2 u=p+vec2(float(i),float(j))*blur;
            float same=1.-abs(distanceToFocus-step(.99,texture2D(depth,u).r));
            float weight=(i==0?.40:.3)*(j==0?.40:.3);
            soft+=mix(src.rgb,texture2D(tex,u).rgb,same)*weight;
          }
          c+=soft-src.rgb;
          if(z<.99){
            float fresnel=smoothstep(1.36,3.23,gun);
            c=mix(c,c*.72+vec3(.614,.113,.329),fresnel*.68);
            c+=vec3(.109,.19,.32)*smoothstep(1.22,3.83,key);
          }else if(mist>.0){
            // The back bank of smoke is lit in patches by searchlights.
            // Below the parapet it cuts off, leaving the apron in shadow.
            float y=(1.-p.y)/mist;
            float strip=smoothstep(.15,.55,y)*(1.-smoothstep(.886,.956,y));
            float shaft=.08+.83*exp(-68.*(p.x-.17)*(p.x-.17))
                         +.82*smoothstep(.38,.523,p.x)*(1.-smoothstep(.94,1.16,p.x));
            if(living>.5){
              shaft=1.05+.31*(1.-smoothstep(.29,.457,p.x));
              strip*=smoothstep(.286,.54,y);
            }
            vec3 haze=vec3(.684,.788,.863);
            c=mix(c,haze,strip*shaft*(.735-.17*living));
            c*=1.-.26*smoothstep(.921,.982,y);
          }else{
            // Reflected noon under the collector's dome.
            float floorLight=1.-smoothstep(.608,.865,p.y);
            c=mix(c,vec3(.831,.876,.903),floorLight*.277);
          }
        }
        vec2 b=p-.5;
        c*=1.-(1.-cut)*.46*dot(b,b);
        // Keep the dark planes in the bottom fifth of the print. The
        // dither is faint at small sizes, especially on in-focus subjects.
        float value=dot(c,vec3(.2126,.7152,.0722));
        c*=.943+.057*smoothstep(.14,.43,value);
        c+=.016*smoothstep(.081,.17,value)*(1.-smoothstep(.172,.29,value));
        float grain=mix(.013,.035,smoothstep(760.,1430.,res.y));
        c+=grain*(noise-.5)*(z<.99?.31:1.);
        gl_FragColor=vec4(c*src.a,src.a);
      }`
    });
    const plane = new T.Mesh(new T.PlaneGeometry(2, 2), pass);
    renderer.clear(); renderer.render(plane, eye); pass.dispose(); plane.geometry.dispose(); film.dispose();
  }
  release(actors); release(sky);
}
