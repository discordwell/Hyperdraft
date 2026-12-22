// A small path tracer for plaster models: a solid block with rectangular rooms cut into it, plus boxes and lamps.
// Every lamp group is written as its own grey picture of light, so the page can turn each one up and down.
// usage: bake scene.txt out_prefix scale spp      (units are the page's pixels, y down, the cut face is z = 0)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#include <omp.h>
#define MAXG 10
static float cx0=0,cy0=0,cx1=-1,cy1=-1; // bake only this part of the picture
typedef struct {float x,y,z;} V;
static inline V v(float x,float y,float z){V r={x,y,z};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V nrm(V a){return mul(a,1.f/sqrtf(dot(a,a)));}
typedef struct{float x0,y0,x1,y1,zb;int mat;}Void;
typedef struct{V a,b;int mat;}Box;
typedef struct{int axis;float x0,y0,z0,x1,y1,z1;float e;int g;}Light; // axis 0: faces the viewer (+z), 1: shines down (+y), 2: shines up
static Void vo[64];static int nv;static Box bx[400];static int nb;static Light li[64];static int nl;static V clo[64],chi[64];
static float W,H,camx,camy,camd;static int G=8;static V keydir;static float keycone=.16f,keyE=1,skyE=1;
typedef struct{uint64_t s;}R;
static inline float rnd(R*r){r->s=r->s*6364136223846793005ULL+1442695040888963407ULL;uint32_t x=((r->s>>18u)^r->s)>>27u;uint32_t q=r->s>>59u;x=(x>>q)|(x<<((-q)&31));return (x>>8)*(1.f/16777216.f);}
static inline float hsh(int x,int y,int s){uint32_t h=x*374761393u+y*668265263u+s*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xffffff)/16777216.f;}
static float vn(float x,float y,int s){int ix=floorf(x),iy=floorf(y);float fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
 return (hsh(ix,iy,s)*(1-fx)+hsh(ix+1,iy,s)*fx)*(1-fy)+(hsh(ix,iy+1,s)*(1-fx)+hsh(ix+1,iy+1,s)*fx)*fy;}
