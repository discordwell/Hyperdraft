#pragma once
#include "rt.h"
struct Shot{F cx=0,cy=0,half=1.6f,asp=1,slack=0;std::vector<std::pair<std::string,V>> at;};
typedef std::vector<V> VV; typedef std::vector<F> VF;
// Forward is +x, up is +y, the near side is +z (then the whole thing is turned by M.X).
// f: how much air is in it. 0 as it comes, 1 fit to burst.
static int WHITE,BLACK,SHINE;
static void eye(Model&M,V c,V n,F r,F pup,V look={0,0,0},F lid=0,int lidm=0,F tilt=0){
  n=norm(n);V u=norm(cross({0,1,0},n)),w=cross(n,u);M3 R={{u.x,w.x,n.x},{u.y,w.y,n.y},{u.z,w.z,n.z}};
  M.gores();M.ell(WHITE,0,c,{r,r*1.12f,r*0.42f},R);
  V pc=c+n*(r*0.30f)+look*r;M.ell(BLACK,0,pc,{r*pup,r*pup*1.12f,r*0.22f},R);
  M.ell(SHINE,0,pc+n*(r*0.18f)+u*(-r*pup*0.38f)+w*(r*pup*0.42f),{r*pup*0.30f,r*pup*0.30f,r*0.10f},R);
  if(lid>0){V up=norm(w+u*tilt);V side=norm(cross(up,n));V m=c+up*(r*(1.02f-lid))+n*(r*0.24f);M.cone(lidm,0,m-side*(r*0.95f)-up*(r*0.10f),m+side*(r*0.95f)-up*(r*0.10f),r*0.24f,r*0.24f);}
}
static void basics(Model&M){WHITE=M.mat({hex(0xffffff)});BLACK=M.mat({hex(0x120a14)});SHINE=M.mat({V{3,3,3}});}
static void leg(Model&M,int skin,int hoof,V hip,V knee,V foot,F r0,F r1,F r2){
  M.gores(6,0.018f);M.cone(skin,0.10f,hip,knee,r0,r1);M.cone(skin,0.03f,knee,foot,r1,r2);M.gores();V d=norm(foot-knee);if(hoof>=0)M.cone(hoof,0,foot+d*(r2*0.45f),foot+d*(r2*1.35f),r2*.97f,r2*1.04f);}
static void mark(Model&M,Shot&s,const char*n,V p){s.at.push_back({n,mul(M.X,p)+M.T});}

