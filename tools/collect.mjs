// Collects finished two-player games from the relays into records.csv. Run by .github/workflows/records.yml.
import fs from 'node:fs';
const {relay,RELAYS}=new Function('self',fs.readFileSync(new URL('../link.js',import.meta.url),'utf8')+';return {relay,RELAYS}')({RELAYS:process.env.RELAYS?.split(',')});
const FILE='records.csv',HEAD='game,date,winner_id,winner,loser_id,loser,result',ID=/^p[a-z0-9]{6,20}$/,HOW=['gave up','normal','gammon','backgammon'];
// Anyone can write to a public relay: check everything, and leave nothing in a name that a spreadsheet or CSV could trip over.
const clean=n=>typeof n==='string'?n.replace(/[^\p{L}\p{N}\p{Extended_Pictographic} ._'-]/gu,'').replace(/^[\s.'_-]+/,'').trim().slice(0,16):'';
export function merge(csv,docs){
  const rows=new Map(csv.trim().split('\n').slice(1).filter(Boolean).map(l=>[l.split(',')[0],l.split(',')])),names={},seen=new Map();
  for(const [id,o] of docs){
    if(!ID.test(id)||!o||!Array.isArray(o.games))continue;if(clean(o.name))names[id]=clean(o.name);
    for(const x of o.games.slice(-60)){
      if(!x||!/^[A-Z0-9]{6}-\d{1,4}$/.test(x.g)||!/^\d{4}-\d\d-\d\d$/.test(x.d)||!ID.test(x.vs)||x.vs===id||typeof x.won!=='boolean'||!HOW[x.how])continue;
      const [w,l]=x.won?[id,x.vs]:[x.vs,id],row=[x.g,x.d,w,x.won?'':clean(x.name),l,x.won?clean(x.name):'',HOW[x.how]],old=seen.get(x.g);
      if(old&&(old===0||old[2]!==w||old[4]!==l))seen.set(x.g,0); // the two phones disagree: leave it out
      else seen.set(x.g,old?[...row.slice(0,3),old[3]||row[3],l,old[5]||row[5],row[6]]:row);
    }}
  for(const [k,row] of seen)if(row&&!rows.has(k)&&rows.size<5000)rows.set(k,row);
  for(const row of rows.values()){row[3]=names[row[2]]||row[3];row[5]=names[row[4]]||row[5]}
  return [HEAD,...[...rows.values()].sort((a,b)=>a[1].localeCompare(b[1])||a[0].localeCompare(b[0])).map(r=>r.join(','))].join('\n')+'\n';}
if(import.meta.url==='file://'+process.argv[1]){
  const docs=new Map();let up=0;
  const links=RELAYS.map(u=>relay(u,['jf-backgammon/1/records/+'],(t,p)=>{if(p.length>12000||docs.size>300)return;try{const id=t.split('/').pop(),o=JSON.parse(p),n=o.games.length,old=docs.get(id);if(!old||n>=old.games.length)docs.set(id,o)}catch{}},()=>{up++;console.log('connected',u)}));
  setTimeout(()=>{links.forEach(l=>l.stop());console.log(`${up} of ${RELAYS.length} relays, ${docs.size} players`);
    if(!up)process.exit(1);const old=fs.existsSync(FILE)?fs.readFileSync(FILE,'utf8'):HEAD+'\n';fs.writeFileSync(FILE,merge(old,docs));process.exit(0)},+process.env.WAIT||20000);
}
