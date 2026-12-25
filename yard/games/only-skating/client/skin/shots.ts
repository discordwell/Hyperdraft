import * as T from 'three';
import type { Shot, Shots } from '../../../../packages/shell/src/cinema/scene.tsx';
import { onHer } from './burns.ts';
import { makeCrosses } from './crosses.ts';

// What leaves a gun (game.ts Beat "attack" `flies`): the star at its mouth, the smoke that hangs before it, what is on
// its way, and the grit where it lands. One sheet a shot, its shader told how long ago it left.

const MOST = 3;
/** What of a fire stays on her is so far over her hips, in the world's units. */
const ON_HER = .06;
/** A fire is thrown up out of his pan and comes down on her: so far over the straight way there at its highest, in the world's units, over the heads of whoever stands between them; and how far to each side of that way its sheet goes. */
const LOBS = 1.3, SKY = 2;
const vertex = `
uniform vec2 from,to;
uniform float wide;
varying vec2 at;
varying float len;
void main(){
  vec2 way=to-from;
  len=max(.001,length(way));
  vec2 along=way/len, side=vec2(-along.y,along.x);
  // Along the shot from one unit behind its gun to one past where it lands; across it, \`wide\` to each side.
  vec2 p=vec2(mix(-1.,len+1.2,uv.x),(uv.y*2.-1.)*wide);
  at=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(from+along*p.x+side*p.y,3.2,1.);
}`;
const noise = `
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float cloud(vec2 p){return grain(p)*.55+grain(p*2.1+7.)*.3+grain(p*4.3+3.)*.15;}`;
const fragment = `
uniform float ms,flight,seed,big,fire,lobs;
uniform vec2 up;
varying vec2 at;
varying float len;
${noise}
void main(){
  vec3 light=vec3(0.); float cover=0.; vec3 smoke=vec3(0.);
  float s=mix(.3,1.,big);
  // The star: a tongue along the shot and uneven spikes round it.
  float star=(1.-smoothstep(40.,95.,ms))*(1.-fire);
  if(star>0.){
    vec2 q=at/s; float r=length(q), a=atan(q.y,q.x);
    float spikes=.18+.34*pow(abs(cos(a*2.5+seed*6.)),7.)+.2*pow(abs(cos(a*3.5-seed*9.)),11.)+.95*pow(max(0.,cos(a)),13.);
    float body=1.-smoothstep(spikes*.45,spikes,r);
    float heart=1.-smoothstep(0.,spikes*.5,r);
    light+=star*(vec3(1.,.42,.22)*body+vec3(1.,.82,.5)*heart*1.3+vec3(1.)*heart*heart);
    light+=star*vec3(.62,.3,.24)*exp(-r*r*.9)*.5;
  }
  // Smoke: thrown on by the shot, then slowed, swelling and rising.
  float t=ms/650.;
  if(t<1. && fire<.5){
    float gone=1.-exp(-t*5.);
    vec2 q=at-vec2(.55*s*gone,0.)-up*.42*t*mix(.5,1.,big);
    float r=s*mix(.16,.62,gone);
    float d=length(q/vec2(1.35,1.))/r+(cloud(at*3.4/s+vec2(seed*9.,t*1.3))-.5)*1.5;
    cover=(1.-smoothstep(.35,1.1,d))*(1.-t)*(1.-t)*.86;
    float lit=1.-smoothstep(30.,120.,ms);
    smoke=mix(mix(vec3(.17,.17,.22),vec3(.46,.43,.52),cloud(at*5./s+seed)),vec3(1.,.6,.42),lit*.7);
  }
  // On its way: the head at its place, its tail behind it.
  float u=flight<1.?1.:ms/flight, head=len*min(1.,u);
  if(u<1.05 && fire<.5){
    float back=head-at.x, tail=mix(.9,1.5,big);
    float thin=mix(.018,.05,big)*(1.-clamp(back/tail,0.,1.)*.8);
    float line=step(0.,back)*(1.-clamp(back/tail,0.,1.))*(1.-smoothstep(thin*.4,thin,abs(at.y)));
    light+=line*vec3(1.,.72,.42);
    float ball=length(at-vec2(head,0.))/mix(.03,.15,big);
    light+=vec3(1.,.55,.3)*(1.-smoothstep(.75,1.5,ball))*.9;
    if(big>.5){ float iron=1.-smoothstep(.72,.86,ball); cover=max(cover,iron); smoke=mix(smoke,vec3(.05,.05,.08),iron); light*=1.-iron*.93; }
  }
  // Where it lands: grit flies on past.
  float hit=(ms-flight)/170.;
  if(hit>=0. && hit<1. && fire<.5){
    vec2 q=at-vec2(len,0.); float a=atan(q.y,q.x), r=length(q);
    float ray=pow(grain(vec2(a*9.+seed*20.,seed)),3.)*2.2*max(0.,cos(a)+.25);
    float reach=mix(.35,.9,big)*(1.-(1.-hit)*(1.-hit));
    light+=vec3(1.,.66,.4)*ray*(1.-smoothstep(0.,.16,abs(r-reach)))*(1.-hit);
  }
  if(fire>.5){
    // It goes out once, from its mouth to whom it burnt and round them, thinner as it goes.
    float on=(len+.8)*clamp(ms/max(1.,flight),0.,1.), out_=clamp((ms-flight-140.)/260.,0.,1.);
    float along=clamp(at.x/len,0.,1.), w=(.1+.3*along)*(1.-.45*out_);
    // How far it is off its own way, which is an arc: as far across that as it is from the middle of it there.
    float steep=4.*lobs*(1.-2.*along)/len, off=(at.y-sign(up.y)*4.*lobs*along*(1.-along))/sqrt(1.+steep*steep);
    float lick=cloud(vec2(at.x*2.6-ms*.017,off*4.+seed*5.));
    float jet=smoothstep(-.05,.1,at.x)*(1.-smoothstep(on-.5,on+.1,at.x+lick*.6))*(1.-smoothstep(w*.35,w,abs(off)+(.5-lick)*.3));
    jet*=smoothstep(out_*1.35-.25,out_*1.35,along*.9+lick*.2);
    light+=jet*mix(1.,.6,out_)*mix(vec3(1.,.3,.1),vec3(1.,.85,.5),lick*jet*1.3);
    // What stays on her of it, wherever she is by then: little flames that go out, embers that come up off her, and smoke.
    float held=ms-flight;
    if(held>0.){
      vec2 b=at-vec2(len,0.), side=vec2(up.y,-up.x); float high=dot(b,up), wide=dot(b,side), stays=1.-smoothstep(500.,630.,held), t=held/630.;
      float grey=length(vec2(wide/(.13+.12*t),(high-.1-.34*t)/(.1+.3*t)))+(cloud(vec2(wide*7.+seed*9.,high*6.-held*.005))-.5)*1.7;
      cover=(1.-smoothstep(.25,1.15,grey))*smoothstep(60.,220.,held)*stays*.86;
      smoke=mix(vec3(.13,.12,.14),vec3(.5,.46,.5),cloud(vec2(wide*9.+seed*5.,high*8.-held*.006)));
      float burns=1.-smoothstep(260.,570.,held), tongue=cloud(vec2(wide*11.+seed*7.,high*7.-held*.013));
      float flames=(1.-smoothstep(.13,.25,abs(wide)))*smoothstep(-.14,-.04,high)*(1.-smoothstep(.02,.3,high+(.62-tongue)*.75));
      light+=flames*burns*mix(vec3(1.,.28,.06),vec3(1.,.8,.4),tongue*flames);
      for(int i=0;i<12;i++){
        float k=float(i), a=hash(vec2(k+1.,seed+.3)), c=hash(vec2(seed+.7,k*3.+2.)), age=fract(a+held*.0011*(.7+c));
        vec2 ember=vec2((c-.5)*.34+.03*sin(held*.011+k*2.),-.1+age*.5);
        light+=vec3(1.,.5,.18)*(1.-smoothstep(.006,.026,length(vec2(wide,high)-ember)))*(1.-age*age)*stays*smoothstep(40.,160.,held)*1.5;
      }
    }
  }
  float a=clamp(max(cover,max(light.r,light.g)*.0),0.,1.);
  // Light is added, smoke covers: one blend for both.
  gl_FragColor=vec4(smoke*a+light,a);
}`;