static void bull(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0xf26a1a),hex(0xfb9d35),1}),face=M.mat({hex(0xf2741d)}),muz=M.mat({hex(0xffe3b8)}),horn=M.mat({hex(0xfff3d6),{},0,1.1f}),hoof=M.mat({hex(0x5a2740)}),dark=M.mat({hex(0x3a1626),{},0,.6f}),brass=M.mat({hex(0xf2c14a),{},0,1.4f,.9f}),brow=M.mat({hex(0xa83a0a)});
  M.X=mm(rx(9),ry(-36));F b=1+0.62f*f,up=.06f*f;
  M.gores(12,0.045f*(1+0.4f*f),0,0.26f);
  M.ell(skin,0,{-0.20f,0.02f+up,0},{0.98f*(1+0.12f*f),0.60f*b,0.58f*b});
  M.ell(skin,0.22f,{0.38f,0.26f+up,0},{0.62f*(1+.22f*f),0.62f*b,0.58f*b},rz(-14));
  M.ell(skin,0.18f,{-0.82f,0.06f+up,0},{0.52f*(1+.35f*f),0.53f*b,0.51f*b});
  F ly=-0.32f-0.26f*f,sp=0.33f+0.16f*f,lr=1+0.22f*f,sh=1-.35f*f;
  leg(M,skin,hoof,{0.52f,ly,sp},{0.86f,ly-0.40f*sh,sp+.02f},{0.74f,ly-0.68f*sh,sp+.02f},.27f*lr,.20f*lr,.16f*lr);
  leg(M,skin,hoof,{0.45f,ly,-sp},{0.70f,ly-0.36f*sh,-sp},{0.60f,ly-0.58f*sh,-sp},.27f*lr,.20f*lr,.16f*lr);
  leg(M,skin,hoof,{-0.85f,ly,sp},{-0.90f,ly-0.40f*sh,sp+.03f},{-1.10f,ly-0.66f*sh,sp+.03f},.29f*lr,.20f*lr,.16f*lr);
  leg(M,skin,hoof,{-0.90f,ly,-sp},{-1.08f,ly-0.36f*sh,-sp},{-1.32f,ly-0.54f*sh,-sp},.29f*lr,.20f*lr,.16f*lr);
  F tx=-.20f*f;M.tube(skin,0.05f,{{-1.22f+tx,.25f+up,0},{-1.50f+tx,.52f+up,.05f},{-1.66f+tx,.40f+up,.12f},{-1.80f+tx,.64f+up,.1f}},{.085f,.06f,.05f,.05f});M.ell(dark,0.02f,{-1.85f+tx,.77f+up,.1f},{.10f,.16f,.10f},rz(20));
  F h=1.10f+0.05f*f;V H={1.22f+.24f*f,0.12f+.02f*f,0};
  M.gores(8,0.02f,0,0.39f);M.ell(face,0.10f,H,{0.46f*h,0.40f*h,0.40f*h},rz(-18));M.gores();
  M.ell(muz,0.03f,H+V{0.33f*h,-0.17f*h,0},{0.27f*h,0.23f*h,0.31f*h},rz(-18));
  M.sym([&](F z){M.ell(dark,0,H+V{0.555f*h,-0.12f*h,.13f*z*h},{.05f,.065f,.05f},rz(-18));
    M.tube(horn,0.02f,{H+V{-.10f,.26f*h,.24f*z*h},H+V{-.06f,.40f*h,.58f*z*h},H+V{.10f,.66f*h,.74f*z*h},H+V{.30f,.84f*h,.66f*z*h}},{.145f,.135f,.09f,.018f},5,0.0f);
    M.ell(face,0.03f,H+V{-.22f,.10f*h,.50f*z*h},{.10f,.09f,.22f},mm(ry(-25*z),rx(-18*z)));
    eye(M,H+V{.29f*h,.15f*h,.23f*z*h},{.80f,.36f,.55f*z},.125f,.58f-.30f*f,{.10f,-.08f,-.12f*z},.32f*(1-.8f*f),brow,0.50f*z);});
  M.torus(brass,0,H+V{0.60f*h,-0.30f*h,0},.105f,.026f,rz(70));
  s.half=1.62f;s.asp=1.36f;s.cx=0.02f;s.cy=-0.06f;s.slack=std::max(0.f,0.25f-f);
  mark(M,s,"rope",{-.05f,-.58f*b+up,0});mark(M,s,"chest",{.55f,-.25f,.62f*b});mark(M,s,"flank",{-.55f,0,.55f*b});
}
static void calf(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0xff8f7a),hex(0xffb99c),1}),face=M.mat({hex(0xffa98c)}),muz=M.mat({hex(0xfff0dc)}),horn=M.mat({hex(0xfff3d6)}),hoof=M.mat({hex(0x7a3550)}),dark=M.mat({hex(0x4a1d30),{},0,.6f}),patch=M.mat({hex(0xfff2e2)}),tuft=M.mat({hex(0xd45a4a)});
  M.X=mm(rx(8),ry(-34));F b=1+0.72f*f,up=.05f*f;
  M.gores(10,0.040f*(1+.4f*f),0,.2f);M.ell(skin,0,{-0.18f,0,0},{0.70f*(1+.18f*f),0.50f*b,0.48f*b});M.ell(skin,0.16f,{.22f,.10f,0},{.45f*(1+.25f*f),.47f*b,.45f*b});
  F ly=-0.26f-.24f*f,sp=.26f+.14f*f,lr=1+.2f*f,sh=1-.3f*f;
  leg(M,skin,hoof,{.32f,ly,sp},{.42f,ly-.30f*sh,sp+.04f},{.38f,ly-.52f*sh,sp+.06f},.22f*lr,.17f*lr,.14f*lr);leg(M,skin,hoof,{.30f,ly,-sp},{.50f,ly-.26f*sh,-sp},{.56f,ly-.46f*sh,-sp},.22f*lr,.17f*lr,.14f*lr);
  leg(M,skin,hoof,{-.60f,ly,sp},{-.64f,ly-.30f*sh,sp+.04f},{-.74f,ly-.52f*sh,sp+.06f},.23f*lr,.17f*lr,.14f*lr);leg(M,skin,hoof,{-.60f,ly,-sp},{-.78f,ly-.26f*sh,-sp},{-.92f,ly-.42f*sh,-sp},.23f*lr,.17f*lr,.14f*lr);
  F tx=-.2f*f;M.tube(skin,.04f,{{-.85f+tx,.15f,0},{-1.05f+tx,.36f,.03f},{-1.02f+tx,.60f,.05f}},{.06f,.045f,.04f});M.ell(tuft,.02f,{-1.02f+tx,.70f,.05f},{.08f,.13f,.08f});
  F h=1.06f;V H={.80f+.20f*f,.38f+.10f*f,0};
  M.gores(8,.02f,0,.39f);M.ell(face,.10f,H,{.46f*h,.43f*h,.43f*h});M.gores();M.ell(muz,.03f,H+V{.33f,-.16f,0},{.25f,.21f,.31f});M.ell(patch,0.01f,H+V{.20f,.25f,0},{.26f,.20f,.13f},rz(-40));
  M.ell(tuft,.03f,H+V{.02f,.46f,0},{.16f,.12f,.13f});
  M.sym([&](F z){M.ell(dark,0,H+V{.545f,-.12f,.11f*z},{.04f,.055f,.04f});M.tube(horn,.02f,{H+V{-.06f,.36f,.22f*z},H+V{-.05f,.50f,.33f*z},H+V{.0f,.62f,.36f*z}},{.09f,.07f,.03f},4,0);
    M.ell(face,.03f,H+V{-.10f,.14f,.52f*z},{.10f,.10f,.24f},mm(ry(-15*z),rx(12*z)));eye(M,H+V{.33f,.10f,.24f*z},{.80f,.20f,.52f*z},.135f,.68f-.36f*f,{.08f,.0f,-.10f*z});});
  s.half=1.42f;s.asp=1.2f;s.cx=.04f;s.cy=.0f;s.slack=std::max(0.f,.3f-f);
  mark(M,s,"rope",{0,-.5f*b,0});
}
static void golden(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0xffd052),hex(0xffd052),0,1.5f,.70f,.9f,1}),horn=M.mat({hex(0xfff0c8)}),hoof=M.mat({hex(0xfff0c8)}),dark=M.mat({hex(0x5a2a10),{},0,.6f}),gar=M.mat({hex(0x3f9e5a)}),fl=M.mat({hex(0xfff6ea)}),fl2=M.mat({hex(0xf28bb0)});
  M.X=mm(rx(8),ry(-32));F b=1+0.62f*f;
  M.gores(10,0.05f,0,.3f);M.ell(skin,0,{-0.25f,-.05f,0},{0.72f*(1+.15f*f),0.48f*b,0.46f*b});M.ell(skin,0.16f,{.18f,.08f,0},{.44f*(1+.2f*f),.50f*b,.46f*b},rz(20));
  M.gores(8,.03f);M.cone(skin,.12f,{.28f,.22f,0},{.56f,.72f,0},.36f*(1+.2f*f),.27f);
  F ly=-0.30f-.2f*f,sp=.25f+.12f*f,lr=1+.2f*f,sh=1-.3f*f;
  leg(M,skin,hoof,{.28f,ly,sp},{.32f,ly-.36f*sh,sp+.02f},{.30f,ly-.66f*sh,sp+.02f},.21f*lr,.155f*lr,.13f*lr);leg(M,skin,hoof,{.30f,ly,-sp},{.44f,ly-.34f*sh,-sp},{.46f,ly-.62f*sh,-sp},.21f*lr,.155f*lr,.13f*lr);
  leg(M,skin,hoof,{-.70f,ly,sp},{-.74f,ly-.36f*sh,sp+.02f},{-.80f,ly-.66f*sh,sp+.02f},.23f*lr,.155f*lr,.13f*lr);leg(M,skin,hoof,{-.70f,ly,-sp},{-.62f,ly-.34f*sh,-sp},{-.62f,ly-.62f*sh,-sp},.23f*lr,.155f*lr,.13f*lr);
  M.gores();M.tube(skin,.04f,{{-.92f-.15f*f,.12f,0},{-1.12f-.15f*f,.0f,.03f},{-1.14f-.15f*f,-.34f,.05f}},{.06f,.045f,.04f});M.ell(skin,.02f,{-1.14f-.15f*f,-.45f,.05f},{.08f,.14f,.08f});
  V H={.72f,.92f,0};M.gores(8,.02f,0,.39f);M.ell(skin,.08f,H,{.40f,.32f,.32f},rz(-14));M.gores();M.ell(skin,.03f,H+V{.30f,-.12f,0},{.22f,.18f,.23f},rz(-14));
  M.sym([&](F z){M.ell(dark,0,H+V{.50f,-.13f,.09f*z},{.035f,.045f,.035f});M.tube(horn,.02f,{H+V{-.08f,.26f,.17f*z},H+V{-.06f,.42f,.30f*z},H+V{.04f,.58f,.28f*z}},{.085f,.07f,.02f},4,0);
    M.ell(skin,.03f,H+V{-.16f,.10f,.42f*z},{.09f,.08f,.20f},rx(-14*z));eye(M,H+V{.23f,.09f,.21f*z},{.75f,.25f,.6f*z},.10f,.62f,{.0f,-.15f,0},.55f,skin,0);});
  // a garland of flowers round the neck
  for(int i=0;i<14;i++){F a=i*6.2831853f/14;V c={.44f+.12f*sinf(a)*-1,.40f+.16f*sinf(a),.42f*cosf(a)*(1+.15f*f)};c=c+V{.30f*(0.5f-.5f*sinf(a))+.0f,-.10f,0};M.ell(i%2?fl:fl2,.02f,c,{.085f,.085f,.085f});}
  s.half=1.58f;s.asp=.9f;s.cx=.0f;s.cy=.14f;mark(M,s,"rope",{-.1f,-.5f*b,0});mark(M,s,"head",H+V{-.05f,.5f,0});
}
static void stag(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0xd9427f),hex(0xf07aa6),1}),face=M.mat({hex(0xe65c92)}),muz=M.mat({hex(0xffe8ea)}),horn=M.mat({hex(0xffe9b8),{},0,1.1f}),hoof=M.mat({hex(0x4a1f4a)}),dark=M.mat({hex(0x3a1030),{},0,.6f}),spot=M.mat({hex(0xffe8ea)}),brow=M.mat({hex(0x9c2458)});
  M.X=mm(rx(8),ry(-34));F b=1+0.70f*f;
  M.gores(10,0.036f*(1+.4f*f),0,.2f);M.ell(skin,0,{-0.22f,.0f,0},{0.78f*(1+.15f*f),0.42f*b,0.40f*b});M.ell(skin,0.16f,{.30f,.08f,0},{.42f*(1+.25f*f),.44f*b,.40f*b});
  M.gores(8,.02f);M.cone(skin,.14f,{.46f,.20f,0},{.78f,.80f,0},.32f*(1+.25f*f),.19f*(1+.1f*f));
  F ly=-.24f-.24f*f,sp=.22f+.14f*f,lr=1+.25f*f,sh=1-.3f*f;
  leg(M,skin,hoof,{.42f,ly,sp},{.78f,ly-.18f*sh,sp+.02f},{.70f,ly-.52f*sh,sp+.02f},.19f*lr,.13f*lr,.10f*lr);leg(M,skin,hoof,{.42f,ly,-sp},{.86f,ly-.06f*sh,-sp},{.98f,ly-.38f*sh,-sp},.19f*lr,.13f*lr,.10f*lr);
  leg(M,skin,hoof,{-.76f,ly,sp},{-.86f,ly-.40f*sh,sp+.02f},{-1.12f,ly-.66f*sh,sp+.02f},.22f*lr,.14f*lr,.10f*lr);leg(M,skin,hoof,{-.76f,ly,-sp},{-1.02f,ly-.34f*sh,-sp},{-1.30f,ly-.52f*sh,-sp},.22f*lr,.14f*lr,.10f*lr);
  M.gores();M.ell(muz,.04f,{-1.02f-.16f*f,.20f,0},{.15f,.11f,.10f},rz(-40));
  for(int i=0;i<5;i++){F x=-.75f+i*.27f;F y=.16f*b+((i&1)?.10f:0);F z=.40f*b*sqrtf(std::max(0.05f,1-(y/(.44f*b))*(y/(.44f*b))));z*=sqrtf(std::max(.2f,1-(x+.2f)*(x+.2f)/.95f));M.ell(spot,0,{x,y,z*1.05f},{.055f,.05f,.03f});}
  V H={.92f,.96f,0};M.gores(8,.015f,0,.39f);M.ell(face,.08f,H,{.32f,.23f,.23f},rz(-16));M.gores();M.ell(muz,.04f,H+V{.27f,-.09f,0},{.17f,.13f,.14f},rz(-16));M.ell(dark,0,H+V{.42f,-.08f,0},{.055f,.055f,.075f});
  M.sym([&](F z){V r=H+V{-.10f,.18f,.10f*z};
    M.tube(horn,.02f,{r,r+V{-.18f,.30f,.26f*z},r+V{-.12f,.66f,.44f*z},r+V{.12f,.96f,.40f*z}},{.07f,.065f,.055f,.028f},5,.0f);
    M.tube(horn,.03f,{r+V{-.13f,.22f,.20f*z},r+V{.10f,.36f,.30f*z},r+V{.22f,.52f,.30f*z}},{.055f,.048f,.024f},4,0);
    M.tube(horn,.03f,{r+V{-.17f,.50f,.37f*z},r+V{-.36f,.66f,.50f*z},r+V{-.42f,.86f,.50f*z}},{.05f,.045f,.022f},4,0);
    M.tube(horn,.03f,{r+V{-.06f,.76f,.45f*z},r+V{-.16f,.94f,.52f*z},r+V{-.14f,1.08f,.52f*z}},{.045f,.04f,.02f},4,0);
    M.ell(face,.03f,H+V{-.22f,.10f,.27f*z},{.08f,.08f,.19f},mm(ry(20*z),rx(-22*z)));
    eye(M,H+V{.13f,.07f,.17f*z},{.6f,.3f,.8f*z},.085f,.66f-.3f*f,{.05f,.0f,0},.28f,brow,.25f*z);});
  s.half=1.80f;s.asp=.9f;s.cx=-.05f;s.cy=.48f;s.slack=std::max(0.f,.2f-f);mark(M,s,"rope",{0,-.42f*b,0});
}
static void dove(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0xfff8ec),hex(0xcfe4f7),1}),wing=M.mat({hex(0xfffaf0),hex(0xbfdcf5),1}),beak=M.mat({hex(0xffa63d)}),leaf=M.mat({hex(0x4fae52)}),dark=M.mat({hex(0x243a5a)});
  M.X=mm(rx(4),ry(-32));F b=1+.7f*f;
  M.gores(12,.03f*(1+.5f*f),0,.2f);M.ell(skin,0,{-.05f,0,0},{.72f*(1+.12f*f),.40f*b,.38f*b},rz(14));M.gores();
  M.ell(skin,.14f,{.52f+.1f*f,.34f+.05f*f,0},{.30f,.29f,.28f});M.cone(beak,.0f,{.80f+.1f*f,.31f+.05f*f,0},{.98f+.1f*f,.25f+.05f*f,0},.075f,.015f);
  M.tube(leaf,0,{{.94f+.1f*f,.25f+.05f*f,-.05f},{1.02f+.1f*f,.22f,.12f},{1.08f+.1f*f,.12f,.30f}},{.018f,.018f,.014f},3,0);
  for(int i=0;i<4;i++)M.ell(leaf,0,{1.0f+.1f*f+i*.03f,.24f-.035f*i+((i&1)?.08f:-.07f),.06f+.07f*i},{.05f,.085f,.025f},rz((i&1)?-30:200));
  M.gores(5,.02f,0);for(int i=-2;i<=2;i++)M.ell(wing,.03f,{-.86f-.08f*f,-.12f+.02f*fabsf((F)i),i*.13f},{.36f,.055f,.12f},mm(ry(-i*14.f),rz(14)));
  M.sym([&](F z){F r=.34f*b*.8f;for(int i=0;i<6;i++){F a=20+i*19.f;F L=.72f-.055f*i;V d={-sinf((a-38)*D2R)*.75f,cosf((a-38)*D2R)*.80f,(.52f+.05f*i)*z};d=norm(d);V o={.10f-.07f*i,.16f*b,r*z};M.gores(4,.012f);M.cone(wing,.035f,o+d*.08f,o+d*L*1.25f,.075f,.10f-.006f*i);}
    M.gores();eye(M,{.66f+.1f*f,.44f+.05f*f,.238f*z},{.50f,.35f,.8f*z},.078f,.80f-.3f*f);});
  s.half=1.10f;s.asp=1.10f;s.cx=.0f;s.cy=.22f;mark(M,s,"rope",{0,-.4f*b,0});
}
static void unicorn(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0xfff4f8),hex(0xf3d3ee),1}),face=M.mat({hex(0xfff4f8)}),muz=M.mat({hex(0xffc9d6)}),horn=M.mat({hex(0xffc53a),hex(0xfff0b8),4,1.5f,.5f}),hoof=M.mat({hex(0xf0b43a),{},0,1.4f,.7f}),dark=M.mat({hex(0x6a2f6a),{},0,.6f});
  int mane[5]={M.mat({hex(0xff7eb0)}),M.mat({hex(0xffb04a)}),M.mat({hex(0xffe26a)}),M.mat({hex(0x6fd3b0)}),M.mat({hex(0x7fb4ff)})};
  M.X=mm(rx(9),ry(-34));F b=1+1.30f*f,up=.10f*f;
  M.gores(14,0.036f*(1+.9f*f),0,.2f);M.ell(skin,0,{-0.20f,up,0},{0.82f*(1+.32f*f),0.46f*b,0.44f*b});M.ell(skin,0.18f,{.30f,.08f+up,0},{.46f*(1+.55f*f),.47f*b,.44f*b});M.ell(skin,.18f,{-.70f,.03f+up,0},{.42f*(1+.55f*f),.43f*b,.41f*b});
  F nx=.40f*f,ny=.34f*f;M.gores(8,.025f);M.cone(skin,.14f,{.44f+nx*.8f,.22f+ny,0},{.80f+nx,.80f+ny,0},.34f*(1+.3f*f),.22f*(1+.1f*f));
  F ly=-.24f-.40f*f,sp=.24f+.26f*f,lr=1+.45f*f,sh=1-.42f*f;
  leg(M,skin,hoof,{.42f+.1f*f,ly,sp},{.84f+.1f*f,ly-.10f*sh,sp+.02f},{.86f+.1f*f,ly-.46f*sh,sp+.02f},.21f*lr,.15f*lr,.12f*lr);leg(M,skin,hoof,{.42f+.1f*f,ly,-sp},{.92f+.1f*f,ly+.04f*sh,-sp},{1.08f+.1f*f,ly-.30f*sh,-sp},.21f*lr,.15f*lr,.12f*lr);
  leg(M,skin,hoof,{-.74f-.1f*f,ly,sp},{-.86f-.12f*f,ly-.36f*sh,sp+.02f},{-1.14f-.12f*f,ly-.60f*sh,sp+.02f},.23f*lr,.155f*lr,.12f*lr);leg(M,skin,hoof,{-.74f-.1f*f,ly,-sp},{-1.02f-.12f*f,ly-.28f*sh,-sp},{-1.30f-.12f*f,ly-.44f*sh,-sp},.23f*lr,.155f*lr,.12f*lr);
  M.gores();F tx=-1.02f-.42f*f;for(int i=0;i<5;i++){F u=i*.085f;M.tube(mane[i],.02f,{{tx,.18f+up,(i-2)*.05f},{tx-.30f,.46f-u+up,(i-2)*.09f},{tx-.55f,.20f-u*1.3f+up,(i-2)*.12f},{tx-.82f,.30f-u*1.9f+up,(i-2)*.13f}},{.09f,.105f,.10f,.03f},5,.0f);}
  V H={.98f+nx,.98f+ny,0};M.gores(8,.018f,0,.39f);M.ell(face,.08f,H,{.38f,.27f,.26f},rz(-26));M.gores();M.ell(muz,.04f,H+V{.27f,-.17f,0},{.19f,.16f,.19f},rz(-26));
  M.cone(horn,.0f,H+V{.10f,.22f,0},H+V{.36f,.86f,0},.085f,.012f);
  for(int i=0;i<6;i++){F t=i/5.f;V c=mix(H+V{-.02f,.30f,0},V{.34f+nx*.6f,.34f+ny*.9f,0},t)+V{-.14f-.10f*sinf(t*3.1f),0,0};F ro=.13f;M.tube(mane[i%5],.02f,{c+V{.10f,.04f,0},c+V{-.06f,.02f,.10f},c+V{-.20f,-.12f,.22f},c+V{-.22f,-.32f,.24f}},{ro*.8f,ro,ro*.85f,.03f},4,0);}
  M.tube(mane[0],.02f,{H+V{.02f,.28f,.0f},H+V{.18f,.26f,.12f},H+V{.24f,.12f,.20f}},{.09f,.085f,.03f},4,0);
  M.sym([&](F z){M.ell(dark,0,H+V{.43f,-.20f,.075f*z},{.03f,.04f,.03f});M.cone(face,.03f,H+V{-.12f,.20f,.14f*z},H+V{-.16f,.44f,.19f*z},.085f,.02f);
    eye(M,H+V{.12f,.05f,.215f*z},{.45f,.2f,.85f*z},.105f,.72f-.42f*f,{.05f,-.05f,0});});
  s.half=2.05f;s.asp=1.12f;s.cx=-.15f;s.cy=.28f;s.slack=std::max(0.f,.18f-f);mark(M,s,"rope",{-.05f,-.45f*b+up,0});
}
static void grizzly(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0x1f3fae),hex(0x2f5fd6),1}),face=M.mat({hex(0x2850c4)}),muz=M.mat({hex(0xa9cdf6)}),claw=M.mat({hex(0xfff3d6)}),dark=M.mat({hex(0x0e1238),{},0,.7f}),mouth=M.mat({hex(0x5a1238),{},0,.7f}),brow=M.mat({hex(0x142a78)}),pad=M.mat({hex(0x86b2ee)}),tong=M.mat({hex(0xe8688f)});
  M.X=mm(rx(7),ry(180+54));F b=1+.55f*f;
  M.gores(12,.045f*(1+.4f*f),1,.26f);M.ell(skin,0,{0,-.10f,0},{.66f*b,.80f*(1+.12f*f),.66f*b});M.ell(skin,.2f,{.02f,.42f,0},{.56f*b,.50f*b,.62f*b});M.gores();
  M.ell(muz,.0f,{.30f*b,-.14f,0},{.40f*b,.56f*(1+.1f*f),.44f*b});
  F h=1.0f;V H={.18f+.1f*f,1.02f+.18f*f,0};M.gores(8,.02f,1,.39f);M.ell(face,.10f,H,{.45f*h,.42f*h,.47f*h});M.gores();
  M.ell(muz,.03f,H+V{.38f,-.06f,0},{.26f,.17f,.25f});M.ell(dark,0,H+V{.60f,.03f,0},{.085f,.075f,.11f});
  M.ell(mouth,0,H+V{.36f,-.25f,0},{.24f,.15f,.21f},rz(-10));M.ell(tong,0,H+V{.43f,-.30f,0},{.17f,.06f,.12f},rz(-10));M.ell(muz,.02f,H+V{.30f,-.40f,0},{.24f,.09f,.21f},rz(-8));
  M.sym([&](F z){M.cone(claw,0,H+V{.56f,-.17f,.10f*z},H+V{.57f,-.29f,.095f*z},.04f,.008f);
    M.ell(face,.03f,H+V{-.10f,.36f,.36f*z},{.12f,.17f,.17f});M.ell(muz,0,H+V{-.02f,.37f,.37f*z},{.08f,.11f,.11f});
    eye(M,H+V{.36f,.14f,.19f*z},{.85f,.2f,.35f*z},.105f,.52f-.2f*f,{.08f,-.12f,-.1f*z},.36f,brow,.60f*z);
    F q=z>0?1:.9f;F sy=.52f+.05f*f;V sh={.05f,sy,.50f*b*z},el={.22f,sy+.04f*q,(.98f+.25f*f)*z},pw={.52f,sy+.46f*q,(1.10f+.25f*f)*z};
    M.gores(6,.018f);M.cone(skin,.12f,sh,el,.27f,.22f);M.cone(skin,.04f,el,pw,.22f,.20f);M.gores();M.ell(skin,.05f,pw+V{.06f,.08f,0},{.23f,.24f,.24f});M.ell(pad,0,pw+V{.22f,.08f,0},{.10f,.13f,.13f});
    for(int i=-1;i<=1;i++)M.cone(claw,0,pw+V{.18f,.26f-.03f*abs(i),.13f*i},pw+V{.34f,.42f-.05f*abs(i),.16f*i},.055f,.010f);
    M.gores(6,.018f);M.cone(skin,.12f,{.05f,-.62f-.1f*f,.34f*b*z},{.24f,-1.02f-.05f*f,.42f*b*z},.33f,.25f);M.gores();M.ell(skin,.05f,{.36f,-1.14f-.05f*f,.43f*b*z},{.34f,.19f,.24f});
    for(int i=-1;i<=1;i++)M.cone(claw,0,{.62f,-1.12f-.05f*f,.43f*b*z+.13f*i},{.76f,-1.17f-.05f*f,.43f*b*z+.14f*i},.055f,.012f);});
  s.half=1.66f;s.asp=1.0f;s.cx=.0f;s.cy=.14f;s.slack=std::max(0.f,.2f-f);mark(M,s,"rope",{0,-.88f,0});
}
static void cub(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0x138a94),hex(0x2fb3b0),1}),face=M.mat({hex(0x1d9ba0)}),muz=M.mat({hex(0xc9f0e4)}),dark=M.mat({hex(0x0c2a3a),{},0,.7f}),claw=M.mat({hex(0xfff3d6)}),brow=M.mat({hex(0x0b5a66)});
  M.X=mm(rx(6),ry(180+42));F b=1+.55f*f;
  M.gores(10,.04f,1,.3f);M.ell(skin,0,{0,-.22f,0},{.50f*b,.54f*b,.50f*b});M.gores();M.ell(muz,0,{.22f*b,-.24f,0},{.32f*b,.38f,.34f*b});
  V H={.08f,.52f,0};M.gores(8,.02f,1,.39f);M.ell(face,.06f,H,{.48f,.44f,.50f});M.gores();M.ell(muz,.03f,H+V{.40f,-.12f,0},{.20f,.15f,.20f});M.ell(dark,0,H+V{.58f,-.05f,0},{.065f,.055f,.085f});
  M.tube(dark,0,{H+V{.52f,-.20f,-.11f},H+V{.575f,-.17f,0},H+V{.52f,-.20f,.11f}},{.016f,.018f,.016f},3,0);
  M.sym([&](F z){M.ell(face,.03f,H+V{-.08f,.36f,.38f*z},{.11f,.16f,.16f});M.ell(muz,0,H+V{-.0f,.37f,.39f*z},{.07f,.10f,.10f});eye(M,H+V{.40f,.08f,.20f*z},{.85f,.1f,.35f*z},.115f,.62f,{.08f,-.08f,-.1f*z},.30f,brow,.45f*z);
    M.gores(5,.015f);M.cone(skin,.08f,{.08f,-.02f,.42f*b*z},{.42f,z>0?.16f:-.05f,.60f*z},.18f,.15f);M.gores();M.ell(skin,.04f,{.50f,z>0?.20f:-.06f,.60f*z},{.16f,.16f,.16f});
    for(int i=-1;i<=1;i++)M.cone(claw,0,{.62f,(z>0?.24f:-.03f),.60f*z+.09f*i},{.72f,(z>0?.28f:-.04f),.60f*z+.10f*i},.036f,.008f);
    M.gores(5,.015f);M.cone(skin,.08f,{.10f,-.58f,.28f*b*z},{.44f,-.70f,.34f*b*z},.21f,.17f);M.gores();M.ell(skin,.04f,{.54f,-.66f,.36f*b*z},{.15f,.20f,.17f});M.ell(muz,0,{.66f,-.66f,.36f*b*z},{.05f,.11f,.09f});});
  s.half=1.10f;s.asp=1.0f;s.cx=.0f;s.cy=.08f;mark(M,s,"rope",{0,-.75f,0});
}
static void hedgehog(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0x6a38b4),hex(0x8a55d6),1}),sp1=M.mat({hex(0x4a2590)}),sp2=M.mat({hex(0xb58cf0)}),face=M.mat({hex(0xe9d6fa)}),dark=M.mat({hex(0x24103a),{},0,.7f}),foot=M.mat({hex(0xcfb2ee)}),brow=M.mat({hex(0x9a78c8)});
  M.X=mm(rx(6),ry(180+36));F b=1+.4f*f;M.gores(12,.03f,0);M.ell(skin,0,{-.05f,.05f,0},{.68f*b,.54f*b,.56f*b});M.gores();
  int N=92;for(int i=0;i<N;i++){F t=(i+.5f)/N;F y=1-1.42f*t;F r=sqrtf(std::max(0.f,1-y*y));F a=i*2.399963f;V d={r*cosf(a),y,r*sinf(a)};if(d.x>.52f||(d.x>.25f&&y<.05f))continue;V c={-.05f+.66f*b*d.x,.05f+.52f*b*d.y,.54f*b*d.z};V n=norm(V{d.x/.66f,d.y/.52f,d.z/.54f});n=norm(n+V{-.35f,.10f,0});M.cone(i%3==0?sp2:sp1,.02f,c,c+n*(.36f+.05f*h1(i)),.10f,.010f);}
  V H={.56f*b,-.06f,0};M.ell(face,.06f,H,{.36f,.34f,.38f});M.cone(face,.10f,H+V{.22f,-.05f,0},H+V{.50f,-.06f,0},.17f,.075f);M.ell(dark,0,H+V{.60f,-.04f,0},{.075f,.07f,.075f});
  M.sym([&](F z){eye(M,H+V{.26f,.11f,.17f*z},{.8f,.25f,.5f*z},.090f,.66f,{.08f,-.05f,0},.30f,brow,.4f*z);M.ell(face,.02f,H+V{-.04f,.26f,.30f*z},{.07f,.12f,.11f});
    M.cone(foot,.03f,{.34f,-.40f,.28f*z},{.42f,-.56f,.30f*z},.13f,.10f);M.cone(foot,.03f,{-.38f,-.40f,.30f*z},{-.34f,-.56f,.32f*z},.13f,.10f);});
  s.half=1.10f;s.asp=1.2f;s.cx=.0f;s.cy=.10f;mark(M,s,"rope",{0,-.5f,0});
}
static void swan(Model&M,F f,Shot&s){
  int skin=M.mat({hex(0x2a2138),hex(0x43345e),1,1.7f,0,.8f}),wing=M.mat({hex(0x241b32),hex(0x4a3a6a),1,1.7f,0,.8f}),beak=M.mat({hex(0xff8a2a)}),tip=M.mat({hex(0xfff0dc)}),dark=M.mat({hex(0x0b0810)}),lid=M.mat({hex(0x6a4fa0)});
  M.X=mm(rx(14),ry(180+80));
  M.gores(12,.045f,0,.2f);M.ell(skin,0,{-.10f,-.15f,0},{.90f,.56f,.62f},rz(8));M.gores(5,.02f,0);for(int i=-2;i<=2;i++)M.ell(wing,.05f,{-1.0f,.10f,i*.18f},{.36f,.08f,.16f},mm(ry(-i*12.f),rz(-24)));
  M.gores(8,.02f);M.tube(skin,.16f,{{.56f,-.02f,0},{1.02f,.32f,0},{.90f,.86f,0},{.74f,1.24f,0},{1.02f,1.58f,0}},{.38f,.28f,.20f,.175f,.185f},5,.06f);M.gores();
  V H={1.12f,1.60f,0};M.ell(skin,.08f,H,{.31f,.25f,.24f},rz(-20));M.cone(dark,.02f,H+V{.20f,-.01f,0},H+V{.32f,-.06f,0},.15f,.13f);M.cone(beak,.01f,H+V{.30f,-.05f,0},H+V{.64f,-.25f,0},.125f,.05f);M.cone(tip,0,H+V{.62f,-.24f,0},H+V{.68f,-.28f,0},.055f,.04f);
  M.sym([&](F z){eye(M,H+V{.15f,.07f,.185f*z},{.7f,.25f,.65f*z},.085f,.50f,{.1f,-.05f,0},.36f,lid,.6f*z);
    V o={.12f,.12f,.44f*z},w={-.05f,.62f,1.10f*z};M.gores(5,.02f);M.cone(wing,.16f,o,w,.27f,.20f); // the arm of the wing
    for(int i=0;i<10;i++){F t=i/9.f;F a=mixf(74,-34,t);F L=mixf(1.55f,.62f,powf(t,.8f));V d=norm(V{-.30f,sinf(a*D2R),cosf(a*D2R)*z*1.0f});V r=mix(w,o,powf(t,1.2f)*.92f)+V{-.05f*t,-.02f,0};V e=r+d*L;V m=r+d*(L*.5f)+V{0,.06f,0};M.gores(4,.016f);M.cone(wing,.05f,r,m,.13f,.145f-.02f*t);M.cone(wing,.03f,m,e,.145f-.02f*t,.07f);}});
  s.half=2.0f;s.asp=1.66f;s.cx=.0f;s.cy=.52f;mark(M,s,"rope",{0,-.7f,0});
}
static void magnet(Model&M,F f,Shot&s){int a=M.mat({hex(0x12a06a),hex(0x2cc487),1}),t=M.mat({hex(0xe8edf2),{},0,1.5f,.75f});M.X=mm(rx(14),mm(ry(-24),rz(f)));
  M.gores(8,.022f);VV p;VF r;for(int i=0;i<=8;i++){F g=(180+i*22.5f)*D2R;p.push_back({.52f*cosf(g),-.18f+.56f*sinf(g),0});r.push_back(.25f);}M.cone(a,0,{-.52f,.28f,0},{-.52f,-.18f,0},.25f,.25f);M.tube(a,.0f,p,r,3,.0f);M.cone(a,0,{.52f,-.18f,0},{.52f,.28f,0},.25f,.25f);M.gores();
  M.cyl(t,.0f,{-.52f,.50f,0},{-.52f,.92f,0},.262f,.06f);M.cyl(t,.0f,{.52f,.50f,0},{.52f,.92f,0},.262f,.06f);s.half=1.12f;s.asp=1;s.cy=0;mark(M,s,"rope",{0,-.9f,0});}
