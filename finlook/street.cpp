// The street: two walls of stone, a temple at the end, a crowd. Passes: sky light, sun light, lamp light, alpha, depth.
#include "shade.h"
struct Bld{F x0,x1,z0,z1,h;int st;unsigned c;F cw,ch,ww,wh;};
static std::vector<Bld> B; static F W=15;
static V EYE={0,8.5f,0};
enum{STONE,GLASS,PAVE,COL,PEOPLE,TRIM,DOOR,ROOF,TOWER,FLAG};
static const V SUN2=norm({-0.46f,0.60f,0.66f});
static int LEDGE=0;static F DROP=.5f;
struct Hit{int m;int id;V loc;};
static inline F bx(V p,V c,V r){V e={fabsf(p.x-c.x)-r.x,fabsf(p.y-c.y)-r.y,fabsf(p.z-c.z)-r.z};return len({std::max(e.x,0.f),std::max(e.y,0.f),std::max(e.z,0.f)})+std::min(std::max(e.x,std::max(e.y,e.z)),0.f);}
static inline void put(F&d,F e,Hit*h,int m,int id){if(e<d){d=e;if(h){h->m=m;h->id=id;}}}
static F bld(const Bld&b,V p,Hit*h,int id,F lim){
  V c={(b.x0+b.x1)*.5f,b.h*.5f,(b.z0+b.z1)*.5f},r={(b.x1-b.x0)*.5f,b.h*.5f,fabsf(b.z1-b.z0)*.5f};
  F d=bx(p,c,r+V{1.3f,1.2f,.3f});if(d>1.0f||d>lim+1.5f)return d+.02f;
  F dd=1e9;F side=c.x>0?1:-1;F fx=side*(p.x)-(side*c.x-r.x); // depth into the wall from the street
  F z=(p.z-(b.z0+b.z1)*.5f);F y=p.y;F base=6.2f;
  F wall=bx(p,c,r);
  // windows: openings in the wall
  F top=b.h-1.6f;int nz=std::max(1,(int)floorf((r.z*2-1.2f)/b.cw));F span=nz*b.cw;
  F uz=z+span*.5f;F iz=floorf(uz/b.cw);iz=cl(iz,0,nz-1);F lz=uz-(iz+.5f)*b.cw;
  F e;F depth=.55f;
  if(y>base-.4f){F uy=y-base;int ny=std::max(1,(int)floorf((top-base)/b.ch));F iy=cl(floorf(uy/b.ch),0,ny-1);F ly=uy-(iy+.52f)*b.ch;F wh=b.wh*.5f;
    V q={fx,ly,lz};F win=bx(q,{0,0,0},{depth,wh,b.ww*.5f});
    if(b.st==1){F ar=sqrtf(ly>wh*.55f?(ly-wh*.55f)*(ly-wh*.55f)+lz*lz:lz*lz)-b.ww*.5f;if(ly>0)win=std::max(win,ar);}
    F g=std::max(wall,-win);put(dd,g,h,STONE,id);if(h&&win<.02f&&fx>depth-.06f){h->m=GLASS;h->id=id*4096+(int)iz*64+(int)iy;}
    // mullions, sill and hood
    F bar=std::min(bx(q,{depth-.05f,0,0},{.06f,wh,.05f}),bx(q,{depth-.05f,wh*.15f,0},{.06f,.05f,b.ww*.5f}));put(dd,bar,h,TRIM,id);
    put(dd,bx(q,{-.06f,-wh-.10f,0},{.20f,.10f,b.ww*.5f+.16f})-.02f,h,TRIM,id);
    if(b.st!=2)put(dd,bx(q,{-.06f,wh+.14f,0},{.16f,.12f,b.ww*.5f+.14f})-.02f,h,TRIM,id);
    if(b.st==2){F pz=uz-floorf(uz/b.cw+.5f)*b.cw;put(dd,bx({fx,y,pz},{0,(base+top)*.5f,0},{.30f,(top-base)*.5f,.28f})-.03f,h,TRIM,id);}
    F bandstep=b.ch*(b.st==0?4:3);F by=uy-floorf(uy/bandstep+.5f)*bandstep;put(dd,bx({fx,by,z},{0,0,0},{.28f,.16f,r.z})-.03f,h,TRIM,id);
  } else {F lz2=lz;V q={fx,y-2.4f,lz2};F ow=b.cw*.34f;F door=bx(q,{0,0,0},{.9f,2.2f,ow});F ar=sqrtf(y>3.6f?(y-3.6f)*(y-3.6f)+lz2*lz2:lz2*lz2)-ow;if(y>3.0f)door=std::max(door,ar);
    put(dd,std::max(wall,-door),h,STONE,id);if(h&&door<.02f&&fx>.8f){h->m=DOOR;h->id=id*64+(int)iz;}
    }
  put(dd,bx({fx,y,z},{0,base-.1f,0},{.42f,.28f,r.z+.1f})-.03f,h,TRIM,id);
  put(dd,bx({fx,y,z},{0,b.h-.55f,0},{1.0f,.30f,r.z+.2f})-.04f,h,TRIM,id);put(dd,bx({fx,y,z},{0,b.h-1.15f,0},{.55f,.30f,r.z+.1f})-.04f,h,TRIM,id);
  {F dz=z-floorf(z/.8f+.5f)*.8f;put(dd,bx({fx,y,dz},{-.55f,b.h-.98f,0},{.22f,.16f,.18f}),h,TRIM,id);}
  return dd;}
