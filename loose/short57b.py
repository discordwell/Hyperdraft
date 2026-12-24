import pathlib
E={"cats":{"Their cat is hidden, so play Snuggles, who comes home if he loses.":"Their cat is hidden, so play Snuggles, who survives a loss."},
"finance":{"Borrow on it at the pump, for 1 Cash and 1 more Attack.":"Borrow on it at the pump to give it 1 more Attack.",
"You owe nothing now, so borrow on one of yours again.":"You owe nothing now, so borrow once more."},
"scp":{"Play Chief Sato, because somebody must break the doors.":"Play Chief Sato, who can break into their cells."}}
for g,l in E.items():
    p=pathlib.Path(f"frontend/src/table/games/{g}/lesson.json"); s=p.read_text()
    for a,b in l.items():
        if '"%s"'%a not in s: print("??",g,a); continue
        s=s.replace('"%s"'%a,'"%s"'%b)
    p.write_text(s)
