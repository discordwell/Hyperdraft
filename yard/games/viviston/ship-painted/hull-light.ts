// How a ship of the others is drawn from its picture: one program for each people, for each people's things hold, tear and glow in their own way (WORLD.md). The page's numbers come in as they are
// in hulls.ts; places on a ship are in shares of its larger half, y up. The sun stands at the upper left and stays there, a weak cold light comes from below, and what is hot shines by itself.

export type People = "drawn" | "poured" | "still" | "hollow";

/** Noise out of the small picture (grit.ts): x how far from the edge of its cell, y the cell's number, z and w two clouds. */
const COMMON = `
uniform vec4 pose;/* roll, yaw, pitch, depth in pixels */uniform float hurt,seed,now;uniform sampler2D relief,grit;
uniform vec4 tear;/* the way across it x, y, where, which half: 0 whole */uniform float rag;/* of that half only what lies on this side: 0 all of it */
uniform vec4 palm[4];/* x, y, how hard */
`;
export const HULL_V = `${COMMON}
in vec2 at;in vec3 piece;/* the middle of the leaf it belongs to, and the leaf's own number: 0 it belongs to none */
uniform vec2 field;uniform vec4 seat;/* middle x, y, half width, half height in pixels */uniform vec2 heart;uniform float shake,soft,apart;/* seconds since its leaves flew apart */
out vec2 uv,flat1;out vec3 dent;out float glint;
void main(){vec2 q=at*2.-1.,px=seat.zw;float R=max(px.x,px.y);uv=vec2(at.x,1.-at.y);vec2 l=q*px,u=l/R;flat1=u;dent=vec3(0);glint=0.;
 float z=textureLod(relief,uv,3.).b*pose.w;
 for(int i=0;i<4;i++){vec2 d=u-palm[i].xy;float g=palm[i].z*exp(-dot(d,d)*7.);l-=palm[i].xy*g*.15*soft*R;z-=g*.16*soft*R;dent.xy+=d*g*2.4;dent.z=max(dent.z,g);}
 if(piece.z>0.){/* a leaf turns over and flies */vec2 c=(piece.xy*2.-1.)*px,e=vec2(cos(piece.z*40.),sin(piece.z*40.)),d=l-c,v=normalize(c+vec2(.01,.02)*R)*(.3+.9*fract(piece.z*7.3));float a=(fract(piece.z*13.7)-.5)*4.4*apart,b=(.8+3.4*fract(piece.z*5.1))*apart,s=cos(b);
  d-=e*dot(d,e)*(1.-s);d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;l=c+d+v*R*.62*(1.-exp(-apart*1.5));glint=pow(abs(sin(b*1.7+piece.z*9.)),12.);}
 l+=shake*R*.024*vec2(sin(now*90.+u.y*9.),cos(now*83.+u.x*7.));l-=heart*R;
 l+=z*pose.yz;l.x*=1.-pose.y*pose.y*.5;l.y*=1.-pose.z*pose.z*.5;float c=cos(pose.x),s=sin(pose.x);l=vec2(c*l.x-s*l.y,s*l.x+c*l.y);
 vec2 p=seat.xy+vec2(l.x,-l.y);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;

const HEAD = `${COMMON}
in vec2 uv,flat1;in vec3 dent;in float glint;out vec4 o;uniform sampler2D skin;uniform vec2 span;/* from shares of its half to shares of the picture */
uniform float lit1,alpha,caught,hot;/* it was struck or broke just now, 1 falling */uniform vec3 calmAt;/* the number: x, y, how wide */
uniform vec4 gun;/* x, y, how near it is to firing, seconds since it has */uniform vec2 way;/* the way it fires */
uniform float how;/* how far on it is with what it does: less than 0, that shows in nothing */uniform int trick;uniform vec4 mark[12];/* x, y, radius, how far lit */uniform int marks;
uniform vec4 chip;/* the slab that is off: x, y, radius; w 0: this is the ship, 1: this is the slab */
const vec3 SUN=normalize(vec3(-.58,.60,.55)),COLD=vec3(.36,.50,.66);
vec4 g4(vec2 p){return texture(grit,p);}
/* the number of the cell a place is in: whole, with nothing between two cells */float cell(vec2 p){return texelFetch(grit,ivec2(fract(p)*256.),0).y;}
vec2 to(vec2 p){return vec2(p.x,-p.y)*span+.5;}
vec4 seen(sampler2D s,vec2 u){vec2 i=step(vec2(0),u)*step(u,vec2(1));return texture(s,u,-.5)*i.x*i.y;}
vec4 laid(sampler2D s,vec2 u,vec2 dx,vec2 dy){vec2 i=step(vec2(0),u)*step(u,vec2(1));return textureGrad(s,u,dx,dy)*i.x*i.y;}
float palms(vec2 p,float tight){float f=0.;for(int i=0;i<4;i++){vec2 d=p-palm[i].xy;f=max(f,palm[i].z*exp(-dot(d,d)*tight));}return f;}
`;
/** What every people has in common once its own part has said what is there: `c` the colour, `n0` the shape, `own` the share that shines by itself, `heat` how hot that is. */
const TAIL = `
 vec3 n=n0;n.xy+=turnBy;n.xy+=vec2(pose.y,pose.z)*.9;float cs=cos(pose.x),sn=sin(pose.x);n.xy=vec2(cs*n.x-sn*n.y,sn*n.x+cs*n.y);n=normalize(n);
 float d0=.36+.64*max(dot(n0,SUN),0.),d1=.36+.64*max(dot(n,SUN),0.),edge=pow(1.-clamp(n.z,0.,1.),2.);vec3 h=normalize(SUN+vec3(0,0,1));
 vec3 e=c*(1.-own*.8)*clamp(d1/d0,.4,2.1)*LIFT;
 e+=vec3(1.,.97,.92)*(edge*max(dot(n.xy,vec2(-.7,.7)),0.)*EDGE+pow(max(dot(n,h),0.),WET.y)*WET.x*(.3+dot(c,vec3(1.2))));
 e+=COLD*(edge*(.10+.75*max(-n.y,0.))*EDGE+.003);
 e+=add;
 float breath=.86+.14*sin(now*1.1+seed*20.)+.05*sin(now*2.7+seed*50.);
 const vec3 GREY=vec3(.3,.55,.15);float grain=clamp(dot(texture(skin,uv).rgb,GREY)/(dot(textureLod(skin,uv,3.).rgb,GREY)+.004),.2,1.45);/* what glows keeps its lines */
 halo*=halo;e+=glow(heat*breath*mix(1.,grain,.75))*own*mix(1.,grain,.5)+glow(heat*breath*.5)*halo;
 e+=vec3(1.,.97,.92)*glint*.8;
 float q=calmAt.z>0.?exp(-dot((flat1-calmAt.xy)*vec2(1.,1.5),(flat1-calmAt.xy)*vec2(1.,1.5))/(calmAt.z*calmAt.z)):0.;vec3 even=textureLod(skin,uv,4.5).rgb*.5+vec3(.006,.008,.012);e=mix(e,min(e,even*1.1),q*.8);
 e+=lit1*(c*.5+vec3(.40,.55,.66)*(edge*.8+.05));e=mix(e,e*vec3(1.05,.88,.86),caught*.25);
 e=clamp(e,0.,1.);e=mix(12.92*e,1.055*pow(max(e,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),e));
 vec3 b=glow(heat*breath*.5)*halo*(1.-a)*alpha;b=sqrt(clamp(b,0.,1.));/* the light it throws beside itself hides nothing */
 a*=alpha;if(a+max(b.r,max(b.g,b.b))<.004)discard;o=vec4(e*a+b,a);}`;
const shape = `vec2 e2=r.xy*2.-1.;vec3 n0=normalize(vec3(e2,sqrt(max(.03,1.-dot(e2,e2)))));`;
/** Two layers of one picture: what stands stays where it is, what hangs moves. */
const LAYERS = `vec4 layers(vec2 u0,vec2 u,vec2 w,float keeps,float parts,out vec4 r){vec2 dx=dFdx(u)*.7,dy=dFdy(u)*.7;vec4 c0=laid(skin,u0,dx,dy),r0=laid(relief,u0,dx,dy),c1=seen(skin,u+w),r1=seen(relief,u+w);float s0=STANDS(r0),s1=STANDS(r1);c1=mix(c1,c0,s1);r1=mix(r1,r0,s1);/* what was behind a spar nobody has seen: there the line goes on as it lay */float a0=c0.a*s0*keeps,a1=c1.a*parts,a=a0+a1*(1.-a0);r=mix(r1,r0,a0/max(a,1e-3));return vec4(mix(c1.rgb,c0.rgb,a0/max(a,1e-3)),a);}`;

const PEOPLES: Readonly<Record<People, string>> = {
  // Lines that pull and spars that push. The lines bend under her palms and some part; let go of, all of them hang at once.
  drawn: `${HEAD}
