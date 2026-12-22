#pragma once
#include "rt.h"
// The light of the street: a low sun over the left shoulder, blue sky above, warm stone and paving below.
static const V SUN=norm({-0.62f,0.62f,0.50f}); static const V SUNC={3.0f,2.45f,1.75f};
static V env(V d){ // what a shiny skin sees around it, without the sun
  F y=d.y; V sky=mix(V{0.62f,0.80f,1.0f},V{0.10f,0.26f,0.78f},powf(cl(y),0.6f));
  V ground=mix(V{0.62f,0.50f,0.42f},V{0.20f,0.17f,0.22f},cl(-y*1.6f));
  // the canyon: walls left and right, open sky in front and at the far end
  F side=fabsf(d.x)/(sqrtf(d.x*d.x+d.z*d.z)+1e-4f); F top=0.72f*ss(0.35f,0.9f,side);
  V c=y>0?sky:ground; F edge=ss(top+0.10f,top-0.10f,y)*ss(-0.22f,0.02f,y);
  if(edge>0){V wall=d.x>0?V{1.05f,0.80f,0.55f}:V{0.24f,0.24f,0.42f};F a=atan2f(d.z,fabsf(d.x))*2.2f;F f=a-floorf(a);F w=ss(.15f,.40f,f)*ss(.85f,.60f,f);wall=mix(wall,V{0.16f,0.17f,0.26f},w*0.45f);c=mix(c,wall,edge);}
  return c;}
struct Out{V fill,key;F a;};
struct Cam{V o;F half;V c;};
static bool march(const Model&M,V o,V d,F t0,F t1,F&t,int steps=110,F eps=0.0012f){t=t0;for(int i=0;i<steps&&t<t1;i++){F h=map(M,o+d*t);if(h<eps)return true;t+=std::max(h*0.82f,eps);}return false;}
static F shadow(const Model&M,V p,V l,F maxt=5){F t=0.02f,r=1;for(int i=0;i<44&&t<maxt;i++){F h=map(M,p+l*t);r=std::min(r,14*h/t);if(r<0.02f)return 0;t+=std::max(0.02f,h*0.85f);}return cl(r);}
static V normal(const Model&M,V p,F e=0.0015f){V a={e,-e,-e},b={-e,-e,e},c={-e,e,-e},d={e,e,e};return norm(a*map(M,p+a)+b*map(M,p+b)+c*map(M,p+c)+d*map(M,p+d));}
static F bumpf(const Prim&q,const Mat&m,V p,F slack){F b=0;if(q.gn){Gore g=gore(q,p);F st=g.th*q.gn/6.2831853f;F s=fabsf(st-floorf(st+0.5f))*6.2831853f/q.gn*g.rho;
    F n=noise(V{g.along*16,floorf(st+0.5f)*7.3f,g.rho*3}+V{3,5,7});b+=exp(-s/0.045f)*sinf(g.along*62+n*9)*0.0045f*(0.55f+slack);}
  if(m.crinkle>0){b+=m.crinkle*0.010f*(fabsf(noise(p*9.f)-0.5f)+0.5f*fabsf(noise(p*21.f+V{7,1,3})-0.5f));}
  if(slack>0)b+=slack*0.03f*fabsf(noise(V{p.x*4.5f,p.y*6,p.z*4.5f})-0.5f);
  return b;}
