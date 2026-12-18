'use strict';
/* ===== animations: month intro, market day, counters, charts, podium, confetti ===== */
const FX = (() => {
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = () => document.getElementById('fx');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const R = (a, b) => a + Math.random() * (b - a);

  /* particle sets: emoji + how they move */
  const PARTS = {
    winter:{e:['❄️','❄','❅','❆'], mv:'fall'}, spring:{e:['🌸','🌼','🌷'], mv:'fall'}, summer:{e:['✨','☀️','🌻'], mv:'rise'}, autumn:{e:['🍂','🍁','🍃'], mv:'fall'},
    calm:{e:['☁️','🌤️'], mv:'drift'}, gifts:{e:['🎁','🎄','⭐','🔔'], mv:'fall'}, carts:{e:['🛒','📦'], mv:'drive'}, cafe:{e:['☕','🥐','🧁'], mv:'rise'},
    parcels:{e:['📦','🚚'], mv:'drive'}, tags:{e:['🏷️','💸','%'], mv:'fall'}, heat:{e:['🔥','🥵','☀️'], mv:'rise'}, bags:{e:['🛍️','💳','🏷️'], mv:'fall'},
    stars:{e:['⭐','✨','🌟'], mv:'pop'}, rain:{e:['💧','🌧️'], mv:'rainfall'}, vans:{e:['🚚','⛽','🚐'], mv:'drive'}, storm:{e:['⚡','🌩️','🌾'], mv:'pop'},
    alert:{e:['🚨','⚠️','📺'], mv:'pop'}, strike:{e:['✊','📢','🪧'], mv:'pop'}, eggs:{e:['🥚','🐣','🐰','🌷'], mv:'rise'}, coins:{e:['🪙','💰','📈'], mv:'fall'},
    hearts:{e:['❤️','📱','👍','🔥'], mv:'rise'}, party:{e:['🎉','🎊','🛍️'], mv:'pop'}, money:{e:['🪙','💶','💰'], mv:'fall'}
  };
  function particles(host, kind, n){
    if (REDUCE) return;
    const P = PARTS[kind] || PARTS.calm, W = host.clientWidth || innerWidth, H = host.clientHeight || innerHeight;
    for (let i = 0; i < n; i++){
      const s = document.createElement('span');
      s.className = 'ptc'; s.textContent = P.e[i % P.e.length];
      s.style.fontSize = R(18, 40) + 'px';
      host.appendChild(s);
      const dur = R(3500, 7500), delay = R(0, 2500);
      let kf;
      if (P.mv === 'fall' || P.mv === 'rainfall'){
        const x = R(0, W), dx = R(-80, 80);
        kf = [{transform:`translate(${x}px,-60px) rotate(0deg)`}, {transform:`translate(${x + dx}px,${H + 60}px) rotate(${R(-360, 360)}deg)`}];
        if (P.mv === 'rainfall') kf = [{transform:`translate(${x}px,-60px)`}, {transform:`translate(${x - 40}px,${H + 60}px)`}];
      } else if (P.mv === 'rise'){
        const x = R(0, W);
        kf = [{transform:`translate(${x}px,${H + 40}px) scale(.6)`, opacity:0}, {opacity:1, offset:.2}, {transform:`translate(${x + R(-60, 60)}px,${H * R(.1, .5)}px) scale(1.1)`, opacity:0}];
      } else if (P.mv === 'drive'){
        const y = R(H * .55, H - 50);
        kf = [{transform:`translate(${W + 60}px,${y}px)`}, {transform:`translate(-120px,${y}px)`}];
      } else if (P.mv === 'drift'){
        const y = R(20, H * .5);
        kf = [{transform:`translate(-120px,${y}px)`}, {transform:`translate(${W + 60}px,${y + R(-20, 20)}px)`}];
      } else { /* pop */
        const x = R(0, W), y = R(0, H);
        kf = [{transform:`translate(${x}px,${y}px) scale(0)`, opacity:0}, {transform:`translate(${x}px,${y}px) scale(1.4)`, opacity:1, offset:.3}, {transform:`translate(${x}px,${y - 40}px) scale(.8)`, opacity:0}];
      }
      s.animate(kf, {duration:P.mv === 'rainfall' ? dur / 3 : dur, delay, fill:'backwards', iterations:Infinity, easing:P.mv === 'drive' || P.mv === 'drift' ? 'linear' : 'ease-in-out'});
    }
  }
  function open(cls, html){
    const b = box();
    b.innerHTML = `<div class="fx-bg ${cls}"></div><div class="fx-parts"></div><button class="fx-skip" type="button">Skip ✕</button>${html}`;
    b.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    return b;
  }
  function close(){
    const b = box(); b.classList.add('hidden'); b.innerHTML = ''; document.body.style.overflow = '';
  }
  function waitClose(b, auto){
    return new Promise(res => {
      let done = false, t = null;
      const fin = () => { if (done) return; done = true; clearTimeout(t); document.removeEventListener('keydown', key); close(); res(); };
      const key = e => { if (e.key === 'Escape' || ((e.key === 'Enter' || e.key === ' ') && !(e.target.closest && e.target.closest('[data-fx-keep]')))){ e.preventDefault(); b.dataset.how = e.key === 'Escape' ? 'skip' : 'go'; fin(); } };
      b.querySelectorAll('.fx-skip').forEach(x => x.addEventListener('click', () => { b.dataset.how = 'skip'; }));
      b.querySelectorAll('[data-fx-go]').forEach(x => x.addEventListener('click', () => { b.dataset.how = 'go'; }));
      b.querySelectorAll('.fx-skip,[data-fx-go]').forEach(x => x.onclick = fin);
      document.addEventListener('keydown', key);
      if (auto) t = setTimeout(fin, auto);
      const go = b.querySelector('[data-fx-go]'); if (go) setTimeout(() => go.focus(), 50);
    });
  }

  /* ---------- month intro: calendar page + scenario of the month ---------- */
  function intro(o){
    /* o: {cal, m, months, ev, season (factor), btn} */
    const sn = seasonOf(o.cal), ev = o.ev;
    const sTxt = o.season && o.season !== 1 ? ` · season demand ${o.season > 1 ? '+' : '−'}${Math.round(Math.abs(o.season - 1) * 100)}%` : '';
    const b = open('fx-' + sn, `<div class="fx-card" role="dialog" aria-label="Month ${o.m}: ${esc(ev.t)}">
        <div class="cal"><div class="ctop">Month ${o.m} of ${o.months}</div><div class="cname">${CAL[o.cal]}</div><div class="cseason">${SEASON_IC[sn]} ${sn[0].toUpperCase() + sn.slice(1)}${sTxt}</div></div>
        <div class="evc"><div class="eic">${ev.ic}</div><h2>${esc(ev.t)}</h2><p>${esc(ev.d)}</p></div>
        ${o.extra || ''}
        <button class="btn big" type="button" data-fx-go>${esc(o.btn || 'Let’s plan this month →')}</button></div>`);
    const parts = b.querySelector('.fx-parts');
    particles(parts, sn, 14);
    setTimeout(() => particles(parts, ev.fx, 16), 700);
    return waitClose(b, REDUCE ? 0 : 0);
  }

  /* ---------- market day: customers walk to the shops ---------- */
  function market(o){
    /* o: {title, shops:[{n, ic, share(0..1), col, me}], outside (0..1)} */
    if (REDUCE) return Promise.resolve();
    const shops = o.shops.concat([{n:'Supermarkets', ic:'🏬', share:o.outside, col:'#9aa5ad'}]);
    const b = open('fx-market', `<div class="mk"><h2>${esc(o.title || 'The market is open…')}</h2><p class="sub">Customers compare price, delivery, quality and ads</p>
      <div class="door">🧑‍🤝‍🧑</div>
      <div class="stalls">${shops.map(s => `<div class="stall ${s.me ? 'me' : ''}"><div class="ico">${s.ic}</div><div class="nm">${esc(s.n)}</div><div class="bar" style="background:${s.col}"></div><div class="pc" data-pc="${s.share}">0%</div></div>`).join('')}</div></div>`);
    const mk = b.querySelector('.mk');
    const stalls = [...b.querySelectorAll('.stall')];
    const W = mk.clientWidth, H = mk.clientHeight;
    const N = 70, tot = shops.reduce((a, s) => a + s.share, 0) || 1;
    let acc = 0;
    const r0 = mk.getBoundingClientRect();
    shops.forEach((s, i) => {
      const n = Math.round(N * s.share / tot);
      const sr = stalls[i].getBoundingClientRect();
      const tx = sr.left - r0.left + sr.width / 2 - 7, ty = sr.top - r0.top - 10;
      for (let k = 0; k < n; k++){
        const d = document.createElement('i'); d.className = 'dot'; d.style.background = s.col; mk.appendChild(d);
        const sx = W / 2 + R(-30, 30), sy = H * .3;
        d.animate([{transform:`translate(${sx}px,${sy}px) scale(.3)`, opacity:0}, {opacity:1, offset:.15},
                   {transform:`translate(${(sx + tx) / 2 + R(-60, 60)}px,${(sy + ty) / 2}px) scale(1)`, offset:.55},
                   {transform:`translate(${tx + R(-24, 24)}px,${ty + R(-6, 6)}px) scale(.8)`, opacity:.95}],
                  {duration:R(1300, 1900), delay:(acc + k) * 22 % 1500, fill:'forwards', easing:'ease-in-out'});
      }
      acc += n;
    });
    setTimeout(() => b.querySelectorAll('[data-pc]').forEach(el => countTo(el, +el.dataset.pc * 100, v => Math.round(v) + '%', 900)), 1500);
    return new Promise(res => {
      let done = false;
      const fin = () => { if (done) return; done = true; close(); res(); };
      b.querySelector('.fx-skip').onclick = fin;
      setTimeout(fin, 3600);
    });
  }

  /* ---------- final: big trophy ---------- */
  function finale(o){
    const b = open('fx-final', `<div class="fx-card"><div class="evc" style="animation-delay:.1s"><div class="eic">${o.ic || '🏆'}</div><h2>${esc(o.title)}</h2><p>${esc(o.text || '')}</p></div>
      <button class="btn big" type="button" data-fx-go>See the results →</button></div>`);
    particles(b.querySelector('.fx-parts'), 'party', 22);
    particles(b.querySelector('.fx-parts'), 'money', 10);
    confetti();
    return waitClose(b);
  }

  /* ---------- small helpers used on normal pages ---------- */
  function countTo(el, to, fmt, dur){
    if (REDUCE){ el.textContent = fmt(to); return; }
    const t0 = performance.now(); dur = dur || 1100;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const FMT = {zl:v => zl(v), nf:v => nf(v), pct:v => Math.round(v) + '%'};
  function counters(root){
    root.querySelectorAll('[data-cnt]').forEach((el, i) => setTimeout(() => countTo(el, +el.dataset.cnt, FMT[el.dataset.fmt || 'nf'] || FMT.nf), i * 90));
    root.querySelectorAll('.kpi').forEach((el, i) => el.style.animationDelay = (i * .09) + 's');
    root.querySelectorAll('[data-w]').forEach(el => { requestAnimationFrame(() => requestAnimationFrame(() => el.style.width = el.dataset.w)); });
    root.querySelectorAll('.gcard').forEach((el, i) => el.style.animationDelay = (.2 + i * .18) + 's');
  }
  /* line chart: series = [{n, col, pts:[v...], me}] over x labels */
  function lineChart(series, labels, o){
    o = o || {};
    const W = 640, H = 260, L = 64, Rr = 14, T = 14, B = 30;
    const all = series.flatMap(s => s.pts).concat(o.zero ? [0] : []);
    let lo = Math.min(...all), hi = Math.max(...all); if (hi === lo){ hi += 1; lo -= 1; }
    const pad = (hi - lo) * .08; lo -= pad; hi += pad;
    const X = i => L + (labels.length > 1 ? i * (W - L - Rr) / (labels.length - 1) : (W - L - Rr) / 2);
    const Y = v => T + (hi - v) * (H - T - B) / (hi - lo);
    const ticks = 4, ax = [];
    for (let i = 0; i <= ticks; i++){ const v = lo + (hi - lo) * i / ticks; ax.push(`<line class="ax" x1="${L}" x2="${W - Rr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${o.fmt ? o.fmt(v) : nf(v)}</text>`); }
    const xl = labels.map((t, i) => `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${esc(t)}</text>`).join('');
    const lines = series.map(s => {
      const d = s.pts.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      let len = 0; for (let i = 1; i < s.pts.length; i++) len += Math.hypot(X(i) - X(i - 1), Y(s.pts[i]) - Y(s.pts[i - 1]));
      const dots = s.pts.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="${s.me ? 5 : 3.5}" fill="${s.col}"><title>${esc(s.n)}: ${o.fmt ? o.fmt(v) : nf(v)}</title></circle>`).join('');
      return `<path class="ln" d="${d}" stroke="${s.col}" style="--len:${Math.ceil(len) + 2};stroke-width:${s.me ? 4.5 : 2.5}"/>${dots}`;
    }).join('');
    const zero = o.zero && lo < 0 && hi > 0 ? `<line x1="${L}" x2="${W - Rr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--red)" stroke-dasharray="4 4"/>` : '';
    return `<svg class="chart draw" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Chart')}">${ax.join('')}${zero}${xl}${lines}</svg>` +
      (series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.col}"></i>${esc(s.n)}</span>`).join('')}</div>` : '');
  }
  function podium(list){
    /* list sorted best first: [{n, ic, v}] */
    const order = [1, 0, 2].filter(i => list[i]);
    const hts = {0:'100%', 1:'72%', 2:'52%'}, med = ['🥇','🥈','🥉'];
    return `<div class="podium">${order.map(i => `<div class="pod p${i + 1}"><div class="medal" style="animation-delay:${1.2 + (2 - i) * .3}s">${med[i]}</div><div class="who" style="animation-delay:${1 + (2 - i) * .3}s">${list[i].ic || ''} ${esc(list[i].n)}</div><div class="sc num" style="animation-delay:${1 + (2 - i) * .3}s">${zl(list[i].v)}</div><div class="blk" data-h="${hts[i]}">${i + 1}</div></div>`).join('')}</div>`;
  }
  function raisePodium(root){
    const blks = root.querySelectorAll('.pod .blk');
    blks.forEach(b => { b.style.height = '0'; requestAnimationFrame(() => requestAnimationFrame(() => b.style.height = `calc(${b.dataset.h} - 70px)`)); });
  }
  /* confetti on a canvas */
  function confetti(){
    if (REDUCE) return;
    let c = document.getElementById('confetti');
    if (!c){ c = document.createElement('canvas'); c.id = 'confetti'; document.body.appendChild(c); }
    const ctx = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
    const cols = ['#0a8a2a','#f2c230','#1f5fbf','#c0362c','#7b3fbf','#ff8fb1','#5fc274'];
    const ps = Array.from({length:180}, () => ({x:W / 2 + R(-80, 80), y:H * .35, vx:R(-9, 9), vy:R(-15, -4), r:R(4, 9), c:cols[Math.floor(R(0, cols.length))], a:R(0, 6), va:R(-.3, .3)}));
    const t0 = performance.now();
    const step = t => {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(p => { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
      if (t - t0 < 4200) requestAnimationFrame(step); else ctx.clearRect(0, 0, W, H);
    };
    requestAnimationFrame(step);
  }
  return {intro, market, finale, counters, countTo, lineChart, podium, raisePodium, confetti, REDUCE};
})();
