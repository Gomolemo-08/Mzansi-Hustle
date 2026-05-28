/* ============================================================
   ui.js — All DOM rendering and display helpers.
   Reads from G (engine.js) and BUSINESSES / UPGRADES / STAFF
   (data.js). No game logic here.
   ============================================================ */

/* ── HELPERS ─────────────────────────────────────────────── */
function formatR(n) { return 'R ' + Math.floor(n).toLocaleString(); }

function notify(msg) {
  const n = document.getElementById('notif');
  n.textContent  = msg;
  n.style.display = 'block';
  clearTimeout(n._t);
  n._t = setTimeout(() => n.style.display = 'none', 3000);
}

function addLog(msg, type = '') {
  const log = document.getElementById('log');
  const d   = document.createElement('div');
  d.className   = 'log-entry ' + type;
  d.textContent = `[${G.hour}:00] ${msg}`;
  log.insertBefore(d, log.firstChild);
  while (log.children.length > 30) log.removeChild(log.lastChild);
}

function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('sec-' + id).classList.add('active');
  document.getElementById('nav-' + id).classList.add('active');
}

/* ── BUSINESSES TAB ──────────────────────────────────────── */
function renderBusinesses() {
  const area = document.getElementById('shop-area');
  area.innerHTML = '';

  BUSINESSES.filter(b => b.owned).forEach(b => {
    const cost = upgradeCost(b);
    const inc  = b.baseIncome * b.level;
    const d    = document.createElement('div');
    d.className = 'biz-card owned';
    d.innerHTML = `
      <div class="biz-lvl">Lv ${b.level}</div>
      <div class="biz-icon">${b.icon}</div>
      <div class="biz-name">${b.name}</div>
      <div class="biz-desc">${b.desc}</div>
      <div class="biz-income">+${inc.toFixed(1)}/s</div>
      <div class="prog-wrap">
        <div class="prog-bar" style="width:${b.progress}%;background:var(--gold)"></div>
      </div>
      <div style="display:flex;gap:6px;margin-top:8px">
        <button class="btn btn-gold btn-sm" onclick="collectBiz('${b.id}')" style="flex:1">💰 Collect</button>
        <button class="btn btn-green btn-sm" onclick="upgradeBiz('${b.id}')" style="flex:1"
          ${G.cash < cost ? 'disabled' : ''}>⬆️ ${formatR(cost)}</button>
      </div>`;
    area.appendChild(d);
  });
}

/* ── MARKET TAB ──────────────────────────────────────────── */
function renderMarket() {
  const list = document.getElementById('market-list');
  list.innerHTML = '';

  BUSINESSES.filter(b => !b.owned).forEach(b => {
    const canBuy = G.cash >= b.baseCost && G.rep >= b.repReq;
    const d = document.createElement('div');
    d.className    = 'card';
    d.style.opacity = canBuy ? '1' : '0.6';
    d.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px">
        <span style="font-size:32px">${b.icon}</span>
        <div style="flex:1">
          <div style="font-weight:700;color:var(--gold)">${b.name} <span class="tag">${b.tag}</span></div>
          <div style="font-size:11px;color:var(--muted)">${b.desc}</div>
          <div style="font-size:12px;color:var(--green);margin-top:4px">+${b.baseIncome}/s base income</div>
          ${G.rep < b.repReq
            ? `<div style="font-size:11px;color:var(--red);margin-top:2px">Requires ${b.repReq}% reputation ⭐</div>`
            : ''}
        </div>
        <button class="btn btn-gold" onclick="buyBusiness('${b.id}')"
          ${!canBuy ? 'disabled' : ''}>${formatR(b.baseCost)}</button>
      </div>`;
    list.appendChild(d);
  });
}

/* ── UPGRADES TAB ────────────────────────────────────────── */
function renderUpgrades() {
  const list = document.getElementById('upgrades-list');
  list.innerHTML = '';

  UPGRADES.forEach(u => {
    /* hide if prerequisite not met */
    if (u.req && !UPGRADES.find(x => x.id === u.req && x.bought)) return;
    const d = document.createElement('div');
    d.className = 'upg-item';
    d.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:24px">${u.icon}</span>
        <div style="flex:1">
          <div class="upg-name">${u.name}</div>
          <div class="upg-eff">${u.desc}</div>
        </div>
        ${u.bought
          ? '<span style="color:var(--green);font-weight:700">✅ Owned</span>'
          : `<button class="btn btn-gold btn-sm" onclick="buyUpgrade('${u.id}')"
               ${G.cash < u.cost ? 'disabled' : ''}>${formatR(u.cost)}</button>`}
      </div>`;
    list.appendChild(d);
  });
}

/* ── STAFF TAB ───────────────────────────────────────────── */
function renderStaff() {
  const list = document.getElementById('staff-list');
  list.innerHTML = '';

  STAFF.forEach(s => {
    const d = document.createElement('div');
    d.className = 'staff-item';
    d.innerHTML = `
      <div class="staff-avatar">${s.icon}</div>
      <div class="staff-info">
        <div class="staff-name">${s.name} ${s.hired ? '<span style="color:var(--green)">✅</span>' : ''}</div>
        <div class="staff-role">${s.role} · R${s.salary}/day</div>
        <div style="font-size:11px;color:var(--muted)">${s.desc}</div>
      </div>
      ${s.hired
        ? '<span style="font-size:11px;color:var(--green)">Working</span>'
        : `<button class="btn btn-gold btn-sm" onclick="hireStaff('${s.id}')"
             ${G.cash < s.cost ? 'disabled' : ''}>${formatR(s.cost)}</button>`}`;
    list.appendChild(d);
  });
}

