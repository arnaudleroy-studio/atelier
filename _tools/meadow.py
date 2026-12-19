"""
////////////////////////////////////////////////////////////////////////////////
//
//   M E A D O W
//   ===========
//   file: _tools/meadow.py [the gardener]
//   task: write every page of the site onto the meadow.
//         the words live in _content/ + this file only gives them a place.
//   usage: python3 _tools/meadow.py   (from the repo root, then drawings.py + head.py)
//   auth: [a.l.]
//
////////////////////////////////////////////////////////////////////////////////

        ,  ,                 one fragment of words per page.
     ,  |\/|  ,              the same sky behind all of them.
     |\ |  | /|              the name keeps its corner.
   ~~~~~~~~~~~~~~~~~         the words keep the right.

[ 01 ] what it does
  * reads _content/<page>.html (only the words + pictures of the page)
  * draws /projects.html from _tools/quests.py (the record)
  * adds the trail (previous + next quest) under every project
  * wraps it all: the banner + an empty <head> (head.py fills it)
    + the meadow behind + the name + the menu + meadow.js
  * never touches index.html (the meadow alone), game.html, secret.html
"""
import os, sys, glob
sys.path.insert(0, os.path.dirname(__file__))
from quests import QUESTS, ORDER, ERAS

P = '<span class="pl">+</span>'
SW = {"live": "live", "wip": "in the making", "end": "quest terminated", "drawn": "on paper"}
MENU = [("projects", "/projects.html"), ("journal", "/journal.html"), ("studio", "/studio.html"),
        ("blog", "/blog/"), ("contact", "/contact.html")]

def section(f):
    if f.startswith("project-") or f == "projects.html": return "projects"
    if f.startswith("blog/"): return "blog"
    return f.replace(".html", "")

# [ 02 ] the projects page is drawn from the record
def projects():
    rows = "\n".join(
        f'<a class="q" href="/{q["file"]}"><span>{q["no"]}</span><b>{q["title"]}</b>'
        f'<span class="s {q["state"]}">{SW[q["state"]]}</span><small>{q["desc"].replace(" + ", f" {P} ")}</small></a>'
        for q in QUESTS)
    eras = f" {P} ".join(f'<a href="{u}">{e.replace("-", " to ")}</a>' for e, u in [("2026", "/archive/2026/")] + ERAS)
    return (f'<h1>projects</h1>\n<p class="lead">a catalogue of side quests。 the ones that grew {P} '
            f'the ones that stopped {P} the ones still on paper。</p>\n{rows}\n'
            f'<p class="lead eras">the older drawings rest here {P} {eras}</p>\n')

def trail(f):
    i = [o[0] for o in ORDER].index(f)
    pf, pn, pnum = ORDER[i - 1]; nf, nn, nnum = ORDER[(i + 1) % len(ORDER)]
    return (f'<nav class="trail" aria-label="more projects"><a href="/{pf}">◂ {pnum} {P} {pn}</a>'
            f'<a href="/projects.html">all</a><a href="/{nf}">{nnum} {P} {nn} ▸</a></nav>\n')

BANNER = """<!--
////////////////////////////////////////////////////////////////////////////////
//
//   A R N A U D   L E R O Y   +   S T U D I O
//   =========================================
//   system_ver: 3.0.0 [the meadow]
//   build_date: dec 27 2024 + rev dec 19 2026
//   page: {page}
//   words: _content/{f} + drawn by _tools/meadow.py
//   auth: [a.l.]
//
////////////////////////////////////////////////////////////////////////////////
-->
"""

def page(f, words):
    cur = section(f)
    here = ' aria-current="page"'
    menu = "".join(f'<a href="{u}"{here if n == cur else ""}>{n}</a>' for n, u in MENU)
    extra = trail(f) if f.startswith("project-") else ""
    return (BANNER.format(page=f.replace(".html", "").replace("/index", "").replace("-", " "), f=f) +
            '\n<!DOCTYPE html>\n<html lang="en">\n<head>\n</head>\n<body class="page">\n'
            '<div class="stage" id="stage"><canvas id="c" width="576" height="324" aria-hidden="true"></canvas>'
            '<div id="veil"></div><canvas id="plus" aria-hidden="true"></canvas></div>\n'
            f'<nav class="top" aria-label="main"><a class="home" href="/">arnaud leroy</a>{menu}</nav>\n'
            f'<main id="main">\n{words.strip()}\n{extra}</main>\n'
            '<script src="/meadow.js?v=0" defer></script>\n</body>\n</html>\n\n'
            '<!--\n////////////////////////////////////////////////////////////////////////////////\n'
            '// END OF FILE\n// "silence is a material"\n'
            '////////////////////////////////////////////////////////////////////////////////\n-->\n')

def keep_head(f, new):
    """keep the <head> head.py already wrote, so running meadow.py alone never strips it"""
    if not os.path.exists(f): return new
    old = open(f, encoding="utf-8").read()
    a, b = old.find("<head>"), old.find("</head>")
    if a < 0 or b < 0 or 'meadow.css' not in old[a:b]: return new
    return new.replace("<head>\n</head>", old[a:b + 7], 1)

done = 0
for src in sorted(glob.glob("_content/**/*.html", recursive=True)):
    f = os.path.relpath(src, "_content")
    out = page(f, open(src, encoding="utf-8").read())
    open(f, "w", encoding="utf-8").write(keep_head(f, out)); done += 1
open("projects.html", "w", encoding="utf-8").write(keep_head("projects.html", page("projects.html", projects()))); done += 1
print(f"meadow: {done} pages written on the meadow")

# //////////////////////////////////////////////////////////////////////////////
# // END OF FILE
# // "the words change + the sky stays"
# //////////////////////////////////////////////////////////////////////////////