uniform float web;/* 1: a web, seen through. 0: a body wound of line */
#define STANDS(r) smoothstep(.25,.6,r.b)
#define LIFT 1.2
#define EDGE .55
#define WET vec2(.10,18.)
${LAYERS}
vec3 glow(float x){x=min(x,2.1);return vec3(1.,.48,.13)*x+vec3(.55,.48,.34)*pow(max(x-.8,0.),1.5);}
void main(){vec2 p=flat1;vec4 k=g4(p*.31+seed),k2=g4(p*1.3+seed*3.);
 float slack=tear.w==0.?0.:clamp(1.15-hot,0.,1.),held=palms(p,6.),since=gun.w,snap=exp(-since*3.6)*step(0.,since);
 vec2 w=.0022*vec2(sin(p.y*9.+now*.9+seed*6.),cos(p.x*8.-now*.7+seed*9.));vec2 across=vec2(-way.y,way.x);
 w+=across*.013*snap*sin(dot(p,way)*46.-since*95.)+way*.007*snap*sin(dot(p,across)*30.+since*70.);w+=.012*hot*vec2(sin(p.y*52.+now*61.),cos(p.x*47.-now*57.))*step(tear.w,0.)*step(0.,tear.w);
 for(int i=0;i<4;i++){vec2 d=p-palm[i].xy;w+=palm[i].xy*palm[i].z*exp(-dot(d,d)*5.)*.17;}
 {/* the line it fires with is drawn back from where it will hit */vec2 d=p-gun.xy;w+=way*web*(1.-slack)*exp(-dot(d,d)*7.)*(.03+.12*max(gun.z,trick==3?max(how,0.):0.));}
 w+=(k.zw-.5)*(.05*hurt+.26*slack)+(k2.zw-.5)*(.02*hurt+.07*slack);
 if(trick==1){/* the film runs round it without end */vec2 ax=normalize(vec2(.87,.5));float a=dot(p,ax);w+=vec2(-ax.y,ax.x)*(.014*sin(a*15.-now*1.7)+.008*sin(a*31.+now*2.3));}
 float gone=clamp(max(held*.62,max(hurt*.62,slack*.42)),0.,.8),line=smoothstep(gone-.05,gone+.03,mix(k2.z,k.w,.35)+.10);
 /* its spars snap where they are hurt: each length of them lies a little beside the next */
 float v=cell((p+(k2.zw-.5)*.10)*.33+seed*7.);vec2 snapped=(fract(v*vec2(7.3,13.1))-.5)*.16*smoothstep(.30,1.,hurt)*step(.35,fract(v*3.7));
 vec4 r;vec4 c4=layers(uv+to(snapped*web)-.5,uv,to(w)-.5,1.,mix(1.,line,web),r);vec3 c=c4.rgb;float a=c4.a,s=STANDS(r);
 if(trick==2&&how>=0.){/* so many of its strands have parted */float t=atan(p.y,p.x)*3.8197,o1=g4(vec2(floor(t)*.137,.5)).y;a*=mix(step(o1,how*1.05),1.,smoothstep(.02,.35,textureLod(relief,uv,2.).b));}
 if(tear.w!=0.){float t=dot(p,tear.xy)-tear.z+.05*(k2.z-.5),far=(g4(vec2(dot(p,vec2(-tear.y,tear.x))*2.7,seed)).z-.5);t=t*tear.w+mix(.30*far+.03,.04*far,s);a*=smoothstep(-.004,.006,t);}
 if(rag!=0.)a*=smoothstep(-.004,.006,rag*(dot(p,vec2(-tear.y,tear.x))+.1*(k.z-.5)));
 ${shape} float own=r.a,near=textureLod(relief,uv,3.4).a,halo=textureLod(relief,uv,4.6).a*1.5;own=max(own,near*.18);
 /* a wound body opens where its lines are parted: dark inside, and amber where it is wound too far */
 float at1=mix(k2.z,k.w,.35),wound=(1.-web),cut=wound*(1.-smoothstep(gone-.10,gone+.02,at1))*step(.02,gone),open1=trick==2&&how>=0.?wound*(1.-smoothstep(-.12,.03,at1-.12-.52*how))*(1.-slack):0.;
 float heat=(.85+1.3*gun.z*(.8+.2*sin(now*5.))+2.2*snap)*(1.-.93*slack);if(trick==2&&how>=0.)heat*=.55+.55*how;
 float lines=dot(c,vec3(.3,.55,.15));lines=lines/(dot(textureLod(skin,uv,2.6).rgb,vec3(.3,.55,.15))+.01);
 vec3 add=vec3(1.,.9,.75)*snap*.10*c+glow(heat)*(open1*.30+cut*.05*(1.-slack))*lines*lines;c*=1.-.80*max(cut*smoothstep(1.5,.7,lines),open1*.6);vec2 turnBy=vec2(0);
${TAIL}`,

  // One casting. Nothing in it bends: it cracks from her palms, and what comes off comes off whole.
  poured: `${HEAD}
uniform float goad;
#define LIFT 1.25
#define EDGE .8
#define WET vec2(.34,34.)
vec3 glow(float x){return vec3(1.,.13,.025)*x+vec3(.9,.55,.16)*pow(max(x-.6,0.),1.4);}
void main(){vec2 p=flat1;vec4 k=g4(p*.27+seed),k2=g4(p*.9+seed*3.);vec2 j=(k2.zw-.5)*.13;vec4 v=g4((p+j)*.42+seed*5.);float vc=cell((p+j)*.42+seed*5.);
 vec4 r=seen(relief,uv),c4=seen(skin,uv);vec3 c=c4.rgb;float a=c4.a;
 /* the slab that is laid in the casting to come off */
 float off=(length(p-chip.xy)+.10*(k2.z-.5)+.06*(k.w-.5))/max(chip.z,.001);
 if(chip.w>0.){a*=1.-smoothstep(.97,1.,off);if(a<.01)discard;}
 float force=max(palms(p,3.2)*1.05,smoothstep(1.02-hurt,1.32-hurt,k.z+.25)*step(.01,hurt)*(.35+.75*hurt)),wide=.03+.17*force;
 float crack=(1.-smoothstep(wide*.55,wide,v.x))*smoothstep(.04,.18,force),deep=(1.-smoothstep(0.,wide*.7,v.x))*smoothstep(.10,.4,force);
 a*=1.-smoothstep(.45,1.,hurt)*step(vc,hurt*.5)*smoothstep(.55,.35,r.b);
 ${shape} vec2 turnBy=(v.zw-.5)*force*.5;c*=1.-crack*.82;float own=r.a,heat=.8+.35*hot;
 if(how>=0.&&trick==4){float open=textureLod(relief,uv,.5+3.2*how).a;own=mix(own*smoothstep(-.1,.5,how),smoothstep(.40-.22*how,.62-.22*how,open),clamp(how*1.3,0.,1.));heat=.45+1.5*how;}
 own=max(own,deep);float since=gun.w,ready=gun.z,scar=step(0.,since)*exp(-since*.28);
 vec3 add=vec3(0);
 if(chip.w==0.&&chip.z>0.){
  float seam=(1.-smoothstep(.0,.075,abs(off-1.)))*ready;own=max(own,seam);heat=max(heat,seam*(1.1+.35*sin(now*6.)));
  /* where it has come off the break is rippled, red, and then dark */
  float in1=(1.-smoothstep(.96,1.,off))*scar*step(.004,since);vec2 b=p-chip.xy-way*chip.z*.9;float rip=sin(length(b)*115./(.6+chip.z)+k2.z*3.);turnBy=mix(turnBy,vec2(normalize(b+1e-3))*(rip*.45),in1);c=mix(c,vec3(.022,.018,.017)+.02*max(rip,0.),in1);own=mix(own,.55+.45*k2.w,in1*exp(-since*1.1));heat=mix(heat,1.7*exp(-since*1.3),in1);}
 float t=9.;if(tear.w!=0.){float b=dot(p,vec2(-tear.y,tear.x));t=(dot(p,tear.xy)-tear.z+.085*sin(b*3.1+tear.z*40.)+.05*(k2.z-.5)+.012*sin(b*41.))*tear.w;a*=smoothstep(-.003,.004,t);
  float face=1.-smoothstep(.05,.13+.05*k.w,t),rip=sin(t*150.+k2.w*5.);turnBy=mix(turnBy,tear.xy*tear.w*-(.35+.4*rip),face);c=mix(c,vec3(.020,.017,.016)+.03*max(rip,0.),face*.92);own=mix(own,.35+.65*k2.z,face*hot);heat=mix(heat*(.25+.75*hot),1.9*hot,face);own*=mix(1.,hot,.85);}
 if(rag!=0.){float b=(dot(p,vec2(-tear.y,tear.x))+.07*sin(p.x*5.+seed*9.)+.05*(k2.w-.5))*rag;a*=smoothstep(-.003,.004,b);own=max(own,(1.-smoothstep(0.,.05,b))*hot);}
 for(int i=0;i<marks;i++){vec2 d=(p-mark[i].xy)/mark[i].z;float f=1.-smoothstep(.75,1.,length(d));own=mix(own,mark[i].w*(1.-.5*dot(d,d)),f);heat=mix(heat,.35+1.2*mark[i].w,f);c*=1.-f*.5*(1.-mark[i].w);}
 if(trick==5)heat*=.7+1.1*pow(.5+.5*sin(length(p)*9.-now*3.4),4.)*max(how,0.);/* it beats from the middle outwards, and every casting near it answers */
 heat*=1.+.9*goad*pow(.5+.5*sin(now*3.4-2.6),6.);
 float halo=textureLod(relief,uv,4.6).a*(.7+.6*hot+ready*.5)*(tear.w!=0.?hot:1.);if(chip.w>0.){halo=0.;own=max(own,smoothstep(.72,1.,off));heat=1.5*hot;}
${TAIL}`,

  // A cold heart and vanes as thin as paper, black: foil. It folds, its frost runs, and it is the edges that show what heat there is.
  still: `${HEAD}
#define LIFT 1.15
#define EDGE 1.25
#define WET vec2(.05,24.)
vec3 glow(float x){return vec3(1.,.36,.10)*x+vec3(.85,.80,.72)*pow(max(x-.65,0.),1.3);}
void main(){vec2 p=flat1;vec4 k=g4(p*.29+seed),k2=g4(p*1.1+seed*3.);vec2 vp=(p+(k2.zw-.5)*.05)*.62+seed*5.;vec4 v=g4(vp);float vc=cell(vp);
 vec4 r=seen(relief,uv),c4=seen(skin,uv);vec3 c=c4.rgb;float a=c4.a;
 float force=max(palms(p,3.6),smoothstep(1.0-hurt,1.35-hurt,k.z+.28)*step(.01,hurt)*(.3+.6*hurt));
 vec2 turnBy=dent.xy*.7+(fract(vc*vec2(7.3,13.1))-.5)*force*1.9;float crease=(1.-smoothstep(.0,.09,v.x))*force;
 a*=1.-smoothstep(.40,1.,hurt)*step(vc,hurt*.48)*smoothstep(1.02,.45,dot(p,p)+.5);
 ${shape} float lum=dot(c,vec3(.3,.55,.15)),wide=dot(textureLod(skin,uv,3.2).rgb,vec3(.3,.55,.15)),thin=smoothstep(.012,.10,lum-wide),frost=smoothstep(.10,.32,lum)*(1.-r.a);
 /* where she holds it the frost runs, and what was under it is wet and black */
 c=mix(c,c*vec3(.16,.19,.23),frost*smoothstep(.08,.5,force));
 float since=gun.w,ready=gun.z,after=step(0.,since)*exp(-since*.62),flash=step(0.,since)*exp(-since*9.);
 vec2 g=p-gun.xy;float slit=exp(-pow(abs(g.x)*(26.-14.*ready),2.)-pow(abs(g.y)*(3.6-1.*ready),2.));
 float own=max(r.a,0.),heat=.75+.5*ready;own=max(own,thin*after*.9);heat=max(heat,1.25*after);
 float s1=slit*(ready*.9+flash*2.);own=max(own,min(1.,s1));heat=max(heat,s1*1.7);
 if(how>=0.){heat*=.45+1.1*how;}
 vec3 add=vec3(.75,.85,1.)*crease*.10+vec3(1.,.95,.88)*flash*.25*thin;
 if(tear.w!=0.){float b=dot(p,vec2(-tear.y,tear.x)),t=(dot(p,tear.xy)-tear.z+.16*(fract(sin(floor(b*7.)*12.9)*43.7)-.5))*tear.w;a*=smoothstep(-.003,.004,t);float lip=1.-smoothstep(0.,.05,t);own=max(own*hot,max(lip,thin)*hot);heat=2.1*hot;}
 for(int i=0;i<marks;i++){vec2 d=(p-mark[i].xy)/mark[i].z;float f=1.-smoothstep(.7,1.05,length(d));own=mix(own,own*mark[i].w,f);if(mark[i].w>.5)add+=glow(.9)*thin*f*(mark[i].w-.5);}
 if(glint>0.||soft1>0.){float cool=exp(-soft1*2.6);own=max(own*cool,cool*(.25+thin));heat=2.4*cool;}
 float halo=textureLod(relief,uv,4.6).a*(.9+.6*ready+.6*after)*(tear.w!=0.?hot:1.);
${TAIL}`.replace("uniform vec4 gun;", "uniform float soft1;/* seconds since it flew apart */uniform vec4 gun;"),

  // Somebody else's wreck, closed with resin, and black limbs out of one opening. The limbs are soft; what they live in only tears.
  hollow: `${HEAD}
#define STANDS(r) (1.-r.a)
#define LIFT 1.2
#define EDGE .75
#define WET vec2(.22,30.)
${LAYERS}
vec3 glow(float x){return vec3(1.,.42,.12)*x;}
void main(){vec2 p=flat1;vec4 k=g4(p*.33+seed),k2=g4(p*1.2+seed*3.);
 float gripped=palm[0].z+palm[1].z+palm[2].z+palm[3].z,in1=clamp(gripped*.6,0.,1.),dead=tear.w==0.?0.:1.,since=gun.w,flick=step(0.,since)*exp(-since*4.2);
 vec2 d=p-gun.xy;float far=length(d);/* the limbs begin at the opening and move more the farther out they are */
 vec2 across=vec2(-way.y,way.x);float reach=smoothstep(.05,.9,far);
 vec2 w=across*reach*(.030*sin(far*6.-now*1.3+seed*9.)+.012*sin(far*13.+now*2.1))*(1.-dead)+across*reach*flick*.15*sin(far*4.2-since*24.)-way*reach*(gun.z*.05*(1.+.2*sin(now*7.))-flick*.10);
 w+=d*in1*.85+d*dead*(1.-hot)*.5+(k.zw-.5)*.10*dead;
 vec4 r;vec4 c4=layers(uv,uv,to(w)-.5,1.,1.-.9*smoothstep(.5,1.,hurt)*dead,r);vec3 c=c4.rgb;float a=c4.a;
 float bite=mix(k2.z,k.w,.4)+r.b*.42,gone=smoothstep(.30,1.,hurt)*.46;a*=mix(smoothstep(gone-.015,gone+.02,bite),1.,r.a*(1.-dead));
 float force=palms(p,5.);vec4 v=g4((p+(k2.zw-.5)*.1)*.7+seed*5.);float crack=(1.-smoothstep(.0,.10+.12*force,v.x))*smoothstep(.1,.5,force)*(1.-r.a);
 ${shape} vec2 turnBy=(v.zw-.5)*force*.8;c*=1.-crack*.6;vec3 add=vec3(.80,.72,.50)*crack*.05;
 float t=9.;if(tear.w!=0.){t=(dot(p,tear.xy)-tear.z+.13*(k2.z-.5)+.10*(k.w-.5))*tear.w;a*=smoothstep(-.004,.006,t);c*=.45+.55*smoothstep(0.,.08,t);}
 if(rag!=0.)a*=smoothstep(-.004,.006,rag*(dot(p,vec2(-tear.y,tear.x))+.16*(k.z-.5)));
 float own=0.,heat=0.,halo=0.;
 for(int i=0;i<marks;i++){/* a bladder: clear, and as full of us as it has drunk */vec2 b=(p-mark[i].xy)/mark[i].z;float f=1.-smoothstep(.86,1.,length(b)),level=mark[i].w*2.2-1.1+.05*sin(b.x*5.+now*2.+float(i)),in2=f*(1.-smoothstep(level-.04,level+.04,b.y))*step(.01,mark[i].w);
  float gray=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(gray)*vec3(.95,1.,1.05),f);c=mix(c,vec3(.20,.003,.008)*(.22+2.*gray+.45*max(0.,-b.x+b.y)*(1.-dot(b,b)*.5))+vec3(.5)*smoothstep(.34,.6,gray),in2*.92);a=max(a,in2*.92);}
${TAIL}`,
};
export const hullOf = (people: People): string => PEOPLES[people];
