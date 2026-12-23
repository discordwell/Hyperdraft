// An arm of hers: a painted arm laid on a ribbon along a curve, and a painted hand at its end that closes. Used over the fight.
import type { Ring, Shield, Shields, Touch } from "./shield.ts";
import { deepIn } from "./shield.ts";
import type { Reach, Spot } from "../client/fight/arms-types.ts";
import type { GL, Grid, Pic, Program } from "./gl.ts";
import { Pictures, grid, pictures, program, sizeOf } from "./gl.ts";
import { LIGHT, NOISE } from "./light.ts";
import { Band } from "./signs.ts";
import { pace } from "../ship/watch.ts";

export const HANDS = ["plain", "maw", "seam", "tongue", "coil", "net", "small", "fist", "eye"] as const;
/**
 * Her hands are hands (asked for so, 2026-12-23): no cannon, pincer, trumpet, talon or iron clamp at the end of an arm of hers. What a part looks like in the
 * ship says which hand it has here. The other changes a hand can have are being painted; until they come one of these stands for them.
 */
const NEAREST: Readonly<Record<string, (typeof HANDS)[number]>> = {
  arm: "plain", tendril: "coil", spine: "coil", mast: "coil", longarm: "coil", cable: "coil", hook: "coil", sail: "net", fan: "net", lung: "net", furnace: "net", bell: "net", sling: "net", gland: "tongue", heart: "tongue",
  nerve: "seam", surgeonsarm: "seam", claw: "seam", jaw: "small", plate: "fist", shield: "fist", rib: "fist", clamp: "fist", battery: "fist", gun: "fist", engine: "fist", horn: "fist", container: "fist", lamp: "eye",
};
const handOf = (looks: string): string => { const k = (HANDS as readonly string[]).includes(looks) ? looks : NEAREST[looks] ?? "plain"; return pictures.includes(`hand/${k}-open`) ? k : "plain"; };
const POINTS = 28;
const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
const hashed = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** Her skin as she has become, 0 to 1: pores and creases stay as they are painted, the colours go where the 3D ship's own skin goes (`grim` in ship/look.ts). */
const GROWN = `
uniform float tone;float gone(float t){return smoothstep(.05,.95,t);}
vec3 grown(vec3 c,float t,vec2 q){float k=gone(t),l=dot(c,vec3(.3,.55,.15))/.24,b=fbm(q*.8+3.);
 vec3 g=mix(vec3(.078,.062,.080),vec3(.066,.031,.045),smoothstep(.34,.60,b));g=mix(g,vec3(.022,.011,.020),smoothstep(.80,.30,l)*.8);
 return mix(c,g*pow(clamp(l,.08,3.),1.2),k);}
/* black steel is black and shines white: any colour of the sky behind it, and it would look like glass */
vec3 steel(vec3 e,float much){float l=dot(e,vec3(.3,.55,.15));return mix(e,l*mix(.38,1.5,smoothstep(.03,.34,l))*vec3(1.01,.985,1.),much);}
float flesh(vec3 c){return smoothstep(-.015,.040,(c.r-c.b)/(c.r+c.g+c.b+.02));}
`;
const SCREEN = `uniform vec2 field;vec4 onto(vec2 p){return vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
const ARM_V = `${SCREEN}
#define N ${POINTS}
in vec2 at;uniform vec4 bone[N];/* x, y, half its width, how far along in widths */uniform float fat;uniform vec3 ring;/* a collar: from, to, how much of it is steel */uniform vec4 worn;/* what is on the upper arm: which, where (in uv.x), pixels for one of uv.x; and how much of the arm the hand lies over */out vec2 uv;out vec2 way;out float along;out float px;
vec4 knot(int i){return bone[clamp(i,0,N-1)];}
void main(){float f=at.x*float(N-1);int i=int(min(floor(f),float(N-2)));float t=f-float(i);vec4 a=knot(i-1),b=knot(i),c=knot(i+1),d=knot(i+2);
 vec4 p=.5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t),v=.5*((c-a)+2.*(2.*a-5.*b+4.*c-d)*t+3.*(3.*b-a-3.*c+d)*t*t);
 way=normalize(v.xy+vec2(1e-4,0));float on=(at.x-ring.x)/(ring.y-ring.x),w=p.z*(1.+.07*ring.z*smoothstep(-.12,.10,on)*smoothstep(1.12,.90,on))+fat;if(worn.x==4.&&fat==0.){float x=(p.w-worn.y)*worn.z/w;w*=1.+.42*exp(-x*x*9.);}vec2 n=vec2(way.y,-way.x);uv=vec2(p.w,at.y*2.-1.);along=at.x;px=w;gl_Position=onto(p.xy+n*uv.y*w);}`;
const ARM_F = `${NOISE}${LIGHT}${GROWN}
in vec2 uv;in vec2 way;in float along;in float px;out vec4 o;uniform sampler2D skin,relief;uniform float fat,tired,lit1,seed,pull,now,root;uniform vec3 tint,ring;uniform vec4 worn;
/* a thing of metal on the arm: lean: how its face turns along it and across it */
vec3 forged(vec2 lean,vec2 d,vec3 k,float wear){vec3 n=vec3(lean,0.);n.z=sqrt(max(.06,1.-min(.94,dot(lean,lean))));n=normalize(vec3(d.x*n.x-d.y*n.y,d.y*n.x+d.x*n.y,n.z));vec3 e=lit(k*(.7+.7*wear),vec3(0,0,1),n,0.,.8,1.);return e+(k*3.+vec3(.12))*pow(max(dot(n,normalize(KEY+vec3(0,0,1))),0.),22.)*.75;}
const vec3 IRON=vec3(.030,.034,.039),RAW=vec3(.20,.045,.040);
float band(float x,float w){return smoothstep(w,w-.03,abs(x));}
void main(){float v=uv.y,rim=1.-smoothstep(1.-2.2/max(px,2.),1.,abs(v));
 if(fat>0.){float s=1.-smoothstep(.45,1.,abs(v));float a=s*.62*smoothstep(root*.7,root*2.2,along);o=vec4(vec3(.004,.008,.012)*a,a);return;}
 float u=abs(mod(uv.x*.21+seed*3.,2.)-1.);vec2 q=vec2(u,.5-v*.485);vec4 c=texture(skin,q),r=texture(relief,q);if(mod(uv.x*.21+seed*3.,2.)<1.)r.x=1.-r.x;
 float g=clamp(v,-1.,1.);vec3 n0=normalize(unpack(r)*vec3(1.,.55,1.)+vec3(0,g*.75,0)),n=n0;
 float cord=sin(uv.x*1.7-now*2.2)*pull;n.x+=cord*.25;n=normalize(n);
 /* the picture lies along x; turned the way the arm goes, y up */
 vec2 d=vec2(way.x,-way.y);n=vec3(d.x*n.x-d.y*n.y,d.y*n.x+d.x*n.y,n.z);
 vec3 k=mix(c.rgb,vec3(.23,.16,.17),1.-smoothstep(.3,.8,c.a))*tint;float edge=sqrt(max(0.,1.-g*g)),t=tone*mix(1.,.66,smoothstep(.15,.95,along));k=grown(k,t,vec2(uv.x*.5,v))*(.30+.70*edge);
 vec3 e=lit(k,normalize(vec3(n0.x,n0.y*.6,n0.z)),n,(r.a*.35+.35*(1.-edge))*(1.-.5*gone(t)),1.05+.75*gone(t),1.);
 e+=COLD*pow(1.-edge,2.2)*(.10+.40*smoothstep(-.4,.8,n.y))*.75;
 float ld=pow(max(0.,sin(uv.x*.55-now*2.3+seed*6.)),10.);e+=c.rgb*vec3(1.,.5,.45)*ld*.35;
 float gr=dot(e,vec3(.3,.55,.15));e=mix(e,vec3(.62,.60,.585)*(mix(.25,.03,gone(t))+mix(1.25,1.,gone(t))*pow(clamp(gr,0.,1.),.55)),tired*.8*/* its shoulder is hers and does not pale */smoothstep(root*.7,root*2.4,along));e+=lit1*(k*mix(.5,.7,gone(t))+COLD*pow(1.-edge,mix(1.,2.6,gone(t)))*mix(.5,.3,gone(t)));
 /* it comes out of the swelling at its root, whole from there on */float base=1.-smoothstep(0.,root*2.,along);e*=1.-.30*base;float a=rim*smoothstep(0.,.45,along/root-.20-.55*v*v+(fbm(uv*vec2(1.3,2.6)+seed)-.5)*.3)*/* the hand is over its end, whose wrist may be thinner: its edges go first */smoothstep(0.,.5,(1.-along)/worn.w-.55*v*v);
 if(ring.z>0.){/* a black plate closed round the arm; her skin has grown over its edges in tongues */float w=(along-ring.x)/(ring.y-ring.x),th=asin(g)*1.7,from=.02+.42*pow(grain(vec2(th*2.1+seed*31.,1.)),2.),to=.98-.42*pow(grain(vec2(th*2.3+seed*17.,5.)),2.),on=smoothstep(-.025,.025,w-from)*smoothstep(.025,-.025,w-to),out1=max(from-w,w-to);
  float wear=fbm(vec2(th*3.,w*4.)+seed*9.);vec3 pn=vec3((w-.5)*.45,g*.92,0.);
  pn.z=sqrt(max(.06,1.-min(.94,dot(pn.xy,pn.xy))));pn=normalize(vec3(d.x*pn.x-d.y*pn.y,d.y*pn.x+d.x*pn.y,pn.z));
  vec3 st=vec3(.020,.021,.024)*(.75+.7*wear)*(.35+.65*edge)*(1.-.6*smoothstep(-.10,-.01,out1));st=lit(st,vec3(0,0,1),pn,0.,.8,1.);st+=vec3(.52,.55,.58)*pow(max(dot(pn,normalize(KEY+vec3(0,0,1))),0.),26.)*.40+vec3(.046,.048,.053)*pow(max(dot(pn,normalize(KEY+vec3(-.5,0,1))),0.),5.)*(.55+.9*wear);
  /* the skin is thick and raw where it ends */float lip=smoothstep(.16,.02,out1)*(1.-on)*step(-.03,out1);e*=mix(vec3(1),vec3(1.30,.82,.76),lip);e=mix(e,st,on);a=max(a,on*rim);}
 if(worn.x>0.){/* an arm of its own kind. Places in half widths: x along, v across */
  float x=(uv.x-worn.y)*worn.z/max(px,1.),wear=fbm(vec2(x*2.+seed*7.,v*3.)),th=asin(g);vec2 at=vec2(x,v);
  if(worn.x==1.||worn.x==6.){/* a davit: two black bands; a crane: two, and rods between them. Her skin is raw where they go in */
   float far=worn.x==1.?.80:1.05,w=worn.x==1.?.21:.17,c=abs(x)-far,on=band(c,w);e*=1.-.55*smoothstep(w+.22,w,abs(c))*(1.-on);
   if(worn.x==6.){for(int i=0;i<3;i++){float y=i==0?-.55:i==1?.55:x*.52,q=v-y,rod=smoothstep(.115,.085,abs(q))*step(abs(x),far);e*=1.-.45*smoothstep(.24,.1,abs(q))*step(abs(x),far)*(1.-rod);e=mix(e,forged(vec2(0.,q*8.),d,IRON*1.5,wear),rod);}}
   e=mix(e,forged(vec2(sign(c)*smoothstep(w*.55,w,abs(c))*.75,g*.92),d,IRON*(1.+1.2*smoothstep(w*.6,w,abs(c))),wear),on);
   e=mix(e,e*vec3(1.6,.62,.55),smoothstep(w+.16,w,abs(c))*(1.-on)*.8);}
  else if(worn.x==2.){/* a dark eye that shuts now and then */
   float open_=1.-.96*max(smoothstep(.10,.0,abs(fract(now*.13+seed)-.5)),.0);vec2 q=at*vec2(1.35,1.75);float R=length(q),lid=length(q*vec2(1.,1./max(open_,.06)));float swell=smoothstep(1.12,.80,R);
   e*=1.-.5*smoothstep(1.25,1.,R)*(1.-swell);vec2 nq=q/max(R,.01);vec3 skin1=forged(nq*smoothstep(.55,1.1,R)*.8,d,k*1.6+vec3(.05,.02,.022),.5);e=mix(e,skin1,swell*.75);
   float ball=smoothstep(.80,.74,max(lid,R));vec3 n2=vec3(q*.95,0.);n2.z=sqrt(max(.05,1.-min(.95,dot(n2.xy,n2.xy))));vec3 n3=normalize(vec3(d.x*n2.x-d.y*n2.y,d.y*n2.x+d.x*n2.y,n2.z));
   vec3 b=mix(vec3(.004,.010,.012),vec3(.016,.13,.125),smoothstep(.34,.46,R)*smoothstep(.72,.56,R)*(.5+.5*grain(vec2(atan(q.y,q.x)*6.,R*3.))));b*=smoothstep(.13,.20,R)*.9+.1;b+=vec3(.9,1.,1.)*pow(max(dot(n3,normalize(KEY+vec3(0,0,1))),0.),70.)*1.3+COLD*pow(1.-n3.z,2.)*.5;e=mix(e,b,ball);}
  else if(worn.x==3.){/* it is awake: a light in the flesh, thin skin over it, and her vessels dark before it */
   float R=length(at*vec2(.80,1.)),burn=.84+.16*sin(now*1.7+seed*9.),swell=smoothstep(1.,.55,R),in1=exp(-R*R*3.2),net=smoothstep(.10,.03,abs(fbm(at*2.3+seed*13.)-.5));
   e=mix(e,e*(1.+.35*swell),swell);e+=(mix(vec3(1.05,.20,.040),vec3(1.10,.62,.26),in1*in1)*in1*.62+vec3(.60,.075,.018)*exp(-R*R*1.1)*.34)*burn*(1.-.55*net)*(.45+1.6*sqrt(max(0.,dot(k,vec3(.3,.55,.15)))));}
  else if(worn.x==4.){/* it comes out of a ruffled mouth */
   float lip=band(x,.40),fold=cos(th*7.+sin(x*5.)*1.2+3.*grain(vec2(th*1.5,seed*9.)));vec2 ln=vec2((x+.02)*1.9,g*.75+sin(th*9.)*-.45);vec3 meat=mix(vec3(.20,.045,.045),vec3(.36,.155,.14),.5+.5*fold);meat=grown(meat,tone*.45,at);e*=1.-.75*smoothstep(1.0,.40,x)*step(.0,x)*(1.-lip);
   vec3 l=forged(ln,d,meat*1.15,.6);l*=1.-.80*smoothstep(.10,.40,x);e=mix(e,l,lip*smoothstep(-.40,-.28,x+.05*fold));}
  else if(worn.x==5.){/* its blood shows: a red vein and a green one, and the beat goes down them */
   float in1=smoothstep(root*.7,root*1.5,along);e=mix(e,e*vec3(1.28,.60,.60),.75*in1);for(int i=0;i<2;i++){float f=float(i),y=(f*2.-1.)*.30+.20*sin(uv.x*1.1+seed*6.+f*2.4)+.07*sin(uv.x*3.7+f),q=(v-y)/(.25-.06*f),ve=exp(-q*q*1.3)*in1,beat=pow(max(0.,sin(uv.x*.7-now*4.2+f)),6.);
    vec3 kk=i==0?vec3(.40,.018,.022):vec3(.045,.30,.21);e=mix(e,forged(vec2(0.,clamp(q*.55+g*.5,-.9,.9)),d,kk*(.7+.9*beat),.6),ve*.86);e+=kk*beat*ve*.55;}}
 }
 o=vec4(show(e)*a,a);}`;
/** What each kind of arm (`content/arms.ts`) wears between the shoulder and the hand. */
const WORN: Readonly<Record<string, number>> = { davit: 1, shyOne: 2, nightWatch: 3, backDoor: 4, redArm: 5, crane: 6 };
/** The shoulder: her own skin swollen over the joint. Places are in sizes of the hand: x along her outline, y out of her, 0 on it. Below, it has an edge; inside her it runs out into her skin. It is never wider than two to each side: her wounds open between the arms. */
const JOINT = 1.15;
const HUMP_V = `${SCREEN}
in vec2 at;uniform vec4 seat;/* where on her outline, pixels for one, unused */uniform vec2 out2;out vec2 p;void main(){p=vec2(at.x*6.-3.,at.y*5.8-4.4);vec2 t=vec2(out2.y,-out2.x);gl_Position=onto(seat.xy+(t*p.x+out2*p.y)*seat.z);}`;
const HUMP_F = `${NOISE}${LIGHT}${GROWN}
in vec2 p;out vec4 o;uniform sampler2D skin,relief;uniform vec4 seat;uniform vec2 out2,way;/* the way the arm goes, in the same two directions */uniform float seed,lit1,pull,now;uniform vec3 tint;const vec2 J=vec2(0.,-${JOINT});
uniform vec4 beside[2];/* the nearest swelling to each side: where, how large beside this one, its own number; size 0: none */uniform vec2 under1;/* 1: that one is drawn already, and this one runs out over it */
/* no two are alike: how wide, how high up her, how far it hangs, how thick */
vec4 own(float n){return vec4(.78+.26*fract(n*7.13),.74+.46*fract(n*13.7),.72+.50*fract(n*23.3),.70+.65*fract(n*31.7));}
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float rimOf(vec2 q,float n){float x=q.x;return .85*own(n).z*exp(-x*x*.75)*(.88+.24*grain(vec2(x*1.3+n*9.,2.)))-.07*x*x-q.y;}
float domeOf(vec2 q,float n){vec2 j=q-J;return own(n).w*exp(-dot(j,j)*.30);}
/* all three run into one another, as muscles do */
float edge(vec2 q){float e=rimOf(q,seed);for(int i=0;i<2;i++)if(beside[i].z>0.)e=smax(e,rimOf((q-beside[i].xy)/beside[i].z,beside[i].w)*beside[i].z,.70);return e;}
/* the cords of the muscle: they come up out of the arm nearly side by side, and deepen as she grows */
/* where they all meet they are smooth: the arm hides that place, but not while it swings */
float apart(vec2 j){return smoothstep(.15,1.,length(j-way*1.5));}
float fan(vec2 j){vec2 v=j-way*1.5;return atan(v.x*way.y-v.y*way.x,-dot(v,way));}
float cord(vec2 j){float f=fan(j)*1.7,w=grain(j*.9+seed*5.)*2.;return (sin(f*4.2+seed*9.+w)*mix(1.,.7,tone)+sin(f*9.7+seed*4.+w*1.7)*.3*tone)*apart(j);}
/* she holds it by tendons: they part at the joint, whichever way the arm goes, and run out one by one over her skin, each as far as it likes. How far inside one of them a place is, below 0 outside */
float held(vec2 j){vec2 h=vec2(j.x*1.12,j.y*mix(1.,1.75,smoothstep(.2,-.6,j.y))),v=h-vec2(0.,1.5);float R=length(v),f=atan(v.x,-v.y),n=f*2.5+seed*7.+.34*sin(R*1.9+seed*21.)+(grain(j*1.3+seed*5.)-.5)*.5,c=-9.;
 for(int i=-1;i<2;i++){float id=floor(n)+float(i),far=2.2+2.2*pow(hash(vec2(id,seed*91.)),1.6),wide=(R<far?mix(.92,.22,smoothstep(1.9,2.9,R))*sqrt(1.-pow(R/far,8.)):(far-R)*1.6)-1.2*smoothstep(1.8,2.5,abs(f));c=smax(c,(wide-abs(n-id-.5))*R/2.5,.20);}
 /* round the joint, and the way the arm goes, she is whole */
 return smax(c,1.12-length(j-way*clamp(dot(j,way),0.,1.6)),.5)-2.*smoothstep(2.3,2.95,abs(j.x));}