static void shade(const Model&M,V p,V v,F slack,V&fill,V&key,int depth=0){
  int own=0;map(M,p,&own);const Prim&q=M.p[own];const Mat&m=M.mats[q.m];V n=normal(M,p);
  // seams and creases
  F seam=0;V A=m.c;
  if(q.gn){Gore g=gore(q,p);F st=g.th*q.gn/6.2831853f;F nr=floorf(st+0.5f);F s=fabsf(st-nr)*6.2831853f/q.gn*g.rho;seam=ss(0.011f,0.003f,s);int gi=((int)floorf(st)%q.gn+q.gn)%q.gn;
    if(m.pat==1&&gi%2)A=m.c2;if(m.pat==2&&gi%3==0)A=m.c2;if(m.pat==5){A=gi%3==0?m.c:gi%3==1?m.c2:m.c*0.5f+m.c2*0.5f;}
    if(m.pat==6){F r=g.rho*24;A=mix(A,m.c2,.5f+.5f*sinf(r*6.28f));seam=0;}
    if(m.pat==4){F r=g.along*3.2f;if((int)floorf(r)&1)A=m.c2;}}
  {F e=0.004f;F b0=bumpf(q,m,p,slack);V gr={bumpf(q,m,p+V{e,0,0},slack)-b0,bumpf(q,m,p+V{0,e,0},slack)-b0,bumpf(q,m,p+V{0,0,e},slack)-b0};gr=gr*(1/e);gr=gr-n*dot(gr,n);n=norm(n-gr);}
  F nv=cl(dot(n,-v),0.02f,1);F nl=dot(n,SUN);
  F sh=nl>-0.25f?shadow(M,p+n*0.035f,SUN):0;
  F ao=1;{F s=0;F w=1;for(int i=1;i<=5;i++){F h=0.035f*i*i*0.55f+0.01f;s+=w*std::max(0.f,h-map(M,p+n*h));w*=0.62f;}ao=cl(1-1.5f*s);}
  V sat=A*A*(1/(std::max(A.x,std::max(A.y,A.z))+0.02f)); // the skin's own colour with light behind it
  F up=n.y*0.5f+0.5f;V amb=mix(V{0.62f,0.47f,0.38f},V{0.42f,0.56f,0.92f},ss(0.05f,0.95f,up))*0.85f;amb=amb+V{0.20f,0.20f,0.22f}*cl(n.z);
  V Dfill=A*amb*(0.25f+0.75f*ao);
  F w=0.30f;F dif=cl((nl+w)/(1+w));dif=dif*sqrtf(dif);F shm=mixf(1,sh,ss(-0.1f,0.25f,nl));
  V Dkey=A*SUNC*(dif*shm*0.36f);
  Dkey=Dkey+sat*SUNC*(m.glow*(0.050f+0.10f*cl(-nl)+0.06f*powf(1-nv,2))*(0.4f+0.6f*ao));
  Dfill=Dfill+sat*V{0.5f,0.6f,0.9f}*(0.10f*m.glow*powf(1-nv,2)*ao);
  V r=v-n*(2*dot(v,n));F fr=0.045f+0.75f*powf(1-nv,5);fr*=m.gloss;
  V refl=env(r);F ro=1;{F t;if(march(M,p+n*0.02f,r,0.02f,3.f,t,30,0.004f)){ro=0;V p2=p+n*0.02f+r*t;int o2=0;map(M,p2,&o2);refl=M.mats[M.p[o2].m].c*0.45f;}}
  if(m.metal>0&&ro>0)refl=(refl*2+env(norm(r+n*.35f))+env(norm(r+V{0,.3f,0})))*.25f;V Skey{0,0,0};F rl=cl(dot(r,SUN));F s1=powf(rl,900)*26+powf(rl,120)*1.5f;F s2=powf(rl,14)*0.16f;F sp=(s1*0.55f+s2)*m.gloss*sh;
  if(m.metal>0){V tint=mix(V{1,1,1},m.c*1.25f,0.92f);V spec=refl*tint*(0.95f);Dfill=mix(Dfill,spec*(0.45f+0.55f*ao),m.metal);Dkey=mix(Dkey,A*SUNC*(0.20f*dif*shm+0.035f)+(ro>0?env(r)*tint*0.55f:V{0,0,0}),m.metal);Skey=SUNC*tint*(sp*1.6f);}
  else{Dfill=Dfill*(1-fr)+refl*fr;Skey=SUNC*sp*0.55f;}
  fill=Dfill*(1-seam*0.45f);key=Dkey*(1-seam*0.35f)+Skey*(1-seam*0.6f);}
static void render(const Model&M,V c,F half,int W,int H,int spp,F slack,const char*out,int threads,F camy=0){
  F maxr=0;for(auto&q:M.p)maxr=std::max(maxr,len(q.bc-c)+q.br+0.3f);
  V o={c.x,c.y+camy,c.z+11};std::vector<float> buf(W*H*7,0.f);std::atomic<int> row{0};
  auto work=[&]{int y;while((y=row++)<H)for(int x=0;x<W;x++){V f{0,0,0},k{0,0,0};F a=0;unsigned s=x*7919u+y*104729u+17;s=s*2654435761u|1;for(int i=0;i<5;i++)rnd(s);
      int g=(int)ceilf(sqrtf((F)spp));for(int i=0;i<g*g;i++){F jx=((i%g)+rf(s))/g,jy=((i/g)+rf(s))/g;V t={c.x+((x+jx)/W*2-1)*half*W/H,c.y-((y+jy)/H*2-1)*half,c.z};V d=norm(t-o);
        V oc=o-c;F b=dot(oc,d),cc=dot(oc,oc)-maxr*maxr,D=b*b-cc;if(D<0)continue;D=sqrtf(D);F h;if(!march(M,o,d,std::max(0.f,-b-D),-b+D,h))continue;
        V ff,kk;shade(M,o+d*h,d,slack,ff,kk);F mx=6;ff={std::min(ff.x,mx),std::min(ff.y,mx),std::min(ff.z,mx)};kk={std::min(kk.x,mx),std::min(kk.y,mx),std::min(kk.z,mx)};
        // tone per sample, so that highlights keep clean edges
        f=f+ff;k=k+kk;a+=1;}
      F n=1.f/(g*g);float*b=&buf[(y*W+x)*7];b[0]=f.x*n;b[1]=f.y*n;b[2]=f.z*n;b[3]=k.x*n;b[4]=k.y*n;b[5]=k.z*n;b[6]=a*n;}};
  std::vector<std::thread> th;for(int i=0;i<threads;i++)th.emplace_back(work);for(auto&t:th)t.join();
  FILE*fp=fopen(out,"wb");int hd[2]={W,H};fwrite(hd,4,2,fp);fwrite(buf.data(),4,buf.size(),fp);fclose(fp);}
