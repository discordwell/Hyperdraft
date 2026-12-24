#include "shade.h"
#include "models.h"
#include "beasts.h"
#include "things.h"
#include "letters.h"
int main(int c,char**v){ // name air size samples out threads [room around it]
  std::string n=v[1];F f=atof(v[2]);int S=atoi(v[3]),spp=atoi(v[4]);Shot s;Model M;if(!build(n,f,M,s)&&!beast(n,f,M,s)&&!thing(n,f,M,s)&&!abc(n,f,M,s)){fprintf(stderr,"no model %s\n",n.c_str());return 1;}
  if(c>7)s.half*=atof(v[7]);
  int W=(int)(S*s.asp+0.5f);render(M,{s.cx,s.cy,0},s.half,W,S,spp,s.slack,v[5],atoi(v[6]));printf("%s:%g {\"half\":%g,\"asp\":%g,\"cx\":%g,\"cy\":%g",n.c_str(),f,s.half,s.asp,s.cx,s.cy);for(auto&a:s.at)printf(",\"%s\":[%.3f,%.3f]",a.first.c_str(),a.second.x,a.second.y);printf("}\n");}