static void moon(Model&M,F f,Shot&s){int a=M.mat({hex(0xffe48a),hex(0xffd45a),1}),d=M.mat({hex(0x6a4210)}),ch=M.mat({hex(0xff9d6a)}),st=M.mat({hex(0x7fb4ff)});M.X=mm(rx(4),mm(ry(-20),rz(-18)));
  VV p;VF r;for(int i=0;i<=14;i++){F t=i/14.f;F g=(62+t*236)*D2R;p.push_back({.62f*cosf(g)+.16f,.70f*sinf(g),0});r.push_back(.035f+.36f*powf(sinf(t*3.14159f),.85f));}M.gores(8,.022f);M.tube(a,0,p,r,3,.10f);M.gores();
  M.tube(d,0,{{-.62f,.17f,.40f},{-.50f,.09f,.445f},{-.36f,.15f,.43f}},{.022f,.028f,.022f},4,0);M.tube(d,0,{{-.52f,-.20f,.415f},{-.40f,-.27f,.435f},{-.27f,-.20f,.41f}},{.02f,.026f,.02f},4,0);M.ell(ch,0,{-.62f,-.06f,.355f},{.085f,.06f,.03f});
  s.half=1.12f;s.asp=1;mark(M,s,"rope",{-.2f,-.95f,0});}
