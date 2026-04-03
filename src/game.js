// =============================================
//  game.js — Main state machine + update/render loop
// =============================================

// Exposed globals used by ui.js
let currentLevelIdx = 0;
let maxUnlocked     = 0;
let coinCount       = 0;
let gameState       = 'title'; // title | playing | popup | lvlcomplete | win | dead

// Runtime objects
let player   = null;
let enemies  = [];
let coins    = [];
let levelDef = null;
let cameraX  = 0;
let gametime = 0;
let deathFlashAlpha = 0;
let flagReached = false;
let popupDone   = [false, false, false]; // whether popup was shown this level
let scorePopups = [];
let _flagWarnCd = 0;

// Canvas context (set in main.js)
let ctx = null;

// Called by ui.js when popup is submitted
function onPopupClosed() {
  gameState = 'playing';
  _resumeMusic();
}

// Called by ui.js level-complete button
function nextLevel() {
  hideLevelComplete();
  if (currentLevelIdx >= LEVELS.length - 1) {
    showWinScreen();
    gameState = 'win';
  } else {
    currentLevelIdx++;
    if (currentLevelIdx > maxUnlocked) maxUnlocked = currentLevelIdx;
    _loadLevel(currentLevelIdx);
  }
}

// ---- Level loading ----
function _loadLevel(idx) {
  currentLevelIdx = idx;
  levelDef  = LEVELS[idx];
  coinCount = 0;
  flagReached = false;
  popupDone[idx] = false;

  // Build coins
  coins = levelDef.coins.map(c => ({ ...c, collected: false }));

  // Build enemies
  enemies = levelDef.enemies.map(e => new Enemy(e));

  // Create / reset player
  const stage = idx; // 0=Person,1=Student,2=Postgrad
  if (!player) {
    player = new Player(levelDef.playerStart.x, levelDef.playerStart.y);
  } else {
    player.reset(levelDef.playerStart.x, levelDef.playerStart.y, stage);
  }
  player.stage = stage;

  cameraX  = 0;
  gametime = 0;
  scorePopups = [];
  deathFlashAlpha = 0;

  gameState = 'playing';

  hudUpdate(coinCount, levelDef.coinTarget, idx);
  _resumeMusic();
}

function _resumeMusic() {
  if (levelDef) startMusic(levelDef.theme);
}

// ---- Main update ----
function update(dt) {
  gametime += dt;

  if (gameState === 'title') return;
  if (gameState === 'popup' || gameState === 'lvlcomplete' || gameState === 'win') return;

  if (gameState === 'dead') {
    deathFlashAlpha = Math.max(0, deathFlashAlpha - dt * 1.5);
    player.update(dt, [], levelDef.width);
    if (player.deadTimer <= 0) {
      // Respawn
      deathFlashAlpha = 0;
      player.reset(levelDef.playerStart.x, levelDef.playerStart.y, currentLevelIdx);
      coinCount = 0;
      coins.forEach(c => c.collected = false);
      enemies.forEach((e, i) => {
        const def = levelDef.enemies[i];
        e.dead = false; e.deadTimer = 0;
        e.x = def.x; e.y = def.y; e.dir = def.dir;
        e.vx = [50, 40, 70][e.type] * def.dir;
        e.vy = 0;
      });
      flagReached = false;
      popupDone[currentLevelIdx] = false;
      gameState = 'playing';
      hudUpdate(coinCount, levelDef.coinTarget, currentLevelIdx);
      _resumeMusic();
    }
    return;
  }

  // === PLAYING ===
  const platforms = levelDef.platforms;

  // Update enemies
  enemies.forEach(e => e.update(dt, platforms, levelDef.width));

  // Update player
  player.update(dt, platforms, levelDef.width);

  // Fell into pit?
  if (player.y > CH + 60 && !player.dead) {
    player.die();
    deathFlashAlpha = 0.7;
    gameState = 'dead';
    return;
  }

  // Enemy interactions
  enemies.forEach(e => {
    if (e.dead) return;
    if (e.canBeStomp(player)) {
      e.stomp();
      player.bounce();
      scorePopups.push({ x: e.x, y: e.y - 10, text: '+100', life: 1, maxLife: 1 });
    } else if (e.hitsPlayer(player) && !player.dead) {
      player.die();
      deathFlashAlpha = 0.7;
      gameState = 'dead';
    }
  });

  // Coin collection
  coins.forEach(c => {
    if (c.collected) return;
    if (_overlap(player, { x: c.x, y: c.y, w: 16, h: 16 })) {
      c.collected = true;
      coinCount++;
      sfxCoin();
      scorePopups.push({ x: c.x, y: c.y - 8, text: '🪙', life: 0.8, maxLife: 0.8 });
      hudUpdate(coinCount, levelDef.coinTarget, currentLevelIdx);

      // Trigger popup when threshold reached
      if (coinCount >= levelDef.coinTarget && !popupDone[currentLevelIdx]) {
        popupDone[currentLevelIdx] = true;
        gameState = 'popup';
        stopMusic();
        setTimeout(() => openPopup(currentLevelIdx), 200);
      }
    }
  });

  // Flag / level end
  if (!flagReached) {
    const f = levelDef.flag;
    if (_overlap(player, { x: f.x - 10, y: f.y, w: 56, h: CH - 80 - f.y })) {
      if (!popupDone[currentLevelIdx]) {
        // Must collect enough coins first — visual nudge (cooldown to prevent spam)
        if (_flagWarnCd <= 0) {
          scorePopups.push({ x: player.x, y: player.y - 20, text: 'COLLECT COINS!', life: 2, maxLife: 2 });
          _flagWarnCd = 3;
        }
      } else {
        flagReached = true;
        stopMusic();
        gameState = 'lvlcomplete';
        setTimeout(() => showLevelComplete(currentLevelIdx), 600);
      }
    }
  }
  if (_flagWarnCd > 0) _flagWarnCd -= dt;

  // Score popup decay
  scorePopups = scorePopups.filter(p => { p.life -= dt; p.y -= 30 * dt; return p.life > 0; });

  // Camera — smooth follow with bounds
  const targetCamX = player.x - CW * 0.3;
  cameraX += (targetCamX - cameraX) * Math.min(1, dt * 8);
  cameraX = Math.max(0, Math.min(cameraX, levelDef.width - CW));
}

