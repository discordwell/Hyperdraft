import asyncio, sys, time, re, random
from mcp.client import Client
URL=sys.argv[1]; GAME=sys.argv[2]
async def main():
    async with Client(URL) as c:
        tools=(await c.list_tools()).tools
        print([t.name for t in tools], sum(len(t.model_dump_json(exclude_none=True)) for t in tools), "chars of tools")
        async def call(tool, **kw):
            t=time.time(); r=await c.call_tool(tool, kw); s="\n".join(x.text for x in r.content)
            print(f"\n#### {tool} {kw} [{time.time()-t:.1f}s, {len(s)} chars, err={r.is_error}]"); print(s[:int(sys.argv[3]) if len(sys.argv)>3 else 1500]); return s
        await call("games")
        s=await call("new_match", game=GAME, against="regular")
        code=re.search(r"code: (\S+)",s)[1]
        s=await call("sit", code=code, name="Walker <b>")
        if "YOUR MOVE" not in s: s=await call("wait", code=code)
        rng=random.Random(1)
        for i in range(int(sys.argv[4]) if len(sys.argv)>4 else 4):
            if "match is over" in s: break
            if "YOUR MOVE" not in s: s=await call("wait", code=code); continue
            moves=[l.split("  ")[0] for l in s.split("YOUR MOVE")[1].splitlines()[1:] if "  " in l]
            await call("try_moves", code=code, moves=[moves[0], moves[-1]])
            if i<2: await call("think", code=code)
            s=await call("play", code=code, moves=[moves[0], "end_turn"] if "end_turn" in moves else [moves[0]], say="Hello there")
        await call("note", code=code, text="hold the big one")
        await call("handbook", code=code)
        await call("look", code=code)
        await call("look", code="BBBB-BBBB")
asyncio.run(main())
