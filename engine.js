// Board = 26 ints seen by the player on roll, who moves 24 -> 1. Own bar = 25, opponent's bar = 0, opponent's counts negative.
(function (root) {
const START = () => { const b = new Array(26).fill(0); b[24]=2;b[13]=5;b[8]=3;b[6]=5;b[1]=-2;b[12]=-5;b[17]=-3;b[19]=-5; return b; };
const flip = b => { const r = new Array(26); for (let i=0;i<26;i++) r[i] = -b[25-i] || 0; return r; };
const count = b => { let s=0; for (let i=1;i<26;i++) if (b[i]>0) s+=b[i]; return s; };
const pips = b => { let s=0; for (let i=1;i<26;i++) if (b[i]>0) s+=b[i]*i; return s; };

function step(b, f, d) {
  if (b[f]<=0 || (b[25]>0 && f!==25)) return null;
  const t = f-d; let o;
  if (t<=0) {
    for (let i=7;i<26;i++) if (b[i]>0) return null;
    if (t<0) for (let i=f+1;i<7;i++) if (b[i]>0) return null;
    o = b.slice(); o[f]--; return o;
  }
  if (b[t]<-1) return null;
  o = b.slice(); o[f]--;
  if (b[t]===-1) { o[t]=1; o[0]--; } else o[t]++;
  return o;
}
// All legal plays as {b: resulting board, path: [[from, die], ...]}, one per distinct result.
function plays(b, d1, d2) {
  const start = [{b, path:[]}];
  const extend = (list, d) => { const m = new Map(); for (const p of list) for (let f=25;f>0;f--) { const o = step(p.b,f,d); if (o) { const k=o.join(); if (!m.has(k)) m.set(k,{b:o,path:[...p.path,[f,d]]}); } } return [...m.values()]; };
  if (d1===d2) { let cur=start; for (let k=0;k<4;k++) { const n=extend(cur,d1); if (!n.length) break; cur=n; } return cur; }
  const hi=Math.max(d1,d2), lo=Math.min(d1,d2);
  const a=extend(start,hi), c=extend(start,lo), m=new Map();
  for (const p of [...extend(a,lo), ...extend(c,hi)]) { const k=p.b.join(); if (!m.has(k)) m.set(k,p); }
  return m.size ? [...m.values()] : a.length ? a : c.length ? c : start;
}
function depth(b, dice) {
  let best=0;
  for (const d of new Set(dice)) for (let f=25;f>0;f--) {
    const o=step(b,f,d); if (!o) continue;
    const rest=dice.slice(); rest.splice(rest.indexOf(d),1);
    best=Math.max(best, 1+(rest.length?depth(o,rest):0));
    if (best===dice.length) return best;
  }
  return best;
}
// Single-checker steps allowed now, honouring "use both dice if you can, otherwise the larger".
function legalSteps(b, dice) {
  const max=depth(b,dice), out=[];
  if (!max) return out;
  for (const d of new Set(dice)) for (let f=25;f>0;f--) {
    const o=step(b,f,d); if (!o) continue;
    const rest=dice.slice(); rest.splice(rest.indexOf(d),1);
    if (1+(rest.length?depth(o,rest):0)===max) out.push({from:f,to:Math.max(0,f-d),die:d,b:o});
  }
  if (max===1 && dice.length===2 && dice[0]!==dice[1]) { const hi=Math.max(...dice); if (out.some(s=>s.die===hi)) return out.filter(s=>s.die===hi); }
  return out;
}

const NI=199, NO=3; let H=0, W1, B1, W2, B2;
function load(f32) { H=Math.round((f32.length-NO)/(NI+1+NO)); let o=0; const take=n=>f32.subarray(o,o+=n); W1=take(NI*H); B1=take(H); W2=take(NO*H); B2=take(NO); }
// [win, win gammon, lose gammon] for the player on roll, before rolling.
function evaluate(b) {
  let theirs=0; for (let i=0;i<25;i++) if (b[i]<0) theirs-=b[i];
  if (!theirs) return [0,0,count(b)===15?1:0];
  const z=Float32Array.from(B1), add=(k,v)=>{ const w=k*H; for (let j=0;j<H;j++) z[j]+=v*W1[w+j]; };
  const back=[0,0];
  for (let s=0;s<2;s++) {
    const o=s*98; let on=0,pip=0;
    for (let i=1;i<26;i++) {
      const c=s?-b[25-i]:b[i]; if (c<=0) continue;
      on+=c; pip+=c*i; back[s]=i;
      if (i===25) { add(o+96,c/2); continue; }
      const q=o+(i-1)*4;
      if (c===1) add(q,1); else { add(q+1,1); if (c>2) add(q+2,1); if (c>3) add(q+3,(c-3)/2); }
    }
    if (on<15) add(o+97,(15-on)/15);
    add(196+s,pip/167);
  }
  if (back[0]+back[1]>25) add(198,1);
  for (let j=0;j<H;j++) z[j]=1/(1+Math.exp(-z[j]));
  const y=[0,0,0];
  for (let k=0;k<NO;k++) { let s=B2[k]; for (let j=0;j<H;j++) s+=W2[k*H+j]*z[j]; y[k]=1/(1+Math.exp(-s)); }
  // A side that has borne off can no longer be gammoned.
  if (theirs<15) y[1]=0; if (count(b)<15) y[2]=0;
  y[1]=Math.min(y[1],y[0]); y[2]=Math.min(y[2],1-y[0]);
  return y;
}
const equity = y => 2*y[0]-1+y[1]-y[2];
// Value to the mover of a board they leave behind, without lookahead.
const after = b => { const y=evaluate(flip(b)); return [1-y[0],y[2],y[1]]; };
const won = b => count(b)===0;
// Same, averaged over every reply the opponent can roll.
function afterDeep(b) {
  if (won(b)) return after(b);
  const f=flip(b), s=[0,0,0];
  for (let i=1;i<7;i++) for (let j=i;j<7;j++) {
    let best=null, be=-9;
    for (const p of plays(f,i,j)) { const y=after(p.b), e=equity(y); if (e>be) { be=e; best=y; } }
    const w=i===j?1:2; s[0]+=w*(1-best[0]); s[1]+=w*best[2]; s[2]+=w*best[1];
  }
  return s.map(v=>v/36);
}
// Plays sorted best first; the top few are looked at one roll deeper when deep is set.
function rank(b, d1, d2, deep) {
  const l=plays(b,d1,d2); for (const p of l) { p.y=after(p.b); p.e=equity(p.y); }
  l.sort((a,c)=>c.e-a.e);
  if (!deep || l.length<2) return l;
  const top=l.filter((p,i)=>i<8 && p.e>l[0].e-0.25);
  for (const p of top) { p.y=afterDeep(p.b); p.e=equity(p.y); }
  top.sort((a,c)=>c.e-a.e);
  const floor=top[top.length-1].e, rest=l.slice(top.length);
  for (const p of rest) p.e=Math.min(p.e,floor);
  return top.concat(rest);
}
const LEVELS=[
  {name:'Seedling', noise:0.38, text:'Knows the rules and wanders about. Good for your first games.'},
  {name:'Bud', noise:0.2, text:'Plays sensibly but slips up often.'},
  {name:'Blossom', noise:0.05, text:'Solid. Punishes loose blots.'},
  {name:'Meadow', noise:0, deep:true, text:'Plays its best move and looks a roll ahead.'}];
function botPlay(b, d1, d2, level, rnd=Math.random) {
  const L=LEVELS[level], l=rank(b,d1,d2,L.deep);
  if (!L.noise) return l[0];
  let best=l[0], bv=-1e9;
  for (const p of l) { const v=p.e-L.noise*Math.log(-Math.log(rnd()*0.999998+1e-6)); if (v>bv) { bv=v; best=p; } }
  return best;
}
// How many of the 36 rolls hit a blot the mover leaves. Blots in the opponent's home (19-24) lose little, so they are skipped.
function shots(b) {
  const f=flip(b), blots=[]; let n=0;
  for (let i=1;i<19;i++) if (b[i]===1) blots.push(25-i);
  if (blots.length) for (let i=1;i<7;i++) for (let j=i;j<7;j++) if (plays(f,i,j).some(p=>blots.some(k=>p.b[k]>=0))) n+=i===j?1:2;
  return n;
}
const contact = b => { let me=0, them=0; for (let i=1;i<26;i++) { if (b[i]>0) me=i; if (b[25-i]<0) them=i; } return me+them>25; };
// Is the race as good as over? Plays it out many times; 1 = the player on roll always wins, -1 = always loses, 0 = open.
function decided(b, tries=150, rnd=Math.random) {
  if (contact(b)) return 0;
  const d=()=>1+Math.floor(rnd()*6); let res=0;
  for (let k=0;k<tries;k++) {
    let c=b, side=1;
    for (;;) {
      let best=null, bv=1e9;
      for (const p of plays(c,d(),d())) { const v=count(p.b)*100+pips(p.b); if (v<bv) { bv=v; best=p.b; } }
      if (won(best)) break;
      c=flip(best); side=-side;
    }
    if (res && res!==side) return 0;
    res=side;
  }
  return res;
}
const api={decided,START,flip,count,pips,step,plays,legalSteps,load,evaluate,equity,after,afterDeep,rank,botPlay,LEVELS,shots,contact,won};
if (typeof module!=='undefined') module.exports=api; else root.BG=api;
})(this);
