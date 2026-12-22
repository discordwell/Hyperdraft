// A small signed-distance renderer for things made of vinyl and air.
#pragma once
#include <cmath>
#include <vector>
#include <string>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <algorithm>
#include <thread>
#include <atomic>
#include <functional>
typedef float F;
struct V{F x,y,z;};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}
static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator-(V a){return{-a.x,-a.y,-a.z};}
static inline V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};}
static inline V operator*(F s,V a){return a*s;}
static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline V operator/(V a,V b){return{a.x/b.x,a.y/b.y,a.z/b.z};}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline F len(V a){return sqrtf(dot(a,a));}
static inline V norm(V a){F l=len(a);return l>1e-12f?a*(1/l):V{0,1,0};}
static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;}
static inline V mix(V a,V b,F t){return a*(1-t)+b*t;}
static inline F mixf(F a,F b,F t){return a*(1-t)+b*t;}
static inline F ss(F a,F b,F x){F t=cl((x-a)/(b-a));return t*t*(3-2*t);}
struct M3{V x,y,z;}; // rows
static inline V mul(const M3&m,V p){return{dot(m.x,p),dot(m.y,p),dot(m.z,p)};}
static inline V tmul(const M3&m,V p){return m.x*p.x+m.y*p.y+m.z*p.z;}
static inline M3 mm(const M3&a,const M3&b){M3 r;V c0=mul(a,{b.x.x,b.y.x,b.z.x}),c1=mul(a,{b.x.y,b.y.y,b.z.y}),c2=mul(a,{b.x.z,b.y.z,b.z.z});
  r.x={c0.x,c1.x,c2.x};r.y={c0.y,c1.y,c2.y};r.z={c0.z,c1.z,c2.z};return r;}
static const F D2R=0.01745329f;
static inline M3 rx(F d){F c=cosf(d*D2R),s=sinf(d*D2R);return{{1,0,0},{0,c,-s},{0,s,c}};}
static inline M3 ry(F d){F c=cosf(d*D2R),s=sinf(d*D2R);return{{c,0,s},{0,1,0},{-s,0,c}};}
static inline M3 rz(F d){F c=cosf(d*D2R),s=sinf(d*D2R);return{{c,-s,0},{s,c,0},{0,0,1}};}
static const M3 I3={{1,0,0},{0,1,0},{0,0,1}};
static inline F lin(F c){return c<=0.04045f?c/12.92f:powf((c+0.055f)/1.055f,2.4f);}
static inline V hex(unsigned h){return{lin(((h>>16)&255)/255.f),lin(((h>>8)&255)/255.f),lin((h&255)/255.f)};}
static inline unsigned rnd(unsigned&s){s^=s<<13;s^=s>>17;s^=s<<5;return s;}
static inline F rf(unsigned&s){return (rnd(s)&0xffffff)/16777216.f;}
static inline F h1(int a,int b=0,int c=0){unsigned h=a*374761393u+b*668265263u+c*2147483647u+1013904223u;h=(h^(h>>13))*1274126177u;h^=h>>16;return (h&0xffffff)/16777216.f;}
static F noise(V p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);F u=p.x-x,v=p.y-y,w=p.z-z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  auto L=[&](int k){F a=mixf(h1(x,y,z+k),h1(x+1,y,z+k),u),b=mixf(h1(x,y+1,z+k),h1(x+1,y+1,z+k),u);return mixf(a,b,v);};return mixf(L(0),L(1),w);}

