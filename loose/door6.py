exec(open('/tmp/door2.py').read().split("sub('src/engine/priority.py'")[0])
p='src/engine/queries.py'
s=open(p).read()
s=s.replace("from .mana import ManaCost\nfrom .rooms import cost_of\n","")
i=s.index("def mana_value("); j=s.index("def get_types(",i)
f=s[i:j]; s=s[:i]+s[j:]
open(p,'w').write(s)
sub('src/engine/mana.py',[("def _card_mana_value(card: Any) -> int:\n", f.replace("obj: GameObject","obj: Any")+"def _card_mana_value(card: Any) -> int:\n"),
("from .queries import get_colors,","from .rooms import cost_of\nfrom .queries import get_colors,"),
])
sub('src/engine/targeting.py',[("            from .queries import mana_value\n","            from .mana import mana_value\n")])
