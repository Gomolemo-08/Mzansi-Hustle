# 🛒 Mzansi Hustle

A township business empire idle/strategy game set in South Africa.

---

## Project Structure

```
mzansi-hustle/
├── index.html          ← Game shell & layout (HTML only, no logic)
├── css/
│   └── style.css       ← All visual styles & CSS variables
└── js/
    ├── data.js         ← ✏️  EDIT THIS to change game content
    ├── engine.js       ← Game state (G) and core logic
    ├── ui.js           ← All DOM rendering functions
    └── main.js         ← Boot sequence
```

---

## How to Run

Open `index.html` in any modern browser. No build step needed.

---

## How to Modify

### ✏️ Add a new business
Edit `js/data.js` — add an entry to the `BUSINESSES` array:

```js
{
  id:         'butchery',        // unique key
  name:       'Township Butchery',
  icon:       '🥩',
  desc:       'Braai packs & slap chips.',
  baseCost:   4500,              // purchase price
  baseIncome: 18,                // R/s at level 1
  owned:      false,
  level:      0,
  progress:   0,
  repReq:     72,                // reputation % needed to buy
  tag:        'Food',
}
```

### ✏️ Add a new upgrade
Edit `js/data.js` — add an entry to the `UPGRADES` array:

```js
{
  id:     'espresso',
  name:   'Espresso Machine',
  icon:   '☕',
  desc:   'Coffee corner. +8% income.',
  cost:   700,
  bought: false,
  effect: () => { G.coffeeBonus = 0.08; },
  // req: 'some_other_upgrade_id',  // optional prerequisite
}
```

Then use `G.coffeeBonus` in the `getIncome()` function in `engine.js`.

### ✏️ Add a new event
Edit `js/data.js` — add an entry to the `EVENTS` array:

```js
{
  id:    'worldcup',
  icon:  '⚽',
  title: '⚽ World Cup Fever!',
  desc:  'SA is through the qualifiers! Everyone is buying snacks and beer.',
  type:  'holiday',
  choices: [
    { text: '📺 Set up a viewing area (R80)', cost: 80, rep: 20, msg: 'Packed house! Best day ever.' },
    { text: '💰 Normal business',            cost:  0, rep:  0, msg: 'Still busy, but you missed out.' },
  ],
}
```

Then reference it in `scheduleRandomEvent()` in `engine.js`:
```js
else if (r < 0.70) showEvent(EVENTS.find(e => e.id === 'worldcup'));
```

### ✏️ Add a new staff member
Edit `js/data.js` — add to the `STAFF` array:

```js
{
  id:     'chef',
  name:   'Mama Joyce',
  role:   'Chef',
  icon:   '👩‍🍳',
  desc:   'Cooks vetkoek & bunny chow. +20% food income.',
  cost:   500,
  salary: 35,
  hired:  false,
  effect: 'chef',   // handle this key in engine.js gameTick() if needed
}
```

### 🎨 Change colours
All colours are CSS variables at the top of `css/style.css`:

```css
:root {
  --gold:   #F5A623;
  --green:  #2ECC71;
  --red:    #E74C3C;
  --blue:   #3498DB;
  --dark:   #1A1A2E;
  --darker: #0D0D1A;
  --panel:  #16213E;
  --card:   #0F3460;
  --text:   #E8E8E8;
  --muted:  #8899AA;
  --border: #2A3F5F;
  --font:   'Calibri', sans-serif;
}
```

### ⚙️ Tweak game balance
In `engine.js`:
- `G.cash` (line ~12) — starting cash
- `G.rep`  (line ~16) — starting reputation
- `G.blackFridayIn` — days until first Black Friday
- `upgradeCost(b)` function — controls how fast upgrade costs scale
- `gameTick()` — `tickCount % 300` controls event frequency (lower = more events)

---

## File Responsibilities

| File | What to change |
|---|---|
| `data.js` | Content: businesses, upgrades, staff, events, tips |
| `engine.js` | Balance, formulas, game logic, income calculation |
| `ui.js` | How things look / render |
| `css/style.css` | All visual styling |
| `index.html` | Layout structure only |
