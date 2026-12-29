const $=id=>document.getElementById(id), L=BG.LEVELS;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let cfg={lang:'de',coach:true,arrows:false,speed:'Normal',...store.get('cfg',{})}, stats=store.get('stats',L.map(()=>[0,0]));
// Every text sits next to its translation: _('English','Deutsch').
const _=(en,de)=>cfg.lang==='en'?en:de;
const lvl=i=>_([L[i].name,L[i].text],[['Keimling','Kennt die Regeln und irrt umher. Gut für deine ersten Partien.'],['Knospe','Spielt vernünftig, patzt aber oft.'],['Blüte','Solide. Bestraft offene Blots.'],['Wiese','Spielt den besten Zug und denkt einen Wurf voraus.']][i]);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const die=()=>{const a=new Uint8Array(1);do crypto.getRandomValues(a);while(a[0]>=252);return 1+a[0]%6};

/* ---------- board drawing ---------- */
// The board is 564 wide and HT tall; HT follows the screen so the board fills it. LEN is how long a point is.
let HT=500,LEN=185;const setHT=h=>{HT=h;LEN=Math.min(250,h/2-65)};
const X=p=>{const c=p<=12?12-p:p-13;return c*40+22+(c>=6?40:0)}, FULL=()=>Math.floor((LEN-33)/38)+1;
const place=(p,mine,k,n)=>{ // where checker k of n sits
  if(p==='off')return [543,mine?HT-32-k*12.5:32+k*12.5,.3];
  if(p==='bar')return [262,mine?HT/2+52+k*26:HT/2-52-k*26,1];
  const gap=n>FULL()?(LEN-33)/(n-1):38; return [X(p),p<=12?HT-41-k*gap:41+k*gap,1];};
const tri=p=>{const x=X(p),d=p<=12,y=v=>d?HT-22-v:22+v;return `M${x-17} ${y(0)}Q${x-21} ${y(LEN*.2)} ${x-13} ${y(LEN*.5)}T${x} ${y(LEN+4)}Q${x+7} ${y(LEN*.72)} ${x+13} ${y(LEN*.5)}T${x+17} ${y(0)}Z`};
const rib=p=>{const x=X(p),d=p<=12,y=v=>d?HT-22-v:22+v;let q=`M${x} ${y(0)}V${y(LEN-16)}`;for(let v=16;v<LEN*.72;v+=24){const w=(1-v/LEN)*13;q+=`M${x} ${y(v)}L${x-w} ${y(v+14)}M${x} ${y(v)}L${x+w} ${y(v+14)}`}return q};
function base(){
  let vine='',tw=`M262 ${HT-30}`;for(let y=HT-30,k=1;y>60;y-=40,k=-k){tw+=`Q${262+k*16} ${y-20} 262 ${y-40}`;const a=262+k*8,b=y-20;vine+=`M${a} ${b}q${k*-3} ${-15} ${k*-15} ${-15}q${k*1} ${14} ${k*15} 15z`}
  let s=`<rect x="243.5" y="22" width="37" height="${HT-44}" rx="18.5" fill="var(--tray)"/><path d="${tw}" fill="none" stroke="#6ba35f" stroke-width="2.5" stroke-linecap="round"/><path d="${vine}" fill="#6ba35f"/>`;
  for(const y of [22,HT/2+8])s+=`<rect x="526" y="${y}" width="34" height="${HT/2-30}" rx="17" fill="var(--tray)"/>`;
  for(let p=1;p<25;p++){const x=X(p),d=p<=12;
    s+=`<path d="${tri(p)}" fill="var(--p${p%2?'2b':1})"/><path d="${rib(p)}" fill="none" stroke="${p%2?'#b9d49a':'#4a8348'}" stroke-width="1.5" stroke-linecap="round"/><text x="${x}" y="${d?HT-6:15}" text-anchor="middle" font-size="14.5" fill="var(--dim)">${p}</text>`;}
  return s;}
// n petals of length l and half-width w around the middle, as one path
const petals=(n,l,w,off=0)=>Array.from({length:n},(_,i)=>{const a=(i+off)*2*Math.PI/n,c=Math.cos(a),q=Math.sin(a),p=(u,v)=>(u*c-v*q).toFixed(1)+' '+(u*q+v*c).toFixed(1);return `M0 0C${p(l*.35,-w*1.3)} ${p(l,-w*1.2)} ${p(l,0)}C${p(l,w*1.2)} ${p(l*.35,w*1.3)} 0 0`}).join('');
const ROSE=petals(10,15.5,3.6), CORE=petals(10,9.5,2.4,.5), VIOLET=petals(5,15.5,7,.75);
const disc=mine=>mine?`<circle cy="3" r="18" fill="var(--youlow)"/><circle r="18" fill="var(--you)"/><path d="${ROSE}" fill="var(--youpet)"/><path d="${CORE}" fill="var(--white)"/><circle r="3.6" fill="var(--youlow)"/>`
  :`<circle cy="3" r="18" fill="var(--botlow)"/><circle r="18" fill="var(--bot)"/><path d="${VIOLET}" fill="var(--botpet)"/><circle r="4.2" fill="var(--botlow)"/><circle r="2.4" fill="#ffc94d"/>`;
const where=(b,mine)=>{const v=mine?b:BG.flip(b),l=[];for(let i=1;i<26;i++)for(let k=0;k<v[i];k++)l.push(i===25?'bar':mine?i:25-i);while(l.length<15)l.push('off');return l};
function layout(list,mine){const n={},k={};list.forEach(p=>n[p]=(n[p]||0)+1);return list.map(p=>{k[p]=(k[p]||0)+1;return {p,at:place(p,mine,k[p]-1,n[p])}})}
const arrows=segs=>segs.map(([f,t,,bot])=>{ // bot moves come in the bot's own numbering
  const pt=p=>place(bot?25-p:p,1,1,3),col=bot?'var(--ink)':'var(--white)';
  const a=f===25?place('bar',!bot,0,1):pt(f), z=t===0?[543,bot?120:HT-120]:pt(t), dx=z[0]-a[0],dy=z[1]-a[1],l=Math.hypot(dx,dy)||1,u=dx/l,v=dy/l;
  const bend=Math.abs(dy)<1?(a[1]>HT/2?-46:46):0, mx=(a[0]+z[0])/2,my=(a[1]+z[1])/2+bend*1.6;
  let hx=z[0]-mx,hy=z[1]-my;const h=Math.hypot(hx,hy)||1;hx/=h;hy/=h;
  const q=`M${a[0]} ${a[1]}Q${mx} ${my} ${z[0]-hx*10} ${z[1]-hy*10}`;
  return `<path d="${q}" fill="none" stroke="${bot?'var(--white)':'var(--ink)'}" stroke-width="7" stroke-linecap="round" opacity=".55"/><path d="${q}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/><path d="M${z[0]+hx*7} ${z[1]+hy*7}l${-hx*18-hy*9} ${-hy*18+hx*9}l${hy*18} ${-hx*18}Z" fill="${col}"/>`}).join('');
function still(b,segs=[]){
  const h=HT;setHT(500);
  let s='';for(const m of [1,0])for(const c of layout(where(b,m),m))s+=`<g transform="translate(${c.at[0]} ${c.at[1]}) scale(${c.at[2]<1?.85:1} ${c.at[2]})">${disc(m)}</g>`;
  s=`<div class="dia"><svg viewBox="0 0 564 500" role="img" aria-label="${_('Board diagram','Brettstellung')}">${base()}${s}${arrows(segs)}</svg></div>`;setHT(h);return s;}
const PIP={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]]};
const face=(n,mine)=>`<rect x="-19" y="-19" width="38" height="38" rx="9" fill="var(--${mine?'you':'bot'})"/>${PIP[n].map(q=>`<circle cx="${q[0]*10}" cy="${q[1]*10}" r="4" fill="${mine?'var(--ink)':'#fff'}"/>`).join('')}`;

