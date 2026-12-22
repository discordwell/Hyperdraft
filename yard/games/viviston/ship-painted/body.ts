// Her body: two of the five painted stages on one sheet, the later one eating its way along her; a near side and a far one; and the containers between.
import { LIGHT, NOISE } from "./light.ts";
import { WARP } from "./warp.ts";

/** How far the later stage has come at a place: the same rule for her shape (smooth) and for her skin (ragged). */
const EATEN = `
uniform float gone;uniform float flip;
float order(float s){return mix(s,1.-s,flip);}
float formed(float s){float o=order(s)*.5;return smoothstep(o-.06,o+.56,gone*1.12-.06);}
`;
export const BODY_V = `${WARP}${EATEN}
in vec2 at;uniform sampler2D reliefA,reliefB;uniform vec2 tops;uniform float side;
out vec2 uvA,uvB,sq,bent;out float slope;out vec3 rest;
void main(){
 float s=mix(-.02,1.02,at.x),v=at.y*2.-1.,q=abs(v)<.5?v*2.:sign(v)*(1.+(abs(v)-.5)*2.6);
 float e=formed(s);vec3 oa=outlineA(s),ob=outlineB(s);float keep=mix(.30,1.,smoothstep(.76,.88,s)),sa=mix(1.,keep,smoothstep(.0,.55,e)),sb=mix(keep,1.,smoothstep(.45,1.,e)),qo=max(abs(q)-1.,0.);
 float qa=abs(q)>1.?sign(q)*(1.+qo/sa):q,qb=abs(q)>1.?sign(q)*(1.+qo/sb):q;vec2 a=onHull(oa,qa),b=onHull(ob,qb),p=mix(onHull(oa,q),onHull(ob,q),e);vec3 o=mix(oa,ob,e);
 uvA=inPicture(a);uvB=inPicture(b);sq=vec2(s,q);
 float z=mix(textureLod(reliefA,uvA,1.).b*tops.x,textureLod(reliefB,uvB,1.).b*tops.y,e);
 float d=max(abs(q)-1.,0.)*FIN+max(s-.86,0.)*.5,t=life.x;
 float ph=t*1.7-d*16.-s*19.,w=d*(.20*sin(ph)+.07*sin(ph*1.83+s*31.));slope=d*(.20*16.*cos(ph))*-.8*sign(q);
 rest=vec3(p.x-d*.05*(1.+sin(t*.7-d*9.-s*6.)),p.y+d*.035*sin(t*.83-s*8.-d*7.),z*side+w);
 gl_Position=seen(live(rest,s,(o.y+o.z)*.5,bent));
}`;
export const BODY_F = `${NOISE}${LIGHT}${EATEN}
in vec2 uvA,uvB,sq,bent;in float slope;in vec3 rest;out vec4 o;
uniform sampler2D skinA,skinB,reliefA,reliefB;uniform float side;uniform mat3 turn;uniform vec4 life;uniform vec4 flash;uniform float pale;
uniform vec4 wound[5];/* x, y at rest, how open, how held */
float slit(vec2 p,vec4 w,out vec2 way,out float inside,out vec2 at){
 vec2 d=p-w.xy;const float A=.30;d=vec2(d.x*cos(A)-d.y*sin(A),d.x*sin(A)+d.y*cos(A));d.x+=1.6*d.y*d.y+.0011*sin(d.y*210.+w.x*40.);
 float L=.010+.036*w.z,k=max(0.,1.-pow(abs(d.y)/L,2.)),W=max(.0002,.0115*w.z*(1.-.90*w.w)*k*(.82+.18*sin(d.y*95.+w.x*70.)));
 float far=abs(d.x)-W;way=vec2(sign(d.x)*cos(A),-sign(d.x)*sin(A));at=vec2(d.x/W,d.y/L);inside=smoothstep(.0011,-.0009,far)*smoothstep(0.,.05,k)*smoothstep(.0,.0016,W);return length(vec2(max(far,0.),max(abs(d.y)-L,0.)));}
void main(){
 vec2 ua=uvA,ub=uvB;vec2 way;float in0;float open=0.,lip=0.,pucker=0.,sore=0.;vec2 push=vec2(0),deepAt=vec2(0),at0;
 if(side>0.)for(int i=0;i<5;i++)if(wound[i].z>.004){float g=slit(rest.xy,wound[i],way,in0,at0);float e=exp(-g*95.)*wound[i].z;push+=way*e*.0085*(1.-wound[i].w*1.7);if(in0>open){open=in0;deepAt=at0;}lip=max(lip,exp(-g*g*90000.)*(1.-in0)*min(1.,wound[i].z*2.));sore=max(sore,exp(-g*60.)*min(1.,wound[i].z*1.5));
  float r=length(rest.xy-wound[i].xy);pucker+=wound[i].w*wound[i].z*exp(-r*46.)*sin(atan(rest.y-wound[i].y,rest.x-wound[i].x)*13.+3.*grain(rest.xy*90.));}
 ua-=vec2(push.x,-push.y*2.);ub-=vec2(push.x,-push.y*2.);
 float off=smoothstep(1.,1.25,abs(sq.y))*(1.-smoothstep(.76,.88,sq.x)),m=order(sq.x)*.5+.5*mix(smoothstep(.18,.82,fbm(vec2(rest.x*17.,rest.y*21.))),.5,off*.85),g=gone*1.12-.06-m,t=smoothstep(-.022,.022,g);
 if(gone<=0.)t=0.;if(gone>=1.)t=1.;
 vec2 ia=step(vec2(0),ua)*step(ua,vec2(1)),ib=step(vec2(0),ub)*step(ub,vec2(1));vec4 ca=texture(skinA,ua),cb=texture(skinB,ub);ca.a*=ia.x*ia.y;cb.a*=ib.x*ib.y;vec4 ra=texture(reliefA,ua),rb=texture(reliefB,ub),c=mix(ca,cb,t),r=mix(ra,rb,t);
 float edge=(gone>0.&&gone<1.)?exp(-g*g*900.):0.;
 float al=c.a;if(al<.01)discard;
 vec3 n0=unpack(r),n=n0;n.xy+=vec2(dFdx(g),dFdy(g))*edge*14.*n.z;n.xy+=push*90.*(1.-open)*vec2(1);n.y+=slope;n.x-=bent.y;
 n.x+=pucker*.5;n=normalize(n);
 float ct=cos(bent.x),st=sin(bent.x);n.xy=vec2(ct*n.x-st*n.y,st*n.x+ct*n.y);n=normalize(turn*n);
 vec3 k=c.rgb;k=mix(k,k*vec3(.80,.62,.66)+vec3(.012,.003,.006),edge*.6);
 if(side<0.){k*=vec3(.20,.26,.31);n.z=abs(n.z);vec3 f=k+COLD*pow(1.-clamp(n0.z,0.,1.),3.)*.10;f*=.75;o=vec4(show(f)*al,al);return;}
 float wet=.85+.5*edge+lip;vec3 e=lit(k,n0,n,r.a,wet,1.);
 /* a pulse goes along under the skin, in what the painter lit from inside */
 float hot=smoothstep(.02,.22,c.r-c.b*.92)*smoothstep(.10,.45,c.r),beat=pow(max(0.,sin((life.z-sq.x*.9)*6.283)),6.)+.6*pow(max(0.,sin((life.z-sq.x*.9)*6.283-1.1)),8.);
 e+=c.rgb*vec3(1.25,.72,.6)*hot*(beat*.95+.12);e+=c.rgb*r.a*vec3(.5,.55,.6)*beat*.22;
 if(sore+open>0.){e=mix(e,e*vec3(.74,.46,.50),sore*.75);e=mix(e,e*vec3(.6,.3,.34)+vec3(.02,.002,.005),lip*.8);e+=KEYC*pow(max(0.,dot(normalize(n+vec3(push*60.,0.)),normalize(KEY+vec3(0,0,1)))),60.)*sore*.5;
  /* inside: dark, one wall of it catching the light, wet, and something shining far in */
  float wall=smoothstep(.15,1.,deepAt.x),fold=grain(vec2(deepAt.x*2.2,deepAt.y*16.)+3.);vec3 inn=vec3(.010,.002,.005)+vec3(.17,.028,.040)*wall*(.35+.65*fold)+KEYC*pow(fold,14.)*wall*.9;
  inn+=vec3(.85,.40,.30)*exp(-pow(deepAt.x+.25,2.)*16.)*exp(-deepAt.y*deepAt.y*7.)*(.015+.09*beat);e=mix(e,inn,open);al=max(al,open);}
 e+=flash.a*exp(-dot(rest.xy-flash.xy,rest.xy-flash.xy)*flash.z)*vec3(1.,.72,.62)*(.25+c.rgb*3.);
 e=mix(e,vec3(dot(e,vec3(.33)))*vec3(1.05,1.06,1.1),pale);
 o=vec4(show(e)*al,al);
}`;

