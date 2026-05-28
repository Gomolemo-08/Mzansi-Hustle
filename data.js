/* ============================================================
   data.js — All game content lives here.
   Add / edit businesses, upgrades, staff, and events freely.
   ============================================================ */

/* ── BUSINESSES ──────────────────────────────────────────────
   baseCost   : purchase price (0 = you start with it)
   baseIncome : rands per second at level 1
   repReq     : minimum reputation % to buy
   tag        : displayed label
   ---------------------------------------------------------- */
const BUSINESSES = [
  { id:'spaza',       name:'Spaza Shop',      icon:'🛒', desc:'The OG. Bread, milk, airtime & sweets.',          baseCost:0,     baseIncome:0.8,  owned:true,  level:1, progress:0, repReq:0,  tag:'Starter' },
  { id:'tavern',      name:'Shebeen/Tavern',  icon:'🍺', desc:'Cold Carling and braai on weekends.',             baseCost:300,   baseIncome:2.5,  owned:false, level:0, progress:0, repReq:40, tag:'Social'  },
  { id:'hairsalon',   name:'Hair Salon',      icon:'✂️', desc:'Braids, weaves & relaxers. Always busy.',         baseCost:500,   baseIncome:3.2,  owned:false, level:0, progress:0, repReq:45, tag:'Beauty'  },
  { id:'carwash',     name:'Car Wash',        icon:'🚗', desc:'Bucket wash & polish. R50 a car.',                baseCost:800,   baseIncome:4.8,  owned:false, level:0, progress:0, repReq:55, tag:'Auto'    },
  { id:'tuckshop',    name:'School Tuck Shop',icon:'🍱', desc:'Vetkoek, chips & fruit for learners.',            baseCost:1200,  baseIncome:6.0,  owned:false, level:0, progress:0, repReq:60, tag:'Food'    },
  { id:'container',   name:'Container Store', icon:'📦', desc:'Clothing, bags & accessories.',                   baseCost:2000,  baseIncome:9.5,  owned:false, level:0, progress:0, repReq:65, tag:'Retail'  },
  { id:'internet',    name:'Internet Café',   icon:'💻', desc:'CVs, UIF forms & social media.',                  baseCost:3500,  baseIncome:15,   owned:false, level:0, progress:0, repReq:70, tag:'Tech'    },
  { id:'chickenfarm', name:'Chicken Farm',    icon:'🐔', desc:'Fresh braai stock for the whole hood.',           baseCost:6000,  baseIncome:25,   owned:false, level:0, progress:0, repReq:75, tag:'Agri'    },
  { id:'pawnshop',    name:'Pawn Shop',       icon:'💍', desc:'Cash loans & second-hand goods.',                 baseCost:10000, baseIncome:42,   owned:false, level:0, progress:0, repReq:80, tag:'Finance' },
  { id:'mall',        name:'Township Mall',   icon:'🏬', desc:'Mini-mall. The ultimate empire.',                 baseCost:25000, baseIncome:100,  owned:false, level:0, progress:0, repReq:90, tag:'Empire'  },
];

/* ── UPGRADES ────────────────────────────────────────────────
   req   : id of another upgrade that must be bought first
   effect: function run once on purchase (modifies G)
   ---------------------------------------------------------- */
