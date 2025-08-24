export class Treat {
  constructor(x, y) {
    this.pos = { x, y };
    this.vel = { x: 0, y: 0 };
    this.size = { width: 16, height: 16 };
    
    // Animation
    this.time = 0;
    this.bobOffset = Math.random() * Math.PI * 2;
  }
  
  update(dt, game) {
    this.time += dt;
    
    // Move left with game speed
    this.pos.x -= game.state.gameSpeed;
    
    // Apply any velocity (for magnet effect)
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
    
    // Damping for magnet effect
    this.vel.x *= 0.95;
    this.vel.y *= 0.95;
    
    // Floating animation
    this.pos.y += Math.sin(this.time * 0.006 + this.bobOffset) * 0.3;
  }
  
  draw(ctx) {
    const x = this.pos.x;
    const y = this.pos.y;
    const w = this.size.width;
    const h = this.size.height;
    
    // Treat shape (bone-like)
    ctx.fillStyle = '#06D6A0';
    
    // Main body
    ctx.fillRect(x + 4, y + 6, w - 8, 4);
    
    // End caps (circles)
    ctx.beginPath();
    ctx.arc(x + 3, y + 8, 4, 0, Math.PI * 2);
    ctx.arc(x + w - 3, y + 8, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Highlight
    ctx.fillStyle = '#4ECDC4';
    ctx.fillRect(x + 5, y + 7, w - 10, 2);
    
    // Sparkle effect (more prominent than coins)
    const sparkleTime = this.time * 0.008;
    if (Math.sin(sparkleTime) > 0.5) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x + w/2 - 2, y + h/2 - 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    if (Math.sin(sparkleTime + Math.PI/2) > 0.7) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x + w/2 + 3, y + h/2 + 1, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  getBounds() {
    return {
      x: this.pos.x,
      y: this.pos.y,
      width: this.size.width,
      height: this.size.height
    };
  }
}
