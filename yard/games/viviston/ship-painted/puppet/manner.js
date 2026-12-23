// One part of her laid down as what a picture of it says (which colour, how light, where a drawn line, which way its form runs), and the three manners that
// are made of it. Done on a picture at rest and bent afterwards, it is a painting on a puppet; done on the bent puppet, the strokes are drawn where they stand.
import { FULL, NOISE, bind, drop, full, gl, onto, program, target } from './gl.js';
/** The first three are the plain cases; the last four are the manners of about 1921 that are being painted: a pen's hatching, three chalks, a surgical atlas, a war artist's oil. */
export const MANNERS = ['flat', 'print', 'line', 'pen', 'chalk', 'atlas', 'oil'];
export const HERS = 0, METAL = 1, OWN = 2, DARK = 3, FLESH = 5, PERSON = 6;
const PART = program(`in vec2 a0;in vec2 a1;in vec4 a2;in vec3 a3;uniform vec2 field;uniform float unit;out vec2 uv;out vec4 way;out vec3 h;
void main(){uv=a1;way=a2;h=a3;gl_Position=vec4(a0.x/field.x*2.-1.,1.-a0.y/field.y*2.,0.,1.);}`, `${NOISE}
in vec2 uv;in vec4 way;in vec3 h;uniform sampler2D skin,lines,relief;uniform float id,matter,relit,shift,grown,hasRelief,fade;uniform vec2 range;uniform float cuff,join,swell,local,fine;uniform vec4 face;/* where a face is in the picture: middle, half width and height */uniform vec3 axis;/* which way the long side of the thing lies on the page, and how far the strokes run across it *//* how far, in pixels past its wrist, an arm goes over into its hand */uniform vec4 band;uniform vec4 slits[5];uniform vec4 only;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;layout(location=3)out vec4 o3;
float tile(vec2 q,vec2 t){vec2 e=vec2(.002);return texture(relief,clamp(q,e,1.-e)*.5+t*.5).r;}
void main(){vec2 q=uv;float hole=0.,lip=0.,deep=0.;
 if(only.z>only.x&&(q.x<only.x||q.x>only.z||q.y<only.y||q.y>only.w))discard;
 for(int i=0;i<5;i++)if(slits[i].z>0.){vec2 d=(q-slits[i].xy)*vec2(2.,1.);d=vec2(d.x*.96-d.y*.28,d.x*.28+d.y*.96);d.x+=1.5*d.y*d.y+.004*sin(d.y*60.);float L=.055+.02*slits[i].z,k=max(0.,1.-pow(abs(d.y)/L,2.)),W=.034*slits[i].z*k*(.85+.15*sin(d.y*70.)),f=abs(d.x)-W;
  if(f<0.&&k>0.){hole=1.;deep=d.x/max(W,.0001);}float e=exp(-max(f,0.)*38.)*slits[i].z*k;q.x-=sign(d.x)*e*W*.55;lip=max(lip,e);}
 vec4 c=texture(skin,q),l=texture(lines,q);float lum=dot(c.rgb,vec3(.3,.55,.15));
 if(hole<.5&&(c.a<.5||(matter<.5&&lum<.035)))discard;
 if(band.w>0.){float y=q.y+.012*sin(q.x*40.);bool rib=q.x>.215&&q.x<.727&&y>.405&&y<.585,back=!rib&&(y<=.42||q.x<.215);float me=rib?2.:back?1.:3.;if(me!=band.w)discard;}
 if(grown>0.){float a=textureLod(skin,q,5.2).a,t=fbm(q*7.+3.);if(a<.5+.55*grown*smoothstep(.35,.75,t))discard;}
 vec3 n=hasRelief>.5?vec3(tile(q,vec2(0,0)),tile(q,vec2(1,0)),0.)*2.-1.:vec3(0);n.xy=clamp(n.xy,-1.,1.);n.z=sqrt(max(.02,1.-dot(n.xy,n.xy)));
 vec3 s=normalize(vec3(way.xy*n.x+way.zw*n.y,n.z));float lit=clamp(.5+.62*(dot(s,normalize(vec3(-.42,.76,.40)))-.38),0.,1.),pl=clamp((lum-range.x)/(range.y-range.x),0.,1.);
 float near=face.z>0.?1.-smoothstep(.75,1.15,length((q-face.xy)/face.zw)):0.;
 /* light by its own middle: what is dark all over has its light and shade against its own darkness, and keeps a part of being darker than the rest */
 vec4 m1=textureLod(lines,q,5.6),m2=textureLod(lines,q,4.4);float mean=mix(m1.b/max(m1.a,.02),m2.b/max(m2.a,.02),near);pl=mix(pl,clamp(.60+.62*(lum-mean)/(mean*.62+.045),0.,1.),max(local,near*max(local,.45)));
 float tone=clamp(mix(pl,lit,relit)+shift-lip*.35,0.,1.);
 float al=join>0.?1.-smoothstep(.15*join,join*.95,h.x):1.;o0=vec4(c.rgb,al);o1=vec4(tone,l.r*(1.-fade)*(cuff>0.?smoothstep(.965,.86,uv.y):1.),id*8.+matter,al);if(hole>.5){o1=vec4(.22+.3*step(.2,deep),0.,(id+1.)*8.+4.,1);}
 vec4 round=textureLod(lines,q,3.6);float bulge=swell*(join>0.?1.-smoothstep(-2.2*join,0.,h.x):1.)*(hasRelief>.5?tile(q,vec2(0,1)):round.b/max(round.a,.1)*.7+.5*round.a);float run=axis.z>0.?mix(h.z,dot(h.xy,axis.xy),axis.z):h.z;/* the strokes go over a muscle as over a hill */o2=vec4(run+bulge,h.x,h.y,al);o3=vec4(max(fine,near*.9)*.5,0,0,al);}`);