const svg=$('board');
svg.innerHTML='<g id="base"></g><g id="hi"></g><g id="dice"></g><g id="cks"></g><g id="cnt" pointer-events="none"></g><g id="arr" pointer-events="none"></g><g id="hit"></g>';
const dg=[0,1,2,3].map(()=>{const e=document.createElementNS('http://www.w3.org/2000/svg','g');e.setAttribute('class','dc');e.style.display='none';$('dice').append(e);return e});
const cks=[1,0].map(m=>[...Array(15)].map(()=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','ck');g.innerHTML=disc(m);g.m=m;g.p=null;g.k=0;$('cks').append(g);return g})).reverse();
function fit(){ // stretch the board to the space between the two bars
  const land=innerWidth>innerHeight;setHT(land?500:Math.round(Math.max(500,Math.min(820,(document.body.clientHeight-194)/((innerWidth-12)/564)))));
  svg.setAttribute('viewBox',`0 0 564 ${HT}`);$('base').innerHTML=base();
  let s='';for(let p=0;p<=25;p++){const [x,y,w]=p===0?[524,HT/2,40]:p===25?[242,20,40]:[X(p)-20,p<=12?HT/2+18:0,40];
    s+=`<rect data-p="${p}" role="button" aria-label="${p===0?_('Bear off','Auswürfeln'):p===25?'Bar':_('Point ','Punkt ')+p}" x="${x}" y="${y}" width="${w}" height="${p===25?HT-40:HT/2-18}" fill="transparent"/>`;}
  $('hit').innerHTML=s;if(g)draw(true);}

const PLANTS=(()=>{
  const D='#1f5b3a',M='#35824a',G='#77b255',P='var(--bot)',Q='var(--botpet)';
  const leaf=(x,y,a,l,c=M)=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C${l*.2} ${-l*.42} ${l*.75} ${-l*.38} ${l} 0C${l*.75} ${l*.38} ${l*.2} ${l*.42} 0 0Z" fill="${c}"/><path transform="translate(${x} ${y}) rotate(${a})" d="M0 0H${l*.8}" stroke="${G}" stroke-width="1.6"/>`;
  const stem=(d,w=4,c=D)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const bloom=(x,y,k,m)=>`<path transform="translate(${x} ${y}) scale(${k})" d="${m?ROSE:VIOLET}" fill="var(--${['bot','you','white'][m]})"/><circle cx="${x}" cy="${y}" r="${3*k}" fill="#ffc94d"/>`;
  const art=[
    stem('M50 146C49 132 52 122 50 108')+leaf(50,109,-28,27)+leaf(50,109,208,27),
    stem('M50 146C47 122 54 98 50 70')+leaf(50,132,-32,30)+leaf(50,124,212,30)+leaf(51,102,-38,20)+leaf(51,98,218,20)
      +`<path d="M50 30C38 42 35 58 41 70H59C65 58 62 42 50 30Z" fill="${P}"/><path d="M50 30C44 44 44 58 47 70H53C56 58 56 44 50 30Z" fill="${Q}"/><path d="M50 80C38 80 34 68 36 55C42 58 46 63 50 70C54 63 58 58 64 55C66 68 62 80 50 80Z" fill="${M}"/>`,
    stem('M50 146C47 122 54 98 50 62')+leaf(50,136,-32,32)+leaf(50,128,212,32)+leaf(51,108,-40,20)+bloom(50,60,2.35,0)+`<path transform="translate(50 60)" d="${petals(5,15,5,.25)}" fill="${Q}"/><circle cx="50" cy="60" r="6.5" fill="var(--botlow)"/><circle cx="50" cy="60" r="4" fill="#ffc94d"/>`,
    [[12,92],[22,112],[36,84],[62,96],[78,82],[90,108]].map(([x,y],i)=>stem(`M${x+(i%2?5:-3)} 150Q${x} 125 ${x} ${y}`,2.200,G)).join('')
      +[[20,70,1.050,0],[50,42,1.300,1],[80,60,1.100,0],[34,96,.9,1],[65,86,1,2],[14,112,.75,2],[86,102,.85,1],[50,120,.85,0],[28,130,.65,1],[74,130,.7,0]].map(([x,y,k,m],i)=>stem(`M${x+(i%2?4:-4)} 152Q${x+(i%2?-4:4)} ${(y+152)/2} ${x} ${y}`,2.800)+(y<100?leaf(x,y+34,i%2?-35:215,13*k):'')+bloom(x,y,k,m)).join('')];
  return art.map((a,i)=>`<svg viewBox="0 0 100 160" aria-hidden="true"><path d="M2 160V62C2 32 30 14 50 2C70 14 98 32 98 62V160Z" fill="${i%2?'var(--p2b)':'var(--plate)'}" stroke="none"/>${a}<path d="M3.500 158.500V148Q28 138 50 146T96.500 146V158.500Z" fill="${M}"/><path d="M2 159V62C2 32 30 14 50 2C70 14 98 32 98 62V159Z" fill="none" stroke="${D}" stroke-width="3"/></svg>`)})();
// Illuminated initial, as at the start of a manuscript
const INITIAL=(()=>{const lf=(x,y,a,k=1)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 0C3-8 13-8 18 0C13 7 4 7 0 0Z"/>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="var(--bot)"/><rect x="5" y="5" width="110" height="110" rx="3" fill="none" stroke="var(--you)" stroke-width="2.500"/>
  <g fill="none" stroke="#77b255" stroke-width="2.600" stroke-linecap="round"><path d="M12 108C10 84 26 82 24 62S8 40 18 24S42 14 40 26S26 32 27 24"/><path d="M108 108C110 86 96 80 98 60S112 38 102 24S78 14 80 26S94 32 93 24"/><path d="M12 108C34 102 44 112 60 106S88 102 108 108"/></g>
  <g fill="#77b255">${lf(22,76,-150)}${lf(23,56,-20,.8)}${lf(15,38,-200,.6)}${lf(98,74,-30)}${lf(97,54,200,.8)}${lf(105,38,20,.6)}${lf(40,106,-70,.7)}${lf(80,105,-110,.7)}</g>
  <text x="60" y="93" text-anchor="middle" font-family="Gotisch" font-weight="800" font-size="104" fill="var(--white)">W</text>
  ${[[17,102,1],[103,102,0],[31,24,0],[89,24,1]].map(([x,y,m])=>`<g transform="translate(${x} ${y}) scale(.52)"><path d="${m?ROSE:VIOLET}" fill="var(--${m?'you':'botpet'})"/><circle r="4" fill="#ffe08a"/></g>`).join('')}</svg>`})();

/* ---------- words ---------- */
// Join one checker's consecutive steps: [[13,6],[7,1]] -> [[13,6]] ; remembers hits.
function segs(b,path){const out=[];let cur=b;for(const [f,d] of path){const t=Math.max(0,f-d),hit=t>0&&cur[t]===-1;
  const s=out.find(q=>q[1]===f&&!q[2]);if(s){s[1]=t;s[2]=hit}else out.push([f,t,hit]);cur=BG.step(cur,f,d)}return out.sort((a,c)=>c[0]-a[0])}
function name(b,path){if(!path.length)return _('no move','kein Zug');const m=new Map();for(const [f,t,h] of segs(b,path)){const k=(f===25?_('bar','Bar'):f)+'/'+(t||_('off','raus'))+(h?'*':'');m.set(k,(m.get(k)||0)+1)}
  return [...m].map(([k,n])=>n>1?`${k}(${n})`:k).join(' ')}
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+_(' and ',' und ')+a.at(-1);
function why(b,p){ // short reasons for a play, read off the board before and after; each follows "It" or "Der Zug"
  const a=p.b,r=[],hits=segs(b,p.path).filter(s=>s[2]);
  const off=BG.count(b)-BG.count(a);if(off)r.push(_(`takes ${off} checker${off>1?'s':''} off`,`bringt ${off>1?off+' Steine':'einen Stein'} raus`));
  if(!BG.contact(b)){if(!off)r.push(_('brings your checkers home without wasting pips','bringt deine Steine heim, ohne Pips zu verschwenden'));return list(r)}
  if(hits.length){const lost=hits.reduce((s,h)=>s+h[1],0);r.push(_(`hits, which costs the bot ${lost} pip${lost>1?'s':''} and part of its next roll`,`schlägt (das kostet den Bot ${lost} Pip${lost>1?'s':''} und einen Teil des nächsten Wurfs)`))}
  if(b[25]&&!a[25])r.push(_('gets you in from the bar','bringt dich von der Bar ins Spiel'));
  const made=[];for(let i=24;i>0;i--)if(a[i]>1&&b[i]<2)made.push(i);
  if(made.length){const home=made.filter(i=>i<7),anc=made.filter(i=>i>18),mid=made.filter(i=>i>6&&i<19);
    if(home.length)r.push(_(`makes your ${list(home)} point${home.length>1?'s':''} at home${home.includes(5)?', the most valuable one to own early':''}`,(home.length>1?`besetzt im Heimfeld die Punkte ${list(home)}`:`besetzt deinen ${home[0]}er-Punkt im Heimfeld`)+(home.includes(5)?' (am Anfang ist der 5er der wertvollste)':'')));
    if(mid.length)r.push(_(`makes the ${list(mid)} point${mid.length>1?'s':''}${mid.includes(7)?', a key block in front of its back checkers':''}`,(mid.length>1?`besetzt die Punkte ${list(mid)}`:`besetzt Punkt ${mid[0]}`)+(mid.includes(7)?' (eine wichtige Sperre vor den hinteren Steinen des Bots)':'')));
    if(anc.length)r.push(_(`gives you an anchor on ${list(anc)}, so you can always get back in`,`gibt dir einen Anker auf ${list(anc)}`))}
  const wall=v=>{let m=0,c=0;for(let i=1;i<25;i++){c=v[i]>1?c+1:0;m=Math.max(m,c)}return m};
  if(wall(a)>wall(b)&&wall(a)>3)r.push(_(`builds a wall of ${wall(a)} points in a row`,`baut eine Mauer aus ${wall(a)} Punkten am Stück`));
  const bk=v=>v.slice(19).reduce((s,n)=>s+Math.max(0,n),0);if(bk(a)<bk(b)&&!hits.length)r.push(_('gets a back checker moving out','bringt einen hinteren Stein auf den Weg'));
  const s0=BG.shots(b),s=BG.shots(a);
  if(!BG.contact(a))r.push(_('breaks contact, so nothing can be hit any more','löst den Kontakt, sodass nichts mehr geschlagen werden kann'));
  else if(s===0)r.push(s0?_('covers your loose checkers','deckt deine offenen Steine'):_('leaves no easy shot','lässt keinen leichten Treffer zu'));
  else if(s<=12)r.push(_(`leaves only ${s} of 36 rolls that hit you`,`lässt nur ${s} von 36 Würfen zu, die dich treffen`));
  if(!r.length)r.push(_('keeps checkers spread out and ready to make points next turn','hält deine Steine verteilt und bereit für neue Punkte'));
  return list(r);}

/* ---------- motion ---------- */
let skip=false,auto=false;const SPEED={Slow:1.6,Normal:1,Fast:.5};
const T=ms=>ms*(SPEED[cfg.speed]||1)*(skip||auto?.3:1);
const tf=([x,y,z],lift=0)=>`translate(${x}px,${y}px) scale(${(z<1?.85:1)*(1+lift)},${z*(1+lift)})`;
function fly(c,a,b,ms,delay,lift){ // lift the checker, carry it over, set it down
  const f=[];for(let i=0;i<=12;i++){const t=i/12,e=t<.5?2*t*t:1-2*(1-t)*(1-t);f.push({transform:tf(a.map((v,j)=>v+(b[j]-v)*e),lift*Math.sin(Math.PI*t))})}
  c.animate(f,{duration:ms,delay,fill:'backwards'});}
// Two or more real cubes thrown across the board. Each lands showing its number, then the flat dice take over.
const TURN={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]}, SIDE={1:'',2:'rotateX(90deg)',3:'rotateY(90deg)',4:'rotateY(-90deg)',5:'rotateX(-90deg)',6:'rotateY(180deg)'};
function throwDice(ds){
  const r=svg.getBoundingClientRect(),o=$('bw').getBoundingClientRect(),k=r.width/564,s=38*k,L=$('throw');
  L.style.cssText=`left:${r.left-o.left}px;top:${r.top-o.top}px`;L.innerHTML='';const rnd=(a,b)=>a+Math.random()*(b-a);
  ds.forEach((d,i)=>{
    const w=document.createElement('div');w.className='die3';w.style.cssText=`width:${s}px;height:${s}px;margin:${-s/2}px`;
    w.innerHTML=`<i></i><div>${[1,2,3,4,5,6].map(n=>`<b style="transform:${SIDE[n]} translateZ(${s/2}px);background:var(--${d.mine?'youlow':'botlow'})"><svg viewBox="-19 -19 38 38">${face(n,d.mine)}</svg></b>`).join('')}</div>`;
    L.append(w);
    const from=d.mine?[rnd(600,640),rnd(400,470)]:[rnd(-70,-40),rnd(40,110)],to=[d.x,HT/2],ms=T(900+i*130),at=(t,lift,dy=0)=>({transform:`translate(${(from[0]+(to[0]-from[0])*t)*k}px,${(from[1]+(to[1]-from[1])*t+dy)*k}px) scale(${lift})`});
    const wob=rnd(-22,22),kf=[at(0,1.7),{...at(.5,1,wob),offset:.32},{...at(.72,1.35,wob*.6),offset:.5},{...at(.88,1,wob*.2),offset:.68},{...at(.95,1.12),offset:.8},{...at(1,1),offset:.92},at(1,1)];
    w.animate(kf,{duration:ms,easing:'cubic-bezier(.3,.6,.5,1)',fill:'both'});
    const [x,y]=TURN[d.n],sg=d.mine?-1:1,e=(m)=>`rotateX(${x+m*sg*rnd(500,760)}deg) rotateY(${y+m*sg*rnd(500,800)}deg) rotateZ(${m*rnd(-200,200)}deg)`;
    w.lastChild.animate([{transform:e(1)},{transform:`rotateX(${x}deg) rotateY(${y}deg) rotateZ(0deg)`,offset:.92},{transform:`rotateX(${x}deg) rotateY(${y}deg) rotateZ(0deg)`}],{duration:ms,easing:'cubic-bezier(.2,.65,.45,1)',fill:'both'});
    dg[i].x=dg[i+2].x=d.x;
  });
  return wait(T(900+(ds.length-1)*130)+30).then(()=>{L.innerHTML=''});}
const DX=(mine,n,i)=>(mine?402:122)+(i-(n-1)/2)*46;
function confetti(){const L=$('throw'),r=$('game').getBoundingClientRect(),o=$('bw').getBoundingClientRect();L.style.cssText=`left:${r.left-o.left}px;top:${r.top-o.top}px`;L.innerHTML='';
  for(let i=0;i<46;i++){const e=document.createElement('u'),x=Math.random()*r.width;e.style.background=['var(--you)','var(--white)','var(--botpet)','var(--youpet)'][i%4];L.append(e);
    e.animate([{transform:`translate(${x}px,-30px) rotateX(0)`},{transform:`translate(${x+(Math.random()-.5)*160}px,${r.height+40}px) rotateX(${700+Math.random()*900}deg)`}],{duration:1900+Math.random()*1500,delay:Math.random()*700,easing:'cubic-bezier(.3,.2,.7,1)',fill:'both'})}
  setTimeout(()=>{L.innerHTML=''},4300)}

/* ---------- game ---------- */
let g=null,sel=0,run=0,busy=false,rolling=false,pick=0,cap='',arrow=[],cache={};
const esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const pal=()=>M&&M.them&&M.them.name?esc(M.them.name):_('Friend','Gegenüber'); // the other player's name, safe to put in HTML
const foe=()=>g.net?pal():lvl(g.level)[0];
const save=()=>{if(g.net)store.set('netg',{code:M.code,n:M.s.n,g});else if(!g.pos)store.set('game',g.phase==='over'?null:g)};
const ranked=()=>{const k=g.start.join()+g.dice;if(cache.k!==k)cache={k,l:BG.rank(g.start,...g.dice,true)};return cache.l};
const targets=from=>{ // point -> single steps that take this checker there
  const res={},go=(b,left,at,path)=>{for(const s of BG.legalSteps(b,left)){if(s.from!==at)continue;const q=left.slice();q.splice(q.indexOf(s.die),1);
    const n={path:[...path,s.die],b:s.b},o=res[s.to];
    if(!o||n.path.length<o.path.length||(n.path.length===o.path.length&&BG.equity(BG.after(n.b))>BG.equity(BG.after(o.b))))res[s.to]=n;
    if(s.to&&!s.b[25])go(s.b,q,s.to,n.path)}};
  go(g.b,g.left,from,[]);return res};
const movable=()=>new Set(g.phase==='move'?BG.legalSteps(g.b,g.left).map(s=>s.from):[]);
const topOf=(p,m)=>cks[m].filter(c=>c.p===String(p===25?'bar':p)).sort((a,c)=>c.k-a.k)[0];

// Puts every checker where g.b says. Checkers that change place fly there; returns how long that takes in ms.
function sync(quick){
  const b=g.b;let end=0;
  for(const m of [0,1]){
    const need={},tot={},k={},free=[];for(const p of where(b,m))tot[p]=need[p]=(need[p]||0)+1;
    const put=(c,p)=>{c.p=p;c.k=k[p]=(k[p]??-1)+1};
    for(const c of [...cks[m]].sort((x,y)=>x.k-y.k))if(need[c.p]>0){need[c.p]--;put(c,c.p)}else free.push(c);
    for(const p in need)while(need[p]-->0){const c=free.shift();put(c,p);c.go=true}
  }
  const all=[...cks[0],...cks[1]],movers=all.filter(c=>c.go&&c.at);
  // the hit checker waits for the one that hits it, and is drawn below it until then
  movers.sort((a,c)=>(c.p==='bar')-(a.p==='bar')).forEach(c=>$('cks').append(c));
  const hitting=movers.some(c=>c.p!=='bar');let first=0;
  for(const c of [...all].sort((a,c2)=>(a.p==='bar')-(c2.p==='bar'))){
    const at=place(c.p,c.m,c.k,all.reduce((n,o)=>n+(o.m===c.m&&o.p===c.p),0)),old=c.at;
    if(!old||old.join()!==at.join()){
      if(old&&!quick){const d=Math.hypot(at[0]-old[0],at[1]-old[1]),ms=c.go?T(300+Math.min(d,560)*.55):T(200),wt=c.go&&c.p==='bar'&&hitting?first*.88:0;
        fly(c,old,at,ms,wt,c.go?.28:0);if(c.go&&c.p!=='bar')first=Math.max(first,ms);end=Math.max(end,ms+wt)}
      c.style.transform=tf(at);c.at=at}
    c.go=false;
  }
  return end;}

function draw(quick){
  const ms=sync(quick),b=g.b;
  let c='';for(let p=1;p<26;p++)for(const m of [0,1]){const v=(m?b:BG.flip(b))[p],lim=p===25?2:FULL();if(v>lim){const at=place(p===25?'bar':m?p:25-p,m,v-1,v);c+=`<circle cx="${at[0]}" cy="${at[1]}" r="12" fill="var(--${m?'you':'bot'})"/><text x="${at[0]}" y="${at[1]+5.5}" text-anchor="middle" font-size="16" font-weight="750" fill="${m?'var(--ink)':'#fff'}">${v}</text>`}}
  if($('cnt').src!==c){$('cnt').src=c;$('cnt').innerHTML=c;if(ms)$('cnt').animate([{opacity:0},{opacity:0},{opacity:1}],{duration:ms+120})}
  const ring=(p,m,w,cl='')=>{const t=topOf(p,m);return t?`<circle class="${cl}" cx="${t.at[0]}" cy="${t.at[1]}" r="19.5" fill="none" stroke="var(--white)" stroke-width="${w}"/>`:''};
  const ghost=t=>{if(!t)return `<rect class="pulse" x="526" y="${HT/2+8}" width="34" height="${HT/2-30}" rx="17" fill="var(--you)" fill-opacity=".5"/>`;
    const n=Math.max(0,b[t]),at=place(t,1,n>=FULL()?n-1:n,Math.max(n,1));return `<circle class="pulse" cx="${at[0]}" cy="${at[1]}" r="${b[t]===-1?19.5:16}" fill="var(--you)" fill-opacity="${b[t]===-1?.35:.75}" ${b[t]===-1?'stroke="var(--you)" stroke-width="5"':''}/>`};
  let a='',h='';
  if(cfg.arrows)a=arrows(arrow);
  else for(const [f,t,,bot] of arrow)if(bot){ // quiet trace: a ring where the checker left, a white dot where it is now
    const p=25-f,at=f===25?place('bar',0,0,1):place(p,0,Math.min(Math.max(0,-b[p]),FULL()-1),1),to=t&&topOf(25-t,0);
    if(f===25||b[p]<=0)a+=`<circle cx="${at[0]}" cy="${at[1]}" r="15" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 5" opacity=".55"/>`;
    if(to)a+=`<circle cx="${to.at[0]}" cy="${to.at[1]}" r="6" fill="var(--white)"/>`;
  }else a+=ring(f,1,5)+ghost(t);
  if(pick)a+=ring(pick,0,5,'pulse');
  if(g.phase==='move'&&!busy){
    if(sel){if(!drag?.moved)a+=ring(sel,1,5);
      for(const k of Object.keys(targets(sel))){const t=+k;if(t)h+=`<path d="${tri(t)}" fill="var(--white)" opacity=".95"/>`;a+=ghost(t)}}
    else if(!arrow.length)for(const p of movable())a+=ring(p,1,2.5);
  }
  $('hi').innerHTML=h;if($('arr').src!==a){$('arr').src=a;$('arr').innerHTML=a;if(ms)$('arr').animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:ms})}
  drawDice();side();return ms;
}
function drawDice(){
  let l=[];
  if(!rolling){
    if(g.open)l=[{n:g.open[0],x:402,m:1},{n:g.open[1],x:122,m:0}];
    else{const old=g.phase==='roll'&&!busy&&g.prev,d=old?old.dice:g.dice,m=old||g.turn!=='me'?0:1; // the bot's last roll stays visible until you roll
      if(d){const s=d[0]===d[1]?Array(4).fill(d[0]):d,left=old?[]:g.phase==='move'?g.left.slice():g.phase==='bot'?g.botLeft?.slice():null;
        l=s.map((n,i)=>{let used=false;if(left){const k=left.indexOf(n);used=k<0;if(!used)left.splice(k,1)}return {n,x:DX(m,s.length,i),m,used}})}}
  }
  dg.forEach((e,i)=>{const d=l[i];if(!d){e.style.display='none';return}
    const key=d.n+'-'+d.m;if(e.key!==key){e.key=key;e.innerHTML=face(d.n,d.m)}
    const hidden=e.style.display==='none';e.style.display='';e.style.opacity=d.used?.32:1;
    const to=`translate(${d.x}px,${HT/2}px)`;if(e.x!=null&&Math.abs(e.x-d.x)>1&&(!hidden||e.x))e.animate([{transform:`translate(${e.x}px,${HT/2}px)`},{transform:to}],{duration:T(320),easing:'ease-out'});
    e.style.transform=to;e.x=d.x});
}
const set=(id,html)=>{const e=$(id);if(e.src!==html){e.src=html;e.innerHTML=html;return true}};
const ico=d=>`<svg width="24" height="24">${d}</svg>`, UNDO=ico('<path d="M8 5 3.5 9.5 8 14M4 9.5h10a5.5 5.5 0 0 1 0 11H9"/>'), BULB=ico('<path d="M9 17.5h6M10 21h4M8.7 14.5a6 6 0 1 1 6.6 0c-.5.5-.6 1.3-.6 3H9.300c0-1.700-.1-2.500-.6-3z"/>'), AGAIN=ico('<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5"/>');
const FFWD='<svg width="17" height="14"><path d="M1 1l7 6-7 6zM9 1l7 6-7 6z" fill="currentColor"/></svg>';
// Worked out once per position, a moment after it appears, so the board never stutters.
let sure={};
function clear(){
  const b=g.phase==='move'?g.start:g.b,k=b.join();if(sure.k!==k){sure={k,v:0};if(!BG.contact(b))setTimeout(()=>{if(sure.k===k&&(sure.v=BG.decided(b))&&g)side()},120)}
  return sure.v!==0;}
