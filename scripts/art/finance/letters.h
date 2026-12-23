#pragma once
#include "models.h"
// The letters of the last page: capitals of foil with air in them, "gold-A" (yours) and "blue-A" (theirs).
static bool abc(const std::string&n,F f,Model&M,Shot&s){
  if(n.size()!=6)return false;char c=n[5];bool blue=n.compare(0,5,"blue-")==0;if((!blue&&n.compare(0,5,"gold-"))||c<'A'||c>'Z')return false;
  int a=blue?M.mat({hex(0x2f5fe6),hex(0x2f5fe6),0,1.6f,.42f,1.0f,.8f}):M.mat({hex(0xffc936),hex(0xffc936),0,1.6f,.52f,1.1f,.8f});
  const F r=.27f,k=.10f;F wide=.5f;
  auto seen=[&](F x){wide=std::max(wide,fabsf(x));};
  auto C=[&](VV p,F q=1){VF rr;for(size_t i=0;i<p.size();i++){rr.push_back(r*q*(i==0||i+1==p.size()?.97f:1.03f));seen(p[i].x);}M.tube(a,k,p,rr,4,.04f);};
  auto L=[&](F x0,F y0,F x1,F y1,F q=1){C({{x0,y0,0},{(x0+x1)/2,(y0+y1)/2,0},{x1,y1,0}},q);};
  auto arc=[&](F rx_,F ry_,F from,F to){VV p;int m=(int)(fabsf(to-from)/30+.5f);for(int i=0;i<=m;i++){F t=(from+(to-from)*i/m)*D2R;p.push_back({rx_*cosf(t),ry_*sinf(t),0});}C(p);};
  const F t=.78f;
  F turn=(c%3-1)*7.f-6;M.X=mm(rx(7),ry(turn));
  switch(c){
    case 'A':L(-.58f,-t,0,t);L(.58f,-t,0,t);L(-.34f,-.34f,.34f,-.34f,.72f);break;
    case 'B':L(-.44f,-t,-.44f,t);C({{-.44f,t,0},{.12f,.76f,0},{.38f,.42f,0},{.12f,.08f,0},{-.44f,.04f,0}},.92f);C({{-.44f,.02f,0},{.20f,.0f,0},{.50f,-.38f,0},{.20f,-.76f,0},{-.44f,-t,0}},.95f);break;
    case 'C':arc(.60f,t,48,312);break;
    case 'D':L(-.46f,-t,-.46f,t);C({{-.46f,t,0},{.10f,.74f,0},{.54f,.34f,0},{.54f,-.34f,0},{.10f,-.74f,0},{-.46f,-t,0}});break;
    case 'E':L(-.42f,-t,-.42f,t);L(-.42f,t,.44f,t);L(-.42f,0,.32f,0,.9f);L(-.42f,-t,.44f,-t);break;
    case 'F':L(-.42f,-t,-.42f,t);L(-.42f,t,.46f,t);L(-.42f,-.02f,.32f,-.02f,.9f);break;
    case 'G':arc(.60f,t,48,330);L(.56f,-.42f,.56f,-.06f);L(.56f,-.06f,.14f,-.06f,.85f);break;
    case 'H':L(-.52f,-t,-.52f,t);L(.52f,-t,.52f,t);L(-.52f,0,.52f,0,.9f);break;
    case 'I':wide=.05f;L(0,-t,0,t);break;
    case 'J':wide=.4f;C({{.36f,t,0},{.36f,.10f,0},{.32f,-.46f,0},{-.04f,-t,0},{-.42f,-.44f,0}});break;
    case 'K':L(-.46f,-t,-.46f,t);L(-.40f,-.10f,.46f,t);L(-.12f,.14f,.52f,-t);break;
    case 'L':wide=.42f;L(-.40f,-t,-.40f,t);L(-.40f,-t,.46f,-t);break;
    case 'M':L(-.72f,-t,-.62f,t);L(-.62f,t,0,-.24f);L(0,-.24f,.62f,t);L(.62f,t,.72f,-t);break;
    case 'N':L(-.54f,-t,-.54f,t);L(-.54f,t,.54f,-t);L(.54f,-t,.54f,t);break;
    case 'O':arc(.62f,t,90,450);break;
    case 'P':L(-.42f,-t,-.42f,t);C({{-.42f,t,0},{.16f,.76f,0},{.48f,.38f,0},{.16f,.0f,0},{-.42f,-.02f,0}});break;
    case 'Q':arc(.62f,t,90,450);L(.18f,-.34f,.64f,-.84f,.85f);break;
    case 'R':L(-.44f,-t,-.44f,t);C({{-.44f,t,0},{.14f,.76f,0},{.46f,.40f,0},{.14f,.04f,0},{-.44f,.02f,0}});L(.02f,.0f,.50f,-t);break;
    case 'S':C({{.50f,.46f,0},{.28f,.74f,0},{-.12f,.79f,0},{-.46f,.50f,0},{-.34f,.16f,0},{.0f,.0f,0},{.36f,-.18f,0},{.48f,-.50f,0},{.14f,-.79f,0},{-.28f,-.75f,0},{-.52f,-.48f,0}},.96f);break;
    case 'T':L(0,-t,0,t);L(-.62f,t,.62f,t);break;
    case 'U':C({{-.52f,t,0},{-.52f,.02f,0},{-.42f,-.54f,0},{0,-t,0},{.42f,-.54f,0},{.52f,.02f,0},{.52f,t,0}});break;
    case 'V':L(-.58f,t,0,-t);L(.58f,t,0,-t);break;
    case 'W':L(-.86f,t,-.46f,-t,.94f);L(-.46f,-t,0,.40f,.94f);L(0,.40f,.46f,-t,.94f);L(.46f,-t,.86f,t,.94f);break;
    case 'X':L(-.54f,-t,.54f,t);L(-.54f,t,.54f,-t);break;
    case 'Y':L(-.58f,t,0,-.04f);L(.58f,t,0,-.04f);L(0,-.04f,0,-t);break;
    default:L(-.50f,t,.50f,t);L(.50f,t,-.50f,-t);L(-.50f,-t,.50f,-t);
  }
  s.half=1.17f;s.asp=(wide+.38f)/1.17f;return true;}
