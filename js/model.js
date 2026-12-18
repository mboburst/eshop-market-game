'use strict';
/* =====================================================================
   Food e-shop market game – shared model
   The same functions run on the teacher's screen, on each team's laptop
   and in practice mode, so every screen computes identical results.
   All numbers are simple and invented for teaching.
   ===================================================================== */

/* ---------------- products ---------------- */
const PROD = [
  {n:'Honey 500 g', ic:'🍯', cost:18, ref:35, per:2, spoil:0},
  {n:'Goat cheese 300 g', ic:'🧀', cost:14, ref:29, per:2, spoil:30},
  {n:'Apple juice 1 l', ic:'🧃', cost:6, ref:14, per:4, spoil:10},
  {n:'Roasted coffee 250 g', ic:'☕', cost:22, ref:45, per:2, spoil:5},
  {n:'Box of chocolates', ic:'🍫', cost:12, ref:30, per:2, spoil:5},
  {n:'Fresh berries 500 g', ic:'🫐', cost:9, ref:20, per:3, spoil:45},
  {n:'Granola 400 g', ic:'🥣', cost:8, ref:19, per:3, spoil:3}
];

/* ---------------- calendar and seasons ---------------- */
const CAL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const SEASON = [.85, .9, .95, 1, 1, .95, .9, .9, 1, 1.05, 1.1, 1.25];
const seasonOf = c => (c === 11 || c < 2) ? 'winter' : c < 5 ? 'spring' : c < 8 ? 'summer' : 'autumn';
const SEASON_IC = {winter:'❄️', spring:'🌸', summer:'☀️', autumn:'🍂'};
const calOf = (g, m) => ((g.start || 0) + m - 1) % 12;
const seasonF = (g, m) => g.season ? SEASON[calOf(g, m)] : 1;

/* ---------------- scenarios (news of the month) ----------------
   e: pS own-shop customers, pA Allegro customers, pB B2B customers, all every channel,
      out supermarkets stronger, deliv +zł per parcel, spoil +share spoiled, ad ad power,
      soc social ads power, van supplier van fee ×, cost supplier prices ×,
      qx quality matters ×, scandal cheap goods hurt reputation, short {supplier: share delivered}, rate interest × */
const EV = [
  {k:'normal', t:'Normal month', ic:'📅', fx:'calm', d:'Nothing special happens in the market.', e:{}},
  {k:'xmas', t:'Christmas rush', ic:'🎄', fx:'gifts', d:'50% more customers in online shops and on Allegro.', e:{pS:1.5, pA:1.5}},
  {k:'smart', t:'Allegro Smart! Week', ic:'🛒', fx:'carts', d:'40% more customers on Allegro.', e:{pA:1.4}},
  {k:'cafe', t:'A café chain needs suppliers', ic:'🥐', fx:'cafe', d:'Twice as many B2B customers. Cafés pay attention to quality.', e:{pB:2}},
  {k:'courier', t:'Courier prices go up', ic:'📦', fx:'parcels', d:'Every parcel to a customer costs 6 zł more.', e:{deliv:6}},
  {k:'pricewar', t:'Supermarket price war', ic:'🏷️', fx:'tags', d:'Supermarkets cut prices: more people buy there instead of online.', e:{out:1.6}},
  {k:'heat', t:'Heat wave', ic:'🔥', fx:'heat', d:'Unsold food spoils faster: +20% of unsold stock is lost.', e:{spoil:.2}},
  {k:'bf', t:'Black Friday', ic:'🛍️', fx:'bags', d:'30% more customers, but clicks are expensive: ads work 30% worse.', e:{all:1.3, ad:.7}},
  {k:'blogger', t:'Food blogger trend', ic:'⭐', fx:'stars', d:'25% more customers in online shops, and quality matters more.', e:{pS:1.25, qx:1.5}},
  {k:'quiet', t:'Quiet month', ic:'🌧️', fx:'rain', d:'People spend less: 25% fewer customers everywhere.', e:{all:.75}},
  {k:'fuel', t:'Fuel prices jump', ic:'⛽', fx:'vans', d:'Supplier delivery vans cost twice as much. Parcels to customers +3 zł.', e:{van:2, deliv:3}},
  {k:'harvest', t:'Bad harvest', ic:'🌩️', fx:'storm', d:'All suppliers raise their prices by 20% this month.', e:{cost:1.2}},
  {k:'scandal', t:'Food safety scandal', ic:'🚨', fx:'alert', d:'A TV report on bad food: customers care twice as much about quality. Cheap goods hurt your reputation.', e:{qx:2, scandal:1}},
  {k:'strike', t:'Strike at the budget wholesaler', ic:'✊', fx:'strike', d:'The budget wholesaler delivers only 40% of what you order.', e:{short:{budget:.4}}},
  {k:'easter', t:'Easter shopping', ic:'🐣', fx:'eggs', d:'20% more customers everywhere and 30% more B2B orders.', e:{all:1.2, pB:1.3}},
  {k:'rates', t:'Interest rates rise', ic:'🏦', fx:'coins', d:'Loan and overdraft interest is twice as high this month.', e:{rate:2}},
  {k:'viral', t:'Viral TikTok trend', ic:'📱', fx:'hearts', d:'Instagram / TikTok ads work 80% better this month.', e:{soc:1.8}},
  {k:'rival', t:'A big rival e-shop closes', ic:'🚪', fx:'party', d:'Its customers look for a new shop: 20% more online customers.', e:{pS:1.2, pA:1.2}}
];
const EVK = Object.fromEntries(EV.map((x, i) => [x.k, i]));
const RANDOM = -1;
const PRESETS = [
  {k:'calm', n:'Calm start, then surprises', start:8, plan:['normal']},
  {k:'holiday', n:'Holiday season (from October)', start:9, plan:['normal','bf','xmas','quiet','rates','easter','smart','heat','cafe','viral','rival','normal']},
  {k:'crisis', n:'Crisis year', start:1, plan:['normal','harvest','fuel','scandal','strike','rates','pricewar','heat','quiet','courier','harvest','normal']},
  {k:'growth', n:'Growth and opportunities', start:3, plan:['normal','smart','cafe','viral','blogger','rival','easter','heat','smart','bf','xmas','normal']},
  {k:'random', n:'All random', start:8, plan:[]},
  {k:'learn', n:'All normal (to learn the rules)', start:8, plan:['normal','normal','normal','normal','normal','normal','normal','normal','normal','normal','normal','normal']}
];
function presetPlan(p, months){
  return Array.from({length: months}, (_, i) => p.plan[i] ? EVK[p.plan[i]] : RANDOM);
}