struct Mat{V c,c2;int pat=0;F gloss=1,metal=0,glow=1,crinkle=0;};
// pat: 0 plain, 1 every other gore in c2, 2 one gore in three, 3 gores 'belly' (lower half) c2, 4 rings along the axis
enum{ELL,CONE,BOX,TORUS,CYL};
struct Prim{int t,m;F k;V a,b;F ra,rb;M3 R;V rad;int gn=0;F ga=0;V ax{0,1,0},ref{0,0,1};F gR=1;V bc;F br;int hard=0;F ph=0;V cn{0,0,0};F co=0;};
struct Model{
  std::vector<Prim> p; std::vector<Mat> mats; M3 X=I3; V T{0,0,0};
  int gn=0;F ga=0;int gax=0;F gph=0; // gores for what is added next
  int mat(Mat m){mats.push_back(m);return mats.size()-1;}
  void gores(int n=0,F a=0,int ax=0,F ph=0){gn=n;ga=a;gax=ax;gph=ph;}
  void add(Prim q){q.a=mul(X,q.a)+T;q.b=mul(X,q.b)+T;q.gn=gn;q.ga=ga;q.ph=gph;
    if(q.t==ELL||q.t==BOX||q.t==TORUS){q.R=mm(q.R,M3{{X.x.x,X.y.x,X.z.x},{X.x.y,X.y.y,X.z.y},{X.x.z,X.y.z,X.z.z}});q.bc=q.a;q.br=q.t==ELL?std::max(q.rad.x,std::max(q.rad.y,q.rad.z)):q.t==TORUS?q.rad.x+q.rad.y:len(q.rad)+q.ra;}
    else{q.bc=(q.a+q.b)*0.5f;q.br=len(q.b-q.a)*0.5f+std::max(q.ra,q.rb);q.ax=norm(q.b-q.a);}
    p.push_back(q);}
  void ell(int m,F k,V c,V r,M3 Rot=I3){Prim q;q.t=ELL;q.m=m;q.k=k;q.a=c;q.b=c;q.rad=r;q.ra=q.rb=0;
    q.R={{Rot.x.x,Rot.y.x,Rot.z.x},{Rot.x.y,Rot.y.y,Rot.z.y},{Rot.x.z,Rot.y.z,Rot.z.z}};q.gR=gax==0?std::min(r.y,r.z):gax==1?std::min(r.x,r.z):std::min(r.x,r.y);q.hard=gax;add(q);}
  void box(int m,F k,V c,V r,F round,M3 Rot=I3){ell(m,k,c,r,Rot);Prim&q=p.back();q.t=BOX;q.ra=round;q.br=len(r)+round;}
  void cyl(int m,F k,V a,V b,F r,F round=.02f,V ref={0,0,1}){cone(m,k,a,b,r,r,ref);Prim&q=p.back();q.t=CYL;q.rb=round;q.br=len(q.b-q.a)*.5f+r;}
  void cut(size_t from,V n,V at){V N=mul(X,n);F o=dot(N,mul(X,at)+T);for(size_t i=from;i<p.size();i++){p[i].cn=N;p[i].co=o;}} // what lies beyond the plane is gone
  void torus(int m,F k,V c,F R,F r,M3 Rot=I3){ell(m,k,c,{R,r,0},Rot);Prim&q=p.back();q.t=TORUS;q.br=R+r;} // axis is local y
  void cone(int m,F k,V a,V b,F ra,F rb,V ref={0,0,1}){Prim q;q.t=CONE;q.m=m;q.k=k;q.a=a;q.b=b;q.ra=ra;q.rb=rb;q.gR=std::max(ra,rb);q.ref=norm(mul(X,ref));add(q);}
  void tube(int m,F k,std::vector<V> pts,std::vector<F> r,int sub=5,F kin=0.05f){
    int n=pts.size();auto P=[&](int i){return pts[std::max(0,std::min(n-1,i))];};auto Rr=[&](int i){return r[std::max(0,std::min(n-1,i))];};
    V last=pts[0];F lr=r[0];bool first=true;
    for(int i=0;i<n-1;i++)for(int s=1;s<=sub;s++){F t=s/(F)sub;V a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);
      V q=(b*2+(c-a)*t+(a*2-b*5+c*4-d)*(t*t)+(b*3-a-c*3+d)*(t*t*t))*0.5f;F u=t*t*(3-2*t);F rr=mixf(Rr(i),Rr(i+1),u);
      cone(m,first?k:kin,last,q,lr,rr);first=false;last=q;lr=rr;}
  }
  void sym(std::function<void(F)> f){f(1);f(-1);}
};
static inline F sdEll(V p,V r){F k0=len(p/r);if(k0<1e-4f)return -std::min(r.x,std::min(r.y,r.z));F k1=len(p/(r*r));return k0*(k0-1)/k1;}
static inline F sdRCone(V p,V a,V b,F r1,F r2){V ba=b-a;F l2=dot(ba,ba);if(l2<1e-10f)return len(p-a)-std::max(r1,r2);F rr=r1-r2,a2=l2-rr*rr,il2=1/l2;V pa=p-a;F y=dot(pa,ba),z=y-l2;V xp=pa*l2-ba*y;F x2=dot(xp,xp),y2=y*y*l2,z2=z*z*l2;
  F k=(rr>0?1:rr<0?-1:0)*rr*rr*x2;if((z>0?1:-1)*a2*z2>k)return sqrtf(x2+z2)*il2-r2;if((y>0?1:-1)*a2*y2<k)return sqrtf(x2+y2)*il2-r1;return (sqrtf(std::max(0.f,x2*a2*il2))+y*rr)*il2-r1;}
