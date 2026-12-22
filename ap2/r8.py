from real import *
def ids(r,n):
    for o in r.st.objects.values():
        if o.name==n and o.zone.name!="LIBRARY": print("     ids",n,o.zone.name,len(o.interceptor_ids),[(i in r.st.interceptors) and r.st.interceptors[i].duration for i in o.interceptor_ids], "level",getattr(o.state,'class_level',None), "acts",len(getattr(o.state,'activated_abilities',[]) or []))
print("######## Stormchaser's Talent level 2, Boomerang Basics on it, again")
r=Real(["Island"]*5+["Stormchaser's Talent","Boomerang Basics","Boomerang Basics","Burnout Bashtronaut","Mountain","Island","Island","Island"],[], fill="Island", ffill="Forest",quiet=True)
r.to(1); r.quiet=False; r.do("Cast Stormchaser",look=True); r.do("End turn"); r.quiet=True
r.to(5); r.quiet=False; ids(r,"Stormchaser's Talent"); r.show()
r.do("Cast Boomerang Basics on your Otter")
r.do("Stormchaser's Talent: {3}{U}",look=True); r.do("Choose",look=True); ids(r,"Stormchaser's Talent")
r.to(6); r.do("Cast Boomerang Basics on your Storm",look=True); ids(r,"Stormchaser's Talent"); r.do("Cast Stormchaser",look=True); ids(r,"Stormchaser's Talent")
r.do("Stormchaser's Talent: {3}{U}",look=True)
