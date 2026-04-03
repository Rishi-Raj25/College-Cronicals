// =============================================
//  ui.js — HUD, Popup, Level Complete, Win Screen
// =============================================

// ---- HUD ----
function hudUpdate(coinCount, coinTarget, lvlIdx) {
  const theme = THEMES[lvlIdx];
  document.getElementById('hud-name').textContent =
    iData.name ? `★ ${iData.name.toUpperCase()}` : '---';
  document.getElementById('coin-count').textContent  = coinCount;
  document.getElementById('coin-target').textContent = coinTarget;
  document.getElementById('hud-class').textContent   = `[ ${theme.classLabel} ]`;
  document.getElementById('hud-class').style.borderColor = theme.hudBorder;
  document.getElementById('hud-class').style.color        = theme.hudBorder;
}

// ---- Title Screen (drawn on canvas) ----
function drawTitleScreen(ctx, t) {
  // Background
  const grad = ctx.createLinearGradient(0, 0, 0, CH);
  grad.addColorStop(0, '#0d0d20');
  grad.addColorStop(1, '#1a1040');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CW, CH);

  // Stars
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 60; i++) {
    const sx = (i * 137.5) % CW;
    const sy = (i * 97.3)  % (CH - 60);
    const sz = 1 + (i % 3);
    const twinkle = 0.4 + Math.sin(t * 1.5 + i) * 0.4;
    ctx.globalAlpha = twinkle;
    ctx.fillRect(sx, sy, sz, sz);
  }
  ctx.globalAlpha = 1;

  // Pixel campus silhouette at bottom
  ctx.fillStyle = '#1a2a1a';
  const buildingData = [
    [0,80,60],[80,60,40],[140,100,80],[240,70,50],[310,90,60],
    [820,80,50],[890,65,40],[950,95,80]
  ];
  buildingData.forEach(([bx, h, w]) => {
    ctx.fillRect(bx, CH - 60 - h, w, h + 20);
  });

  // "PIXEL CAMPUS" deco
  ctx.fillStyle = '#4CAF50';
  ctx.fillRect(0, CH - 60, CW, 60);
  ctx.fillStyle = '#388E3C';
  ctx.fillRect(0, CH - 65, CW, 8);

  // Game title box
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(120, 80, 720, 130);
  ctx.strokeStyle = '#FFD700';
  ctx.lineWidth = 4;
  ctx.strokeRect(120, 80, 720, 130);

  ctx.font = 'bold 32px "Press Start 2P"';
  ctx.textAlign = 'center';
  // Shadow
  ctx.fillStyle = '#a07800';
  ctx.fillText('UNI QUEST', CW/2 + 3, 143);
  // Gold text
  ctx.fillStyle = '#FFD700';
  ctx.fillText('UNI QUEST', CW/2, 140);

  ctx.font = '10px "Press Start 2P"';
  ctx.fillStyle = '#b44fff';
  ctx.fillText('— THE INHERITANCE CHRONICLES —', CW/2, 190);

  // Subtitle
  ctx.font = '8px "Press Start 2P"';
  ctx.fillStyle = '#aaa';
  ctx.fillText('A C++ OOP LEARNING ADVENTURE', CW/2, 250);

  // Controls
  ctx.font = '7px "Press Start 2P"';
  ctx.fillStyle = '#ccc';
  ctx.fillText('← → MOVE   SPACE JUMP   SHIFT RUN   🎮 CONTROLLER OK', CW/2, 300);

  // Blinking "PRESS ENTER"
  if (Math.floor(t * 2) % 2 === 0) {
    ctx.font = '12px "Press Start 2P"';
    ctx.fillStyle = '#4CAF50';
    ctx.fillText('▶  PRESS ENTER / START  ◀', CW/2, 360);
  }

  // Level select (if levels unlocked)
  ctx.font = '8px "Press Start 2P"';
  ctx.fillStyle = '#FFD700';
  const lvlNames = ['CAMPUS', 'UNIVERSITY', 'RESEARCH LAB'];
  lvlNames.forEach((n, i) => {
    const lx = CW/2 - 240 + i * 160;
    const locked = i > 0 && typeof maxUnlocked !== 'undefined' && i > maxUnlocked;
    ctx.fillStyle = locked ? '#444' : (i === 0 ? '#FF6B6B' : i === 1 ? '#4A90D9' : '#b44fff');
    ctx.fillRect(lx - 60, 415, 120, 50);
    ctx.strokeStyle = locked ? '#333' : '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx - 60, 415, 120, 50);
    ctx.fillStyle = locked ? '#333' : '#fff';
    ctx.font = '7px "Press Start 2P"';
    ctx.fillText(`L${i+1}`, lx, 438);
    ctx.font = '6px "Press Start 2P"';
    ctx.fillText(locked ? '🔒 LOCKED' : n, lx, 455);
  });

  // Press 1/2/3 hint
  ctx.font = '7px "Press Start 2P"';
  ctx.fillStyle = '#666';
  ctx.fillText('PRESS 1 / 2 / 3 TO SELECT LEVEL', CW/2, 495);

  ctx.textAlign = 'left';
}