static void parachute(Model&M,F f,Shot&s){int a=M.mat({hex(0xffb92a),hex(0xfff3d8),1,1.3f}),l=M.mat({hex(0xf4e6cc)}),bx=M.mat({hex(0x8a5a34)}),st=M.mat({hex(0xffe9b8)});M.X=mm(rx(10),ry(20));
  M.gores(12,.06f,1);M.ell(a,0,{0,.42f,0},{.86f,.52f,.86f});M.gores();
  for(int i=0;i<12;i++){F g=i*30*D2R;M.cone(l,0,{.80f*cosf(g),.26f,.80f*sinf(g)},{.10f*cosf(g),-.62f,.10f*sinf(g)},.012f,.012f);}
  M.box(bx,0,{0,-.78f,0},{.17f,.13f,.15f},.03f);M.box(st,0,{0,-.78f,0},{.04f,.135f,.155f},.028f);s.half=1.12f;s.asp=1;s.cy=.02f;mark(M,s,"rope",{0,-.95f,0});}
static void boots(Model&M,F f,Shot&s){int a=M.mat({hex(0x2f7fd8),hex(0x57a6f2),1}),c=M.mat({hex(0xfff0dc)}),so=M.mat({hex(0x2a2f5a)}),fl=M.mat({hex(0xffc23a),{},0,.6f,0,2.5f}),fi=M.mat({hex(0xff7a2a),{},0,.6f,0,2.5f}),w=M.mat({hex(0xe8edf2),{},0,1.4f,.8f});M.X=mm(rx(8),mm(ry(-28),rz(16)));
  for(int k=0;k<2;k++){V o={k?-.34f:.24f,k?.14f:-.12f,k?-.34f:.20f};M.gores(6,.02f,1);M.cone(a,0,o+V{-.10f,.50f,0},o+V{-.10f,-.12f,0},.23f,.24f);M.gores(6,.02f,0);M.cone(a,.08f,o+V{-.10f,-.18f,0},o+V{.36f,-.22f,0},.24f,.20f);M.gores();M.torus(c,.02f,o+V{-.10f,.56f,0},.20f,.075f);
    M.box(so,0,o+V{.10f,-.44f,0},{.40f,.03f,.17f},.05f);M.cone(w,0,o+V{-.10f,-.50f,0},o+V{-.10f,-.60f,0},.12f,.16f);M.cone(fi,0,o+V{-.10f,-.66f,0},o+V{-.13f,-1.02f,0},.13f,.01f);M.cone(fl,0,o+V{-.10f,-.66f,.05f},o+V{-.12f,-.86f,.06f},.09f,.01f);}
  s.half=1.15f;s.asp=1;s.cy=-.12f;mark(M,s,"rope",{0,-.9f,0});}
