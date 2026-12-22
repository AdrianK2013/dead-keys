// Dead Keys: word lists, prompts and run logic. Drawing lives in index.html.
(function (root) {
  const norm = s => s.replace(/[øØ]/g, 'o').replace(/ł/g, 'l').replace(/Ł/g, 'L').replace(/ß/g, 'ss').replace(/æ/gi, 'ae').replace(/đ/gi, 'd').replace(/ı/g, 'i').normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');
  const canon = s => norm(s).replace(/^the(?=.{4})/, '').replace(/^st(?=(lucia|kitts|vincent|helena|pierre|martin|barth|johns|petersburg|louis|paul|georges))/, 'saint');
  const ALIAS = { US: 'USA,US,America,United States of America', GB: 'UK,Britain,Great Britain', AE: 'UAE,Emirates', CD: 'DRC,Democratic Republic of the Congo,Congo Kinshasa', CG: 'Congo,Congo Brazzaville', CF: 'CAR', CZ: 'Czech Republic', CI: "Cote d'Ivoire", CV: 'Cabo Verde', TL: 'East Timor', SZ: 'Swaziland', MM: 'Burma', TR: 'Turkiye', NL: 'Holland', VA: 'Vatican,Holy See', FM: 'Federated States of Micronesia', KN: 'Saint Kitts', VC: 'Saint Vincent', AG: 'Antigua', TT: 'Trinidad', BA: 'Bosnia', ST: 'Sao Tome', PG: 'PNG', KR: 'Korea,Republic of Korea', NZ: 'NZ', SA: 'KSA', SJ: 'Spitsbergen', PN: 'Pitcairn', FO: 'Faroes', FK: 'Falklands', MP: 'Saipan', TA: 'Tristan', GX: 'Galapagos', IC: 'Canaries', EI: 'Rapa Nui', CC: 'Keeling Islands', WF: 'Wallis', BQ: 'Bonaire', MO: 'Macao', PM: 'Saint Pierre', IM: 'Mann', MK: 'Macedonia', GS: 'South Georgia and the South Sandwich Islands' };
  const CAPS = { US: 'Washington DC,Washington,DC', MX: 'Mexico City', UA: 'Kiev', MN: 'Ulan Bator', KZ: 'Nur-Sultan', IN: 'Delhi', GD: "Saint George's", BN: 'Bandar', MM: 'Nay Pyi Taw', KI: 'Tarawa', SM: 'San Marino', TA: 'Edinburgh', TD: 'Ndjamena', LK: 'Colombo,Sri Jayawardenepura Kotte,Kotte', ZA: 'Pretoria,Cape Town,Bloemfontein', BO: 'La Paz,Sucre', VA: 'Vatican City', IL: 'Jerusalem', SZ: 'Mbabane,Lobamba', NL: 'Amsterdam', BJ: 'Porto-Novo', MS: 'Brades,Plymouth' };
  const CITYALIAS = 'ES:Seville=Sevilla,ES:Saragossa=Zaragoza,IN:Bombay=Mumbai,IN:Calcutta=Kolkata,IN:Bangalore=Bengaluru,IN:Madras=Chennai,DE:Cologne=Köln,DE:Nuremberg=Nürnberg,DE:Hanover=Hannover,DE:Frankfurt=Frankfurt am Main,IT:Padua=Padova,RU:Nizhny Novgorod=Nizhniy Novgorod,CA:Quebec City=Québec,MX:Ecatepec=Ecatepec de Morelos,MX:Leon=León de los Aldama,ES:Las Palmas=Las Palmas de Gran Canaria,GB:Stoke=Stoke-on-Trent,GB:Newcastle=Newcastle upon Tyne,GB:Hull=Kingston upon Hull,NL:Den Haag=The Hague,NL:Almere=Almere Stad,US:Bronx=The Bronx,IT:Leghorn=Livorno,PL:Cracow=Krakow,US:NYC=New York City,US:New York=New York City,US:LA=Los Angeles,US:Philly=Philadelphia,US:Vegas=Las Vegas,US:Washington=Washington D.C.,IN:Benares=Varanasi'.split(',').map(s => s.split(/[:=]/));
  const CN = { FR: 'France', IT: 'Italy', ES: 'Spain', DE: 'Germany', GB: 'the UK', US: 'the United States', BR: 'Brazil', IN: 'India', JP: 'Japan', MX: 'Mexico', CA: 'Canada', TR: 'Turkey', RU: 'Russia', CN: 'China', PL: 'Poland', NL: 'the Netherlands', AU: 'Australia' };

  function setup(L, S, C) {
    const mk = (n, g, where, extra = {}) => ({ n, id: canon(n), g, where, ...extra });
    const lands = L.map(d => ({ ...mk(d.n, d.g, ''), d }));
    const caps = L.filter(d => d.c || CAPS[d.k]).map(d => ({ ...mk(d.c || CAPS[d.k].split(',')[0], d.cg || d.g, d.n), d }));
    const states = S.map(([n, x, y]) => mk(n, [x, y], 'US state'));
    const cities = {}; const names = Object.fromEntries(L.map(d => [d.k, d.n]));
    for (const k in C) cities[k] = C[k].split('|').map((s, i) => { const [n, x, y] = s.split(','); return mk(n, [+x, +y], names[k] || '', { rank: i }) }).filter(e => e.id.length > 1 && norm(e.n).length >= [...e.n.replace(/[^\p{L}]/gu, '')].length);
    // index: typed text -> entry
    const index = (list, al) => { const m = new Map(); for (const e of list) if (!m.has(e.id)) m.set(e.id, e); al?.(m); return m };
    const landAl = l => m => l.forEach(e => (ALIAS[e.d.k] || '').split(',').forEach(a => { const k = canon(a); if (k && !m.has(k)) m.set(k, e) }));
    const capAl = l => m => l.forEach(e => (CAPS[e.d.k] || '').split(',').forEach(a => { const k = canon(a); if (k && !m.has(k)) m.set(k, e) }));
    const cityAl = k => m => CITYALIAS.forEach(([c, a, b]) => { if (c === k && m.has(canon(b))) m.set(canon(a), m.get(canon(b))) });
    const Q = [], add = (t, list, al, o = {}) => Q.push({ t, list, map: index(list, al), ...o });
    const land = (t, f, o) => { const l = lands.filter(e => f(e.d)); add(t, l, landAl(l), o) }, cap = (t, f, o) => { const l = caps.filter(e => f(e.d)); add(t, l, capAl(l), o) };
    land('any country', d => d.un, { easy: 1 });
    for (const c of ['Africa', 'Asia', 'Europe']) { land('a country in ' + c, d => d.un && d.t === c, { easy: 1 }); cap('a capital city in ' + c, d => d.un && d.t === c) }
    land('a country in the Americas', d => d.un && /America/.test(d.t), { easy: 1 }); cap('a capital city in the Americas', d => d.un && /America/.test(d.t));
    land('an island country or territory', d => d.i); land('a country with no coast', d => d.ll); land('a country or territory in Oceania', d => d.t === 'Oceania');
    land('a place that is not a UN member', d => !d.un || ['VA', 'PS', 'TW', 'XK'].includes(d.k), { hard: 1 });
    land('a country with fewer than 1 million people', d => d.un && d.p < 1e6 && d.p > 0, { hard: 1 }); land('a country on the Mediterranean', d => d.md && d.un);
    land('a country with more than 50 million people', d => d.p > 50e6);
    cap('any capital city', d => d.un, { easy: 1 }); add('a US state', states, null, { easy: 1 });
    for (const k in CN) add('a city in ' + CN[k], cities[k], cityAl(k), { city: 1, easy: ['US', 'GB', 'FR', 'CA'].includes(k) });
    const allC = Object.keys(cities).flatMap(k => cities[k]).sort((a, b) => a.rank - b.rank);
    add('anywhere on Earth', [...lands, ...caps, ...states, ...allC], m => { landAl(lands)(m); capAl(caps)(m); Object.keys(cities).forEach(k => cityAl(k)(m)) }, { any: 1, easy: 1 });
    return Q
  }
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const uniq = s => [...new Set(norm(s))];
  function close(a, b, max) { if (Math.abs(a.length - b.length) > max) return false; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c } return p[b.length] <= max }
  const LIVES = 3, RARE = 'jqxz';

  class Run {
    constructor(Q, seed) { this.Q = Q; this.rand = rng(seed); this.life = Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map(c => [c, LIVES])); this.named = []; this.used = new Set(); this.skips = 2; this.bag = []; this.deal() }
    alive(s) { return uniq(s).every(c => this.life[c] > 0) }
    open(q, max = 1e9) { let n = 0; for (const e of q.list) { if (!this.used.has(e.id) && this.alive(e.n) && ++n >= max) break } return n }
    deal() {
      const early = this.named.length < 3;
      for (let tries = 0; tries < 80; tries++) {
        if (!this.bag.length) { this.bag = this.Q.filter(q => !q.any).map(q => [q, this.rand()]).sort((a, b) => a[1] - b[1]).map(x => x[0]) }
        const i = early ? Math.max(0, this.bag.findIndex(q => q.easy)) : 0, q = this.bag.splice(i, 1)[0];
        if (this.q && q.city && this.q.city) continue;
        const need = q.city ? 25 : 3; if (this.open(q, need) >= need) return this.q = q
      }
      const any = this.Q.find(q => q.any); this.q = any; return this.open(any, 1) ? any : (this.q = null)
    }
    answer(text) {
      const k = canon(text); if (k.length < 2) return { ok: false, why: 'Type a place first.' };
      let e = this.q.map.get(k), fixed = false;
      if (!e && k.length > 5 && !this.q.city && !this.q.any) { const c = this.q.list.filter(x => close(k, x.id, k.length > 8 ? 2 : 1)); if (c.length === 1) { e = c[0]; fixed = true } }
      if (!e) { const other = this.Q.find(q => q.any).map.get(k); return { ok: false, why: other ? `${other.n} is real, but it isn't ${this.q.t}.` : this.q.city ? 'Not on my list. Cities need 15,000 people or more.' : `I don't know that one as ${this.q.t}.` } }
      if (this.used.has(e.id)) return { ok: false, why: `You already used ${e.n}.` };
      const spelt = fixed ? e.n : text, dead = uniq(spelt).filter(c => !this.life[c]); if (dead.length) return { ok: false, why: `It's spelled ${e.n}, and your ${dead[0].toUpperCase()} is dead.` };
      this.used.add(e.id); const hit = uniq(spelt), killed = []; hit.forEach(c => { if (--this.life[c] === 0) killed.push(c) });
      let revived = null; if (hit.some(c => RARE.includes(c))) { const dl = Object.keys(this.life).filter(c => !this.life[c]); const pool = dl.length ? dl : []; const order = 'aeinorstludmchgpbkyvwfjqxz'; revived = pool.sort((a, b) => order.indexOf(a) - order.indexOf(b))[0] || null; if (revived) this.life[revived] = 1 }
      this.named.push({ n: spelt === text && !fixed && canon(text) !== e.id ? text.trim() : e.n, full: e.n, where: e.where, g: e.g, q: this.q.t });
      return { ok: true, e, hit, killed, revived }
    }
    ideas(n = 3) { if (!this.q) return []; const l = this.q.list.filter(e => !this.used.has(e.id) && this.alive(e.n)); return (this.q.city || this.q.any ? l.slice(0, n) : l.sort((a, b) => a.n.length - b.n.length).slice(0, n)).map(e => e.n) }
  }
  root.DK = { setup, Run, norm, canon, LIVES, uniq };
})(typeof window === 'undefined' ? globalThis : window);