// ---- Data Popup ----
const FIELD_DEFS = [
  // Level 0 — Person
  [
    { key: 'name',  label: 'NAME',  type: 'text',   inherited: false, lvl: 0 },
    { key: 'age',   label: 'AGE',   type: 'number', inherited: false, lvl: 0 },
  ],
  // Level 1 — Student
  [
    { key: 'name',      label: 'NAME (INHERITED)',    type: 'text',   inherited: true },
    { key: 'age',       label: 'AGE (INHERITED)',     type: 'number', inherited: true },
    { key: 'studentID', label: 'STUDENT ID',          type: 'text',   inherited: false, lvl: 1 },
    { key: 'major',     label: 'MAJOR / COURSE',      type: 'text',   inherited: false, lvl: 1 },
  ],
  // Level 2 — Postgraduate
  [
    { key: 'name',      label: 'NAME (INHERITED)',      type: 'text',   inherited: true },
    { key: 'age',       label: 'AGE (INHERITED)',       type: 'number', inherited: true },
    { key: 'studentID', label: 'STUDENT ID (INHERITED)',type: 'text',   inherited: true },
    { key: 'major',     label: 'MAJOR (INHERITED)',     type: 'text',   inherited: true },
    { key: 'thesis',    label: 'THESIS TITLE',          type: 'text',   inherited: false, lvl: 2 },
    { key: 'research',  label: 'RESEARCH AREA',         type: 'text',   inherited: false, lvl: 2 },
  ],
];

const POPUP_TITLES = [
  'PERSON CLASS DATA',
  'STUDENT CLASS DATA',
  'POSTGRADUATE CLASS DATA',
];

function openPopup(lvlIdx) {
  sfxPopupOpen();
  const fields = FIELD_DEFS[lvlIdx];

  // Set title
  document.getElementById('popup-title').textContent = POPUP_TITLES[lvlIdx];

  // Build fields
  const container = document.getElementById('popup-fields');
  container.innerHTML = '';

  fields.forEach(f => {
    const row = document.createElement('div');
    row.className = 'field-row';

    const label = document.createElement('label');
    label.className = 'field-label ' + (f.inherited ? 'inherited' : `new-l${f.lvl}`);
    label.textContent = (f.inherited ? '⬛ ' : '★ ') + f.label;
    label.htmlFor = 'field-' + f.key;

    const input = document.createElement('input');
    input.id = 'field-' + f.key;
    input.type = f.type || 'text';
    input.className = 'field-input ' + (f.inherited ? '' : `new-l${f.lvl}`);
    input.value = iData[f.key] || '';
    input.readOnly = f.inherited;
    input.disabled = f.inherited;
    input.placeholder = f.inherited ? '(carried forward)' : 'TYPE HERE...';
    if (f.type === 'number') { input.min = 1; input.max = 120; }

    row.appendChild(label);
    row.appendChild(input);
    container.appendChild(row);
  });

  document.getElementById('popup').classList.add('show');

  // Focus first new field
  const firstNew = container.querySelector('.field-input:not(:disabled)');
  if (firstNew) setTimeout(() => firstNew.focus(), 100);
}

function submitPopup() {
  const lvlIdx = typeof currentLevelIdx !== 'undefined' ? currentLevelIdx : 0;
  const fields = FIELD_DEFS[lvlIdx];
  let valid = true;

  fields.forEach(f => {
    if (!f.inherited) {
      const el = document.getElementById('field-' + f.key);
      if (!el || !el.value.trim()) { valid = false; el && el.focus(); }
      else iData[f.key] = el.value.trim();
    }
  });

  if (!valid) {
    document.getElementById('popup-submit').textContent = 'FILL ALL FIELDS!';
    setTimeout(() => { document.getElementById('popup-submit').textContent = 'CONFIRM ▶'; }, 1500);
    return;
  }

  sfxPopupClose();
  document.getElementById('popup').classList.remove('show');
  hudUpdate(
    typeof coinCount !== 'undefined' ? coinCount : 0,
    COIN_TARGETS[lvlIdx],
    lvlIdx
  );

  // Signal game to continue
  if (typeof onPopupClosed === 'function') onPopupClosed();
}

