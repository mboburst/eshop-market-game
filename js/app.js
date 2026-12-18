'use strict';
/* ===== screens: home, setup, teacher, team, practice ===== */
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } };
const lsSet = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } };
async function copyText(t, btn){
  try { await navigator.clipboard.writeText(t); const o = btn.textContent; btn.textContent = 'Copied ✓'; setTimeout(() => btn.textContent = o, 1500); }
  catch(e){ btn.textContent = 'Select the text and press Ctrl+C'; }
}
function show(id){ ['home', 'setup', 'teacher', 'team'].forEach(x => $(x).classList.toggle('hidden', x !== id)); window.scrollTo(0, 0); }
const monthLbl = (g, m) => `${CAL[calOf(g, m)]} (month ${m} of ${g.months})`;
const repStars = r => { const s = Math.round(clamp((r - .6) / .7 * 5, 0, 5)); return '★'.repeat(s) + '☆'.repeat(5 - s); };
const evOpt = (sel, allowRandom) => (allowRandom ? `<option value="-1" ${sel === RANDOM ? 'selected' : ''}>🎲 Random</option>` : '') +
  EV.map((x, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${x.ic} ${esc(x.t)}</option>`).join('');
const TK = 'eshop2-teacher', SK = 'eshop2-solo';

/* ================= SETUP ================= */
let setupMode = 'teacher', planSel = [], presetK = 'calm';
function openSetup(mode){
  setupMode = mode;
  $('roleLbl').textContent = mode === 'solo' ? 'Practice game: setup' : 'Market screen: new game';
  document.querySelectorAll('#setup [data-only]').forEach(el => el.classList.toggle('hidden', el.dataset.only !== mode));
  $('sGo').textContent = mode === 'solo' ? 'Start the practice game →' : 'Create the game';
  $('sProd').innerHTML = PROD.map((p, i) => `<option value="${i}">${p.ic} ${p.n}</option>`).join('');
  $('sNt').innerHTML = [2,3,4,5,6,7,8].map(n => `<option ${n === 4 ? 'selected' : ''}>${n}</option>`).join('');
  $('sBots').innerHTML = (mode === 'solo' ? [1,2,3] : [0,1,2,3]).map(n => `<option value="${n}" ${n === (mode === 'solo' ? 3 : 0) ? 'selected' : ''}>${n ? n + ' (' + BOTS.slice(0, n).map(b => b.n).join(', ') + ')' : 'None'}</option>`).join('');
  $('sMonths').innerHTML = [3,4,5,6,7,8,9,10,11,12].map(n => `<option ${n === 6 ? 'selected' : ''}>${n}</option>`).join('');
  $('sStart').innerHTML = CAL.map((c, i) => `<option value="${i}">${c}</option>`).join('');
  const setProd = () => { const p = PROD[+$('sProd').value]; $('sCost').value = p.cost; $('sRef').value = p.ref; $('sPer').value = p.per; $('sSpoil').value = p.spoil; };
  $('sProd').onchange = setProd; setProd();
  $('sSize').value = 500; $('sCash').value = 30000; $('sWage').value = 4500;
  $('sBase').value = location.href.split('#')[0];
  const names = () => { const n = +$('sNt').value; $('sNames').innerHTML = Array.from({length:n}, (_, i) => `<input type="text" data-nm="${i}" value="Team ${i + 1}" aria-label="Name of team ${i + 1}" maxlength="24">`).join(''); };
  $('sNt').onchange = names; names();
  $('sPresets').innerHTML = PRESETS.map(p => `<button type="button" data-pre="${p.k}">${esc(p.n)}</button>`).join('');
  $('sEvList').innerHTML = EV.map(x => `<div><b>${x.ic} ${esc(x.t)}</b>${esc(x.d)}</div>`).join('');
  applyPreset('calm');
  show('setup');
}
function applyPreset(k){
  const p = PRESETS.find(x => x.k === k); presetK = k;
  $('sStart').value = p.start;
  planSel = presetPlan(p, 12);
  drawSetupPlan();
}
function drawSetupPlan(){
  const n = +$('sMonths').value, st = +$('sStart').value;
  document.querySelectorAll('[data-pre]').forEach(b => b.classList.toggle('on', b.dataset.pre === presetK));
  $('sPlan').innerHTML = Array.from({length:n}, (_, i) => { const c = (st + i) % 12, v = planSel[i] ?? RANDOM;
    return `<div class="pm"><span class="pic">${v >= 0 ? EV[v].ic : '🎲'}</span><span class="pt">Month ${i + 1} <span>· ${CAL[c]}</span></span>
      <select data-pl="${i}" aria-label="Scenario for month ${i + 1}">${evOpt(v, true)}</select></div>`; }).join('');
}
$('sPresets').addEventListener('click', e => { const b = e.target.closest('[data-pre]'); if (b) applyPreset(b.dataset.pre); });
$('sMonths').onchange = drawSetupPlan;
$('sStart').onchange = () => { presetK = ''; drawSetupPlan(); };
$('sPlan').addEventListener('change', e => { const s = e.target.closest('[data-pl]'); if (!s) return; planSel[+s.dataset.pl] = +s.value; presetK = ''; drawSetupPlan(); });
$('sBack').onclick = () => showHome();
function readSetup(){
  const salt = Math.random().toString(36).slice(2, 7).padEnd(5, 'x');
  const em = $('sEmail').value.trim(), months = +$('sMonths').value;
  const g = {nt:setupMode === 'solo' ? 1 : +$('sNt').value, prod:+$('sProd').value, cost:clamp(+$('sCost').value || 1, .5, 999), ref:clamp(+$('sRef').value || 2, 1, 999),
    per:clamp(Math.round(+$('sPer').value || 1), 1, 10), spoil:clamp(Math.round(+$('sSpoil').value || 0), 0, 90), size:clamp(Math.round(+$('sSize').value || 500), 100, 1500),
    sens:+$('sSens').value, months, cash:clamp(Math.round((+$('sCash').value || 30000) / 1000) * 1000, 5000, 500000),
    wage:clamp(Math.round((+$('sWage').value || 4500) / 100) * 100, 1000, 20000), salt, email:setupMode === 'teacher' && /^[^\s@<>"']+@[^\s@<>"']+$/.test(em) ? em : '',
    start:+$('sStart').value, bots:+$('sBots').value, season:$('sSeason').checked, plan:[]};
  /* random months get a fixed surprise now, so the plan is known to the teacher */
  g.plan = Array.from({length:months}, (_, i) => { const v = planSel[i] ?? RANDOM; return v >= 0 ? v : 1 + fnv(salt + ':ev:' + (i + 1)) % (EV.length - 1); });
  return g;
}
$('sGo').onclick = () => {
  const g = readSetup();
  if (setupMode === 'solo'){
    const me = Object.assign(newTeamState(g), {d:defaultD(g), sub:null});
    SOLO = {g, me, bots:Array.from({length:g.bots}, () => newTeamState(g)), months:{}};
    lsSet(SK, SOLO); startSolo();
  } else {
    const names = [...document.querySelectorAll('[data-nm]')].map((x, i) => x.value.trim() || `Team ${i + 1}`);
    const teams = {}; for (let t = 1; t <= g.nt; t++) teams[t] = newTeamState(g);
    TS = {g, names, base:$('sBase').value.trim().split('#')[0] || location.href.split('#')[0], month:1, stage:'collect', plan:g.plan.slice(), decs:{}, hist:{}, teams,
          bots:Array.from({length:g.bots}, () => newTeamState(g))};
    saveTS(); showTeacher();
  }
};

/* ================= TEACHER ================= */
let TS = lsGet(TK), tUnlocked = false;
if (TS && !(TS.g && TS.g.plan)) TS = null;
try { tUnlocked = sessionStorage.getItem('eshop-pin-ok') === '1'; } catch(e){}
const saveTS = () => lsSet(TK, TS);
const shopName = (id) => id[0] === 'b' ? BOTS[+id.slice(1)].n + ' (computer)' : TS.names[+id.slice(1) - 1];
const shopIc = id => id[0] === 'b' ? BOTS[+id.slice(1)].ic : '👥';
const allIds = () => Object.keys(TS.teams).map(t => 't' + t).concat(TS.bots.map((_, i) => 'b' + i));
const stateOf = id => id[0] === 'b' ? TS.bots[+id.slice(1)] : TS.teams[+id.slice(1)];
const colOf = id => id[0] === 'b' ? TEAM_COL[8 + +id.slice(1)] : TEAM_COL[+id.slice(1) - 1];
function startNext(){ TS.month++; TS.decs = {}; TS.stage = 'collect'; if (TS.tm && TS.tm.m !== TS.month) TS.tm = null; }
function addCodes(text){
  const g = TS.g, found = findCodes(g, text, 'D', DEC_N);
  let ok = 0, wrong = 0;
  const bad = String(text).trim() && !found.length ? 1 : 0;
  if (TS.stage === 'done' && found.some(r => r.vals[0] === TS.month + 1)) startNext();
  found.forEach(r => {
    const x = valsD(r.vals);
    if (TS.stage !== 'collect' || x.month !== TS.month){ wrong++; return; }
    TS.decs[r.team] = {d:fixD(g, x.d)}; ok++;
  });
  if (ok || wrong) saveTS();
  return {ok, bad, wrong};
}
function showTeacher(){
  $('roleLbl').textContent = 'Market screen (teacher)';
  show('teacher');
  $('tLock').classList.toggle('hidden', tUnlocked);
  $('tPlay').classList.toggle('hidden', !tUnlocked || !TS);
  if (!tUnlocked){ setTimeout(() => $('tPin').focus(), 50); return; }
  if (!TS){ openSetup('teacher'); return; }
  drawTeacher();
}
function drawTeacher(){
  const g = TS.g, gs = encGame(g);
  $('linkTbl').innerHTML = TS.names.map((n, i) => { const link = `${TS.base}#t${i + 1}-${gs}`;
    return `<tr><td style="width:150px"><b>${esc(n)}</b></td><td><input type="text" readonly value="${esc(link)}" aria-label="Link for ${esc(n)}"></td><td style="width:90px"><button class="btn" data-copy="${esc(link)}">Copy</button></td></tr>`; }).join('');
  if (!Object.keys(TS.hist).length) $('tLinksBox').open = true;
  const final = TS.stage === 'final';
  const showM = TS.stage === 'done' ? TS.month + 1 : TS.month;
  const ev = EV[TS.plan[showM - 1]] || EV[0];
  $('tNews').innerHTML = final ? `<span class="nic">🏆</span><h2>The game is over</h2><p>Every team can see its final score and report card. The ranking is below.</p>`
    : `<span class="nic">${ev.ic}</span><h2>${TS.stage === 'done' ? 'Next: ' : ''}${esc(monthLbl(g, showM))}: ${esc(ev.t)}</h2><p>${esc(ev.d)}</p><button class="btn" id="tIntro" type="button">▶ Show on projector</button>`;
  const ib = $('tIntro'); if (ib) ib.onclick = () => projector(showM, ev);
  drawTimer();
  $('tCollect').classList.toggle('hidden', final);
  $('tCollectTitle').textContent = `${CAL[calOf(g, showM)]} – month ${showM}: collect decision codes`;
  $('tRunRow').classList.toggle('hidden', TS.stage !== 'collect');
  $('tDoneNote').classList.toggle('hidden', TS.stage !== 'done');
  $('tChips').innerHTML = TS.stage === 'collect' ? TS.names.map((n, i) => `<span class="chip ${TS.decs[i + 1] ? 'ok' : ''}">${TS.decs[i + 1] ? '✓ ' : ''}${esc(n)}</span>`).join('')
    + TS.bots.map((_, i) => `<span class="chip ok">🤖 ${esc(BOTS[i].n)}</span>`).join('') : '';
  const have = Object.keys(TS.decs).length;
  $('tRun').disabled = have === 0;
  $('tRunNote').textContent = have < g.nt ? `${have} of ${g.nt} teams ready. A team without a code sells nothing this month.` : 'All teams are ready.';
  $('tResults').classList.toggle('hidden', TS.stage === 'collect' || !TS.lastRun);
  if (TS.stage !== 'collect' && TS.lastRun) drawResults();
  $('tFinal').classList.toggle('hidden', !final);
  if (final) drawTFinal();
  drawTPlan(); drawDetails(); drawStand(); drawAllCodes();
}
/* ---------- projector: month intro + planning timer (countdown) + stopwatch (time spent) ---------- */
const TMIN = [3, 5, 10, 15, 20, 30];
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const tmEl = () => TS && TS.tm ? TS.tm.acc + (TS.tm.run ? Date.now() - TS.tm.run : 0) : 0;
let tmTick = null, tmBeeped = false;
async function projector(m, ev){
  const g = TS.g, cur = TS.tm && TS.tm.m === m, mins = TS.tmin || 10;
  const extra = cur ? `<p class="fx-tmnote">⏳ Planning timer is running: ${mmss(TS.tm.dur - tmEl())} left</p>`
    : `<div class="fx-tm" data-fx-keep><span>Planning time</span><div class="fx-tmb">${TMIN.map(n => `<button type="button" data-tmin="${n}" class="${n === mins ? 'on' : ''}">${n} min</button>`).join('')}<button type="button" data-tmin="0" class="${mins === 0 ? 'on' : ''}">No timer</button></div></div>`;
  let pick = mins;
  const p = FX.intro({cal:calOf(g, m), m, months:g.months, ev, season:seasonF(g, m), btn:cur ? 'Show the timer →' : 'Start planning →', extra});
  const fx = $('fx'); delete fx.dataset.how;
  fx.querySelectorAll('[data-tmin]').forEach(b => b.onclick = () => { pick = +b.dataset.tmin; fx.querySelectorAll('[data-tmin]').forEach(x => x.classList.toggle('on', x === b)); });
  await p;
  if (fx.dataset.how !== 'go') return;
  if (!cur){
    TS.tmin = pick;
    if (!pick){ TS.tm = null; saveTS(); drawTimer(); return; }
    TS.tm = {m, dur:pick * 60000, acc:0, run:Date.now()}; tmBeeped = false; saveTS();
  }
  drawTimer(); tmBig(true);
}
function tmStop(){ if (TS && TS.tm && TS.tm.run){ TS.tm.acc = tmEl(); TS.tm.run = null; } }
function drawTimer(){
  const on = !!(TS && TS.tm) && tUnlocked && !$('teacher').classList.contains('hidden');
  $('tmMini').classList.toggle('hidden', !on || !$('tmBig').classList.contains('hidden'));
  if (!on){ $('tmBig').classList.add('hidden'); clearInterval(tmTick); tmTick = null; return; }
  if (!tmTick) tmTick = setInterval(tmPaint, 250);
  tmPaint();
}
function tmPaint(){
  if (!TS || !TS.tm || $('teacher').classList.contains('hidden')){ drawTimer(); return; }
  const T = TS.tm, el = tmEl(), left = T.dur - el, over = left < 0, done = !!TS.hist[T.m];
  const cd = over ? '+' + mmss(-left) : mmss(left), sw = mmss(el);
  const ready = TS.stage === 'collect' && TS.month === T.m ? Object.keys(TS.decs).length : 0, nt = TS.g.nt, pct = Math.min(100, 100 * el / T.dur);
  const state = done ? 'Market closed' : !T.run ? 'Paused' : over ? 'Time is up!' : left < 60000 ? 'Last minute!' : 'Time left to plan';
  [['tmMini', 'tmm'], ['tmBig', 'tmb']].forEach(([id, p]) => {
    const box = $(id); box.classList.toggle('over', over && !done); box.classList.toggle('low', !over && left < 60000 && !done); box.classList.toggle('paused', !T.run);
    box.querySelector(`.${p}-cd`).textContent = cd;
    box.querySelector(`.${p}-sw`).textContent = sw;
    box.querySelector(`.${p}-st`).textContent = state;
    const r = box.querySelector(`.${p}-ready`); if (r) r.textContent = done ? `Planning took ${sw}` : `${ready} of ${nt} teams sent their codes`;
    const bar = box.querySelector(`.${p}-bar i`); if (bar) bar.style.width = pct + '%';
    box.querySelectorAll('[data-tm="pause"]').forEach(b => { b.textContent = T.run ? '⏸ Pause' : '▶ Resume'; b.disabled = done; });
  });
  $('tmBig').querySelector('.tmb-m').textContent = `${monthLbl(TS.g, T.m)} · ${(EV[TS.plan[T.m - 1]] || EV[0]).t}`;
  if (over && !tmBeeped && T.run && !done){ tmBeeped = true; beep(); }
}
function tmBig(show){ $('tmBig').classList.toggle('hidden', !show); document.body.style.overflow = show ? 'hidden' : ''; drawTimer(); }
function beep(){
  try { const A = new (window.AudioContext || window.webkitAudioContext)();
    [0, .35, .7].forEach(t => { const o = A.createOscillator(), v = A.createGain(); o.frequency.value = 880; o.connect(v); v.connect(A.destination);
      v.gain.setValueAtTime(.0001, A.currentTime + t); v.gain.exponentialRampToValueAtTime(.3, A.currentTime + t + .02); v.gain.exponentialRampToValueAtTime(.0001, A.currentTime + t + .28);
      o.start(A.currentTime + t); o.stop(A.currentTime + t + .3); });
    setTimeout(() => A.close(), 1500);
  } catch(e){}
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tm]'); if (!b || !TS || !TS.tm) return;
  const T = TS.tm, a = b.dataset.tm;
  if (a === 'pause'){ if (T.run) tmStop(); else T.run = Date.now(); }
  else if (a === 'plus') T.dur += 60000;
  else if (a === 'minus') T.dur = Math.max(60000, T.dur - 60000);
  else if (a === 'restart'){ T.acc = 0; T.run = Date.now(); tmBeeped = false; }
  else if (a === 'big') return tmBig(true);
  else if (a === 'small') return tmBig(false);
  else if (a === 'close'){ TS.tm = null; saveTS(); tmBig(false); return; }
  if (T.dur - tmEl() >= 0) tmBeeped = false;
  saveTS(); tmPaint();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('tmBig').classList.contains('hidden')) tmBig(false); });
