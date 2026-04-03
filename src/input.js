// =============================================
//  input.js — Keyboard + Gamepad API + Touch
// =============================================

const Keys = {};
let _gpIdx = null;

// Touch states
let touchLeft = false;
let touchRight = false;
let touchUp = false;
let touchDown = false;
let touchJump = false;
let touchStart = false;

// Keyboard
window.addEventListener('keydown', e => {
  Keys[e.code] = true;
  // prevent page scroll for game keys
  if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
    if (e.target.tagName !== 'INPUT') {
      e.preventDefault();
    }
  }
});
window.addEventListener('keyup',   e => { Keys[e.code] = false; });

// Gamepad
window.addEventListener('gamepadconnected', e => {
  _gpIdx = e.gamepad.index;
  const hint = document.getElementById('ctrl-hint');
  if (hint) { hint.style.display = 'block'; setTimeout(() => hint.style.display = 'none', 3000); }
});
window.addEventListener('gamepaddisconnected', () => { _gpIdx = null; });

function _gp() {
  if (_gpIdx === null) return null;
  return navigator.getGamepads()[_gpIdx] || null;
}

// Touch listeners
document.addEventListener('DOMContentLoaded', () => {
  const btnL = document.getElementById('touch-left');
  const btnR = document.getElementById('touch-right');
  const btnU = document.getElementById('touch-up');
  const btnD = document.getElementById('touch-down');
  const btnJ = document.getElementById('touch-jump');
  const btnS = document.getElementById('touch-start');

  if (btnL) {
    btnL.addEventListener('touchstart', e => { e.preventDefault(); touchLeft = true; });
    btnL.addEventListener('touchend', e => { e.preventDefault(); touchLeft = false; });
    btnL.addEventListener('touchcancel', e => { e.preventDefault(); touchLeft = false; });
  }
  if (btnR) {
    btnR.addEventListener('touchstart', e => { e.preventDefault(); touchRight = true; });
    btnR.addEventListener('touchend', e => { e.preventDefault(); touchRight = false; });
    btnR.addEventListener('touchcancel', e => { e.preventDefault(); touchRight = false; });
  }
  if (btnU) {
    btnU.addEventListener('touchstart', e => { e.preventDefault(); touchUp = true; });
    btnU.addEventListener('touchend', e => { e.preventDefault(); touchUp = false; });
    btnU.addEventListener('touchcancel', e => { e.preventDefault(); touchUp = false; });
  }
  if (btnD) {
    btnD.addEventListener('touchstart', e => { e.preventDefault(); touchDown = true; });
    btnD.addEventListener('touchend', e => { e.preventDefault(); touchDown = false; });
    btnD.addEventListener('touchcancel', e => { e.preventDefault(); touchDown = false; });
  }
  if (btnJ) {
    btnJ.addEventListener('touchstart', e => { e.preventDefault(); touchJump = true; });
    btnJ.addEventListener('touchend', e => { e.preventDefault(); touchJump = false; });
    btnJ.addEventListener('touchcancel', e => { e.preventDefault(); touchJump = false; });
  }
  if (btnS) {
    btnS.addEventListener('touchstart', e => { e.preventDefault(); touchStart = true; });
    btnS.addEventListener('touchend', e => { e.preventDefault(); touchStart = false; });
    btnS.addEventListener('touchcancel', e => { e.preventDefault(); touchStart = false; });
  }
});

// ---- Public input queries ----
function inputLeft() {
  const gp = _gp();
  return Keys['ArrowLeft'] || Keys['KeyA'] || touchLeft ||
    !!(gp && (gp.axes[0] < -0.3 || gp.buttons[14]?.pressed));
}

function inputRight() {
  const gp = _gp();
  return Keys['ArrowRight'] || Keys['KeyD'] || touchRight ||
    !!(gp && (gp.axes[0] > 0.3 || gp.buttons[15]?.pressed));
}

function inputJumpHeld() {
  const gp = _gp();
  return Keys['ArrowUp'] || Keys['Space'] || Keys['KeyW'] || Keys['KeyZ'] || touchJump || touchUp ||
    !!(gp && (gp.buttons[0]?.pressed || gp.buttons[2]?.pressed));
}

function inputRun() {
  const gp = _gp();
  return Keys['ShiftLeft'] || Keys['ShiftRight'] || Keys['KeyX'] || touchRight || touchLeft || // Mobile: Auto-run or walk? For now let's not force run. We'll leave run as shift.
    !!(gp && gp.buttons[1]?.pressed);
}

function inputStart() {
  const gp = _gp();
  return Keys['Enter'] || Keys['Space'] || touchStart ||
    !!(gp && (gp.buttons[9]?.pressed || gp.buttons[0]?.pressed));
}