static void umbrella(Model&M,F f,Shot&s){int a=M.mat({hex(0x7a4fd0),hex(0xfff3e4),1,1.2f}),p=M.mat({hex(0xd9a45a)}),b=M.mat({hex(0xf2c14a),{},0,1.4f,.8f});M.X=mm(rx(16),rz(-14));
  M.gores(12,.05f,1);M.ell(a,0,{0,.40f,0},{.92f,.36f,.92f});M.gores();M.cone(b,0,{0,.70f,0},{0,.92f,0},.04f,.02f);M.cone(p,0,{0,.3f,0},{0,-.70f,0},.032f,.032f);M.tube(p,0,{{0,-.70f,0},{.02f,-.88f,0},{.16f,-.94f,0},{.27f,-.80f,0}},{.04f,.045f,.045f,.04f},4,0);
  s.half=1.10f;s.asp=1.05f;s.cy=0;}
static void compressor(Model&M,F f,Shot&s){int t=M.mat({hex(0x3a6fd0),hex(0x3a6fd0)}),d=M.mat({hex(0x23264a)}),b=M.mat({hex(0xf2c14a),{},0,1.4f,.85f}),w=M.mat({hex(0xfff8ec)}),bl=M.mat({hex(0x1a1428)}),h=M.mat({hex(0xb8c4d8),{},0,1.4f,.8f});M.X=mm(rx(14),ry(24));
  M.gores(0);M.cone(t,0,{-.62f,-.12f,0},{.62f,-.12f,0},.38f,.38f);M.torus(d,0,{-.34f,-.12f,0},.385f,.03f,rz(90));M.torus(d,0,{.34f,-.12f,0},.385f,.03f,rz(90));
  M.box(d,0,{-.12f,.38f,0},{.30f,.12f,.18f},.05f);M.cone(h,0,{.30f,.38f,-.02f},{.30f,.62f,-.02f},.13f,.13f);for(int i=0;i<4;i++)M.torus(h,0,{.30f,.40f+.075f*i,-.02f},.15f,.02f);
  M.cyl(b,0,{-.40f,.44f,.16f},{-.40f,.44f,.34f},.24f,.03f);M.cyl(w,0,{-.40f,.44f,.20f},{-.40f,.44f,.36f},.195f,.01f);M.cone(bl,0,{-.42f,.40f,.37f},{-.31f,.54f,.37f},.02f,.012f);
  M.sym([&](F z){M.torus(bl,0,{.50f,-.55f,.30f*z},.13f,.06f,rx(90));M.torus(bl,0,{-.50f,-.55f,.30f*z},.13f,.06f,rx(90));});s.half=1.0f;s.asp=1.2f;s.cy=0;}
