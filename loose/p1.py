exec(open('/tmp/pr.py').read())
REGENT="Marang River Regent"
m=table({"board":["Island"]*2,"hand":["Negate"]},{"board":["Island"]*4,"hand":[REGENT]},active="foe",bot=lambda:Passer(["Cast Coil"]))
print(L(m),[ (s.by,s.kind,s.label) for s in m.steps][:12])
g,me,foe=lay({"board":["Island"]*4,"hand":[REGENT]},{}); print([a.label for a in P.PORT.legal(g,P.PORT.decision(g))][:6])
m=table({"hand":["Overgrown Tomb"],"board":["Mountain"]*4},{}); do(m,"Play Overgrown"); print(L(m))
m=table({"board":["Soulstone Sanctuary","Unholy Annex"]+["Mountain"]*4},{}); print(L(m)); do(m,"Soulstone Sanctuary: {4}"); do(m,"End turn"); print(life(m), m.board()['ask'], L(m), names(m,'you','hand'), names(m,'you','others'))
m=table({"board":["Swamp"]*3,"hand":["Unholy Annex"]},{}); print(L(m)); do(m,"Cast Unholy"); print(L(m)); do(m,"End turn"); print(life(m), names(m,'you','hand'))
m=table({"board":["Burnout Bashtronaut"]+["Mountain"]*6},{"board":["Sentinel of the Nameless City"]},bot=lambda:Passer(["Sentinel of the Nameless City blocks"]))
do(m,"Burnout Bashtronaut: {2}"); print(m.board()['cards'][m.board()['you']['creatures'][0]]); do(m,"Attack them with Burnout"); print(L(m)); do(m,"Declare"); print(life(m),[(s.by,s.kind,s.label) for s in m.steps][-8:])
m=table({"board":["Mountain"]*3,"hand":["Tersa Lightshatter","Forest","Forest"],"library":["Shock"]*5},{}); do(m,"Cast Tersa"); print(L(m), m.board()['ask'])
do(m,L(m)[0]); print(L(m)); 
