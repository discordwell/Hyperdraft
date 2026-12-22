import json,random,sys
from src.table import match as M
import inspect
print([n for n in dir(M) if not n.startswith('_')])
print(inspect.signature(M.Match.__init__) if hasattr(M,'Match') else '')