// ---- Overlap helper ----
function _overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x &&
         a.y < b.y + b.h && a.y + a.h > b.y;
}

// ---- Main render ----
function render() {
  if (!ctx) return;
  ctx.clearRect(0, 0, CW, CH);

  const hud = document.getElementById('hud');

  if (gameState === 'title') {
    if (hud) hud.style.display = 'none';
    drawTitleScreen(ctx, gametime);
    return;
  }
  if (hud) hud.style.display = 'flex';

  const theme = levelDef ? levelDef.theme : 0;

  // Background (drawn in screen space — parallax handled internally)
  drawBackground(ctx, theme, cameraX, gametime);

  // Camera transform for world objects
  ctx.save();
  ctx.translate(-Math.round(cameraX), 0);

  // Platforms
  const platforms = levelDef.platforms;
  platforms.forEach((p, i) => drawPlatform(ctx, p, theme, i === 0));

  // Coins
  coins.forEach(c => drawCoin(ctx, c, gametime));

  // Flag
  if (levelDef) drawFlag(ctx, levelDef.flag, flagReached, gametime);

  // Enemies
  enemies.forEach(e => e.draw(ctx, gametime));

  // Player
  if (!player.dead || player.deadTimer > 0) drawPlayer(ctx, player);

  // Score popups (in world space)
  drawScorePopup(ctx, scorePopups);

  ctx.restore();

  // Death flash (screen space)
  if (deathFlashAlpha > 0) drawDeathFlash(ctx, deathFlashAlpha);

  // Mini-map / progress bar (screen space)
  _drawProgressBar(ctx);
}

function _drawProgressBar(ctx) {
  if (!levelDef) return;
  const barW = CW - 200;
  const barX = 100;
  const barY = CH - 14;
  const barH = 6;
  const prog = Math.min(1, (player.x) / (levelDef.width - CW));

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(barX, barY, barW, barH);
  const t = THEMES[levelDef.theme];
  ctx.fillStyle = t.uiAccent;
  ctx.fillRect(barX, barY, barW * prog, barH);

  // Player dot
  ctx.fillStyle = '#fff';
  ctx.fillRect(barX + barW * prog - 2, barY - 1, 4, barH + 2);

  // Flag dot
  ctx.fillStyle = '#4CAF50';
  const flagProg = levelDef.flag.x / levelDef.width;
  ctx.fillRect(barX + barW * flagProg - 2, barY, 4, barH);
}

// ---- Title screen input ----
let _enterWasDown = false;

function handleTitleInput() {
  if (gameState !== 'title') return;
  const pressed = inputStart() || inputJumpHeld();
  if (pressed && !_enterWasDown) {
    _enterWasDown = true;
    _initAudio();  // must resume audio context on user gesture
    _loadLevel(currentLevelIdx);
  }
  if (!pressed) _enterWasDown = false;

  // Level select with keys 1/2/3
  if (Keys['Digit1']) { _initAudio(); currentLevelIdx = 0; _loadLevel(0); }
  if (Keys['Digit2'] && maxUnlocked >= 1) { _initAudio(); currentLevelIdx = 1; _loadLevel(1); }
  if (Keys['Digit3'] && maxUnlocked >= 2) { _initAudio(); currentLevelIdx = 2; _loadLevel(2); }
}
