```text
////////////////////////////////////////////////////////////////////////////////
//
//   A R N A U D   L E R O Y   +   S T U D I O
//   =========================================
//   system_ver: 2.0.0 [sheets + worlds]
//   build_date: dec 29 2025 + rev dec 12 2026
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
                          

[ 01 ] SYSTEM ARCHITECTURE + PHILOSOPHY
--------------------------------------------------------------------------------
The studio is not just a website; it is an interactive OS built on "Silence."
It rejects modern frameworks (React, Vue) in favor of raw, timeless code.

> index.html ........... [root] the manifesto entry point          index 01
> projects.html ........ [list] the archive + the quest log (#time) index 02
> studio.html .......... [core] the identity / philosophy           index 03
> journal.html ......... [log] thoughts + sealed entries            index 04
> contact.html ......... [signal] the way in                        index 05
> game.html ............ [module] the interactive defense system    index 06
> blog/ ................ [notes] technical writing                  index 07
> project-*.html ....... [works] one page per project (01 + 12)
> work/<project>/ ...... [figures] screenshots + archive covers per project
> 404.html ............. [error] "signal lost" custom page (noindex)
> secret.html .......... [hidden] the backstage (noindex)
> style.css ............ [skin] visual syntax / glass panels / grain engine
> components.js ........ [logic] auto-header / favicon-switcher / sun + moon
> worlds.js ............ [door] the questions at the door + the world engines
> worlds.css ........... [layers] plus + worm + 1999 + 2099 (on top of style.css)
> archive/<era>/ ....... [eras] frozen versions of the site (noindex)
> humans.txt ........... [credits] who built the machine
> DECISIONS.md ......... [memory] what was decided + proposed + open + why
                         (read it first + it wins over this readme)

* PATHS: every internal link + asset is root-absolute (/style.css, /projects.html)
  so the 404 page and /blog/ render correctly at any depth.
* HEAD: every page carries the same block: title + description + canonical +
  og + twitter + theme-color + icons + fonts. 404 + secret are noindex.
* THEME: a one-line script right after <body> applies dark mode before paint
  (no flash). components.js then wires the toggle.

* MATERIALITY: The interface mimics "digital glass." Panels use backdrop-filter 
  to blur the noise behind them, creating depth without solidity.
* SCROLLBAR: Custom thin-line track. It is barely there, prioritizing content.


[ 02 ] VISUAL IDENTITY + ASSETS
--------------------------------------------------------------------------------
The brand is defined by high contrast and strict typographic rules.

* COLORS:
  - Navy Blue .......... #002366 (The Void)
  - Cream White ........ #FAEBD7 (The Signal)

* DYNAMIC ICONS (Favicons):
  - Logic handled by 'components.js'.
  - Light Mode ......... Blue '+' on Cream Background.
  - Dark Mode .......... Cream '+' on Navy Background (Inverse).

* MOBILE PRESENCE (iOS):
  - App Name ........... "+" (Discrete, abstract, functional).
  - Home Icon .......... Navy Square with Cream '+' (apple-touch-icon.png).
  - Status Bar ......... Matches the theme color dynamically.

* SOCIAL CARD (OpenGraph):
  - File ............... share-image.jpg (1200x630).
  - Visual ............. Giant Cream '+' on Navy Void.


[ 03 ] THE SYSTEM MODULE (GAME ENGINE)
--------------------------------------------------------------------------------
A hidden arcade engine embedded in the site. "Silence is a material, Noise is the enemy."

* ACCESS POINTS:
  1. URL ............... /game.html
  2. KONAMI CODE ....... Type "p-l-a-y" on the homepage. Screen inverts & redirects.

* DUAL-MODE MECHANIC:
  The game physically changes based on the website's lighting mode.

  [MODE A] SYSTEM EVASION (Light Mode)
  - Visual ............. Clean, bright, visible.
  - Life ............... 3 Hearts.
  - Goal ............... Avoid the # / X / NOISE characters.

  [MODE B] NIGHTMARE DRIVE (Dark Mode)
  - Visual ............. Pitch black.
  - Mechanic ........... "Dynamic Flashlight" (light follows the player).
  - Physics ............ Speed increased.
  - Atmosphere ......... Grain intensity reduced for "Deep Black" OLED feel.

* SHARED MECHANICS:
  - Hearts ............. Fall in both modes. Restore one life (max 5).
  - Focus [SPACE] ...... Slows time + dampens the audio. Fed by blue [+].
  - Combo .............. x2 + x4 + x8 on consecutive catches. A hit resets it.
  - Glitch storm ....... Every 30s for 5s. Colors invert + noise floods in +
                         survival points are doubled.
  - Auto pause ......... Leaving the tab pauses the system.

* SCORE MEMORY:
  - Best score saved locally (localStorage key: al_arcade_best).


[ 04 ] INTERACTION + SECRET LAYERS
--------------------------------------------------------------------------------
The system rewards curiosity. There is a hidden layer beneath the content.

* THE FLASHLIGHT (Dark Mode Only):
  - When the lights go out (Moon Icon), the cursor becomes a light source.
  - It reveals hidden text elements that have 'display: none' in light mode.
  - It uses a 'radial-gradient' mask to "cut" through the darkness layer.

* THE FULL MAP OF SECRETS:
  - Dark mode ........... cursor becomes a lantern + hidden text on every page
  - "play" .............. typed on the homepage opens the arcade
  - ( r o r r i m ) ..... bottom right of studio in the dark + leads to secret.html
  - [ ALT ] ............. hold anywhere for x-ray blueprint mode
  - Ghost title ......... leave the tab + the title becomes " + "
  - Console ............. the system says hello
  - Copy stamp .......... copying 20+ characters signs the clipboard
  - Print ............... any page prints as a framed archive document
  - Manifesto ........... project-birth-studio.html downloads manifesto.txt
  - Uptime .............. the studio counts its own age since 2024
  - Oracle .............. tap the phone on project-the-oracle.html
  - 404 ................. dark mode reveals the signal-lost matrix
  - Backstage ........... secret.html counts your visits (this browser only)
  - The door ............ one random question at the first visit + every refresh
  - /?door .............. knock on any page + /?world=worm,2099 walks straight in
  - Console ............. ALWorlds.enter('plus', 'night') opens any world
  - Source drawings ..... every project file opens with a drawing of its work
  - The original ........ the title block links to the frozen 2024-2026 site
  - THE MEADOW (index.html + meadow.js, since 3.0.0):
    - Scroll / swipe ..... time bends like a coil + messages + springs back
    - Pull deep past ..... "you insist?" becomes a door to /archive/2026/
    - The grave .......... a small stone with a + near the bushes + /archive/2026/
    - The lantern ........ at night kids play under the small tree + /game.html
    - [ + ] .............. the meadow turns into the plus world (esc to leave)
    - [ ALT ] ............ the meadow as its own blueprint
    - "play" ............. still opens the arcade
    - The torii .......... a small red gate in the field + walk through + the + world (phones too)
                           beyond it a small shrine + two stone lanterns (lit after dark) + a stone path
    - Page moods ......... _content/<page> starts with <div id="mood" hidden data-...>: as you read
                           down, the meadow turns toward the page (data-hour + data-fall + data-wind
                           + data-blue + data-gecko + data-bloom) and returns to now when you go up
    - Long press ......... on a phone, hold the meadow + the x-ray (no alt key needed)
    - The seasons ........ follow the real calendar: snow (dec-feb) + blossom + petals (late mar-apr)
                           + fireflies (summer nights) + orange trees + falling leaves (oct-nov)
    - Whispers ........... small words in the grass of each project + only after dark (real hour)
    - The pieces ......... terminals type + counters resolve + the oracle phone shakes on tap
    - #morning #day #dusk #night ... freeze the hour + add +winter +spring +summer +autumn (testing)

* ADDING SECRETS:
  <div class="easter-egg">
      your_secret_text_here
  </div>
  (These elements sit at z-index: 5, technically *below* the dark overlay, 
   only visible when illuminated).


[ 05 ] THE MEADOW (3.0.0 + since 2026-12-19)
--------------------------------------------------------------------------------
* the homepage is the meadow alone: index.html + meadow.js + meadow.css +
  /meadow/*.png (five drawings: sky + clouds + ground + trees + bird).
* every other page is written ON the meadow + on the right, so the name keeps
  its sky: <body class="page"> + the same meadow.js in page mode (no coil,
  scrolling reads). things arrive as you scroll: words rise + the + come a
  moment later + titles type themselves + states blink once + pictures come
  into focus pixel by pixel. nothing moves for prefers-reduced-motion.
* THE WORDS LIVE IN _content/<page>.html (only the words + pictures of the
  page). never edit the root page files by hand: meadow.py writes them.
* game.html + secret.html stay as they were (v2 engines: style.css +
  components.js + worlds). v2 lives whole at /archive/2026/.


[ 05.1 ] ADDING A NEW PROJECT
--------------------------------------------------------------------------------
1. Write its words in _content/project-<name>.html (copy a sibling: an
   "◂ projects" link + a stamp + an h1.big + paragraphs + figures + h3).
2. Add ONE entry at the top of QUESTS in _tools/quests.py. That entry draws
   its row on /projects and the trail under every project.
3. Add the page to the head table in _tools/head.py, a drawing to
   _tools/drawings.py, and the url to sitemap.xml.
4. Run the tools in order (see [ 05.5 ]).


[ 05.2 ] PROJECT STATES (one vocabulary everywhere)
--------------------------------------------------------------------------------
* live ................. online and tended + link out to the site
* in the making ........ wip
* quest terminated ..... end: the site is gone + never link to it + the page
                         keeps the last picture + a dated note
* on paper ............. drawn: finished as a drawing


[ 05.5 ] MAINTENANCE TOOLS (_tools/ + not served by github pages)
--------------------------------------------------------------------------------
the record is _tools/quests.py. the words are _content/. run from the repo
root, in this order, after any change:

> python3 _tools/meadow.py .... writes every page onto the meadow from
                                _content/ + draws /projects from quests.py +
                                the trail under every project.
> python3 _tools/drawings.py .. the source drawings + the version stamp in
                                every banner.
> python3 _tools/head.py ...... every <head>: title + description + canonical
                                + og + json-ld. stamps meadow.css + meadow.js
                                (and the v2 files of game + secret) with their
                                fingerprint (?v=). ALWAYS LAST.
> python3 _tools/og.py [slug] . share cards /og/<slug>.jpg (1200x630).
> python3 _tools/freeze.py <era> before a redesign: presses the whole site
                                into /archive/<era>/ (noindex + an era band).
                                a frozen era is never overwritten.
> sh _tools/indexnow.sh ....... after a deploy: bing + yandex hear about it.
* _tools/v2/ keeps sheets.py + links.py (the v2 title blocks + trails) for
  the record. they are not run anymore.


[ 05.6 ] WORLDS (v2 + now at /archive/2026/ + the door + the ways of seeing)
--------------------------------------------------------------------------------
* the classic is the record. a world changes how it is SEEN, not only painted.
* the door asks ONE question, drawn at random from a deck:
    human or worm + 1999 or 2099 + flat or plus + day or night
  it knocks at the first visit to the homepage and at every refresh.
* nothing is remembered: the answer lasts as long as the tab (sessionStorage)
  and follows you from page to page. a refresh forgets it on purpose.
* the eyes (worlds.js [ 05 ] the raster): the page is pressed into one canvas,
  box by box and word by word. two worlds look at that picture:
    worm ... a round fisheye in webgl. you are in the ground. arrows or wasd
             turn and crawl, scroll crawls, drag pulls the earth, click digs
             into the link under it, esc or [ surface ] comes back up.
    plus ... the page rebuilt from + or the absence of + (silence is a
             material). the cursor parts the + like a curtain: the real page
             shows through at its true place (no zoom). a link under the
             cursor swells. clicks pass through to the real page.
* the papers (worlds.css): 1999 + 2099 restyle the page itself.
* the title block says which world you are in + "world" knocks again.
* adding a world: a card in DECK, a class in LAYER_CLASS, an engine in
  ENGINES (it returns the function that undoes it), a section in worlds.css.
  every world must obey the [ alt ] x-ray and print as the archive.


[ 06 ] SYNTAX RULES (STRICT)
--------------------------------------------------------------------------------
1. NO COMMAS ........... Replace with <span class="plus">+</span>
2. LOWERCASE ........... All brand text must be lowercase (humility).
3. IMAGES .............. Use .image-frame for the standard border/filter.
4. LINKS ............... Use .big-link for emphasis, .back-link for nav.
5. SITEMAP ............. Excludes 'secret.html' + '404.html' (both noindex).
6. NUMBERS ............. Figures carry a date ("graph snapshot + march 2026").
                         Never invent a metric. A redacted block beats a fake one.


////////////////////////////////////////////////////////////////////////////////
// END OF FILE
// "curating ideas + designing emotions + crafting the intangible"
////////////////////////////////////////////////////////////////////////////////
