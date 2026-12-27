from pathlib import Path
p = Path('/tmp/next-hands/serve/planted/frontend/dist/index.html'); t = p.read_text()
if 'planted' not in t:
    p.write_text(t.replace('</head>', '<script>setTimeout(()=>{throw Error("planted")},2500)</script><style>.t-controls{position:fixed!important;left:1700px!important}</style></head>'))
