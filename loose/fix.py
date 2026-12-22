p='~/lab/printed-1/sc.py'
s=open(p).read()
s=s.replace('zones=("board","hand","graveyard","exile")','zones=("creatures","lands","others","hand","graveyard","exile")')
s=s.replace('for a in m.legal()])\ndef scene','for a in m.legal() if not a.label.startswith(("Stop at","Do not stop","Keep prio","Tap Forest","Tap Swamp","Tap Island"))])\ndef scene')
s=s.replace('''print("   ask:", json.dumps(ask)[:900])''','''(b["ask"]["kind"]!="main" or b["ask"]["prompt"]) and print("   ask:", json.dumps(b["ask"])[:900])''')
s=s.replace('''print(f"   {side} life {z.get('life')}", end="")''','''print(f"   {side} life {z.get('life')} lib {z.get('library')} pool {z.get('pool')}", end="")''')
s=s.replace('''s+=" T"''','''s+=" T"
    if c.get("subtypes") or c.get("line"): s+=" ("+c["line"].split("— ")[-1]+")" if "Creature" in c["types"] else ""''')
open(p,'w').write(s)
