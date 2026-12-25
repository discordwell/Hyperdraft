import xml.etree.ElementTree as E, collections, sys
t=E.parse('/tmp/whole/old.xml').getroot()
c=collections.Counter(); n=collections.Counter(); bad=collections.Counter(); st=collections.Counter()
for tc in t.iter('testcase'):
    f=tc.get('classname'); f='.'.join(p for p in f.split('.') if not p[:1].isupper())
    c[f]+=float(tc.get('time')); n[f]+=1
    k=next((x.tag for x in tc if x.tag in('failure','error','skipped')),'ok'); st[k]+=1
    if k in('failure','error'): bad[f]+=1
print(sum(c.values()),sum(n.values()),st)
g=collections.Counter()
for f,s in c.items(): g['unhappy' if 'unhappy' in f else (f.split('.')[-1]+'_x').split('_')[1]]+=s
print(g.most_common(40))
for f,s in c.most_common(70): print(f"{s:7.1f} {n[f]:4d} {bad[f]:3d} {f}")
print('bad',bad)
