export class Coin {
  constructor(x, y) {
    this.pos = { x, y };
    this.vel = { x: 0, y: 0 };
    this.size = { width: 20, height: 20 };
    
    // Animation
    this.time = 0;
    this.bobOffset = Math.random() * Math.PI * 2; // Random phase for variety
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
    this.pos.y += Math.sin(this.time * 0.005 + this.bobOffset) * 0.5;
  }
  
  draw(ctx) {
    const x = this.pos.x;
    const y = this.pos.y;
    const radius = this.size.width / 2;
    
    // Coin body (golden circle)
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Coin rim
    ctx.strokeStyle = '#FFA500';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + radius, y + radius, radius - 1, 0, Math.PI * 2);
    ctx.stroke();
    
    // Coin center design (star pattern)
    ctx.fillStyle = '#FFA500';
    ctx.save();
    ctx.translate(x + radius, y + radius);
    
    // Draw star
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5;
      const x1 = Math.cos(angle) * 6;
      const y1 = Math.sin(angle) * 6;
      const x2 = Math.cos(angle + Math.PI / 5) * 3;
      const y2 = Math.sin(angle + Math.PI / 5) * 3;
      
      if (i === 0) {
        ctx.moveTo(x1, y1);
      } else {
        ctx.lineTo(x1, y1);
      }
      ctx.lineTo(x2, y2);
    }
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
    
    // Sparkle effect
    const sparkleTime = this.time * 0.01;
    if (Math.sin(sparkleTime) > 0.7) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x + radius - 4, y + radius - 4, 1, 0, Math.PI * 2);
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
