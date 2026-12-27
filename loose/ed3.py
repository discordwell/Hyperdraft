import pathlib
p = pathlib.Path("paint/tools.ts"); s = p.read_text()
a = "    '/': [40, s([30, 14], [8, 90])],\n"
assert s.count(a) == 1
s = s.replace(a, a + "    '=': [58, s([10, 41], [48, 41]), s([10, 66], [48, 66])],\n    '±': [58, s([10, 45], [48, 45]), s([29, 26], [29, 64]), s([10, 80], [48, 80])],\n")
p.write_text(s)
p = pathlib.Path("Drawn.tsx"); s = p.read_text()
a = "  '=': [54, 'M9 42H45M9 66H45'],\n"
assert s.count(a) == 1
s = s.replace(a, a + "  '±': [58, 'M10 45H48M29 26V64M10 82H48'],\n  '…': [66, 'M13 84V86M33 84V86M53 84V86'],\n")
p.write_text(s)
p = pathlib.Path("paint/jobs.ts"); s = p.read_text()
s = s.replace("import { paintCurtain", "import { paintMark } from './marks';\nimport { paintCurtain", 1)
s = s.replace("  | { what: 'sign'; name: Sign; px: number; n?: number };", "  | { what: 'sign'; name: Sign; px: number; n?: number }\n  | { what: 'mark'; of: string; px: number };")
s = s.replace("    case 'sign': return { body: paintSign(job.name, job.px, job.n) };", "    case 'sign': return { body: paintSign(job.name, job.px, job.n) };\n    case 'mark': return { body: paintMark(job.of, job.px) };")
p.write_text(s)