static float fbm(float x,float y,int s,int o){float a=.5,t=0,n=0;for(int i=0;i<o;i++){t+=a*vn(x,y,s+i);n+=a;a*=.5;x=x*2.03f+11.3f;y=y*2.03f+7.7f;}return t/n;}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
typedef struct{float t;V p,n;int mat,vid;}Hit;
static inline int invoid(float x,float y,float z,int skip){for(int i=0;i<nv;i++)if(i!=skip&&x>vo[i].x0&&x<vo[i].x1&&y>vo[i].y0&&y<vo[i].y1&&z>-vo[i].zb)return i;return -1;}
static int trace(V o,V d,float tmax,Hit*h){
 float tb=tmax;int bi=-1;V bn={0,0,0};
 V inv=v(1.f/(d.x==0?1e-9f:d.x),1.f/(d.y==0?1e-9f:d.y),1.f/(d.z==0?1e-9f:d.z));
 for(int cc=0;cc*8<nb;cc++){{V*ca=&clo[cc],*cb=&chi[cc];float ax=(ca->x-o.x)*inv.x,cx=(cb->x-o.x)*inv.x,ay=(ca->y-o.y)*inv.y,cy=(cb->y-o.y)*inv.y,az=(ca->z-o.z)*inv.z,cz=(cb->z-o.z)*inv.z;float t0=fmaxf(fminf(ax,cx),fmaxf(fminf(ay,cy),fminf(az,cz))),t1=fminf(fmaxf(ax,cx),fminf(fmaxf(ay,cy),fmaxf(az,cz)));if(t0>t1||t1<0||t0>tb)continue;}
 for(int i=cc*8;i<nb&&i<cc*8+8;i++){Box*b=&bx[i];float ax=(b->a.x-o.x)*inv.x,cx=(b->b.x-o.x)*inv.x,ay=(b->a.y-o.y)*inv.y,cy=(b->b.y-o.y)*inv.y,az=(b->a.z-o.z)*inv.z,cz=(b->b.z-o.z)*inv.z;
  float x0=fminf(ax,cx),x1=fmaxf(ax,cx),y0=fminf(ay,cy),y1=fmaxf(ay,cy),z0=fminf(az,cz),z1=fmaxf(az,cz);
  float t0=fmaxf(x0,fmaxf(y0,z0)),t1=fminf(x1,fminf(y1,z1));
  if(t0<t1&&t0>.01f&&t0<tb){tb=t0;bi=i;bn=t0==x0?v(d.x>0?-1:1,0,0):t0==y0?v(0,d.y>0?-1:1,0):v(0,0,d.z>0?-1:1);}}}
 #define HITBOX {h->t=tb;h->p=add(o,mul(d,tb));h->n=bn;h->mat=bx[bi].mat;h->vid=-2-bi;return 1;}
 int cur;float t=0;
 if(o.z>=0){ if(d.z>=0){if(bi>=0)HITBOX return 0;} t=-o.z*inv.z; if(bi>=0&&tb<t)HITBOX if(t>tmax)return 0;
  V q=add(o,mul(d,t));cur=invoid(q.x,q.y,-.01f,-1); if(cur<0){h->t=t;h->p=v(q.x,q.y,0);h->n=v(0,0,1);h->mat=0;h->vid=-1;return 1;}
 } else {cur=invoid(o.x,o.y,o.z,-1);if(cur<0)return 0;}
 for(int k=0;k<12;k++){Void*c=&vo[cur];
  float tx=((d.x>0?c->x1:c->x0)-o.x)*inv.x,ty=((d.y>0?c->y1:c->y0)-o.y)*inv.y,tz=((d.z>0?0:-c->zb)-o.z)*inv.z;
  float te=fminf(tx,fminf(ty,tz));
  if(bi>=0&&tb<te)HITBOX
  if(te>tmax)return 0;
  if(te==tz&&d.z>0){if(bi>=0)HITBOX return 0;}
  V p=add(o,mul(d,te)),q=add(p,mul(d,.02f/fmaxf(.02f,fabsf(te==tx?d.x:te==ty?d.y:d.z))));
  int nx=invoid(q.x,q.y,q.z,cur);
  if(nx>=0){cur=nx;continue;}
  h->t=te;h->p=p;h->mat=c->mat;h->vid=cur;h->n=te==tx?v(d.x>0?-1:1,0,0):te==ty?v(0,d.y>0?-1:1,0):v(0,0,1);
  return 1;}
 return 0;}
