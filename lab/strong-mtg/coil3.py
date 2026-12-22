import json,glob,re
R='$LEAD/reports/strong/series-mtg/'
for sd in (301,320,331,341,391,430):
    f=glob.glob(R+f'mtg-haiku-{sd}-*')[0]; prev=""
    print("=====",sd)
    for l in open(f):
        l=json.loads(l)
        if l["type"]!="user": continue
        c=l["message"]["content"][0]; c=c.get("content","") if isinstance(c,dict) else c
        t=c if isinstance(c,str) else "\n".join(x.get("text","") for x in c)
        L=t.splitlines()
        for i,x in enumerate(L):
            if re.search(r"(Regent|Harvester).*(->|creatures|come|happens|goes off)|Coil and Catch \{3\}\{U\}: Draw",x) and not re.search(r"act:|WINS",x) or re.search("^ ?(Your|Their) creatures.*(Regent|Harvester)|^  \[..\] (Marang|Harvester)",x): print("  ",x.strip()[:150])