// Rolls and plays the best move for this player until the game ends, someone taps Stop, or the screen is left.
async function autoplay(){
  if(auto){auto=false;return side()}
  auto=true;side();
  while(auto&&g&&g.phase!=='over'){
    if(!busy&&g.phase==='roll')await roll();
    else if(!busy&&g.phase==='move'){
      if(g.hist.length){g.b=g.start;g.left=g.dice[0]===g.dice[1]?Array(4).fill(g.dice[0]):g.dice.slice();g.hist=[]}
      for(const [f,d] of ranked()[0].path){if(!auto)return;sel=f;await play([d])}
      if(auto&&!busy)done();
    }
    await wait(40);
  }
  auto=false;if(g)side();
}
function side(){
  const go=(t,f,dis)=>`<button class="big" data-f="${f}" ${dis?'disabled':''}>${t}</button>`, tool=(i,t,f,dis)=>`<button class="tool" aria-label="${t}" data-f="${f}" ${dis?'disabled':''}>${i}</button>`;
  const ph=g.phase,moving=ph==='move';let bt;
  if(ph==='roll')bt=tool(AGAIN,_('Replay the last move','Letzten Zug wiederholen'),'replay',busy||!g.prev)+(g.net?'':tool(BULB,_('Hint','Tipp'),'',1))+go(_('Roll','Würfeln'),'roll',busy);
  else if(ph==='review')bt=tool(UNDO,_('Try again','Nochmal'),'redo')+go(_('Play on','Weiter'),'cont');
  else if(ph==='over')bt=g.end?go(_('Home','Zum Start'),'home'):go(_('Play again','Nochmal spielen'),'again');
  else bt=tool(UNDO,_('Undo','Rückgängig'),'undo',!moving||!g.hist.length||busy)+(g.net?'':tool(BULB,_('Hint','Tipp'),'hint',!moving||g.hist.length||busy))+go(moving?_('Done','Fertig'):ph==='open'?_('Who starts?','Wer beginnt?'):foe()+_(' plays',' spielt'),'done',!moving||busy||BG.legalSteps(g.b,g.left).length);
  $('plate').className=ph==='bot'||(busy&&g.turn==='bot')?'bot':ph==='open'||ph==='over'?'both':'';
  badge();set('bname',foe());set('bface',g.net?'':PLANTS[g.level]);set('bpip',BG.pips(BG.flip(g.b))+' pips'+(g.net&&!g.end&&!near()?_(', away',', nicht da'):''));set('mpip',BG.pips(g.b)+' pips');
  $('cap').className=ph==='over'?'c':g.turn==='bot'?'r':'l'; // the half without dice
  if(set('cap',ph==='roll'&&!busy?'':cap)&&cap)$('cap').animate([{opacity:0},{opacity:1}],200);
  const fin=!g.end&&g.pos===undefined&&(ph==='roll'||ph==='move'||(auto&&ph==='bot'))&&(auto||clear());
  $('auto').hidden=!fin;if(fin)set('auto',auto?_('Stop','Stopp'):FFWD+_('Finish for me','Zu Ende spielen'));
  set('chip',!fin&&g.note&&(cfg.coach||g.pos!==undefined)?g.note.word:'');set('btns',bt);
}
const say=h=>{cap=h};

