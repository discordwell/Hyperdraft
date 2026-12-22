D='$LEAD/looks/clankers/opus/scratch/'
t=open(D+'hands.js').read()
a="const u=h.u;u.x+=(h.px+h.dx-u.x)*Math.min(1,dt*22);"
assert t.count(a)==1
t=t.replace(a,"const u=h.u,free=h.px+h.dx,to=h.target?mix(blockX(h.target),free,.16):free;u.x+=(to-u.x)*Math.min(1,dt*(h.target?14:22));")
open(D+'hands.js','w').write(t)
t=open(D+'main.js').read()
a="  // numbers\n  const inIt"
assert t.count(a)==1
t=t.replace(a,"""  // it may not stand there: a chalk cross on the way
  if(held&&held.no){const v=held.no,x=v.x+place(v).w*.62,y=v.y-place(v).h*.45,s=phone?13:30;for(const k of[-1,1])chalk(g,[[x-s,y-s*k],[x+s,y+s*k]],phone?4:9,0,false)}
"""+a)
open(D+'main.js','w').write(t)
