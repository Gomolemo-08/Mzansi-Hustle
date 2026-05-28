/* ============================================================
   engine.js — Game state (G) and all core logic.
   No DOM touches here — that lives in ui.js.
   ============================================================ */

/* ── GAME STATE ──────────────────────────────────────────── */
const G = {
  /* economy */
  cash: 250,
  totalEarned: 0,

  /* reputation & progression */
  rep: 30,

  /* time */
  day: 1,
  hour: 8,

  /* active conditions */
  loadShedding: false,
  lsStage: 0,
  taxiStrike: false,
  blackFriday: false,
  blackFridayIn: 14,
  rain: false,

  /* daily counters */
  customersToday: 0,
  salesToday: 0,

  /* lifetime stats */
  statsLS: 0,
  statsTS: 0,
  statsBF: 0,
  statsStaff: 0,
  statsUpg: 0,
  statsEvents: 0,
  statsBiz: 0,

  /* income modifiers (set by upgrades/staff) */
  lsMultiplier:  0.6,   // fraction of income kept during load shedding
  posBonus:      0,
  wifiBonus:     0,
  musicBonus:    0,
  loyaltyBonus:  0,
  hotBonus:      0,
  hasBakkie:     false,
  secured:       false,

  /* misc */
  eventsHistory:       [],
  achievementsUnlocked: [],
  tipIndex: 0,
  stockLevel: 80,
};

/* ── INCOME CALCULATION ──────────────────────────────────── */
function getIncome() {
  let inc = 0;
  BUSINESSES.forEach(b => {
    if (!b.owned) return;
    let base = b.baseIncome * b.level;
    if (G.loadShedding)          base *= G.lsMultiplier;
    if (G.taxiStrike && !G.hasBakkie) base *= 0.3;
    if (G.blackFriday)           base *= 3;
    if (G.rain)                  base *= 0.7;
    inc += base;
  });

  inc *= (1 + G.posBonus + G.wifiBonus + G.musicBonus + G.loyaltyBonus);

  const mgr  = STAFF.find(s => s.id === 'manager');
  const acct = STAFF.find(s => s.id === 'accountant');
  if (mgr  && mgr.hired)  inc *= 1.30;
  if (acct && acct.hired) inc *= 1.15;

  return inc;
}

/* ── UPGRADE COST FOR BUSINESS LEVEL-UP ─────────────────── */
function upgradeCost(b) {
  return Math.floor(b.baseCost * Math.pow(1.8, b.level) + 200);
}

/* ── ACTIONS ─────────────────────────────────────────────── */
function collectAll() {
  let total = 0;
  BUSINESSES.filter(b => b.owned).forEach(b => {
    const a = b.baseIncome * b.level * 3;
    total += a;
    b.progress = 0;
    G.totalEarned += a;
  });
  G.cash += total;
  addLog(`Collected all: ${formatR(total)}`, 'good');
  updateUI();
}

function reinvestAll() {
  let invested = 0;
  BUSINESSES.filter(b => b.owned).forEach(b => {
    const cost = upgradeCost(b);
    if (G.cash >= cost) {
      G.cash -= cost;
      b.level++;
      invested++;
      addLog(`Upgraded ${b.name} to Level ${b.level}!`, 'good');
    }
  });
  if (invested === 0) notify('Not enough cash to reinvest!');
  updateUI();
}

function collectBiz(id) {
  const b = BUSINESSES.find(x => x.id === id);
  const amount = b.baseIncome * b.level * 5;
  G.cash += amount;
  G.totalEarned += amount;
  b.progress = 0;
  addLog(`Collected ${formatR(amount)} from ${b.name}`, 'good');
  updateUI();
}

function upgradeBiz(id) {
  const b = BUSINESSES.find(x => x.id === id);
  const cost = upgradeCost(b);
  if (G.cash < cost) { notify('Not enough cash!'); return; }
  G.cash -= cost;
  b.level++;
  G.statsUpg++;
  addLog(`${b.name} upgraded to Level ${b.level}! Income now ${(b.baseIncome * b.level).toFixed(1)}/s`, 'good');
  notify(`⬆️ ${b.name} is now Level ${b.level}!`);
  updateUI();
}

function buyBusiness(id) {
  const b = BUSINESSES.find(x => x.id === id);
  if (G.cash < b.baseCost) { notify('Not enough cash!'); return; }
  if (G.rep  < b.repReq)   { notify(`Need ${b.repReq}% reputation first!`); return; }
  G.cash -= b.baseCost;
  b.owned = true;
  b.level = 1;
  G.statsBiz++;
  G.rep = Math.min(100, G.rep + 3);
  addLog(`Opened new business: ${b.name}! 🎉`, 'good');
  notify(`🎉 ${b.name} is now open for business!`);
  renderMarket();
  updateUI();
  checkAchievements();
}