// ---- Level Complete ----
function showLevelComplete(lvlIdx) {
  sfxLevelComplete();
  const isLast = lvlIdx >= LEVELS.length - 1;
  document.getElementById('lc-title').textContent = isLast ? 'FINAL LEVEL DONE!' : 'LEVEL COMPLETE!';
  document.getElementById('lc-sub').textContent =
    isLast
      ? 'Heading to the win screen...'
      : `Next: ${LEVELS[lvlIdx + 1]?.name || ''}`;
  document.getElementById('lc-btn').textContent = isLast ? 'SEE RESULTS ▶' : 'NEXT LEVEL ▶';
  document.getElementById('lvl-complete').classList.add('show');
}

function hideLevelComplete() {
  document.getElementById('lvl-complete').classList.remove('show');
}

// ---- Win Screen ----
function showWinScreen() {
  sfxWin();
  stopMusic();

  // Build inheritance chain
  const chain = document.getElementById('win-chain');
  chain.innerHTML = `
    <div class="chain-section">
      <div class="chain-card person">
        <div class="chain-card-title">🔴 class Person</div>
        <div class="chain-field">string name = <span>"${iData.name}"</span>;</div>
        <div class="chain-field">int age = <span>${iData.age}</span>;</div>
      </div>
    </div>
    <div class="chain-arrow chain-indent-1">  ↓ : public Person</div>
    <div class="chain-section chain-indent-1">
      <div class="chain-card student">
        <div class="chain-card-title">🔵 class Student</div>
        <div class="chain-field">string studentID = <span>"${iData.studentID}"</span>;</div>
        <div class="chain-field">string major = <span>"${iData.major}"</span>;</div>
      </div>
    </div>
    <div class="chain-arrow chain-indent-2">    ↓ : public Student</div>
    <div class="chain-section chain-indent-2">
      <div class="chain-card postgrad">
        <div class="chain-card-title">🟣 class Postgraduate</div>
        <div class="chain-field">string thesis = <span>"${iData.thesis}"</span>;</div>
        <div class="chain-field">string research = <span>"${iData.research}"</span>;</div>
      </div>
    </div>
  `;

  // Build C++ code block
  const cpp = document.getElementById('win-cpp');
  cpp.innerHTML =
    `<span class="cpp-cmt">// YOUR C++ OBJECT</span>\n\n` +
    `<span class="cpp-kw">class</span> <span class="cpp-cls">Person</span> {\n` +
    `  <span class="cpp-kw">public</span>:\n` +
    `    <span class="cpp-type">string</span> name = <span class="cpp-val">"${iData.name}"</span>;\n` +
    `    <span class="cpp-type">int</span>    age  = <span class="cpp-val">${iData.age}</span>;\n` +
    `};\n\n` +
    `<span class="cpp-kw">class</span> <span class="cpp-cls">Student</span> : <span class="cpp-inh">public</span> Person {\n` +
    `  <span class="cpp-kw">public</span>:\n` +
    `    <span class="cpp-type">string</span> studentID = <span class="cpp-val">"${iData.studentID}"</span>;\n` +
    `    <span class="cpp-type">string</span> major     = <span class="cpp-val">"${iData.major}"</span>;\n` +
    `};\n\n` +
    `<span class="cpp-kw">class</span> <span class="cpp-cls">Postgraduate</span> : <span class="cpp-inh">public</span> Student {\n` +
    `  <span class="cpp-kw">public</span>:\n` +
    `    <span class="cpp-type">string</span> thesis   = <span class="cpp-val">"${iData.thesis}"</span>;\n` +
    `    <span class="cpp-type">string</span> research = <span class="cpp-val">"${iData.research}"</span>;\n` +
    `};`;

  document.getElementById('win-screen').classList.add('show');
}

function replayGame() {
  document.getElementById('win-screen').classList.remove('show');
  iData = { name:'', age:'', studentID:'', major:'', thesis:'', research:'' };
  if (typeof initGame === 'function') initGame();
}
