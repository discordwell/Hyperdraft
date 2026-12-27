exec(open('/tmp/pr.py').read())
S="Sentinel of the Nameless City"; CUB="Badgermole Cub"
m=table({"board":["Plains"]*4,"hand":["Seam Rip"]},{"board":[CUB,S,"Swamp"]}); print(L(m)); do(m,"Cast Seam Rip"); print(L(m), m.board()['ask'])
m=table({"board":["Mountain"]*3,"hand":["Tersa Lightshatter","Forest","Forest"],"library":["Shock"]*5},{}); do(m,"Cast Tersa"); do(m,"Choose your Forest (1"); print(L(m)); do(m,"Choose your Forest (2"); print(L(m),names(m,'you','hand'))
m=table({"board":["Mountain"]*6,"hand":["Tersa Lightshatter"]},{"board":["Island"]*3,"hand":["Three Steps Ahead"]},bot=lambda:Passer(["Cast Three Steps"])); do(m,"Cast Tersa"); print([(s.by,s.kind,s.label) for s in m.steps][-6:], L(m))
m=table({"board":["Mountain"]*6,"hand":["Tersa Lightshatter"]},{"board":["Island"]*3,"hand":["No More Lies"]},bot=lambda:Passer(["Cast No More"])); do(m,"Cast Tersa"); print([(s.by,s.kind,s.label) for s in m.steps][-6:], L(m))
m=table({"board":["Mountain"]*6,"hand":["Tersa Lightshatter"]},{"board":["Island"]*3+["Plains"],"hand":["No More Lies"]},bot=lambda:Passer(["Cast No More"])); do(m,"Cast Tersa"); print([(s.by,s.kind,s.label) for s in m.steps][-6:], L(m), m.board()['ask'])
m=table({"board":["Plains"]*4,"hand":["Day of Judgment"]},{"board":["Forest"]*3,"hand":["Earthbender Ascension"]},active="foe",bot=lambda:Passer(["Cast Earthbender"])); print(L(m)); 
m=table({"board":["Forest"]*5,"hand":["Earthbender Ascension","Fabled Passage"],"library":["Forest"]*9},{}); do(m,"Cast Earthb"); print(L(m)[:4], m.board()['ask']['prompt']); do(m,L(m)[0]); print(L(m)[:5], m.board()['ask']); 
while m.board()['ask']['kind']=='choice': do(m,L(m)[0])
do(m,"Play Fabled"); print(L(m)[:3]); do(m,"Fabled Passage:"); print(L(m)[:4],[ (c['name'],c.get('counters'),c.get('tapped')) for c in m.board()['cards'].values()])
