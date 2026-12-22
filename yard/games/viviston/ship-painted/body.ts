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
 float e=formed(s);vec3 oa=outlineA(s),ob=outlineB(s);vec2 a=onHull(oa,q),b=onHull(ob,q),p=mix(a,b,e);vec3 o=mix(oa,ob,e);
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
float slit(vec2 p,vec4 w,out vec2 way,out float inside){
 vec2 d=p-w.xy;float a=.22+w.w*.0;d=vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));d.x+=.10*d.y*d.y/.05;
 float L=.012+.040*w.z,k=clamp(1.-pow(abs(d.y)/L,2.),0.,1.),W=(.0145*w.z*(1.-.86*w.w))*k*(1.+.25*grain(vec2(d.y*190.,w.x*50.)));
 float far=abs(d.x)-W;way=vec2(sign(d.x)*cos(a),-sign(d.x)*sin(a));inside=smoothstep(.0012,-.0012,far)*step(.001,k);return length(vec2(max(far,0.),max(abs(d.y)-L,0.)));}
void main(){
 vec2 ua=uvA,ub=uvB;vec2 way;float in0;float open=0.,lip=0.,pucker=0.;vec2 push=vec2(0);
 if(side>0.)for(int i=0;i<5;i++)if(wound[i].z>.004){float g=slit(rest.xy,wound[i],way,in0);float e=exp(-g*110.)*wound[i].z;push+=way*e*.010*(1.-wound[i].w*1.6);open=max(open,in0);lip=max(lip,exp(-g*g*42000.)*(1.-in0)*min(1.,wound[i].z*2.));
  float r=length(rest.xy-wound[i].xy);pucker+=wound[i].w*wound[i].z*exp(-r*46.)*sin(atan(rest.y-wound[i].y,rest.x-wound[i].x)*13.+3.*grain(rest.xy*90.));}
 ua-=vec2(push.x,-push.y*2.);ub-=vec2(push.x,-push.y*2.);
 float m=order(sq.x)*.5+.5*smoothstep(.18,.82,fbm(vec2(rest.x*17.,rest.y*21.))),g=gone*1.12-.06-m,t=smoothstep(-.022,.022,g);
 if(gone<=0.)t=0.;if(gone>=1.)t=1.;
 vec4 ca=texture(skinA,ua),cb=texture(skinB,ub),ra=texture(reliefA,ua),rb=texture(reliefB,ub),c=mix(ca,cb,t),r=mix(ra,rb,t);
 float edge=(gone>0.&&gone<1.)?exp(-g*g*900.):0.;
 float al=c.a;if(al<.01)discard;
 vec3 n0=unpack(r),n=n0;n.xy+=vec2(dFdx(g),dFdy(g))*edge*14.*n.z;n.xy+=push*90.*(1.-open)*vec2(1);n.y+=slope;n.x-=bent.y;
 n.x+=pucker*.5;n=normalize(n);
 float ct=cos(bent.x),st=sin(bent.x);n.xy=vec2(ct*n.x-st*n.y,st*n.x+ct*n.y);n=normalize(turn*n);
 vec3 k=c.rgb;k=mix(k,k*vec3(.72,.42,.46)+vec3(.035,.006,.012),edge*.75);
 if(side<0.){k*=vec3(.20,.26,.31);n.z=abs(n.z);vec3 f=k+COLD*pow(1.-clamp(n0.z,0.,1.),3.)*.10;f*=.75;o=vec4(show(f)*al,al);return;}
 float wet=.85+.5*edge+lip;vec3 e=lit(k,n0,n,r.a,wet,1.);
 /* a pulse goes along under the skin, in what the painter lit from inside */
 float hot=smoothstep(.02,.22,c.r-c.b*.92)*smoothstep(.10,.45,c.r),beat=pow(max(0.,sin((life.z-sq.x*.9)*6.283)),6.)+.6*pow(max(0.,sin((life.z-sq.x*.9)*6.283-1.1)),8.);
 e+=c.rgb*vec3(1.25,.72,.6)*hot*(beat*.95+.12);e+=c.rgb*r.a*vec3(.5,.55,.6)*beat*.22;
 if(lip+open>0.){e=mix(e,e*vec3(.55,.22,.26)+vec3(.05,.005,.012),clamp(lip*.8,0.,1.));e+=KEYC*lip*pow(max(0.,dot(n,normalize(KEY+vec3(0,0,1)))),40.)*.6;
  float deep=grain(rest.xy*vec2(420.,160.)+life.x*.25);vec3 inn=vec3(.045,.004,.012)+vec3(.55,.10,.10)*pow(deep,5.)*(.5+.5*beat)+vec3(.30,.75,.70)*pow(1.-abs(deep-.5)*2.,24.)*.35;e=mix(e,inn,open);al=max(al,open);}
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
