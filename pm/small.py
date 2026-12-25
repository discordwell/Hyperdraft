import ast,re,subprocess,sys
root='~/wt/clean-magic/'
p=root+'tests/mtg_small_cards.py'
s=open(p).read(); t=ast.parse(s)
others=''
for q in subprocess.run(['git','ls-files','tests','scripts','src/wiki','src/table'],cwd=root,capture_output=True,text=True).stdout.split('\n'):
    if q.endswith('.py') and q not in('tests/mtg_small_cards.py','tests/cards/mtg/mtg_card_kit.py'):
        others+=open(root+q,errors='ignore').read()
cards={}
for n in t.body:
    if isinstance(n,ast.Assign) and isinstance(n.value,ast.Call) and isinstance(n.targets[0],ast.Name):
        nm=[k.value.value for k in n.value.keywords if k.arg=='name' and isinstance(k.value,ast.Constant)]
        if nm: cards[n.targets[0].id]=nm[0]
used={v:c for v,c in cards.items() if re.search(re.escape(c)+r'\b',others)}
print(len(cards),len(used)); print(sorted(used.values())); print('unused',sorted(set(cards.values())-set(used.values())))
