"""
////////////////////////////////////////////////////////////////////////////////
//
//   F R E E Z E
//   ===========
//   file: _tools/freeze.py [archivist]
//   task: press the whole site as it stands today into /archive/<era>/
//         so a redesign never kills the version before it.
//   usage: python3 _tools/freeze.py 2024-2026
//   auth: [a.l.]
//
////////////////////////////////////////////////////////////////////////////////

     ___________________
    |  ___   ___   ___  |
    | |   | |   | |   | |      an era is a drawer.
    | |___| |___| |___| |      close it gently.
    |  ___   ___   ___  |      never throw it away.
    | |   | |   | |   | |
    | |___| |___| |___| |
    |___________________|

[ 01 ] what it does
  * copies every page + style.css + components.js into archive/<era>/
  * rewrites root links (/projects.html) to stay inside the era
    (/archive/<era>/projects.html). pictures stay shared at the root.
  * stamps each page: noindex + a quiet band that says which era you are in
  * refuses to overwrite an era that already exists: a frozen era stays frozen
"""
import os, re, sys, shutil

if len(sys.argv) != 2 or not re.fullmatch(r"\d{4}(-\d{4})?", sys.argv[1]):
    sys.exit("usage: python3 _tools/freeze.py 2024-2026")
ERA = sys.argv[1]
OUT = f"archive/{ERA}"
if os.path.exists(OUT):
    sys.exit(f"{OUT} already exists + a frozen era stays frozen")

# [ 02 ] what travels into the drawer (pages + the two engines + the game art)
PAGES = [f for f in os.listdir(".") if f.endswith(".html")] + \
        ["blog/" + f for f in os.listdir("blog") if f.endswith(".html")]
ENGINES = ["style.css", "components.js", "worlds.css", "worlds.js"]
PREFIX = f"/archive/{ERA}/"

def is_page(path):
    """a root path that points at a page or an engine (not a picture)"""
    p = path.split("?")[0].split("#")[0]
    return p == "" or p.endswith("/") or p.endswith(".html") or p in ("style.css", "components.js", "worlds.css", "worlds.js")

def relink(text):
    # href="/x" + src="/x" + '/x' inside the scripts
    def swap(m):
        q, path = m.group(1), m.group(2)
        return f"{q}{PREFIX}{path}" if is_page(path) else m.group(0)
    text = re.sub(r'(href="|src="|href=\'|\')/(?!/|archive/)([^"\'\s>]*)', swap, text)
    # the engine stamps (?v=) belong to today + the drawer keeps plain names
    return re.sub(r'(style\.css|components\.js|worlds\.css|worlds\.js)\?v=[a-z0-9]+', r'\1', text)

BAND = (f'\n    <div class="era-band" style="position:fixed;bottom:0;left:0;right:0;z-index:10003;'
        f'text-align:center;font:10px \'Courier New\',monospace;letter-spacing:3px;padding:6px;'
        f'background:var(--bg-color);color:var(--accent-grey);border-top:1px solid var(--grid-line)">'
        f'era {ERA.replace("-", " + ")} <span class="plus">+</span> the original <span class="plus">+</span> '
        f'<a href="/" style="color:var(--accent-blue)">back to today</a></div>\n')

for f in PAGES:
    s = relink(open(f, encoding="utf-8").read())
    s = re.sub(r'<link rel="canonical"[^>]*>', '<meta name="robots" content="noindex, follow">', s, count=1)
    s = re.sub(r'(<body[^>]*>)', r'\1' + BAND.replace("\\", "\\\\"), s, count=1)
    s = s.replace("<!--\n////", f"<!--\n//   [ frozen era {ERA} + pressed by _tools/freeze.py ]\n////", 1)
    dst = os.path.join(OUT, f)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, "w", encoding="utf-8").write(s)

for f in ENGINES:
    s = open(f, encoding="utf-8").read()
    if f in ("components.js", "worlds.js"):
        s = s.replace("const BASE = '/';", f"const BASE = '{PREFIX}';")
        s = relink(s)
    open(os.path.join(OUT, f), "w", encoding="utf-8").write(s)

print(f"frozen {len(PAGES)} pages into /{OUT}/")

# //////////////////////////////////////////////////////////////////////////////
# // END OF FILE
# // "nothing is deleted + it is only put away"
# //////////////////////////////////////////////////////////////////////////////
