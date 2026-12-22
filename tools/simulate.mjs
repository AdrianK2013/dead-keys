import fs from 'fs';globalThis.window=globalThis;for(const f of['places.js','game.js'])(0,eval)(fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'));
const Q=DK.setup(LANDS,STATES,CITIES);console.log(Q.length,Q.map(q=>q.t+':'+q.list.length).join(' | '));
// know = how many of each list the player can think of; smart = picks the cheapest letters
for(const [nm,know,smart] of [['beginner',.15,0],['okay',.35,0],['okay+smart',.35,1],['expert+smart',.9,1]]){const W=[];const rr=(s=>()=>(s=Math.imul(s,48271)%2147483647,Math.abs(s)/2147483647))(9);
for(let k=0;k<150;k++){const g=new DK.Run(Q,k*31+5);const kn=new Map();while(g.q){const pool=g.q.list.slice(0,g.q.city?30:g.q.any?600:999).filter(e=>{if(!kn.has(e.id))kn.set(e.id,rr()<know);return kn.get(e.id)&&!g.used.has(e.id)&&g.alive(e.n)});
if(!pool.length){if(g.skips-->0){g.deal();continue}break}
const e=smart?pool.sort((a,b)=>DK.uniq(a.n).reduce((s,c)=>s+3.2/g.life[c]*('aeinor'.includes(c)?2:1),0)-DK.uniq(b.n).reduce((s,c)=>s+3.2/g.life[c]*('aeinor'.includes(c)?2:1),0))[0]:pool[rr()*pool.length|0];
const a=g.answer(e.n);if(!a.ok){console.log('BAD',g.q.t,e.n,a);break}g.deal()}W.push(g.named.length)}W.sort((a,b)=>a-b);console.log(nm,'min',W[0],'median',W[75],'max',W[149])}
const g=new DK.Run(Q,4);for(const t of['UK','usa','Kyrgistan','Paris'])console.log(g.q.t,t,JSON.stringify(g.answer(t)).slice(0,160));
const t0=Date.now();new DK.Run(Q,3);console.log('ms',Date.now()-t0);
for(const k of ['ES','DE','IT','PL','RU','IN','GB','US','CN','JP','MX','CA','NL','AU','TR','FR','BR'])console.log(k,CITIES[k].split('|').slice(0,14).map(s=>s.split(',')[0]).join(', '))