function start(level,pos){
  run++;auto=false;sel=pick=0;arrow=[];busy=rolling=skip=false;drag=null;cache={};$('throw').innerHTML='';cap='';
  g={b:pos?lesson(pos).b:BG.START(),level,turn:'me',phase:'open',dice:null,left:[],hist:[],log:'',wp:.5,pos};
  if(pos){beginTurn(lesson(pos).dice);say(_('Find the best move','Finde den besten Zug'));go('#game');draw(true);return}
  go('#game');opening();
}
async function opening(set){
  const me=++run;let [a,b]=set||[0,0];while(a===b){a=die();b=die()}
  g.phase='open';rolling=true;say('');draw(true);
  await wait(250);if(me!==run)return;
  await throwDice([{n:a,x:402,mine:1},{n:b,x:122,mine:0}]);if(me!==run)return;
  rolling=false;g.open=g.dice=[a,b];g.turn=a>b?'me':'bot';
  say(a>b?_('You start','Du beginnst'):foe()+_(' starts',' beginnt'));draw();
  await wait(T(1300));if(me!==run)return;delete g.open;
  if(a>b){beginTurn([a,b]);say(_('Tap or drag a piece','Tippe oder zieh einen Stein'));save();draw()}
  else if(g.net){g.phase='bot';say('');save();draw()}
  else botTurn([a,b],true);
}
function beginTurn(d){g.turn='me';g.phase='move';g.dice=d;g.left=d[0]===d[1]?[d[0],d[0],d[0],d[0]]:d.slice();g.start=g.b;g.hist=[];sel=g.b[25]?25:0;g.wp=BG.evaluate(g.b)[0]}
async function roll(){
  if(g.phase!=='roll'||busy)return;const me=run;busy=rolling=true;const d=[die(),die()];
  beginTurn(d);arrow=[];g.note=null;say('');save();draw();
  if(g.net)cast('l',{by:M.role,n:M.s.n,dice:d});
  const landed=throwDice(d.map((n,i)=>({n,x:DX(1,2,i),mine:1})));
  await wait(90);if(me!==run)return;ranked(); // think while the dice are in the air
  await landed;if(me!==run)return;rolling=false;
  const can=BG.legalSteps(g.b,g.left).length;
  say(!can?_('No move','Kein Zug'):g.b[25]?_('Enter from the bar','Erst von der Bar rein'):d[0]===d[1]?_('Double!','Pasch!'):'');
  if(!can){draw();await wait(T(1700));if(me!==run)return;busy=false;return next()}
  busy=false;draw();
}
async function tap(p){
  if(!g)return;if(g.phase==='bot'){skip=true;return} // impatient tap: speed the bot up for this turn
  if(busy)return;if(g.phase==='roll')return roll();if(g.phase!=='move')return;
  const mv=movable();
  if(sel&&sel!==p){const t=targets(sel)[p];if(t)return play(t.path)}
  if(sel&&sel===p){const t=Object.keys(targets(p));if(t.length===1)return tap(+t[0])} // second tap plays the only option
  if(mv.has(p)&&sel!==p)sel=p;else{if(!sel&&p>0&&g.b[p]>0)say(_('That one is stuck','Der sitzt fest'));sel=0}draw();
}
async function play(dice,dropped){
  const me=run;let from=sel;busy=true;arrow=[];sel=0;say('');
  for(const d of dice){const o=BG.step(g.b,from,d);g.hist.push({b:g.b,left:g.left.slice(),s:[from,d]});g.b=o;g.left.splice(g.left.indexOf(d),1);from-=d;
    if(!dropped){await wait(draw()+T(40));if(me!==run)return}}
  if(dropped){await wait(draw());if(me!==run)return}
  busy=false;sel=g.b[25]&&movable().has(25)?25:0;save();draw();
}
function undo(){const h=g.hist.pop();if(!h||busy)return;g.b=h.b;g.left=h.left;sel=g.b[25]?25:0;save();draw()}
function hint(){const r=ranked()[0];arrow=segs(g.start,r.path);sel=0;say(name(g.start,r.path));draw()}
function done(){
  if(busy||BG.legalSteps(g.b,g.left).length)return;
  sel=0;arrow=[];say('');
  if((g.net||auto||!cfg.coach)&&g.pos===undefined)return BG.won(g.b)?finish(true):next();
  const l=ranked(),best=l[0],mine=l.find(p=>p.b.join()===g.b.join());
  const loss=mine===best?0:Math.max(0,best.e-BG.equity(BG.afterDeep(mine.b)));
  const word=loss<.02?(l.length<2?_('Forced move','Erzwungen'):loss===0?_('Best move','Bester Zug'):_('As good as the best','So gut wie der beste')):loss<.045?_('Good move','Guter Zug'):loss<.09?_('Fine, but there was better','Es ging besser'):loss<.17?_('Mistake','Fehler'):_('Big mistake','Grober Fehler');
  g.wp=BG.after(g.b)[0];
  if(l.length>1||g.pos!==undefined){
    const s=BG.shots(mine.b),t=BG.shots(best.b),risk=BG.contact(mine.b)&&s>t+4?_(` Yours can be hit by ${s} of 36 rolls, this one by ${t||'none'}.`,` Deinen Zug treffen ${s} von 36 Würfen, diesen ${t?'nur '+t:'keiner'}.`):'';
    g.note={start:g.start,dice:g.dice,word,wp:g.wp,best:loss>=.02,segs:segs(g.start,(loss>=.02?best:mine).path),
      text:loss>=.02?name(g.start,best.path)+_(' was better. It ',' war besser. Der Zug ')+why(g.start,best)+'.'+risk:_('It ','Der Zug ')+why(g.start,mine)+'.'};}
  if(BG.won(g.b))return finish(true);
  if(g.pos!==undefined){g.phase='review';draw();return openSheet('note')} // in a lesson the answer is the point
  next();
}
function next(){arrow=[];say('');g.net?sendMove():botTurn()}
// Shows the bot's move one checker at a time: mark it, then carry it over.
async function show(b,path,me){let c=b;for(const [a,n] of path){
  pick=a===25?25:25-a;draw();await wait(T(260));if(me!==run)return;pick=0;
  c=BG.step(c,a,n);g.b=BG.flip(c);if(g.botLeft)g.botLeft.splice(g.botLeft.indexOf(n),1);
  await wait(draw()+T(130));if(me!==run)return}return c}