static F TZ=-96;
static F temple(V p,Hit*h,F lim){
  F d=bx(p,{0,13,TZ-8},{19.5f,14,13});if(d>1.5f||d>lim+2)return d+.02f;F dd=1e9;V q={p.x,p.y,p.z-TZ};
  for(int i=0;i<6;i++){F y=.32f+.36f*i;if(q.y<y+4)put(dd,bx(q,{0,y,-4.0f-.42f*i-3},{17.4f-.10f*i,.19f,8.0f}),h,TRIM,900);}
  F fy=2.3f;F sp=4.1f;F cx=q.x-floorf(q.x/sp)*sp-sp*.5f;F ci=fabsf(q.x);if(ci>4*sp){cx=ci-3.5f*sp;}
  F H=11.2f;F t=cl((q.y-fy)/H);F r=1.02f-.17f*t*t;F rr=sqrtf(cx*cx+q.z*q.z);F a=atan2f(q.z,cx);F fl=rr-r+.05f*(.5f+.5f*cosf(a*18))*ss(0,.6f,q.y-fy-.6f)*ss(H-.4f,H-1.f,q.y-fy);
  put(dd,std::max(fl,std::max(fy-q.y,q.y-(fy+H)))*.9f,h,COL,901);
  put(dd,bx({cx,q.y,q.z},{0,fy+.25f,0},{1.2f,.25f,1.2f})-.04f,h,TRIM,900);put(dd,bx({cx,q.y,q.z},{0,fy+H+.1f,0},{1.25f,.42f,1.25f})-.06f,h,TRIM,900);
  F ey=fy+H+.5f;put(dd,bx(q,{0,ey+1.2f,-6},{17.0f,1.2f,7.1f})-.03f,h,TRIM,900);put(dd,bx(q,{0,ey+2.6f,-6},{17.8f,.28f,7.9f})-.04f,h,TRIM,900);
  {F dz=q.x-floorf(q.x/1.0f+.5f)*1.0f;if(ci<17.5f)put(dd,bx({dz,q.y,q.z},{0,ey+2.2f,1.35f},{.25f,.18f,.3f}),h,TRIM,900);}
  F py=ey+2.9f;F sl=.30f;F tri=std::max((fabsf(q.x)*sl+(q.y-py)-17.8f*sl)/sqrtf(1+sl*sl),std::max(py-q.y,fabsf(q.z+6)-7.6f));F in=std::max((fabsf(q.x)*sl+(q.y-py)-15.4f*sl)/sqrtf(1+sl*sl),std::max(py+.35f-q.y,1.0f-q.z));tri=std::max(tri,-in);put(dd,tri,h,TRIM,900);
  {F sun=sqrtf(q.x*q.x*.55f+(q.y-py-1.7f)*(q.y-py-1.7f))-1.25f;put(dd,std::max(sun,fabsf(q.z-1.0f)-.35f),h,TRIM,900);}
  // the wall behind, with its doors
  F back=bx(q,{0,fy+H*.5f,-9},{16.6f,H*.5f,4.0f});F dr=bx({q.x-floorf(q.x/(2*sp)+.5f)*2*sp,q.y,q.z},{0,fy+3.6f,-5},{1.5f,3.6f,.6f});F bk=std::max(back,-dr);put(dd,bk,h,STONE,902);if(h&&dr<.03f){h->m=DOOR;h->id=950+(int)floorf(q.x/(2*sp)+.5f);}
  return dd;}