// what a surface is made of: colour, and small bumps on the normal
static V surf(Hit*h,V*alb,int fine){V p=h->p,n=h->n;V c=v(.8,.8,.8);float a,b;
 if(fabsf(n.z)>.5f){a=p.x;b=p.y;}else if(fabsf(n.x)>.5f){a=p.z;b=p.y;}else{a=p.x;b=p.z;}
 int m=h->mat;float bump=0;V dn={0,0,0};
 float big=fbm(a*.006f,b*.006f,3,4),mid=fbm(a*.05f,b*.05f,9,3),sm=fine?fbm(a*.5f,b*.5f,21,2):.5f;
 if(m==0||m==7){ // cast plaster
  float t=.84f+.16f*(big-.5f)+.07f*(mid-.5f)+.06f*(sm-.5f);float ln=fmodf(b+9000.f,23.f);t*=1-.05f*(ln<.8f)+.03f*(hsh(floorf(b/23),floorf(a/210+hsh(floorf(b/23),1,1)*5),33)-.5f);c=v(t,t*.985f,t*.925f);
  if(fine){float hx=hsh(floorf(a/9),floorf(b/9),5);if(hx>.93f){float cx=(floorf(a/9)+.2f+.6f*hsh(floorf(a/9),floorf(b/9),6))*9,cy=(floorf(b/9)+.2f+.6f*hsh(floorf(a/9),floorf(b/9),7))*9,r=.5f+1.3f*(hx-.93f)/.07f;float q=hypotf(a-cx,b-cy);if(q<r)c=mul(c,.55f+.4f*q/r);}
   dn.x=(fbm((a+1.5f)*.03f,b*.03f,40,4)-fbm((a-1.5f)*.03f,b*.03f,40,4))*1.5f;dn.y=(fbm(a*.03f,(b+1.5f)*.03f,40,4)-fbm(a*.03f,(b-1.5f)*.03f,40,4))*1.5f;}
 } else if(m==1){ // office: cream above, sea green below, the line between them
  int v_=h->vid;float yy=v_>=0?(p.y-vo[v_].y0)/(vo[v_].y1-vo[v_].y0):.5f;
  if(n.y<-.5f){float k=((int)(floorf(a/14)+floorf(b/14))&1)?.62f:.5f;c=v(k*.80f,k*.9f,k*.84f);}
  else if(n.y>.5f)c=v(.84,.86,.82);
  else {c=yy>.58f?v(.42,.62,.55):v(.88,.86,.76);if(fabsf(yy-.58f)<.012f)c=v(.18,.3,.28);}
  c=mul(c,.95f+.1f*mid);
 } else if(m==2){ // cell: white tiles
  float ga=fabsf(fmodf(a+9000,15)-.6f),gb=fabsf(fmodf(b+9000,15)-.6f);float k=.86f+.07f*hsh(floorf(a/15),floorf(b/15),2)-.05f*mid;c=v(k*.97f,k,k*.97f);
  if(ga<.7f||gb<.7f)c=mul(c,.62f);
  if(n.y<-.5f){float q=hsh(floorf(a/2.2f),floorf(b/2.2f),8);k=.55f+.25f*q;c=v(k,k*.98f,k*.94f);}
 } else if(m==3){ // shaft: raw concrete with shuttering lines
  float k=.60f+.12f*(big-.5f)+.12f*(mid-.5f)+.06f*(sm-.5f);if(fmodf(b+9000,18)<1.f)k*=.8f;c=v(k*.97f,k,k*.97f);
 } else if(m==4){ // drain: wet green-blue brick
  float row=floorf(b/11),off=((int)row&1)*13;float ga=fmodf(a+off+9000,26),gb=fmodf(b+9000,11);float k=.42f+.2f*hsh(floorf((a+off)/26),row,4)+.3f*(big-.5f);
  c=v(k*.36f,k*.66f,k*.70f);if(ga<1.3f||gb<1.3f)c=mul(c,.55f);
  float damp=ss(120,0,fabsf(p.y-H+30));c=mul(c,1-.35f*damp*mid*1.5f);
  if(n.y>.5f)c=mul(c,.8f);
 } else if(m==5){if(n.z>.5f){float k=ss(.8f*H,H,p.y),dd=fbm(p.x*.006f,p.y*.02f,51,4),t=(.7f+.6f*dd)*(1-.4f*k);c=v(.026f*t,.112f*t,.128f*t);}else c=v(.50f,.80f,.84f);
 } else if(m==6){ // steel door
  float k=.60f+.06f*(mid-.5f)+.05f*vn(a*.03f,b*1.3f,12);c=v(k*.86f,k*.95f,k);
 } else if(m==12){ // green enamel doors
  float k=.95f+.10f*(mid-.5f)+.05f*vn(a*.03f,b*1.3f,12);c=v(k*.10f,k*.30f,k*.27f);
 } else if(m==8){c=v(.35,.35,.35);
 } else if(m==9||m==10){ // corridor: cream above, sea green below
  float yy=p.y;float line=H*.56f;
  if(n.y<-.5f){float ga=fmodf(a+9000,72),gb=fmodf(b+9000,72);float k=((int)(floorf((a+9000)/72)+floorf((b+9000)/72))&1)?.60f:.24f;c=v(k*.93f,k*.98f,k*.95f);if(ga<1||gb<1)c=mul(c,.6f);c=mul(c,.88f+.24f*mid);}
  else if(n.y>.5f){float k=.8f;if(fmodf(a+9000,96)<1.5f||fmodf(b+9000,96)<1.5f)k=.5f;c=v(k,k*.99f,k*.94f);}
  else {c=yy>line?v(.36,.58,.52):v(.87,.85,.75);if(fabsf(yy-line)<3)c=v(.14,.25,.24);
   float st=fbm(a*.012f,b*.003f,60,4);c=mul(c,.86f+.24f*st);float low=ss(H*.86f,H,yy);c=mul(c,1-.25f*low*fbm(a*.02f,b*.02f,61,3)*1.6f);}
  c=mul(c,.96f+.08f*sm);
 }
 // soft edges where the cut face turns into a room
 V nn=add(n,v(0,0,0));
 if(h->mat==0||h->vid==-1){float rr=3.2f+2.5f*fbm(p.x*.08f,p.y*.08f,77,2);V t={0,0,0};float dm=rr;
  for(int i=0;i<nv;i++){Void*q=&vo[i];float dx=fmaxf(fmaxf(q->x0-p.x,p.x-q->x1),0),dy=fmaxf(fmaxf(q->y0-p.y,p.y-q->y1),0),dd=hypotf(dx,dy);
   if(dd<dm){dm=dd;t=v(p.x<q->x0?1:p.x>q->x1?-1:0,p.y<q->y0?1:p.y>q->y1?-1:0,0);}}
  if(dm<rr){float k=1-dm/rr;nn=add(nn,mul(t,k*1.1f));c=mul(c,1.f+.05f*k);}
  nn=add(nn,v(-dn.x*1.1f,-dn.y*1.1f,0));
 } else if(h->vid>=0&&p.z>-3.5f&&n.z<.5f){float k=1+p.z/3.5f;nn.z+=k*.9f;}
 *alb=c;return nrm(nn);}