static void pump(Model&M,F f,Shot&s){ // the barrel; f=1: the rod and handle alone
  int br=M.mat({hex(0xf0b43a),{},0,1.5f,.85f}),st=M.mat({hex(0xdfe6ee),{},0,1.5f,.85f}),wd=M.mat({hex(0xa8552a)}),wd2=M.mat({hex(0xc97a3a)}),dk=M.mat({hex(0x2a2f5a)}),w=M.mat({hex(0xfff8ec)}),bl=M.mat({hex(0x1a1428)});M.X=mm(rx(12),ry(-14));
  if(f>.5f){M.cone(st,0,{0,.55f,0},{0,1.42f,0},.045f,.045f);M.cone(br,0,{0,1.40f,0},{0,1.50f,0},.085f,.085f);M.gores();M.tube(wd,0,{{-.60f,1.56f,0},{-.42f,1.57f,0},{0,1.56f,0},{.42f,1.57f,0},{.60f,1.56f,0}},{.10f,.135f,.115f,.135f,.10f},5,.05f);M.cyl(br,0,{-.72f,1.56f,0},{-.60f,1.56f,0},.12f,.03f);M.cyl(br,0,{.60f,1.56f,0},{.72f,1.56f,0},.12f,.03f);}
  else{M.cyl(br,0,{0,-1.05f,0},{0,.66f,0},.23f,.03f);M.torus(st,0,{0,.64f,0},.17f,.075f);M.torus(st,0,{0,-.86f,0},.22f,.06f);M.torus(st,0,{0,-.10f,0},.215f,.03f);M.box(dk,0,{0,-1.12f,0},{.62f,.05f,.24f},.05f);M.ell(dk,.05f,{0,-1.05f,0},{.34f,.14f,.24f});
    M.cyl(br,0,{0,.24f,.18f},{0,.24f,.34f},.24f,.03f);M.cyl(w,0,{0,.24f,.20f},{0,.24f,.36f},.20f,.01f);M.cone(st,0,{.20f,-.78f,.05f},{.44f,-.72f,.10f},.07f,.055f);}
  s.half=1.62f;s.asp=.90f;s.cy=.25f;mark(M,s,"hose",{.46f,-.72f,.10f});mark(M,s,"gauge",{0,.22f,.5f});}
