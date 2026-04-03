// =============================================
//  draw.js — All canvas rendering functions
// =============================================

// ---- Backgrounds ----
function drawBackground(ctx, theme, camX, t) {
  const T = THEMES[theme];
  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, CH);
  grad.addColorStop(0, T.skyTop);
  grad.addColorStop(1, T.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CW, CH);

  if (theme === 0) _drawCampusBG(ctx, camX, t);
  else if (theme === 1) _drawUniversityBG(ctx, camX, t);
  else _drawLabBG(ctx, camX, t);
}

function _drawCampusBG(ctx, camX, t) {
  // Clouds (parallax 0.15)
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const cx = camX * 0.15;
  [[120,80],[320,60],[560,90],[820,65],[1080,80]].forEach(([bx, by]) => {
    const x = ((bx - cx) % (CW + 200) + CW + 200) % (CW + 200) - 100;
    _cloudPuff(ctx, x, by);
  });

  // Distant campus buildings (parallax 0.35)
  ctx.fillStyle = '#D4C87A';
  const bx = camX * 0.35;
  [100,280,450,650,880,1060].forEach(ox => {
    const x = ((ox - bx) % (CW + 300) + CW + 300) % (CW + 300) - 50;
    const h = 60 + (ox % 5) * 20;
    ctx.fillRect(x, CH - 80 - h, 60, h);
    ctx.fillStyle = '#C0AA55';
    ctx.fillRect(x + 8, CH - 80 - h, 44, 14); // roof
    ctx.fillStyle = '#D4C87A';
    // windows
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 2; c++)
        _drawWindow(ctx, x + 10 + c*22, CH - 80 - h + 20 + r*16, 12, 10, theme => theme === 0 ? '#87CEEB' : '#FFD');
  });

  // Trees (parallax 0.55)
  const tx = camX * 0.55;
  [50,200,390,580,750,960,1150].forEach(ox => {
    const x = ((ox - tx) % (CW + 200) + CW + 200) % (CW + 200) - 50;
    _drawTree(ctx, x, CH - 80);
  });
}

function _cloudPuff(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.arc(x + 28, y - 6, 18, 0, Math.PI * 2);
  ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
  ctx.fill();
}

function _drawTree(ctx, x, groundY) {
  ctx.fillStyle = '#5C3A1A';
  ctx.fillRect(x, groundY - 40, 8, 40);
  ctx.fillStyle = '#2E7D32';
  ctx.beginPath();
  ctx.arc(x + 4, groundY - 50, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#388E3C';
  ctx.beginPath();
  ctx.arc(x + 4, groundY - 60, 16, 0, Math.PI * 2);
  ctx.fill();
}

function _drawWindow(ctx, x, y, w, h, colorFn) {
  ctx.fillStyle = '#87CEEB';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(x + 1, y + 1, w/2 - 1, h/2 - 1);
}

function _drawUniversityBG(ctx, camX, t) {
  // Wall tiles
  ctx.fillStyle = '#D8C9A8';
  ctx.fillRect(0, 0, CW, CH - 80);

  // Grout lines
  ctx.strokeStyle = '#C4B090';
  ctx.lineWidth = 1;
  for (let y = 40; y < CH - 80; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CW, y); ctx.stroke();
  }
  for (let x = 0; x < CW; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CH - 80); ctx.stroke();
  }

  // Windows (parallax 0.3)
  const wx = camX * 0.3;
  [80, 320, 560, 800].forEach(ox => {
    const x = ((ox - wx) % (CW + 150) + CW + 150) % (CW + 150) - 60;
    ctx.fillStyle = '#B8D4F0';
    ctx.fillRect(x, 80, 80, 130);
    ctx.strokeStyle = '#8A7050'; ctx.lineWidth = 4;
    ctx.strokeRect(x, 80, 80, 130);
    // Light rays
    ctx.fillStyle = 'rgba(255,240,180,0.15)';
    ctx.beginPath();
    ctx.moveTo(x, 80); ctx.lineTo(x + 80, 80);
    ctx.lineTo(x + 140, CH); ctx.lineTo(x - 60, CH);
    ctx.fill();
  });

  // Lockers (parallax 0.5)
  const lx = camX * 0.5;
  [20, 240, 460, 680, 900].forEach(ox => {
    const x = ((ox - lx) % (CW + 200) + CW + 200) % (CW + 200) - 64;
    _drawLockers(ctx, x, CH - 80 - 100);
  });
}