const UPGRADES = [
  { id:'generator', name:'Generator (Petrol)',    icon:'⚡', desc:'Survive load shedding. -60% LS penalty.',       cost:400,  bought:false, effect:()=>{ G.lsMultiplier = 0.4; } },
  { id:'inverter',  name:'Solar Inverter',        icon:'☀️', desc:'Full power during load shedding.',              cost:1200, bought:false, effect:()=>{ G.lsMultiplier = 0;   }, req:'generator' },
  { id:'fridge',    name:'Walk-In Fridge',        icon:'❄️', desc:'Cold drinks. +20% income on hot days.',         cost:600,  bought:false, effect:()=>{ G.hotBonus = 0.2; } },
  { id:'cctv',      name:'CCTV Cameras',          icon:'📷', desc:'+5 reputation, reduces theft.',                 cost:800,  bought:false, effect:()=>{ G.rep = Math.min(100, G.rep + 5); } },
  { id:'pos',       name:'POS Machine',           icon:'💳', desc:'Accept card payments. +15% income.',            cost:1000, bought:false, effect:()=>{ G.posBonus = 0.15; } },
  { id:'delivery',  name:'Delivery Bakkie',       icon:'🚐', desc:'Deliver stock. Avoids taxi strike disruption.', cost:2500, bought:false, effect:()=>{ G.hasBakkie = true; } },
  { id:'loyalty',   name:'Loyalty Card System',   icon:'🃏', desc:'+25% retention, +10 rep.',                      cost:1500, bought:false, effect:()=>{ G.rep = Math.min(100, G.rep + 10); G.loyaltyBonus = 0.25; } },
  { id:'wifi',      name:'Free WiFi Hotspot',     icon:'📶', desc:'Draw more customers. +20% footfall.',           cost:900,  bought:false, effect:()=>{ G.wifiBonus = 0.2; } },
  { id:'music',     name:'Sound System',          icon:'🎵', desc:'Amapiano plays. +10% income.',                  cost:500,  bought:false, effect:()=>{ G.musicBonus = 0.1; } },
  { id:'security',  name:'Armed Security',        icon:'🛡️', desc:'No robberies. Peace of mind.',                  cost:2000, bought:false, effect:()=>{ G.secured = true; } },
];

/* ── STAFF ───────────────────────────────────────────────────
   cost   : once-off hiring fee
   salary : deducted per in-game day
   effect : string key — logic handled in engine.js
   ---------------------------------------------------------- */
const STAFF = [
  { id:'cashier',    name:'Thandi',      role:'Cashier',     icon:'👩',    desc:'Auto-collects income every 5s.',              cost:200,  salary:15, hired:false, effect:'autocollect' },
  { id:'stockboy',   name:'Sipho',       role:'Stock Boy',   icon:'👦',    desc:'Auto-restocks. Stock never drops below 40%.', cost:150,  salary:10, hired:false, effect:'autostock'   },
  { id:'manager',    name:'Mrs Dlamini', role:'Manager',     icon:'👩‍💼',   desc:'Runs businesses while you sleep. +30% income.',cost:800,  salary:50, hired:false, effect:'manager'     },
  { id:'security',   name:'Big Boy',     role:'Security',    icon:'💪',    desc:'Reduces robbery events by 70%.',              cost:350,  salary:25, hired:false, effect:'security'    },
  { id:'marketer',   name:'Zinhle',      role:'Marketer',    icon:'📣',    desc:'+2 rep per day, boosts Black Friday.',        cost:600,  salary:40, hired:false, effect:'marketer'    },
  { id:'accountant', name:'Mr Khoza',    role:'Accountant',  icon:'👨‍💻',   desc:'-15% expenses (net +15% profit).',            cost:1200, salary:80, hired:false, effect:'accountant'  },
];

/* ── EVENTS ──────────────────────────────────────────────────
   type   : used by engine for side-effects (loadshed/taxi/etc.)
   stage  : load shedding stage number (loadshed events only)
   choices: array of { text, cost, rep, msg }
   ---------------------------------------------------------- */