struct Gore{F th,rho,along;};
static inline Gore gore(const Prim&q,V p){Gore g;if(q.t==TORUS){V l=mul(q.R,p-q.a);g.th=atan2f(l.z,l.x)+q.ph;g.rho=1;g.along=l.y;return g;}if(q.t==ELL){V l=mul(q.R,p-q.a);F u,v,w;if(q.hard==0){u=l.y;v=l.z;w=l.x;}else if(q.hard==1){u=l.x;v=l.z;w=l.y;}else{u=l.x;v=l.y;w=l.z;}g.th=atan2f(v,u)+q.ph;g.rho=sqrtf(u*u+v*v);g.along=w;}
  else{V e=norm(q.ref-q.ax*dot(q.ref,q.ax)),f=cross(q.ax,e);V l=p-q.a;F u=dot(l,e),v=dot(l,f);g.th=atan2f(v,u)+q.ph;g.rho=sqrtf(u*u+v*v);g.along=dot(l,q.ax);}return g;}
static inline F prim(const Prim&q,V p){F d;
  switch(q.t){case ELL:d=sdEll(mul(q.R,p-q.a),q.rad);break;case CONE:d=sdRCone(p,q.a,q.b,q.ra,q.rb);break;
  case CYL:{V l=p-(q.a+q.b)*.5f;F y=dot(l,q.ax);F x=sqrtf(std::max(0.f,dot(l,l)-y*y))-q.ra+q.rb;y=fabsf(y)-len(q.b-q.a)*.5f+q.rb;d=std::min(std::max(x,y),0.f)+sqrtf(std::max(x,0.f)*std::max(x,0.f)+std::max(y,0.f)*std::max(y,0.f))-q.rb;break;}
  case BOX:{V l=mul(q.R,p-q.a);V e={fabsf(l.x)-q.rad.x,fabsf(l.y)-q.rad.y,fabsf(l.z)-q.rad.z};d=len({std::max(e.x,0.f),std::max(e.y,0.f),std::max(e.z,0.f)})+std::min(std::max(e.x,std::max(e.y,e.z)),0.f)-q.ra;break;}
  default:{V l=mul(q.R,p-q.a);F a=sqrtf(l.x*l.x+l.z*l.z)-q.rad.x;d=sqrtf(a*a+l.y*l.y)-q.rad.y;}}
  if(q.gn&&d<0.25f&&d>-0.25f){Gore g=gore(q,p);F s=fabsf(sinf(g.th*q.gn*0.5f));F lob=sqrtf(s+0.002f);d-=q.ga*(lob-0.75f)*cl(g.rho/(q.gR*0.75f));}
  if(q.cn.x||q.cn.y||q.cn.z)d=std::max(d,dot(p,q.cn)-q.co);
  return d;}
static F map(const Model&M,V p,int*own=nullptr){F d=1e9,best=1e9;for(size_t i=0;i<M.p.size();i++){const Prim&q=M.p[i];V o=p-q.bc;F far=d+q.k;F rr=q.br+q.ga+far;if(d<1e8&&(rr<=0||dot(o,o)>rr*rr))continue;
    F e=prim(q,p);if(own&&e<best){best=e;*own=i;}if(q.k>0){F h=std::max(q.k-fabsf(d-e),0.f)/q.k;d=std::min(d,e)-h*h*q.k*0.25f;}else d=std::min(d,e);}return d;}
