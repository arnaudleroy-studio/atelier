/*
////////////////////////////////////////////////////////////////////////////////
//
//   T H E   M E A D O W
//   ===================
//   file: meadow.js
//   tasks:
//     [1] paint the meadow from five drawings + fuji, every 67 ms
//     [2] the hour: the light + the sun or the moon + the stars follow the real clock
//     [3] the wind: grass by rows + trees from their roots + a few leaves catch the light
//     [4] the coil: scroll pulls time away + it springs back to the present
//     [5] the secrets: [ + ] the plus world + [ alt ] x-ray + the grave + you insist + the lantern + play
//     [6] the pages: everything else is written on the meadow + arrives as you scroll
//   auth: [a.l.]
//
//   landscape: craftpix.net + "simple natural landscape" + oga-by 3.0
//   https://opengameart.org/content/simple-natural-landscape-pixel-art-background
//   reworked by arnaud leroy studio + fuji + the wind + the light of the hour + the time coil
//
////////////////////////////////////////////////////////////////////////////////
*/
// the signal sensor: goatcounter + no cookies + no banner + only on the real site
if(location.hostname==='arnaudleroy.com'){const s=document.createElement('script');s.async=true;s.dataset.goatcounter='https://arnaudleroy.goatcounter.com/count';s.src='//gc.zgo.at/count.js';document.head.appendChild(s)}
{
const W=576,H=324,N=W*H;
// the homepage is the meadow alone + every other page is written on it (body.page)
const PAGE=document.body.classList.contains('page');
const cv=document.getElementById('c'),g=cv.getContext('2d');
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const lum=c=>(c[0]*.3+c[1]*.59+c[2]*.11)/255;
const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
const read=im=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,W,H).data};
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const hash=n=>{n=(n*2654435761)>>>0;return((n^(n>>>15))%1000)/1000};
let GLOW=[],NIGHT=0,BLUE=false,BF=0,GUST=0,ready=false,name=null,img,sky,cl,gr,tr,bd,fuji,skyRank={},stars=[],flies=[],sway;
let fontOk=false;const nameAt=(nx,ny)=>{if(!fontOk||PAGE)return;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.font='8px Silkscreen, monospace';x.textBaseline='top';x.fillStyle='#000';x.fillText('ARNAUD LEROY',nx,ny);const d=x.getImageData(0,0,W,H).data,m=new Uint8Array(N);for(let p=0;p<N;p++)if(d[p*4+3]>110)m[p]=1;for(let p=0;p<N;p++)if(m[p]===1&&p+W+1<N&&!m[p+W+1])m[p+W+1]=2;name=m};
// where the visible part of the picture starts, so the name sits in the corner on any screen
const nav=document.getElementById('nav');let NX=14,NY=16;
const layout=()=>{const vw=innerWidth,vh=innerHeight,sc=Math.max(vw/W,vh/H),ox=(vw-W*sc)*.22,oy=(vh-H*sc)*.6;if(PAGE){SC=sc;OX=ox;OY=oy;return}NX=Math.round(-ox/sc+14);NY=Math.round(-oy/sc+16);nameAt(NX,NY);nav.style.left=(ox+NX*sc)+'px';nav.style.top=(oy+(NY+12)*sc)+'px';nav.style.fontSize=Math.max(10,Math.min(15,4.2*sc))+'px';const gv=document.getElementById('grave');gv.style.left=(ox+449*sc)+'px';gv.style.top=(oy+263*sc)+'px';gv.style.width=(13*sc)+'px';gv.style.height=(14*sc)+'px';const ti=document.getElementById('torii');if(ti){ti.style.left=(ox+194*sc)+'px';ti.style.top=(oy+244*sc)+'px';ti.style.width=(23*sc)+'px';ti.style.height=(20*sc)+'px'}const ln=document.getElementById('lantern');ln.style.left=(ox+140*sc)+'px';ln.style.top=(oy+262*sc)+'px';ln.style.width=(26*sc)+'px';ln.style.height=(20*sc)+'px';SC=sc;OX=ox;OY=oy};let SC=1,OX=0,OY=0;
addEventListener('resize',layout);
const fontsIn=()=>{fontOk=true;layout()};
if(document.fonts){document.fonts.load('8px Silkscreen').then(fontsIn,fontsIn);document.fonts.ready.then(fontsIn);document.fonts.addEventListener('loadingdone',fontsIn)}else fontsIn();
addEventListener('load',()=>setTimeout(layout,60));layout();
// the last frame of the previous page waits in the sky until the new one is painted
try{const last=sessionStorage.getItem('al:meadow');if(last)cv.style.background=`url(${last}) 22% 60%/cover`}catch(e){}
addEventListener('pagehide',()=>{try{if(ready)sessionStorage.setItem('al:meadow',cv.toDataURL())}catch(e){}});
Promise.all(['sky','clouds','ground','trees','bird'].map(n=>load('/meadow/'+n+'.png'))).then(([a,b,c,d,e])=>{
  sky=read(a);cl=read(b);gr=read(c);tr=read(d);bd=read(e);
  // sky bands ranked by the mean row they sit on
  const rows={};for(let p=0;p<N;p++){const k=sky[p*4]+','+sky[p*4+1]+','+sky[p*4+2];(rows[k]=rows[k]||[0,0]);rows[k][0]+=p/W|0;rows[k][1]++}
  Object.keys(rows).sort((x,y)=>rows[x][0]/rows[x][1]-rows[y][0]/rows[y][1]).forEach((k,i,A)=>skyRank[k]=i/(A.length-1));
  // fuji, painted between the sky and the clouds
  fuji=new Array(N);const PX=500,PY=162;
  const gully=[];for(let x=0;x<W;x++){const k=x>>2;gully[x]=17+Math.round(hash(k)*5+Math.max(0,hash(k+50)-.5)*44*(1-Math.abs(x-PX)/60))}
  for(let y=PY;y<H;y++){const u=y-PY,half=6+u*.9+Math.pow(u,1.45)*.18;for(let x=Math.round(PX-half);x<=PX+half;x++){if(x<0||x>=W)continue;const right=(x-PX)/half,snow=u<gully[x]*(1-Math.abs(right)*.3),lit=x<PX+2-u*.22;fuji[y*W+x]=snow?(lit?[240,243,246]:[200,214,228]):(lit?[124,158,194]:[98,130,170])}}
  // how much each tree pixel may bend (the grave, added below, never bends): nothing at the roots, most at the crown
  sway=new Float32Array(N);for(let p=0;p<N;p++){if(!tr[p*4+3])continue;const x=p%W,y=p/W|0,r=tr[p*4],gg=tr[p*4+1],trunk=r>gg&&r<120;
    let h=x<190?Math.max(0,Math.min(1,(266-y)/150)):Math.max(0,Math.min(1,(282-y)/40));if(y>=278)h=.35+(y-278)/46*.65;sway[p]=trunk?h*.25:h}
  // the grave of the old studio: small + discreet + a + because even here we add
  const GX=452,GY=266,stone=['..XXX..','.XXXXX.','XXXXXXX','XXXXXXX','XXXXXXX','XXXXXXX','XXXXXXX','XXXXXXX','XXXXXXX'];
  stone.forEach((row,j)=>[...row].forEach((c,k)=>{if(c!=='X')return;const p=(GY+j)*W+GX+k;tr[p*4+3]=255;const ring=(k===3&&j>=2&&j<=6)||(j===4&&k>=1&&k<=5);const v=ring?[88,96,104]:k<2?[196,200,204]:k>4?[128,134,142]:[164,170,176];tr[p*4]=v[0];tr[p*4+1]=v[1];tr[p*4+2]=v[2];sway[p]=0}));
  for(let k=-1;k<8;k++){const p=(GY+9)*W+GX+k;tr[p*4+3]=255;tr[p*4]=58;tr[p*4+1]=110;tr[p*4+2]=62;sway[p]=0}
  // the gate: a small red torii in the middle of the field + our own + pass through it and the meadow becomes +
  // beyond the gate: a small shrine (hokora) + two stone lanterns + a path of stepping stones to the visitor
  const put=(x,y,v)=>{if(x<0||x>=W||y<0||y>=H)return;const p=y*W+x;tr[p*4]=v[0];tr[p*4+1]=v[1];tr[p*4+2]=v[2];tr[p*4+3]=255;sway[p]=0};
  const draw=(X,Y,rows,C)=>rows.forEach((row,j)=>[...row].forEach((c,k)=>{if(C[c])put(X+k,Y+j,C[c])}));
  const SC2={K:[52,40,44],k:[78,62,64],R:[190,58,44],D:[70,30,26],S:[150,148,140],s:[112,110,104],L:[255,214,150]};
  draw(202,252,['.KKKKK.','KkkkkkK','.RDDDR.','.RDDDR.','.RRRRR.','SSSSSSS'],SC2);
  draw(189,256,['.K.','KkK','.L.','SSS','.s.','sSs'],SC2);draw(219,256,['.K.','KkK','.L.','SSS','.s.','sSs'],SC2);
  GLOW.push(190+258*W,220+258*W);
  for(let i=0,y=264;y<322;i++){const t=(y-262)/60,w=2+Math.round(t*6),x=Math.round(205+t*26+(i&1?1:-1)*(1+t*4)-w/2);
    for(let k=0;k<w;k++){put(x+k,y,[172,170,160]);if(t>.35)put(x+k,y+1,k===0||k===w-1?[128,126,118]:[150,148,138])}if(t>.7)for(let k=1;k<w-1;k++)put(x+k,y+2,[118,116,108]);y+=3+Math.round(t*5)}
  const TX=196,TY=246,torii=['K.................K','KKKKKKKKKKKKKKKKKKK','.RRRRRRRRRRRRRRRRR.','....PQ...C...PQ....','..RRRRRRRRRRRRRRR..','....PQ.......PQ....','....PQ.......PQ....','....PQ.......PQ....','....PQ.......PQ....','....PQ.......PQ....','....PQ.......PQ....','....PQ.......PQ....','....PQ.......PQ....','....PQ.......PQ....','....PQ.......PQ....','...BBBB.....BBBB...'];
  const TC={K:[44,34,38],R:[206,66,48],P:[222,84,58],Q:[158,42,34],C:[44,34,38],B:[36,30,32]};
  torii.forEach((row,j)=>[...row].forEach((c,k)=>{const v=TC[c];if(!v)return;const p=(TY+j)*W+TX+k;tr[p*4]=v[0];tr[p*4+1]=v[1];tr[p*4+2]=v[2];tr[p*4+3]=255;sway[p]=0}));
  for(let i=0;i<70;i++)stars.push([rnd()*W|0,rnd()*190|0,rnd()*6.28]);
  for(let i=0;i<16;i++)flies.push([rnd()*W,250+rnd()*70,rnd()*6.28,.15+rnd()*.25]);
  img=g.createImageData(W,H);ready=true;
});
// the season follows the real calendar like the light follows the clock
//   winter: snow falls + spring: the trees blush + petals fly + summer: fireflies + autumn: the leaves turn + fall
// the mood of a page: <div id="mood" hidden data-hour data-fall data-wind data-blue data-gecko data-bloom>
//   as you read down the page the meadow slowly turns toward it + back up and it returns to now
const MOOD=(document.getElementById('mood')||{}).dataset||{};
const SEASON=(()=>{const f=['winter','spring','summer','autumn'].find(k=>location.hash.includes(k))||MOOD.fall;if(f)return f;const d=new Date(),m=d.getMonth(),day=d.getDate();
  if(m===11||m<=1)return 'winter';if((m===2&&day>=20)||m===3)return 'spring';if(m===9||m===10)return 'autumn';return 'summer'})();
