import os,sys
sys.path[:0]=[os.getcwd(),os.path.expanduser('~/lab/mc-polish')]
import dev
from dev import *
from src.table.games import minecraft as M
import inspect
print([n for n in dir(M) if not n.startswith('__')][:60])
print([n for n in dir(C) if 'strike' in n.lower() or 'beat' in n.lower() or 'log' in n.lower() or 'new' in n.lower() or 'start' in n.lower()])
