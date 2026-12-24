import re
q='tests/table/test_lesson_lines.py'; t=open(q).read()
a='''o.all("look") and o.leads(lambda b, m: b["you"]["sonar"] < o.you["sonar"])'''; assert a in t
t=t.replace(a,'''o.all("look") and not any(o.cards[m.targets[0]]["seen"] for m in o.lit)'''); open(q,'w').write(t)
p='frontend/src/table/games/scp/lesson.json'; s=open(p).read(); s=re.sub(r'"seed": \d+',f'"seed": 1480',s,count=1); open(p,'w').write(s)
