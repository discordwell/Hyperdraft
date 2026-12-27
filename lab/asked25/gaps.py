"""gaps.py <record.jsonl>   The commands of a helper that waited longest for their answer: when asked, when answered, what came."""
import json
import sys
from datetime import datetime

asked, gaps = {}, []
for line in open(sys.argv[1], errors="replace"):
    row = json.loads(line)
    if "timestamp" not in row:
        continue
    content = (row.get("message") or {}).get("content")
    for block in content if isinstance(content, list) else ():
        if block.get("type") == "tool_use":
            asked[block["id"]] = (row["timestamp"], block["input"].get("command", "")[:900])
        elif block.get("type") == "tool_result" and block["tool_use_id"] in asked:
            when, command = asked.pop(block["tool_use_id"])
            wait = (datetime.fromisoformat(row["timestamp"]) - datetime.fromisoformat(when)).total_seconds()
            gaps.append((wait, when, row["timestamp"], command, str(block.get("content"))[:300]))
for wait, when, until, command, answer in sorted(gaps, reverse=True)[:2]:
    print(f"{wait / 60:.0f} min, asked {when}, answered {until}\n  {command}\n  -> {answer}\n")
