import json
p='~/wt/hints/src/wiki/hints/minecraft.json'
s=open(p).read()
for a,b in [
("Monsters of yours must come before you place the torch.","If your own mobs are monsters, bring them in before you light the lane."),
("Destroy [Sleep-Stealer] first if she is in your base: your Bed does not wake you.","If [Sleep-Stealer] is in your base, destroy her first: while she is there your Bed does not wake you."),
]:
    assert s.count(a)==1,a
    s=s.replace(a,b)
json.loads(s); open(p,'w').write(s)
