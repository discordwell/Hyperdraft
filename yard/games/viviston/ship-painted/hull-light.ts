// How a ship of the others is drawn from its picture. The page's numbers come in as they are in hulls.ts; places on a ship are in shares of its larger half, y up. The sun stands at the upper left
// and stays there, a weak cold light comes from below, and what is hot shines by itself, in the light of the people whose ship it is.

/** Noise out of the small picture (grit.ts): x how far from the edge of its cell, y the cell's number, z and w two clouds. */
const COMMON = `
uniform vec4 pose;/* roll, yaw, pitch, depth in pixels */uniform float hurt,seed,now;uniform sampler2D relief,grit;
uniform vec4 tear;/* the way across it x, y, where, which half: 0 whole */uniform float rag;/* of that half only what lies on this side: 0 all of it */
uniform vec4 palm[4];/* x, y, how hard */
`;
export const HULL_V = `${COMMON}
in vec2 at;
uniform vec2 field;uniform vec4 seat;/* middle x, y, half width, half height in pixels */uniform vec2 heart;uniform float shake,soft;
out vec2 uv,flat1;out vec3 dent;
void main(){vec2 q=at*2.-1.,px=seat.zw;float R=max(px.x,px.y);uv=vec2(at.x,1.-at.y);vec2 l=q*px,u=l/R;flat1=u;dent=vec3(0);
 float z=textureLod(relief,uv,3.).b*pose.w;
 for(int i=0;i<4;i++){vec2 d=u-palm[i].xy;float g=palm[i].z*exp(-dot(d,d)*7.);l-=palm[i].xy*g*.15*soft*R;z-=g*.16*soft*R;dent.xy+=d*g*2.4;dent.z=max(dent.z,g);}
 l+=shake*R*.024*vec2(sin(now*90.+u.y*9.),cos(now*83.+u.x*7.));l-=heart*R;
 l+=z*pose.yz;l.x*=1.-pose.y*pose.y*.5;l.y*=1.-pose.z*pose.z*.5;float c=cos(pose.x),s=sin(pose.x);l=vec2(c*l.x-s*l.y,s*l.x+c*l.y);
 vec2 p=seat.xy+vec2(l.x,-l.y);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;

const HEAD = `${COMMON}
in vec2 uv,flat1;in vec3 dent;out vec4 o;uniform sampler2D skin;uniform vec2 span;/* from shares of its half to shares of the picture */
uniform float lit1,alpha,caught,hot;/* it was struck or broke just now, 1 falling */uniform vec3 calmAt;/* the number: x, y, how wide */
uniform vec4 gun;/* x, y, how near it is to firing, seconds since it has */uniform vec2 way;/* the way it fires */
uniform float how;/* how far on it is with what it does: less than 0, that shows in nothing */uniform vec4 mark[12];/* x, y, radius, how far lit */uniform int marks;uniform float glows;uniform vec3 fire;/* its people's light */
const vec3 SUN=normalize(vec3(-.58,.60,.55)),COLD=vec3(.36,.50,.66);
vec4 g4(vec2 p){return texture(grit,p);}
/* the number of the cell a place is in: whole, with nothing between two cells */float cell(vec2 p){return texelFetch(grit,ivec2(fract(p)*256.),0).y;}
vec2 to(vec2 p){return vec2(p.x,-p.y)*span+.5;}
vec4 seen(sampler2D s,vec2 u){vec2 i=step(vec2(0),u)*step(u,vec2(1));return texture(s,u,-.5)*i.x*i.y;}
float palms(vec2 p,float tight){float f=0.;for(int i=0;i<4;i++){vec2 d=p-palm[i].xy;f=max(f,palm[i].z*exp(-dot(d,d)*tight));}return f;}
`;
/** The light on it, once it is said what is there: `c` the colour, `n0` the shape, `own` the share that shines by itself, `heat` how hot that is. */
const TAIL = `
 vec3 n=n0;n.xy+=turnBy;n.xy+=vec2(pose.y,pose.z)*.9;float cs=cos(pose.x),sn=sin(pose.x);n.xy=vec2(cs*n.x-sn*n.y,sn*n.x+cs*n.y);n=normalize(n);
 float d0=.36+.64*max(dot(n0,SUN),0.),d1=.36+.64*max(dot(n,SUN),0.),edge=pow(1.-clamp(n.z,0.,1.),2.);vec3 h=normalize(SUN+vec3(0,0,1));
 vec3 e=c*(1.-own*.8)*clamp(d1/d0,.4,2.1)*1.15;
 e+=vec3(1.,.97,.92)*(edge*max(dot(n.xy,vec2(-.7,.7)),0.)*.6+pow(max(dot(n,h),0.),40.)*.40*(.3+dot(c,vec3(1.2))));
 e+=COLD*(edge*(.10+.75*max(-n.y,0.))*.6+.003);
 e+=add;
 float breath=.86+.14*sin(now*1.1+seed*20.)+.05*sin(now*2.7+seed*50.);
 const vec3 GREY=vec3(.3,.55,.15);float grain=clamp(dot(texture(skin,uv).rgb,GREY)/(dot(textureLod(skin,uv,3.).rgb,GREY)+.004),.2,1.45);/* what glows keeps its lines */
 halo*=halo;e+=glow(heat*breath*mix(1.,grain,.75))*own*mix(1.,grain,.5)+glow(heat*breath*.5)*halo;
 float q=calmAt.z>0.?exp(-dot((flat1-calmAt.xy)*vec2(1.,1.5),(flat1-calmAt.xy)*vec2(1.,1.5))/(calmAt.z*calmAt.z)):0.;vec3 even=textureLod(skin,uv,4.5).rgb*.5+vec3(.006,.008,.012);e=mix(e,min(e,even*1.1),q*.8);
 e+=lit1*(c*.5+vec3(.40,.55,.66)*(edge*.8+.05));e=mix(e,e*vec3(1.05,.88,.86),caught*.25);
 e=clamp(e,0.,1.);e=mix(12.92*e,1.055*pow(max(e,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),e));
 vec3 b=glow(heat*breath*.5)*halo*(1.-a)*alpha;b=sqrt(clamp(b,0.,1.));/* the light it throws beside itself hides nothing */
 a*=alpha;if(a+max(b.r,max(b.g,b.b))<.004)discard;o=vec4(e*a+b,a);}`;
/** Plate, whoever built it: blows tear bites out of it, it creases under her palms, and where it has just torn it glows for a while. */
export const HULL_F = `${HEAD}
vec3 glow(float x){x=clamp(x,0.,2.1);return fire*x+vec3(1.,.90,.76)*pow(max(x-.8,0.),1.5)*.6;}
void main(){vec2 p=flat1;vec4 k=g4(p*.31+seed),k2=g4(p*1.3+seed*3.);vec4 c4=seen(skin,uv),r=seen(relief,uv);vec3 c=c4.rgb;float a=c4.a;
 vec2 e2=r.xy*2.-1.;vec3 n0=normalize(vec3(e2,sqrt(max(.03,1.-dot(e2,e2)))));vec2 f=k2.zw-.5,crease=vec2(abs(fract(dot(p,vec2(7.3,3.1))+f.x)-.5),abs(fract(dot(p,vec2(-2.7,8.1))+f.y)-.5))-.25;
 vec2 turnBy=dent.xy*1.5+crease*dent.z*2.2;c*=1.-dent.z*.35;float own=r.a*glows*(1.-.8*caught)*(1.-.7*hurt),heat=.7+.25*gun.z,halo=textureLod(relief,uv,4.6).a*glows*.6;vec3 add=vec3(0);
 /* what blows took off its edge, in bites */
 float bite=k.z*.6+k2.w*.4+r.b*.55,gone=smoothstep(.30,1.,hurt)*.52,lip=smoothstep(gone+.09,gone+.012,bite)*step(.001,gone);a*=smoothstep(gone-.015,gone+.015,bite);c*=1.-lip*.6;own=max(own,lip*hot*k2.w);heat=mix(heat,1.5*hot,lip);
 if(tear.w!=0.){float b=dot(p,vec2(-tear.y,tear.x)),t=(dot(p,tear.xy)-tear.z+.075*(abs(fract(b*4.7+tear.z*9.)*2.-1.)-.5)+.05*(k2.z-.5)+.012*sin(b*61.+k2.w*9.))*tear.w;a*=smoothstep(-.004,.006,t);
  float rip=exp(-max(t,0.)*30.);c*=1.-rip*.7;own=max(own,rip*hot*(.4+.9*k2.w));heat=mix(heat,1.8*hot,rip);}
 if(rag!=0.){float b=(dot(p,vec2(-tear.y,tear.x))+.07*sin(p.x*5.+seed*9.)+.05*(k2.w-.5))*rag;a*=smoothstep(-.003,.004,b);own=max(own,(1.-smoothstep(0.,.05,b))*hot);}
 if(a<.01)discard;
 /* about to fire, the place it comes from is lit from inside */
 {vec2 d=p-gun.xy;float g=dot(d,d),ready=max(gun.z,max(how,0.)*.6),shot=gun.w<0.?0.:exp(-gun.w*3.);own=max(own,exp(-g*150.)*(ready*.8+shot));heat=mix(heat,.8+.5*ready+.6*shot,exp(-g*60.));add+=fire*exp(-g*26.)*(ready*.10+shot*.25);}
 for(int i=0;i<marks;i++){vec2 d=(p-mark[i].xy)/mark[i].z;float m=1.-smoothstep(.75,1.,length(d));own=mix(own,mark[i].w*(1.-.5*dot(d,d)),m);heat=mix(heat,.35+mark[i].w,m);c*=1.-m*.5*(1.-mark[i].w);}
${TAIL}`;