function _drawLockers(ctx, x, y) {
  [0,32,64].forEach(dx => {
    ctx.fillStyle = `hsl(200, ${20 + dx}%, 55%)`;
    ctx.fillRect(x + dx, y, 28, 100);
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
    ctx.strokeRect(x + dx, y, 28, 100);
    // handle
    ctx.fillStyle = '#888';
    ctx.fillRect(x + dx + 10, y + 44, 8, 8);
    // vent
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(x + dx + 6, y + 8 + i*6, 16, 2);
    }
  });
}

function _drawLabBG(ctx, camX, t) {
  // Dark base already set by sky gradient
  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let y = 0; y < CH; y += 4) ctx.fillRect(0, y, CW, 2);

  // Monitor screens (parallax 0.3)
  const mx = camX * 0.3;
  [60, 260, 480, 700, 940].forEach((ox, si) => {
    const x = ((ox - mx) % (CW + 160) + CW + 160) % (CW + 160) - 80;
    const flicker = 0.8 + Math.sin(t * 3.7 + si) * 0.1;
    _drawMonitor(ctx, x, CH - 80 - 160, flicker, si, t);
  });

  // Floating particle effects
  ctx.fillStyle = 'rgba(180,79,255,0.3)';
  for (let i = 0; i < 8; i++) {
    const px = ((i * 137 + t * 20) % CW);
    const py = 100 + Math.sin(t * 0.8 + i * 1.3) * 40 + i * 30;
    ctx.fillRect(px, py, 2, 2);
  }
}

function _drawMonitor(ctx, x, y, flicker, idx, t) {
  // Stand
  ctx.fillStyle = '#222';
  ctx.fillRect(x + 30, y + 120, 20, 30);
  ctx.fillRect(x + 10, y + 148, 60, 8);
  // Screen bezel
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(x, y, 80, 120);
  // Screen glow
  const glowColor = idx % 2 === 0 ? `rgba(74,144,217,${0.6*flicker})` : `rgba(80,200,80,${0.5*flicker})`;
  ctx.fillStyle = glowColor;
  ctx.fillRect(x + 4, y + 4, 72, 112);
  // Code lines on screen
  const lineColor = idx % 2 === 0 ? 'rgba(150,210,255,0.8)' : 'rgba(100,255,100,0.8)';
  ctx.fillStyle = lineColor;
  for (let r = 0; r < 6; r++) {
    const lw = 20 + (r * 13 + idx * 7) % 40;
    ctx.fillRect(x + 8, y + 14 + r * 16, lw, 3);
  }
  // Blinking cursor
  if (Math.floor(t * 2) % 2 === 0) ctx.fillRect(x + 8, y + 110, 6, 8);
}

// ---- Platform rendering ----
function drawPlatform(ctx, plat, theme, isGround) {
  const T = THEMES[theme];
  const { x, y, w, h } = plat;

  // Body
  ctx.fillStyle = T.groundColor;
  ctx.fillRect(x, y, w, h);

  // Top surface (brighter)
  ctx.fillStyle = T.groundTop;
  ctx.fillRect(x, y, w, Math.min(8, h));

  // Left/right shadow
  ctx.fillStyle = T.groundSide;
  ctx.fillRect(x, y + 8, 4, h - 8);

  if (theme === 1 && !isGround) {
    // Desk: draw legs
    ctx.fillStyle = '#6A4820';
    ctx.fillRect(x + 4, y + h, 10, 20);
    ctx.fillRect(x + w - 14, y + h, 10, 20);
  }
  if (theme === 2 && h <= 16) {
    // Thesis paper: white semi-transparent
    ctx.fillStyle = 'rgba(220,220,255,0.15)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(180,79,255,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    // Paper lines
    ctx.fillStyle = 'rgba(180,79,255,0.3)';
    for (let i = 0; i < 2; i++) ctx.fillRect(x + 8, y + 3 + i * 4, w - 16, 1);
  }

  // Grass for campus ground
  if (theme === 0 && isGround) {
    ctx.fillStyle = '#7DBA3A';
    for (let gx = x; gx < x + w; gx += 8) {
      ctx.fillRect(gx, y, 8, 4);
      if ((gx / 8) % 3 === 0) {
        ctx.fillStyle = '#9ED456';
        ctx.fillRect(gx + 2, y - 3, 4, 4);
        ctx.fillStyle = '#7DBA3A';
      }
    }
  }

  // Tile grid for university floor
  if (theme === 1 && isGround) {
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    for (let tx = x; tx < x + w; tx += TILE) {
      ctx.beginPath(); ctx.moveTo(tx, y); ctx.lineTo(tx, y + h); ctx.stroke();
    }
  }

  // Lab ground glow
  if (theme === 2 && isGround) {
    ctx.strokeStyle = 'rgba(180,79,255,0.15)';
    ctx.lineWidth = 2;
    for (let tx = x; tx < x + w; tx += TILE) {
      ctx.beginPath(); ctx.moveTo(tx, y); ctx.lineTo(tx, y + h); ctx.stroke();
    }
  }
}

