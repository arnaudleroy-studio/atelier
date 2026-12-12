"""
////////////////////////////////////////////////////////////////////////////////
//
//   S H E E T S
//   ===========
//   file: _tools/sheets.py [the draughtsman]
//   draws, from quests.py, everything that must agree across the site:
//     [1] the title block (the footer of every page)
//     [2] the big outlined sheet number behind every project page
//     [3] the archive rows + the quest log on /projects.html
//   usage: python3 _tools/sheets.py   (from the repo root, then head.py)
//   auth: [a.l.]
//
////////////////////////////////////////////////////////////////////////////////

    +-----------------------------+-------------+
    |                             | sheet  12   |
    |   every page is a sheet.    +-------------+
    |   every sheet has a block   | drawn  a.l. |
    |   in its corner that says   | scale  1:1  |
    |   what it is.               | status  +   |
    +-----------------------------+-------------+

rule: the markup written here is the markup served. components.js only
      wakes it up (the sun/moon + the world switch). never build it twice.
"""
import os, re, sys, datetime
sys.path.insert(0, os.path.dirname(__file__))
from quests import QUESTS, SHEETS, REV, ERAS, STATE_WORDS, KIND_WORDS

YEAR = datetime.date.today().year
YEARS = [2024, 2025, 2026]          # the columns of the quest log (add one each january)
P = '<span class="plus">+</span>'
def plus(text):
    """the studio writes + for commas: every ' + ' becomes the small spinning plus"""
    return text.replace(" + ", f" {P} ")

# =============================================================================
# [ 01 ] THE TITLE BLOCK
# =============================================================================
SUN = '''<svg class="sun-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'''
MOON = '''<svg class="moon-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>'''

def title_block(s):
    era, era_url = ERAS[0]
    cell = lambda k, v, extra="": f'<div class="tb-cell{extra}"><span class="tb-k">{k}</span><span class="tb-v">{v}</span></div>'
    return f'''<footer class="title-block mono-font" data-sheet="{s["no"]}">
        <!-- [ TITLE BLOCK ] drawn by _tools/sheets.py + edit quests.py, not this -->
        <div class="tb-studio">
            multidisciplinary design<br>
            studio based in lisbon {P} paris {P} tokyo<br>
            <span class="tb-copy">c 2024 {P} {YEAR} arnaud leroy</span>
        </div>
        <div class="tb-grid">
            {cell("sheet", s["no"], " tb-no")}
            {cell("title", plus(s["title"]), " tb-title")}
            {cell("drawn", "a.l.")}
            {cell("date", plus(REV))}
            {cell("scale", s["scale"])}
            {cell("status", plus(s["state"]))}
            <div class="tb-cell tb-tools">
                <button type="button" id="world-switch" class="tb-world" title="knock on the door again">world {P} <span id="world-name">classic</span></button>
                <a class="tb-era" href="{era_url}" title="the site as it was + frozen">the original {P} {era.replace("-", "-")}</a>
                <div id="mode-toggle" role="button" tabindex="0" aria-label="day or night" title="day or night">{SUN}{MOON}</div>
            </div>
        </div>
    </footer>'''

# =============================================================================
# [ 02 ] THE ARCHIVE ROWS (list view) + THE QUEST LOG (time view)
# =============================================================================
def tags(q):
    t = [f'<span class="tag-pill {c}">{w}</span>' for c, w in q["tags"]]
    if q["state"] == "wip": t.append('<span class="tag-pill tag-wip">in the making</span>')
    if q["state"] == "end": t.append('<span class="tag-pill tag-end">quest terminated</span>')
    return "\n                            ".join(t)