async function botTurn(d,thrown,p){ // p: the friend's move, when it is not a bot
  const me=++run;busy=skip=false;g.turn='bot';g.phase='bot';g.left=[];g.hist=[];
  if(!d)d=[die(),die()];g.dice=d;g.botLeft=d[0]===d[1]?Array(4).fill(d[0]):d.slice();save();
  const f=BG.flip(g.b);let landed;
  if(!thrown){rolling=true;draw();await wait(T(250));if(me!==run)return;landed=throwDice(d.map((n,i)=>({n,x:DX(0,2,i),mine:0})));await wait(90);if(me!==run)return}
  p=p||BG.botPlay(f,...d,g.level);
  await landed;if(me!==run)return;rolling=false;
  const line=segs(f,p.path).map(s=>[...s.slice(0,3),1]);say(line.length?'':_('No move','Kein Zug'));draw();
  await wait(T(line.length?550:1500));if(me!==run)return;
  const c=line.length?await show(f,p.path,me):f;if(me!==run)return;
  if(BG.won(c))return finish(false);
  arrow=line;say('');
  g.prev={b:BG.flip(f),path:p.path,dice:d};g.turn='me';g.phase='roll';g.dice=null;skip=false;g.wp=BG.evaluate(g.b)[0];save();draw();
}
async function replay(){
  if(busy||g.phase!=='roll'||!g.prev)return;const me=run,end=g.b,ar=arrow;busy=true;arrow=[];g.b=g.prev.b;g.botLeft=null;g.turn='bot';g.dice=g.prev.dice;
  await wait(draw()+T(450));if(me!==run)return;await show(BG.flip(g.prev.b),g.prev.path,me);if(me!==run)return;
  g.b=end;arrow=ar;g.turn='me';g.dice=null;busy=false;draw();
}
function finish(me){
  if(g.net&&me)sendMove(true);
  g.phase='over';g.dice=null;const loser=me?BG.flip(g.b):g.b,all=BG.count(loser)===15;
  let far=false;for(let i=19;i<26;i++)far=far||loser[i]>0;
  g.wp=me?1:0;
  say(`${me?_('You won!','Gewonnen!'):foe()+_(' wins',' gewinnt')}${all?`<small>${far?_('A backgammon: counts three times','Ein Backgammon: zählt dreifach'):_('A gammon: counts double','Ein Gammon: zählt doppelt')}</small>`:''}${g.net?`<small>${_('You','Du')} ${M.s.score[M.role==='a'?0:1]}${', '+pal()+' '}${M.s.score[M.role==='a'?1:0]}</small>`:''}`);
  if(!g.pos&&!g.net){stats[g.level][me?0:1]++;store.set('stats',stats)}save();draw();if(me)confetti();
}
const act={auto:autoplay,roll,replay,undo,hint,done,cont:next,menu(){openSheet('settings')},note(){openSheet('note')},
  redo(){const n=g.note||{start:g.start,dice:g.dice};run++;busy=rolling=skip=false;pick=0;arrow=[];say('');$('throw').innerHTML='';g.note=null;g.b=n.start;beginTurn(n.dice);save();draw()},
  home(){history.back()},again(){g.net?rematch():start(g.level,g.pos)}};
$('game').onclick=e=>{const b=e.target.closest('[data-f]');if(b&&act[b.dataset.f])act[b.dataset.f]()};

/* tap or drag */
let drag=null,dragged=false;
const xy=e=>{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return [q.x,q.y]};
$('hit').onclick=e=>{if(dragged){dragged=false;return}const p=e.target.dataset.p;if(p!==undefined)tap(+p)};
$('hit').onpointerdown=e=>{dragged=false;const p=+e.target.dataset.p;if(!g||busy||g.phase!=='move'||!movable().has(p))return;
  if(e.target.hasPointerCapture?.(e.pointerId))e.target.releasePointerCapture(e.pointerId);drag={p,id:e.pointerId,o:xy(e),c:topOf(p,1)}};
window.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const q=xy(e);
  if(!drag.moved){if(Math.hypot(q[0]-drag.o[0],q[1]-drag.o[1])<9)return;drag.moved=dragged=true;sel=drag.p;arrow=[];draw();$('cks').append(drag.c)}
  drag.at=[q[0],q[1]-(e.pointerType==='touch'?26:0),1];drag.c.style.transform=tf(drag.at,.25)}); // sit above the finger so it stays visible
const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.moved)return;d.c.at=d.at;
  const el=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY),p=el&&el.dataset?.p,t=p!==undefined&&p!==null&&targets(d.p)[p];
  if(t)play(t.path,true);else draw()};
window.addEventListener('pointerup',drop);window.addEventListener('pointercancel',drop);

/* ---------- playing a friend ---------- */
// M is the match: its code, which side this phone is ('a' made the game, 'b' joined) and s, the last agreed state.
// Boards in s are always seen by 'a'. Only the player whose turn it is may write the next state, n goes up by one each time.
// M.them is the other player {id, name}. M.quit is a goodbye that arrived, M.gone is set once it has been dealt with.
if(!cfg.id){cfg.id='p'+Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>n.toString(36)).join('').slice(0,14);store.set('cfg',cfg)}
let pals=store.get('pals',{}); // finished games per friend: {id: [name, won, lost]}
let M=store.get('match',null),links=[],seen=0,live=null,joinCode='',hush=0,fresh='';
const WEB='https://jonasfreudig.github.io/wurfzabel/', ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const keep=()=>store.set('match',M), other=()=>M.role==='a'?'b':'a', view=(b,by=M.role)=>by==='a'?b.slice():BG.flip(b), near=()=>Date.now()-seen<25000;
const topic=x=>`jf-backgammon/1/${M.code}/${x}`, cast=(x,o)=>links.forEach(l=>l.send(topic(x),JSON.stringify(o),x!=='l'));
const hello=()=>{if(M&&!document.hidden)cast('l',{by:M.role,n:M.s?M.s.n:0})};
const card=()=>{if(M&&(M.role==='a'||M.s))cast(M.role,{id:cfg.id,name:cfg.name||'',pk:M.pk||''})}; // kept by the relay, so it also tells the host that someone joined
function connect(){
  if(!M||links.length)return;const code=M.code;makeKey();
  links=RELAYS.map(u=>{const l=relay(u,['s','l','a','b','q','x','y'].map(topic),(t,p)=>{if(M&&M.code===code){hear(t.slice(-1),p,l);ping()}},
    ()=>{hello();if(fresh===code&&!l.told&&M&&M.code===code){l.told=true;l.send(topic('s'),JSON.stringify(M.s),true)} // a brand-new room: nothing newer can be on the relay, so do not wait
      card();sendChat();setTimeout(()=>{if(M&&M.code===code&&M.s&&(l.n||0)<M.s.n)l.send(topic('s'),JSON.stringify(M.s),true)},1500)});return l});
}
function disconnect(){links.forEach(l=>l.stop());links=[];seen=0}
// Tells the other phone that this one left. Remembered until it is sent, in case there is no connection right now.
function farewell(){
  const b=store.get('bye',null);if(b)mail(`${b.code}/q`,{by:b.role,n:b.n},()=>{const now=store.get('bye',null);if(now&&now.code===b.code)store.set('bye',null)});
}
// Leaves one message on the relays, where it is kept, using connections of its own.
function mail(to,o,sent){
  const t='jf-backgammon/1/'+to,ls=RELAYS.map(u=>{const l=relay(u,[t],()=>{},()=>{l.send(t,JSON.stringify(o),true);setTimeout(sent||(()=>{}),500)});return l});
  setTimeout(()=>ls.forEach(l=>l.stop()),60000);
}
// This player's finished friend games. A job in the GitHub repository collects them into records.csv.
const report=()=>{const l=store.get('log',[]);if(l.length)mail('records/'+cfg.id,{name:cfg.name||'',games:l})};
function tally(won,how){ // how: 1, 2 or 3 points, or 0 for giving up
  const t=M.them;if(!t)return;M.k=(M.k||0)+1;
  store.set('log',[...store.get('log',[]),{g:M.code+'-'+M.k,d:new Date().toISOString().slice(0,10),vs:t.id,name:t.name,won,how}].slice(-60));setTimeout(report,1500);
  const k='#'+t.id,p=pals[k]||['',0,0];pals[k]=[t.name||p[0],p[1]+(won?1:0),p[2]+(won?0:1)];store.set('pals',pals)}
