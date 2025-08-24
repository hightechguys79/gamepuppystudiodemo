export class Obstacle {
  constructor(x, y) {
    this.pos = { x, y };
    this.size = { width: 40, height: 50 }; // Adjusted for image size
    
    // Animation
    this.time = 0;
    
    // Load random obstacle image
    this.image = new Image();
    const imageOptions = [
      './Assets/image.png',
      './Assets/image copy.png', 
      './Assets/image copy 2.png'
    ];
    this.image.src = imageOptions[Math.floor(Math.random() * imageOptions.length)];
    this.imageLoaded = false;
    
    this.image.onload = () => {
      this.imageLoaded = true;
    };
  }
  
  update(dt, game) {
    this.time += dt;
    
    // Move left with game speed
    this.pos.x -= game.state.gameSpeed;
  }
  
  draw(ctx) {
    const x = this.pos.x;
    const y = this.pos.y;
    const w = this.size.width;
    const h = this.size.height;
    
    if (this.imageLoaded) {
      // Draw the obstacle image
      ctx.drawImage(this.image, x, y, w, h);
    } else {
      // Fallback: simple spike obstacle while image loads
      ctx.fillStyle = '#EF476F';
      
      // Base
      ctx.fillRect(x, y + h - 10, w, 10);
      
      // Spike triangle
      ctx.beginPath();
      ctx.moveTo(x + w/2, y);
      ctx.lineTo(x, y + h - 10);
      ctx.lineTo(x + w, y + h - 10);
      ctx.closePath();
      ctx.fill();
    }
  }
  
  getBounds() {
    return {
      x: this.pos.x + 2, // Slightly smaller hitbox for forgiveness
      y: this.pos.y + 2,
      width: this.size.width - 4,
      height: this.size.height - 4
    };
  }
}