static void bell(Model&M,F f,Shot&s){int br=M.mat({hex(0xf0ae34),{},0,1.6f,.86f}),dk=M.mat({hex(0x7a3f1c)}),st=M.mat({hex(0xdfe6ee),{},0,1.5f,.85f}),wd=M.mat({hex(0xb0602e)});
  if(f<.5f){M.X=mm(rx(6),ry(-20));// the bell: a turned profile
    F pr[][2]={{.62f,.16f},{.54f,.30f},{.36f,.40f},{.10f,.47f},{-.18f,.56f},{-.36f,.70f},{-.44f,.78f}};
    for(int i=0;i<6;i++)M.cone(br,i?.10f:0,{0,pr[i][0],0},{0,pr[i+1][0],0},pr[i][1],pr[i+1][1]);M.cut(0,{0,-1,0},{0,-.44f,0});M.torus(br,.02f,{0,-.44f,0},.76f,.075f);{Mat q{hex(0x4a2410),{},0,.3f};int in=M.mat(q);M.cyl(in,0,{0,-.47f,0},{0,-.40f,0},.72f,.01f);}M.torus(br,.01f,{0,.0f,0},.505f,.03f);M.torus(br,.01f,{0,-.10f,0},.53f,.022f);M.torus(br,0,{0,.80f,0},.12f,.05f,rx(90));}
  else{M.X=mm(rx(6),ry(-20));M.cone(st,0,{0,.3f,0},{0,-.75f,0},.035f,.035f);M.ell(st,.02f,{0,-.80f,0},{.16f,.16f,.16f});}
  s.half=1.12f;s.asp=1.0f;s.cy=.05f;}
