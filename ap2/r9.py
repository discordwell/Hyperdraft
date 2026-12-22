from real import *
def ids(r,n,z=None):
    for o in r.st.objects.values():
        if o.name==n and o.zone.name in("HAND","BATTLEFIELD"): print("     ids",n,o.zone.name,len(o.interceptor_ids),[(i in r.st.interceptors) and (r.st.interceptors[i].duration, r.st.interceptors[i].priority.name) for i in o.interceptor_ids], "acts",len(getattr(o.state,'activated_abilities',[]) or []))
print("### Ugin by Stock Up")
r=Real(["Island"]*6+["Stock Up"]+["Island"]*3+["Ugin, Eye of the Storms"]+["Island"]*5,["Forest"]*6+["Llanowar Elves","Sentinel of the Nameless City"],wants=["Cast Llanowar","Cast Sentinel"], fill="Island", ffill="Forest",quiet=True)
r.to(3); r.do("Cast Stock Up"); r.do("Choose Ugin"); r.do("Choose Island"); r.do("Done"); ids(r,"Ugin, Eye of the Storms")
r.to(7); r.quiet=False; r.do("Cast Ugin",look=True); r.do("Choose",look=True); ids(r,"Ugin, Eye of the Storms")
print("### Nova / Bashtronaut by Consult")
r=Real(["Mountain"]*3+["Island"]*2+["Mountain","Consult the Star Charts"]+["Island"]*2+["Nova Hellkite","Island","Burnout Bashtronaut"]+["Island"]*5,["Forest"]*6+["Llanowar Elves","Sentinel of the Nameless City"],wants=["Cast Llanowar","Cast Sentinel"], fill="Island", ffill="Forest",quiet=True)
r.to(5); r.show(); r.do("Cast Consult"); r.do("Choose Nova"); ids(r,"Nova Hellkite")
r.do("Cast Nova") ;r.to(6); r.do("Cast Nova Hellkite (warp"); ids(r,"Nova Hellkite"); r.show()