const EVENTS = [
  {
    id:'loadshed2', icon:'⚡',
    title:'🕯️ Load Shedding Stage 2',
    desc:'Eskom implements Stage 2. Power out 4 hours a day. Your fridges are at risk!',
    type:'loadshed', stage:2,
    choices:[
      { text:'🔦 Buy Candles',      cost:30,  rep:2,   msg:'Candles lit, business continues... slowly.' },
      { text:'⚡ Run Generator',    cost:80,  rep:5,   msg:'Generator humming! Customers impressed.' },
      { text:'😤 Just Close Early', cost:0,   rep:-10, msg:'You closed early. Customers went elsewhere.' },
    ],
  },
  {
    id:'loadshed4', icon:'🔌',
    title:'☠️ Load Shedding Stage 4',
    desc:'Eskom implements Stage 4. 8 hours of darkness per day. This is an emergency!',
    type:'loadshed', stage:4,
    choices:[
      { text:'⚡ Full Generator (R150)',  cost:150, rep:8,   msg:'Generator at full blast. Locals call you a legend!' },
      { text:'💡 Solar Backup (R200)',    cost:200, rep:12,  msg:'Solar panels engaged. Eco-boss move!' },
      { text:'😢 Survive somehow',        cost:0,   rep:-15, msg:'You struggled through. Lost some regulars.' },
    ],
  },
  {
    id:'taxistrike', icon:'✊',
    title:'🚕 Taxi Strike!',
    desc:'The taxi association called a stayaway. No one can get to your shop. Footfall is down 70%!',
    type:'taxi',
    choices:[
      { text:'📦 Deliver to homes (R50)', cost:50,  rep:15,  msg:'You delivered door-to-door. Hero of the township!' },
      { text:'🤝 Donate to taxi fund',    cost:100, rep:20,  msg:'Strike ended early. Taxis running again!' },
      { text:'⏳ Wait it out',            cost:0,   rep:-5,  msg:'Strike lasted 3 days. Painful.' },
    ],
  },
  {
    id:'robbery', icon:'😱',
    title:'🔫 Armed Robbery Attempt',
    desc:'Three men tried to rob your shop at night. Scary stuff in Mzansi!',
    type:'robbery',
    choices:[
      { text:'🛡️ Show CCTV evidence',       cost:0,   rep:5,   msg:'Caught on camera! Community respects you.' },
      { text:'💸 Pay them off (R200)',       cost:200, rep:-10, msg:'Word spread. Now everyone thinks you\'re soft.' },
      { text:'📢 Alert community watch',     cost:0,   rep:10,  msg:'Community watch responded fast. Township has your back!' },
    ],
  },
  {
    id:'blackfriday', icon:'🤑',
    title:'🛍️ BLACK FRIDAY!',
    desc:'It\'s Black Friday! Malls are a mess, but YOUR shop has everything people need. 3× income for 2 days!',
    type:'blackfriday',
    choices:[
      { text:'💰 Stock up heavy (R300)', cost:300, rep:5,  msg:'You stocked up. Sales through the roof! R-R-R!' },
      { text:'📢 Run promos',            cost:0,   rep:15, msg:'Promos went viral on WhatsApp! Whole township came!' },
    ],
  },
  {
    id:'rain', icon:'⛈️',
    title:'🌧️ Heavy Rain',
    desc:'Heavy Cape rain (or Jo\'burg storms) — customers staying home. Delivery demand up!',
    type:'rain',
    choices:[
      { text:'🚐 Offer delivery (R30)', cost:30, rep:8, msg:'Rain hustle! People love the delivery service.' },
      { text:'☕ Hot drinks special',   cost:20, rep:5, msg:'Milo and tea special got everyone talking!' },
    ],
  },
  {
    id:'inspection', icon:'📋',
    title:'🏛️ Municipal Inspection',
    desc:'A municipal inspector arrives. Papers and permits being checked!',
    type:'inspect',
    choices:[
      { text:'📄 Show all documents',     cost:0,   rep:10, msg:'Everything in order! Inspector impressed.' },
      { text:'💸 Speed things up (R100)', cost:100, rep:-5, msg:'Handled... but feels wrong.' },
      { text:'😤 Argue your rights',      cost:0,   rep:-8, msg:'Inspector left but marked you for follow-up.' },
    ],
  },
  {
    id:'matric', icon:'🥳',
    title:'🎓 Matric Results Day!',
    desc:'Matric results are out! Families celebrating — surge of customers buying cool drinks and snacks!',
    type:'holiday',
    choices:[
      { text:'🎉 Run a special (R50 stock)', cost:50, rep:15, msg:'Special deals! Families remember your kindness.' },
      { text:'💰 Normal prices',             cost:0,  rep:0,  msg:'Sales good. Not a memorable moment though.' },
    ],
  },
];

/* ── TIPS ────────────────────────────────────────────────── */
const TIPS = [
  'Buy a generator to survive load shedding! 🔦',
  'Taxi strike? Stock up before it starts! 🚕',
  'Black Friday gives 3× income for 2 days! 🛍️',
  'Hire a cashier to auto-collect income every 5s 💸',
  'Reputation unlocks new businesses — serve customers well!',
  'Upgrade your spaza first before buying new businesses',
  'Rain means fewer street customers, more spaza sales ☔',
  'Keep stock above 50% to avoid losing customers',
  'Solar inverter = never worry about Eskom again ☀️',
  'The Township Mall is the ultimate goal. Hustle hard! 🏬',
];
