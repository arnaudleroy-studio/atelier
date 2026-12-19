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
let NIGHT=0,BLUE=false,ready=false,name=null,img,sky,cl,gr,tr,bd,fuji,skyRank={},stars=[],flies=[],sway;
let fontOk=false;const nameAt=(nx,ny)=>{if(!fontOk||PAGE)return;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.font='8px Silkscreen, monospace';x.textBaseline='top';x.fillStyle='#000';x.fillText('ARNAUD LEROY',nx,ny);const d=x.getImageData(0,0,W,H).data,m=new Uint8Array(N);for(let p=0;p<N;p++)if(d[p*4+3]>110)m[p]=1;for(let p=0;p<N;p++)if(m[p]===1&&p+W+1<N&&!m[p+W+1])m[p+W+1]=2;name=m};
// where the visible part of the picture starts, so the name sits in the corner on any screen
const nav=document.getElementById('nav');let NX=14,NY=16;
const layout=()=>{const vw=innerWidth,vh=innerHeight,sc=Math.max(vw/W,vh/H),ox=(vw-W*sc)*.22,oy=(vh-H*sc)*.6;if(PAGE){SC=sc;OX=ox;OY=oy;return}NX=Math.round(-ox/sc+14);NY=Math.round(-oy/sc+16);nameAt(NX,NY);nav.style.left=(ox+NX*sc)+'px';nav.style.top=(oy+(NY+12)*sc)+'px';nav.style.fontSize=Math.max(10,Math.min(15,4.2*sc))+'px';const gv=document.getElementById('grave');gv.style.left=(ox+449*sc)+'px';gv.style.top=(oy+263*sc)+'px';gv.style.width=(13*sc)+'px';gv.style.height=(14*sc)+'px';const ln=document.getElementById('lantern');ln.style.left=(ox+140*sc)+'px';ln.style.top=(oy+262*sc)+'px';ln.style.width=(26*sc)+'px';ln.style.height=(20*sc)+'px';SC=sc;OX=ox;OY=oy};let SC=1,OX=0,OY=0;
addEventListener('resize',layout);
const fontsIn=()=>{fontOk=true;layout()};
if(document.fonts){document.fonts.load('8px Silkscreen').then(fontsIn,fontsIn);document.fonts.ready.then(fontsIn);document.fonts.addEventListener('loadingdone',fontsIn)}else fontsIn();
addEventListener('load',()=>setTimeout(layout,60));layout();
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
  for(let i=0;i<70;i++)stars.push([rnd()*W|0,rnd()*190|0,rnd()*6.28]);
  for(let i=0;i<16;i++)flies.push([rnd()*W,250+rnd()*70,rnd()*6.28,.15+rnd()*.25]);
  img=g.createImageData(W,H);ready=true;
});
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
const wind=(x,T)=>.35+.65*Math.pow(Math.max(0,Math.sin(x*.011-T*.42)),3)+.15*Math.sin(x*.05-T*1.3);
const frame=(t,T,tc,A)=>{
  if(!ready)return;
  const L=light(t),d=img.data;NIGHT=L.n;
  const grad=v=>v<.5?mix(L.top,L.mid,v/.5):mix(L.mid,L.hor,(v-.5)/.5);
  const memo=new Map(),shade=(r,gg,b,k)=>{const key=k+(r<<16|gg<<8|b);let o=memo.get(key);if(o)return o;const c=[r,gg,b];
    if(k===1){o=mix(c,L.tint,L.ta);o=mul(o,L.br);o=mix(o,L.rim,L.rimA*Math.max(0,lum(c)-.45)*1.8);o=mix(o,L.hor,.12)}else{o=mul(mix(c,L.tint,L.ta),L.br)}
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
          o=shade(r,gg,b,2)}}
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
  if(L.n>.05)for(const f of flies){const x=(f[0]+Math.sin(T*.13+f[2])*6)|0,y=(f[1]+Math.cos(T*.11+f[2])*3)|0,a=L.n*Math.max(0,Math.sin(T*f[3]+f[2]));if(x<0||x>=W||y<0||y>=H)continue;const i=y*W+x;d[i*4]+=(230-d[i*4])*a;d[i*4+1]+=(255-d[i*4+1])*a;d[i*4+2]+=(150-d[i*4+2])*a}
  // the watery ripple while time is bent
  if(A>.4){const src=new Uint8ClampedArray(d);for(let y=0;y<H;y++){const dx=Math.round(A*Math.sin(y*.11+T*4)+A*.4*Math.sin(y*.031-T*2.3));if(!dx)continue;for(let x=0;x<W;x++){const sx2=Math.min(W-1,Math.max(0,x-dx)),a=(y*W+x)*4,b=(y*W+sx2)*4;d[a]=src[b];d[a+1]=src[b+1];d[a+2]=src[b+2]}}}
  // x-ray [ alt ]: the meadow as its own blueprint + navy paper + cream lines where the picture changes
  if(BLUE){const Lm=new Float32Array(N);for(let p=0;p<N;p++)Lm[p]=d[p*4]*.3+d[p*4+1]*.59+d[p*4+2]*.11;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x,e=x<W-1&&y<H-1?Math.abs(Lm[p]-Lm[p+1])+Math.abs(Lm[p]-Lm[p+W]):0,grid=(x%24===0||y%24===0)&&((x+y)&1);
      const o=name&&name[p]===1?[250,235,215]:e>26?[250,235,215]:e>12?[120,140,190]:grid?[20,58,128]:[0,35,102];d[p*4]=o[0];d[p*4+1]=o[1];d[p*4+2]=o[2]}}
  g.putImageData(img,0,0);
};
const nowH=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600};
const named={morning:7.5,day:12,dusk:18.6,night:22},fixed=named[location.hash.slice(1)];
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
lan.addEventListener('click',e=>{e.preventDefault();leave('the kids are playing a game。','/game.html')})}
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
let T=0,tick=0;
setInterval(()=>{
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
  const b=base(),t=(((b+off)%24)+24)%24;
  frame(t,T,b+off*.04,A);
  if(lan)lan.classList.toggle('lit',NIGHT>.45);
  if(plusOn&&(++tick&3)===0)drawPlus(); // the + world keeps breathing with the meadow
},67);
}

// [ 6 ] the pages: things arrive as you scroll + calm + never twice
//   words rise + the + come a moment later (we add) + titles type themselves
//   + states blink once like a game screen + pictures come into focus pixel by pixel
if(document.body.classList.contains('page')&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const main=document.getElementById('main');
  const items=[...main.querySelectorAll(':scope > *, .q, li, figure, .entry > *')].filter(e=>!e.closest('.r'));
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
