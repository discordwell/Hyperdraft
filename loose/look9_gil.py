import sys, time, threading, collections
src = open("/tmp/look9_slow.py").read()
src = src.replace("worst[0] = max(worst[0], time.monotonic() - b)", """
        d = time.monotonic() - b
        if d > .2:
            f = sys._current_frames()[threading.main_thread().ident]; s = []
            while f and len(s) < 9: s.append(f"{f.f_code.co_filename.split('/')[-1]}:{f.f_lineno}:{f.f_code.co_name}"); f = f.f_back
            print(round(d, 2), " < ".join(s))
        worst[0] = max(worst[0], d)""")
exec(compile(src, "slow", "exec"))
