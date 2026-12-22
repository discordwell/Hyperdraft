#!/bin/bash
curl -sS --max-time 115 --data-binary @- http://127.0.0.1:$1/
