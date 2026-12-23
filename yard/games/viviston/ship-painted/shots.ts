// What they push at her, and the Tether. Nothing that comes fast gets through a shield, so what they fire comes slowly: a slug of the Melk, a spike of the Bitaxi, a lance of the Court.
import { NOISE } from "./light.ts";

/** A sheet laid from its tail to its head: middle x, y, half its length, half its width, and the way it lies. */
export const SHOT_V = `in vec2 at;uniform vec2 field;uniform vec4 seat;uniform float turn;out vec2 q;out vec2 size;void main(){q=at*2.-1.;size=seat.zw;vec2 l=q*seat.zw;float c=cos(turn),s=sin(turn);l=vec2(c*l.x-s*l.y,s*l.x+c*l.y);vec2 p=seat.xy+l;gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
/** What flies, by its number in the drawing. */
export const FLIES = { melk: 0, bitaxi: 1, court: 2, dust: 3 } as const;
/** How long and how thin each is, in shares of the ship it comes from. */
export const FORMS = { melk: [0.32, 0.17], bitaxi: [0.50, 0.095], court: [0.78, 0.06] } as const;
export const SHOT_F = `${NOISE}
in vec2 q,size;out vec4 o;uniform float age,seed,alpha,turn;uniform int what;uniform vec3 fire;
/* a round body along x, its head at 1: how wide it is there, and what it is made of */
vec4 solid(float w,vec3 c,float shine){float v=q.y/max(w,.001),in1=1.-smoothstep(1.-1.6/(size.y*max(w,.05)),1.,abs(v));if(w<=0.||in1<=0.)return vec4(0);float ct=cos(turn),st=sin(turn);vec2 n2=vec2(-st,ct)*v;vec3 n=vec3(n2.x,-n2.y,sqrt(max(.04,1.-v*v)));
 vec3 S=normalize(vec3(-.58,.60,.55));return vec4(c*(2.1*max(dot(n,S),0.)+.10)+vec3(1.,.97,.92)*pow(max(dot(n,normalize(S+vec3(0,0,1))),0.),30.)*shine+vec3(.36,.50,.66)*(1.-n.z)*max(-n.y,0.)*.12,1.)*in1;}
void main(){vec3 e=vec3(0);float a=0.,x=q.x;
 if(what==0){/* cast iron, dented, still hot at the back */float g=fbm(vec2(x*3.,q.y*2.)+seed*20.),w=.86*smoothstep(1.02,.55,x)*smoothstep(-1.,-.93,x)*(1.-.10*step(.72,fract(x*2.3+.2)));vec4 b=solid(w,vec3(.075,.066,.060)*(.45+1.1*g),.30);float back=smoothstep(-.35,-1.,x);e=b.rgb+fire*back*back*(1.2+.6*g)*b.a;a=b.a;}
 else if(what==1){/* a hollow spike of pale metal, dark in its flutes */float w=.80*pow(clamp((1.-x)*.5,0.,1.),.62)*smoothstep(-1.,-.90,x);vec4 b=solid(w,mix(vec3(.60,.55,.44),vec3(.05,.10,.09),smoothstep(.72,.95,abs(sin(q.y/max(w,.01)*5.)))*.8)*(.8+.4*fbm(vec2(x*9.,q.y*3.))),.5);e=b.rgb;a=b.a;}
 else if(what==2){/* a straight black rod, sharp at both ends, with one line of light along it */float w=.62*smoothstep(1.,.70,abs(x));vec4 b=solid(w,vec3(.012,.012,.014),.55);e=b.rgb+fire*exp(-pow((q.y+.18)*size.y,2.)*.9)*.75*b.a;a=b.a;}
 else{/* splinters and dust: they go straight on, for nothing slows them */for(int i=0;i<16;i++){float f=float(i);vec2 v=vec2(hash(vec2(f,seed*91.)),hash(vec2(seed*37.,f+3.)))*2.-1.;v=normalize(v+vec2(.55,0.))*(.15+.85*hash(vec2(f*3.1,seed)));vec2 d=q-v*(1.-exp(-age*2.6))*.95;float r=(.006+.018*hash(vec2(f,9.)));float s=smoothstep(r,r*.3,length(d*vec2(1.,1.+.8*sin(age*14.+f))));e+=mix(vec3(.09,.085,.08),fire,step(.6,hash(vec2(f,4.)))*exp(-age*2.))*s;a=max(a,s*.8);}float fade=exp(-age*1.9);e*=fade;a*=fade;}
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