static inline float lum(V c){return .3f*c.x+.59f*c.y+.11f*c.z;}
static V cosdir(V n,R*r){float u=rnd(r),a=6.2831853f*rnd(r),s=sqrtf(u);V t=fabsf(n.x)>.7f?v(0,1,0):v(1,0,0);
 V b=nrm(v(n.y*t.z-n.z*t.y,n.z*t.x-n.x*t.z,n.x*t.y-n.y*t.x));V c=v(n.y*b.z-n.z*b.y,n.z*b.x-n.x*b.z,n.x*b.y-n.y*b.x);
 float z=sqrtf(1-u);return nrm(add(add(mul(b,cosf(a)*s),mul(c,sinf(a)*s)),mul(n,z)));}
static void path(Hit h,V n,R*r,float*out){
 float thr=1;V alb;
 for(int bn=0;bn<4;bn++){
  V o=add(h.p,mul(h.n,.05f));
  // one lamp, picked by how much it could give here
  float w[64],sum=0;
  for(int i=0;i<nl;i++){Light*l=&li[i];V c=v((l->x0+l->x1)/2,(l->y0+l->y1)/2,(l->z0+l->z1)/2);V d=add(c,mul(o,-1));
   float ar=l->axis==0?(l->x1-l->x0)*(l->y1-l->y0):(l->x1-l->x0)*(l->z1-l->z0);
   float side=l->axis==0?o.z-l->z0:l->axis==1?o.y-l->y0:l->y0-o.y;w[i]=side>.02f?l->e*ar/(dot(d,d)+.3f*ar):0;sum+=w[i];}
  if(sum>0){float u=rnd(r)*sum;int i=0;while(i<nl-1&&u>=w[i]){u-=w[i];i++;}
   if(w[i]>0){Light*l=&li[i];V q=v(l->x0+(l->x1-l->x0)*rnd(r),l->y0+(l->y1-l->y0)*rnd(r),l->z0+(l->z1-l->z0)*rnd(r));V d=add(q,mul(o,-1));float d2=dot(d,d),dd=sqrtf(d2);d=mul(d,1/dd);
    float cs=dot(n,d),cg=dot(h.n,d),ce=l->axis==0?-d.z:l->axis==1?-d.y:d.y;
    if(cs>0&&cg>0&&ce>0){Hit s;if(!trace(o,d,dd-.6f,&s)){float ar=l->axis==0?(l->x1-l->x0)*(l->y1-l->y0):(l->x1-l->x0)*(l->z1-l->z0);
     float c=thr*l->e*cs*ce*ar/(3.14159f*fmaxf(d2,90.f))*sum/w[i];out[l->g]+=fminf(c,bn?1.5f:12.f);}}}}
  // the big soft window outside, high on the left
  {float a=6.2831853f*rnd(r),q=keycone*sqrtf(rnd(r));V d=nrm(add(keydir,v(cosf(a)*q,sinf(a)*q,.4f*sinf(a)*q)));float cs=dot(n,d);
   if(cs>0&&dot(h.n,d)>0){Hit s;if(!trace(o,d,1e6f,&s))out[0]+=thr*keyE*cs;}}
  V d=cosdir(n,r);if(dot(d,h.n)<=.001f)return;
  Hit q;if(!trace(o,d,1e6f,&q)){float up=.45f-.55f*d.y;out[1]+=thr*skyE*fmaxf(up,.1f);return;}
  h=q;n=surf(&h,&alb,0);if(h.mat==5){thr*=.25f;}else thr*=lum(alb);
 }}