const running=()=>M.s&&M.s.last&&!M.s.over; // at least one move made, nobody has won yet
const isDie=n=>Number.isInteger(n)&&n>0&&n<7, isBoard=b=>Array.isArray(b)&&b.length===26&&b.every(Number.isInteger)&&BG.count(b)<=15&&BG.count(BG.flip(b))<=15;
// Anyone can write to a public relay, so nothing is believed before it checks out, down to the move being legal.
function valid(s){
  const side=x=>x==='a'||x==='b';
  if(!s||!Number.isInteger(s.n)||s.n<1||!side(s.by)||!side(s.turn)||!(s.over===null||side(s.over))||!isBoard(s.b)||!Array.isArray(s.open)||s.open.length!==2||!s.open.every(isDie)||s.open[0]===s.open[1]
    ||!Array.isArray(s.score)||s.score.length!==2||!s.score.every(n=>Number.isInteger(n)&&n>=0&&n<1e4))return false;
  const m=s.last;if(m===null)return s.b.join()===BG.START().join()&&s.turn===(s.open[0]>s.open[1]?'a':'b');
  if(!m||m.by!==s.by||s.turn===s.by||!isBoard(m.b0)||!Array.isArray(m.dice)||m.dice.length!==2||!m.dice.every(isDie)||!Array.isArray(m.path)||m.path.length>4)return false;
  const from=view(m.b0,s.by),end=view(s.b,s.by).join();let c=from;
  for(const q of m.path){if(!Array.isArray(q)||!Number.isInteger(q[0])||q[0]<1||q[0]>25||!m.dice.includes(q[1])||!(c=BG.step(c,q[0],q[1])))return false}
  return c.join()===end&&BG.plays(from,...m.dice).some(p=>p.b.join()===end)&&(s.over===s.by)===BG.won(c);}
function hear(kind,text,l){
  let o;if(M.gone||!text||text.length>(kind==='x'||kind==='y'?60000:3000))return;try{o=JSON.parse(text)}catch(e){return}
  if(kind==='s'){
    if(!valid(o))return;l.n=o.n;const old=M.s;
    if(old&&o.n<old.n)return l.send(topic('s'),JSON.stringify(old),true);
    if(old&&o.n===old.n){if(o.by===old.by||M.role==='a')return} // both tapped Play again: the one from 'a' counts
    else if(old&&o.n===old.n+1&&o.last&&(o.last.b0.join()!==old.b.join()||o.by!==old.turn))return;
    if(o.by==='b')M.on=true;M.s=o;if(!old)card();keep();
    if(o.over===other()&&o.by!==M.role&&!(old&&old.n===o.n))tally(false,Math.min(3,Math.max(1,old?o.score[0]+o.score[1]-old.score[0]-old.score[1]:1)));
    if(settle())return;
    if($('home').classList.contains('on')&&sheet!=='friend')home();
    if(($('game').classList.contains('on')&&g&&g.net)||(sheet==='friend'&&!joinCode))openMatch();
  }else if(kind===(M.role==='a'?'y':'x')){mailbox=o;readChat(o)}
  else if(kind==='q'){
    if(!o||(o.by!=='a'&&o.by!=='b')||!Number.isInteger(o.n))return;const code=M.code;M.quit=o;
    if(!settle())setTimeout(()=>{if(M&&M.code===code&&settle(true))ping()},4000);
  }else if(kind===other()){
    if(!o||typeof o.id!=='string'||!/^p[a-z0-9]{6,20}$/.test(o.id)||typeof o.name!=='string')return;
    const pk=typeof o.pk==='string'&&/^[A-Za-z0-9+/=]{88}$/.test(o.pk)?o.pk:'',met=M.them&&M.them.pk===pk;
    M.them={id:o.id,name:o.name.trim().slice(0,16),pk};keep();if(!met){sendChat();if(mailbox)readChat(mailbox);if(sheet==='chat')fillSheet()}
    if(kind==='b')joined();if(g&&g.net&&$('game').classList.contains('on'))side();else if($('home').classList.contains('on')&&!sheet)home();
  }
  else if(kind==='l'&&o&&o.by===other()){
    const fresh=!near();seen=Date.now();if(fresh)hello();
    joined();
    if(M.s&&Number.isInteger(o.n)&&o.n<M.s.n)cast('s',M.s);
    if(!g||!g.net||!$('game').classList.contains('on'))return;
    if(Array.isArray(o.dice)&&o.dice.length===2&&o.dice.every(isDie)&&o.n===M.s.n&&g.phase==='bot'&&!g.dice){ // their dice, as they roll them
      const me=run;g.dice=o.dice;rolling=true;draw();live=throwDice(o.dice.map((n,i)=>({n,x:DX(0,2,i),mine:0}))).then(()=>{if(me===run){rolling=false;draw()}})}
    side();
  }}
// The other player left. Their last move may still be on its way, so wait for it (or give up waiting with force).
function settle(force){
  if(!M.quit||M.gone||(!force&&(M.s?M.s.n:0)<M.quit.n))return false;
  M.gone=M.quit.by;M.forfeit=M.gone!==M.role&&!!running();if(M.forfeit)tally(true,0);keep();disconnect();
  if(($('game').classList.contains('on')&&g&&g.net)||sheet==='friend')openMatch();else if($('home').classList.contains('on'))home();
  return true;
}
const goneText=()=>M.forfeit?pal()+_(' gave up',' hat aufgegeben'):M.gone===M.role?_('This match has ended','Diese Partie ist beendet'):M.role==='a'||(M.s&&M.s.over)?pal()+_(' has left',' ist gegangen'):_('The room was closed','Der Raum ist geschlossen');
// The room fills up: start right away, unless the host is busy with something else. Then ping() tells them.
function joined(){if(M.role!=='a'||M.on)return;M.on=true;keep();if($('home').classList.contains('on')&&(!sheet||sheet==='friend'))openMatch()}
function ping(){
  const on=e=>$(e).classList.contains('on'),s=M&&M.on&&M.s,show=s&&(M.gone||s.n!==hush&&(!s.last||s.turn===M.role)&&!s.over)&&!on('home')&&!(on('game')&&g&&g.net);
  $('ping').hidden=!show;if(show)set('pingt',M.gone?goneText():s.last?pal()+_(' moved. Your turn!',' hat gezogen. Du bist dran!'):pal()+_(' is here!',' ist da!'));
}
const newState=(n,score)=>{let o;do o=[die(),die()];while(o[0]===o[1]);return {n,by:M.role,open:o,turn:o[0]>o[1]?'a':'b',b:BG.START(),last:null,score,over:null}};
function post(s){M.s=s;keep();cast('s',s)}
function sendMove(won){
  const all=BG.count(BG.flip(g.b))===15,far=BG.flip(g.b).slice(19).some(n=>n>0),score=M.s.score.slice();if(won)score[M.role==='a'?0:1]+=all?far?3:2:1;
  if(won)tally(true,all?far?3:2:1);
  post({n:M.s.n+1,by:M.role,open:M.s.open,turn:other(),b:view(g.b),last:{by:M.role,dice:g.dice,path:g.hist.map(h=>h.s),b0:view(g.start)},score,over:won?M.role:null});
  if(won)return;g.phase='bot';g.turn='bot';g.dice=null;g.left=[];g.hist=[];save();draw();
}
function rematch(){post(newState(M.s.n+1,M.s.score));openMatch()}
function host(){disconnect();M={role:'a',on:false,code:Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>ABC[n%ABC.length]).join('')};M.s=newState(1,[0,0]);fresh=M.code;keep();connect();fillSheet()}
function join(){
  const c=$('code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==6)return $('jmsg').textContent=_('The code has 6 characters.','Der Code hat 6 Zeichen.');
  joinCode='';if(M&&M.code===c)return openMatch();if(M)goodbye();M={role:'b',on:true,code:c,s:null};keep();connect();fillSheet();
}
function goodbye(){
  if(!M.gone&&M.s){if(running())tally(false,0);store.set('bye',{code:M.code,role:M.role,n:M.s.n});farewell()}
  dropMatch();
}
function dropMatch(){disconnect();mailbox=null;$('toast').hidden=true;M=null;store.set('match',null);store.set('netg',null);if(g&&g.net){run++;g=null}}
function leave(){const inGame=$('game').classList.contains('on')&&g&&g.net;goodbye();sheet='';history.go(inGame?-2:-1);setTimeout(home,80)}
// The end screen after the other player left; going home from there clears the match away.
function ended(){
  $('toast').hidden=true;
  run++;sel=pick=0;busy=rolling=skip=false;drag=null;arrow=[];live=null;$('throw').innerHTML='';M.seen=true;keep();$('ping').hidden=true;
  if(!M.s){dropMatch();return go('')}
  g={net:true,end:true,b:view(M.s.b),turn:'me',phase:'over',dice:null,left:[],hist:[],wp:.5};
  say(goneText()+(M.forfeit?`<small>${_('You win!','Du gewinnst!')}</small>`:''));go('#game');draw(true);if(M.forfeit)confetti();
}
// Shows the match as it stands. A move the friend made while this phone was away is played out first.
const toGame=()=>{if(!$('game').classList.contains('on')||sheet==='friend')go('#game')}; // leaves an open chat alone when the friend moves
async function openMatch(){
  if(M.gone)return ended();
  if(!M.s||!M.on)return openSheet('friend');
  hush=M.s.n;$('ping').hidden=true;
  const s=M.s,sv=store.get('netg',null),me=++run,shown=g&&g.net&&g.dice?g.dice.join():'';if(live){await live;live=null;if(me!==run)return}
  sel=pick=0;busy=rolling=skip=false;drag=null;arrow=[];cache={};cap='';$('throw').innerHTML='';
  const note=g&&g.net&&s.last?g.note:null, mine=s.turn===M.role;
  if(sv&&sv.code===M.code&&sv.n===s.n&&!(sv.g.phase==='bot'&&(mine||s.over))){g=sv.g;toGame();if(g.phase==='move')sel=g.b[25]&&movable().has(25)?25:0;draw(true);return}
  g={net:true,b:view(s.b),turn:mine?'me':'bot',phase:'bot',dice:null,left:[],hist:[],wp:.5,note};toGame();
  if(!s.last)return opening(M.role==='a'?s.open:[s.open[1],s.open[0]]);
  if(s.by!==M.role){const d=s.last.dice;g.turn='bot';g.b=view(s.last.b0);return botTurn(d,shown===d.join(),{path:s.last.path})}
  if(s.over)return finish2();
  save();draw(true);
}
function finish2(){g.phase='over';say(_('You won!','Gewonnen!'));draw(true)}
setInterval(()=>{hello();ping();if(g&&g.net&&$('game').classList.contains('on'))side()},9000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)links.forEach(l=>l.wake())});
/* chat: messages live in M.chat as {k, by, t, r}: order number, sender, text, read. Each side keeps its own list on the relays.
   The relays are public, so the lists are encrypted with a key that the two phones agree on (ECDH) and that is never sent. */