const fall=[];{const n={winter:90,spring:34,autumn:26}[SEASON]||0;for(let i=0;i<n;i++)fall.push([rnd()*W,rnd()*H,.35+rnd()*.65,rnd()*6.28])}
const K=[
{h:0,top:'#03081c',mid:'#0a1838',hor:'#1a2f5a',tint:'#0a1640',ta:.55,br:.42,n:1,sun:'#eef0e6',rim:'#5a6fa8',rimA:.12},
{h:5,top:'#0b1a44',mid:'#2f3f7a',hor:'#b07a90',tint:'#2a2a66',ta:.38,br:.6,n:.7,sun:'#eef0e6',rim:'#d88aa0',rimA:.25},
{h:7,top:'#2a5a98',mid:'#7aa6c8',hor:'#f4c9a0',tint:'#ffc08a',ta:.14,br:.95,n:0,sun:'#fff0c8',rim:'#ffcf9a',rimA:.35},
{h:12,top:'#0a5a8a',mid:'#2f86b0',hor:'#7ab8d0',tint:'#ffffff',ta:0,br:1,n:0,sun:'#fffbe8',rim:'#ffffff',rimA:0},
{h:16.5,top:'#165a8a',mid:'#4f94b8',hor:'#e8c890',tint:'#ffb070',ta:.12,br:.98,n:0,sun:'#ffe0a0',rim:'#ffc070',rimA:.3},
{h:18.6,top:'#2a2a6a',mid:'#b05a8a',hor:'#ff9a6a',tint:'#c05a7a',ta:.3,br:.78,n:.35,sun:'#ff7a4a',rim:'#ff9a7a',rimA:.55},
{h:20.5,top:'#060c2a',mid:'#14204e',hor:'#3a3a78',tint:'#101a4a',ta:.5,br:.48,n:1,sun:'#eef0e6',rim:'#5a6fa8',rimA:.12}];
K.push({...K[0],h:24});
const light=t=>{let i=0;while(K[i+1].h<=t)i++;const a=K[i],b=K[i+1],u=(t-a.h)/(b.h-a.h),m=k=>mix(hx(a[k]),hx(b[k]),u),z=k=>a[k]+(b[k]-a[k])*u;return{top:m('top'),mid:m('mid'),hor:m('hor'),tint:m('tint'),ta:z('ta'),br:z('br'),n:z('n'),sun:m('sun'),rim:m('rim'),rimA:z('rimA')}};
// the wind: a soft breeze + gusts that travel across the meadow from left to right
let WK=MOOD.wind!==undefined?+MOOD.wind:1;
const wind=(x,T)=>(.35+.65*Math.pow(Math.max(0,Math.sin(x*.011-T*.42)),3)+.15*Math.sin(x*.05-T*1.3))*(WK+GUST);
const frame=(t,T,tc,A)=>{
  if(!ready)return;
  const L=light(t),d=img.data;NIGHT=L.n;
  const grad=v=>v<.5?mix(L.top,L.mid,v/.5):mix(L.mid,L.hor,(v-.5)/.5);
  const memo=new Map(),shade=(r,gg,b,k)=>{const key=k*16777216+(r<<16|gg<<8|b);let o=memo.get(key);if(o)return o;const c=[r,gg,b];
    if(k===1){o=mix(c,L.tint,L.ta);o=mul(o,L.br);o=mix(o,L.rim,L.rimA*Math.max(0,lum(c)-.45)*1.8);o=mix(o,L.hor,.12)}else{let cc=c;if(k===5){const v=lum(c);cc=mix(c,v>.42?[246,190,84]:v>.3?[226,122,50]:[168,62,40],.72)}else if(SEASON==='winter'&&(k===2||k===3)&&gg>r&&gg>b){cc=mix(c,[170,186,190],.1)}o=mul(mix(cc,L.tint,L.ta),L.br)}
    memo.set(key,o);return o};
  const up=t>=6&&t<18.5,p=up?(t-6)/12.5:((t-18.5+24)%24)/11.5,sx=60+p*456,sy=200-Math.sin(Math.PI*p)*150,R=up?11:8;
  const drift=((Math.floor((tc-12)*3600*.35)%W)+W)%W; // the clouds follow the real clock: one pixel every ~3 s, a lap in ~27 min, noon = the original picture
  for(let y=0;y<H;y++){
    // grass: each row leans with the wind, more in the foreground where the blades are tall
    const rowAmp=y>300?2.2:y>262?1.4:y>240?.6:0;
    for(let x=0;x<W;x++){
      const i=y*W+x,w=wind(x,T);let o=null,q;
      // trees + bushes + tall grass, bending from their roots
      if(tr[i*4+3]||(x>2&&tr[(i-2)*4+3])||(x<W-2&&tr[(i+2)*4+3])){
        const dx=Math.round(w*1.6*(sway[i]||sway[i-1]||sway[i+1]||0));q=i-dx;
        if(x-dx>=0&&x-dx<W&&tr[q*4+3]){let r=tr[q*4],gg=tr[q*4+1],b=tr[q*4+2];
          // leaves turning: a few catch the light as the gust passes
          if(sway[q]>.3&&w>.9&&hash(q+((T*2)|0))>.93){r=Math.min(255,r+28);gg=Math.min(255,gg+30);b=Math.min(255,b+14)}
          // the season on the trees (not on the tall grass in front)
          let kk=2;if(y<272&&gg>r+12&&gg>b){if(SEASON==='autumn')kk=5;else if(SEASON==='spring'&&sway[q]>.4&&hash((((q%W)>>1)+((q/W|0)>>1)*300)*7+3)>.74){const v=lum([r,gg,b]);r=v>.3?248:226;gg=v>.3?196:156;b=v>.3?212:182}}
          o=shade(r,gg,b,kk)}}
      if(!o&&gr[i*4+3]){const dx=Math.round(w*rowAmp*(((x+y*7)%5)/4*.5+.5));q=x-dx>=0&&x-dx<W?i-dx:i;if(!gr[q*4+3])q=i;o=shade(gr[q*4],gr[q*4+1],gr[q*4+2],3)}
      if(!o&&bd[i*4+3]&&L.n<.5)o=shade(bd[i*4],bd[i*4+1],bd[i*4+2],4);
      if(!o){const cx=(x+drift)%W,c=y*W+cx;if(cl[c*4+3])o=shade(cl[c*4],cl[c*4+1],cl[c*4+2],1)}
      if(!o&&name&&name[i])o=name[i]===1?mix([255,246,224],L.tint,L.n*.25):mul(mix(L.top,[6,14,30],.6),1);
      if(!o&&fuji[i]){const f=fuji[i];o=mix(mul(mix(f,L.tint,L.ta),L.br),L.hor,.38-L.n*.1)}
      if(!o){o=grad(skyRank[sky[i*4]+','+sky[i*4+1]+','+sky[i*4+2]]??.5);const ex=x-sx,ey=y-sy,r2=ex*ex+ey*ey;if(r2<=R*R)o=L.sun;else if(r2<=(R+5)*(R+5))o=mix(o,L.sun,.18);
        if(L.n>.05&&y<190&&hash(i)>.9975){const a=L.n*(.45+.55*Math.sin(T*.6+hash(i+7)*6.28));o=mix(o,[255,250,232],a)}}
      if(L.n>.15&&y>236&&y<292&&x>96&&x<208){const ex=(x-152)/46,ey=(y-276)/(y>276?9:26),f=1-(ex*ex+ey*ey);if(f>0){const a=(L.n-.15)/.85*(.62+.22*Math.sin(T*6.1)+.16*Math.sin(T*13.7))*f*f;const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][(y&3)*4+(x&3)]/16,q=Math.floor(Math.min(.72,a)*4+B4)/4;if(q>0)o=mix(o,[255,176,84],q)}
        if((x===151||x===152)&&(y===274||y===275))o=mix([255,214,140],o,1-(L.n-.15)/.85)}
      d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=255;
    }
  }
  // the stone lanterns light up after dark
  if(L.n>.3)for(const p0 of GLOW)for(const [q2,k2] of [[0,1],[-1,.3],[1,.3],[-W,.25],[W,.35],[W-1,.15],[W+1,.15],[2*W,.12]]){const p=p0+q2,a=Math.min(1,(L.n-.3)*2)*k2*(.9+.1*Math.sin(T*5+p0));d[p*4]+=(255-d[p*4])*a;d[p*4+1]+=(200-d[p*4+1])*a;d[p*4+2]+=(120-d[p*4+2])*a}
  if(MOOD.gecko!==undefined){const gx=((T*5)%(W+40))-20|0,gy=302,leg=(T*6|0)&1,G=[['..g..g..','gGGGGGGe','.g.....g'],['.g....g.','gGGGGGGe','..g..g..']][leg];
    G.forEach((row,j)=>[...row].forEach((c,k)=>{const x=gx+k,y=gy+j;if(c==='.'||x<0||x>=W)return;const p=(y*W+x)*4,v=c==='e'?(L.n>.4?[255,230,120]:[20,30,20]):c==='G'?[92,200,96]:[60,150,70],m=c==='e'&&L.n>.4?[255,230,120]:mul(v,L.br);d[p]=m[0];d[p+1]=m[1];d[p+2]=m[2]}))}
  if(MOOD.bloom!==undefined){const bx=128,by=321,hgt=Math.round(BLOOM*14);for(let k=0;k<hgt;k++){const p=((by-k)*W+bx+((k>>2)&1))*4,c=mul([70,150,60],L.br);d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2]}
    if(BLOOM>.8){const top=by-hgt,o=Math.min(1,(BLOOM-.8)*5),P=[[0,-1],[-1,0],[1,0],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];for(const [ex,ey] of P.slice(0,o>.5?8:4)){const p=((top+ey)*W+bx+1+ex)*4,c=mul([248,170,196],Math.max(.6,L.br));d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2]}const p=(top*W+bx+1)*4,c=mul([255,214,90],Math.max(.6,L.br));d[p]=c[0];d[p+1]=c[1];d[p+2]=c[2]}}
  if(L.n>.05)for(const f of flies){const x=(f[0]+Math.sin(T*.13+f[2])*6)|0,y=(f[1]+Math.cos(T*.11+f[2])*3)|0,a=L.n*Math.max(0,Math.sin(T*f[3]+f[2]));if(x<0||x>=W||y<0||y>=H)continue;const i=y*W+x;d[i*4]+=(230-d[i*4])*a;d[i*4+1]+=(255-d[i*4+1])*a;d[i*4+2]+=(150-d[i*4+2])*a}
  // the season in the air: snow + petals + leaves, carried by the same wind
  if(fall.length){const col=SEASON==='winter'?[250,252,255]:SEASON==='spring'?[250,200,214]:[226,128,52],k=SEASON==='winter'?7:SEASON==='spring'?9:11;
    for(const f of fall){const y=((f[1]+T*f[2]*k)%(H+8)+H+8)%(H+8)-4,x=((f[0]+T*f[2]*(k*.9)+wind(f[0],T)*6+Math.sin(T*1.3+f[3])*4)%W+W)%W;
      const xi=x|0,yi=y|0;if(yi<0||yi>=H)continue;const big=SEASON!=='winter'||f[2]>.7;const a=SEASON==='winter'?.9:Math.min(1,.55+L.br*.45);
      for(let e=0;e<(big?2:1);e++){const p=(yi*W+Math.min(W-1,xi+e))*4,c2=mul(col,Math.max(SEASON==='winter'?.8:.5,L.br));d[p]+=(c2[0]-d[p])*a;d[p+1]+=(c2[1]-d[p+1])*a;d[p+2]+=(c2[2]-d[p+2])*a}}}
  // the watery ripple while time is bent
  if(A>.4){const src=new Uint8ClampedArray(d);for(let y=0;y<H;y++){const dx=Math.round(A*Math.sin(y*.11+T*4)+A*.4*Math.sin(y*.031-T*2.3));if(!dx)continue;for(let x=0;x<W;x++){const sx2=Math.min(W-1,Math.max(0,x-dx)),a=(y*W+x)*4,b=(y*W+sx2)*4;d[a]=src[b];d[a+1]=src[b+1];d[a+2]=src[b+2]}}}
  // x-ray [ alt ]: the meadow as its own blueprint + navy paper + cream lines where the picture changes
  const bA=BLUE?1:BF;if(bA>.02){const Lm=new Float32Array(N);for(let p=0;p<N;p++)Lm[p]=d[p*4]*.3+d[p*4+1]*.59+d[p*4+2]*.11;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x,e=x<W-1&&y<H-1?Math.abs(Lm[p]-Lm[p+1])+Math.abs(Lm[p]-Lm[p+W]):0,grid=(x%24===0||y%24===0)&&((x+y)&1);
      const o=name&&name[p]===1?[250,235,215]:e>26?[250,235,215]:e>12?[120,140,190]:grid?[20,58,128]:[0,35,102];if(bA>=1){d[p*4]=o[0];d[p*4+1]=o[1];d[p*4+2]=o[2]}else{d[p*4]+=(o[0]-d[p*4])*bA;d[p*4+1]+=(o[1]-d[p*4+1])*bA;d[p*4+2]+=(o[2]-d[p*4+2])*bA}}}
  g.putImageData(img,0,0);
};
const nowH=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600};
const tags=location.hash.slice(1).split('+'),named={morning:7.5,day:12,dusk:18.6,night:22},fixed=tags.map(k=>named[k]).find(v=>v!==undefined);
const base=()=>fixed??nowH();
// the coil: scrolling pulls the hour away from now, harder the further it goes, then springs back
const msg=document.getElementById('msg'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let off=0,vel=0,prev=0,lastIn=0,peak=0,home=0,insist=0,homeText='now + the silence。';
const pull=dy=>{off+=dy/(1+Math.abs(off)*.45);off=Math.max(-11,Math.min(11,off));vel=0;lastIn=performance.now();peak=Math.max(peak,Math.abs(off))};
if(!PAGE){addEventListener('wheel',e=>{e.preventDefault();pull((e.deltaMode===1?e.deltaY*16:e.deltaY)*.0022)},{passive:false});
let ty=null;const st=document.getElementById('stage');
st.addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});
st.addEventListener('touchmove',e=>{if(ty===null)return;const y=e.touches[0].clientY;pull((ty-y)*.012);ty=y;e.preventDefault()},{passive:false});
st.addEventListener('touchend',()=>{ty=null})}
const leave=(text,url)=>{homeText=text;home=performance.now();peak=0;insist=0;setTimeout(()=>{location.href=url},PAGE?300:1400)};
const lan=document.getElementById('lantern');
if(!PAGE){msg.addEventListener('click',()=>{if(msg.classList.contains('door'))leave('then come in。','/archive/2026/')});
document.getElementById('grave').addEventListener('click',e=>{e.preventDefault();leave('the old studio + rests here。','/archive/2026/')});
// the lantern: at night + kids are playing under the small tree + follow them
lan.addEventListener('click',e=>{e.preventDefault();leave('the kids are playing a game。','/game.html')});
// the torii: walk through the gate + the other side is the + world (no keyboard needed, so phones can go too)
const ti=document.getElementById('torii');if(ti)ti.addEventListener('click',e=>{e.preventDefault();togglePlus();homeText='through the gate + silence is a material。'});
// a long press on the meadow = the x-ray, for hands without an alt key
let lp=null,lx=0,ly=0;const st2=document.getElementById('stage');
st2.addEventListener('touchstart',e=>{lx=e.touches[0].clientX;ly=e.touches[0].clientY;clearTimeout(lp);lp=setTimeout(()=>{BLUE=true;homeText='x-ray + five drawings + one wind。';home=performance.now();peak=0},650)},{passive:true});
st2.addEventListener('touchmove',e=>{const t=e.touches[0];if(Math.hypot(t.clientX-lx,t.clientY-ly)>10)clearTimeout(lp)},{passive:true});
['touchend','touchcancel'].forEach(n=>st2.addEventListener(n,()=>{clearTimeout(lp);BLUE=false}));
st2.addEventListener('contextmenu',e=>{if(BLUE)e.preventDefault()})}
// type play + the old door to the game still opens
let keys='';addEventListener('keydown',e=>{if(e.key.length!==1)return;keys=(keys+e.key.toLowerCase()).slice(-4);if(keys==='play')leave('system evasion。','/game.html')});
// hold alt + the x-ray: the meadow shows its drawing
addEventListener('keydown',e=>{if(e.key==='Alt'){e.preventDefault();if(!BLUE){BLUE=true;homeText='x-ray + five drawings + one wind。';home=performance.now();peak=0}}});
addEventListener('keyup',e=>{if(e.key==='Alt')BLUE=false});addEventListener('blur',()=>{BLUE=false});
const say=(text,o)=>{if(!msg)return;if(msg.textContent!==text)msg.textContent=text;msg.style.opacity=o};
const pc=document.getElementById('plus'),px2=pc.getContext('2d');let plusOn=false;
const drawPlus=()=>{const vw=innerWidth,vh=innerHeight,dpr=devicePixelRatio||1;pc.width=vw*dpr;pc.height=vh*dpr;px2.setTransform(dpr,0,0,dpr,0,0);px2.fillStyle='#faebd7';px2.fillRect(0,0,vw,vh);
  const src=g.getImageData(0,0,W,H).data,cell=Math.max(9,Math.round(vw/120));px2.fillStyle='#002366';px2.textAlign='center';px2.textBaseline='middle';
  // silence is relative: the brightest third of the meadow becomes empty space, the darkest becomes the biggest +
  const Lm=new Float32Array(W*H);for(let p=0;p<W*H;p++)Lm[p]=src[p*4]*.3+src[p*4+1]*.59+src[p*4+2]*.11;
  const srt=Float32Array.from(Lm).sort(),q=f=>srt[Math.floor(f*(srt.length-1))],q1=q(.14),q2=q(.38),q3=q(.64);
  for(let y=cell/2;y<vh;y+=cell)for(let x=cell/2;x<vw;x+=cell){const ix=Math.floor((x-OX)/SC),iy=Math.floor((y-OY)/SC);if(ix<0||iy<0||ix>=W||iy>=H)continue;const l=Lm[iy*W+ix];if(l>=q3)continue;
    px2.font=Math.round(cell*(l<q1?1.3:l<q2?1:.7))+'px Courier New, monospace';px2.fillText('+',x,y)}};
