// The dust of a break, and the Tether.
import { NOISE } from "./light.ts";

/** A square sheet round where it broke: middle x, y, and half how wide. */
export const DUST_V = `in vec2 at;uniform vec2 field;uniform vec4 seat;out vec2 q;void main(){q=at*2.-1.;vec2 p=seat.xy+q*seat.zw;gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
export const DUST_F = `${NOISE}
in vec2 q;out vec4 o;uniform float age,seed,alpha;uniform vec3 fire;
void main(){/* splinters and dust: they go straight on, for nothing slows them */vec3 e=vec3(0);float a=0.;for(int i=0;i<16;i++){float f=float(i);vec2 v=vec2(hash(vec2(f,seed*91.)),hash(vec2(seed*37.,f+3.)))*2.-1.;v=normalize(v+vec2(.55,0.))*(.15+.85*hash(vec2(f*3.1,seed)));vec2 d=q-v*(1.-exp(-age*2.6))*.95;float r=(.006+.018*hash(vec2(f,9.)));float s=smoothstep(r,r*.3,length(d*vec2(1.,1.+.8*sin(age*14.+f))));e+=mix(vec3(.09,.085,.08),fire,step(.6,hash(vec2(f,4.)))*exp(-age*2.))*s;a=max(a,s*.8);}float fade=exp(-age*1.9);e*=fade;a*=fade;
 e=clamp(e,0.,1.);e=mix(12.92*e,1.055*pow(max(e,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),e));o=vec4(e*step(.001,a),a)*alpha;}`;

/** The Tether between two places, taut or slack: laid of many dark lines, with a splice for every length that is still out. */
export const LINE_V = `in vec2 at;uniform vec2 field;uniform vec4 ends,how;/* half its width, how far it hangs, how it shudders, the time */out vec2 q;out vec2 way;
void main(){float t=at.x;vec2 d=ends.zw-ends.xy;float l=max(1.,length(d));vec2 g=d+vec2(0.,how.y*4.*(1.-2.*t));way=normalize(g);vec2 n=vec2(-way.y,way.x);
 vec2 p=ends.xy+d*t+vec2(0.,how.y*4.*t*(1.-t))+n*(how.z*sin(t*3.1416)*(sin(how.w*67.+t*5.)+.6*sin(how.w*41.-t*9.)));float v=(at.y*2.-1.)*2.4;p+=n*v*how.x;q=vec2(t*l,v);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
export const LINE_F = `${NOISE}
in vec2 q;in vec2 way;out vec4 o;uniform vec4 ends,how;uniform vec2 left;/* lengths still out, and all there were: 0 none marked */uniform float alpha,seed;
void main(){float w=how.x,s=q.x/w,v=q.y,l=length(ends.zw-ends.xy),aa=1.2/w;
 float c=9.;for(int i=0;i<12;i++){float at=float(i)+.5-(left.y-left.x);if(float(i)>=left.y||at<0.)continue;c=min(c,abs(q.x-l*(1.-at/max(left.x,1.)))/w);}
 float knot=1.-smoothstep(.35,1.75,c),r=mix(1.,1.75,knot*knot*(3.-2.*knot)),e=abs(v)/r,x=clamp(v/r,-1.,1.),ph=asin(x);
 float rough=(grain(vec2(s*2.1,v*2.+seed*9.))-.5)*.14,body=1.-smoothstep(1.-aa+rough,1.+rough,e);
 /* laid in three, each of them of many; across it where it is bound */
 float turns=mix(s*.34-ph*.52,s*2.3+ph*.22,step(.5,knot)),f=fract(turns)-.5,strand=sqrt(max(0.,1.-4.*f*f)),hair=grain(vec2(turns*31.,mix(s*.5+ph*3.,ph*3.,step(.5,knot))+seed*7.));
 vec3 n=vec3(0.,x,0.);n.xy+=f*vec2(.9,-.8)*mix(1.,.5,knot);n.z=sqrt(max(.05,1.-min(.95,dot(n.xy,n.xy))));vec2 a=vec2(way.x,-way.y),b=vec2(-way.y,-way.x);n=normalize(vec3(a*n.x+b*n.y,n.z));
 vec3 SUN=normalize(vec3(-.58,.60,.55)),h=normalize(SUN+vec3(0,0,1));vec3 k=vec3(.085,.075,.068)*(.25+.75*strand)*(.4+1.3*hair);
 vec3 z=k*(2.6*max(dot(n,SUN),0.)+.22)+vec3(1.,.95,.88)*pow(max(dot(n,h),0.),22.)*.55*hair*strand+vec3(.36,.50,.66)*(pow(1.-n.z,2.)*max(-n.y,0.)*.22+.008);
 z+=vec3(.16,.62,.32)*knot*(1.-strand)*(.75+.25*sin(how.w*1.3+c*2.+seed*9.))*1.1*smoothstep(1.,.3,e);
 z=clamp(z,0.,1.);z=mix(12.92*z,1.055*pow(max(z,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),z));o=vec4(z*body,body)*alpha;}`;