const PRINTER = program(FULL, `${NOISE}
uniform sampler2D g0,g1,g2,g3;uniform float px;/* pixels of this sheet for one of the page */uniform int manner;uniform float contour,strokes,ground,boil,blank,alone;/* one thing by itself: far from its edge nobody has to look for one */out vec4 o;
ivec2 size;/* where an arm goes over into its hand it is laid thin: what lies there is weighed by how much of it there is */
vec4 solid(vec4 t){return t.a>0.?vec4(t.rgb/t.a,t.a):t;}
vec4 a1(vec2 q){return solid(texelFetch(g1,clamp(ivec2(q),ivec2(0),size-1),0));}
vec3 hex(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
float idOf(vec4 b){return floor((b.z+.5)/8.);}float matterOf(vec4 b){return b.z-8.*idOf(b);}
/* what somebody wears and the colour of their skin: as a wash, lighter than it is and muted */
vec3 worn(vec3 c){float l=dot(c,vec3(.3,.55,.15));vec3 hue=mix(vec3(1),c/max(l,.03),.88)*vec3(1.03,1.,.95);return clamp(hue*mix(.25,.94,pow(l,.85)),0.,1.);}
int kind(vec3 c,float m){if(m>5.5)return 6;if(m>4.5)return 0;if(m>3.5)return 4;if(m>2.5)return 3;if(m>1.5)return 2;if(m>.5)return 1;return (c.r-c.b)/(c.r+c.g+c.b+.02)>-.008?0:5;}
vec3 own(vec3 c){float l=max(c.r,max(c.g,c.b));c=c/max(l,.05);return mix(vec3(dot(c,vec3(.33))),c,1.25);}
vec3 flatly(int k,int t,vec3 c){
 if(k==0)return t==0?hex(0x5a3a45):t==1?hex(0xa06a66):hex(0xdcae95);
 if(k==5)return t==0?hex(0x2f4c56):t==1?hex(0x668b88):hex(0xb5c6ab);
 if(k==1)return t==0?hex(0x23292e):t==1?hex(0x525b5d):hex(0x9a9d92);
 if(k==4)return t==0?hex(0x3a1420):hex(0x9c2f33);
 if(k==3)return hex(0x1d2a30);
 vec3 b=own(c);return t==0?b*vec3(.36,.38,.42):t==1?b*.62:min(vec3(1),b*.86+.05);}
vec3 ramp(vec3 a,vec3 b,vec3 c,float t){return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.);}
vec3 wash(int k,float t,vec3 c){
 if(k==6){vec3 b=worn(c);return ramp(b*.50,b*.86,mix(b,vec3(.96,.92,.84),.45),t);}
 if(manner==5){if(k==0)return ramp(hex(0x7d4f4c),hex(0xc99a86),hex(0xf0dcc6),t);if(k==5)return ramp(hex(0x566a6b),hex(0x9fb0a5),hex(0xe6e3d0),t);if(k==1)return ramp(hex(0x3f474b),hex(0x8a9090),hex(0xd6d5ca),t);if(k==4)return ramp(hex(0x6a1c22),hex(0xb0463f),hex(0xe09a80),t);if(k==3)return hex(0x6f6a62);vec3 b=mix(own(c),vec3(.75),.35);return ramp(b*.42,b*.75,mix(b,vec3(.95,.91,.83),.45),t);}
 if(k==0)return ramp(hex(0x2f1d24),hex(0x8d5a50),hex(0xe3b893),t);if(k==5)return ramp(hex(0x1d2d33),hex(0x587672),hex(0xc2c7a6),t);if(k==1)return ramp(hex(0x14181b),hex(0x4b5254),hex(0xb0ae9f),t);if(k==4)return ramp(hex(0x2a0a10),hex(0x8f2a28),hex(0xd9755a),t);if(k==3)return hex(0x161d20);vec3 b=own(c);return ramp(b*.2,b*.58,min(vec3(1),b*.9+.08),t);}
/* one set of pen lines or chalk strokes: duty: how much of each period is covered */
float finer=0.;/* 1: strokes half as far apart */
float lines1(float c,float per,float duty){
 /* strokes belong to the skin. Where it is drawn out they move apart until a new one fits between two old ones and grows there; where it is pushed together every second one goes. */
 float g=max(length(vec2(dFdx(c),dFdy(c)))*px,1e-4),L=log2(g)-finer,l=floor(L),f=smoothstep(.36,.64,L-l),p=per*exp2(l),n=floor(c/p+.5),ph=abs(c/p-n)*2.,odd=mod(n,2.),w=min(fwidth(c)/p*1.3,1.),d=duty*(odd>.5?1.-f:1.+f);
 return smoothstep(-w,w,d-ph)*step(.02,d);}
/* a dot in each cell, its size by how dark it is there */
float dots(vec2 h,float s,float D){vec2 i=floor(h/s);float a=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 j=i+vec2(x,y),c=(j+.5+.7*(vec2(hash(j+.3),hash(j+7.7))-.5))*s;float r=s*.62*sqrt(max(0.,D-.18*hash(j+2.1)));a=max(a,smoothstep(.45,-.45,length(h-c)-r)*step(.4,r));}return a;}
vec3 page(vec2 p){
 if(blank>.5)return hex(0xf4ecda);
 if(manner==3){float y=p.y+5.*sin(p.x/170.)+3.*grain(p/50.),d=.10+.22*smoothstep(.35,.75,fbm(p/230.));return mix(hex(0xe2d7bd),hex(0x3a3431),.8*step(abs(fract(y/6.5)-.5)*2.,d));}
 if(manner==4){float t=grain(p/1.25)*.6+grain(p/2.6+9.)*.4,D=.25+.35*fbm(p/210.);vec3 c=hex(0xa79a82)*(.94+.12*t);return mix(c,hex(0x2b2826),.75*smoothstep(.02,-.10,t-D*(.55+.45*grain(vec2(p.x+p.y,p.y-p.x)/vec2(90.,5.)))));}
 if(manner==5){float w=fbm(p/300.);return mix(hex(0xece2cb),hex(0xb9c2b8),smoothstep(.35,.7,w))*(.985+.03*grain(p/2.));}
 if(manner==6){vec2 q=p+vec2(18.*sin(p.y/60.),0.);vec2 i=vec2(floor(q.y/17.),0.);i.y=floor((q.x+90.*hash(i))/95.);float r=hash(i+3.);return mix(hex(0x3c5254),hex(0x647672),clamp(fbm(p/260.)*1.1-.1+(r-.5)*.35,0.,1.))*(.93+.14*grain(q/vec2(40.,1.6)));}
 if(manner==0){float w=fbm(p/260.)+.25*grain(p/vec2(90.,14.));return mix(hex(0x20434b),hex(0x2c5a5e),step(.60,w))+.012*(grain(p/2.)-.5);}
 if(manner==1){float y=p.y+7.*sin(p.x/120.)+5.*grain(p/60.),d=.36+.22*fbm(p/200.);return mix(hex(0xeee2c6),hex(0x7fa59b),step(abs(fract(y/9.)-.5)*2.,1.-d*.42));}
 float w=fbm(p/330.)*9.;float f=abs(fract(w)-.5);return mix(hex(0xa9c0b2),hex(0xefe5cc),smoothstep(.0,.05,.5-f+.0)*.92+.08);}
void main(){size=textureSize(g1,0);vec2 f=gl_FragCoord.xy,p=vec2(f.x,float(size.y)-f.y)/px;ivec2 at=ivec2(f);vec4 A=solid(texelFetch(g0,at,0)),B=solid(texelFetch(g1,at,0)),H=solid(texelFetch(g2,at,0));
 vec3 bg=page(p);bool in0=A.a>.5;float id=idOf(B);
 /* how near the edge of this thing is, where something lower or nothing lies beyond it */
 float d=99.;vec2 way=vec2(0);if(in0&&contour>0.&&(alone<.5||textureLod(g0,f/vec2(size),log2(12.*px)).a<.9995))for(int i=0;i<28;i++){float t=float(i)*.2244;vec2 e=vec2(cos(t),sin(t));for(int j=1;j<=9;j++){float r=float(j)*.62*px;vec4 s=a1(f+e*r);if(s.a<.5||idOf(s)<id-.5){d=min(d,r/px);way+=e/float(j);break;}}}
 if(length(way)>0.)way=normalize(way);
 finer=solid(texelFetch(g3,at,0)).r*2.;float pen=1.-.38*finer;vec2 h=H.yz;float c=H.x,T=B.x;int k=kind(A.rgb,matterOf(B));vec3 col;float al=1.;
 float press=fbm(p/38.+boil*17.),under=.5+.5*dot(way,vec2(.55,-.83));
 if(manner==0){
  float e=.13*(fbm(h/vec2(34.,9.)+boil*5.)-.5)+.05*(grain(h/vec2(11.,2.2))-.5);int t=T+e<.36?0:T+e<.66?1:2;col=flatly(k,t,A.rgb);
  col*=1.+strokes*.10*(grain(h/vec2(26.,1.7)+3.)-.5);
  float line=B.y;col=mix(col,flatly(k,0,A.rgb)*.62,smoothstep(.50,.62,line+.25*(press-.5)));
  float w=mix(1.4,4.6,under)*(.55+.9*press);if(d<w)col=k==1?hex(0x14191d):hex(0x2a1a26);
  if(!in0){col=bg;al=ground;}}
 else if(manner==1){
  vec3 paper=hex(0xeee2c6),ink=hex(0x1b2831),brick=hex(0xb9604a),sea=hex(0x7fa59b);col=in0?paper:bg;al=in0?1.:ground;
  /* the second block, printed a little beside the first */
  vec2 off=f+vec2(3.,2.)*px;vec4 b1=a1(off),b0=solid(texelFetch(g0,clamp(ivec2(off),ivec2(0),size-1),0));
  if(b0.a>.5){int k2=kind(b0.rgb,matterOf(b1));float e=.10*(grain(p/5.)-.5);if(b1.x+e<.74&&k2!=1&&k2!=3){vec3 i2=k2==0||k2==4?brick:k2==5?sea:(own(b0.rgb).r>own(b0.rgb).b+.12?brick:sea);col=mix(paper,i2,.96)*(1.-.10*step(.72,grain(p/1.6)));al=1.;}}
  if(in0){float D=1.-T;if(k==1)D=min(1.,D+.22);if(k==3)D=1.;if(k==4)D=D*.75;
   float per=7.2,cc=c+2.2*(fbm(h/22.)-.5)*2.,duty=clamp((D-.30)*1.55,0.,1.)*(.85+.4*(grain(h/vec2(9.,31.))-.5));if(duty>.86)duty=1.2;if(duty<.09)duty=0.;
   float ph=abs(fract(cc/per)-.5)*2.,wide=fwidth(cc)/per*1.2;if(strokes>0.)col=mix(col,ink,smoothstep(-wide,wide,duty-ph)*step(.01,duty));
   col=mix(col,ink,smoothstep(.46,.60,B.y+.2*(press-.5)));float w=mix(1.2,3.6,under)*(.6+.8*press);if(d<w)col=ink;}
 }else if(manner==3){
  vec3 ink=hex(0x241f1d);if(in0){float D=clamp(1.-T+(k==1?.22:k==5?.06:0.),0.,1.);if(k==3)D=.93;col=hex(0xf4ecda);
   if(k==2||k==4)col=mix(col,k==4?hex(0xb0463f):own(A.rgb),.22);if(k==6)col=mix(col,worn(A.rgb),.70);
   float wob=3.*(fbm(h/26.+boil*3.)-.5),j=.8+.5*grain(h/vec2(7.,40.));if(strokes>0.){float a=lines1(c+wob,4.6,clamp((D-.24)*.95,0.,.62)*j),b=lines1(c*.62+h.y*.78+wob,4.8,clamp((D-.52)*1.2,0.,.6)*j),e=lines1(h.y*.9-c*.45+wob,5.2,clamp((D-.76)*2.,0.,.7)*j);col=mix(col,ink,max(a,max(b,e)));}
   col=mix(col,ink,smoothstep(.42,.56,B.y+.25*(press-.5)));float w=mix(.8,2.3,under)*(.55+.8*press)*pen;if(d<w)col=ink;}else{col=bg;al=ground;}
 }else if(manner==4){
  if(in0){float D=1.-T;if(k==1)D=min(1.,D+.18);if(k==3)D=.95;vec2 q=ground>.5?p:h;/* the tooth of the paper: the page's own, or painted on the part */
   float tooth=grain(q/1.25)*.6+grain(q/2.6+9.)*.4;vec2 r=vec2(c*.8+h.y*.6,h.y*.8-c*.6);float str=strokes>0.?.62+.62*(grain(r/vec2(3.4,46.)+boil*7.)*.7+grain(r/vec2(7.,80.)+5.)*.3):1.;
   col=hex(0xa79a82)*(.94+.12*tooth);if(k==6)col=mix(col,worn(A.rgb)*(.94+.12*tooth),.60*smoothstep(.12,-.12,tooth-.62));float red=(k==0||k==4)?smoothstep(.10,.42,D)*(1.-.35*smoothstep(.6,.9,D)):0.;if(k==2&&own(A.rgb).r>own(A.rgb).b+.12)red=.55;if(k==4)red=1.;
   col=mix(col,hex(0x9c4a35),.88*smoothstep(.06,-.10,tooth-red*.62*str));float black=smoothstep(.38,.98,D);if(k==5||k==1)black=smoothstep(.22,.9,D);
   col=mix(col,hex(0x292523),.92*smoothstep(.06,-.10,tooth-black*.98*str));float white=smoothstep(.66,.93,T+(k==1?-.1:0.));col=mix(col,hex(0xf3ecdc),.94*smoothstep(.06,-.10,tooth-white*.80*str));
   float ln=max(smoothstep(.40,.62,B.y)*.8,d<90.?smoothstep(mix(2.2,5.2,under)*(.6+.8*press),0.,d)*1.15:0.);col=mix(col,hex(0x241f1e),.95*smoothstep(.05,-.12,tooth-ln*.9));}else{col=bg;al=ground;}
 }else if(manner==5){
  if(in0){float t=clamp(T*1.05+.04*(fbm(p/30.)-.5),0.,1.);t=mix(t,floor(t*5.+.5)/5.,.35);col=wash(k,t,A.rgb);float D=1.-T;if(strokes>0.)col=mix(col,wash(k,0.,A.rgb)*.62,.80*dots(h,3.7*mix(1.,.62,finer),clamp((D-.30)*.62,0.,.5)));
   col=mix(col,hex(0x3a2a28),.85*smoothstep(.44,.60,B.y));float w=(.75+.7*press*(.5+under))*pen;if(d<w)col=hex(0x33282a);}else{col=bg;al=ground;}
 }else if(manner==6){
  if(in0){vec2 g=vec2(h.x,h.y+2.5*sin(h.x/31.)),i=vec2(0.,floor(g.y/8.5));i.x=floor((g.x+60.*hash(vec2(i.y,1.)))/44.);float r=hash(i+4.),r2=hash(i+9.);float t=strokes>0.?T+.24*(r-.5):T;t=floor(clamp(t,0.,.999)*6.)/5.;
   col=wash(k,clamp(t,0.,1.),A.rgb);if(strokes>0.){col=mix(col,col.brg,.05*r2);col*=.90+.20*grain(g/vec2(46.,1.5)+r*9.);float rim=fract(g.y/8.5);col*=1.+.10*smoothstep(.25,.0,rim)-.10*smoothstep(.8,1.,rim);}
   col=mix(col,wash(k,0.,A.rgb),.75*smoothstep(.55,.75,B.y));if(d<mix(.0,3.2,under)*(.3+1.1*press))col=wash(k,0.,A.rgb)*.7;}else{col=bg;al=ground;}
 }else{
  vec3 ink=hex(0x23262b);if(in0){int t=T<.40?0:1;vec3 b=k==0?(t==0?hex(0xc98f7c):hex(0xeec8ae)):k==5?(t==0?hex(0x86a9a1):hex(0xbdd0be)):k==1?(t==0?hex(0x6d7678):hex(0xa9aea6)):k==4?(t==0?hex(0x6d1f2a):hex(0xc4503f)):k==3?hex(0x47555a):(t==0?mix(own(A.rgb),vec3(.6),.25)*.62:mix(own(A.rgb),vec3(.9),.25)*.86);
   col=b;col=mix(col,ink,smoothstep(.40,.50,B.y));float w=1.25+.75*press*(.4+under);if(d<w)col=ink;}else{col=bg;al=ground;}}
 o=vec4(col*al,al);}`);
