from real import *
r=Real(["Mountain"]*6+["Nova Hellkite","Mountain","Mountain"],["Forest"]*6+["Llanowar Elves","Llanowar Elves","Sentinel of the Nameless City","Icetill Explorer","Forest"],wants=["Cast Llanowar","Cast Sentinel"], fill="Mountain", ffill="Forest",quiet=True)
def nova():
    o=next(o for o in r.st.objects.values() if o.name=="Nova Hellkite")
    print(o.zone.name, len(o.interceptor_ids), [(i in r.st.interceptors) and (r.st.interceptors[i].duration, getattr(r.st.interceptors[i],'_warp_marker',0), r.st.interceptors[i].is_triggered_ability) for i in o.interceptor_ids])
r.to(3); nova()
r.do("Cast Nova Hellkite"); nova(); r.do("Choose their Llanowar"); nova()
r.do("End turn"); nova()
r.to(5); nova()
r.quiet=False
r.do("Cast Nova Hellkite"); nova()
