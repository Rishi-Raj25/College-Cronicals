// =============================================
//  physics.js — Player class with full Mario physics
// =============================================

class Player {
  constructor(startX, startY) {
    this.x = startX;
    this.y = startY;
    this.w = 24;
    this.h = 38;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;       // 1=right, -1=left
    this.onGround = false;
    this.walkFrame = 0;
    this.walkTimer = 0;
    this.stage = 0;        // 0=Person, 1=Student, 2=Postgrad

    // Coyote time & jump buffer
    this._coyoteTimer  = 0;
    this._jumpBufTimer = 0;
    this._jumpHeldTime = 0;
    this._wasJumping   = false;

    // State
    this.dead = false;
    this.deadTimer = 0;
    this.stompBounce = false;
  }

  update(dt, platforms, levelWidth) {
    if (this.dead) {
      this.deadTimer -= dt;
      // Arc death jump
      this.vy += GRAVITY * dt;
      this.y  += this.vy * dt;
      return;
    }

    const onGrdBefore = this.onGround;
    const jumpHeld = inputJumpHeld();

    // ---- Coyote time ----
    if (onGrdBefore) {
      this._coyoteTimer = COYOTE_MS;
    } else {
      this._coyoteTimer = Math.max(0, this._coyoteTimer - dt * 1000);
    }

    // ---- Jump buffer ----
    if (jumpHeld && !this._wasJumping) {
      this._jumpBufTimer = JBUF_MS;
    } else {
      this._jumpBufTimer = Math.max(0, this._jumpBufTimer - dt * 1000);
    }
    this._wasJumping = jumpHeld;

    // ---- Horizontal movement ----
    const speed = inputRun() ? RUN_SPD : WALK_SPD;
    let targetVx = 0;
    if (inputLeft())  { targetVx = -speed; this.facing = -1; }
    if (inputRight()) { targetVx =  speed; this.facing =  1; }

    // Smooth acceleration
    if (targetVx !== 0) {
      this.vx += (targetVx - this.vx) * (this.onGround ? 0.28 : 0.12);
    } else {
      this.vx *= (this.onGround ? FRICTION : AIR_FRIC);
      if (Math.abs(this.vx) < 2) this.vx = 0;
    }

    // ---- Jump ----
    const canJump = this._coyoteTimer > 0 && this._jumpBufTimer > 0;
    if (canJump) {
      this.vy = JUMP_FORCE;
      this._coyoteTimer  = 0;
      this._jumpBufTimer = 0;
      this._jumpHeldTime = 0;
      this.onGround = false;
      sfxJump();
    }

    // Variable jump height: release early → cut velocity
    if (!jumpHeld && this.vy < -200) {
      this.vy = Math.max(this.vy + GRAVITY * 2.5 * dt, -200);
    }

    // Track hold duration to cap max jump
    if (jumpHeld && this.vy < 0) {
      this._jumpHeldTime += dt;
      if (this._jumpHeldTime > 0.35) this.vy = Math.max(this.vy, -100);
    }

    // ---- Gravity ----
    this.vy += GRAVITY * dt;
    if (this.vy > MAX_FALL) this.vy = MAX_FALL;

    // ---- Move X first, resolve collisions ----
    this.x += this.vx * dt;
    this._resolveX(platforms);

    // Clamp to level bounds
    if (this.x < 0) { this.x = 0; this.vx = 0; }
    if (this.x + this.w > levelWidth) { this.x = levelWidth - this.w; this.vx = 0; }

    // ---- Move Y, resolve collisions ----
    this.onGround = false;
    this.y += this.vy * dt;
    this._resolveY(platforms);

    // ---- Walk animation ----
    if (this.onGround && Math.abs(this.vx) > 10) {
      const frameSpeed = 0.08 - Math.min(0.04, Math.abs(this.vx) / 10000);
      this.walkTimer += dt;
      if (this.walkTimer > frameSpeed) {
        this.walkTimer = 0;
        this.walkFrame = (this.walkFrame + 1) % 8;
      }
    } else {
      this.walkFrame = 0;
      this.walkTimer = 0;
    }
  }

  _resolveX(platforms) {
    for (const p of platforms) {
      if (this._overlaps(p)) {
        if (this.vx > 0) this.x = p.x - this.w;
        else             this.x = p.x + p.w;
        this.vx = 0;
      }
    }
  }

  _resolveY(platforms) {
    for (const p of platforms) {
      if (this._overlaps(p)) {
        if (this.vy > 0) {
          // Landing on top
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
          this._jumpHeldTime = 0;
        } else if (this.vy < 0) {
          // Hitting ceiling
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }
  }

  _overlaps(r) {
    return (
      this.x < r.x + r.w &&
      this.x + this.w > r.x &&
      this.y < r.y + r.h &&
      this.y + this.h > r.y
    );
  }

  // Stomp bounce (when player kills an enemy)
  bounce() {
    this.vy = JUMP_FORCE * 0.55;
    this.onGround = false;
  }

  die() {
    if (this.dead) return;
    this.dead = true;
    this.deadTimer = 2.0;
    this.vy = -600;
    stopMusic();
    sfxDead();
  }

  // Respawn data for a level
  reset(startX, startY, stage) {
    this.x = startX; this.y = startY;
    this.vx = 0; this.vy = 0;
    this.onGround = false;
    this.dead = false; this.deadTimer = 0;
    this.stage = stage;
    this.walkFrame = 0; this.walkTimer = 0;
    this._coyoteTimer = 0; this._jumpBufTimer = 0;
    this._jumpHeldTime = 0; this._wasJumping = false;
  }
}