int main(int c,char**a){
 FILE*f=fopen(a[1],"r");char k[32];int S=atof(a[3])*100;float sc=S/100.f;int spp=atoi(a[4]);
 keydir=nrm(v(-.55,-.62,.56));
 while(fscanf(f,"%31s",k)==1){
  if(!strcmp(k,"size"))fscanf(f,"%f%f%f%f%f",&W,&H,&camx,&camy,&camd);
  else if(!strcmp(k,"groups"))fscanf(f,"%d",&G);
  else if(!strcmp(k,"key")){fscanf(f,"%f%f%f%f",&keydir.x,&keydir.y,&keydir.z,&keycone);keydir=nrm(keydir);}
  else if(!strcmp(k,"void")){Void*q=&vo[nv++];fscanf(f,"%f%f%f%f%f%d",&q->x0,&q->y0,&q->x1,&q->y1,&q->zb,&q->mat);}
  else if(!strcmp(k,"box")){Box*q=&bx[nb++];fscanf(f,"%f%f%f%f%f%f%d",&q->a.x,&q->a.y,&q->a.z,&q->b.x,&q->b.y,&q->b.z,&q->mat);}
  else if(!strcmp(k,"light")){Light*q=&li[nl++];fscanf(f,"%d%f%f%f%f%f%f%f%d",&q->axis,&q->x0,&q->y0,&q->z0,&q->x1,&q->y1,&q->z1,&q->e,&q->g);}
  else if(!strcmp(k,"only"))fscanf(f,"%f%f%f%f",&cx0,&cy0,&cx1,&cy1);
  else {fprintf(stderr,"? %s\n",k);return 1;}}
 if(cx1<0){cx1=W;cy1=H;}
 for(int i=0;i<nb;i++){int q=i/8;if(i%8==0){clo[q]=bx[i].a;chi[q]=bx[i].b;}else{clo[q]=v(fminf(clo[q].x,bx[i].a.x),fminf(clo[q].y,bx[i].a.y),fminf(clo[q].z,bx[i].a.z));chi[q]=v(fmaxf(chi[q].x,bx[i].b.x),fmaxf(chi[q].y,bx[i].b.y),fmaxf(chi[q].z,bx[i].b.z));}}
 int ox=lroundf(cx0*sc),oy=lroundf(cy0*sc);int w=lroundf(cx1*sc)-ox,hh=lroundf(cy1*sc)-oy;long N=(long)w*hh;
 float*irr=calloc(N*G,4),*alb=calloc(N*3,4),*nor=calloc(N*3,4),*dep=calloc(N,4);int*id=calloc(N,4),*mat=calloc(N,4);
 V cam=v(camx,camy,camd);
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<hh;y++)for(int x=0;x<w;x++){long i=(long)y*w+x;R r={(uint64_t)i*9781+77};rnd(&r);float o[MAXG]={0};V A={0,0,0},Nn={0,0,0};float D=0;
  for(int s=0;s<spp;s++){V t=v((x+ox+rnd(&r))/sc,(y+oy+rnd(&r))/sc,0);V d=nrm(add(t,mul(cam,-1)));Hit h;if(!trace(cam,d,1e6f,&h))continue;
   if(!s){mat[i]=h.mat==5&&h.n.y<-.5f?5:0;id[i]=h.vid*8+(fabsf(h.n.x)>.5f?1:fabsf(h.n.y)>.5f?2:3);}
   V al,n=surf(&h,&al,1);
   if(h.mat==5&&h.n.y<-.5f){ // still water: a mirror that ripples
    float e=.7f;float fx=(fbm((h.p.x+e)*.022f,h.p.z*.05f,90,3)-fbm((h.p.x-e)*.022f,h.p.z*.05f,90,3))/(2*e),fz=(fbm(h.p.x*.022f,(h.p.z+e)*.05f,90,3)-fbm(h.p.x*.022f,(h.p.z-e)*.05f,90,3))/(2*e);
    V nw=nrm(v(-fx*.9f,-1,-fz*1.1f));V rd=add(d,mul(nw,-2*dot(d,nw)));if(rd.y>-.01f)rd.y=-.01f;rd=nrm(rd);float cs=fabsf(dot(d,nw)),fr=.38f+.62f*powf(1-cs,3);
    Hit q;V aq;float oo[MAXG]={0};if(trace(add(h.p,v(0,-.05f,0)),rd,1e6f,&q)){if(q.mat==8){for(int g=0;g<nl;g++){Light*l=&li[g];if(l->axis==0&&q.p.x>l->x0-1&&q.p.x<l->x1+1&&q.p.y>l->y0-1&&q.p.y<l->y1+1)oo[l->g]+=l->e;}}else{V nq=surf(&q,&aq,0);if(q.mat!=5){path(q,nq,&r,oo);float lq=lum(aq);for(int g=0;g<G;g++)oo[g]*=lq;}}}
    else oo[1]+=skyE*.4f;
    for(int g=0;g<G;g++)o[g]+=oo[g]*fr;
   } else {path(h,n,&r,o);
    if(h.mat==10&&h.n.y<-.5f){V nw=nrm(v((rnd(&r)-.5f)*.05f,-1,(rnd(&r)-.5f)*.05f));V rd=nrm(add(d,mul(nw,-2*dot(d,nw))));if(rd.y<-.01f){float fr=.10f+.7f*powf(1-fabsf(dot(d,nw)),4);Hit q;V aq;float oo[MAXG]={0};
     if(trace(add(h.p,v(0,-.05f,0)),rd,1e6f,&q)){V nq=surf(&q,&aq,0);path(q,nq,&r,oo);float lq=lum(aq);for(int g=0;g<G;g++)oo[g]*=lq;
      for(int g=0;g<nl;g++){Light*l=&li[g];if(l->axis==0&&fabsf(q.p.z-l->z0)<46&&q.p.x>l->x0-1&&q.p.x<l->x1+1&&q.p.y>l->y0-1&&q.p.y<l->y1+1)oo[l->g]+=l->e*.8f;}}
     float la=fmaxf(lum(al),.12f);for(int g=0;g<G;g++)o[g]+=oo[g]*fr/la;}}}
   A=add(A,al);Nn=add(Nn,n);D+=-h.p.z;}
  for(int g=0;g<G;g++){float e=o[g]/spp;irr[i*G+g]=e>=0&&e<60?e:0;}alb[i*3]=A.x/spp;alb[i*3+1]=A.y/spp;alb[i*3+2]=A.z/spp;Nn=nrm(add(Nn,v(0,0,1e-6f)));nor[i*3]=Nn.x;nor[i*3+1]=Nn.y;nor[i*3+2]=Nn.z;dep[i]=D/spp;}
 // smooth the light, not across edges
 float*tmp=malloc(N*G*4);
 for(int pass=0,st=1;pass<5;pass++,st*=2){
  #pragma omp parallel for schedule(dynamic,8)
  for(int y=0;y<hh;y++)for(int x=0;x<w;x++){long i=(long)y*w+x;float acc[MAXG]={0},wg[MAXG]={0};static const float kw[3]={.375f,.25f,.0625f};int wat=mat[i]==5;
   for(int dy=-2;dy<=2;dy++)for(int dx=-2;dx<=2;dx++){int X=x+dx*st,Y=y+dy*st;if(X<0||Y<0||X>=w||Y>=hh)continue;long j=(long)Y*w+X;if(id[j]!=id[i])continue;if(wat&&pass>0)continue;
    float nd=nor[i*3]*nor[j*3]+nor[i*3+1]*nor[j*3+1]+nor[i*3+2]*nor[j*3+2];if(nd<.75f)continue;float wn=powf(nd,24)*kw[abs(dx)]*kw[abs(dy)];
    for(int g=0;g<G;g++){float A=irr[i*G+g],B=irr[j*G+g];float s=(A-B)/(.25f/(1<<(pass>2?2:pass))*(A+B)+.012f);float ww=wn*expf(-s*s*.5f);acc[g]+=ww*B;wg[g]+=ww;}}
   for(int g=0;g<G;g++)tmp[i*G+g]=wg[g]>0?acc[g]/wg[g]:irr[i*G+g];}
  float*t=irr;irr=tmp;tmp=t;}
 char p[512];uint8_t*b=malloc(N*3);printf("{\"w\":%d,\"h\":%d,\"max\":[",w,hh);
 for(int g=0;g<G;g++){ // the brightest 0.15% may clip
  int hist[4096]={0};float mx=1e-6f;for(long i=0;i<N;i++)mx=fmaxf(mx,irr[i*G+g]);for(long i=0;i<N;i++)hist[(int)(sqrtf(irr[i*G+g]/mx)*4095)]++;
  long n=0;int q=4095;while(q>0&&(n+=hist[q])<N*.0015)q--;float m=mx*powf((q+1)/4096.f,2);
  for(long i=0;i<N;i++){float e=powf(cl(irr[i*G+g]/m,0,1),1/2.2f)*255+hsh(i%w,i/w,g+100)-.0f;b[i]=cl(e,0,255);}
  sprintf(p,"%s-l%d.pgm",a[2],g);f=fopen(p,"wb");fprintf(f,"P5 %d %d 255\n",w,hh);fwrite(b,1,N,f);fclose(f);printf("%s%.4f",g?",":"",m);}
 float dm=0;for(long i=0;i<N;i++)dm=fmaxf(dm,dep[i]);printf("],\"depth\":%.1f}\n",dm);
 for(long i=0;i<N*3;i++)b[i]=cl(powf(cl(alb[i],0,1),1/2.2f)*255+.5f,0,255);sprintf(p,"%s-alb.ppm",a[2]);f=fopen(p,"wb");fprintf(f,"P6 %d %d 255\n",w,hh);fwrite(b,1,N*3,f);fclose(f);
 for(long i=0;i<N;i++){b[i*3]=cl(nor[i*3]*127+128,0,255);b[i*3+1]=cl(nor[i*3+1]*127+128,0,255);b[i*3+2]=cl(dep[i]/dm*255,0,255);}sprintf(p,"%s-geo.ppm",a[2]);f=fopen(p,"wb");fprintf(f,"P6 %d %d 255\n",w,hh);fwrite(b,1,N*3,f);fclose(f);
 fprintf(stderr,"%dx%d %d lamps %d voids %d boxes\n",w,hh,nl,nv,nb);return 0;}
