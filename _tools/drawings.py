"""
////////////////////////////////////////////////////////////////////////////////
//
//   D R A W I N G S
//   ===============
//   file: _tools/drawings.py [the source exhibition]
//   every project file opens with a small drawing of its work, inside the
//   banner comment. only people who open the source ever see them.
//   it also stamps the system version on every page banner.
//   usage: python3 _tools/drawings.py   (safe to run again and again)
//   auth: [a.l.]
//
////////////////////////////////////////////////////////////////////////////////

  rule: a drawing never contains two dashes followed by a closing bracket.
        it lives inside an html comment and would end it.
"""
import re, glob

VERSION = "2.0.0 [sheets + worlds]"
BUILD = "dec 27 2024 + rev dec 12 2026"
A, B = "    .- source drawing -.", "    '- end of drawing -'"

D = {
"project-mimola.html": r"""
           .-.
        .-(   )-.           mimola + sheet 12
       (  .-.-.  )          a flower that blooms
        '-( u )-'           six petals + a miss costs nothing
           '-'
            |               try:  /?world=plus
""",
"project-benchgecko.html": r"""
       |              .-'   benchgecko + sheet 11
       |         .-.-'      the ai economy + tracked
       |     .-.'           every figure carries its date
       |  .-'
       +-------------------
""",
"project-coffeetrove.html": r"""
           ( (              coffeetrove + sheet 10
        .________.          quest terminated
        |        |]         the cup is empty
        \        /          the record stays
         `------'   x
""",
"project-facil.html": r"""
         ___     ___        facil.guide + sheet 09
        /   \___/   \       big letters + plain words
        \___/   \___/       for the readers the web forgot
""",
"project-dropthe.html": r"""
         o-----o            dropthe + sheet 08
         |\   /|            every link is stored
         | \ / |            in both directions
         o--o--o
""",
"project-the-oracle.html": r"""
         .-----.            the oracle + sheet 07
        |  ? .  |           shake it + ask
        |   .   |           the answer is silence
         '-----'
""",
"project-arcade.html": r"""
            /\              system evasion + sheet 06
           /  \             type  play  on the homepage
          / [] \            the game was always here
         /_/  \_\
""",
"project-wooden-wall.html": r"""
        | || || || || |     porous boundary + sheet 05
        | || || || || |     a wall that breathes
        | || || || || |     scale nts
""",
"project-flooring.html": r"""
        +--+--+--+--+       broken grid + sheet 04
        |  |  |/ |  |       a floor that forgets
        +--+--/--+--+       one crack on purpose
        |  | /|  |  |
""",
"project-tree-knowledge.html": r"""
           \ | /            tree of knowledge + sheet 03
         ==  o  ==          every branch an article
           / | \
             |
""",
"project-maison-automata.html": r"""
          [o_o]             maison automata + sheet 02
          /|_|\             the machine gets dressed
           / \
""",
"project-birth-studio.html": r"""
            +               birth of the studio + sheet 01
                            one plus sign
                            everything else came after
""",
}

def banner(s):
    s = re.sub(r"//   system_ver: .*", f"//   system_ver: {VERSION}", s, count=1)
    return re.sub(r"//   build_date: .*", f"//   build_date: {BUILD}", s, count=1)

for f in glob.glob("*.html") + glob.glob("blog/*.html"):
    s = open(f, encoding="utf-8").read()
    if f != "index.html":                         # the meadow carries its own version (3.0.0)
        s = banner(s)
    if f in D:
        art = D[f].strip("\n")
        assert "-->" not in art and "--!>" not in art, f
        s = re.sub(r"\n" + re.escape(A) + r".*?" + re.escape(B), "", s, count=1, flags=re.S)
        end = s.index("-->")                       # the end of the opening banner
        s = s[:end].rstrip() + "\n\n" + A + "\n" + art + "\n" + B + "\n\n" + s[end:]
    open(f, "w", encoding="utf-8").write(s)
print(f"drawings: {len(D)} + banners stamped {VERSION}")

# //////////////////////////////////////////////////////////////////////////////
# // END OF FILE
# // "the source is a room too"
# //////////////////////////////////////////////////////////////////////////////
