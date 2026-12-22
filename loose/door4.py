exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
import re
p='src/cards/interceptor_helpers.py'
s=open(p).read()
i=s.index("def _approx_mana_value("); j=s.index("\ndef ",i+10); k=s.rfind("\n\n\n",i,j+2)
print(s[i:j+60][-400:])