static void spool(Model&M,F f,Shot&s){int pa=M.mat({hex(0xfff6e2)}),wd=M.mat({hex(0x2f7f74)}),br=M.mat({hex(0xf0b43a),{},0,1.5f,.85f});M.X=mm(rx(14),ry(-22));
  M.gores(1,0);pa=M.mat({hex(0xfff6e2),hex(0xcdb892),6,.5f});M.cyl(pa,0,{0,0,-.24f},{0,0,.20f},.80f,.03f,{0,1,0});M.gores();M.cyl(wd,0,{0,0,-.26f},{0,0,.26f},.26f,.03f);M.cyl(br,0,{0,0,.0f},{0,0,.31f},.10f,.03f);
  M.tube(pa,0,{{.76f,.2f,.0f},{.86f,-.1f,.0f}},{.02f,.02f},2,0);s.half=.95f;s.asp=1;}
static void coin(Model&M,F f,Shot&s){int g=M.mat({hex(0xffc42e),{},0,1.5f,.82f}),g2=M.mat({hex(0xffd65c),{},0,1.2f,.55f});M.X=mm(rx(f),ry(0));M.cone(g2,0,{0,0,-.02f},{0,0,.02f},.0f,.0f);M.p.clear();
  M.ell(g2,0,{0,0,0},{.86f,.86f,.075f});M.torus(g,.03f,{0,0,0},.84f,.095f,rx(90));for(int i=0;i<40;i++){F a=i*9*D2R;M.ell(g,.01f,{.93f*cosf(a),.93f*sinf(a),0},{.03f,.03f,.09f});}s.half=1.0f;s.asp=1;}
static void pin(Model&M,F f,Shot&s){int b=M.mat({hex(0x17121f),{},0,1.7f}),st=M.mat({hex(0xe6ecf4),{},0,1.6f,.9f}),co=M.mat({hex(0x3a3348),{},0,1.4f});M.X=rz(f);M.ell(b,0,{0,0,0},{.62f,.62f,.62f});M.cone(co,.02f,{0,.52f,0},{0,.74f,0},.20f,.13f);M.cone(st,0,{0,.70f,0},{0,1.42f,0},.075f,.004f);s.half=1.5f;s.asp=1;}

static void ball(Model&M,F f,Shot&s){int a=M.mat({hex(0x4a63a8),hex(0x5c78c2),1});M.X=mm(rx(8),ry(20));M.gores(10,.03f,1);M.ell(a,0,{0,.10f,0},{.74f,.84f,.74f});M.gores();M.cone(a,.06f,{0,-.72f,0},{0,-.86f,0},.05f,.09f);s.half=1.1f;s.asp=.9f;}
static bool build(const std::string&n,F f,Model&M,Shot&s){basics(M);
#define B(x) if(n==#x){x(M,f,s);return true;}
  B(bull)B(calf)B(golden)B(stag)B(dove)B(unicorn)B(grizzly)B(cub)B(hedgehog)B(swan)B(magnet)B(moon)B(parachute)B(boots)B(umbrella)B(compressor)B(pump)B(bell)B(spool)B(coin)B(pin)B(ball)
  return false;}