/* ---------------- suppliers ----------------
   c cost ×, q quality factor, fr spoil ×, rel chance of full delivery, short share delivered otherwise,
   van fee per delivery, lead months, min/max order as share of a normal month (U), agrMin share of U, agrDisc price cut */
const SUPS = [
  {k:'budget', n:'Budget wholesaler', ic:'🏭', c:.72, q:.82, fr:1.3, rel:.8, short:.6, van:450, lead:0, agrMin:.4, agrDisc:.03,
   t:'Lowest price, but lower quality: fewer buyers and your reputation falls. Sometimes delivers less than you order.'},
  {k:'std', n:'Regional distributor', ic:'🚛', c:1, q:1, fr:1, rel:.97, short:.8, van:350, lead:0, agrMin:.4, agrDisc:.05,
   t:'Normal price and quality. Very reliable.'},
  {k:'prem', n:'Organic family farm', ic:'🌾', c:1.32, q:1.2, fr:.7, rel:.92, short:.75, van:300, lead:0, max:.6, agrMin:.2, agrDisc:.04,
   t:'Organic and local: more buyers, cafés love it, reputation grows. Very fresh (spoils less). Can sell you only a limited amount.'},
  {k:'imp', n:'Bulk importer', ic:'🚢', c:.8, q:.97, fr:.9, rel:1, short:1, van:700, lead:1, min:.8, agrMin:.8, agrDisc:.04,
   t:'Cheap if you buy a lot. Goods come by ship and arrive NEXT month. Minimum order.'}
];
const SUPK = SUPS.map(s => s.k);
const AGR_PEN = 800, AGR_CANCEL = 500;
const baseU = g => Math.max(10, Math.round(g.size * g.per / 10) * 10);
const supMin = (g, s) => s.min ? Math.round(baseU(g) * s.min / 10) * 10 : 0;
const supMax = (g, s) => s.max ? Math.round(baseU(g) * s.max / 10) * 10 : Infinity;
const agrMinU = (g, s) => Math.round(baseU(g) * s.agrMin / 10) * 10;
function normQty(g, s, v){
  let q = Math.max(0, Math.round(+v || 0));
  const mn = supMin(g, s), mx = supMax(g, s);
  if (q > 0 && q < mn) q = mn;
  return Math.min(q, mx, M3 - 1);
}
function starsOf(q){ return clamp(q < 1 ? 3 - (1 - q) / .18 : 3 + (q - 1) / .1, 1, 5); }
function starTxt(q){ const s = Math.round(starsOf(q)); return '★'.repeat(s) + '☆'.repeat(5 - s); }
const freshTxt = fr => fr <= .75 ? 'Very fresh' : fr <= .95 ? 'Fresh' : fr <= 1.05 ? 'Normal' : 'Spoils faster';

/* ---------------- investments ---------------- */
const INV = {
  erp:{n:'ERP system', ic:'🖥️', one:6000, mon:300, t:'Connects orders, stock and invoices. Office cost 1,500 → 500 zł a month. Workers handle 30% more orders. Half the waste.'},
  web:{n:'Better online shop', ic:'🛍️', one:5000, mon:0, t:'Faster pages and easy checkout: +15% customers in your own shop.'},
  mail:{n:'Email marketing tool', ic:'✉️', one:1000, mon:100, t:'Newsletter and “you forgot your cart” emails: +10% customers in your own shop.'},
  photo:{n:'Professional photos and texts', ic:'📸', one:2500, mon:0, t:'Better product pages: +8% customers in your shop and on Allegro.'},
  pack:{n:'Packing machine', ic:'⚙️', one:15000, mon:0, t:'Workers handle 40% more orders. Packaging 3 → 1.5 zł per order.'},
  loyal:{n:'Loyalty programme', ic:'💳', one:2000, mon:150, t:'Points for returning customers: +12% customers in your own shop. Reputation grows a little.'},
  van:{n:'Own delivery van', ic:'🚐', one:24000, mon:400, t:'You collect goods yourself: no supplier van fees ever. B2B deliveries cost 15 zł instead of 40 zł.'}
};
const INVK = Object.keys(INV);
const DELIVS = ['pay','free99','free'], LOANS = ['none','take','repay'];
const ORD_PER_WORKER = 300, HIRE = 1500, OFFICE = 1500, OFFICE_ERP = 500, SHOP_FEE = 250, ALLE_FEE = 100, ALLE_COMM = .10,
      PAY_FEE = .015, B2B_MULT = 10, B2B_WORK = 3, B2B_DELIV = 40, B2B_DELIV_VAN = 15, LOAN = 20000, INTEREST = .015, OVERDRAFT = .03, ECO = 1;
const M3 = 46656, DEC_N = 13, RES_N = 15, PIN_HASH = 2193515317;

/* computer rivals */
const BOTS = [
  {style:'balanced', n:'FreshMart', ic:'🤖'},
  {style:'discount', n:'BudgetBite', ic:'👾'},
  {style:'premium', n:'GreenBasket', ic:'🦾'}
];
const TEAM_COL = ['#0a8a2a','#1f5fbf','#c0362c','#d29b00','#7b3fbf','#0f8f8f','#d0569a','#6b4a2a','#5b6b7a','#9a7b00','#3a3a8a'];