const togglePlus=()=>{plusOn=!plusOn;if(plusOn)drawPlus();pc.classList.toggle('on',plusOn);document.body.classList.toggle('plus-on',plusOn);homeText=plusOn?'silence is a material。':'back to the meadow。';home=performance.now();peak=0};
addEventListener('keydown',e=>{if(e.key==='+')togglePlus();else if(e.key==='Escape'&&plusOn)togglePlus()});
pc.addEventListener('click',togglePlus);
let T=0,tick=0,skip=0,BLOOM=0;addEventListener('al:gust',()=>{GUST=2.6});const light2=matchMedia('(pointer: coarse)').matches; // phones: paint every other beat when nothing moves, the wind does not mind
setInterval(()=>{
  if(document.hidden)return;
  if(!still)T+=.067;
  if(performance.now()-lastIn>220){vel+=-off*.035;vel*=.88;off+=vel;if(Math.abs(off)<.003&&Math.abs(vel)<.002){off=0;vel=0}}
  const speed=Math.abs(off-prev);prev=off;
  const A=still?0:Math.min(4,Math.abs(off)*.45+speed*30);
  if(off<-9.2)insist=performance.now();
  const door=insist&&performance.now()-insist<3800;if(msg)msg.classList.toggle('door',!!door);
  if(door){say('you insist? + the old studio。',1);peak=0;home=0}
  else if(Math.abs(off)>.25){say(off<0?'yesterday is already silence。':'stay in the present + the future will be。',Math.min(1,Math.abs(off)/1.2));home=0}
  else if(peak>1){home=performance.now();peak=0;homeText=NIGHT>.45?'the kids are still out playing。':'now + the silence。';say(homeText,1)}
  else if(home&&performance.now()-home<2600)say(homeText,1);
  else if(msg)say(msg.textContent,0);
  let b=base();
  if(PAGE){const sh=document.documentElement.scrollHeight-innerHeight,pr=sh>0?Math.min(1,Math.max(0,scrollY/sh)):0,e=pr*pr*(3-2*pr);
    if(MOOD.hour!==undefined&&fixed===undefined){let dh=((+MOOD.hour-b)%24+36)%24-12;b=b+dh*e}
    if(MOOD.blue!==undefined)BF=+MOOD.blue*Math.max(0,(pr-.15)/.85);BLOOM=e}
  GUST*=.96;
  const t=(((b+off)%24)+24)%24;
  if((PAGE||light2)&&!off&&!BLUE&&GUST<.05&&(skip++&1))return;
  frame(t,T,b+off*.04,A);
  document.documentElement.classList.toggle('dark',NIGHT>.45);
  if(lan)lan.classList.toggle('lit',NIGHT>.45);
  if(plusOn&&(++tick&3)===0)drawPlus(); // the + world keeps breathing with the meadow
},67);
}

