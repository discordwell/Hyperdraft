import sys,re
LAND={"Hallowed":"wu","Floodfarm":"wu'","Meticulous":"wuT","Steam Vents":"ur","Sunbillow":"wr'","Riverpyre":"ru'","Elegant":"rwT","Thundering":"urT","Plains":"w","Mountain":"r","Island":"u","Mistrise":"uM","Restless":"RestT","Demolition":"c","Spirebluff":"urS","Multiversal":"any","Agna":"uA","Fabled":"fetch","Forest":"g","Escape":"fetch","Promising":"fetch","Breeding":"gu","Willowrush":"gu'","Botanical":"gu","Ba Sing":"g","Soulstone":"soul"}
me=re.compile("|".join(LAND))
for f in sys.argv[1:]:
    t=open(f).read().split("\n"); out=[]; mine="A" if re.search(r"A=(jesk|azor|sc32_2026_02_03_4|sc32_2026_02_0\(hard\)x)",t[0]) else "B"
    if "izzet" in sys.argv[0]: pass
    for l in t[4:-1]:
        if 'mulligan' in l or 'surveil: None' in l or 'choice library_search' in l or 'shockland' in l and 'Pay' not in l: continue
        l=l.replace("-- T","T").replace(" life ","♥").replace("   A ","A| ").replace("   B ","B| ").replace("  A main : ","a: ").replace("  B main : ","b: ").replace("  A ","a: ").replace("  B ","b: ").replace("Cast ","").replace("declare ","").replace(" → "," > ").replace("respond","resp").replace("main choice shockland: Pay 2 life","(pays 2)").replace("main target target:","picks")
        l=re.sub(r"\([^)]*from [^)]*\)|: This land becomes.*|\{T\}, Sacrifice this token: Target creature you control explores\.|: Search your lib.*",lambda m:"(exile)" if "exile" in m[0] else "",l); l=re.sub(r"T(\d+) (.)'s turn",r"T\1 \2",l)
        l=l.replace(" (kicker {1}{U})","+kick")
        if l[1:2]=="|" and "hand" in l: h=l.rindex("hand"); l=l[:h]+me.sub(lambda m:LAND[m[0]],l[h:])
        if l.startswith(("a: Activate Fabled","b: Activate Fabled")): continue
        out.append(l)
    # a main phase's moves of one side on one line
    j=[]
    for l in out:
        if j and l[:3] in("a: ","b: ") and j[-1][:3]==l[:3]: j[-1]+="; "+l[3:]
        else: j.append(l)
    print(t[0]); print("\n".join(j)); print()
