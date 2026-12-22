// What she takes: a painted part rooted in a bay (or on her skin). It is drawn whole behind the ribs, and once more in front of them only where it has
// grown out of its bay, with a shadow under it and her own flesh climbing over its edge.
import { LIGHT, NOISE } from "./light.ts";
import { WARP } from "./warp.ts";

export const PART_V = `${WARP}
in vec2 at;uniform sampler2D relief;uniform vec4 spot;/* middle x, y at rest, half size, turn */uniform vec2 deep;/* depth at the root, out of the bay */
uniform float where;uniform float mid;uniform float seed;uniform float layer;uniform vec2 bay;uniform float flip;uniform vec4 blow;/* recoil x, y, swell, top */
out vec2 uv,rest,bent,root;out float out1;
void main(){vec2 l=(at*2.-1.)*spot.z;uv=vec2(flip>0.?1.-at.x:at.x,1.-at.y);float ct=cos(spot.w),st=sin(spot.w);l=vec2(ct*l.x-st*l.y,st*l.x+ct*l.y);
 vec2 w=abs(l)/bay;float r=max(w.x,w.y);out1=smoothstep(.75,1.7,r);float len=length(l);root=l/bay;
 float h=textureLod(relief,uv,1.).b*blow.w*2.*spot.z;
 /* what stands out of her sways late, each at its own time */
 float t=life.x;float a=out1*len*(1.6*sin(t*.9+seed*6.-len*22.)+.8*sin(t*1.57+seed*11.-len*30.));vec2 side=len>1e-5?vec2(-l.y,l.x)/len:vec2(0);l+=side*a*.055+blow.xy*(.35+.65*out1);
 l*=1.+.022*sin((life.z-where*.9)*6.283+seed)*(1.-out1)+blow.z;
 rest=spot.xy+l;float z=mix(deep.x,deep.y,smoothstep(.6,1.35,r))+h*.8;if(layer<-.5)rest+=vec2(.004,-.007);
 vec3 p=live(vec3(spot.x,rest.y,z),where,mid,bent);p.x+=l.x;p.y+=bent.x*l.x;p.z+=bent.y*l.x;gl_Position=seen(p);}`;
export const PART_F = `${NOISE}${LIGHT}
in vec2 uv,rest,bent,root;in float out1;out vec4 o;uniform sampler2D skin,relief,overA,overB;uniform float mixAB;uniform vec2 shiftB;
uniform float layer;/* -1 shadow, 0 in the bay, 1 out of it */uniform mat3 turn;uniform float seed,own,metal,lit1,hurt,grown,flip;uniform vec4 life;uniform vec4 spot;
vec4 under(vec2 p,float m){vec2 q=vec2(p.x+.5,.5-p.y*2.);return mix(textureLod(overA,q,m),textureLod(overB,q+shiftB,m),mixAB);}
void main(){vec4 c=texture(skin,uv),r=texture(relief,uv);float n1=fbm(rest*70.+seed*9.);float reach=length(uv-.5)*2.;
 float come=smoothstep(-.05,.05,grown*1.35-.12-reach*.9-n1*.25+.02);float a=c.a*come;
 if(layer<-.5){vec4 b=under(rest,2.);float s=textureLod(skin,uv,4.5).a*come;o=vec4(0,0,0,s*b.a*.62*smoothstep(.1,.7,out1));return;}
 float past=smoothstep(.30,.62,out1+(n1-.5)*.35);if(layer>.5)a*=past;if(a<.01)discard;
 vec3 n0=unpack(r),n=n0;if(flip>0.){n.x=-n.x;n0.x=-n0.x;}float ct=cos(spot.w+bent.x),st=sin(spot.w+bent.x);n.xy=vec2(ct*n.x-st*n.y,st*n.x+ct*n.y);n.x-=bent.y;
 vec3 k=c.rgb;vec4 b=under(rest,4.);vec4 fine=under(rest,1.);
 /* her flesh climbs over the edge of it */
 float climb=layer>.5?(1.-smoothstep(.55,1.,past))*b.a:(1.-smoothstep(.35,.9,c.a))*.5;
 climb=max(climb,layer>.5?smoothstep(.52,.70,fbm(rest*vec2(95.,60.)+seed*3.))*(1.-smoothstep(.45,.95,out1))*b.a*.9:0.);
 vec3 flesh=b.a>.05?b.rgb/max(b.a,.3):c.rgb;k=mix(k,flesh*(.75+.5*n1),climb*.8);n.xy+=(vec2(dFdx(n1),dFdy(n1)))*climb*10.;n=normalize(turn*normalize(n));
 float wet=.8+climb*.5;vec3 e;
 float creep=metal*smoothstep(.40,.56,fbm(uv*7.+seed*5.)+.30*reach-.10+.1*metal);
 if(creep>0.){float g=dot(c.rgb,vec3(.3,.55,.15));vec3 steel=vec3(.030,.036,.044)+g*vec3(.16,.19,.22)+vec3(.02,.05,.10)*smoothstep(.55,.62,fbm(uv*5.+3.));k=mix(k,steel,creep);n=normalize(n+vec3(0,0,0));wet=mix(wet,1.5,creep);}
 e=lit(k,n0,n,r.a*(1.-creep),wet,1.);
 if(metal>0.){float q=fbm(uv*7.+seed*5.)+.30*reach-.10+.1*metal;e+=vec3(.55,.68,.78)*smoothstep(.02,.0,abs(q-.48))*.35*c.a;}
 float beat=pow(max(0.,sin((life.z-rest.x*-.9)*6.283+seed)),6.);
 float hot=smoothstep(.03,.2,c.r-c.b*.9);e+=c.rgb*vec3(1.2,.6,.5)*hot*beat*.6*(1.-creep);
 if(own>0.){float v=abs(fbm(uv*9.+seed)-.5);float vein=smoothstep(.045,.0,v)*c.a;e+=vec3(.95,.38,.34)*vein*own*(.35+.65*beat)*.55+c.rgb*own*vec3(.75,.35,.35)*(.35+.6*beat);}
 if(layer<.5){vec4 s=under(rest+vec2(-.007,.013),3.);e*=1.-.55*s.a;e*=.92;}
 e+=lit1*(c.rgb*.55+vec3(.35,.55,.55)*pow(1.-clamp(n.z,0.,1.),2.)*.8);e=mix(e,e*vec3(.4,.3,.3),hurt);a*=1.-hurt*smoothstep(.2,.8,n1+hurt*.3)*.8;
 o=vec4(show(e)*a,a);}`;