export function makeShots(): Shots {
  const root = new T.Group(), sheets = Array.from({ length: MOST }, () => {
    const u = { from: { value: new T.Vector2() }, to: { value: new T.Vector2() }, up: { value: new T.Vector2() }, wide: { value: 1 }, ms: { value: 0 }, flight: { value: 1 }, seed: { value: 0 }, big: { value: 0 }, fire: { value: 0 }, lobs: { value: LOBS } };
    const sheet = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide }));
    sheet.frustumCulled = false;
    sheet.renderOrder = 30;
    root.add(sheet);
    return { sheet, u };
  });
  root.visible = false;
  const crosses = makeCrosses(), middle = new T.Vector3(), spot = new T.Vector3();
  root.add(crosses.root);
  return {
    root,
    draw(all: readonly Shot[]) {
      root.visible = all.length > 0;
      crosses.draw(all);
      const shots = all.filter((x) => x.sent === undefined);
      sheets.forEach(({ sheet, u }, i) => {
        const shot = shots[i];
        sheet.visible = shot !== undefined;
        if (!shot) return;
        const { from, to } = shot, wagon = shot.art.endsWith('pay_wagon'), burns = shot.art.endsWith('cook') && onHer(middle, spot, ON_HER);
        // A fire goes to her body, which the blow has driven back from her place by the time it is seen on her. Regression
        // (the owner's watcher's film, 2026-12-24): it ended an arm's length short of her, and nothing on her burnt.
        const [x, y] = burns ? [middle.x, middle.y] : to ?? [from[0] - 4, from[1]], way = Math.hypot(x - from[0], y - from[1]) || 1;
        u.from.value.set(from[0], from[1]);
        u.to.value.set(x, y);
        // Up, as the shot's own along and across have it.
        u.up.value.set((y - from[1]) / way, (x - from[0]) / way);
        u.big.value = wagon && shot.flight >= 100 ? 1 : 0;
        u.fire.value = shot.art.endsWith('cook') ? 1 : 0;
        u.wide.value = u.fire.value ? SKY : u.big.value ? 1.7 : 1;
        u.ms.value = shot.ms;
        u.flight.value = shot.flight;
        u.seed.value = Math.abs(Math.sin(from[0] * 12.9 + shot.lasts * .7)) % 1;
      });
    },
  };
}
