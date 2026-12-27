import pathlib, re
root = pathlib.Path(".")
def edit(name, *subs):
    p = root / name; s = p.read_text()
    for a, b in subs:
        assert s.count(a) == 1, (name, a[:80], s.count(a)); s = s.replace(a, b)
    p.write_text(s)
edit("types.ts", ("  breed_short: string;\n", ""))
edit("Door.tsx", ("<b>{rules.kinds[of]}</b>", "<b>{KIND[of]}</b>"),
  ("/** The four patches, each on a cat", "const KIND: Record<Breed, string> = { sleek: `Leads: ${rules.leads} better`, fluffy: 'Loses: goes home', scrappy: 'Leads: smaller wins', sneaky: 'Leads unseen' };\n\n/** The four patches, each on a cat"))