// ---- Coin rendering ----
function drawCoin(ctx, coin, t) {
  if (coin.collected) return;
  const { x, y } = coin;
  const bob = Math.sin(t * 3 + x * 0.01) * 3;
  const pulse = 0.7 + Math.sin(t * 4 + x * 0.02) * 0.3;
  // Glow
  ctx.save();
  ctx.shadowBlur = 14 * pulse;
  ctx.shadowColor = '#FFD700';
  // Coin body
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.ellipse(x + 8, y + bob + 8, 8, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Inner shine
  ctx.fillStyle = '#FFF176';
  ctx.beginPath();
  ctx.ellipse(x + 6, y + bob + 6, 4, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- Flag rendering ----
function drawFlag(ctx, flag, reached, t) {
  const { x, y } = flag;
  // Pole
  ctx.fillStyle = '#bbb';
  ctx.fillRect(x, y, 6, CH - 80 - y);
  // Flag wave
  const wave = reached ? 0 : Math.sin(t * 3) * 4;
  ctx.fillStyle = reached ? '#FFD700' : '#E53935';
  ctx.beginPath();
  ctx.moveTo(x + 6, y);
  ctx.lineTo(x + 6 + 36 + wave, y + 10);
  ctx.lineTo(x + 6 + 30 + wave, y + 22);
  ctx.lineTo(x + 6, y + 20);
  ctx.fill();
  // Ball on top
  ctx.fillStyle = '#FFD700';
  ctx.beginPath();
  ctx.arc(x + 3, y - 3, 5, 0, Math.PI * 2);
  ctx.fill();
  // Base
  ctx.fillStyle = '#888';
  ctx.fillRect(x - 10, CH - 80 - 8, 26, 8);
}

// ---- Player rendering ----
function drawPlayer(ctx, player) {
  const { x, y, w, h, facing, walkFrame, stage, onGround, vy } = player;
  ctx.save();
  if (facing === -1) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.translate(-w, 0);
  } else {
    ctx.translate(x, y);
  }

  const isJumping = !onGround;
  const isWalking = Math.abs(player.vx) > 20 && onGround;

  if (stage === 0) _drawPersonSprite(ctx, w, h, walkFrame, isJumping, isWalking);
  else if (stage === 1) _drawStudentSprite(ctx, w, h, walkFrame, isJumping, isWalking);
  else _drawPostgradSprite(ctx, w, h, walkFrame, isJumping, isWalking);

  ctx.restore();
}

function _legOffset(frame) {
  return [0, 3, 5, 3][Math.floor(frame / 2) % 4] || 0;
}

function _drawPersonSprite(ctx, w, h, frame, jumping, walking) {
  const armSwing = walking ? _legOffset(frame) - 2 : 0;
  const lo = walking && !jumping ? _legOffset(frame) : 0;

  // Head/Skin
  ctx.fillStyle = '#FDBCB4';
  ctx.fillRect(w/2 - 7, 2, 14, 12);
  
  // Hair (Brown, messy boy hair)
  ctx.fillStyle = '#5D3A1A';
  ctx.fillRect(w/2 - 8, -2, 16, 6); // top
  ctx.fillRect(w/2 - 8, 4, 4, 6); // side
  ctx.fillRect(w/2 + 4, -2, 6, 8); // bangs

  // Eye
  ctx.fillStyle = '#111';
  ctx.fillRect(w/2 + 2, 6, 2, 3);

  // Body: Orange T-shirt
  ctx.fillStyle = '#FF9800';
  ctx.fillRect(w/2 - 7, 14, 14, 12);
  
  // Arms
  ctx.fillRect(w/2 - 10, 15 - armSwing, 4, 10);
  ctx.fillRect(w/2 + 6,  15 + armSwing, 4, 10);

  // Hands (Skin color)
  ctx.fillStyle = '#FDBCB4';
  ctx.fillRect(w/2 - 10, 25 - armSwing, 4, 4);
  ctx.fillRect(w/2 + 6,  25 + armSwing, 4, 4);

  // Legs/Jeans (Dark Blue)
  ctx.fillStyle = '#1976D2';
  if (jumping) {
    ctx.fillRect(w/2 - 6, 26, 5, 8);
    ctx.fillRect(w/2 + 2, 24, 5, 8);
    // Shoes (Sneakers red/white)
    ctx.fillStyle = '#f44336';
    ctx.fillRect(w/2 - 8, 34, 7, 4);
    ctx.fillRect(w/2 + 2, 32, 7, 4);
  } else {
    ctx.fillRect(w/2 - 6, 26, 5, 10 + lo);
    ctx.fillRect(w/2 + 1, 26, 5, 10 - lo + 2);
    // Shoes
    ctx.fillStyle = '#f44336';
    ctx.fillRect(w/2 - 8, 36 + lo, 7, 4);
    ctx.fillRect(w/2 + 1, 36 - lo + 2, 7, 4);
  }
}

function _drawStudentSprite(ctx, w, h, frame, jumping, walking) {
  const armSwing = walking ? _legOffset(frame) - 2 : 0;
  const lo = walking && !jumping ? _legOffset(frame) : 0;

  // Head/Skin
  ctx.fillStyle = '#FDBCB4';
  ctx.fillRect(w/2 - 7, 2, 14, 12);
  
  // Hair (Brown)
  ctx.fillStyle = '#5D3A1A';
  ctx.fillRect(w/2 - 8, -2, 16, 6);
  ctx.fillRect(w/2 - 8, 4, 4, 6); 
  ctx.fillRect(w/2 + 4, -2, 6, 8); 

  // Eye
  ctx.fillStyle = '#111';
  ctx.fillRect(w/2 + 2, 6, 2, 3);

  // Hoodie Body (Grey)
  ctx.fillStyle = '#9E9E9E';
  ctx.fillRect(w/2 - 8, 13, 16, 14);
  // Hoodie strings
  ctx.fillStyle = '#eee';
  ctx.fillRect(w/2 - 2, 16, 1, 4);
  ctx.fillRect(w/2 + 1, 16, 1, 4);

  // Backpack (Green) on the back
  ctx.fillStyle = '#2E7D32';
  ctx.fillRect(w/2 - 14, 14, 8, 16);
  ctx.fillStyle = '#388E3C';
  ctx.fillRect(w/2 - 16, 16, 6, 10);

  // Arms (Grey Hoodie)
  ctx.fillStyle = '#9E9E9E';
  ctx.fillRect(w/2 - 11, 15 - armSwing, 5, 10);
  ctx.fillRect(w/2 + 6,  15 + armSwing, 5, 10);

  // Hands (Skin color)
  ctx.fillStyle = '#FDBCB4';
  ctx.fillRect(w/2 - 11, 25 - armSwing, 4, 4);
  ctx.fillRect(w/2 + 6,  25 + armSwing, 4, 4);

  // ID Card hanging from neck
  ctx.fillStyle = '#fff';
  ctx.fillRect(w/2 - 2, 22, 5, 6);
  ctx.fillStyle = '#4A90D9';
  ctx.fillRect(w/2 - 2, 24, 5, 2);

  // Legs/Jeans (Dark Blue)
  ctx.fillStyle = '#1976D2';
  if (jumping) {
    ctx.fillRect(w/2 - 6, 27, 5, 7);
    ctx.fillRect(w/2 + 2, 25, 5, 7);
    // Shoes
    ctx.fillStyle = '#f44336';
    ctx.fillRect(w/2 - 8, 34, 7, 4);
    ctx.fillRect(w/2 + 2, 32, 7, 4);
  } else {
    ctx.fillRect(w/2 - 6, 27, 5, 9 + lo);
    ctx.fillRect(w/2 + 1, 27, 5, 9 - lo + 2);
    // Shoes
    ctx.fillStyle = '#f44336';
    ctx.fillRect(w/2 - 8, 36 + lo, 7, 4);
    ctx.fillRect(w/2 + 1, 36 - lo + 2, 7, 4);
  }
}

function _drawPostgradSprite(ctx, w, h, frame, jumping, walking) {
  const armSwing = walking ? _legOffset(frame) - 2 : 0;
  const lo = walking && !jumping ? _legOffset(frame) : 0;

  // Head/Skin
  ctx.fillStyle = '#FDBCB4';
  ctx.fillRect(w/2 - 7, 2, 14, 12);
  
  // Hair (Brown) - but messier!
  ctx.fillStyle = '#5D3A1A';
  ctx.fillRect(w/2 - 9, -2, 18, 6);
  ctx.fillRect(w/2 - 8, 4, 4, 6); 
  ctx.fillRect(w/2 + 4, -3, 6, 9); // bigger bangs

  // Eye bags (PG student working hard!)
  ctx.fillStyle = 'rgba(120,50,50,0.3)';
  ctx.fillRect(w/2 + 1, 9, 4, 2);

  // Eye (Glasses)
  ctx.fillStyle = '#333';
  ctx.fillRect(w/2, 4, 8, 6); // Glasses frame
  ctx.fillStyle = 'rgba(200,220,255,0.7)';
  ctx.fillRect(w/2 + 1, 5, 6, 4); // lens
  ctx.fillStyle = '#111';
  ctx.fillRect(w/2 + 3, 6, 2, 2); // pupil

  // Lab Coat (White) over a blue shirt
  ctx.fillStyle = '#E3F2FD'; // Light blue/white lab coat
  ctx.fillRect(w/2 - 9, 13, 18, 18);
  
  // Inner shirt (Dark Blue)
  ctx.fillStyle = '#1565C0';
  ctx.fillRect(w/2 - 2, 13, 6, 12);

  // Arms (Lab Coat)
  ctx.fillStyle = '#E3F2FD';
  ctx.fillRect(w/2 - 12, 15 - armSwing, 6, 11);
  ctx.fillRect(w/2 + 6,  15 + armSwing, 6, 11);

  // Hands (Skin color)
  ctx.fillStyle = '#FDBCB4';
  ctx.fillRect(w/2 - 12, 26 - armSwing, 4, 4);
  ctx.fillRect(w/2 + 6,  26 + armSwing, 4, 4);

  // Coffee cup in right hand (he's working hard!)
  ctx.fillStyle = '#FFF';
  ctx.fillRect(w/2 + 7, 23 + armSwing, 6, 7);
  ctx.fillStyle = '#8D6E63'; // coffee
  ctx.fillRect(w/2 + 8, 22 + armSwing, 4, 1);

  // Legs/Grey pants
  ctx.fillStyle = '#555';
  if (jumping) {
    ctx.fillRect(w/2 - 6, 31, 5, 6);
    ctx.fillRect(w/2 + 2, 29, 5, 6);
    // Dark Shoes
    ctx.fillStyle = '#111';
    ctx.fillRect(w/2 - 8, 37, 7, 3);
    ctx.fillRect(w/2 + 2, 35, 7, 3);
  } else {
    ctx.fillRect(w/2 - 6, 31, 5, 7 + lo);
    ctx.fillRect(w/2 + 1, 31, 5, 7 - lo + 2);
    // Dark Shoes
    ctx.fillStyle = '#111';
    ctx.fillRect(w/2 - 8, 38 + lo, 7, 3);
    ctx.fillRect(w/2 + 1, 38 - lo + 2, 7, 3);
  }
}

// ---- HUD (drawn on canvas overlay via DOM, but score flash can be on canvas) ----
function drawScorePopup(ctx, popups) {
  popups.forEach(p => {
    ctx.save();
    ctx.globalAlpha = p.life / p.maxLife;
    ctx.fillStyle = '#FFD700';
    ctx.font = '10px "Press Start 2P"';
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  });
}

// ---- Death flash ----
function drawDeathFlash(ctx, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FF0000';
  ctx.fillRect(0, 0, CW, CH);
  ctx.restore();
}
