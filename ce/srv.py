"""The worktree's server with one thing changed in memory: NOSTEADY=1 takes the kept answers out; BREAK=file:function makes a card function raise."""
import os, sys, contextlib
sys.path.insert(0, os.getcwd())
if os.environ.get("NOSTEADY"):
    import src.engine.steady as st
    @contextlib.contextmanager
    def steady(state): yield
    st.steady = steady
    import src.engine.priority as pr; pr.steady = steady
if os.environ.get("BREAK"):
    f, name = os.environ["BREAK"].split(":"); M=sys.monitoring; M.use_tool_id(4,"b")
    def start(code, off):
        if not code.co_filename.endswith(f): return M.DISABLE
        if code.co_qualname==name: raise TypeError("'NoneType' object is not subscriptable (put there by the check)")
        return M.DISABLE
    M.register_callback(4, M.events.PY_START, start); M.set_events(4, M.events.PY_START)
import uvicorn
uvicorn.run("src.server.main:socket_app", host="127.0.0.1", port=int(sys.argv[1]), log_level="warning")
