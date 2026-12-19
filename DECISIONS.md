```text
////////////////////////////////////////////////////////////////////////////////
//
//   D E C I S I O N S   +   D I R E C T I O N S
//   ===========================================
//   file: DECISIONS.md [memory]
//   what was decided + what is only proposed + what is still open
//   and always why. this file wins over every other note in the repo.
//   auth: [a.l.]
//
////////////////////////////////////////////////////////////////////////////////

      /++++++  /++
     /++__  ++| ++
    | ++  \ ++| ++
    | ++++++++| ++
    | ++__  ++| ++
    | ++  | ++| ++
    | ++  | ++| ++++++++
    |__/  |__/|________/


[ 00 ] HOW THIS FILE WORKS
--------------------------------------------------------------------------------
* DECIDED ........ a.l. said yes. change it only with a new dated line.
* PROPOSED ....... an idea on the table. not built until a.l. says yes.
* OPEN ........... a question waiting for an answer.
* every line carries a date (yyyy-mm-dd) and a why.
* newest first inside each section. nothing is deleted: a reversed decision
  stays in the log with the line that replaced it.


[ 01 ] DECIDED
--------------------------------------------------------------------------------
2026-12-19  v3: the homepage is the meadow. one calm picture (japan, very very
            calm), colour of the hour, wind in the grass and the leaves, the
            clouds follow the real clock, kids' lantern + fireflies at night.
            built on craftpix "simple natural landscape" (oga-by 3.0), reworked.
            the credit is discreet + never on the picture: meadow.js header,
            humans.txt, the studio page.

2026-12-19  scroll is a time coil: resistance + a watery ripple + a sentence,
            then back to the present. a.l. chose the lines (2026-12-19):
            past "yesterday is already silence。" + future "stay in the present
            + the future will be。" + back "now + the silence。" + back at night
            "the kids are still out playing。" + door "you insist? + the old studio。"

2026-12-19  every project has its moment: reading down the page turns the meadow
            toward it. dropthe sinks into the night (the system never sleeps) +
            coffeetrove into the dusk (the site went dark) + mimola blooms +
            benchgecko has its gecko + birth studio becomes its own blueprint +
            tree of knowledge lets its leaves fall + the oracle's phone shakes the
            wind + facil wakes in the morning + arcade + automata at night +
            wooden wall in strong wind + flooring in stillness.
2026-12-19  beyond the torii: a small shrine + two stone lanterns + a stone path.
2026-12-19  the project pages get their personality back: the old sheets'
            pieces (terminals + counters + the graph table + diagrams + the
            oracle phone + swatches + uptime + the terminated stamp + night
            whispers) redrawn for the meadow as one small vocabulary in
            meadow.css. same words as v2 + nothing invented.
2026-12-19  the meadow gets something of our own: a small red torii in the
            field (drawn in code, not from the pack). walking through it opens
            the + world, so phones can reach it. long press = x-ray on phones.
2026-12-19  the meadow follows the seasons of the real calendar, like the
            light follows the clock. subtle: particles + tints, never a new
            picture.
2026-12-19  every page is written on the meadow + on the right, so the name
            keeps its sky (a.l. tested both: on the meadow vs a band above
            paper + chose on the meadow). things arrive as you scroll. the
            words live in _content/ + _tools/meadow.py writes the pages.
            the special pieces of the v2 sheets (live counters, the oracle
            phone, diagrams) stay in /archive/2026/ + come back one by one
            if a.l. misses them.

2026-12-19  v2 (sheets + worlds homepage) frozen at /archive/2026/. it rests
            as a grave in the meadow + "you insist?" at the deepest past.
            the + key and [ alt ] x-ray live on in the meadow.

2026-12-12  plus: no zoom. the cursor parts the + like a curtain and the real
            page shows through at its true place. links swell under it.
            why (a.l.): the lens made the site "feel like a zoom" and links
            could not be clicked. the field of + and emptiness is the keeper.

2026-12-12  ONE question at the door, drawn at random + a refresh knocks again
            (replaces the 1 to 3 questions of the same morning)
            why (a.l.): three is too many. it should be simple.

2026-12-12  a world is a way of seeing, not a skin
            worm = a round fisheye you steer like a small game (webgl).
            plus = the whole page rebuilt from + or the absence of +, with a
            lens under the cursor. both look at a picture of the real page
            (the raster), so they work on every page, present and future.
            why (a.l.): v2's worlds "look like the same site + a bit gimmicky".
            "being a worm means you see the world like a whole with a
            fisheye". "world + should rebuild everything just from + or
            absence of +". silence IS a material: the empty cells count.

2026-12-12  v2 built: sheets + the quest log + the door + four worlds
            why: a.l. reviewed the board and said "go for all".

2026-12-12  every page is a sheet of a drawing set
            the axis lines carry ticks + a title block closes every page
            (sheet + title + drawn + date + scale + status + world + the
            original + day/night) + project pages carry their number, huge
            and outlined, cut by the margin. idea cards become plates.
            why: a.l. loves the [ alt ] x-ray: the site already thinks like an
            architect's drawing. the redesign makes that the whole language.

2026-12-12  one record: _tools/quests.py
            kind (quest + side + study) + state (live + wip + end + drawn) +
            born + scale + tags. sheets.py draws the rows, the quest log, the
            title blocks. links.py reads the same order.
            why: a state used to live in six places and went stale.

2026-12-12  the quest log: /projects.html + [ time ]
            dots sit in their year. months only where known. never invented.

2026-12-12  the original stays a small link: "the original + 2024-2026" in
            every title block, to /archive/2024-2026/ (frozen by freeze.py)
            why (a.l.): "keep the original as like a small link somewhere".

2026-12-12  the door has no sentence above the question
            why (a.l.): no need for "before you enter". the question is enough.

2026-12-12  answers last as long as the tab (sessionStorage) + never longer.
            /?door knocks anywhere + /?world=worm walks straight in.

2026-12-12  the source gets the same care as the page
            every file keeps its banner + numbered sections + end of file.
            every project file opens with a drawing of its work. the console
            and the source notes point to the other doors.
            why (a.l.): "give the same amount of quality to the code source".

2026-12-12  the studio is a practice + not a company
            why: arnaud leroy studio is an informal entity. the work is made
            for the pleasure of it. never write it as a company, ltd or llc.

2026-12-12  nothing dies in silence: every project carries a state
            live + in the making + quest terminated
            why: projects end (coffeetrove went dark in late 2026). a dead
            link that says "live" is a lie. a terminated quest keeps its page,
            its last screenshot or cover and a dated note. it is a scar, not a
            failure: "a system that ages like stone + accepting scars".

2026-12-12  pastel category tags stay
            why: a.l. likes them. they help tell the projects apart at a
            glance. only the state tags (in the making + quest terminated)
            stay quiet: dashed or struck through, no colour.

2026-12-12  status rows are one ink (filled = done + hollow = in the making
            + struck = never built + cross = switched off)
            why: green and orange dots looked like a dashboard, not a studio.

2026-12-12  mimola enters the archive as project 12 + in the making
            why: the language app is the newest quest. the public page shows
            the idea, the rules and three screens. no prices, no plans.

2026-12-12  style.css + components.js carry a fingerprint (?v=)
            why: cloudflare keeps css for 4 hours. a.l. saw the old tags after
            a change. head.py now stamps the files, so a change shows at once.

2026-12-12  the readme + this file are backstage (not served by the site)
            why: they are notes for the makers, not pages for visitors.

2026-12-12  never kill a version + archive it
            when a redesign ships, the old site is frozen whole under
            /archive/<years>/ (first era: /archive/2024-2026/), still
            clickable, hidden from search engines.
            why: "we do not build for the feed + we build for the archive".

2026-12-12  the classic site stays the source of truth and the default
            new projects + photos + screenshots + notes only ever add to it.
            every other experience reads from it.
            why: one record, many ways to see it. the classic is what search
            engines and shared links see.

2026-12-12  worlds: fun layers on top of the classic, chosen at the door by
            questions (1 + 2 + 3 + n)
            why: the site already has two worlds (light + the dark nightmare
            with its flashlight). the door turns the sun/moon switch into many.
            each world is a side quest, built for fun.

2026-12-12  the answers are never remembered + every visit asks again
            why (a.l.): "human or worm makes it funny". remembering "worm"
            would leave a visitor with one experience forever.

2026-12-12  favourite worlds so far: plus world + worm + 1999 or 2099
            why: a.l. picked them from the first round of ideas.

2026-10-07  the homepage stays silent + no lists, no blocks, no links added
            why: "silence is a material". the work lives on /projects.html.

2026-10-06  a personal journal, not a marketing site
            no growth tactics, quiet seo hygiene only.

since 2024  the syntax: navy #002366 + cream #FAEBD7 + rockwell + courier +
            "+" replaces the comma + all lowercase + the kuten 。 + an ascii
            banner at the top and "end of file" at the bottom of every file +
            no frameworks.
            the secret layer stays: flashlight + hidden notes + "play" +
            the mirror + [ alt ] x-ray blueprint (a.l. loves it) + ghost title +
            console + copy stamp + print archive.


[ 02 ] PROPOSED (not decided)
--------------------------------------------------------------------------------
2026-12-19  a village of quests was discussed: no free asset good enough.

2026-12-12  a living journal: dated events written by the data
            ("quest started" + "quest terminated") with a.l.'s own notes
            between them. claude never writes an entry for a.l.

2026-12-12  still to build: the heads, sitemap and llms.txt drawn from quests.py
            too + inline styles moved into classes.

2026-12-12  the mirror world lives behind the existing ( r o r r i m ) link:
            the whole site reversed.

2026-12-12  1999 + 2099 are still skins: give them their own way of seeing
            next (a.l. found the skins gimmicky).

2026-12-12  ideas on the table: still world (move and the letters scatter
            like pigeons) + quiet room (text shows only in silence) + concrete
            (words with weight) + patina (pages age with their real age) +
            tide (lisbon's real tides flood the page) + fire (put it out or
            lose the words) + erosion and plants when the site sits idle +
            a shared world for every visitor + lisbon / paris / tokyo + two
            inks + light rays + architect + blocks + fire or water.



[ 03 ] OPEN
--------------------------------------------------------------------------------
2026-12-12  did the oracle reach the app store? its page says release v1.3.0
            with no store link.
2026-12-12  coffeetrove needs a real last screenshot when the internet
            archive is back online.
2026-12-12  cloudflare "always use https" is off (a.l. switches it on).
2026-12-12  sidequest (the real-world quest app idea): is the name free? it
            may be taken by a vr app store. public in the quest log, or private?


////////////////////////////////////////////////////////////////////////////////
// END OF FILE
// "every decision is a belief + write it down"
////////////////////////////////////////////////////////////////////////////////
```
