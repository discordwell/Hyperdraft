exec(open('~/lab/printed-1/sc.py').read())
S=lambda n:L(n,"Swamp")
lib=["Negate","Quantum Riddler","Swamp","Duress","Island"]*4
scene("Avarice both on you", {"hand":["Insatiable Avarice"],"board":S(5),"library":lib},{},["Cast Insatiable Avarice on you: Search","Choose your Duress","Done"])
scene("Avarice tutor", {"hand":["Insatiable Avarice"],"board":S(5),"library":lib},{},["~Cast Insatiable Avarice: Search","Choose your Duress","Done"])
scene("Avarice both on foe", {"hand":["Insatiable Avarice"],"board":S(5),"library":lib},{},["~Cast Insatiable Avarice on them: Search","Choose your Duress","Done"])
scene("Shock 1", {"board":[],"hand":["Watery Grave","Multiversal Passage"],"life":1},{},["Play Wat"])
scene("Passage 1", {"board":[],"hand":["Watery Grave","Multiversal Passage"],"life":1},{},["~Play Mul","Multiversal Passage: Swamp"])
scene("BT 2", {"board":S(2),"hand":["Bitter Triumph"],"life":2,"library":["Swamp"]*3},{"board":["Llanowar Elves"]},[bd])
