import sys; src=open('/tmp/kin-crash.py').read()
src=src.replace("able = W._able", "import types; exec(compile(open('/tmp/kinold/win_old.py').read(),'win_old','exec'), W.__dict__)\nable = W._able",1)
exec(src)
