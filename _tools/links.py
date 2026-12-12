# writes the "next project" trail at the bottom of every project page
# run from repo root: python3 _tools/links.py
import re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from quests import ORDER   # the record lives in quests.py now
START="<!-- [ TRAIL ] -->"; END="<!-- [ /TRAIL ] -->"
for i,(f,name,num) in enumerate(ORDER):
    nf,nn,nnum=ORDER[(i+1)%len(ORDER)]
    pf,pn,pnum=ORDER[i-1]
    block=f'''{START}
        <div class="project-trail mono-font" role="navigation" aria-label="more projects">
            <a href="/{pf}" class="trail-link">&lt; {pnum} <span class="plus">+</span> {pn}</a>
            <a href="/projects.html" class="trail-link trail-archive">archive</a>
            <a href="/{nf}" class="trail-link">{nnum} <span class="plus">+</span> {nn} &gt;</a>
        </div>
        {END}'''
    s=open(f).read()
    s=re.sub(r'[ \t]*'+re.escape(START)+r'.*?'+re.escape(END)+r'\s*','',s,flags=re.S)
    idx=s.rindex('</main>')
    s=s[:idx].rstrip()+"\n\n        "+block+"\n    "+s[idx:]
    open(f,'w').write(s)
print("trail ok")