export const BOX_V = `${WARP}
in vec2 at;uniform vec4 box;/* middle x, y, half w, half h */uniform vec2 deep;/* front, back */uniform float face;uniform float where;uniform float mid;uniform float rock;
out vec2 uv;out vec2 rest;out vec3 n;
void main(){vec2 c=at*2.-1.;vec3 p;if(face<.5){p=vec3(c.x*box.z,c.y*box.w,deep.x);n=vec3(0,0,1);uv=vec2(at.x,1.-at.y);}
 else if(face<1.5){p=vec3(c.x*box.z,box.w,mix(deep.x,deep.y,at.y));n=vec3(0,1,0);uv=vec2(at.x,.02+.05*at.y);}
 else if(face<2.5){p=vec3(c.x*box.z,-box.w,mix(deep.x,deep.y,at.y));n=vec3(0,-1,0);uv=vec2(at.x,.98-.05*at.y);}
 else{float d=face<3.5?-1.:1.;p=vec3(d*box.z,c.y*box.w,mix(deep.x,deep.y,at.x));n=vec3(d,0,0);uv=vec2(.5+d*.47+at.x*.4*-d,1.-at.y);}
 vec2 b;float ro=rock;p.xy=vec2(p.x-ro*p.y,p.y+ro*p.x);rest=box.xy+p.xy;vec3 w=live(vec3(box.x,box.y+p.y,p.z),where,mid,b);w.x+=p.x;w.y+=b.x*p.x;w.z+=b.y*p.x;n=turn*n;gl_Position=seen(w);}`;