/* ---------------- helpers ---------------- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const clone = o => JSON.parse(JSON.stringify(o));
function fnv(s){ let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
const b36 = (v, w) => v.toString(36).toUpperCase().padStart(w, '0');
const clean = s => String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
const group = s => s.replace(/(.{4})/g, '$1 ').trim();
const zl = v => (v < 0 ? '−' : '') + Math.abs(Math.round(v)).toLocaleString('pl-PL') + ' zł';
const zl2 = v => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('pl-PL', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' zł';
const nf = v => Math.round(v).toLocaleString('pl-PL');
const pct = v => Math.round(v * 100) + '%';
const rnd = (g, key, m, s) => fnv(g.salt + ':r:' + key + ':' + m + ':' + s) / 4294967296;
function evAt(g, m){
  const p = g.plan ? g.plan[m - 1] : RANDOM;
  if (p >= 0 && EV[p]) return p;
  return 1 + fnv(g.salt + ':ev:' + m) % (EV.length - 1);
}

/* ---------------- game settings in a link ---------------- */
const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function b64d(s){ try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); } catch(e){ return null; } }
function encGame(g){
  return 'g2.' + b64e(JSON.stringify([g.nt, g.prod, g.cost, g.ref, g.per, g.spoil, g.size, g.sens, g.months, g.cash, g.wage, g.salt,
    g.email || '', g.start, g.plan.join(','), g.bots, g.season ? 1 : 0]));
}
function decGame(s){
  const m = String(s || '').trim().match(/(?:^|[#\/\s])(?:t(\d)-)?g2\.([A-Za-z0-9_-]+)/);
  if (!m) return null;
  let a; try { a = JSON.parse(b64d(m[2]) || 'null'); } catch(e){ return null; }
  if (!Array.isArray(a) || a.length < 17) return null;
  const g = {nt:+a[0], prod:+a[1], cost:+a[2], ref:+a[3], per:+a[4], spoil:+a[5], size:+a[6], sens:+a[7], months:+a[8], cash:+a[9], wage:+a[10],
    salt:String(a[11]), email:String(a[12] || ''), start:+a[13] || 0, plan:String(a[14]).split(',').map(Number), bots:+a[15] || 0, season:!!a[16]};
  if (!(g.nt >= 1 && g.nt <= 8) || !PROD[g.prod] || !(g.per >= 1) || !(g.months >= 2 && g.months <= 12) || !g.salt) return null;
  if (!/^[^\s@<>"']+@[^\s@<>"']+$/.test(g.email)) g.email = '';
  return {g, team: m[1] ? +m[1] : 0, str: 'g2.' + m[2]};
}

/* ---------------- masked fixed-width codes ---------------- */
function mask(g, team, kind, i){ return fnv(g.salt + ':' + team + ':' + kind + ':' + i) % M3; }
function makeCode(g, kind, team, vals){
  const iv = vals.map(v => clamp(Math.round(v), 0, M3 - 1));
  const body = iv.map((v, i) => b36((v + mask(g, team, kind, i)) % M3, 3)).join('');
  const chk = b36(fnv(g.salt + kind + team + iv.join(',')) % 1296, 2);
  return kind + team + body + chk;
}
function readCode(g, raw, kind, n){
  const c = clean(raw);
  if (c[0] !== kind || c.length !== 2 + n * 3 + 2) return null;
  const team = parseInt(c[1], 10); if (!(team >= 1 && team <= g.nt)) return null;
  const vals = [];
  for (let i = 0; i < n; i++){ const e = parseInt(c.substr(2 + i * 3, 3), 36); vals.push(((e - mask(g, team, kind, i)) % M3 + M3) % M3); }
  const chk = b36(fnv(g.salt + kind + team + vals.join(',')) % 1296, 2);
  if (chk !== c.slice(-2)) return null;
  return {team, vals};
}
function findCodes(g, text, kind, n){
  const L = 2 + n * 3 + 2, out = [];
  String(text).split(/\n+/).forEach(line => {
    const c = clean(line);
    for (let i = 0; i + L <= c.length; i++){
      if (c[i] !== kind || !/\d/.test(c[i + 1])) continue;
      const r = readCode(g, c.substr(i, L), kind, n);
      if (r){ out.push(r); i += L - 1; }
    }
  });
  return out;
}

/* ---------------- decisions <-> code values ---------------- */
function dVals(month, d){
  const f1 = (d.alle ? 1 : 0) | (d.b2b ? 2 : 0) | (Math.max(0, DELIVS.indexOf(d.deliv)) << 2) | (d.carrier === 'locker' ? 16 : 0)
           | (d.eco ? 32 : 0) | (Math.max(0, LOANS.indexOf(d.loan)) << 6);
  let f2 = 0;
  INVK.forEach((k, i) => { if ((d.buyInv || []).includes(k)) f2 |= 1 << i; });
  SUPK.forEach((k, i) => { if (d.agr && d.agr[k]) f2 |= 1 << (7 + i); });
  const q = d.q || {};
  return [month, d.price * 10, d.b2bPrice * 10, d.adG / 10, d.adS / 10, d.adA / 10, d.emp, q.budget || 0, q.std || 0, q.prem || 0, q.imp || 0, f1, f2]
    .map(v => clamp(Math.round(v), 0, M3 - 1));
}
function valsD(v){
  const f1 = v[11], f2 = v[12];
  const agr = {}; SUPK.forEach((k, i) => { if (f2 & (1 << (7 + i))) agr[k] = true; });
  return {month:v[0], d:{price:Math.max(.1, v[1] / 10), b2bPrice:Math.max(.1, v[2] / 10), adG:v[3] * 10, adS:v[4] * 10, adA:v[5] * 10, emp:clamp(v[6], 1, 12),
    q:{budget:v[7], std:v[8], prem:v[9], imp:v[10]},
    alle:!!(f1 & 1), b2b:!!(f1 & 2), deliv:DELIVS[(f1 >> 2) & 3] || 'pay', carrier:(f1 & 16) ? 'locker' : 'courier', eco:!!(f1 & 32),
    loan:LOANS[(f1 >> 6) & 3] || 'none', buyInv:INVK.filter((k, i) => f2 & (1 << i)), agr}};
}
function fixD(g, d){ /* apply order rules (minimum, maximum) so both sides use the same numbers */
  const q = {}; SUPS.forEach(s => q[s.k] = normQty(g, s, (d.q || {})[s.k])); d.q = q; return d;
}
const roundD = (g, d) => fixD(g, valsD(dVals(0, d)).d);
const decCode = (g, team, month, d) => makeCode(g, 'D', team, dVals(month, d));
function defaultD(g){
  return {price:g.ref, b2bPrice:Math.round(g.ref * .7 * 2) / 2, alle:false, b2b:false, deliv:'pay', carrier:'courier', eco:false,
          adG:500, adS:500, adA:0, emp:2, q:{budget:0, std:Math.round(baseU(g) * .8 / 10) * 10, prem:0, imp:0}, agr:{}, buyInv:[], loan:'none'};
}
function newTeamState(g){
  return {month:1, stage:'decide', ev:evAt(g, 1), cash:g.cash, stock:0, stockVal:0, stockQ:1, stockFr:1, tr:null,
          emp:2, rep:1, loan:0, inv:{}, ben:{}, agr:{}, hist:[], last:null, lastD:null};
}
/* a team that missed the deadline: keeps workers and prices, buys nothing, no ads, keeps its agreements */
function missedD(g, S){
  const b = S.lastD ? clone(S.lastD) : defaultD(g);
  return Object.assign(b, {emp:S.emp, q:{budget:0, std:0, prem:0, imp:0}, agr:clone(S.agr || {}), adG:0, adS:0, adA:0, buyInv:[], loan:'none'});
}

/* ================= the model ================= */
const EXP = [1.5, 2.2, 3.0];
const adsF = (b, m) => 1 + .30 * Math.log(1 + Math.max(0, b) * m / 800);
const owned = (S, d, k) => !!(S.inv[k] || (d.buyInv || []).includes(k));
function delivery(g, d, ev){
  const carrier = (d.carrier === 'locker' ? 11 : 16) + (ev.e.deliv || 0);
  const u = g.per, value = d.price * u;
  let f = 1, freeFrac = 0, uAvg = u;
  if (d.deliv === 'free'){ f = 1.35; freeFrac = 1; }
  else if (d.deliv === 'free99'){
    if (value >= 99){ f = 1.25; freeFrac = 1; }
    else { const u2 = Math.max(u, Math.ceil(99 / Math.max(.5, d.price))); uAvg = .5 * u + .5 * u2; freeFrac = .5; f = 1.15; }
  }
  if (d.carrier === 'locker') f *= 1.08;
  return {f, freeFrac, uAvg, carrier};
}
const perWorker = (S, d) => ORD_PER_WORKER * (owned(S, d, 'erp') ? 1.3 : 1) * (owned(S, d, 'pack') ? 1.4 : 1);
const capacity = (S, d) => Math.round(d.emp * perWorker(S, d));

/* what each supplier delivers this month and what it costs; preview = assume full delivery */
function deliveries(g, S, d, ev, key, month, preview){
  const e = ev.e, ownVan = owned(S, d, 'van'), lines = [];
  const now = {u:0, val:0, qs:0, frs:0}, imp = {u:0, val:0, qs:0, frs:0};
  let goods = 0, vans = 0, pen = 0, cancel = 0, nVans = 0, vanAvoid = 0;
  SUPS.forEach(s => {
    const ord = normQty(g, s, (d.q || {})[s.k]), agr = !!(d.agr && d.agr[s.k]);
    if (S.agr && S.agr[s.k] && !agr) cancel += AGR_CANCEL;
    if (agr && ord < agrMinU(g, s)) pen += AGR_PEN;
    if (!ord) return;
    const unit = g.cost * s.c * (e.cost || 1) * (agr ? 1 - s.agrDisc : 1);
    let f = 1;
    if (!preview){
      if (e.short && e.short[s.k] != null) f = e.short[s.k];
      else if (rnd(g, key, month, s.k) >= s.rel) f = s.short;
    }
    const got = Math.round(ord * f);
    const van = (agr || ownVan) ? 0 : Math.round(s.van * (e.van || 1));
    if (van){ nVans++; if (ord >= agrMinU(g, s)) vanAvoid += van; }
    vans += van; goods += got * unit;
    const tgt = s.lead ? imp : now;
    tgt.u += got; tgt.val += got * unit; tgt.qs += got * s.q; tgt.frs += got * s.fr;
    lines.push({k:s.k, ord, got, unit, van, agr, lead:s.lead});
  });
  const fin = o => ({u:o.u, val:o.val, q:o.u ? o.qs / o.u : 1, fr:o.u ? o.frs / o.u : 1});
  return {lines, now:fin(now), imp:fin(imp), goods, vans, nVans, vanAvoid, pen, cancel};
}
/* stock that can be sold this month: carried stock + importer goods arriving + today's deliveries */
function stockMix(S, dl){
  const parts = [{u:S.stock || 0, val:S.stockVal || 0, q:S.stockQ || 1, fr:S.stockFr || 1}];
  if (S.tr && S.tr.u) parts.push(S.tr);
  parts.push(dl.now);
  const u = parts.reduce((a, p) => a + p.u, 0);
  const qOrd = dl.lines.length ? dl.lines.reduce((a, l) => a + l.ord * SUPS[SUPK.indexOf(l.k)].q, 0) / Math.max(1, dl.lines.reduce((a, l) => a + l.ord, 0)) : 1;
  if (!u) return {u:0, val:0, q:qOrd, fr:1};
  return {u, val:parts.reduce((a, p) => a + p.val, 0), q:parts.reduce((a, p) => a + p.u * p.q, 0) / u, fr:parts.reduce((a, p) => a + p.u * p.fr, 0) / u};
}
function attract(g, S, d, ev, mx){
  const E = EXP[g.sens] || 2.2, e = ev.e, adM = e.ad || 1, di = delivery(g, d, ev), qx = e.qx || 1;
  const qf = Math.pow(mx.q, 1.5 * qx) * S.rep * (owned(S, d, 'photo') ? 1.08 : 1);
  const p = Math.max(.5, d.price);
  const aS = Math.pow(g.ref / p, E) * di.f * adsF(d.adG, adM) * adsF(d.adS, adM * (e.soc || 1)) * qf
           * (owned(S, d, 'web') ? 1.15 : 1) * (owned(S, d, 'mail') ? 1.10 : 1) * (owned(S, d, 'loyal') ? 1.12 : 1) * (d.eco ? 1.05 : 1);
  const aA = d.alle ? Math.pow(g.ref / p, E + 1) * di.f * adsF(d.adA, adM) * qf : 0;
  const aB = d.b2b ? Math.pow(.7 * g.ref / Math.max(.5, d.b2bPrice), E + .5) * Math.pow(mx.q, 2.5 * qx) * S.rep * (d.emp >= 3 ? 1 : .6) : 0;
  return {aS:clamp(aS, 0, 9), aA:clamp(aA, 0, 9), aB:clamp(aB, 0, 9), di};
}
function costs(g, S, d, dl, ev){
  const e = ev.e;
  const hireFire = d.emp > S.emp ? (d.emp - S.emp) * HIRE : (S.emp - d.emp) * g.wage;
  const invOne = (d.buyInv || []).filter(k => !S.inv[k]).reduce((a, k) => a + INV[k].one, 0);
  const invMon = INVK.filter(k => owned(S, d, k)).reduce((a, k) => a + INV[k].mon, 0);
  const wages = d.emp * g.wage, office = owned(S, d, 'erp') ? OFFICE_ERP : OFFICE;
  const fixed = SHOP_FEE + (d.alle ? ALLE_FEE : 0);
  const ads = d.adG + d.adS + (d.alle ? d.adA : 0);
  const loanIn = d.loan === 'take' && !S.loan ? LOAN : 0, loanOut = d.loan === 'repay' && S.loan ? LOAN : 0;
  const interest = ((S.loan + loanIn - loanOut) * INTEREST + Math.max(0, -S.cash) * OVERDRAFT) * (e.rate || 1);
  const goods = dl.goods, vans = dl.vans, pen = dl.pen, cancel = dl.cancel;
  return {hireFire, invOne, invMon, goods, vans, pen, cancel, wages, office, fixed, ads, loanIn, loanOut, interest,
          total: hireFire + invOne + invMon + goods + vans + pen + cancel + wages + office + fixed + ads + interest};
}
function planSub(g, S, d, ev, key, month, preview){
  const dl = deliveries(g, S, d, ev, key, month, preview), mx = stockMix(S, dl), a = attract(g, S, d, ev, mx);
  return {a, cap:capacity(S, d), capU:mx.u, c:costs(g, S, d, dl, ev), dl, mx, uAvg:a.di.uAvg, freeFrac:a.di.freeFrac, carrier:a.di.carrier, d:clone(d)};
}

/* market: inputs = [{key, aS, aA, aB, capW, capU, u, price}]; N = all shops in the market */
function runMarket(g, inputs, ev, month){
  const e = ev.e, all = (e.all || 1) * seasonF(g, month), out = e.out || 1, N = g.nt + (g.bots || 0);
  const A0 = {S:.4 * N * out, A:1.0 * N * out, B:.5 * N};
  const pool = {S:g.size * N * 1.3 * (e.pS || 1) * all, A:g.size * N * .6 * (e.pA || 1) * all, B:g.size * N * .03 * (e.pB || 1) * all};
  const sum = {S:0, A:0, B:0}; inputs.forEach(d => { sum.S += d.aS; sum.A += d.aA; sum.B += d.aB; });
  const res = inputs.map(d => {
    const dem = {S:pool.S * d.aS / (A0.S + sum.S), A:pool.A * d.aA / (A0.A + sum.A), B:pool.B * d.aB / (A0.B + sum.B)};
    const W = dem.S + dem.A + B2B_WORK * dem.B, U = (dem.S + dem.A) * d.u + dem.B * B2B_MULT * g.per;
    const f = Math.min(1, W > 0 ? d.capW / W : 1, U > 0 ? d.capU / U : 1);
    const sv = {S:Math.floor(dem.S * f), A:Math.floor(dem.A * f), B:Math.floor(dem.B * f)};
    return {d, dem, sv, lost:{S:Math.floor(dem.S) - sv.S, A:Math.floor(dem.A) - sv.A, B:Math.floor(dem.B) - sv.B}, gain:0};
  });
  ['S', 'A'].forEach(c => {
    const left = .4 * res.reduce((a, r) => a + Math.max(0, r.lost[c]), 0);
    const open = res.filter(r => r.lost.S + r.lost.A + r.lost.B <= 0 && (c === 'S' ? r.d.aS : r.d.aA) > 0);
    const tot = open.reduce((a, r) => a + (c === 'S' ? r.d.aS : r.d.aA), 0);
    open.forEach(r => {
      const usedW = r.sv.S + r.sv.A + B2B_WORK * r.sv.B, usedU = (r.sv.S + r.sv.A) * r.d.u + r.sv.B * B2B_MULT * g.per;
      const spare = Math.max(0, Math.min(r.d.capW - usedW, (r.d.capU - usedU) / r.d.u));
      const give = Math.floor(Math.min(spare, left * (c === 'S' ? r.d.aS : r.d.aA) / tot));
      r.sv[c] += give; r.gain += give;
    });
  });
  const online = res.reduce((a, r) => a + r.sv.S + r.sv.A, 0);
  const avgP = online ? res.reduce((a, r) => a + (r.sv.S + r.sv.A) * r.d.price, 0) / online : g.ref;
  const top = online ? Math.max(...res.map(r => (r.sv.S + r.sv.A) / online)) : 0;
  return {res, online, avgP, top, outsidePct:Math.round(clamp(100 * (1 - online / (pool.S + pool.A)), 0, 100))};
}

/* one month's result for one shop: the same function on every screen.
   v = [m, sS, sA, sB, lS, lA, lB, gain, mOnline, outPct, nextEv, demOnline, missed, avgPrice×10, topShare%] */
function settle(g, S0, sub, v){
  const [m, sS, sA, sB, lS, lA, lB, gain, mOnline, outPct, nextEv, demOnline, missedFlag, avgP10, topShare] = v;
  const S = clone(S0), ev = EV[S0.ev] || EV[0], e = ev.e;
  const d = sub.d, c = sub.c, dl = sub.dl, mx = sub.mx;
  const own = k => owned(S0, d, k);
  const online = sS + sA;
  const uOnline = Math.round(online * sub.uAvg), uB2B = sB * B2B_MULT * g.per;
  const available = mx.u, sold = Math.min(available, uOnline + uB2B);
  const rS = sS * sub.uAvg * d.price, rA = sA * sub.uAvg * d.price, rB = uB2B * d.b2bPrice, revenue = rS + rA + rB;
  const alleComm = d.alle ? rA * ALLE_COMM : 0, payFee = (rS + rA) * PAY_FEE;
  const packUnit = own('pack') ? 1.5 : 3;
  const packCost = (online + B2B_WORK * sB) * packUnit + (d.eco ? online * ECO : 0);
  const b2bD = own('van') ? B2B_DELIV_VAN : B2B_DELIV;
  const delivCost = online * sub.freeFrac * sub.carrier + sB * b2bD;
  const left = available - sold;
  const avg = available > 0 ? mx.val / available : g.cost;
  const spoilBase = Math.min(.9, (g.spoil / 100 + (e.spoil || 0)) * mx.fr);
  const waste = Math.round(left * spoilBase * (own('erp') ? .5 : 1));
  const costList = [
    ['Goods sold (what they cost you)', sold * avg], ['Spoiled goods', waste * avg], ['Workers (wages)', c.wages], ['Hiring / firing', c.hireFire],
    ['Office work', c.office], ['Shop and Allegro fees', c.fixed + alleComm], ['Ads', c.ads], ['Delivery to customers', delivCost],
    ['Supplier delivery vans', c.vans], ['Agreement penalties / cancel fees', c.pen + c.cancel], ['Packaging', packCost], ['Payment fees', payFee],
    ['New investments', c.invOne], ['Monthly tool fees', c.invMon], ['Loan and overdraft interest', c.interest]];
  const totalCost = costList.reduce((a, x) => a + x[1], 0);
  const profit = revenue - totalCost;
  const cashChange = revenue - (totalCost - sold * avg - waste * avg) - c.goods + c.loanIn - c.loanOut;

  /* margins and lost money (for coaching and the final report) */
  const marginOrder = (d.price - avg) * sub.uAvg - sub.freeFrac * sub.carrier - packUnit - (d.eco ? ECO : 0) - d.price * sub.uAvg * PAY_FEE;
  const b2bMargin = (d.b2bPrice - avg) * B2B_MULT * g.per - b2bD - B2B_WORK * packUnit;
  const cap = capacity(S0, d), workNow = online + B2B_WORK * sB;
  const lostAll = lS + lA + lB, missed = !!missedFlag;
  const stockShort = left < Math.max(sub.uAvg * 2, available * .03);
  const lostProfit = (lS + lA) * Math.max(0, marginOrder) + lB * Math.max(0, b2bMargin);
  const stockLost = lostAll > 0 && stockShort ? lostProfit : 0, staffLost = lostAll > 0 && !stockShort ? lostProfit : 0;
  const pw = perWorker(S0, d);
  const idleW = !missed && d.emp > 1 ? clamp(Math.floor((cap * .85 - workNow) / pw), 0, d.emp - 1) : 0;
  const idleCost = idleW * g.wage;
  const adsExcess = Math.max(0, c.ads - online * .5 * Math.max(0, marginOrder));
  const budgetGot = (dl.lines.find(l => l.k === 'budget') || {got:0}).got;
  const budgetShare = available ? budgetGot / available : 0;

  /* investment payback */
  const benefit = {};
  const capBase = d.emp * ORD_PER_WORKER;
  if (own('erp')) benefit.erp = (OFFICE - OFFICE_ERP) + Math.round(left * spoilBase * .5) * avg
     + Math.max(0, workNow - capBase * (own('pack') ? 1.4 : 1)) * .5 * marginOrder - INV.erp.mon;
  if (own('web')) benefit.web = sS * (1 - 1 / 1.15) * marginOrder;
  if (own('mail')) benefit.mail = sS * (1 - 1 / 1.10) * marginOrder - INV.mail.mon;
  if (own('photo')) benefit.photo = (sS + sA) * (1 - 1 / 1.08) * marginOrder;
  if (own('pack')) benefit.pack = online * 1.5 + Math.max(0, workNow - capBase * (own('erp') ? 1.3 : 1)) * .5 * marginOrder;
  if (own('loyal')) benefit.loyal = sS * (1 - 1 / 1.12) * marginOrder - INV.loyal.mon;
  if (own('van')) benefit.van = dl.lines.filter(l => !l.agr).reduce((a, l) => a + SUPS[SUPK.indexOf(l.k)].van * (e.van || 1), 0) + sB * (B2B_DELIV - B2B_DELIV_VAN) - INV.van.mon;

  /* what happened */
  const tips = [];
  if (missed) tips.push('Your teacher did not get your decisions in time, so you sold nothing this month. You still paid wages and fees.');
  if (lostAll > 0) tips.push(stockShort ? `${nf(lostAll)} customers wanted to buy, but you had no units left.` : `${nf(lostAll)} customers wanted to buy, but your team was too busy to pack their orders.`);
  if (gain > 0) tips.push(`${nf(gain)} customers came to you because another shop could not serve them.`);
  dl.lines.filter(l => l.got < l.ord).forEach(l => { const s = SUPS[SUPK.indexOf(l.k)];
    tips.push(`${s.ic} ${s.n} delivered only ${nf(l.got)} of the ${nf(l.ord)} units you ordered.`); });
  if (c.vans > 0) tips.push(`You paid ${zl(c.vans)} for ${dl.nVans} supplier delivery van${dl.nVans > 1 ? 's' : ''}: each supplier you order from sends its own van.`);
  if (c.pen > 0) tips.push(`You bought less than you promised in a supplier agreement: penalty ${zl(c.pen)}.`);
  if (c.cancel > 0) tips.push(`You cancelled a supplier agreement: cancel fee ${zl(c.cancel)}.`);
  if (waste > 0) tips.push(`${nf(waste)} unsold units spoiled (${zl(waste * avg)}).`);
  if (S0.cash < 0) tips.push('Your cash was below zero, so the bank charged 3% overdraft interest.');
  if (delivCost > revenue * .15 && d.deliv !== 'pay' && revenue > 0) tips.push(`Free delivery cost you ${zl(delivCost)}: ${Math.round(100 * delivCost / revenue)}% of sales.`);
  if (d.alle && alleComm > 0) tips.push(`Allegro brought ${nf(sA)} orders and took ${zl(alleComm)} commission.`);
  if (e.scandal && budgetShare > .2) tips.push('After the food scandal, customers avoided your cheap goods: your reputation fell.');
  if (dl.imp.u > 0) tips.push(`🚢 ${nf(dl.imp.u)} units from the importer are on the ship. They arrive at the start of next month (already paid).`);
  if (!tips.length) tips.push('A clean month: no lost customers and no waste.');

  /* coach: how to manage it better next month */
  const coach = [];
  if (!missed){
    if (stockLost > 0) coach.push(`Buy about ${nf(Math.round(lostAll * sub.uAvg / 10) * 10)} more units – you lost about ${zl(stockLost)} profit from empty shelves.`);
    if (staffLost > 0) coach.push(`Hire ${Math.max(1, Math.ceil((lS + lA + B2B_WORK * lB) / pw))} more worker(s), or invest in an ERP system / packing machine – too few hands cost you about ${zl(staffLost)}.`);
    if (waste * avg > Math.max(300, revenue * .03)) coach.push(`Buy less (about ${nf(Math.round(left * .6 / 10) * 10)} fewer units), pick a fresher supplier or get an ERP system: spoiled goods cost ${zl(waste * avg)}.`);
    if (idleCost > 0) coach.push(`${idleW} worker(s) had little to do (${Math.round(100 * workNow / Math.max(1, cap))}% busy). You could save about ${zl(idleCost)} a month – or bring in more customers.`);
    if (dl.vanAvoid > 0) coach.push(`Sign a delivery agreement with suppliers you buy from every month – it would have saved ${zl(dl.vanAvoid)} in van fees (and give you a discount).`);
    else if (dl.nVans >= 3) coach.push(`You ordered from ${dl.nVans} suppliers, so ${dl.nVans} vans came. Fewer suppliers or agreements mean fewer van fees.`);
    if (marginOrder < 0 && online > 0) coach.push(`You lose ${zl(-marginOrder)} on every online order. Raise your price, choose cheaper delivery or buy cheaper goods.`);
    if (adsExcess > 500) coach.push(`Ads cost ${zl(c.ads / Math.max(1, online))} per online order, but one order earns only ${zl(marginOrder)}. Spend less on ads.`);
    if (avgP10 && d.price > avgP10 / 10 * 1.15) coach.push(`Your price ${zl2(d.price)} is much higher than the market average ${zl2(avgP10 / 10)}. Only better quality justifies that.`);
    if (S.cash + cashChange < 0) coach.push('Your cash is below zero: take a loan before the bank charges 3% overdraft interest.');
  }

  /* new state */
  S.cash = S0.cash + cashChange;
  S.loan = S0.loan + c.loanIn - c.loanOut;
  S.stock = left - waste;
  S.stockVal = S.stock * avg; S.stockQ = mx.q; S.stockFr = mx.fr;
  S.tr = dl.imp.u > 0 ? clone(dl.imp) : null;
  S.agr = {}; SUPK.forEach(k => { if (d.agr && d.agr[k]) S.agr[k] = true; });
  (d.buyInv || []).forEach(k => { if (!S.inv[k]) S.inv[k] = m; });
  Object.keys(benefit).forEach(k => S.ben[k] = (S.ben[k] || 0) + benefit[k]);
  S.emp = d.emp;
  const lostShare = lostAll / Math.max(1, demOnline + lB + sB);
  let rep = lostShare > .05 ? S0.rep * .92 : S0.rep + .02;
  rep += (mx.q - 1) * .08 + (d.eco ? .01 : 0) + (own('loyal') ? .01 : 0);
  if (e.scandal) rep -= .12 * budgetShare;
  S.rep = clamp(rep, .6, 1.3);
  const share = mOnline ? Math.round(100 * online / mOnline) : 0;
  S.last = {month:m, sS, sA, sB, lost:lostAll, gain, online, share, outPct, revenue, rS, rA, rB, costs:costList, profit, cashChange, waste, tips, coach, missed,
            lines:dl.lines, marginOrder, avgP:avgP10 / 10, topShare, q:mx.q, cap, workNow, uSold:sold,
            wantUnits:Math.round(demOnline * sub.uAvg + (sB + lB) * B2B_MULT * g.per), wantOrders:Math.round(demOnline)};
  const score = S.cash - S.loan + S.stockVal + (S.tr ? S.tr.val : 0);
  S.hist = (S0.hist || []).concat([{m, cal:calOf(g, m), ev:S0.ev, profit, cash:S.cash, share, score, rev:revenue, gs:sold * avg, ads:c.ads, online,
    margin:marginOrder, waste:waste * avg, stockLost, staffLost, idleCost, vans:c.vans, vanAvoid:dl.vanAvoid, pen:c.pen + c.cancel,
    interest:c.interest, neg:S.cash < 0 ? 1 : 0, price:d.price, avgP:avgP10 / 10, q:mx.q, rep:S.rep, adsExcess, util:cap ? workNow / cap : 0, missed:missed ? 1 : 0}]);
  S.lastD = clone(d);
  S.month = m;
  if (m >= g.months) S.stage = 'final';
  else { S.stage = 'result'; S.ev = nextEv; }
  return S;
}
const scoreOf = S => S.cash - S.loan + (S.stockVal || 0) + (S.tr ? S.tr.val : 0);

/* ---------------- one month for many shops (teacher and practice mode) ----------------
   entries: [{id, key, S, d|null}] – d null = missed the deadline */
function playMonth(g, m, evId, nextEv, entries){
  const ev = EV[evId] || EV[0], subs = {}, inputs = [];
  entries.forEach(x => {
    x.S = Object.assign(clone(x.S), {ev:evId});
    if (x.d){ const s = planSub(g, x.S, fixD(g, clone(x.d)), ev, x.key, m); subs[x.id] = s;
      inputs.push({id:x.id, aS:s.a.aS, aA:s.a.aA, aB:s.a.aB, capW:s.cap, capU:s.capU, u:s.uAvg, price:s.d.price}); }
  });
  const mk = runMarket(g, inputs, ev, m);
  const out = {};
  entries.forEach(x => {
    const r = mk.res.find(y => y.d.id === x.id);
    const vals = r ? [m, r.sv.S, r.sv.A, r.sv.B, Math.max(0, r.lost.S), Math.max(0, r.lost.A), Math.max(0, r.lost.B), r.gain, mk.online, mk.outsidePct, nextEv,
                      Math.round(r.dem.S + r.dem.A), 0, mk.avgP * 10, Math.round(mk.top * 100)]
                   : [m, 0, 0, 0, 0, 0, 0, 0, mk.online, mk.outsidePct, nextEv, 0, 1, mk.avgP * 10, Math.round(mk.top * 100)];
    const sub = r ? subs[x.id] : planSub(g, x.S, missedD(g, x.S), ev, x.key, m);
    out[x.id] = {vals, S:settle(g, x.S, sub, vals), missed:!r, online:r ? r.sv.S + r.sv.A : 0};
  });
  return {mk, out};
}

/* ---------------- computer rivals ---------------- */
function botD(g, S, style, m){
  const d = defaultD(g), ev = EV[S.ev] || EV[0];
  const L = S.last, prevH = S.hist && S.hist.length ? S.hist[S.hist.length - 1] : null;
  /* demand this month = last month's demand, corrected for season and news */
  const mult = (id, mm) => { const e = (EV[id] || EV[0]).e; return seasonF(g, mm) * (e.all || 1) * (.7 * (e.pS || 1) + .3 * (e.pA || 1)) / Math.sqrt(e.out || 1); };
  const base = L && !L.missed && L.wantOrders ? L.wantOrders / mult(prevH.ev, m - 1) : g.size * .75;
  const expOrders = Math.max(g.size * .3, base * mult(S.ev, m));
  d.q = {budget:0, std:0, prem:0, imp:0};
  const needU = f => Math.max(0, Math.round((expOrders * delivery(g, d, ev).uAvg * f + (d.b2b && L ? (L.sB + 2) * B2B_MULT * g.per : 0)
    - S.stock - (S.tr ? S.tr.u : 0)) / 10) * 10);
  if (style === 'discount'){
    Object.assign(d, {price:Math.round(g.ref * .86 * 2) / 2, deliv:'pay', carrier:'locker', adG:400, adS:400, alle:true, adA:400});
    const need = needU(1.12);
    d.q.budget = need; if (need >= agrMinU(g, SUPS[0])) d.agr.budget = true;
  } else if (style === 'premium'){
    Object.assign(d, {price:Math.round(g.ref * 1.15 * 2) / 2, deliv:'free99', carrier:'courier', eco:true, adG:600, adS:1000, b2b:true, b2bPrice:Math.round(g.ref * .8 * 2) / 2});
    const need = needU(1.1), pm = supMax(g, SUPS[2]); d.q.prem = Math.min(need, pm); d.q.std = Math.max(0, need - pm);
    if (d.q.prem >= agrMinU(g, SUPS[2])) d.agr.prem = true;
    if (m === 2 && S.cash > 20000) d.buyInv = ['photo'];
  } else {
    Object.assign(d, {price:Math.round(g.ref * .98 * 2) / 2, deliv:'free99', carrier:'locker', adG:700, adS:600, alle:true, adA:300});
    const need = needU(1.1);
    d.q.std = need; if (need >= agrMinU(g, SUPS[1])) d.agr.std = true;
    if (m === 2 && S.cash > 15000 && !S.inv.erp) d.buyInv = ['erp'];
  }
  const work = expOrders * 1.05 + (d.b2b && L ? (L.sB + 2) * B2B_WORK : 0);
  d.emp = clamp(Math.ceil(work / perWorker(S, d)), 1, 12);
  if (d.emp < S.emp && S.emp * perWorker(S, d) < work * 1.25) d.emp = S.emp; /* do not fire for a small dip */
  if (S.cash < 2000 && !S.loan) d.loan = 'take';
  if (S.cash > 45000 && S.loan) d.loan = 'repay';
  return fixD(g, d);
}

/* ---------------- final report: how well was the shop managed? ---------------- */
function grade(v, cuts, lowerBetter){
  const L = ['A','B','C','D','E'];
  for (let i = 0; i < 4; i++) if (lowerBetter ? v <= cuts[i] : v >= cuts[i]) return L[i];
  return 'E';
}
function report(g, S){
  const H = (S.hist || []).filter(h => !h.missed);
  if (!H.length) return {areas:[['price','💰','Pricing and margin'],['stock','📦','Stock planning'],['people','👥','Staff and capacity'],['mkt','📣','Marketing'],['sup','🚚','Suppliers and delivery vans'],['fin','🏦','Cash and finance']]
    .map(([k, ic, n]) => ({k, ic, n, grade:'E', txt:'No decisions were sent, so the shop sold nothing.', better:'Send your decision code every month.'})), leaks:[], leakTotal:0, gpa:0, roi:(scoreOf(S) - g.cash) / g.cash};
  const sum = k => H.reduce((a, h) => a + (h[k] || 0), 0);
  const rev = Math.max(1, sum('rev')), gm = (sum('rev') - sum('gs')) / rev;
  const online = sum('online'), ads = sum('ads');
  const avgMargin = online ? H.reduce((a, h) => a + h.margin * h.online, 0) / online : 0;
  const adRatio = avgMargin > 0 && online ? (ads / online) / avgMargin : (ads > 0 ? 9 : 0);
  const stockLoss = (sum('waste') + sum('stockLost')) / rev;
  const peopleLoss = (sum('idleCost') + sum('staffLost')) / rev;
  const supLoss = (sum('vans') + sum('pen')) / rev;
  const negM = H.filter(h => h.neg).length, interest = sum('interest');
  const avgQ = H.length ? H.reduce((a, h) => a + h.q, 0) / H.length : 1;
  const avgP = H.length ? H.reduce((a, h) => a + h.price, 0) / H.length : g.ref;
  const mktP = H.length ? H.reduce((a, h) => a + (h.avgP || g.ref), 0) / H.length : g.ref;
  const share = H.length ? H.reduce((a, h) => a + h.share, 0) / H.length : 0;
  const areas = [
    {k:'price', ic:'💰', n:'Pricing and margin', grade:grade(gm, [.45, .36, .27, .15]),
     txt:`Gross margin ${pct(gm)}: of every 100 zł of sales, ${Math.round(gm * 100)} zł was left after paying for the goods. Your average price ${zl2(avgP)} vs market ${zl2(mktP)}.`,
     better: gm < .3 ? 'Raise the price a little or buy cheaper (agreements, importer). A low price only pays if it brings many more customers.'
           : share < 100 / (g.nt + (g.bots || 0)) * .6 ? 'Good margin, but few customers: test a slightly lower price or more ads.' : 'Well done: keep checking the market average price every month.'},
    {k:'stock', ic:'📦', n:'Stock planning', grade:grade(stockLoss, [.03, .06, .1, .18], true),
     txt:`Spoiled goods ${zl(sum('waste'))} and profit lost to empty shelves ${zl(sum('stockLost'))}.`,
     better: sum('stockLost') > sum('waste') ? 'You often ran out. Plan stock from last month’s demand (the hint under “Units to buy”) plus a small safety stock.'
           : sum('waste') > 0 ? 'Too much stock spoiled. Buy closer to real demand, use the fresh organic farm for perishable goods or an ERP system.' : 'Stock was well planned.'},
    {k:'people', ic:'👥', n:'Staff and capacity', grade:grade(peopleLoss, [.03, .06, .1, .18], true),
     txt:`Idle workers cost ${zl(sum('idleCost'))}; orders lost because the team was too busy ${zl(sum('staffLost'))}.`,
     better: sum('staffLost') > sum('idleCost') ? 'Hire before busy months (Christmas, Black Friday) or invest in an ERP system or packing machine.'
           : sum('idleCost') > 0 ? 'You paid for workers you did not need. Match workers to expected orders (one worker ≈ 300 orders).' : 'Staff matched the work well.'},
    {k:'mkt', ic:'📣', n:'Marketing', grade: ads <= 0 ? 'C' : grade(adRatio, [.2, .35, .55, .85], true),
     txt: online ? `Ads cost ${zl(ads / online)} per online order; one order earned about ${zl(avgMargin)} before ads.` : 'No online orders.',
     better: ads <= 0 ? 'Without ads, customers do not find you. The first few hundred złoty of ads work best.'
           : adRatio > .55 ? 'Ads were too expensive for the orders they brought. Spend less, or only in busy months.' : 'Ads were good value.'},
    {k:'sup', ic:'🚚', n:'Suppliers and delivery vans', grade:grade(supLoss, [.01, .025, .045, .07], true),
     txt:`Van fees ${zl(sum('vans'))}, agreement penalties ${zl(sum('pen'))}. Average quality ${starTxt(avgQ)}.`,
     better: sum('vanAvoid') > 0 ? `Delivery agreements with your regular suppliers would have saved ${zl(sum('vanAvoid'))} in van fees.`
           : sum('pen') > 0 ? 'Only sign agreements you can keep: buy the promised amount every month.' : 'Suppliers were managed well.'},
    {k:'fin', ic:'🏦', n:'Cash and finance', grade:negM === 0 ? (interest < rev * .01 ? 'A' : 'B') : negM === 1 ? 'C' : negM === 2 ? 'D' : 'E',
     txt:`Months with cash below zero: ${negM}. Interest paid: ${zl(interest)}.`,
     better: negM ? 'Check “Cash before any sales” in your plan. Take a loan before cash goes below zero – overdraft costs 3% a month, a loan 1.5%.' : 'Cash was always positive.'}
  ];
  const leaks = [
    ['Lost sales: empty shelves', sum('stockLost')], ['Lost sales: team too busy', sum('staffLost')], ['Spoiled goods', sum('waste')],
    ['Workers with little to do', sum('idleCost')], ['Van fees an agreement would save', sum('vanAvoid')], ['Agreement penalties', sum('pen')],
    ['Ads that cost more than they earned', sum('adsExcess')], ['Overdraft and loan interest', interest]
  ].filter(x => x[1] > 0.5).sort((a, b) => b[1] - a[1]);
  const pts = {A:4, B:3, C:2, D:1, E:0};
  const gpa = areas.reduce((a, x) => a + pts[x.grade], 0) / areas.length;
  return {areas, leaks, leakTotal:leaks.reduce((a, x) => a + x[1], 0), gpa, roi:(scoreOf(S) - g.cash) / g.cash};
}