struct Tw{F x,z,w,h;unsigned c;}; static std::vector<Tw> TW;
static F towers(V p,Hit*h,F lim){F d=p.z+118;if(d>2)return d+0.5f;F dd=1e9;int i=0;for(auto&t:TW){i++;F y=p.y;F e=1e9;for(int k=0;k<4;k++){F w=t.w*(1-.24f*k),hh=t.h*(.52f+.16f*k);e=std::min(e,bx(p,{t.x,hh*.5f,t.z},{w,hh*.5f,w}));}
    e=std::min(e,sdRCone(p,{t.x,t.h*.98f,t.z},{t.x,t.h*1.22f,t.z},t.w*.16f,.05f));put(dd,e*.9f,h,TOWER,i);}return dd;}
static F people(V p,Hit*h,F lim){if(p.y>2.6f)return p.y-2.2f;F ax=fabsf(p.x);F g=1.02f;F ix=floorf(p.x/g),iz=floorf(p.z/g);V l={p.x-(ix+.5f)*g,p.y,p.z-(iz+.5f)*g};
  F r=h1((int)ix,(int)iz,5);F axc=fabsf((ix+.5f)*g);bool on=axc>7.2f&&axc<14.6f&&(iz+.5f)*g>TZ+7;F dens=axc>8.4f?.88f:.45f;if(axc>13.6f)dens=.5f;on=on&&r<dens;
  F bound=std::min(g*.5f-fabsf(l.x),g*.5f-fabsf(l.z))+.13f;if(!on){return std::max(.14f,bound);}
  F jx=(h1((int)ix,(int)iz,1)-.5f)*.42f,jz=(h1((int)ix,(int)iz,2)-.5f)*.42f;F ht=1.55f+.35f*h1((int)ix,(int)iz,3);V q={l.x-jx,l.y,l.z-jz};int id=(int)(h1((int)ix,(int)iz,4)*4096);
  F d=sdRCone(q,{0,.22f,0},{0,ht-.55f,0},.21f,.24f);F hd=len(q-V{0,ht-.12f,0})-.155f;F hat=1e9;if(id%3){hat=std::max(sqrtf(q.x*q.x+q.z*q.z)-.27f,fabsf(q.y-ht+.03f)-.022f);hat=std::min(hat,std::max(sqrtf(q.x*q.x+q.z*q.z)-.16f,fabsf(q.y-ht-.09f)-.10f));}
  F dd=1e9;put(dd,d,h,PEOPLE,id*4);put(dd,hd,h,PEOPLE,id*4+1);put(dd,hat,h,PEOPLE,id*4+2);
  if(id%5==0){F s=p.x>0?-1:1;F arm=sdRCone(q,{s*.2f,ht-.55f,0},{s*.42f,ht+.12f,.05f},.075f,.06f);put(dd,arm,h,PEOPLE,id*4);}
  return std::min(dd,std::max(.05f,bound));}
static F ledge(V p,Hit*h){V q=p-V{0,EYE.y-DROP,0};F d=1e9;put(d,bx(q,{0,-.06f,-1.60f},{9,.06f,.44f})-.012f,h,STONE,990);put(d,bx(q,{0,-.17f,-1.60f},{9,.05f,.38f})-.012f,h,TRIM,990);return d;}
static F smap(V p,Hit*h=nullptr){if(LEDGE)return ledge(p,h);F d=p.y;if(h){h->m=PAVE;h->id=0;}
  {F e=std::max(p.y-.18f,7.0f-fabsf(p.x));put(d,e,h,PAVE,1);}
  for(size_t i=0;i<B.size();i++)put(d,1e9f,nullptr,0,0),[&]{Hit t=h?*h:Hit{};Hit*th=h?&t:nullptr;F e=bld(B[i],p,th,(int)i+1,d);if(e<d){d=e;if(h)*h=t;}}();
  {Hit t{};F e=temple(p,h?&t:nullptr,d);if(e<d){d=e;if(h)*h=t;}}{Hit t{};F e=towers(p,h?&t:nullptr,d);if(e<d){d=e;if(h)*h=t;}}{Hit t{};F e=people(p,h?&t:nullptr,d);if(e<d){d=e;if(h)*h=t;}}
  return d;}
