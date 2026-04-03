// =============================================
//  enemies.js — 3 enemy types + rendering
// =============================================

class Enemy {
  constructor(def) {
    this.x   = def.x;
    this.y   = def.y;
    this.type = def.type; // 0=Fresher, 1=Textbook, 2=DataGlitch
    this.dir = def.dir || 1;
    this.w   = this.type === 1 ? 22 : 22;
    this.h   = this.type === 1 ? 30 : 22;
    this.vx  = [50, 40, 70][this.type] * this.dir;
    this.vy  = 0;
    this.dead      = false;
    this.deadTimer = 0;
    this.walkFrame = 0;
    this.walkTimer = 0;
    this.glitchTimer = 0;
  }

  update(dt, platforms, levelWidth) {
    if (this.dead) {
      this.deadTimer -= dt;
      return;
    }

    // Gravity
    this.vy += GRAVITY * dt;
    if (this.vy > MAX_FALL) this.vy = MAX_FALL;

    // Move
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Wall / edge detection → reverse
    let onGround = false;
    for (const p of platforms) {
      // X collision
      if (this._overlapsRect(p)) {
        if (this.vx > 0) this.x = p.x - this.w;
        else             this.x = p.x + p.w;
        this.vx *= -1;
        this.dir *= -1;
      }
    }
    // Y collision
    this.vy = this.vy;
    let nextY = this.y;
    for (const p of platforms) {
      if (this._collidesBot(p)) {
        nextY = p.y - this.h;
        this.vy = 0;
        onGround = true;
      }
    }
    this.y = nextY;

    // Edge detection: if no ground ahead, turn around
    if (onGround) {
      const lookAheadX = this.x + (this.vx > 0 ? this.w + 2 : -2);
      let groundAhead = false;
      for (const p of platforms) {
        if (lookAheadX >= p.x && lookAheadX <= p.x + p.w &&
            this.y + this.h >= p.y && this.y + this.h <= p.y + 8) {
          groundAhead = true; break;
        }
      }
      if (!groundAhead) {
        this.vx *= -1; this.dir *= -1;
      }
    }

    // Bound clamp
    if (this.x < 0) { this.x = 0; this.vx = Math.abs(this.vx); this.dir = 1; }
    if (this.x + this.w > levelWidth) { this.x = levelWidth - this.w; this.vx = -Math.abs(this.vx); this.dir = -1; }

    // Walk animation
    this.walkTimer += dt;
    if (this.walkTimer > 0.12) { this.walkTimer = 0; this.walkFrame = (this.walkFrame + 1) % 4; }

    // Glitch effect for type 2
    if (this.type === 2) this.glitchTimer += dt;
  }

  _overlapsRect(r) {
    return this.x < r.x + r.w && this.x + this.w > r.x &&
           this.y + 1 < r.y + r.h && this.y + this.h - 1 > r.y;
  }

  _collidesBot(r) {
    return this.x + 2 < r.x + r.w && this.x + this.w - 2 > r.x &&
           this.y + this.h >= r.y && this.y + this.h <= r.y + r.h + 8 &&
           this.vy >= 0;
  }

  stomp() {
    this.dead = true;
    this.deadTimer = 0.4;
    sfxStomp();
  }

  // Check if player can stomp this enemy
  canBeStomp(player) {
    if (this.dead) return false;
    // Player falling and overlapping top of enemy
    return player.vy > 0 &&
      player.x + 4       < this.x + this.w &&
      player.x + player.w - 4 > this.x &&
      player.y + player.h >= this.y &&
      player.y + player.h <= this.y + 16;
  }

  // Check if enemy hurts player (side collision — NOT a stomp)
  hitsPlayer(player) {
    if (this.dead) return false;
    const overlap = player.x < this.x + this.w - 2 &&
      player.x + player.w > this.x + 2 &&
      player.y < this.y + this.h &&
      player.y + player.h > this.y + 2;
    if (!overlap) return false;
    // If player is falling and landing on top → that's a stomp, not a hit
    if (player.vy > 0 && player.y + player.h <= this.y + 16) return false;
    return true;
  }

  draw(ctx, t) {
    if (this.dead) {
      // Squish effect
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.deadTimer / 0.4);
      ctx.fillStyle = this.type === 0 ? '#FF8A65' : this.type === 1 ? '#8D6E63' : '#B71C1C';
      ctx.fillRect(this.x, this.y + this.h - 8, this.w, 8);
      ctx.restore();
      return;
    }