def row(q):
    cls = "project-row is-terminated" if q["state"] == "end" else "project-row"
    desc = q["desc"].replace(" + ", ' <span class="plus-spin">+</span> ')
    return f'''                <a href="/{q["file"]}" class="{cls}" data-category="{q["cats"]}">
                    <span class="p-id">{q["no"]}</span>
                    <div class="p-content">
                        <h2 class="p-title">{q["title"]}</h2>
                        <div class="tag-container">
                            {tags(q)}
                        </div>
                        <span class="p-desc">{desc}</span>
                    </div>
                    <span class="p-year">{q["born"][:4]}</span>
                </a>
'''

def log_row(q):
    """one line of the quest log. a line starts at the middle of its year,
    or at its month when the month is known. it runs to today if alive."""
    col = YEARS.index(int(q["born"][:4])) + 2          # column 1 is the name
    start = (int(q["born"][5:7]) - 0.5) / 12 if len(q["born"]) > 4 else 0.5
    mark = {"live": "alive", "wip": "in the making", "end": "quest terminated", "drawn": "drawn"}[q["state"]]
    if q["state"] in ("live", "wip"):
        stop = len(YEARS) + 2
    elif q["state"] == "end":
        stop = YEARS.index(int(q.get("ended", q["born"])[:4])) + 3
    else:
        stop = col + 1
    span = stop - col
    line = (f'<span class="log-line {q["state"]}" '
            f'style="grid-column:{col} / {stop};--start:{start:.2f};--span:{span}"></span>')
    return f'''                    <a class="log-row is-{q["state"]}" href="/{q["file"]}" aria-label="{q["title"]} + {q["born"]} + {mark}">
                        <span class="log-name"><span class="p-id">{q["no"]}</span> {q["title"]}</span>
                        {line}
                    </a>
'''

def quest_log():
    out = [f'''            <figure class="quest-log" id="quest-log" hidden>
                <figcaption class="log-key">
                    <span class="log-key-born">born</span>
                    <span class="log-key-live">still alive</span>
                    <span class="log-key-end">quest terminated</span>
                    <span class="log-key-wip">in the making</span>
                    <span class="log-key-drawn">a drawing</span>
                </figcaption>
                <div class="log-head" aria-hidden="true"><span>sheet</span>{"".join(f"<span>{y}</span>" for y in YEARS)}</div>
''']
    for kind in ("quest", "side", "study"):
        out.append(f'                <div class="log-kind">{KIND_WORDS[kind]}</div>\n')
        out += [log_row(q) for q in QUESTS if q["kind"] == kind]
    out.append(f'''                <p class="log-note">a dot sits in its year. months only where they are known {P} never invented。</p>
            </figure>
''')
    return "".join(out)

def between(s, name, body):
    a, b = f"<!-- [ {name} ] -->", f"<!-- [ /{name} ] -->"
    if a not in s:
        raise SystemExit(f"marker {a} missing")
    return re.sub(re.escape(a) + r".*?" + re.escape(b), lambda m: a + "\n" + body + "            " + b, s, flags=re.S)

# =============================================================================
# [ 03 ] PRESS EVERY SHEET
# =============================================================================
for f, s in SHEETS.items():
    page = open(f, encoding="utf-8").read()
    page = re.sub(r"<footer[^>]*>.*?</footer>", lambda m: title_block(s), page, count=1, flags=re.S)
    # the giant outlined number + project pages only
    page = re.sub(r'\n?\s*<div class="sheet-no"[^>]*>[^<]*</div>', "", page)
    if f.startswith("project-"):
        page = page.replace('<div class="fixed-axis right-axis"></div>',
                            f'<div class="fixed-axis right-axis"></div>\n    <div class="sheet-no" aria-hidden="true">{s["no"]}</div>', 1)
    if f == "projects.html":
        page = between(page, "ROWS", "".join(row(q) for q in QUESTS))
        page = between(page, "LOG", quest_log())
    open(f, "w", encoding="utf-8").write(page)

print(f"sheets drawn: {len(SHEETS)}")

# //////////////////////////////////////////////////////////////////////////////
# // END OF FILE
# // "a drawing without a title block is only a sketch"
# //////////////////////////////////////////////////////////////////////////////
