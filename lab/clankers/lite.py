"""Import the clankers modules without loading every Magic set: put stubs where the packages' __init__ files would run."""
import sys,types,os
ROOT=os.environ.get('CLK_ROOT',os.path.expanduser('~/wt/clankers')); sys.path.insert(0,ROOT)
for name in ('src.cards','src.cards.clankers','src.cards.clankers.CLAN','src.engine','src.ai'):
    m=types.ModuleType(name); m.__path__=[os.path.join(ROOT,*name.split('.'))]; sys.modules[name]=m