static bool smarch(V o,V d,F t0,F t1,F&t,int steps,F eps){t=t0;for(int i=0;i<steps&&t<t1;i++){V p=o+d*t;if(p.y>62&&d.y>0)return false;F h=smap(p);if(h<eps*(1+t*.02f))return true;t+=std::max(h*.92f,eps);}return false;}
static V snorm(V p,F e){V a={e,-e,-e},b={-e,-e,e},c={-e,e,-e},d={e,e,e};return norm(a*smap(p+a)+b*smap(p+b)+c*smap(p+c)+d*smap(p+d));}
static V COATS[]={hex(0x2f4a86),hex(0x7a3b52),hex(0xe8b84a),hex(0x3e7f78),hex(0xf2e6d0),hex(0xc96a4a),hex(0x4a3a6a),hex(0x8fb0d8),hex(0xe79aa8),hex(0x2c2c44)};
static V albedo(const Hit&h,V p){switch(h.m){
  case STONE:case TRIM:case COL:{V c=h.id>=900||h.id<1?hex(0xf6e6cc):hex(B[h.id-1].c);if(h.m==TRIM)c=mix(c,hex(0xfff4e2),.35f);F n=noise(p*.55f)*.6f+noise(p*2.3f)*.4f;c=c*(0.90f+.16f*n);if(h.id==990){V q=p*V{1.6f,1,2.6f};V g=p*V{1,1,.45f};V w=g*2.2f+V{noise(g*2.6f),0,noise(g*2.8f+V{5,1,2})}*.9f;F v1=fabsf(w.x*.55f+w.z*1.0f-floorf(w.x*.55f+w.z)-.5f);F br=noise(g*3.4f+V{9,9,9});c=mix(hex(0x1b4c42),hex(0x2f6b5c),ss(.2f,.85f,noise(g*3.1f)*.55f+.45f*noise(g*13.f)));c=mix(c,hex(0xb9d2b4),.42f*ss(.50f,.80f,br)*ss(.022f,.004f,v1));if(h.m==TRIM)c=hex(0xd9a45a);}
    if(h.m==STONE&&h.id<900){F yy=p.y/.62f;F row=floorf(yy);F f=yy-row;F zz=(p.z+p.x)/1.5f+((int)row&1)*.5f;F g=zz-floorf(zz);if(p.y<6.2f&&(f<.07f||g<.035f))c=c*.72f;}return c;}
  case GLASS:return hex(0x3d5a86);case DOOR:return hex(0x3a3550);
  case PAVE:{V c=h.id?hex(0xd9cbbb):hex(0xb9b0b8);F n=noise(p*.7f);c=c*(.9f+.2f*n);if(h.id){F a=p.x-floorf(p.x),b=p.z*.7f-floorf(p.z*.7f);if(a<.04f||b<.04f)c=c*.85f;}
     // paper on the ground
     int ix=(int)floorf(p.x*4.2f),iz=(int)floorf(p.z*4.2f);F r=h1(ix,iz,9);if(r<.16f){F u=p.x*4.2f-ix-.5f,v=p.z*4.2f-iz-.5f;F an=h1(ix,iz,8)*6.28f;F uu=u*cosf(an)+v*sinf(an),vv=-u*sinf(an)+v*cosf(an);if(fabsf(uu)<.34f&&fabsf(vv)<.13f)c=r<.11f?hex(0xfff8ea):r<.13f?hex(0xffd052):r<.145f?hex(0xf07aa6):hex(0x6fb0f0);}
     return c;}
  case PEOPLE:{int k=h.id&3,i=h.id>>2;if(k==1){V sk[]={hex(0xf0c6a4),hex(0xc98e66),hex(0x8a5a40),hex(0xf5d6bc)};return sk[i%4];}if(k==2)return COATS[(i/7)%10]*.8f;return COATS[i%10];}
  case TOWER:return hex(TW[h.id-1].c);default:return hex(0xf0e0c8);}}
