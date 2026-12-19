/**
 * /////////////////////////////////////////////////////////////////////////////
 * //
 * //   L O G I C   C O N T R O L L E R
 * //   ===============================
 * //   file: components.js
 * //   tasks:
 * //     [1] auto-inject the header (the footer is a title block,
 * //         drawn into every page by _tools/sheets.py)
 * //     [2] manage dual-mode favicons
 * //     [3] flashlight + dark mode + ghost title
 * //     [4] x-ray blueprint mode [ alt ]
 * //   the worlds (worm + plus + 1999 + 2099) live in worlds.js
 * //
 * /////////////////////////////////////////////////////////////////////////////
 * 
 *     /++++++  /++       
 *    /++__  ++| ++       
 *   | ++  \ ++| ++       
 *   | ++++++++| ++       
 *   | ++__  ++| ++        
 *   | ++  | ++| ++       
 *   | ++  | ++| ++++++++ 
 *   |__/  |__/|________/ 
 * 
 */
// =============================================================================
// [ 01 ] FAVICON ENGINE (Refined)
// =============================================================================
function updateFavicon(isDarkMode) {
    // 1. Define Colors
    const bgColor = isDarkMode ? "#FAEBD7" : "#002366"; // Cream vs Blue
    const textColor = isDarkMode ? "#002366" : "#FAEBD7"; // Blue vs Cream

    // 2. Define the SVG String (The Mechanical Plus)
    const svgString = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <rect width="64" height="64" fill="${bgColor}"/>
      <text x="50%" y="55%" 
            dominant-baseline="middle" 
            text-anchor="middle" 
            font-family="monospace" 
            font-size="42" 
            font-weight="bold" 
            fill="${textColor}">+</text>
    </svg>`.trim();

    // 3. Convert to Base64
    const base64Icon = btoa(svgString);
    const dataURI = `data:image/svg+xml;base64,${base64Icon}`;

    // 4. Inject
    let link = document.querySelector("link[rel*='icon']");
    if (link) {
        document.head.removeChild(link);
    }
    
    link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = dataURI;
    document.head.appendChild(link);
}

// =============================================================================
// [ 02 ] HEADER COMPONENT (UPDATED WITH HAMBURGER)
// =============================================================================
// Root-absolute links: work from /blog/ and from the 404 page at any depth
const BASE = '/archive/2026/';

const HEADER_HTML = `
    <div class="brand-container">
        <a href="${BASE}" class="brand-link">
            <span class="brand-name">arnaud leroy</span>
        </a>
    </div>

    <div class="mobile-toggle">
        <span></span>
        <span></span>
    </div>

    <nav class="mono-font">
        <ul>
            <li><a href="${BASE}projects.html">projects</a></li>
            <li><a href="${BASE}blog/">blog</a></li>
            <li><a href="${BASE}studio.html">studio</a></li>
            <li><a href="${BASE}journal.html">journal</a></li>
            <li><a href="${BASE}contact.html">contact</a></li>
        </ul>
    </nav>
`;

// =============================================================================
// [ 03 ] FOOTER = TITLE BLOCK
// =============================================================================
// nothing to inject. every page carries its own title block (sheet + title +
// drawn + date + scale + status) because it differs per page. the record is
// _tools/quests.py + the drawing is _tools/sheets.py. this file only wakes
// the sun/moon in it ([ 07 ]) + worlds.js wakes the world switch.

// =============================================================================
// [ 04 ] ANALYTICS SENSOR (GoatCounter)
// =============================================================================
// "Measuring the signal without the noise."
// Privacy-friendly, no cookies, no banners.
function injectAnalytics() {
    // Only run on the live site (prevents tracking your local edits)
    if (window.location.hostname === "arnaudleroy.com") {
        const script = document.createElement('script');
        script.async = true;
        script.dataset.goatcounter = 'https://arnaudleroy.goatcounter.com/count';
        script.src = '//gc.zgo.at/count.js';
        document.head.appendChild(script);
        console.log("System: Signal sensor active.");
    }
}

// =============================================================================
// [ 05 ] NAVIGATION LOGIC
// =============================================================================
function setActiveLink() {
    const path = window.location.pathname;
    const page = path.split("/").pop();

    document.querySelectorAll('nav a').forEach(link => {
        const href = link.getAttribute('href').replace(BASE, '');
        if(href === page) {
            link.classList.add('active');
        }
        // project pages light up "projects"
        if(href === 'projects.html' && page.startsWith('project-')) {
            link.classList.add('active');
        }
        // Handle blog/ directory match
        if(href === 'blog/' && path.includes('/blog')) {
            link.classList.add('active');
        }
    });
}

// =============================================================================
// [ 06 ] FLASHLIGHT ENGINE
// =============================================================================
function initFlashlight() {
    if (!document.getElementById('flashlight')) {
        const f = document.createElement('div');
        f.id = 'flashlight';
        document.body.appendChild(f);
    }

    const f = document.getElementById('flashlight');
    document.addEventListener('mousemove', (e) => {
        f.style.setProperty('--x', e.clientX + 'px');
        f.style.setProperty('--y', e.clientY + 'px');
    });
}

// =============================================================================
// [ 07 ] DARK MODE SYSTEM
// =============================================================================
function initDarkMode() {
    const btn = document.getElementById('mode-toggle');
    const body = document.body;

    // persist = false lets a world turn the night on for one visit only
    const applyMode = (isDark, persist = true) => {
        body.classList.toggle('dark-mode', isDark);
        if (persist) { try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {} }
        updateFavicon(isDark);
    };
    window.ALStudio = { setNight: applyMode };

    let savedTheme = null;
    try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
    applyMode(savedTheme === 'dark', false);

    if(btn) {
        const flip = () => applyMode(!body.classList.contains('dark-mode'));
        btn.addEventListener('click', flip);
        btn.addEventListener('keydown', (e) => {
            if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
        });
    }
}

// =============================================================================
// [ 08 ] MOBILE MENU LOGIC (ADDED)
// =============================================================================
function initMobileMenu() {
    const toggle = document.querySelector('.mobile-toggle');
    const nav = document.querySelector('nav');
    
    if(toggle && nav) {
        toggle.setAttribute('role', 'button');
        toggle.setAttribute('tabindex', '0');
        toggle.setAttribute('aria-label', 'menu');
        toggle.addEventListener('keydown', (e) => {
            if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle.click(); }
        });
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            nav.classList.toggle('active');
            
            // Prevent scrolling when menu is open
            if(nav.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = '';
            }
        });
    }
}

// =============================================================================
// [ 09 ] INITIALIZATION
// =============================================================================
document.addEventListener("DOMContentLoaded", function() {
    
    // Inject Header
    const headerContainer = document.querySelector('header');
    if(headerContainer) { 
        headerContainer.innerHTML = HEADER_HTML; 
        setActiveLink(); 
    }

    injectAnalytics();

    // Boot Systems
    initFlashlight();
    initDarkMode();
    initMobileMenu(); 
   
    console.log(
        "%c arnaud leroy + studio \n%c system: online \n%c silence is a material", 
        "font-family: 'Rockwell', serif; font-size: 20px; color: #002366; font-weight: bold;",
        "font-family: 'Courier New', monospace; font-size: 12px; color: #A0A0A0;",
        "font-family: 'Courier New', monospace; font-size: 12px; color: #002366;"
    );
    console.log(
        "%c there is a door on the homepage. it asks a different question every visit.\n there is another door in worlds.js. read the drawing at the top.",
        "font-family: 'Courier New', monospace; font-size: 11px; color: #A0A0A0;"
    );

});

document.addEventListener('copy', function(e) {
    const selection = window.getSelection().toString();
    // Only stamp if they copy more than 20 characters (prevents annoyance on small copies)
    if (selection.length > 20) {
        const stamp = `\n\n\n[offered with love by: arnaudleroy.com]`;
        e.clipboardData.setData('text/plain', selection + stamp);
        e.preventDefault(); // Prevent default copy to inject our version
    }
});


// =============================================================================
// [ 10 ] PAGE VISIBILITY LOGIC (Ghost Mode)
// =============================================================================
let ORIGINAL_TITLE = document.title;
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        ORIGINAL_TITLE = document.title;
        document.title = " + ";
    } else {
        document.title = ORIGINAL_TITLE;
    }
});

// =============================================================================
// [ 11 ] GLOBAL X-RAY BLUEPRINT MODE
// =============================================================================
// Hold [ ALT ] (or Option on Mac) to reveal system architecture.

document.addEventListener('keydown', (e) => {
    if (e.key === 'Alt') {
        document.body.classList.add('blueprint-mode');
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'Alt') {
        document.body.classList.remove('blueprint-mode');
    }
});

// alt+tab leaves the window before keyup fires
window.addEventListener('blur', () => document.body.classList.remove('blueprint-mode'));

// =============================================================================
// END OF FILE
// "silence is a material"
// =============================================================================