const LAY = program(`in vec2 a0;in vec2 a1;in vec4 a2;in vec3 a3;uniform vec2 field;out vec2 uv;void main(){uv=a1;gl_Position=vec4(a0.x/field.x*2.-1.,1.-a0.y/field.y*2.,0.,1.);}`, `in vec2 uv;uniform sampler2D s;uniform float al;uniform vec4 slits[5];out vec4 o;void main(){vec2 q=uv;for(int i=0;i<5;i++)if(slits[i].z>0.){vec2 d=(q-slits[i].xy)*vec2(2.,1.);d=vec2(d.x*.96-d.y*.28,d.x*.28+d.y*.96);d.x+=1.5*d.y*d.y+.004*sin(d.y*60.);float L=.055+.02*slits[i].z,k=max(0.,1.-pow(abs(d.y)/L,2.)),W=.034*slits[i].z*k*(.85+.15*sin(d.y*70.)),f=abs(d.x)-W;if(f<0.&&k>0.){o=vec4(.17,.08,.11,1);return;}q.x-=sign(d.x)*exp(-max(f,0.)*38.)*slits[i].z*k*W*.55;}
 o=texture(s,vec2(q.x,1.-q.y))*al;}`);
const COPY = program(FULL, `uniform sampler2D s;out vec4 o;void main(){o=texelFetch(s,ivec2(gl_FragCoord.xy),0);}`);
const PAGE = 'page';
const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); [2, 2, 4, 3].reduce((o, n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); return o + n * 4; }, 0);
function mesh(m) { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.DYNAMIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, m.i.length, gl.UNSIGNED_INT, 0); }
const slitsOf = (o) => { const f = new Float32Array(20); (o.slits ?? []).forEach((s, i) => f.set(s, i * 4)); return f; };
function layPart(it, w, h) {
  const { pic, mesh: m, id = 1, matter = HERS, relit = 0.6, shift = 0, grown = 0, join = 0, cuff = 0, swell = 0, local = 0, fine = 0, face = [0, 0, 0, 0], axis = [0, 0, 0], band = 0, fade = 0, only = [0, 0, 0, 0] } = it, p = PART; gl.useProgram(p.it); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(p.at('field'), w, h);
  bind(p, 0, 'skin', pic.skin); bind(p, 1, 'lines', pic.lines); bind(p, 2, 'relief', pic.relief ?? pic.lines); gl.uniform1f(p.at('hasRelief'), pic.relief ? 1 : 0); gl.uniform2f(p.at('range'), pic.lo, pic.hi);
  for (const [n, x] of Object.entries({ id, matter, relit, shift, grown, fade, join, cuff, swell, local, fine })) gl.uniform1f(p.at(n), x); gl.uniform4f(p.at('band'), 0, 0, 0, band); gl.uniform4fv(p.at('face'), face); gl.uniform3fv(p.at('axis'), axis); gl.uniform4fv(p.at('only'), only); gl.uniform4fv(p.at('slits'), slitsOf(it)); mesh(m);
}
function print(g, to, manner, px, { contour = 1, strokes = 1, ground = 0, boil = 0, blank = 0, alone = 0 } = {}) {
  onto(to); gl.disable(gl.BLEND); const p = PRINTER; if (alone) { gl.bindTexture(gl.TEXTURE_2D, g.ts[0]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); } gl.useProgram(p.it); g.ts.forEach((t, i) => bind(p, i, `g${i}`, t)); gl.uniform1f(p.at('px'), px); gl.uniform1i(p.at('manner'), MANNERS.indexOf(manner));
  for (const [n, x] of Object.entries({ contour, strokes, ground, boil, blank, alone })) gl.uniform1f(p.at(n), x); full();
}
const empty = (g) => { onto(g); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };
/** The strokes are drawn on the puppet as it stands: everything is laid down first, and then printed or painted once. `px`: how many pixels of `to` one of the page has. */
export function redrawn(items, to, manner, px, opts = {}) { const g = target(to.w, to.h, [false, true, true, false]); empty(g); for (const it of items) layPart(it, to.w / px, to.h / px); print(g, to, manner, px, { ground: 1, ...opts }); drop(g); }
/** Every part is a finished painting of its own, made at rest, and bent, stretched and laid over the others. */
export function asPainted(items, to, manner, px, opts = {}) {
  const g = target(to.w, to.h, [false, true, true, false]); empty(g); print(g, to, manner, px, { ground: 1 }); drop(g);
  for (const it of items) {
    const r = it.rest, k = it.sheetPx ?? 2, w = Math.ceil(r.w * k), h = Math.ceil(r.h * k), s = target(w, h, [false, true, true, false]); empty(s); layPart({ ...it, slits: [], mesh: r.mesh, id: 1 }, r.w, r.h);
    const done = target(w, h, [false], true); print(s, done, manner, k, opts); drop(s); gl.bindTexture(gl.TEXTURE_2D, done.ts[0]); gl.generateMipmap(gl.TEXTURE_2D);
    onto(to); gl.useProgram(LAY.it); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(LAY.at('field'), to.w / px, to.h / px); gl.uniform1f(LAY.at('al'), it.al ?? 1); gl.uniform4fv(LAY.at('slits'), slitsOf(it)); bind(LAY, 0, 's', done.ts[0]); mesh(it.laid ?? it.mesh); drop(done);
  }
  gl.disable(gl.BLEND);
}
export const show = (t, canvas) => { canvas.width = t.w; canvas.height = t.h; onto(null, t.w, t.h); gl.useProgram(COPY.it); bind(COPY, 0, 's', t.ts[0]); full(); };
export { target, drop };