let mailbox=null,secret={},hideToast=0;
const S=self.crypto&&crypto.subtle,EC={name:'ECDH',namedCurve:'P-256'},b64=u=>btoa(Array.from(new Uint8Array(u),c=>String.fromCharCode(c)).join('')),un64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function makeKey(){
  const m=M;if(!S||m.key)return;const p=await S.generateKey(EC,true,['deriveKey']),key=await S.exportKey('jwk',p.privateKey),pk=b64(await S.exportKey('raw',p.publicKey));
  if(M!==m||m.key)return;m.key=key;m.pk=pk;keep();card();if(sheet==='chat')fillSheet();
}
async function chatKey(){
  const m=M,pk=m&&m.them&&m.them.pk;if(!S||!pk||!m.key)return null;if(secret.id===pk+m.pk)return secret.k;
  const k=await S.deriveKey({name:'ECDH',public:await S.importKey('raw',un64(pk),EC,false,[])},await S.importKey('jwk',m.key,EC,false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  secret={id:pk+m.pk,k};return k;
}
async function sendChat(){
  const m=M,l=((m&&m.chat)||[]).filter(c=>c.by===m.role).slice(-40).map(c=>[c.k,c.t]);if(!l.length)return;
  const k=await chatKey();if(!k||M!==m)return;const iv=crypto.getRandomValues(new Uint8Array(12)),d=await S.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(l)));
  if(M===m)cast(m.role==='a'?'x':'y',{iv:b64(iv),d:b64(d)});
}
async function readChat(o){
  const m=M;let l;try{const k=await chatKey();if(!k)return;l=JSON.parse(new TextDecoder().decode(await S.decrypt({name:'AES-GCM',iv:un64(o.iv)},k,un64(o.d))))}catch(e){return} // not from the friend, or damaged
  if(M!==m||m.gone||!Array.isArray(l))return;const by=other(),c=m.chat=m.chat||[],n=c.length;
  for(const q of l.slice(-40))if(Array.isArray(q)&&Number.isInteger(q[0])&&q[0]>0&&q[0]<1e6&&typeof q[1]==='string'&&q[1]&&!c.some(x=>x.by===by&&x.k===q[0]))c.push({k:q[0],by,t:q[1].slice(0,300),r:sheet==='chat'});
  if(c.length===n)return;const last=c.at(-1);c.sort((a,b)=>a.k-b.k||(a.by<b.by?-1:1));keep();
  if(sheet==='chat')return showLog();
  $('toast').innerHTML=`<b>${pal()}:</b> ${esc(last.t)}`;$('toast').hidden=false;clearTimeout(hideToast);hideToast=setTimeout(()=>{$('toast').hidden=true},7000);badge();
}
const unread=()=>((M&&M.chat)||[]).filter(c=>c.by!==M.role&&!c.r).length;
function badge(){const n=unread(),on=!!(g&&g.net&&!g.end&&M&&M.on);$('talk').hidden=!on;document.querySelectorAll('.new').forEach(e=>{e.textContent=n||'';e.hidden=!n})}
function openChat(){if(M&&!M.gone)openSheet('chat')}
function showLog(){
  const c=M.chat||[];c.forEach(x=>x.r=true);keep();badge();$('toast').hidden=true;const e=$('log');if(!e)return;
  e.innerHTML=c.length?c.map(x=>`<p class="${x.by===M.role?'mine':''}">${esc(x.t)}</p>`).join(''):`<p class="none">${_('No messages yet. Say hello!','Noch keine Nachrichten. Sag hallo!')}</p>`;e.scrollTop=e.scrollHeight;
}
function talk(){
  const e=$('line'),t=e.value.trim().slice(0,300);e.focus();if(!t||!M||M.gone)return;const c=M.chat=M.chat||[];
  c.push({k:1+Math.max(0,...c.map(x=>x.k)),by:M.role,t,r:true});e.value='';showLog();sendChat();
}
const chatSheet=()=>`<h2>${_('Chat with ','Chat mit ')+pal()}</h2>${!S||(M.them&&!M.them.pk)?`<p>${_('Chat works once you both have the newest version.','Der Chat geht, sobald ihr beide die neueste Version habt.')}</p>`:!M.them?`<p>${_('Connecting…','Verbinde…')}</p>`
  :`<div id="log" role="log" aria-live="polite"></div><form class="two" style="margin-top:12px" onsubmit="talk();return false"><input class="field" id="line" maxlength="300" autocomplete="off" enterkeyhint="send" aria-label="${_('Message','Nachricht')}" placeholder="${_('Message','Nachricht')}"><button class="tool" style="background:var(--you)" aria-label="${_('Send','Senden')}"><svg width="24" height="24"><path d="M12 20V5M5.5 11.500 12 5l6.500 6.500"/></svg></button></form>`}`;
const BUBBLE='<svg width="24" height="24"><path d="M4 5h16v11h-9l-4.500 4v-4H4z"/></svg><i class="new" hidden></i>';
const invite=()=>_('Play backgammon with me: ','Spiel Backgammon mit mir: ')+`${WEB}#join-${M.code}`;
async function copyLink(b){let ok=false;try{await navigator.clipboard.writeText(invite());ok=true}catch(e){const t=document.createElement('textarea');t.value=invite();document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(e){}t.remove()}b.textContent=ok?_('Copied','Kopiert'):_('Type the code instead','Bitte Code eintippen')}
const nameField=()=>`<label for="me">${_('Your name','Dein Name')}</label><input class="field" id="me" maxlength="16" autocomplete="nickname" spellcheck="false" placeholder="${_('Nickname, publicly visible','Spitzname, öffentlich sichtbar')}" value="${esc(cfg.name||'')}" oninput="cfg.name=this.value.trim();store.set('cfg',cfg)" onchange="card()">`;
const record=()=>{const l=Object.values(pals);return l.length?`<div class="opt" style="display:block"><b>${_('Games so far','Bisherige Partien')}</b>${l.sort((a,b)=>b[1]+b[2]-a[1]-a[2]).slice(0,5).map(p=>`<p class="tab"><span>${_('You','Du')} : ${esc(p[0])||_('Friend','Gegenüber')}</span><span>${+p[1]} : ${+p[2]}</span></p>`).join('')}</div>`:''};
// Everyone's results, from the table in the repository.
async function ranking(){
  try{
    const t=await (await fetch('https://raw.githubusercontent.com/jonasfreudig/wurfzabel/main/records.csv')).text(),p={};
    for(const l of t.trim().split('\n').slice(1)){const [,,wi,w,li,o]=l.split(',');for(const [id,n,k] of [[wi,w,0],[li,o,1]]){const q=p['#'+id]??=[n,0,0];q[0]=n;q[k+1]++}}
    const l=Object.values(p).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).slice(0,10);if(!l.length||!$('top'))return;
    $('top').innerHTML=`<div class="opt" style="display:block"><b>${_('Everyone','Alle zusammen')}</b>${l.map(q=>`<p class="tab"><span>${esc(q[0])||'?'}</span><span>${q[1]} ${_('won','gewonnen')}, ${q[2]} ${_('lost','verloren')}</span></p>`).join('')}</div>`;
  }catch(e){} // offline: the sheet works without it
}
function friendSheet(){
  if(joinCode)return `<h2>${_('Join your friend','Mitspielen')}</h2><p>${M?_('This replaces the friend game you have now.','Das ersetzt deine laufende Partie mit jemand anderem.'):_('Your friend is waiting for you.','Du wirst schon erwartet.')}</p><div class="code">${joinCode}</div><input id="code" type="hidden" value="${joinCode}">${nameField()}<div class="two"><button class="big alt" onclick="joinCode='';shut()">${_('Not now','Nicht jetzt')}</button><button class="big" onclick="join()">${_('Join','Beitreten')}</button></div>`;
  if(!M)return `<h2>${_('Play a friend','Zu zweit spielen')}</h2><p>${_('Each of you plays on your own phone. One starts a game, the other joins with its code.','Jeder spielt am eigenen Handy. Einer startet die Partie, der andere tritt mit dem Code bei.')}</p>
    <div style="margin-top:14px">${nameField()}</div><button class="big" style="margin:14px 0 20px" onclick="host()">${_('Start a game','Partie starten')}</button><label for="code">${_('Got a code?','Hast du einen Code?')}</label><div class="two" style="margin-top:6px"><input id="code" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="big alt" onclick="join()">${_('Join','Beitreten')}</button></div><p id="jmsg" aria-live="polite"></p>${record()}<div id="top"></div>`;
  if(!M.s)return `<h2>${_('Looking for the game','Partie wird gesucht')}</h2><div class="code">${M.code}</div><p>${_('It opens as soon as it is found. If this takes long, check the code and ask your friend to open the app.','Sie öffnet sich, sobald sie gefunden ist. Dauert es lange, prüf den Code und lass die andere Person die App öffnen.')}</p><div class="two"><button class="big alt" onclick="leave()">${_('Stop looking','Suche beenden')}</button></div>`;
  if(!M.on)return `<h2>${_('Invite your friend','Einladen')}</h2><p>${_('Send the link, or read out the code. Your room stays open, so you can play solo until someone joins. We will let you know.','Schick den Link oder sag den Code durch. Dein Raum bleibt offen: Du kannst solange solo spielen und bekommst Bescheid, sobald jemand beitritt.')}</p><div class="code">${M.code}</div>
    <div class="two">${navigator.share?`<button class="big" onclick="navigator.share({text:invite()}).catch(()=>{})">${_('Share','Teilen')}</button>`:`<a class="big" href="https://wa.me/?text=${encodeURIComponent(invite())}" target="_blank" rel="noopener">WhatsApp</a>`}<button class="big alt" onclick="copyLink(this)">${_('Copy link','Link kopieren')}</button></div><div class="two" style="margin-top:10px"><button class="big alt" onclick="leave()">${_('Close room','Raum schließen')}</button><button class="big alt" onclick="shut()">${_('Play solo','Solo spielen')}</button></div>`;
  return `<h2>${_('Leave this match?','Partie verlassen?')}</h2><p>${running()?_('That counts as giving up: ','Das zählt als Aufgabe: ')+pal()+_(' wins this game.',' gewinnt diese Partie.'):pal()+_(' will be told that you left.',' erfährt, dass du gegangen bist.')}</p>${record()}<div class="two"><button class="big alt" onclick="leave()">${running()?_('Give up','Aufgeben'):_('Leave','Verlassen')}</button><button class="big" onclick="shut()">${_('Keep playing','Weiterspielen')}</button></div>`;}