static V skyl(V d){return mix(V{.80f,.86f,1.0f},V{.30f,.48f,.95f},powf(cl(d.y),.55f));}
int main(int c,char**v){ // W H spp half_fov_x(tan) horizon(0..1 from the top) out threads seedheight
  int Wd=atoi(v[1]),Ht=atoi(v[2]),spp=atoi(v[3]);F tx=atof(v[4]),hz=atof(v[5]);int nt=atoi(v[7]);if(c>8)W=atof(v[8]);if(c>9)EYE.y=atof(v[9]);if(c>10)LEDGE=atoi(v[10]);if(c>11)DROP=atof(v[11]);
  F w=W;B={{w,w+26,-4,-25,42,0,0xf7dcb4,3.1f,3.7f,1.5f,2.3f},{w,w+26,-25.2f,-45,29,1,0xf3c9ae,3.4f,4.1f,1.7f,2.9f},{w,w+26,-45.2f,-66,37,2,0xf9e6c6,2.7f,3.5f,1.35f,2.2f},{w,w+26,-66.2f,-86,26,0,0xeecbb8,3.2f,3.8f,1.5f,2.4f},
           {-w-26,-w,-2,-24,35,2,0xf2dcc0,2.9f,3.6f,1.4f,2.3f},{-w-26,-w,-24.2f,-40,15,1,0xf6d8b0,3.4f,4.1f,1.7f,2.9f},{-w-26,-w,-40.2f,-62,33,0,0xf0d2c0,3.0f,3.6f,1.5f,2.3f},{-w-26,-w,-62.2f,-86,19,2,0xf8e4c4,2.8f,3.6f,1.35f,2.3f}};
  TW={{-15,-150,8,60,0xe9d0c0},{9,-175,9,86,0xf0dcc8},{27,-160,7,52,0xe0c8c8},{-34,-190,8,70,0xe6d2cc},{44,-210,9,74,0xead6cc}};
  std::vector<float> buf((size_t)Wd*Ht*9,0.f);std::atomic<int> row{0};F ty=tx*Ht/Wd;
  auto work=[&]{int y;while((y=row++)<Ht)for(int x=0;x<Wd;x++){unsigned s=(x*7919u+y*104729u+17)*2654435761u|1;for(int i=0;i<5;i++)rnd(s);int g=(int)ceilf(sqrtf((F)spp));V f{0,0,0},k{0,0,0};F lamp=0,al=0,dep=0;
    for(int i=0;i<g*g;i++){F jx=((i%g)+rf(s))/g,jy=((i/g)+rf(s))/g;V d=norm({((x+jx)/Wd*2-1)*tx,(hz-(y+jy)/Ht)*2*ty,-1});F t;if(!smarch(EYE,d,LEDGE?.2f:1,LEDGE?9:330,t,260,.004f))continue;al+=1;dep+=t;V p=EYE+d*t;Hit h{};smap(p,&h);F e=.004f*(1+t*.04f);V n=snorm(p,e);if(dot(n,d)>0)n=n-d*dot(n,d);V A=albedo(h,p);
      V sd=norm(SUN2+V{rf(s)-.5f,rf(s)-.5f,rf(s)-.5f}*.035f);F nl=dot(n,sd);V po=p+n*(.02f+e*2);F tt;F sh=0;if(nl>0)sh=smarch(po,sd,.02f,120,tt,110,.012f)?0:1;
      // one bounce
      F u1=rf(s),u2=rf(s)*6.2831853f;V a=norm(fabsf(n.y)<.9f?cross(n,{0,1,0}):cross(n,{1,0,0})),b=cross(n,a);F r=sqrtf(u1);V bd=norm(a*(r*cosf(u2))+b*(r*sinf(u2))+n*sqrtf(1-u1));
      V sk{0,0,0},su{0,0,0};if(smarch(po,bd,.03f,90,tt,80,.02f)){V q=po+bd*tt;Hit hh{};smap(q,&hh);V qn=snorm(q,.02f);V qa=albedo(hh,q);F ql=dot(qn,SUN2);F t3;if(ql>0&&!smarch(q+qn*.06f,SUN2,.03f,110,t3,70,.03f))su=qa*SUNC*(ql*.36f);sk=qa*V{.42f,.50f,.72f}*(.42f+.25f*qn.y);}else sk=skyl(bd);
      V ff=A*sk*.95f,kk=A*(SUNC*(std::max(nl,0.f)*sh*.36f)+su*1.0f);
      if(h.m==GLASS||h.m==DOOR){V rr=d-n*(2*dot(d,n));F fr=.10f+.8f*powf(1-cl(-dot(d,n)),4);V rc=rr.y>0.25f?skyl(rr):V{.30f,.30f,.40f};ff=ff*.45f+rc*fr*.8f;kk=kk*.5f+(rr.x>0&&rr.y<.7f?V{1.f,.75f,.45f}*(fr*.35f):V{0,0,0});F lit=h1(h.id,3,3);lamp+=h.m==GLASS?(lit<.42f?.35f+lit*1.6f:0):.8f;}
      f=f+ff;k=k+kk;}
    F n=1.f/(g*g);float*b=&buf[((size_t)y*Wd+x)*9];b[0]=f.x*n;b[1]=f.y*n;b[2]=f.z*n;b[3]=k.x*n;b[4]=k.y*n;b[5]=k.z*n;b[6]=lamp*n;b[7]=al*n;b[8]=al>0?dep/al:400;}};
  std::vector<std::thread> th;for(int i=0;i<nt;i++)th.emplace_back(work);for(auto&t:th)t.join();
  FILE*fp=fopen(v[6],"wb");int hd[2]={Wd,Ht};fwrite(hd,4,2,fp);fwrite(buf.data(),4,buf.size(),fp);fclose(fp);}