// [ 6 ] the pages: things arrive as you scroll + calm + never twice
//   words rise + the + come a moment later (we add) + titles type themselves
//   + states blink once like a game screen + pictures come into focus pixel by pixel
// [ 7 ] the pieces: counters + terminals + the phone + the uptime + the whispers of the night
if(document.body.classList.contains('page')){
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window);
  const fmt=(v,d)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
  const countUp=b=>{const to=+b.dataset.to,d=+(b.dataset.dec||0);if(calm){b.textContent=fmt(to,d);return}let k=0;b.textContent='███';
    setTimeout(()=>{const t=setInterval(()=>{k++;b.textContent=fmt(to*k/36,d);if(k>=36){b.textContent=fmt(to,d);clearInterval(t)}},34)},500)};
  const typeLines=el=>{const ls=[...el.querySelectorAll('.ln')];ls.forEach((l,i)=>setTimeout(()=>l.classList.add('on'),calm?0:300+i*420))};
  document.querySelectorAll('[data-to]').forEach(b=>{b.textContent='███'});
  const watch=(sel,fn)=>document.querySelectorAll(sel).forEach(el=>{if(calm)return fn(el);const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){o.disconnect();fn(el)}}),{rootMargin:'0px 0px -10% 0px'});o.observe(el)});
  watch('[data-to]',countUp);watch('.term',typeLines);
  // the phone: tap + it shakes + it says one of its lines
  document.querySelectorAll('.phone[data-say]').forEach(ph=>{const lines=ph.dataset.say.split('|'),scr=ph.querySelector('.scr');let last=-1;
    const go=()=>{ph.classList.remove('shake');void ph.offsetWidth;if(!calm)ph.classList.add('shake');try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}
      dispatchEvent(new Event('al:gust'));scr.style.opacity=0;setTimeout(()=>{let i;do i=Math.random()*lines.length|0;while(i===last&&lines.length>1);last=i;scr.innerHTML=lines[i].replace(/\//g,'<br>');scr.style.opacity=1},200)};
    ph.addEventListener('click',go);ph.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
  // a clock that counts from a day: <b data-since="2024-01-01">
  const since=[...document.querySelectorAll('[data-since]')];if(since.length){const up=()=>since.forEach(el=>{let s=(Date.now()-new Date(el.dataset.since).getTime())/1000|0;const d=s/86400|0;s-=d*86400;const h=s/3600|0;s-=h*3600;el.textContent=`${d}d ${h}h ${s/60|0}m ${s%60}s`});up();setInterval(up,1000)}
  // the whispers: small words that wait in the grass + they only show after dark (the real hour)
  const wh=[...document.querySelectorAll('main .wh')];if(wh.length){const place=()=>{const H2=document.documentElement.scrollHeight,mw=document.getElementById('main').getBoundingClientRect().left;
    wh.forEach((w,i)=>{if(w.parentNode!==document.body)document.body.appendChild(w);w.style.top=Math.round(H2*(i+1)/(wh.length+1)+((i*53)%40)-20)+'px';w.style.left=Math.round(Math.max(18,mw*(.08+((i*37)%60)/100)))+'px'})};
    addEventListener('load',place);addEventListener('resize',place);place()}
}
if(document.body.classList.contains('page')&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const main=document.getElementById('main');
  const items=[...main.querySelectorAll(':scope > *, .q, li, figure, .entry > *, .cards > *, .stack > div, .rows > div')].filter(e=>!e.closest('.r')&&!e.classList.contains('wh'));
  items.forEach(e=>e.classList.add('r'));
  document.documentElement.classList.add('reveal');
  const type=h=>{const t=h.textContent;if(!t.trim()||h.children.length)return;h.setAttribute('aria-label',t);h.textContent='';let i=0;const k=setInterval(()=>{h.textContent=t.slice(0,++i);if(i>=t.length)clearInterval(k)},28)};
  const focus=img=>{const go=()=>{const w=img.clientWidth,h=img.clientHeight;if(!w||!h)return;const c=document.createElement('canvas'),x=c.getContext('2d');
      c.className='focus';c.width=w;c.height=h;img.parentNode.insertBefore(c,img.nextSibling);x.imageSmoothingEnabled=false;
      const t=document.createElement('canvas'),tx=t.getContext('2d');let n=0;const steps=[6,12,24,48,96,192];
      const k=setInterval(()=>{if(n>=steps.length){clearInterval(k);c.classList.add('gone');setTimeout(()=>c.remove(),500);return}
        const sw=steps[n++],sh=Math.max(1,Math.round(sw*h/w));t.width=sw;t.height=sh;tx.drawImage(img,0,0,sw,sh);x.clearRect(0,0,w,h);x.drawImage(t,0,0,sw,sh,0,0,w,h)},110)};
    img.complete&&img.naturalWidth?go():img.addEventListener('load',go,{once:true})};
  let batch=0;const io=new IntersectionObserver(es=>{batch=0;es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
      el.style.transitionDelay=(batch++*70)+'ms';el.classList.add('in');
      if(/^H[23]$/.test(el.tagName)&&!el.classList.contains('big'))setTimeout(()=>type(el),batch*70);
      el.querySelectorAll?.('img').forEach(focus);if(el.tagName==='IMG')focus(el)})},{rootMargin:'0px 0px -8% 0px'});
  items.forEach(e=>io.observe(e));
}

/*
////////////////////////////////////////////////////////////////////////////////
// END OF FILE
// "yesterday is already silence + now + the silence"
////////////////////////////////////////////////////////////////////////////////
*/