    if (this.type === 0) this._drawFresher(ctx, t);
    else if (this.type === 1) this._drawTextbook(ctx, t);
    else this._drawDataGlitch(ctx, t);
  }

  _drawFresher(ctx, t) {
    const { x, y, dir, walkFrame } = this;
    // Body (orange shirt)
    ctx.fillStyle = '#FF7043';
    ctx.fillRect(x + 3, y + 10, 16, 12);
    // Head
    ctx.fillStyle = '#FDBCB4';
    ctx.fillRect(x + 4, y, 14, 12);
    // Hair (messy)
    ctx.fillStyle = '#795548';
    ctx.fillRect(x + 4, y, 14, 4);
    ctx.fillRect(x + 2, y + 1, 4, 3);
    ctx.fillRect(x + 16, y + 1, 4, 3);
    // Wide confused eyes
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 6, y + 4, 4, 4);
    ctx.fillRect(x + 12, y + 4, 4, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 7, y + 5, 2, 2);
    ctx.fillRect(x + 13, y + 5, 2, 2);
    // ? mark above head (bobs)
    const bob = Math.sin(t * 3) * 2;
    ctx.fillStyle = '#FFD700';
    ctx.font = '8px "Press Start 2P"';
    ctx.fillText('?', x + 8, y - 4 + bob);
    // Legs
    const lo = [0,2,3,1][walkFrame];
    ctx.fillStyle = '#4A148C';
    ctx.fillRect(x + 3,  y + 22, 6, 6 + lo);
    ctx.fillRect(x + 12, y + 22, 6, 6 - lo + 2);
    // Shoes
    ctx.fillStyle = '#333';
    ctx.fillRect(x + 2,  y + 28 + lo, 8, 3);
    ctx.fillRect(x + 11, y + 28 - lo + 2, 8, 3);
  }

  _drawTextbook(ctx, t) {
    const { x, y, dir } = this;
    // Book body
    const hue = 10 + (this.x * 0.05) % 30;
    ctx.fillStyle = `hsl(${hue}, 60%, 42%)`;
    ctx.fillRect(x, y, this.w, this.h);
    // Spine highlight
    ctx.fillStyle = `hsl(${hue}, 60%, 55%)`;
    ctx.fillRect(x, y, 4, this.h);
    // Pages (right side)
    ctx.fillStyle = '#F5F5F5';
    ctx.fillRect(x + this.w - 5, y + 2, 4, this.h - 4);
    // Angry face on cover
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 5, y + 6, 5, 4);
    ctx.fillRect(x + 12, y + 6, 5, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 6, y + 7, 3, 2);
    ctx.fillRect(x + 13, y + 7, 3, 2);
    // Angry eyebrows
    ctx.fillStyle = '#000';
    if (dir === 1) {
      ctx.fillRect(x + 4, y + 4, 7, 2);  // angled
      ctx.fillRect(x + 12, y + 5, 6, 2);
    } else {
      ctx.fillRect(x + 5, y + 5, 6, 2);
      ctx.fillRect(x + 11, y + 4, 7, 2);
    }
    // Frown
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 6, y + 15, 10, 2);
    ctx.fillRect(x + 5, y + 14, 2, 2);
    ctx.fillRect(x + 15, y + 14, 2, 2);
    // Title lines (fake text)
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x + 4, y + 20, 14, 2);
    ctx.fillRect(x + 6, y + 24, 10, 2);
  }

  _drawDataGlitch(ctx, t) {
    const { x, y, glitchTimer } = this;
    const g = glitchTimer;
    // Main cube body
    ctx.fillStyle = '#B71C1C';
    ctx.fillRect(x, y, this.w, this.h);
    // Glitch stripes
    const stripes = Math.sin(g * 7) > 0.3;
    if (stripes) {
      ctx.fillStyle = '#000';
      for (let i = 0; i < 3; i++) ctx.fillRect(x, y + 5 + i * 6, this.w, 2);
      // Offset glitch chunks
      ctx.fillStyle = '#F44336';
      const off = Math.sin(g * 11) * 4;
      ctx.fillRect(x + off, y + 4, this.w - 4, 4);
      ctx.fillRect(x - off + 1, y + 14, this.w - 4, 3);
    }
    // Corrupted pixels
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 2, y + 2, 4, 4);
    ctx.fillRect(x + 16, y + 16, 4, 4);
    ctx.fillStyle = '#FF1744';
    ctx.fillRect(x + 4, y + 4, 4, 4);
    ctx.fillRect(x + 14, y + 14, 4, 4);
    // Angry pixel eyes
    ctx.fillStyle = '#FF0';
    ctx.fillRect(x + 5, y + 8, 3, 3);
    ctx.fillRect(x + 14, y + 8, 3, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 6, y + 9, 1, 1);
    ctx.fillRect(x + 15, y + 9, 1, 1);
    // Electric outline flicker
    if (Math.sin(g * 13) > 0.5) {
      ctx.strokeStyle = '#FF1744';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 1, y - 1, this.w + 2, this.h + 2);
    }
  }
}
