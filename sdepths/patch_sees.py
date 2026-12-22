# lab only: redeal does nothing while SEES[0]
import re,sys
p='src/ai/depths/think.py'; s=open(p).read()
s=s.replace('    theirs = sea.sides[1 - seat]\n    shapes','    if SEES[0]:\n        return\n    theirs = sea.sides[1 - seat]\n    shapes',1).replace('def redeal(','SEES: list[bool] = [False]\n\n\ndef redeal(',1)
assert 'SEES[0]' in s; open(p,'w').write(s)