/* ── EVENTS HISTORY TAB ──────────────────────────────────── */
function renderEventsHistory() {
  const h = document.getElementById('events-history');
  if (G.eventsHistory.length === 0) {
    h.textContent = 'No events yet. Keep hustling!';
    return;
  }
  h.innerHTML = G.eventsHistory.map(e => `
    <div style="padding:8px 0;border-bottom:1px solid var(--border)">
      <div style="font-weight:700;color:var(--gold)">
        ${e.title} <span style="color:var(--muted);font-weight:400">Day ${e.day}</span>
      </div>
      <div style="color:var(--muted)">Chose: ${e.choice}</div>
      <div>${e.msg}</div>
    </div>`).join('');
}

/* ── STATS TAB ───────────────────────────────────────────── */
function renderStats() {
  document.getElementById('st-total').textContent = formatR(G.totalEarned);
  document.getElementById('st-biz').textContent   = BUSINESSES.filter(b => b.owned).length;
  document.getElementById('st-days').textContent  = G.day;
  document.getElementById('st-ls').textContent    = G.statsLS;
  document.getElementById('st-ts').textContent    = G.statsTS;
  document.getElementById('st-bf').textContent    = G.statsBF;
  document.getElementById('st-sh').textContent    = STAFF.filter(s => s.hired).length;
  document.getElementById('st-ub').textContent    = UPGRADES.filter(u => u.bought).length;
  document.getElementById('st-ev').textContent    = G.statsEvents;
  document.getElementById('st-rep').textContent   = G.rep + '%';
}

/* ── MASTER UI UPDATE ────────────────────────────────────── */
function updateUI() {
  /* header */
  document.getElementById('cash-display').textContent   = formatR(G.cash);
  document.getElementById('income-display').textContent = 'R ' + getIncome().toFixed(1) + '/s';
  document.getElementById('rep-fill').style.width       = G.rep + '%';
  document.getElementById('rep-val').textContent        = Math.round(G.rep);

  /* level badge */
  const lvl =
    G.rep < 50 ? 'Spaza Owner'        :
    G.rep < 60 ? 'Township Entrepreneur' :
    G.rep < 70 ? 'Business Mogul'     :
    G.rep < 80 ? 'Community Pillar'   : 'Township Legend';
  document.getElementById('level-badge').textContent = lvl;

  /* day / hour */
  document.getElementById('game-day').textContent = G.day;
  const tod = ['Midnight','Early Morning','Morning','Mid-Morning','Lunch','Afternoon','Evening','Night'];
  document.getElementById('time-of-day').textContent = tod[Math.floor(G.hour / 3)] || 'Night';

  /* performance */
  document.getElementById('customers-today').textContent = Math.floor(G.customersToday);
  document.getElementById('sales-today').textContent     = formatR(G.salesToday);

  /* progress bars */
  const stockBar = document.getElementById('stock-bar');
  stockBar.style.width      = G.stockLevel + '%';
  stockBar.style.background = G.stockLevel < 30 ? 'var(--red)' : G.stockLevel < 60 ? 'var(--gold)' : 'var(--green)';

  const powerBar = document.getElementById('power-bar');
  powerBar.style.width      = G.loadShedding ? ((1 - G.lsMultiplier) * 100) + '%' : '100%';
  powerBar.style.background = G.loadShedding ? 'var(--red)' : 'var(--blue)';

  const opsBar = document.getElementById('ops-bar');
  opsBar.style.width = G.taxiStrike ? '30%' : '100%';

  /* right sidebar status */
  const eskomEl = document.getElementById('eskom-status');
  eskomEl.textContent  = G.loadShedding ? `Stage ${G.lsStage} ❌` : 'On ✅';
  eskomEl.style.color  = G.loadShedding ? 'var(--red)' : 'var(--green)';

  const taxiEl = document.getElementById('taxi-status');
  taxiEl.textContent = G.taxiStrike ? 'Strike ❌' : 'Running ✅';
  taxiEl.style.color  = G.taxiStrike ? 'var(--red)' : 'var(--green)';

  document.getElementById('market-status').textContent  = G.blackFriday ? '🤑 BLACK FRIDAY' : 'Open 🛒';
  document.getElementById('weather-status').textContent = G.rain ? 'Rain ☔' : 'Sunny ☀️';

  /* load shedding banner */
  document.getElementById('loadshed-bar').style.display = G.loadShedding ? 'block' : 'none';
  if (G.loadShedding) {
    document.getElementById('ls-stage').textContent = G.lsStage;
    document.getElementById('ls-pct').textContent   = Math.round((1 - G.lsMultiplier) * 100);
  }

  /* upcoming & tips */
  document.getElementById('upcoming-events').innerHTML =
    `<div>⚡ Load shedding risk: <b style="color:var(--muted)">Medium</b></div>
     <div>🛍️ Black Friday: <b style="color:var(--gold)">${G.blackFridayIn} days</b></div>
     <div>🚕 Strike risk: <b style="color:var(--muted)">Variable</b></div>`;
  document.getElementById('tip-box').textContent = TIPS[G.tipIndex % TIPS.length];

  renderBusinesses();
  renderEventsHistory();
  renderStats();
  checkAchievements();
}
