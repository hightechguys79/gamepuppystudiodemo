export class Player {
  constructor() {
    this.pos = { x: 100, y: 450 };
    this.vel = { x: 0, y: 0 };
    this.size = { width: 35, height: 35 };
    this.grounded = false;
    this.jumping = false;
    
    // Jump mechanics
    this.jumpPower = -12;
    this.coyoteTime = 100; // ms
    this.jumpBuffer = 100; // ms
    this.lastGroundedTime = 0;
    this.jumpBufferTime = 0;
    
    // Animation
    this.time = 0;
    this.frame = 0;
    this.fps = 8;
  }
  
  queueJump() {
    this.jumpBufferTime = this.jumpBuffer;
  }
  
  update(dt, game) {
    this.time += dt;
    
    // Update timers
    if (!this.grounded) {
      this.lastGroundedTime += dt;
    } else {
      this.lastGroundedTime = 0;
    }
    
    if (this.jumpBufferTime > 0) {
      this.jumpBufferTime -= dt;
    }
    
    // Handle jump with coyote time and buffer
    if (this.jumpBufferTime > 0 && 
        (this.grounded || this.lastGroundedTime < this.coyoteTime)) {
      this.vel.y = this.jumpPower;
      this.jumping = true;
      this.grounded = false;
      this.jumpBufferTime = 0;
    }
    
    // Apply gravity (slower for easier gameplay)
    this.vel.y += 0.4;
    
    // Update position
    this.pos.y += this.vel.y;
    
    // Ground collision
    const groundY = game.canvas.height - 150;
    if (this.pos.y >= groundY) {
      this.pos.y = groundY;
      this.vel.y = 0;
      this.grounded = true;
      this.jumping = false;
    }
    
    // Animation frame
    this.frame = Math.floor((this.time * this.fps / 1000) % 8);
  }
  
  draw(ctx) {
    // Toilet-bot 3000 design
    const x = this.pos.x;
    const y = this.pos.y;
    const w = this.size.width;
    const h = this.size.height;
    
    // Main body (toilet bowl shape)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#E0E0E0';
    ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    
    // Toilet seat
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(x + 3, y - 5, w - 6, 8);
    
    // Robot head
    ctx.fillStyle = '#073B4C';
    ctx.fillRect(x + 8, y - 15, 19, 12);
    
    // Eyes (LED style)
    ctx.fillStyle = '#00FF00';
    ctx.fillRect(x + 11, y - 12, 3, 3);
    ctx.fillRect(x + 21, y - 12, 3, 3);
    
    // Antenna
    ctx.strokeStyle = '#073B4C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w/2, y - 15);
    ctx.lineTo(x + w/2, y - 25);
    ctx.stroke();
    
    // Antenna tip
    ctx.fillStyle = '#FF6B6B';
    ctx.beginPath();
    ctx.arc(x + w/2, y - 25, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Robot arms/pipes
    ctx.fillStyle = '#073B4C';
    ctx.fillRect(x - 5, y + 10, 8, 3);
    ctx.fillRect(x + w - 3, y + 10, 8, 3);
    
    // Thruster flames when jumping
    if (this.jumping && this.vel.y < 0) {
      ctx.fillStyle = '#FF6B6B';
      ctx.fillRect(x + 8, y + h, 4, 8);
      ctx.fillRect(x + 23, y + h, 4, 8);
      
      // Flame flicker effect
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(x + 9, y + h + 2, 2, 4);
      ctx.fillRect(x + 24, y + h + 2, 2, 4);
    }
    
    // Running animation - slight bob
    if (this.grounded) {
      const bobOffset = Math.sin(this.time * 0.01) * 2;
      ctx.translate(0, bobOffset);
      ctx.translate(0, -bobOffset);
    }
  }
  
  getBounds() {
    return {
      x: this.pos.x + 2,
      y: this.pos.y + 2,
      width: this.size.width - 4,
      height: this.size.height - 4
    };
  }
}
