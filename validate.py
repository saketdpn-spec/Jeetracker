#!/usr/bin/env python3
import json,pathlib,sys
d=json.loads((pathlib.Path(__file__).parent/'data/syllabus.json').read_text(encoding='utf-8'))
S=d['subjects'];ch=[c for s in S for c in s['chapters']];it=[i for c in ch for i in c['items']]
got=(len(S),len(ch),len(it),[(len(s['chapters']),sum(len(c['items']) for c in s['chapters'])) for s in S])
want=(3,89,1217,[(25,360),(28,383),(36,474)])
ok=got==want and len({i['id'] for i in it})==1217 and all(i['text'] and i['tag'].rstrip('†') in('M+A','MAIN','ADV','SUPP') for i in it)
print('PASS' if ok else 'FAIL',got);sys.exit(not ok)