function drawTPlan(){
  const g = TS.g, locked = TS.stage === 'final' ? g.months : TS.stage === 'done' ? TS.month + 1 : TS.month;
  $('tPlan').innerHTML = TS.plan.map((v, i) => { const m = i + 1, cur = (TS.stage === 'done' ? TS.month + 1 : TS.month) === m && TS.stage !== 'final';
    return `<div class="pm ${m < (TS.stage === 'done' ? TS.month + 1 : TS.month) || TS.stage === 'final' ? 'past' : ''} ${cur ? 'now' : ''}"><span class="pic">${EV[v].ic}</span><span class="pt">Month ${m} <span>· ${CAL[calOf(g, m)]}</span></span>` +
      (m > locked ? `<select data-tpl="${i}" aria-label="Scenario for month ${m}">${evOpt(v, false)}</select>` : `<span class="small">${esc(EV[v].t)}</span>`) + `</div>`; }).join('');
}
$('tPlan').addEventListener('change', e => { const s = e.target.closest('[data-tpl]'); if (!s) return; TS.plan[+s.dataset.tpl] = +s.value; saveTS(); drawTeacher(); });
function drawResults(){
  const g = TS.g, R = TS.hist[TS.lastRun];
  $('tResTitle').textContent = `${CAL[calOf(g, TS.lastRun)]} – month ${TS.lastRun} results`;
  $('tStat').innerHTML = `<div><span>Online orders, all shops</span><b class="num" data-cnt="${R.online}">0</b></div>
    <div><span>Bought in supermarkets instead</span><b class="num" data-cnt="${R.outsidePct}" data-fmt="pct">0</b></div>
    <div><span>Average online price</span><b class="num">${zl2(R.avgP || g.ref)}</b></div>
    <div><span>Teams in the market</span><b class="num">${R.codes.filter(c => !c.missed).length} of ${g.nt}</b></div>`
    + (R.time ? `<div><span>⏱ Planning time</span><b class="num">${mmss(R.time)}</b></div>` : '');
  const rows = R.rows.slice().sort((a, b) => b.share - a.share), mx = Math.max(1, ...rows.map(r => r.share));
  $('tRace').innerHTML = rows.map(r => `<div class="rc"><span>${esc(r.n)}</span><span class="tr"><i data-w="${Math.max(2, 100 * r.share / mx)}%" style="background:${r.col}">${r.ic || ''}</i></span><span class="num">${r.share}%</span></div>`).join('');
  $('tCodes').innerHTML = R.codes.map(c => `<li><b>${esc(TS.names[c.team - 1])}</b><span class="code">${group(c.code)}${c.missed ? ' <span class="mute small">(no decisions: zero sales)</span>' : ''}</span><button class="btn" data-copy="${c.code}">Copy</button></li>`).join('');
  $('tNext').classList.toggle('hidden', TS.stage !== 'done');
  FX.counters($('tResults'));
}
function marketAnim(R, title){
  const tot = Math.max(1, R.online);
  return FX.market({title, outside:R.outsidePct / 100,
    shops:R.rows.map(r => ({n:r.n.replace(' (computer)', ''), ic:r.ic, col:r.col, share:(r.online / tot) * (1 - R.outsidePct / 100)}))});
}
$('tReplay').onclick = () => { const R = TS.hist[TS.lastRun]; marketAnim(R, `${CAL[calOf(TS.g, TS.lastRun)]}: the market`); };
function drawTFinal(){
  const g = TS.g, ids = allIds();
  const list = ids.map(id => { const S = stateOf(id); return {id, n:shopName(id), ic:shopIc(id), v:scoreOf(S), S, rep:report(g, S)}; }).sort((a, b) => b.v - a.v);
  const best = list.filter(x => x.id[0] === 't').slice().sort((a, b) => b.rep.gpa - a.rep.gpa)[0];
  const labels = Array.from({length:g.months}, (_, i) => CAL[calOf(g, i + 1)].slice(0, 3));
  $('tFinal').innerHTML = `<h2>🏆 Final ranking</h2>${FX.podium(list)}
    <div class="scroll"><table class="tbl"><thead><tr><th>#</th><th>Shop</th><th class="r">Score</th><th class="r">Return on start cash</th>${report(g, list[0].S).areas.map(a => `<th title="${esc(a.n)}">${a.ic}</th>`).join('')}<th class="r">Money leaks</th></tr></thead><tbody>
    ${list.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(x.n)}</b></td><td class="r num">${zl(x.v)}</td><td class="r">${pct(x.rep.roi)}</td>${x.rep.areas.map(a => `<td><span class="gr g${a.grade}" style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:7px;color:#fff;font-weight:800">${a.grade}</span></td>`).join('')}<td class="r num">${zl(x.rep.leakTotal)}</td></tr>`).join('')}
    </tbody></table></div>
    <p class="mute small">💰 pricing · 📦 stock · 👥 staff · 📣 marketing · 🚚 suppliers · 🏦 finance. Money leaks = profit lost to empty shelves, waste, idle workers, avoidable van fees, expensive ads and interest.</p>
    ${best ? `<p style="font-size:18px"><b>Best managed team:</b> ${esc(best.n)} (average grade ${best.rep.gpa.toFixed(1)} of 4).</p>` : ''}
    <h3>Score month by month</h3>${FX.lineChart(list.map(x => ({n:x.n, col:colOf(x.id), pts:x.S.hist.map(h => h.score)})), labels, {fmt:v => nf(v / 1000) + 'k', label:'Score of every shop by month'})}`;
  FX.raisePodium($('tFinal'));
}
function drawAllCodes(){
  const months = Object.keys(TS.hist).map(Number).sort((a, b) => a - b);
  $('tAllCodesBox').classList.toggle('hidden', !months.length);
  $('tAllCodes').innerHTML = months.map(m => `<h3>Month ${m} (${CAL[calOf(TS.g, m)]})</h3><ul class="codes">` + TS.hist[m].codes.map(c =>
    `<li><b>${esc(TS.names[c.team - 1])}</b><span class="code">${group(c.code)}</span><button class="btn" data-copy="${c.code}">Copy</button></li>`).join('') + '</ul>').join('');
}
function drawStand(){
  const box = $('tStand'); if (box.classList.contains('hidden')) return;
  const list = allIds().map(id => ({id, S:stateOf(id)})).sort((a, b) => scoreOf(b.S) - scoreOf(a.S));
  box.innerHTML = `<table class="tbl"><thead><tr><th>Shop</th><th class="r">Score</th><th class="r">Cash</th><th class="r">Loan</th><th class="r">Stock</th><th>Reputation</th><th class="r">Workers</th><th>Investments</th><th>Agreements</th></tr></thead><tbody>` +
    list.map(x => `<tr><td><b>${esc(shopName(x.id))}</b></td><td class="r num">${zl(scoreOf(x.S))}</td><td class="r num">${zl(x.S.cash)}</td><td class="r num">${zl(x.S.loan)}</td><td class="r num">${nf(x.S.stock)}</td><td class="stars">${repStars(x.S.rep)}</td><td class="r">${x.S.emp}</td><td>${Object.keys(x.S.inv).map(k => INV[k].ic).join(' ') || '–'}</td><td>${Object.keys(x.S.agr || {}).map(k => SUPS[SUPK.indexOf(k)].ic).join(' ') || '–'}</td></tr>`).join('') + '</tbody></table>';
}
function decRow(n, d, r, H){
  if (!d) return `<tr><td>${esc(n)}</td><td colspan="10" class="mute">No decisions this month</td></tr>`;
  const dl = {pay:'Customer pays', free99:'Free from 99 zł', free:'Always free'};
  const ch = ['Own shop'].concat(d.alle ? ['Allegro'] : [], d.b2b ? ['B2B ' + d.b2bPrice + ' zł'] : []).join(', ');
  const sup = SUPS.filter(s => d.q[s.k]).map(s => `${s.ic} ${nf(d.q[s.k])}${d.agr && d.agr[s.k] ? ' 🤝' : ''}`).join('<br>') || '–';
  const inv = (d.buyInv || []).map(k => INV[k].ic + ' ' + INV[k].n).join(', ') || '–';
  return `<tr><td>${esc(n)}</td><td class="r num">${zl2(d.price)}</td><td>${ch}</td><td>${dl[d.deliv]}${d.carrier === 'locker' ? ', locker' : ''}${d.eco ? ', eco' : ''}</td><td>${sup}</td><td class="r">${d.emp}</td><td class="r num">${zl(d.adG + d.adS + (d.alle ? d.adA : 0))}</td><td>${esc(inv)}</td><td class="r num">${nf(r.online)}</td><td class="r">${r.share}%</td><td class="r num ${r.profit < 0 ? 'bad' : ''}">${zl(r.profit)}</td></tr>`;
}
function drawDetails(){
  const box = $('tDetails'); if (box.classList.contains('hidden')) return;
  const months = Object.keys(TS.hist).map(Number).sort((a, b) => a - b);
  if (!months.length){ box.innerHTML = '<p class="mute">No months played yet.</p>'; return; }
  box.innerHTML = months.map(m => { const H = TS.hist[m];
    return `<h3>Month ${m} – ${CAL[calOf(TS.g, m)]}: ${EV[H.ev].ic} ${esc(EV[H.ev].t)}</h3><table class="tbl"><thead><tr><th>Shop</th><th class="r">Price</th><th>Channels</th><th>Delivery</th><th>Suppliers (🤝 agreement)</th><th class="r">Workers</th><th class="r">Ads</th><th>New investments</th><th class="r">Online orders</th><th class="r">Share</th><th class="r">Profit</th></tr></thead><tbody>` +
      H.rows.map(r => decRow(r.n, r.d, r, H)).join('') + '</tbody></table>'; }).join('');
}
$('tPinGo').onclick = () => {
  if (fnv('eshop-pin:' + $('tPin').value.trim()) === PIN_HASH){
    tUnlocked = true; try { sessionStorage.setItem('eshop-pin-ok', '1'); } catch(e){}
    $('tPin').value = ''; $('tPinErr').textContent = ''; showTeacher();
  } else { $('tPinErr').textContent = 'Wrong code.'; }
};
$('tPin').addEventListener('keydown', e => { if (e.key === 'Enter') $('tPinGo').click(); });
$('tAdd').onclick = () => { const r = addCodes($('tPaste').value);
  $('tErr').textContent = [r.bad ? 'No valid code found – check that the whole code was copied.' : '', r.wrong ? `${r.wrong} code(s) are for another month: that team is behind. Give it its code from "Result codes of all months" below.` : ''].filter(Boolean).join(' ');
  if (r.ok) $('tPaste').value = ''; drawTeacher(); };
$('tRun').onclick = async () => {
  const g = TS.g, m = TS.month, evId = TS.plan[m - 1], last = m >= g.months, nextEv = last ? 0 : TS.plan[m];
  const entries = [];
  for (let t = 1; t <= g.nt; t++) entries.push({id:'t' + t, key:t, S:TS.teams[t], d:TS.decs[t] ? TS.decs[t].d : null});
  TS.bots.forEach((S, i) => entries.push({id:'b' + i, key:'b' + i, S, d:botD(g, Object.assign(clone(S), {ev:evId}), BOTS[i].style, m)}));
  const {mk, out} = playMonth(g, m, evId, nextEv, entries);
  const codes = [], rows = [];
  entries.forEach(x => {
    const o = out[x.id];
    if (x.id[0] === 't'){ const t = +x.id.slice(1); TS.teams[t] = o.S; codes.push({team:t, code:makeCode(g, 'R', t, o.vals), missed:o.missed}); }
    else TS.bots[+x.id.slice(1)] = o.S;
    rows.push({id:x.id, n:shopName(x.id), ic:shopIc(x.id), col:colOf(x.id), d:x.d, online:o.online, share:mk.online ? Math.round(100 * o.online / mk.online) : 0, profit:o.S.last.profit});
  });
  const spent = TS.tm && TS.tm.m === m ? (tmStop(), tmEl()) : 0;
  TS.hist[m] = {ev:evId, online:mk.online, outsidePct:mk.outsidePct, avgP:mk.avgP, codes, rows, time:spent};
  if (!$('tmBig').classList.contains('hidden')) tmBig(false);
  TS.lastRun = m;
  TS.stage = last ? 'final' : 'done';
  saveTS();
  await marketAnim(TS.hist[m], `${CAL[calOf(g, m)]}: the market is open…`);
  if (last){ const best = rows.slice().sort((a, b) => scoreOf(stateOf(b.id)) - scoreOf(stateOf(a.id)))[0];
    await FX.finale({title:'The game is over!', text:`Winner: ${best.n}`}); }
  drawTeacher();
  $(last ? 'tFinal' : 'tResults').scrollIntoView({behavior:'smooth'});
};
$('tNext').onclick = () => { startNext(); saveTS(); drawTeacher(); window.scrollTo({top:0, behavior:'smooth'}); };
$('tCopyAll').onclick = e => { const R = TS.hist[TS.lastRun];
  copyText(`Month ${TS.lastRun} result codes:\n` + R.codes.map(c => `${TS.names[c.team - 1]}: ${group(c.code)}`).join('\n'), e.target); };
$('tShowDetails').onclick = e => { const b = $('tDetails'); b.classList.toggle('hidden'); e.target.textContent = b.classList.contains('hidden') ? 'Show all decisions' : 'Hide decisions'; drawDetails(); };
$('tShowStand').onclick = e => { const b = $('tStand'); b.classList.toggle('hidden'); e.target.textContent = b.classList.contains('hidden') ? 'Show standings' : 'Hide standings'; drawStand(); };
$('tShowAll').onclick = e => { const b = $('tAllCodes'); b.classList.toggle('hidden'); e.target.textContent = b.classList.contains('hidden') ? 'Show codes of all months' : 'Hide codes'; };
let tArm = false;
$('tReset').onclick = e => { if (!tArm){ tArm = true; e.target.textContent = 'Tap again to delete the game'; setTimeout(() => { tArm = false; e.target.textContent = 'Delete this game'; }, 3000); return; }
  TS = null; lsSet(TK, null); tArm = false; e.target.textContent = 'Delete this game'; showTeacher(); };

/* ================= TEAM and PRACTICE ================= */
let MODE = 'team', G = null, TM = 0, ST = null, KEYT = '', SOLO = null;
const rkey = () => MODE === 'solo' ? 'me' : TM;
function saveT(){ if (MODE === 'solo'){ SOLO.me = ST; return lsSet(SK, SOLO); } return lsSet(KEYT, ST); }
function joinTeam(parsed){
  MODE = 'team'; G = parsed.g; TM = parsed.team; KEYT = `eshop2-team-${G.salt}-${TM}`;
  ST = lsGet(KEYT);
  if (!ST || !ST.d){ ST = Object.assign(newTeamState(G), {d:defaultD(G), sub:null}); }
  $('noSave').classList.toggle('hidden', saveT());
  showTeam();
}
function startSolo(){
  MODE = 'solo'; G = SOLO.g; TM = 1; ST = SOLO.me;
  $('noSave').classList.toggle('hidden', saveT());
  showTeam();
}
const curEv = () => EV[ST.ev] || EV[0];
function showTeam(){
  show('team');
  $('roleLbl').textContent = (MODE === 'solo' ? 'Practice' : `Team ${TM}`) + ` · ${PROD[G.prod].ic} ${PROD[G.prod].n}`;
  drawDash();
  const ev = curEv(), nm = ST.stage === 'result' ? ST.month + 1 : ST.month;
  $('mNews').innerHTML = ST.stage === 'final' ? `<span class="nic">🏁</span><h2>The game is over</h2><p>See your final score and report card below.</p>`
    : `<span class="nic">${ev.ic}</span><h2>${ST.stage === 'result' ? 'Next: ' : ''}${esc(monthLbl(G, nm))}: ${esc(ev.t)}</h2><p>${esc(ev.d)}</p><button class="btn" type="button" id="mIntro">▶ Replay</button>`;
  const mi = $('mIntro'); if (mi) mi.onclick = () => playIntro(nm);
  const decide = ST.stage === 'decide';
  $('dForm').classList.toggle('hidden', !(decide || ST.stage === 'wait'));
  $('dSet').disabled = !decide;
  $('dSubmit').classList.toggle('hidden', !decide);
  $('dSubmit').textContent = MODE === 'solo' ? 'Finish decisions and open the market 🏪' : 'Finish decisions and get our code';
  $('mWait').classList.toggle('hidden', ST.stage !== 'wait');
  $('mPaste').classList.toggle('hidden', MODE === 'solo' || (!decide && ST.stage !== 'wait'));
  $('rTitle').textContent = decide ? 'Teacher already ran the market for this month?' : `📥 Paste your result code for month ${ST.month}`;
  $('mPaste').classList.toggle('hot', ST.stage === 'wait');
  $('rHelp').textContent = decide ? `Paste your result code for month ${ST.month} here. If the teacher did not get your decisions in time, you sold nothing.` : 'The teacher posts it in the group chat. Copy only the code next to your team.';
  $('mLeave').textContent = MODE === 'solo' ? 'End this practice game' : 'Leave this game on this laptop';
  $('mResult').classList.toggle('hidden', !(ST.stage === 'result' || ST.stage === 'final'));
  if (decide || ST.stage === 'wait') fillForm();
  if (ST.stage === 'wait'){
    $('dCode').textContent = group(ST.sub.code);
    const tl = $('dTeams');
    if (G.email){
      const msg = `Team ${TM}, month ${ST.month} decisions: ${group(ST.sub.code)}`;
      tl.href = `https://teams.microsoft.com/l/chat/0/0?users=${encodeURIComponent(G.email)}&message=${encodeURIComponent(msg)}`;
      tl.classList.remove('hidden');
    } else tl.classList.add('hidden');
  }
  if (ST.stage === 'result' || ST.stage === 'final') drawResult();
  if (decide && ST.seen !== ST.month){ ST.seen = ST.month; saveT(); playIntro(ST.month); }
}
function playIntro(m){ return FX.intro({cal:calOf(G, m), m, months:G.months, ev:curEv(), season:seasonF(G, m)}); }
function drawDash(){
  const tr = ST.tr && ST.tr.u ? ` <small class="mute">+${nf(ST.tr.u)} 🚢</small>` : '';
  $('dash').innerHTML = `<div><span>Month</span><b>${CAL[calOf(G, Math.min(G.months, ST.stage === 'result' ? ST.month + 1 : ST.month))].slice(0, 3)} · ${Math.min(G.months, ST.stage === 'result' ? ST.month + 1 : ST.month)}/${G.months}</b></div>
    <div><span>Cash</span><b class="num ${ST.cash < 0 ? 'bad' : ''}">${zl(ST.cash)}</b></div>
    <div><span>Units in stock</span><b class="num">${nf(ST.stock)}</b>${tr}</div>
    <div><span>Workers</span><b class="num">${ST.emp}</b></div>
    <div><span>Reputation</span><b class="stars" style="font-size:18px">${repStars(ST.rep)}</b></div>
    <div><span>Score</span><b class="num">${zl(scoreOf(ST))}</b></div>`;
}
function preview(){ return planSub(G, ST, fixD(G, clone(ST.d)), curEv(), rkey(), ST.month, true); }
function fillForm(){
  const d = ST.d, p = G;
  if (!d.q) d.q = {budget:0, std:0, prem:0, imp:0};
  if (!d.agr) d.agr = {};
  ['price','b2bPrice','adG','adS','adA','emp'].forEach(k => { const el = document.querySelector(`[data-k="${k}"]`); if (document.activeElement !== el) el.value = d[k]; });
  ['alle','b2b','eco'].forEach(k => document.querySelector(`[data-k="${k}"]`).checked = !!d[k]);
  document.querySelectorAll('[data-seg]').forEach(s => s.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', d[s.dataset.seg] === b.dataset.v)));
  const sub = preview(), unit = sub.mx.u ? sub.mx.val / sub.mx.u : p.cost;
  $('hPrice').textContent = `Normal market price ${zl2(p.ref)}. Your goods cost about ${zl2(unit)} per unit. One order = ${p.per} units.` + (ST.last && ST.last.avgP ? ` Last month the market average was ${zl2(ST.last.avgP)}.` : '');
  $('hB2b').textContent = `Big orders of ${B2B_MULT * p.per} units. Shops expect about ${zl2(p.ref * .7)} per unit and like quality. Needs at least 3 workers. Your delivery: ${owned(ST, d, 'van') ? B2B_DELIV_VAN : B2B_DELIV} zł per order.`;
  $('hEmp').textContent = `${zl(G.wage)} a month each. Hire: ${zl(HIRE)} each. Fire: ${zl(G.wage)} each (notice pay). Your team can handle about ${nf(capacity(ST, d))} orders.`;
  drawSuppliers();
  $('invCards').innerHTML = INVK.map(k => { const I = INV[k], own = ST.inv[k], buy = (d.buyInv || []).includes(k), b = ST.ben[k] || 0;
    const pc = own ? clamp(Math.round(100 * b / I.one), 0, 999) : 0;
    return `<div class="icard ${own || buy ? 'own' : ''}"><h4>${I.ic} ${I.n}</h4><p class="cost">${zl(I.one)}${I.mon ? ` + ${zl(I.mon)} a month` : ''}</p><p>${I.t}</p>` +
      (own ? `<p><b>Owned.</b> Paid back so far: ${zl(b)} (${pc}%)</p><div class="pay" aria-hidden="true"><i style="width:${Math.min(100, pc)}%"></i></div>`
           : `<label class="tog"><input type="checkbox" data-inv="${k}" ${buy ? 'checked' : ''}> Buy this month</label>`) + `</div>`; }).join('');
  drawPlan();
}
function drawSuppliers(){
  const d = ST.d, e = curEv().e, ownVan = owned(ST, d, 'van'), U = baseU(G);
  const L = ST.last;
  const arrive = ST.tr && ST.tr.u ? ` <b>${nf(ST.tr.u)} units from the importer arrive at the start of this month.</b>` : '';
  $('stockInfo').innerHTML = `📦 In stock: <b>${nf(ST.stock)} units</b>${ST.stock ? ` (quality <span class="stars">${starTxt(ST.stockQ || 1)}</span>)` : ''}.${arrive} ` +
    (L ? `Last month customers wanted about <b>${nf(L.wantUnits)} units</b>.` : `Tip: ${nf(U)} units ≈ ${nf(G.size)} orders, a normal month for one shop.`) +
    (G.season ? ` Season this month: ${seasonF(G, ST.month) >= 1 ? '+' : '−'}${Math.round(Math.abs(seasonF(G, ST.month) - 1) * 100)}% customers.` : '');
  $('supCards').innerHTML = SUPS.map(s => {
    const q = d.q[s.k] || 0, agr = !!d.agr[s.k], had = !!(ST.agr && ST.agr[s.k]);
    const unit = G.cost * s.c * (e.cost || 1) * (agr ? 1 - s.agrDisc : 1);
    const van = Math.round(s.van * (e.van || 1)), mn = supMin(G, s), mxq = supMax(G, s), am = agrMinU(G, s);
    const short = e.short && e.short[s.k] != null ? `<b class="bad">${Math.round(e.short[s.k] * 100)}% this month</b>` : `${Math.round(s.rel * 100)}% of months in full`;
    const vanTxt = ownVan ? 'Van: free (your own van)' : agr ? 'Van: free (agreement)' : `Van: ${zl(van)} per delivery`;
    return `<div class="sup ${q ? 'on' : ''}"><div class="sh"><span class="sic">${s.ic}</span><div><h4>${s.n}</h4><span class="stars" title="Quality">${starTxt(s.q)}</span></div></div>
      <dl><dt>Price per unit</dt><dd>${zl2(unit)}${agr ? ` (−${Math.round(s.agrDisc * 100)}%)` : ''}</dd><dt>Freshness</dt><dd>${freshTxt(s.fr)}</dd><dt>Reliability</dt><dd>${short}</dd>
        <dt>Arrives</dt><dd>${s.lead ? 'Next month 🚢' : 'This month'}</dd>${mn ? `<dt>Minimum</dt><dd>${nf(mn)} units</dd>` : ''}${mxq < Infinity ? `<dt>Maximum</dt><dd>${nf(mxq)} units</dd>` : ''}</dl>
      <p>${s.t}</p>
      <div class="step"><button type="button" data-sq="${s.k}" data-d="-1" aria-label="Order less from ${s.n}">−</button><input type="number" data-q="${s.k}" value="${q}" min="0" step="10" aria-label="Units from ${s.n}"><button type="button" data-sq="${s.k}" data-d="1" aria-label="Order more from ${s.n}">+</button></div>
      <span class="vanfee ${ownVan || agr ? 'free' : ''}">🚚 ${vanTxt}</span>
      <label class="tog agr"><input type="checkbox" data-agr="${s.k}" ${agr ? 'checked' : ''}><span>Delivery agreement${had ? ' (signed)' : ''}: free van and −${Math.round(s.agrDisc * 100)}% price. You promise to buy at least ${nf(am)} units every month, or pay ${zl(AGR_PEN)}. Cancelling costs ${zl(AGR_CANCEL)}.</span></label></div>`;
  }).join('');
  drawSupSum();
}
function drawSupSum(){
  const sub = preview(), dl = sub.dl;
  document.querySelectorAll('.sup').forEach((el, i) => el.classList.toggle('on', !!(ST.d.q[SUPS[i].k])));
  $('supSum').innerHTML = `<div><span>Units arriving this month</span><b class="num">${nf(dl.now.u + (ST.tr ? ST.tr.u : 0))}</b></div>
    <div><span>Average quality you sell</span><b class="stars">${starTxt(sub.mx.q)}</b></div>
    <div><span>Goods you pay for now</span><b class="num">${zl(dl.goods)}</b></div>
    <div><span>Supplier vans (${dl.nVans})</span><b class="num ${dl.vans ? 'bad' : 'good'}">${zl(dl.vans)}</b></div>`;
}
function drawPlan(){
  const d = ST.d, sub = preview(), c = sub.c, cap = capacity(ST, d), dl = sub.dl;
  const after = ST.cash + c.loanIn - c.loanOut - c.total;
  $('plan').innerHTML = `<div><span>Money you spend for sure (incl. goods)</span><b class="num">${zl(c.total)}</b></div>
    <div><span>Cash before any sales</span><b class="num ${after < 0 ? 'bad' : ''}">${zl(after)}</b></div>
    <div><span>Orders your team can handle</span><b class="num">${nf(cap)}</b></div>
    <div><span>Units you can sell this month</span><b class="num">${nf(sub.mx.u)}</b></div>
    <div><span>Supplier van fees</span><b class="num">${zl(dl.vans)}</b></div>`;
  const w = [];
  if (after < 0) w.push('Your cash will go below zero before sales. Spend less, or take a loan (overdraft costs 3% a month).');
  if (d.adA > 0 && !d.alle) w.push('Allegro Ads do nothing if you do not sell on Allegro.');
  const unit = sub.mx.u ? sub.mx.val / sub.mx.u : G.cost;
  if (d.price < unit) w.push('Your price is below what your goods cost. Every sale loses money.');
  if (d.b2b && d.emp < 3) w.push('B2B works better with at least 3 workers.');
  if (dl.pen) w.push(`You buy less than you promised in an agreement: penalty ${zl(dl.pen)}.`);
  if (dl.cancel) w.push(`Cancelling an agreement costs ${zl(dl.cancel)}.`);
  if (dl.nVans >= 2) w.push(`You order from ${dl.nVans} suppliers without an agreement: ${dl.nVans} vans = ${zl(dl.vans)}.`);
  if (!sub.mx.u) w.push('You have no units to sell this month! Order from a supplier that delivers this month.');
  if ((d.q.imp || 0) > 0) w.push(`🚢 The importer’s ${nf(d.q.imp)} units arrive next month – you cannot sell them this month.`);
  $('planWarn').innerHTML = w.map(x => `<p class="warnbox">${esc(x)}</p>`).join('');
}
const form = $('dForm');
form.addEventListener('input', e => {
  if (ST.stage !== 'decide') return;
  const t = e.target, k = t.dataset.k, inv = t.dataset.inv, d = ST.d;
  if (k === 'alle' || k === 'b2b' || k === 'eco') d[k] = t.checked;
  else if (k){ let v = +t.value; if (!isFinite(v)) return; v = Math.max(0, v); if (k === 'emp') v = clamp(Math.round(v), 1, 12); d[k] = v; }
  if (t.dataset.q){ const v = +t.value; if (isFinite(v)) d.q[t.dataset.q] = Math.max(0, Math.round(v)); saveT(); drawSupSum(); drawPlan(); return; }
  if (t.dataset.agr){ d.agr[t.dataset.agr] = t.checked; if (!t.checked) delete d.agr[t.dataset.agr]; saveT(); fillForm(); return; }
  if (inv){ const s = new Set(d.buyInv || []); t.checked ? s.add(inv) : s.delete(inv); d.buyInv = [...s]; saveT(); fillForm(); return; }
  saveT(); drawPlan();
});
form.addEventListener('change', e => {
  if (ST.stage !== 'decide') return;
  if (e.target.dataset.q){ const s = SUPS[SUPK.indexOf(e.target.dataset.q)]; ST.d.q[s.k] = normQty(G, s, ST.d.q[s.k]); saveT(); fillForm(); }
  else if (e.target.dataset.k) fillForm();
});
form.addEventListener('click', e => {
  if (ST.stage !== 'decide') return;
  const st = e.target.closest('[data-st]'), sv = e.target.closest('[data-v]'), sq = e.target.closest('[data-sq]');
  if (st){ const k = st.dataset.st, d = ST.d; let v = Math.round(((+d[k] || 0) + +st.dataset.d) * 2) / 2; v = Math.max(0, v);
    if (k === 'emp') v = clamp(Math.round(v), 1, 12); if (k === 'price' || k === 'b2bPrice') v = Math.max(.5, v);
    d[k] = v; saveT(); fillForm(); }
  if (sv){ const seg = sv.closest('[data-seg]').dataset.seg; ST.d[seg] = sv.dataset.v; saveT(); fillForm(); }
  if (sq){ const s = SUPS[SUPK.indexOf(sq.dataset.sq)], dir = +sq.dataset.d, stepU = Math.max(10, Math.round(baseU(G) / 20 / 10) * 10);
    let v = (ST.d.q[s.k] || 0) + dir * stepU; const mn = supMin(G, s);
    if (mn && v > 0 && v < mn) v = dir > 0 ? mn : 0;
    ST.d.q[s.k] = normQty(G, s, v); saveT(); fillForm(); }
});
function buildSub(){
  const d = roundD(G, ST.d);
  ST.sub = planSub(G, ST, d, curEv(), rkey(), ST.month);
  ST.sub.code = decCode(G, TM, ST.month, d);
}
$('dSubmit').onclick = async () => {
  if (MODE === 'solo'){ await runSolo(); return; }
  buildSub(); ST.stage = 'wait'; saveT(); showTeam(); $('mWait').scrollIntoView({behavior:'smooth'});
};
async function runSolo(){
  const g = G, m = ST.month, evId = ST.ev, last = m >= g.months, nextEv = last ? 0 : evAt(g, m + 1);
  const d = roundD(g, ST.d);
  const entries = [{id:'me', key:'me', S:ST, d}];
  SOLO.bots.forEach((S, i) => entries.push({id:'b' + i, key:'b' + i, S, d:botD(g, Object.assign(clone(S), {ev:evId}), BOTS[i].style, m)}));
  const {mk, out} = playMonth(g, m, evId, nextEv, entries);
  const rows = entries.map(x => ({id:x.id, n:x.id === 'me' ? 'Your shop' : BOTS[+x.id.slice(1)].n, ic:x.id === 'me' ? '⭐' : BOTS[+x.id.slice(1)].ic,
    col:x.id === 'me' ? TEAM_COL[0] : TEAM_COL[8 + +x.id.slice(1)], online:out[x.id].online, profit:out[x.id].S.last.profit, me:x.id === 'me'}));
  SOLO.bots = SOLO.bots.map((_, i) => out['b' + i].S);
  SOLO.months[m] = {online:mk.online, outsidePct:mk.outsidePct, rows:rows.map(r => Object.assign(r, {share:mk.online ? Math.round(100 * r.online / mk.online) : 0}))};
  const keepD = Object.assign(clone(ST.d), {buyInv:[], loan:'none'});
  ST = Object.assign(out.me.S, {d:keepD, sub:null, seen:ST.seen});
  saveT();
  const tot = Math.max(1, mk.online);
  await FX.market({title:`${CAL[calOf(g, m)]}: the market is open…`, outside:mk.outsidePct / 100,
    shops:rows.map(r => ({n:r.n, ic:r.ic, col:r.col, me:r.me, share:r.online / tot * (1 - mk.outsidePct / 100)}))});
  if (last) await finaleFor();
  showTeam(); $('mResult').scrollIntoView({behavior:'smooth'});
}
async function finaleFor(){
  if (MODE === 'solo'){
    const list = soloRank();
    const pos = list.findIndex(x => x.me) + 1;
    return FX.finale({ic:pos === 1 ? '🏆' : pos === 2 ? '🥈' : pos === 3 ? '🥉' : '🏁', title:pos === 1 ? 'You won the market!' : `You finished ${pos}${pos === 2 ? 'nd' : pos === 3 ? 'rd' : 'th'}`, text:`Final score ${zl(scoreOf(ST))}`});
  }
  return FX.finale({ic:'🏁', title:'The game is over!', text:`Your final score: ${zl(scoreOf(ST))}`});
}
function soloRank(){
  return [{n:'Your shop', ic:'⭐', v:scoreOf(ST), S:ST, me:true, col:TEAM_COL[0]}].concat(SOLO.bots.map((S, i) => ({n:BOTS[i].n, ic:BOTS[i].ic, v:scoreOf(S), S, col:TEAM_COL[8 + i]}))).sort((a, b) => b.v - a.v);
}
$('dCopy').onclick = e => copyText(ST.sub.code, e.target);
$('dEdit').onclick = () => { ST.stage = 'decide'; ST.sub = null; saveT(); showTeam(); };
/* a result code is applied as soon as it is pasted: in the box, or anywhere on the team page */
let applying = false;
$('rCode').addEventListener('input', () => { if (findCodes(G, $('rCode').value, 'R', RES_N).length) $('rApply').click(); });
document.addEventListener('paste', e => {
  if (MODE !== 'team' || $('team').classList.contains('hidden') || !(ST.stage === 'wait' || ST.stage === 'decide')) return;
  if (e.target === $('rCode') || (e.target.matches && e.target.matches('input, textarea'))) return;
  const t = (e.clipboardData || window.clipboardData).getData('text');
  if (!findCodes(G, t, 'R', RES_N).length) return;
  e.preventDefault(); $('rCode').value = t; $('mPaste').scrollIntoView({behavior:'smooth', block:'center'}); $('rApply').click();
});
$('rApply').onclick = async () => {
  if (applying) return;
  applying = true;
  try { await applyResult(); } finally { applying = false; }
};
async function applyResult(){
  const all = findCodes(G, $('rCode').value, 'R', RES_N), r = all.find(x => x.team === TM);
  if (!r){ $('rErr').textContent = all.length ? 'This code is for another team. Copy the code next to your team name.' : 'This is not a result code. Check that you copied the whole code (it starts with R).'; return; }
  if (r.vals[0] < ST.month || (r.vals[0] === ST.month && (ST.stage === 'result' || ST.stage === 'final'))){ $('rErr').textContent = `This code is for month ${r.vals[0]}, which you already finished.`; return; }
  if (r.vals[0] > ST.month){ $('rErr').textContent = `This code is for month ${r.vals[0]}. First paste your code for month ${ST.month}. Ask your teacher: it is under "Result codes of all months".`; return; }
  $('rErr').textContent = ''; $('rCode').value = '';
  if (ST.stage === 'decide') buildSub();
  const sub = r.vals[12] ? planSub(G, ST, missedD(G, ST), curEv(), TM, ST.month) : ST.sub;
  const d = Object.assign(clone(ST.d), {buyInv:[], loan:'none'});
  const m = ST.month;
  ST = Object.assign(settle(G, ST, sub, r.vals), {d, sub:null, seen:ST.seen});
  saveT();
  const L = ST.last, mine = L.share / 100, inside = 1 - L.outPct / 100;
  await FX.market({title:`${CAL[calOf(G, m)]}: the market is open…`, outside:1 - inside,
    shops:[{n:'Your shop', ic:'⭐', col:TEAM_COL[0], me:true, share:mine * inside}, {n:'Other shops', ic:'🏪', col:'#1f5fbf', share:(1 - mine) * inside}]});
  if (ST.stage === 'final') await finaleFor();
  showTeam(); $('mResult').scrollIntoView({behavior:'smooth'});
}

/* ---------- results ---------- */
function drawResult(){
  const L = ST.last; if (!L) return;
  const fin = ST.stage === 'final', g = G, H = ST.hist[ST.hist.length - 1], ev = EV[H.ev] || EV[0];
  const costs = L.costs.filter(x => Math.round(x[1]) > 0).sort((a, b) => b[1] - a[1]);
  const top = Math.max(1, L.revenue, ...costs.map(x => x[1]));
  const bars = `<div class="hbar"><span><b>Sales</b></span><span class="tr"><i data-w="${100 * L.revenue / top}%"></i></span><span class="v num good">${zl(L.revenue)}</span></div>` +
    costs.map(x => `<div class="hbar"><span>${esc(x[0])}</span><span class="tr"><i class="cost" data-w="${Math.max(1, 100 * x[1] / top)}%"></i></span><span class="v num">−${zl(x[1])}</span></div>`).join('');
  const dls = (L.lines || []).map(l => { const s = SUPS[SUPK.indexOf(l.k)];
    return `<div class="dl ${l.got < l.ord ? 'short' : ''}"><b>${s.ic} ${s.n}</b>${nf(l.got)} of ${nf(l.ord)} units ${l.lead ? '(arrive next month)' : ''}<br>${zl2(l.unit)} each · van ${l.van ? zl(l.van) : 'free'}${l.agr ? ' 🤝' : ''}</div>`; }).join('');
  const soloM = MODE === 'solo' && SOLO.months[L.month];
  const standings = soloM ? `<h3>All shops this month</h3><table class="tbl"><thead><tr><th>Shop</th><th class="r">Online orders</th><th class="r">Market share</th><th class="r">Profit</th><th class="r">Score</th></tr></thead><tbody>${
    soloM.rows.slice().sort((a, b) => b.share - a.share).map(r => { const S = r.me ? ST : SOLO.bots[+r.id.slice(1)];
      return `<tr class="${r.me ? 'me' : ''}"><td>${r.ic} ${esc(r.n)}</td><td class="r num">${nf(r.online)}</td><td class="r">${r.share}%</td><td class="r num ${r.profit < 0 ? 'bad' : ''}">${zl(r.profit)}</td><td class="r num">${zl(scoreOf(S))}</td></tr>`; }).join('')}</tbody></table>` : '';
  const labels = ST.hist.map(h => CAL[h.cal].slice(0, 3));
  const histChart = ST.hist.length >= 2 ? `<h3>Your months so far</h3>${FX.lineChart([{n:'Profit', col:'#0a8a2a', pts:ST.hist.map(h => h.profit), me:true}, {n:'Cash', col:'#1f5fbf', pts:ST.hist.map(h => h.cash)}], labels, {zero:true, fmt:v => nf(v / 1000) + 'k', label:'Profit and cash by month'})}` : '';
  const nextBtn = fin ? '' : `<div class="btnrow" style="margin-top:16px"><button class="btn main big" id="goNext">Plan ${CAL[calOf(g, ST.month + 1)]} (month ${ST.month + 1}) →</button></div>`;
  const month = `<div class="panel"><h2>${ev.ic} ${CAL[H.cal]} – month ${L.month} results <span class="mute" style="font-size:16px">· ${esc(ev.t)}</span></h2>
    <div class="kpis">
      <div class="kpi"><span>Online orders</span><b class="num" data-cnt="${L.online}">0</b></div>
      <div class="kpi"><span>Your share of online orders</span><b class="num" data-cnt="${L.share}" data-fmt="pct">0</b></div>
      <div class="kpi"><span>B2B orders</span><b class="num" data-cnt="${L.sB}">0</b></div>
      <div class="kpi"><span>Sales</span><b class="num" data-cnt="${L.revenue}" data-fmt="zl">0</b></div>
      <div class="kpi top ${L.profit < 0 ? 'neg' : ''}"><span>Profit this month</span><b class="num ${L.profit < 0 ? 'bad' : 'good'}" data-cnt="${L.profit}" data-fmt="zl">0</b></div>
    </div>
    <p style="margin:0 0 10px"><span class="stamp ${L.profit < 0 ? 'bad' : 'good'}">${L.profit < 0 ? 'LOSS' : L.profit > g.cash * .1 ? 'GREAT MONTH' : 'PROFIT'}</span></p>
    <div class="cols"><div>
      <h3>Money in and out</h3><div class="hbars">${bars}</div>
      <p class="mute small" style="margin:8px 0 0">Profit ${zl(L.profit)} · cash changed by ${zl(L.cashChange)}. Goods you bought but did not sell yet stay in stock.</p>
      <details style="margin-top:8px"><summary class="small" style="cursor:pointer">Full ledger</summary><ul class="ledger">
        <li class="in"><span>Sales: own shop (${nf(L.sS)} orders)</span><span class="num">${zl(L.rS)}</span></li>
        <li class="in"><span>Sales: Allegro (${nf(L.sA)} orders)</span><span class="num">${zl(L.rA)}</span></li>
        <li class="in"><span>Sales: B2B (${nf(L.sB)} orders)</span><span class="num">${zl(L.rB)}</span></li>
        ${L.costs.filter(x => Math.round(x[1]) !== 0).map(x => `<li><span>${esc(x[0])}</span><span class="num">−${zl(x[1])}</span></li>`).join('')}
        <li class="tot"><span>Profit</span><span class="num">${zl(L.profit)}</span></li></ul></details>
    </div><div>
      <h3>What happened</h3><ul class="tips">${L.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      ${dls ? `<h3>Deliveries from suppliers</h3><div class="delivs">${dls}</div>` : ''}
      <p class="mute small" style="margin-top:10px">${L.outPct}% of possible customers bought in supermarkets instead. Market leader: ${L.topShare}% of online orders. Average online price: ${zl2(L.avgP)}.</p>
    </div></div>
    ${L.coach && L.coach.length ? `<div class="coach"><h3>🧑‍💼 How to manage it better ${fin ? '' : 'next month'}</h3><ul>${L.coach.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : `<div class="coach"><h3>🧑‍💼 Coach</h3><p style="margin:0">Well managed month – nothing big to fix.</p></div>`}
    ${standings}${histChart}${nextBtn}</div>`;
  $('mResult').innerHTML = (fin ? finalHtml() : '') + month;
  FX.counters($('mResult'));
  if (fin) FX.raisePodium($('mResult'));
  const gn = $('goNext'); if (gn) gn.onclick = () => { ST.month++; ST.stage = 'decide'; ST.sub = null; saveT(); showTeam(); window.scrollTo({top:0, behavior:'smooth'}); };
}
function finalHtml(){
  const g = G, rep = report(g, ST), labels = ST.hist.map(h => CAL[h.cal].slice(0, 3));
  let rank = '', chart;
  if (MODE === 'solo'){
    const list = soloRank();
    rank = FX.podium(list) + `<table class="tbl"><thead><tr><th>#</th><th>Shop</th><th class="r">Final score</th><th class="r">Return on start cash</th></tr></thead><tbody>${list.map((x, i) => `<tr class="${x.me ? 'me' : ''}"><td>${i + 1}</td><td>${x.ic} ${esc(x.n)}</td><td class="r num">${zl(x.v)}</td><td class="r">${pct((x.v - g.cash) / g.cash)}</td></tr>`).join('')}</tbody></table>`;
    chart = FX.lineChart(list.map(x => ({n:x.n, col:x.col, me:x.me, pts:x.S.hist.map(h => h.score)})), labels, {fmt:v => nf(v / 1000) + 'k', label:'Score of every shop by month'});
  } else {
    chart = FX.lineChart([{n:'Score', col:'#0a8a2a', me:true, pts:ST.hist.map(h => h.score)}, {n:'Cash', col:'#1f5fbf', pts:ST.hist.map(h => h.cash)}], labels, {fmt:v => nf(v / 1000) + 'k', label:'Score and cash by month'});
  }
  const lk = Math.max(1, ...rep.leaks.map(x => x[1]));
  return `<div class="panel"><h2>🏁 Final score: ${zl(scoreOf(ST))}</h2>
    <p style="margin:0 0 6px">Score = cash − loan + value of stock (also goods on the ship). You started with ${zl(g.cash)}: return ${pct(rep.roi)}.${MODE === 'team' ? ' Your teacher sees the ranking.' : ''}</p>
    ${rank}
    <h3>Score month by month</h3>${chart}
    <h3>📋 Report card: how well was the shop managed?</h3>
    <div class="grades">${rep.areas.map(a => `<div class="gcard"><h4>${a.ic} ${esc(a.n)}</h4><span class="gr g${a.grade}">${a.grade}</span><p>${esc(a.txt)}</p><p class="better">→ ${esc(a.better)}</p></div>`).join('')}</div>
    <h3>💸 Money leaks: profit a better manager could have kept</h3>
    ${rep.leaks.length ? `<div class="hbars">${rep.leaks.map(x => `<div class="hbar"><span>${esc(x[0])}</span><span class="tr"><i class="leak" data-w="${Math.max(2, 100 * x[1] / lk)}%"></i></span><span class="v num">${zl(x[1])}</span></div>`).join('')}</div>
      <p style="margin:8px 0 0"><b>Together: ${zl(rep.leakTotal)}.</b> Fixing the biggest leak first is usually the fastest way to a better result.</p>` : '<p>No big money leaks. Excellent management!</p>'}
    <h3>Your months</h3><div class="scroll"><table class="tbl"><thead><tr><th>Month</th><th>News</th><th class="r">Price</th><th class="r">Market share</th><th class="r">Profit</th><th class="r">Cash</th><th class="r">Score</th></tr></thead><tbody>${ST.hist.map(h => `<tr><td>${h.m} · ${CAL[h.cal].slice(0, 3)}</td><td>${EV[h.ev].ic} ${esc(EV[h.ev].t)}</td><td class="r num">${zl2(h.price)}</td><td class="r">${h.share}%</td><td class="r num ${h.profit < 0 ? 'bad' : ''}">${zl(h.profit)}</td><td class="r num">${zl(h.cash)}</td><td class="r num">${zl(h.score)}</td></tr>`).join('')}</tbody></table></div>
    <div class="btnrow" style="margin-top:14px"><button class="btn" onclick="window.print()">🖨️ Print this report</button>${MODE === 'solo' ? '<button class="btn main" id="soloAgain">Play again</button>' : ''}</div></div>`;
}
document.addEventListener('click', e => { if (e.target.id === 'soloAgain'){ lsSet(SK, null); SOLO = null; openSetup('solo'); } });
let lArm = false;
$('mLeave').onclick = e => { const lbl = MODE === 'solo' ? 'End this practice game' : 'Leave this game on this laptop';
  if (!lArm){ lArm = true; e.target.textContent = 'Tap again: this deletes the game data here'; setTimeout(() => { lArm = false; e.target.textContent = lbl; }, 3000); return; }
  lArm = false;
  if (MODE === 'solo'){ lsSet(SK, null); SOLO = null; } else lsSet(KEYT, null);
  G = null; ST = null;
  try { history.replaceState(null, '', location.pathname + location.search); } catch(err){} showHome(); };

/* ================= routing ================= */
function showHome(){ $('roleLbl').textContent = 'Start'; $('goSoloCont').classList.toggle('hidden', !lsGet(SK)); show('home'); }
document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (b) copyText(b.dataset.copy, b); });
$('brand').onclick = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch(err){} showHome(); };
$('goTeacher').onclick = () => showTeacher();
$('goSolo').onclick = () => openSetup('solo');
$('goSoloCont').onclick = () => { SOLO = lsGet(SK); if (SOLO && SOLO.g) startSolo(); else showHome(); };
$('joinBtn').onclick = () => { const p = decGame($('joinCode').value);
  if (!p || !p.team){ $('joinErr').textContent = 'This is not a team link. Ask your teacher for your team link.'; return; }
  $('joinErr').textContent = ''; joinTeam(p); };
$('joinCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('joinBtn').click(); });
function route(){
  const p = decGame(location.hash);
  if (p && p.team) joinTeam(p);
  else showHome();
}
window.addEventListener('hashchange', route);
route();
})();
