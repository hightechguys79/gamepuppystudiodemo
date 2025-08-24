export class Puppy {
  constructor(player) {
    this.player = player;
    this.pos = { x: 200, y: 300 };
    this.vel = { x: 0, y: 0 };
    this.followLag = 0.14; // can be overridden by config
    this.side = 40; // offset to the side for visibility
    
    // Animation
    this.time = 0;
    this.frame = 0;
    this.fps = 8;
  }
  
  update(dt, game) {
    const target = { 
      x: this.player.pos.x - 80 + this.side, 
      y: this.player.pos.y - 10 
    };
    
    // SmoothDamp-ish: exponential approach
    const s = Math.max(0.01, this.followLag);
    this.pos.x += (target.x - this.pos.x) * (dt / (s * 1000));
    this.pos.y += (target.y - this.pos.y) * (dt / (s * 1000));
    
    // Animate
    this.time += dt;
    this.frame = Math.floor((this.time * this.fps / 1000) % 8);
    
    // Magnet behavior - collect nearby coins during magnet mode
    if (game.state.magnetActive) {
      this.collectNearbyCoins(game);
    }
  }
  
  collectNearbyCoins(game) {
    const magnetRadius = 120;
    
    for (let i = game.coins.length - 1; i >= 0; i--) {
      const coin = game.coins[i];
      const dx = coin.pos.x - this.pos.x;
      const dy = coin.pos.y - this.pos.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < magnetRadius) {
        // Pull coin towards puppy
        const pullStrength = 0.3;
        coin.vel.x += (-dx / distance) * pullStrength;
        coin.vel.y += (-dy / distance) * pullStrength;
        
        // Collect if very close
        if (distance < 20) {
          game.state.score += 1;
          game.coins.splice(i, 1);
        }
      }
    }
  }
  
  draw(ctx) {
    const x = this.pos.x;
    const y = this.pos.y;
    
    // Save context for animations
    ctx.save();
    
    // Running animation - slight bounce
    if (Math.abs(this.vel.x) > 0.1 || Math.abs(this.vel.y) > 0.1) {
      const bounceOffset = Math.sin(this.time * 0.02) * 2;
      ctx.translate(0, bounceOffset);
    }
    
    // Draw puppy emoji (large size)
    ctx.font = '36px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐶', x, y);
    
    // Add a subtle glow effect around the puppy
    ctx.shadowColor = 'rgba(255, 209, 102, 0.5)';
    ctx.shadowBlur = 10;
    ctx.fillText('🐶', x, y);
    ctx.shadowBlur = 0;
    
    // Robot antenna (to maintain robot theme)
    ctx.strokeStyle = '#073B4C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 25);
    ctx.lineTo(x, y - 35);
    ctx.stroke();
    
    // Antenna tip (blinking)
    const blinkTime = Math.sin(this.time * 0.005);
    ctx.fillStyle = blinkTime > 0 ? '#06D6A0' : '#FFD166';
    ctx.beginPath();
    ctx.arc(x, y - 35, 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }
  
  getBounds() {
    return {
      x: this.pos.x - 18,
      y: this.pos.y - 18,
      width: 36,
      height: 36
    };
  }
}
