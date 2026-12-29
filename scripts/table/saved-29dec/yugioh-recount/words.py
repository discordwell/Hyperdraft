import re,sys
for f in sys.argv[1:]:
    t=open(f).read()
    for m in re.finditer(r"(?i)chaos sorcerer|metamorphos|sakuretsu|goat|exiled force|mystic tomato|monster reborn",t):
        print(f"{f.split('/')[-1]}:{t.count(chr(10),0,m.start())+1}: "+t[max(0,m.start()-90):m.end()+110].replace("\n"," | "))
