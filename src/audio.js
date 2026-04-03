// =============================================
//  audio.js — Web Audio API chiptune engine
// =============================================

let _ac = null;
let _musicTimer = null;
let _muted = false;

function _initAudio() {
  if (_ac) return;
  try { _ac = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {}
}

function _beep(freq, dur, type = 'square', vol = 0.08, delay = 0) {
  if (!_ac || _muted) return;
  const o = _ac.createOscillator();
  const g = _ac.createGain();
  o.connect(g); g.connect(_ac.destination);
  o.type = type; o.frequency.value = freq;
  const t = _ac.currentTime + delay;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.start(t); o.stop(t + dur + 0.01);
}

// ---- Sound effects ----
function sfxJump() {
  if (!_ac || _muted) return;
  const o = _ac.createOscillator(), g = _ac.createGain();
  o.connect(g); g.connect(_ac.destination);
  o.type = 'square';
  o.frequency.setValueAtTime(260, _ac.currentTime);
  o.frequency.linearRampToValueAtTime(500, _ac.currentTime + 0.14);
  g.gain.setValueAtTime(0.1, _ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, _ac.currentTime + 0.16);
  o.start(); o.stop(_ac.currentTime + 0.17);
}

function sfxCoin() {
  _beep(659, 0.07, 'sine', 0.13);
  _beep(880, 0.12, 'sine', 0.13, 0.07);
}

function sfxStomp() {
  _beep(100, 0.18, 'sawtooth', 0.2);
  _beep(60,  0.12, 'sawtooth', 0.12, 0.06);
}

function sfxPopupOpen() {
  _beep(440, 0.04, 'square', 0.1);
  _beep(550, 0.04, 'square', 0.1, 0.05);
  _beep(660, 0.08, 'square', 0.1, 0.10);
}

function sfxPopupClose() {
  _beep(660, 0.04, 'square', 0.1);
  _beep(550, 0.04, 'square', 0.1, 0.05);
  _beep(440, 0.08, 'square', 0.1, 0.10);
}

function sfxLevelComplete() {
  [261, 329, 392, 523, 659, 784, 1047].forEach((f, i) =>
    _beep(f, 0.14, 'square', 0.1, i * 0.1)
  );
}

function sfxWin() {
  const mel = [523,659,784,1047,784,659,523,659,784,1047,880,1047,880,784];
  mel.forEach((f, i) => _beep(f, 0.11, 'square', 0.09, i * 0.1));
}

function sfxDead() {
  if (!_ac || _muted) return;
  const o = _ac.createOscillator(), g = _ac.createGain();
  o.connect(g); g.connect(_ac.destination);
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(600, _ac.currentTime);
  o.frequency.linearRampToValueAtTime(50, _ac.currentTime + 0.8);
  g.gain.setValueAtTime(0.15, _ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, _ac.currentTime + 0.8);
  o.start(); o.stop(_ac.currentTime + 0.85);
}

// ---- Background music ----
const MUSIC_TRACKS = [
  { // Campus — cheerful C major
    notes: [523,659,784,659,523,392,523,659,784,1047,784,659,523,392,523,659],
    bass:  [130,130,130,130,130,130,130,130,164,164,164,164,130,130,130,130],
    bpm: 130
  },
  { // University — mid-tempo academic
    notes: [349,392,440,392,349,294,349,392,440,523,440,392,349,294,349,392],
    bass:  [116,116,116,116,116,116,116,116,146,146,146,146,116,116,116,116],
    bpm: 112
  },
  { // Lab — dramatic minor
    notes: [220,247,261,247,220,196,175,196,220,261,294,261,247,220,196,175],
    bass:  [ 73, 73, 87, 87, 73, 65, 65, 65, 73, 87, 98, 87, 73, 65, 65, 65],
    bpm: 98
  }
];

function startMusic(lvlIdx) {
  stopMusic();
  if (!_ac || _muted) return;
  const track = MUSIC_TRACKS[Math.min(lvlIdx, MUSIC_TRACKS.length - 1)];
  let i = 0;
  const interval = (60 / track.bpm) * 1000;
  _musicTimer = setInterval(() => {
    if (!_ac || _muted) return;
    const n = track.notes[i % track.notes.length];
    const b = track.bass[i % track.bass.length];
    _beep(n, interval / 1000 * 0.65, 'square', 0.065);
    _beep(b, interval / 1000 * 0.85, 'square', 0.045);
    i++;
  }, interval);
}

function stopMusic() {
  if (_musicTimer) { clearInterval(_musicTimer); _musicTimer = null; }
}

function toggleMute() {
  _muted = !_muted;
  if (_muted) stopMusic();
  return _muted;
}