function buyUpgrade(id) {
  const u = UPGRADES.find(x => x.id === id);
  if (G.cash < u.cost) { notify('Not enough cash!'); return; }
  G.cash -= u.cost;
  u.bought = true;
  u.effect();
  G.statsUpg++;
  addLog(`Bought upgrade: ${u.name}`, 'good');
  notify(`⚡ ${u.name} installed!`);
  renderUpgrades();
  updateUI();
  checkAchievements();
}

function hireStaff(id) {
  const s = STAFF.find(x => x.id === id);
  if (G.cash < s.cost) { notify('Not enough cash!'); return; }
  G.cash -= s.cost;
  s.hired = true;
  G.statsStaff++;
  addLog(`Hired ${s.name} as ${s.role}`, 'good');
  notify(`👥 ${s.name} starts work today!`);
  renderStaff();
  updateUI();
  checkAchievements();
}

function manualSell() {
  const owned  = BUSINESSES.filter(b => b.owned).length;
  const amount = (0.5 + owned * 0.3)
    * (G.blackFriday   ? 3 : 1)
    * (G.loadShedding  ? G.lsMultiplier : 1);
  G.cash += amount;
  G.totalEarned += amount;
  G.customersToday++;
  G.salesToday += amount;
  G.stockLevel = Math.max(0, G.stockLevel - 1);
  updateUI();
}

function buyStock() {
  if (G.cash < 20) { notify('Not enough cash!'); return; }
  G.cash -= 20;
  G.stockLevel = Math.min(100, G.stockLevel + 20);
  addLog('Restocked from supplier 📦');
  updateUI();
}

function callSupplier() {
  if (G.stockLevel > 70) { notify('Stock is already full!'); return; }
  addLog('Called supplier — delivery in a moment...', 'event');
  setTimeout(() => {
    G.stockLevel = Math.min(100, G.stockLevel + 40);
    addLog('Stock delivered! 📦', 'good');
    updateUI();
  }, 3000);
}

/* ── EVENT HANDLING ──────────────────────────────────────── */
let pendingEvent = null;

function showEvent(ev) {
  if (pendingEvent) return;
  pendingEvent = ev;

  document.getElementById('event-icon').textContent  = ev.icon;
  document.getElementById('event-title').textContent = ev.title;
  document.getElementById('event-desc').textContent  = ev.desc;

  const ch = document.getElementById('event-choices');
  ch.innerHTML = '';
  ev.choices.forEach((c, i) => {
    const btn = document.createElement('button');
    btn.className   = 'btn btn-gold';
    btn.textContent = c.text + (c.cost ? ` (-${formatR(c.cost)})` : '');
    btn.onclick     = () => resolveEvent(ev, i);
    if (c.cost > G.cash) btn.disabled = true;
    ch.appendChild(btn);
  });

  document.getElementById('event-overlay').style.display = 'flex';
  G.statsEvents++;
  const badge = document.getElementById('events-badge');
  badge.textContent = parseInt(badge.textContent || 0) + 1;
}

function resolveEvent(ev, choiceIdx) {
  const c = ev.choices[choiceIdx];
  G.cash -= (c.cost || 0);
  G.rep   = Math.max(0, Math.min(100, G.rep + (c.rep || 0)));

  if (ev.type === 'loadshed')    { G.loadShedding = true; G.lsStage = ev.stage; G.statsLS++; }
  if (ev.type === 'taxi')        { G.taxiStrike   = true; G.statsTS++; }
  if (ev.type === 'blackfriday') {
    G.blackFriday = true; G.statsBF++;
    setTimeout(() => { G.blackFriday = false; addLog('Black Friday rush ended.', 'event'); }, 120000);
  }
  if (ev.type === 'rain') G.rain = true;

  addLog(c.msg, 'event');
  G.eventsHistory.unshift({ title: ev.title, choice: c.text, msg: c.msg, day: G.day });

  pendingEvent = null;
  document.getElementById('event-overlay').style.display = 'none';
  updateUI();
  checkAchievements();
}

function scheduleRandomEvent() {
  if (pendingEvent) return;
  const r = Math.random();
  if      (r < 0.15)                   showEvent(EVENTS.find(e => e.id === 'loadshed2'));
  else if (r < 0.22)                   showEvent(EVENTS.find(e => e.id === 'loadshed4'));
  else if (r < 0.32)                   showEvent(EVENTS.find(e => e.id === 'taxistrike'));
  else if (r < 0.40 && !G.secured)     showEvent(EVENTS.find(e => e.id === 'robbery'));
  else if (r < 0.50)                   showEvent(EVENTS.find(e => e.id === 'rain'));
  else if (r < 0.58)                   showEvent(EVENTS.find(e => e.id === 'inspection'));
  else if (r < 0.65)                   showEvent(EVENTS.find(e => e.id === 'matric'));
}

