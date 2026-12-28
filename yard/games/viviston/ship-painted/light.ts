// The light all of her is drawn in, and the grain things are eaten by.

export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return grain(p)*.55+grain(p*2.13+7.1)*.28+grain(p*4.31+3.7)*.17;}
`;
export const LIGHT = `
const vec3 KEY=normalize(vec3(-.42,.66,.62));const vec3 COLD=vec3(.30,.62,.70);const vec3 KEYC=vec3(.92,.98,1.05);
vec3 unpack(vec4 r){vec2 n=r.xy*2.-1.;n-=vec2(.004);return normalize(vec3(n,sqrt(max(.02,1.-dot(n,n)))));}
/* c: the painting, which has its light in it already; n0: its shape as painted, n: as it stands now. What changes between the two is what is added. */
vec3 lit(vec3 c,vec3 n0,vec3 n,float thin,float wet,float open){
 float d0=.42+.58*max(dot(n0,KEY),0.),d1=.42+.58*max(dot(n,KEY),0.),ratio=clamp(d1/d0,.35,2.2),lum=dot(c,vec3(.3,.55,.15));
 vec3 o=c*ratio*(.80+.38*d1);
 vec3 h=normalize(KEY+vec3(0,0,1)),r=vec3(2.*n.z*n.xy,2.*n.z*n.z-1.);
 float nh=max(dot(n,h),0.),face=clamp(n.z,0.,1.),f=.05+.95*pow(1.-face,4.5),see=smoothstep(.0,.10,lum+.02)*open;
 float sheen=smoothstep(.16,.0,abs(r.y-.62+r.x*.22))*smoothstep(-.9,.2,r.z)*.16;
 o+=KEYC*wet*see*(pow(nh,160.)*.62+pow(nh,22.)*.13+sheen*(.25+lum*1.6));
 o+=COLD*f*(.10+.55*smoothstep(-.35,.7,n.y*.75-n.x*.3))*open*(.35+wet*.4);
 o+=c*thin*(vec3(.9,.62,.55)*.35+vec3(.2,.5,.55)*.25)*(1.-.5*d1);
 return o;}
vec3 show(vec3 c){c=mix(c,1.-exp(-c*1.6)*1.,smoothstep(.5,1.4,max(c.r,max(c.g,c.b))));c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}
`;
