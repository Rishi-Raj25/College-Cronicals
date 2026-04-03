// =============================================
//  main.js — Entry point, game loop bootstrap
// =============================================

(function () {
  const canvas = document.getElementById('gc');
  ctx = canvas.getContext('2d');

  // Scale game container to fit viewport
  function scaleGame() {
    const wrap = document.getElementById('gw');
    const scaleX = window.innerWidth  / CW;
    const scaleY = window.innerHeight / CH;
    const scale  = Math.min(scaleX, scaleY, 1.5); // cap scale at 1.5x
    wrap.style.transform       = `scale(${scale})`;
    wrap.style.transformOrigin = 'top left';
    wrap.style.left = `${(window.innerWidth  - CW * scale) / 2}px`;
    wrap.style.top  = `${(window.innerHeight - CH * scale) / 2}px`;
    wrap.style.position = 'fixed';
  }
  scaleGame();
  window.addEventListener('resize', scaleGame);

  // Initialise game (also called by replayGame)
  window.initGame = function () {
    currentLevelIdx = 0;
    maxUnlocked     = 0;
    coinCount       = 0;
    gameState       = 'title';
    gametime        = 0;
    iData = { name:'', age:'', studentID:'', major:'', thesis:'', research:'' };
    stopMusic();
    document.getElementById('win-screen').classList.remove('show');
    document.getElementById('lvl-complete').classList.remove('show');
    document.getElementById('popup').classList.remove('show');
    hudUpdate(0, 3, 0);
  };

  initGame();

  // ---- Game Loop ----
  let lastTime = null;
  function loop(ts) {
    if (!lastTime) lastTime = ts;
    let dt = (ts - lastTime) / 1000;
    lastTime = ts;
    dt = Math.min(dt, 0.05); // clamp to 50ms max (prevent spiral of death)

    handleTitleInput();
    update(dt);
    render();

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---- Prevent context menu on right-click ----
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  // ---- Touch / mobile swipe controls (basic) ----
  let touchStartX = null;
  let touchStartY = null;
  canvas.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    // Simulate Enter on title
    if (gameState === 'title') {
      _initAudio();
      _loadLevel(0);
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', e => {
    if (!touchStartX) return;
    const dx = e.touches[0].clientX - touchStartX;
    // Inject into Keys to mimic keyboard
    Keys['ArrowLeft']  = dx < -20;
    Keys['ArrowRight'] = dx > 20;
  }, { passive: true });

  canvas.addEventListener('touchend', () => {
    Keys['ArrowLeft']  = false;
    Keys['ArrowRight'] = false;
    // short tap = jump
    Keys['Space'] = true;
    setTimeout(() => { Keys['Space'] = false; }, 120);
    touchStartX = null; touchStartY = null;
  });

  // ---- M key = toggle mute ----
  window.addEventListener('keydown', e => {
    if (e.code === 'KeyM') {
      const muted = toggleMute();
      if (!muted && gameState === 'playing') startMusic(levelDef?.theme ?? 0);
    }
    // ESC on popup = do nothing (keep popup open)
    if (e.code === 'Escape' && gameState === 'popup') e.preventDefault();
  });

  console.log('%cUNI QUEST loaded! 🎓', 'color:#FFD700;font-size:18px;font-family:monospace');
})();