/* ---------- screens ---------- */
const go=h=>{if(location.hash!==h)location.hash=h;else route()};
const backBtn=()=>`<button class="icon" onclick="history.back()" aria-label="${_('Back','Zurück')}"><svg width="24" height="24"><path d="M15 5l-7 7 7 7"/></svg></button>`;
function route(){
  const j=/^#join-([A-Za-z0-9]{6})$/.exec(location.hash);if(j){joinCode=j[1].toUpperCase();history.replaceState(null,'','#');if(M&&M.code===joinCode){joinCode='';route();return openMatch()}route();return openSheet('friend')}
  // a trailing /s means the sheet is open, so the phone's back button closes it
  const [h,s]=location.hash.slice(1).split('/'),id=h.startsWith('tip-')?'tip':['game','tips'].includes(h)?h:'home';
  if((id==='game'&&!g)||(s&&!sheet))return location.replace('#');
  $('sheet').classList.toggle('open',!!s);if(!s)sheet='';
  if($(id).classList.contains('on')&&id!=='tip'&&id!=='home')return;
  if(id!=='game'){run++;auto=false}
  document.querySelectorAll('.screen').forEach(e=>e.classList.toggle('on',e.id===id));
  if(id==='home'&&!s)home();
  if(id==='tips')$('tips').innerHTML=`<div class="wrap"><div class="top">${backBtn()}</div><h1>${_('Learn','Lernen')}</h1>${_(LESSONS,LESSONS_DE).map((l,i)=>`<button class="row" onclick="go('#tip-${i}')"><span><b>${l.t}</b>${l.s}</span></button>`).join('')}</div>`;
  if(id==='tip'){const i=+h.slice(4),l=LESSONS[i];if(!l)return go('#tips');
    $('tip').innerHTML=`<div class="wrap art"><div class="top">${backBtn()}</div><h1>${words(i).t}</h1>${l.pos?still(lesson(i).b,l.show||[]):''}${words(i).h}${l.dice?`<button class="big" onclick="start(3,${i})">${_('Try it with','Probier es mit')} ${l.dice.join('-')}</button>`:''}${LESSONS[i+1]?`<button class="big alt" onclick="location.replace('#tip-${i+1}')">${_('Next:','Weiter:')} ${words(i+1).t}</button>`:''}</div>`;$('tip').scrollTop=0}
}
const words=i=>_(LESSONS,LESSONS_DE)[i];
const lesson=i=>{const l=LESSONS[i],b=Array(26).fill(0);for(const k in l.pos)b[k]=l.pos[k];return {b,dice:l.dice}};
function home(){
  if(M&&M.gone&&M.seen)dropMatch();
  const s=store.get('game',null);
  $('home').innerHTML=`<div class="wrap"><button id="lang" lang="${_('de','en')}" onclick="setLang(_('de','en'))">${_('Deutsch','English')}</button><h1 aria-label="Wurfzabel">${INITIAL}<span aria-hidden="true">urfzabel</span></h1>
  <div class="foes">${L.map((l,i)=>`<button class="foe" onclick="start(${i})" aria-label="${_('New game against','Neue Partie gegen')} ${lvl(i).join('. ')}">${PLANTS[i]}<b>${lvl(i)[0]}</b><small>${stats[i][0]+stats[i][1]?`${stats[i][0]} : ${stats[i][1]}`:''}</small></button>`).join('')}</div>
  <div>${M&&M.on&&M.s?`<div class="links" style="margin:0 0 10px"><button class="big" onclick="openMatch()">${M.gone?goneText():M.s.turn===M.role&&!M.s.over?_('Your turn against ','Du bist dran gegen ')+pal():_('Match with ','Partie mit ')+pal()}</button>${M.gone?'':`<button class="tool" aria-label="Chat" onclick="openChat()">${BUBBLE}</button>`}<button class="tool" aria-label="${_('Leave the match','Partie verlassen')}" onclick="joinCode='';openSheet('friend')"><svg width="24" height="24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`:''}
  ${s?`<button class="big ${M&&M.on&&M.s?'alt':''}" onclick="resume()">${_('Continue against','Weiter gegen')} ${lvl(s.level)[0]}</button>`:''}
  ${M&&M.on&&M.s?'':`<button class="big alt" style="margin-top:10px" onclick="joinCode='';openSheet('friend')">${M?M.role==='a'?_('Your room is open','Dein Raum ist offen'):_('Looking for the game','Partie wird gesucht'):_('Play a friend','Zu zweit spielen')}</button>`}
  <div class="links"><button class="big alt" onclick="go('#tips')">${_('Learn','Lernen')}</button><button class="big alt" onclick="openSheet('settings')">${_('Settings','Einstellungen')}</button></div></div></div>`;
  badge();
}
function resume(){g=store.get('game',null);if(!g)return home();sel=pick=0;busy=rolling=skip=false;drag=null;arrow=[];cache={};cap='';$('throw').innerHTML='';const p=g.phase;
  go('#game');if(p==='bot')botTurn(g.dice);
  else{if(p==='move')sel=g.b[25]&&movable().has(25)?25:0;if(p==='review')act.redo();draw(true)}}

/* ---------- sheet: everything that is not the game itself ---------- */
let sheet='';
const shut=f=>{history.back();if(f)setTimeout(act[f],60)};
function openSheet(k){sheet=k;fillSheet();if(k==='friend')ranking();go(location.hash.split('/')[0]+'/s')}
const flip=k=>{cfg[k]=!cfg[k];store.set('cfg',cfg);fillSheet();if(g&&$('game').classList.contains('on'))draw()};
function setLang(k){
  cfg.lang=k;store.set('cfg',cfg);cap='';document.documentElement.lang=k;
  document.querySelector('#bbar [data-f=home]').setAttribute('aria-label',_('Back','Zurück'));document.querySelector('#bbar [data-f=menu]').setAttribute('aria-label',_('Settings','Einstellungen'));
  document.querySelector('#mbar .nm').textContent=_('You','Du');
  fit();if(sheet)fillSheet();if($('home').classList.contains('on'))home();
}
function fillSheet(){
  $('sheet').firstChild.classList.toggle('chat',sheet==='chat');
  if(sheet==='chat'){$('sheet').firstChild.innerHTML=M?chatSheet():'';if(M)showLog();if($('log'))new ResizeObserver(e=>{e[0].target.scrollTop=1e6}).observe($('log'));return} // the keyboard squeezes the list: keep the newest message in view
  const opt=(k,t,d)=>`<button class="opt" role="switch" aria-checked="${cfg[k]}" onclick="flip('${k}')"><span><b>${t}</b>${d}</span><i class="sw"></i></button>`,n=g&&g.note;
  const seg=(title,items,now,run)=>`<div class="opt" style="display:block"><b>${title}</b><div class="seg" role="radiogroup" aria-label="${title}">${items.map(([k,t])=>`<button role="radio" aria-checked="${now===k}" onclick="${run.replace('$',k)}">${t}</button>`).join('')}</div></div>`;
  $('sheet').firstChild.innerHTML=sheet==='friend'?friendSheet():sheet==='note'&&n?`<h2>${n.word}</h2><p>${n.text}</p>${still(n.start,n.segs)}<p>${_('Your chance to win after your move:','Deine Gewinnchance nach dem Zug:')} ${Math.round(n.wp*100)}%</p>
    <div class="two">${g.phase==='over'||g.net?'':`<button class="big alt" onclick="shut('redo')">${n.best?_('Take it back','Zurücknehmen'):_('Try again','Nochmal')}</button>`}<button class="big" onclick="shut(${g.phase==='review'?"'cont'":''})">${_('Play on','Weiter')}</button></div>`
  :`<h2>${_('Settings','Einstellungen')}</h2>${g&&g.net&&!g.end&&$('game').classList.contains('on')?`<button class="big alt" onclick="sheet='friend';fillSheet()">${_('Leave this match','Partie verlassen')}</button>`:''}${opt('arrows',_('Arrows','Pfeile'),_('Draw moves and hints as arrows. When off, small marks show them.','Züge und Tipps als Pfeile zeigen. Sonst zeigen kleine Markierungen sie an.'))}${opt('coach',_('Move rating','Zugbewertung'),_('A small label after each move. Tap it to see why.','Ein kleines Etikett nach jedem Zug. Antippen zeigt, warum.'))}
    ${seg(_('Animation speed','Tempo der Animationen'),[['Slow',_('Slow','Langsam')],['Normal','Normal'],['Fast',_('Fast','Schnell')]],cfg.speed,"cfg.speed='$';store.set('cfg',cfg);fillSheet()")}${seg(_('Language','Sprache'),[['de','Deutsch'],['en','English']],cfg.lang,"setLang('$')")}<div class="opt" style="display:block">${nameField()}</div>
    ${/iP(hone|ad)/.test(navigator.userAgent)&&!navigator.standalone?`<p style="margin-bottom:16px">${_('<b>Put it on your Home Screen:</b> in Safari, tap Share, then Add to Home Screen.','<b>Auf den Home-Bildschirm:</b> in Safari auf Teilen tippen, dann auf Zum Home-Bildschirm.')}</p>`:''}<button class="big" onclick="shut()">${_('Close','Schließen')}</button>`;
}
$('sheet').onclick=e=>{if(e.target===$('sheet'))shut()};
window.onhashchange=()=>{route();ping()};window.onresize=fit;
{const s=atob(NET),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);BG.load(new Float32Array(u.buffer))}
if(location.protocol.startsWith('http')){document.documentElement.classList.add('web');if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})}
$('talk').innerHTML=BUBBLE;
// iPhones slide the keyboard over the page: lift the sheet above it
if(self.visualViewport){const v=visualViewport;v.onresize=v.onscroll=()=>{$('sheet').style.bottom=Math.max(0,innerHeight-v.height-v.offsetTop)+'px'}}
setLang(cfg.lang);route();connect();farewell();report();