float hump(vec2 q){float e=edge(q),k=1.-clamp(e/1.25,0.,1.),dome=domeOf(q,seed);for(int i=0;i<2;i++)if(beside[i].z>0.)dome=smax(dome,domeOf((q-beside[i].xy)/beside[i].z,beside[i].w)*beside[i].z,.35);
 vec2 j=q-J;float r=length(j);return sqrt(max(0.,1.-k*k))*1.05+dome+cord(j)*(.05+.05*pull)*smoothstep(.6,1.5,r)+.40*sqrt(1.-pow(1.-clamp(held(j)/.42,0.,1.),2.))*smoothstep(3.4,1.6,length(j));}
void main(){float e=edge(p),in1=held(p-J),a=smoothstep(0.,2./seat.z,e)*smoothstep(0.,mix(.10,.42,smoothstep(1.2,2.4,length(p-J))),in1);
 /* each is drawn on its own side only; where two meet, the later one runs out over the earlier */
 float mine=1.;for(int i=0;i<2;i++)if(beside[i].z>0.){float side=length((p-beside[i].xy-J)*vec2(1.,.4))-length((p-J)*vec2(1.,.4))+(grain(p*2.3+seed*3.)-.5)*.5;mine*=under1[i]>.5?smoothstep(-.35,.45,side):smoothstep(-1.5,-.8,side);}a*=mine;
 /* its cords take hold of her one by one: a crisp edge, and a little of their own shade on her skin beyond it */
 float shade=mine*smoothstep(-.24,.04,in1)*.34*smoothstep(-.05,-.7,p.y);if(a+shade<.004)discard;
 float d=.07,h=hump(p);vec2 s=vec2(hump(p+vec2(d,0.))-h,hump(p+vec2(0.,d))-h)/d;vec2 j=p-J,side=vec2(way.y,-way.x);float al=dot(j,way)+(fbm(p*.6+seed)-.5)*.5,ac=dot(j,side)+(fbm(p*.6+seed*5.)-.5)*.5;
 vec2 q=vec2(abs(mod(al*.075+seed*3.,2.)-1.),.28+.46*abs(mod(ac*.62+.5,2.)-1.));vec4 c=texture(skin,q),u=texture(relief,q);vec3 n0=unpack(u);
 vec3 n=normalize(vec3(-s*.85+(way*n0.x+side*n0.y)*.60,1.));vec2 t=vec2(out2.y,-out2.x),m=t*n.x+out2*n.y;n=vec3(m.x,-m.y,n.z);
 float low=smoothstep(-1.4,.9,p.y);vec3 k=mix(vec3(.23,.16,.17),c.rgb,smoothstep(.3,.8,c.a))*mix(vec3(.98,.80,.86),tint,.25+.45*exp(-dot(j,j)*.12));k=grown(k,tone,vec2(al,ac)*.6)*(1.-(.50+.15*tone)*low)*mix(.38,1.,smoothstep(0.,.50,in1));
 vec3 l=lit(k,normalize(vec3(n0.xy*.6,n0.z)),n,.30*(1.-.7*gone(tone)),.8+.5*gone(tone),smoothstep(0.,.20,in1)*smoothstep(0.,.45,e));l+=lit1*k*mix(.25,.4,gone(tone));o=vec4(show(l)*a,a+(1.-a)*shade);}`;
const HAND_V = `${SCREEN}
in vec2 at;uniform vec4 seat;/* the wrist x, y, pixels for one picture, turn */uniform vec4 wrists;/* open x, y, shut x, y */uniform float shut,flip,grow;uniform vec2 curl;uniform float palmY;out vec2 a,b;out float reach;out vec2 loc;
void main(){vec2 l=vec2(at.x*1.5-.75,at.y*1.25-.12);loc=l;float f=clamp((l.y-palmY)/(.95-palmY),0.,1.);reach=f;
 /* the two pictures are drawn towards each other: the open fingers come in as the shut ones go out */
 vec2 lo=l,ls=l;float s=shut,t=1.-shut;lo.y=l.y;lo.y=palmY*min(1.,l.y/palmY)+max(0.,l.y-palmY)*(1.+.28*s*f);lo.x=l.x*(1.+.40*s*f);ls.y=palmY*min(1.,l.y/palmY)+max(0.,l.y-palmY)*(1.-.22*t*f);ls.x=l.x*(1.-.28*t*f);
 a=vec2(wrists.x+lo.x*flip,wrists.y-lo.y);b=vec2(wrists.z+ls.x*flip,wrists.w-ls.y);
 vec2 p=l;p.x+=curl.x*f*f*.5+curl.y*sin(f*3.)*.12;p*=grow;float c=cos(seat.w),z=sin(seat.w);p=vec2(c*p.x-z*p.y,z*p.x+c*p.y);gl_Position=onto(seat.xy+vec2(p.x,-p.y)*seat.z);}`;
const HAND_F = `${NOISE}${LIGHT}${GROWN}
in vec2 a,b;in float reach;in vec2 loc;out vec4 o;uniform sampler2D skinA,reliefA,skinB,reliefB;uniform vec4 seat;uniform sampler2D armSkin;uniform vec4 wrists;uniform float metal,palmY;uniform float shut,flip,tired,lit1,shadow,seed,now;uniform vec3 tint;uniform vec3 signs;/* chalk on it, a light in it, its palm towards us */
vec4 of(sampler2D t,vec2 p){vec2 i=step(vec2(0),p)*step(p,vec2(1));return texture(t,p)*i.x*i.y;}
void main(){float m=smoothstep(.28,.62,shut+(reach-.5)*.22+(grain(loc*22.)-.5)*.10);m=shut<=.01?0.:shut>=.99?1.:m;
 if(shadow>0.){vec2 ea=min(a,1.-a),eb=min(b,1.-b);float s=mix(textureLod(skinA,a,4.).a*smoothstep(0.,.07,min(ea.x,a.y)),textureLod(skinB,b,4.).a*smoothstep(0.,.07,min(eb.x,b.y)),m);s=smoothstep(.02,.75,s)*.6*smoothstep(.0,.14,loc.y);o=vec4(vec3(.004,.008,.012)*s,s);return;}
 vec4 ca=of(skinA,a),cb=of(skinB,b),c=mix(ca,cb,m);c.rgb=mix(ca.rgb*ca.a,cb.rgb*cb.a,m)/max(.001,mix(ca.a,cb.a,m));vec4 r=mix(texture(reliefA,a),texture(reliefB,b),m*cb.a/max(.001,c.a));
 float al=/* one outline gives way to the other quickly: both at once are ghosts of fingers */mix(ca.a,cb.a,smoothstep(.38,.62,m))*smoothstep(.0,.13,loc.y+(grain(vec2(loc.x*60.,3.))-.5)*.05);if(al<.01)discard;vec3 n0=unpack(r),n=n0;n.x*=flip;float ct=cos(seat.w),st=sin(seat.w);n.xy=vec2(ct*n.x-st*n.y,st*n.x+ct*n.y);
 vec4 wa=textureLod(skinA,vec2(wrists.x,wrists.y-.06),4.5);vec3 like=clamp(textureLod(armSkin,vec2(.5),6.).rgb/max(vec3(.02),wa.rgb),.3,1.8);
 if(metal>0.){float s=smoothstep(.05,-.05,loc.y-palmY*.62+(fbm(loc*vec2(16.,12.)+seed*7.)-.5)*.16)*smoothstep(.150,.110,abs(loc.x));vec3 band=texture(armSkin,vec2(fract(seed*3.+loc.y*1.05),.5+clamp(loc.x/.115,-1.,1.)*.45)).rgb;c.rgb=mix(c.rgb,band,s);like=mix(like,vec3(1),s);}
 float t=tone*.66*flesh(c.rgb);vec3 k=grown(c.rgb*tint*mix(like,vec3(1),smoothstep(.02,.55,loc.y)*.75),t,loc*4.);
 /* near its outline, 0 to 1: what is on the other side of the hand comes round there */
 float brim=signs.x+signs.y>0.?1.-smoothstep(.42,.97,mix(textureLod(skinA,a,4.).a,textureLod(skinB,b,4.).a,m)):0.,chalk=0.;
 if(signs.z>0.){/* its palm: the same outline without the sinews and nails, the pads and creases of a palm on it, and all of it white where there is chalk */
  vec2 q=vec2(loc.x*flip,loc.y-palmY)/.125;float in1=1.-smoothstep(1.25,1.75,length(q*vec2(1.,.92)));vec4 sa=textureLod(skinA,a,4.2),sb=textureLod(skinB,b,4.2),so=mix(sa,sb,m);vec3 flat_=grown(so.rgb/max(.3,so.a)*tint*vec3(1.08,.98,.94),t,loc*4.);
  float life=abs(length(q-vec2(-1.25,-.75))-1.35),head=abs(q.y-.12+.22*q.x),heart=abs(q.y-.62-.16*q.x*q.x),line=max(max(smoothstep(.13,.02,life)*step(q.y,.62)*step(-1.1,q.x),smoothstep(.11,.02,head)*smoothstep(-1.,-.7,q.x)*smoothstep(.9,.5,q.x)),smoothstep(.11,.02,heart)*smoothstep(-.55,-.2,q.x))*in1;
  float joint=smoothstep(.030,.006,abs(fract(reach*3.1+.12)-.5)*.32)*smoothstep(.30,.42,reach)*(1.-smoothstep(.93,1.,reach));line=max(line,joint*.75);
  float pads=exp(-dot(q-vec2(-.78,-.42),q-vec2(-.78,-.42))*2.2)+.8*exp(-dot(q-vec2(.72,-.38),q-vec2(.72,-.38))*2.4)+.55*exp(-pow((q.y-.98)*2.6,2.))*(.6+.4*cos(q.x*7.));
  k=mix(k,flat_*(.80+.32*pads*in1),.90);float up=pads*.55*in1+.9*sqrt(clamp(1.-brim,0.,1.)),steep=seat.z*.125*1.25;n0=vec3(0.,0.,1.);n=normalize(vec3(-dFdx(up)*steep,-dFdy(up)*steep,1.));
  float d=fbm(loc*vec2(26.,22.)+seed*40.),fine=grain(loc*240.+seed*9.);chalk=signs.x*(.10+.90*smoothstep(.40,.68,d+.16*(fine-.5)+.26*min(pads,1.)*in1+.16*(1.-in1)-.12*brim))*smoothstep(.02,.16,loc.y+.10*(d-.5))*(1.-.80*line)*(.76+.24*fine);
  k*=1.-.62*line;k=mix(k,vec3(.52,.515,.495),chalk*.88)*(1.-.35*brim*brim);}
 else if(signs.x>0.){/* it is on the palm: from behind, on the fingertips, along the edges, and where one hand has wiped the other */
  float d=fbm(loc*vec2(34.,24.)+seed*40.),fine=grain(loc*260.+seed*9.),wipe=smoothstep(.52,.70,fbm(vec2(loc.x*9.+loc.y*5.,loc.y*3.)+seed*13.))*smoothstep(.12,.24,loc.y)*.55;
  chalk=signs.x*clamp((brim*1.15*smoothstep(.05,.20,loc.y)+smoothstep(.52,.86,reach)*.75+wipe)*smoothstep(.26,.60,d+.16*(fine-.5)+.10*brim),0.,1.)*(.72+.28*fine);
  k=mix(k,vec3(.60,.595,.575)*(.55+.45*smoothstep(.0,.16,dot(c.rgb,vec3(.3,.55,.15)))),chalk*.88);}
 vec3 e=lit(k,n0,n,r.a*.6*(1.-.5*gone(t)),(1.+.6*gone(t))*(1.-.9*chalk),1.);e+=COLD*pow(1.-clamp(n.z,0.,1.),2.)*smoothstep(-.4,.8,n.y)*.22;e=steel(e,(1.-flesh(c.rgb))*.85);
 float gr=dot(e,vec3(.3,.55,.15));float skinny=smoothstep(.0,.03,gr)*smoothstep(-.06,.10,(c.r-c.b)/(dot(c.rgb,vec3(.33))+.01));e=mix(e,vec3(.62,.60,.585)*(mix(.25,.03,gone(t))+mix(1.25,1.,gone(t))*pow(clamp(gr,0.,1.),.55)),tired*.8*skinny);e+=lit1*(k*mix(.5,.7,gone(t))+COLD*.25*(1.-n.z));
 if(signs.y>0.){/* a small lamp deep in the hand: sinew stands dark before it, thin skin goes red */
  vec2 q=(loc-vec2(0.,palmY))/.125;float r2=dot(q,q),g=exp(-r2*.75),flesh1=.35+2.4*dot(c.rgb,vec3(.3,.55,.15));e+=signs.y*flesh1*(mix(vec3(1.,.17,.030),vec3(1.,.52,.17),g)*g*(.40+.55*r.a)+vec3(.75,.085,.012)*brim*exp(-r2*.16)*.42);}
 o=vec4(show(e)*al,al);}`;

/** What an arm remembers from one frame to the next, so that what follows the hand comes after it. */
type Memory = { c1x: number; c1y: number; c2x: number; c2y: number; v: Float32Array; turn: number; spin: number; last: number; shut: number; /** How far the light in it has come up. */ light: number; px: number; py: number; seen: number; go: number; wx: number; wy: number; /** Seconds its fingers have been at each shield. */ in: Map<string, number>; /** Its bones as they were drawn last, and how far their end lies under the hand. */ line: Float32Array; under: number };

export class Limbs {
  private readonly band: Band; private readonly arm: Program; private readonly hand: Program; private readonly hump: Program; private readonly ribbon: Grid; private readonly leaf: Grid;
  private readonly had = new Map<string, Memory>(); private readonly bone = new Float32Array(POINTS * 4); private drew = -1;
  private readonly gl: GL; private readonly pics: Pictures;
  constructor(gl: GL, pics: Pictures) {
    this.gl = gl; this.pics = pics; this.band = new Band(gl); this.arm = program(gl, ARM_V, ARM_F); this.hand = program(gl, HAND_V, HAND_F); this.hump = program(gl, HUMP_V, HUMP_F); this.ribbon = grid(gl, 96, 10); this.leaf = grid(gl, 22, 26);
  }
  /** Brings the pictures that will be wanted. */
  async ready(looks: readonly string[]): Promise<void> { await Promise.all([...new Set(looks.flatMap((l) => { const k = handOf(l); return [`hand/${k}-open`, `hand/${k}-shut`]; })), "hand/arm-pale"].filter((n) => pictures.includes(n)).map((n) => this.pics.get(n))); }
  forget(): void { this.had.clear(); this.pics.trim(24); }
  /** The middle of an arm so many pixels above its wrist, as it was drawn last; null for one that was not. */
  along(id: string, far: number): Spot | null {
    const m = this.had.get(id); if (m === undefined || m.seen !== this.drew) return null;
    const at = (i: number): Spot => ({ x: m.line[i * 4] as number, y: m.line[i * 4 + 1] as number }); let left = far + m.under;
    for (let i = POINTS - 1; i > 0; i--) { const a = at(i), b = at(i - 1), long = Math.hypot(b.x - a.x, b.y - a.y); if (long >= left) return { x: a.x + ((b.x - a.x) * left) / (long || 1), y: a.y + ((b.y - a.y) * left) / (long || 1) }; left -= long; }
    return at(0);
  }
  draw(arms: readonly Reach[], now: number, calm: boolean, w: number, h: number, round: readonly Shield[], shields: Shields): void { this.drew = now; arms.forEach((a, i) => this.shoulder(a, arms, i, now, calm, w, h)); const lies = new Map<string, Touch[]>(); for (const a of arms) this.one(a, now, calm, w, h, round, shields, lies);
    // A hand in a shield is seen through it.
    shields.draw(round.map((s) => ({ ...s, touches: [...s.touches, ...(lies.get(s.id) ?? [])] })), calm ? 3 : now, w, h);
    for (const [id, m] of this.had) if (now - m.seen > 4) this.had.delete(id); }

  /** The joint stands out of her where the arm leaves; the muscle over it runs the way the arm goes. */
  private shoulder(a: Reach, all: readonly Reach[], mine: number, now: number, calm: boolean, w: number, h: number): void {
    const { gl } = this, p = this.hump, skin = this.pics.now("hand/arm-pale"); if (skin === null || a.out === undefined) return;
    gl.useProgram(p.it); gl.uniform2f(p.at("field"), w, h); gl.uniform4f(p.at("seat"), a.root.x, a.root.y, a.size, 0); const ox = a.out.x, oy = a.out.y, m = this.had.get(a.id), jx = a.root.x - ox * JOINT * a.size, jy = a.root.y - oy * JOINT * a.size, gx = (m?.c1x ?? jx + ox) - jx, gy = (m?.c1y ?? jy + oy) - jy, l = Math.hypot(gx, gy) || 1;
    gl.uniform2f(p.at("out2"), ox, oy); gl.uniform2f(p.at("way"), (gx * oy - gy * ox) / l, (gx * ox + gy * oy) / l);
    gl.uniform1f(p.at("seed"), hashed(a.id)); gl.uniform1f(p.at("lit1"), a.lit); gl.uniform1f(p.at("tone"), a.tone ?? 0); gl.uniform1f(p.at("pull"), a.on === null ? 0 : 1); gl.uniform1f(p.at("now"), calm ? 0 : now); gl.uniform3f(p.at("tint"), 1.34, 1.08, 0.96);
    // The nearest to each side, seen from this one: along her outline, out of her, and how large.
    const beside = new Float32Array(8), under = [0, 0]; for (const [n, b] of all.entries()) if (n !== mine && b.out !== undefined) {
      const dx = (b.root.x - a.root.x) / a.size, dy = (b.root.y - a.root.y) / a.size, x = dx * oy - dy * ox, y = dx * ox + dy * oy, i = x < 0 ? 0 : 1, was = Math.abs(beside[i * 4] as number);
      if (Math.hypot(x, y) < 4.6 && ((beside[i * 4 + 2] as number) === 0 || Math.abs(x) < was)) { beside.set([x, y, b.size / a.size, hashed(b.id)], i * 4); under[i] = n < mine ? 1 : 0; }
    }
    gl.uniform4fv(p.at("beside[0]"), beside); gl.uniform2f(p.at("under1"), under[0] as number, under[1] as number);
    this.bind(p, "skin", 0, skin.skin); this.bind(p, "relief", 1, skin.relief); this.put(this.leaf);
  }
  private one(a: Reach, now: number, calm: boolean, w: number, h: number, round: readonly Shield[], shields: Shields, lies: Map<string, Touch[]>): void {
    const { gl, pics } = this, kind = handOf(a.looks), open = pics.now(`hand/${kind}-open`) ?? pics.now("hand/plain-open"), shutPic = pics.now(`hand/${kind}-shut`) ?? open, skin = pics.now("hand/arm-pale");
    if (open === null || shutPic === null || skin === null) return;
    const shape = sizeOf(`hand/${kind}-open`)?.hand ?? [0.5, 1, 0.08, 0.5, 0.6, 0.13], other = sizeOf(`hand/${kind}-shut`)?.hand ?? shape, g = (i: number): number => shape[i] as number;
    const seed = hashed(a.id), side = hashed(`${a.id}s`) > 0.45 ? 1 : -1, still = calm ? 0 : 1, palmR = clamp(g(5), 0.11, 0.17), px = a.size / palmR, palmUp = clamp(g(1) - g(4), 0.16, 0.6), wristR = clamp(g(2), 0.05, 0.12) * px;
    // Close by, it comes from deeper in her: between its root and the wrist there is always some arm.
    const o = a.out ?? { x: 0, y: 1 }, joint = { x: a.root.x - o.x * JOINT * a.size, y: a.root.y - o.y * JOINT * a.size };
    const near = Math.hypot(a.palm.x - joint.x, a.palm.y - joint.y) || 1, deep = Math.max(0, palmUp * px + a.size * 2.4 - near), root = { x: joint.x - ((a.palm.x - joint.x) / near) * deep, y: joint.y - ((a.palm.y - joint.y) / near) * deep };
    const dx = a.palm.x - root.x, dy = a.palm.y - root.y, far = Math.hypot(dx, dy) || 1, ux = dx / far, uy = dy / far;
    // In use it leaves her outwards, bows to one side, and comes to the palm from a little below. With nothing to do it hangs under her, the hand open and down.
    // A hand that sets off turns to where it goes before it gets there.
    let m = this.had.get(a.id); if (m !== undefined && !calm && now > m.last) { const dt = Math.min(now - m.last, 0.05), wx = (a.palm.x - m.px) / dt / a.size, wy = (a.palm.y - m.py) / dt / a.size, l = Math.hypot(wx, wy), off = clamp((l - 4) / 8), k = 1 - Math.exp(-dt * (off > m.go ? 40 : 5)); m.go += (off - m.go) * k; if (off > 0) { m.wx = wx / l; m.wy = wy / l; } }
    const quick = m === undefined || calm ? 0 : m.go, toX = m === undefined ? 0 : m.wx * quick * far * 2, toY = m === undefined ? 0 : m.wy * quick * far * 2, rest = a.on === null && a.lit < 0.5 ? clamp((dy - far * 0.25) / (far * 0.45 + 1)) * (1 - quick) : 0;
    const rootY = root.y;
    const slack = Math.min(Math.max(0, a.size * 11 - far) * 0.6 + far * 0.30, Math.max(0, far - palmUp * px) * 0.8), bow = (uy > 0 ? -side : side) * slack * (0.75 + 0.25 * Math.sin(now * 0.5 + seed * 9) * still);
    const grow = (1 - 0.06 * a.tired) * (1 - 0.17 * rest), reach = palmUp * px * grow, mix = (u: number, v: number): number => u + (v - u) * rest, lean = clamp(dx / far, -0.6, 0.6) * 0.5 + (seed - 0.5) * 0.22 + 0.05 * Math.sin(now * 0.6 + seed * 8) * still;
    const t1x = mix(root.x + ux * far * 0.24 - uy * bow * 1.25, root.x + side * a.size * 0.45), t1y = mix(root.y + uy * far * 0.24 + ux * bow * 1.25 - a.size * 0.8, rootY + (a.palm.y - rootY) * 0.40);
    const hx = a.on === null ? a.palm.x : a.on.x, hy = a.on === null ? a.palm.y : a.on.y, offX = hx - a.palm.x, offY = hy - a.palm.y;
    const up = Math.atan2(-(uy * far * 0.9 - ux * bow * 0.8 + offY * 2 + toY + a.limp * far * 0.9), ux * far * 0.9 + uy * bow * 0.8 + offX * 2 + toX) - Math.PI / 2, down = Math.PI + lean, aim = up + Math.atan2(Math.sin(down - up), Math.cos(down - up)) * rest + a.limp * side * 0.35;
    const t2x = a.palm.x + Math.sin(aim) * (reach + far * 0.24), t2y = a.palm.y + Math.cos(aim) * (reach + far * 0.24) + a.limp * a.size * 2;
    if (m === undefined || calm) { m = { c1x: t1x, c1y: t1y, c2x: t2x, c2y: t2y, v: new Float32Array(4), turn: aim, spin: 0, last: now, shut: a.shut, light: a.light ? 1 : 0, px: a.palm.x, py: a.palm.y, seen: now, go: 0, wx: 0, wy: 0, in: m?.in ?? new Map(), line: m?.line ?? new Float32Array(POINTS * 4), under: 0 }; this.had.set(a.id, m); }
    const dt = clamp(now - m.last, 0, 0.05); m.last = now; m.seen = now; m.light += ((a.light ? 1 : 0) - m.light) * (1 - Math.exp(-dt * 5));
    for (let left = dt; left > 1e-5; left -= 1 / 240) {
      const s = Math.min(left, 1 / 240), v = m.v, pull = (i: number, at: number, to: number, k: number, c: number): number => { v[i] = (v[i] as number) + s * ((to - at) * k - (v[i] as number) * c); return at + s * (v[i] as number); };
      m.c1x = pull(0, m.c1x, t1x, 70, 8.5); m.c1y = pull(1, m.c1y, t1y, 70, 8.5); m.c2x = pull(2, m.c2x, t2x, 150, 15); m.c2y = pull(3, m.c2y, t2y, 150, 15);
      const d = Math.atan2(Math.sin(aim - m.turn), Math.cos(aim - m.turn)); m.spin += s * (d * (130 + 420 * m.go) - m.spin * (13 + 21 * m.go)); m.turn += s * m.spin; m.shut += (a.shut - m.shut) * (1 - Math.exp(-s * 16));
    }
    // While it is under way the arm is drawn out straight behind the hand: a slack one would roll up at its root.
    const c1x = m.c1x + (root.x + ux * far * 0.36 - m.c1x) * quick, c1y = m.c1y + (rootY + uy * far * 0.36 - m.c1y) * quick;
    const vx = dt > 0 ? (a.palm.x - m.px) / dt : 0, vy = dt > 0 ? (a.palm.y - m.py) / dt : 0; m.px = a.palm.x; m.py = a.palm.y;
    const shake = a.tremble * still * a.size, jx = shake * 0.055 * (Math.sin(now * 71 + seed * 40) + Math.sin(now * 53 + seed * 17)), jy = shake * 0.055 * (Math.sin(now * 64 + seed * 23) + Math.sin(now * 47)), turn = m.turn + 0.035 * Math.sin(now * 0.8 + seed * 7) * still + shake * 0.0012 * Math.sin(now * 58);
    const sx = a.palm.x + jx + Math.sin(turn) * reach, sy = a.palm.y + jy + Math.cos(turn) * reach, ex = sx - Math.sin(turn) * 0.13 * px, ey = sy - Math.cos(turn) * 0.13 * px, bone = this.bone, pull = clamp((a.on === null ? 0.15 : 0.7) * (1 - a.limp) + a.tremble * 0.3);
    const wide = wristR * (1 - 0.18 * a.tired - 0.2 * a.limp), thick = 2.1; const run0 = far * 1.15; let run = 0, lx = root.x, ly = rootY;
    // The last stretch lies along the hand, so that arm and wrist are one thing.
    const w2x = ex + Math.sin(turn) * far * 0.2, w2y = ey + Math.cos(turn) * far * 0.2, soft = 0.5 * (1 - quick), k2x = w2x + (m.c2x - w2x) * soft, k2y = w2y + (m.c2y - w2y) * soft;
    for (let i = 0; i < POINTS; i++) {
      const u = i / (POINTS - 1), q = 1 - u, b0 = q * q * q, b1 = 3 * q * q * u, b2 = 3 * q * u * u, b3 = u * u * u, mid = Math.sin(Math.PI * u) * u;
      const lag = mid * still * (a.size * 0.30 * Math.sin(now * 1.15 - u * 5 + seed * 20) + a.size * 0.14 * Math.sin(now * 2.05 - u * 9 + seed * 5)) + shake * 0.05 * Math.sin(now * 61 - u * 14) * mid;
      const x = b0 * root.x + b1 * c1x + b2 * k2x + b3 * ex - uy * lag, y = b0 * rootY + b1 * c1y + b2 * k2y + b3 * ey + ux * lag;
      run += Math.hypot(x - lx, y - ly); lx = x; ly = y;
      const flare = 1 + 0.2 * Math.exp((-u * run0) / (a.size * 0.9)), taper = thick + (1 - thick) * Math.pow(u, 0.6), muscle = 1 + pull * (0.17 * Math.exp(-(((u - 0.72) / 0.12) ** 2)) + 0.13 * Math.exp(-(((u - 0.36) / 0.14) ** 2)) + 0.05 * Math.sin(now * 3.1 - u * 13)) - 0.05 * Math.sin(u * 9 + seed * 6);
      const r = wide * taper * (1 + (flare - 1) * (1 - u)) * (u > 0.97 ? 1 : muscle); bone.set([x, y, r, run / (wide * thick * 0.8)], i * 4);
    }
    m.line.set(bone); m.under = 0.13 * px;
    // Where it goes through a shield, that gives way before the fingers, lets them in, and closes round the wrist.
    const rings = this.rings(round, { x: a.palm.x + jx, y: a.palm.y + jy }, { x: -Math.sin(turn), y: -Math.cos(turn) }, a, seed, m.in, calm ? 9 : dt, lies); for (const r of rings) shields.ring(r, false, calm ? 3 : now, w, h);
    const tint = (p: Program): void => { gl.uniform3f(p.at("tint"), 1.34 * (1 - a.limp * 0.66), 1.08 * (1 - a.limp * 0.56), 0.96 * (1 - a.limp * 0.44)); };
    const p = this.arm; gl.useProgram(p.it); gl.uniform2f(p.at("field"), w, h); gl.uniform4fv(p.at("bone[0]"), bone); this.bind(p, "skin", 0, skin.skin); this.bind(p, "relief", 1, skin.relief);
    gl.uniform1f(p.at("tired"), a.tired); gl.uniform1f(p.at("lit1"), a.lit); gl.uniform1f(p.at("tone"), a.tone ?? 0); gl.uniform1f(p.at("seed"), seed); gl.uniform1f(p.at("pull"), pull); gl.uniform1f(p.at("now"), calm ? 0 : now); gl.uniform1f(p.at("root"), clamp((a.size * 1.3) / Math.max(1, run), 0.04, 0.26)); gl.uniform3f(p.at("ring"), (a.size * 1.15) / Math.max(1, run), (a.size * 2.05) / Math.max(1, run), a.metal ? 1 : 0); tint(p);
    const one = wide * thick * 0.8; gl.uniform4f(p.at("worn"), WORN[a.arm ?? ""] ?? 0, (a.size * (a.metal ? 2.95 : 2.7)) / one, one, (0.13 * px) / Math.max(1, run));
    const q = this.hand; const seat = (): void => {
      gl.useProgram(q.it); gl.uniform2f(q.at("field"), w, h); gl.uniform4f(q.at("seat"), sx, sy, px, turn); gl.uniform4f(q.at("wrists"), g(0), g(1), other[0] as number, other[1] as number);
      this.bind(q, "skinA", 0, open.skin); this.bind(q, "reliefA", 1, open.relief); this.bind(q, "skinB", 2, shutPic.skin); this.bind(q, "reliefB", 3, shutPic.relief); this.bind(q, "armSkin", 4, skin.skin);
      gl.uniform1f(q.at("metal"), a.metal ? 1 : 0); gl.uniform1f(q.at("shut"), clamp(Math.max(m.shut, 0.22 * rest, 0.28 * a.limp) + 0.025 * Math.sin(now * 1.3 + seed * 8) * still * (1 - m.shut))); gl.uniform1f(q.at("flip"), side); gl.uniform1f(q.at("grow"), grow); gl.uniform1f(q.at("palmY"), palmUp); gl.uniform1f(q.at("tired"), a.tired); gl.uniform1f(q.at("lit1"), a.lit); gl.uniform1f(q.at("tone"), a.tone ?? 0); gl.uniform1f(q.at("seed"), seed); gl.uniform1f(q.at("now"), now); gl.uniform3f(q.at("signs"), a.chalk ? 1 : 0, m.light < 0.01 ? 0 : m.light, a.palmOut ? 1 : 0); tint(q);
      const cross = clamp((vx * Math.cos(turn) - vy * Math.sin(turn)) / 900, -0.5, 0.5); gl.uniform2f(q.at("curl"), -cross * still + a.limp * 0.35 * side, still * 0.5 * Math.sin(now * 0.9 + seed * 5) * (1 - a.shut));
    };
    if (pace.grain) { gl.uniform1f(p.at("fat"), a.size * 0.16 + 3); this.put(this.ribbon); seat(); gl.uniform1f(q.at("shadow"), 1); this.put(this.leaf); }
    gl.useProgram(p.it); this.bind(p, "skin", 0, skin.skin); this.bind(p, "relief", 1, skin.relief); gl.uniform1f(p.at("fat"), 0); this.put(this.ribbon); seat(); gl.uniform1f(q.at("shadow"), 0); this.put(this.leaf);
    if (a.band) this.band.draw(w, h, [sx, sy, px, turn], clamp(g(2), 0.05, 0.12), grow, seed, 1 - a.limp * 0.55, a.lit);
    for (const r of rings) shields.ring(r, true, calm ? 3 : now, w, h);
  }
  /** From the root to the fingertips: where it leaves her own shield, and where it comes into the one its palm is in. One that it only passes before has nothing round it. */
  private rings(round: readonly Shield[], palm: Spot, up: Spot, a: Reach, seed: number, into: Map<string, number>, dt: number, lies: Map<string, Touch[]>): Ring[] {
    const { bone } = this, line: { x: number; y: number; r: number }[] = Array.from({ length: POINTS }, (_, i) => ({ x: bone[i * 4] as number, y: bone[i * 4 + 1] as number, r: bone[i * 4 + 2] as number })), beyond = (s: number): Spot => ({ x: palm.x + up.x * s * a.size, y: palm.y + up.y * s * a.size });
    for (const s of [-0.3, 0, 0.6, 1.2, 1.8, 2.4, 3]) line.push({ ...beyond(s), r: a.size * (s < 0 ? 0.8 : s > 1.2 ? 1.5 : 1.05) });
    return round.flatMap((s) => {
      const hers = s.whose === "ours", tip = beyond(3.3 - 0.4 * a.shut); if (s.out !== null || (!hers && (deepIn(s, tip) < 0 && deepIn(s, palm) < 0))) { into.delete(s.id); return []; }
      const since = Math.min(9, (into.get(s.id) ?? 0) + dt), let1 = clamp((since - 0.10) / 0.34), let2 = let1 * let1 * (3 - 2 * let1); if (!hers) { into.set(s.id, since); lies.set(s.id, [...(lies.get(s.id) ?? []), { at: palm, way: Math.atan2(up.y, up.x), size: a.size, hand: true, in: let2, hard: 0.35 + 0.65 * a.shut }]); }
      const deep = line.map((p) => deepIn(s, p) * (hers ? -1 : 1)), end = hers ? deep.findIndex((d) => d >= 0) : deep.findLastIndex((d) => d < 0) + 1, p = line[end], o = line[end - 1];
      if (p === undefined || o === undefined) return [];
      const t = -(deep[end - 1] as number) / ((deep[end] as number) - (deep[end - 1] as number) || 1), l = Math.hypot(p.x - o.x, p.y - o.y); if (l < 0.01) return [];
      return [{ x: o.x + (p.x - o.x) * t, y: o.y + (p.y - o.y) * t, wide: o.r + (p.r - o.r) * t, turn: Math.atan2(p.y - o.y, p.x - o.x), hard: hers ? 0 : a.shut, seed, whose: s.whose, alpha: s.alpha * (hers ? 0.35 : let2 * (1 - 0.4 * s.pressed)) }];
    });
  }
  private bind(p: Program, name: string, unit: number, t: Pic["skin"]): void { const { gl } = this; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.at(name), unit); }
  private put(g: Grid): void { const { gl } = this; gl.bindVertexArray(g.vao); gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_INT, 0); }
}
