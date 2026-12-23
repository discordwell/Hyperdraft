B=http://127.0.0.1:8472; tool=$1; args=$2
curl -s -m 60 $B/mcp -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -d "{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"$tool\",\"arguments\":$args}}" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d['result']['content'][0]['text'] if 'result' in d else d)"
