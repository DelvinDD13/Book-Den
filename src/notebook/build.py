#!/usr/bin/env python3
"""Join the parts of Notebook into src/l64.js, then: python3 src/inject.py src/l64.js"""
import base64, pathlib
here = pathlib.Path(__file__).resolve().parent
HEAD = '''// ===== L64: Notebook, his reading year drawn like a bullet journal (approved Dec 7 2026: "Go" on the mock).
// He sent twelve screens of a hand-drawn reading journal and chose all of its pages, in the notebook look: Stack (the next year's
// must-reads from the 2027 plan), Shelf (painted spines toward a goal he sets; row "notebook" {goal}), Book Tetris (a piece per book,
// shape and colour by genre), Monthly, Rating and Genre trackers, Which days I read (L35 sessions; dark = a finish), review cards by
// month (dates, pages, hours, his rating, genre, his latest journal note) and the month's checklist with stats. A chip "Notebook" in the
// Home header opens it; tapping a book opens its page and comes back. Nothing animates. Built from src/notebook by build.py.
(function () {
'''
body = (here / 'view.js').read_text() + (here / 'style.js').read_text()
f = lambda n: base64.b64encode((here / 'fonts' / n).read_bytes()).decode()
body = body.replace('%%PH%%', f('patrick-hand-latin-400-normal.woff2')).replace('%%C4%%', f('caveat-latin-400-normal.woff2')).replace('%%C7%%', f('caveat-latin-700-normal.woff2'))
(here.parent / 'l64.js').write_text(HEAD + body + '})();\n')
print('built', len(HEAD + body))