export const BOX_F = `${NOISE}${LIGHT}
in vec2 uv;in vec2 rest;in vec3 n;out vec4 o;uniform sampler2D skin,relief,over;uniform vec2 shift;uniform float face;uniform float lit1;uniform float gonebox;
void main(){vec4 c=texture(skin,uv),r=texture(relief,uv);vec3 n0=face<.5?unpack(r):vec3(0,0,1);
 vec2 q=vec2(rest.x+.5,.5-rest.y*2.)+shift;
 float shade=0.;for(int i=0;i<4;i++){float f=.35+.35*float(i);shade+=textureLod(over,q+vec2(-.014,-.026)*f,3.2).a;}shade/=4.;
 float near=textureLod(over,q,4.4).a;
 vec3 k=c.rgb*(face<.5?1.:.5);vec3 e=k*(.38+.62*max(dot(face<.5?normalize(n+vec3(n0.xy*.8,0)):n,KEY),0.))*1.45;
 e*=(1.-.72*shade)*(1.-.42*near);e+=KEYC*pow(max(0.,dot(normalize(n+vec3(n0.xy*.5,0)),normalize(KEY+vec3(0,0,1)))),24.)*.05*(1.-shade);
 vec2 b=min(uv,1.-uv);if(face<.5)e*=.55+.45*smoothstep(0.,.05,min(b.x,b.y));
 e+=lit1*c.rgb*.9;float a=(face<.5?mix(1.,c.a,smoothstep(.3,.0,min(b.x,b.y))):1.)*(1.-gonebox);o=vec4(show(e)*a,a);}`;

/** Light that drips from her wounds: slow beads that swell at the lip, let go and trail down through the water. */
export const DROP_V = `${NOISE}${WARP}
in vec2 at;uniform vec4 wound[5];uniform vec4 seat[5];/* s, the middle of her there, depth */out vec2 uv;out float glow;
void main(){int w=gl_InstanceID/7,k=gl_InstanceID-w*7;vec4 o=wound[w];float id=float(gl_InstanceID)*7.31,sp=.16+.07*hash(vec2(id,1.)),p=fract(life.x*sp+hash(vec2(id,2.))),n=floor(life.x*sp+hash(vec2(id,2.)));
 float hang=.22,f=max(0.,p-hang)/(1.-hang),leak=o.z*(1.-o.w);uv=at*2.-1.;float side=hash(vec2(id,n))-.5,L=.010+.036*o.z;
 vec2 q=o.xy+vec2(side*.010-.25*-L*.9,-L*(.35+.6*hash(vec2(id,n+9.))));q.y-=.13*f*f+.02*f;q.x-=.03*f*f+.004*sin(f*9.+id);
 float r=(.0011+.0012*hash(vec2(id,n+3.)))*(p<hang?p/hang:1.-.55*f)*sqrt(leak);glow=(p<hang?p/hang:1.-f)*step(.02,leak);
 vec2 b;vec3 c=live(vec3(q,seat[w].z+.012),seat[w].x,seat[w].y,b);c.xy+=uv*vec2(r*4.,r*4.*(1.+1.6*f))+vec2(0.,uv.y>0.?r*7.*f:0.);gl_Position=seen(c);}`;
export const DROP_F = `in vec2 uv;in float glow;out vec4 o;void main(){float d=length(uv),c=smoothstep(.34,.16,d),h=pow(max(0.,1.-d),2.2);vec3 k=vec3(1.,.80,.66)*c+vec3(.85,.42,.34)*h*.55;o=vec4(k*glow,c*glow*.8);}`;
