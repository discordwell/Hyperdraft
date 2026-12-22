from real import *
r=Laid(dict(board=["Island"]*9+["Marang River Regent"],hand=["Marang River Regent"]),dict(),quiet=False)
print([l for l in r.labels() if "Regent" in l])
r=Laid(dict(board=["Island"]*9+["Marang River Regent"],hand=[]),dict(),quiet=False)
print([l for l in r.labels() if "Regent" in l])
r=Laid(dict(board=["Island"]*9+["Marang River Regent"],hand=["Marang River Regent"]),dict(),quiet=False)
r.do("Cast Marang"); r.do("Choose your Marang River Regent"); r.do("Done"); print(r.labels()); 