/* ── DAY CYCLE ───────────────────────────────────────────── */
function newDay() {
  G.day++;
  G.customersToday = 0;
  G.salesToday     = 0;
  G.loadShedding   = false;
  G.taxiStrike     = false;
  G.blackFriday    = false;
  G.rain           = false;
  G.blackFridayIn  = Math.max(0, G.blackFridayIn - 1);

  /* reputation slow-climb */
  const marketer = STAFF.find(s => s.id === 'marketer');
  G.rep = Math.min(100, G.rep + (marketer && marketer.hired ? 2 : 0.5));

  /* pay wages */
  const salary = STAFF.filter(s => s.hired).reduce((a, s) => a + s.salary, 0);
  if (salary > 0) { G.cash -= salary; addLog(`Paid R${salary} in staff wages`, 'bad'); }

  addLog(`--- Day ${G.day} begins ---`, 'event');

  /* Black Friday trigger */
  if (G.blackFridayIn === 0) {
    G.blackFridayIn = 14;
    showEvent(EVENTS.find(e => e.id === 'blackfriday'));
  }
}

/* ── ACHIEVEMENTS ────────────────────────────────────────── */
function checkAchievements() {
  const ach = [
    { id:'first_rand',  name:'💰 First Hundred',     cond:() => G.totalEarned >= 100 },
    { id:'big_boss',    name:'🤑 Big Boss',           cond:() => G.totalEarned >= 10000 },
    { id:'lights_on',   name:'⚡ Lights On',          cond:() => UPGRADES.find(u => u.id === 'generator' && u.bought) },
    { id:'empire',      name:'🏬 Township Empire',    cond:() => BUSINESSES.filter(b => b.owned).length >= 5 },
    { id:'full_staff',  name:'👥 Full Crew',          cond:() => STAFF.filter(s => s.hired).length >= 3 },
    { id:'black_friday',name:'🛍️ BF Survivor',        cond:() => G.statsBF >= 1 },
    { id:'rep_king',    name:'⭐ Rep King',           cond:() => G.rep >= 80 },
  ];

  const list = document.getElementById('achievements-list');
  ach.forEach(a => {
    if (a.cond() && !G.achievementsUnlocked.includes(a.id)) {
      G.achievementsUnlocked.push(a.id);
      notify('🏆 Achievement unlocked: ' + a.name);
      addLog('Achievement: ' + a.name, 'good');
    }
  });

  if (list) {
    list.innerHTML = ach.map(a => `
      <div style="padding:6px 10px;border-radius:6px;font-size:12px;
           background:${a.cond() ? 'rgba(46,204,113,0.15)' : 'rgba(255,255,255,0.05)'};
           color:${a.cond() ? 'var(--green)' : 'var(--muted)'}">
        ${a.name} ${a.cond() ? '✅' : '🔒'}
      </div>`).join('');
  }
}

/* ── MAIN TICK ───────────────────────────────────────────── */
let tickCount  = 0;
let gameLoop;

function gameTick() {
  tickCount++;
  const inc = getIncome();

  /* passive income (10 ticks = 1 second) */
  G.cash        += inc / 10;
  G.totalEarned += inc / 10;
  G.salesToday  += inc / 10;
  if (inc > 0) G.customersToday += 0.05;

  /* progress bars on businesses */
  BUSINESSES.filter(b => b.owned).forEach(b => {
    b.progress = Math.min(100, (b.progress || 0) + 1);
  });

  /* stock boy keeps floor */
  const stockBoy = STAFF.find(s => s.id === 'stockboy');
  if (stockBoy && stockBoy.hired) G.stockLevel = Math.max(40, G.stockLevel);
  else if (inc > 0) G.stockLevel = Math.max(0, G.stockLevel - 0.05);

  /* cashier log message every 5 real seconds */
  const cashier = STAFF.find(s => s.id === 'cashier');
  if (cashier && cashier.hired && tickCount % 50 === 0) {
    addLog('Thandi collected income automatically 💸', 'good');
  }

  /* hourly update */
  if (tickCount % 100 === 0) {
    G.hour++;
    if (G.hour >= 24) { G.hour = 0; newDay(); }
    G.tipIndex++;
    updateUI();
  }

  /* random event every ~30 real seconds */
  if (tickCount % 300 === 0 && !pendingEvent) scheduleRandomEvent();

  /* re-render businesses every 2 real seconds */
  if (tickCount % 20 === 0) renderBusinesses();
}

function startGame() {
  gameLoop = setInterval(gameTick, 100);
  setTimeout(() => scheduleRandomEvent(), 5000);
}
