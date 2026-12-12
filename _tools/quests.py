"""
////////////////////////////////////////////////////////////////////////////////
//
//   Q U E S T S
//   ===========
//   file: _tools/quests.py [the record]
//   the one place where every project and every sheet is written down.
//   sheets.py + links.py read it. change a state here + run the tools.
//   auth: [a.l.]
//
////////////////////////////////////////////////////////////////////////////////

        +
       +++          one record.
      +++++         many ways to see it.
        |
    ----+----       the classic reads it.
        |           every world reads it.
        +           nothing is ever removed from it.

[ 01 ] the vocabulary
  kind ..... quest       meant to live on its own
             side        played for fun + small + finished or not
             study       a drawing that stays a drawing
  state .... live        online and tended
             wip         in the making
             end         quest terminated (keep the page + the scar)
             drawn       finished as a drawing + nothing to keep online
  born ..... the year it started. a month only when it is known
             (a repo's first commit + a dated note). never invented.
  scale .... like an architect's sheet. 1:1 for things you hold,
             1:n for systems, nts (not to scale) for concepts.
  tags ..... the pastel category pills (class + word) + a.l. keeps them
"""

REV = "12 + 12 + 26"          # the date every sheet was last drawn
ERAS = [("2024-2026", "/archive/2024-2026/")]   # frozen versions (newest first)

# [ 02 ] the archive (newest first). cats feed the filter bar on /projects.
QUESTS = [
    dict(no="12", file="project-mimola.html", title="mimola", kind="quest", state="wip",
         born="2026-11", scale="1:1", cats="digital game",
         tags=[("tag-digi", "iOS"), ("tag-game", "language")],
         desc="a calm language app + the flower that blooms"),
    dict(no="11", file="project-benchgecko.html", title="benchgecko", kind="quest", state="live",
         born="2026", scale="1:n", cats="digital data research",
         tags=[("tag-digi", "web"), ("tag-data", "data")],
         desc="the ai economy + tracked"),
    dict(no="10", file="project-coffeetrove.html", title="coffeetrove", kind="quest", state="end",
         born="2026", ended="2026", scale="1:n", cats="digital data",
         tags=[("tag-data", "data")],
         desc="the golden pages of coffee + scoring engine"),
    dict(no="09", file="project-facil.html", title="facil.guide", kind="quest", state="live",
         born="2026", scale="1:n", cats="digital research",
         tags=[("tag-digi", "digital"), ("tag-res", "research")],
         desc="multilingual tech guides + seniors"),
    dict(no="08", file="project-dropthe.html", title="dropthe", kind="quest", state="live",
         born="2026", scale="1:n", cats="digital data research",
         tags=[("tag-digi", "web"), ("tag-data", "data")],
         desc="data utility network + signal amplifier"),
    dict(no="07", file="project-the-oracle.html", title="the oracle", kind="side", state="drawn",
         born="2025", scale="1:1", cats="digital product research",
         tags=[("tag-digi", "iOS"), ("tag-res", "watchOS")],
         desc="computational divination + silence engine"),
    dict(no="06", file="project-arcade.html", title="system evasion", kind="side", state="live",
         born="2025", scale="1:1", cats="game digital",
         tags=[("tag-game", "game"), ("tag-digi", "digital")],
         desc="reactive arcade + creative coding"),
    dict(no="05", file="project-wooden-wall.html", title="porous boundary", kind="study", state="drawn",
         born="2025", scale="nts", cats="architecture",
         tags=[("tag-arch", "architecture")],
         desc="wooden structure + concept"),
    dict(no="04", file="project-flooring.html", title="broken grid", kind="study", state="drawn",
         born="2025", scale="nts", cats="architecture",
         tags=[("tag-arch", "architecture")],
         desc="floor study + interior"),
    dict(no="03", file="project-tree-knowledge.html", title="tree of knowledge", kind="side", state="drawn",
         born="2025", scale="1:n", cats="digital research",
         tags=[("tag-digi", "digital"), ("tag-res", "research")],
         desc="encyclopedia + interface"),
    dict(no="02", file="project-maison-automata.html", title="maison automata", kind="study", state="live",
         born="2025", scale="1:1", cats="fashion research",
         tags=[("tag-fash", "fashion"), ("tag-res", "research")],
         desc="robotic fashion + wearable"),
    dict(no="01", file="project-birth-studio.html", title="birth of the studio", kind="study", state="drawn",
         born="2024", scale="nts", cats="research",
         tags=[("tag-res", "research")],
         desc="origin + manifesto"),
]

STATE_WORDS = {"live": "live", "wip": "in the making", "end": "quest terminated", "drawn": "drawn"}
KIND_WORDS = {"quest": "quests", "side": "side quests", "study": "studies"}

# [ 03 ] every other page is a sheet too (letters, like the general sheets of a set)
SHEETS = {
    "index.html":        dict(no="00", title="silence is a material", scale="nts", state="live"),
    "projects.html":     dict(no="a1", title="the quest log", scale="1:12", state="live"),
    "studio.html":       dict(no="a2", title="the studio", scale="1:1", state="live"),
    "journal.html":      dict(no="a3", title="journal", scale="1:1", state="being written"),
    "contact.html":      dict(no="a4", title="contact", scale="1:1", state="live"),
    "blog/index.html":   dict(no="b0", title="blog", scale="1:1", state="live"),
    "blog/building-dropthe-knowledge-graph.html": dict(no="b2", title="a knowledge graph", scale="1:n", state="filed"),
    "blog/coffeetrove-golden-drop-scoring.html":  dict(no="b1", title="the golden drop", scale="1:n", state="filed"),
    "game.html":         dict(no="06b", title="system evasion + play", scale="1:1", state="live"),
    "404.html":          dict(no="??", title="sheet missing", scale="nts", state="lost"),
    "secret.html":       dict(no="--", title="backstage", scale="nts", state="hidden"),
}
for q in QUESTS:
    SHEETS[q["file"]] = dict(no=q["no"], title=q["title"], scale=q["scale"], state=STATE_WORDS[q["state"]])

# ORDER is the shape links.py has always used
ORDER = [(q["file"], q["title"], q["no"]) for q in QUESTS]

# //////////////////////////////////////////////////////////////////////////////
# // END OF FILE
# // "write it once + read it everywhere"
# //////////////////////////////////////////////////////////////////////////////
