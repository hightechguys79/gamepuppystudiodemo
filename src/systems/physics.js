export class Physics {
  constructor() {
    this.gravity = 0.4; // Slower gravity for easier gameplay
  }
  
  update(dt, game) {
    this.handleCollisions(game);
  }
  
  handleCollisions(game) {
    const player = game.player;
    const puppy = game.puppy;
    
    // Player vs Obstacles
    for (let i = game.obstacles.length - 1; i >= 0; i--) {
      const obstacle = game.obstacles[i];
      if (this.checkCollision(player.getBounds(), obstacle.getBounds())) {
        this.handlePlayerDeath(game);
        return;
      }
    }
    
    // Player vs Coins
    for (let i = game.coins.length - 1; i >= 0; i--) {
      const coin = game.coins[i];
      if (this.checkCollision(player.getBounds(), coin.getBounds()) ||
          this.checkCollision(puppy.getBounds(), coin.getBounds())) {
        game.state.score += 1;
        game.coins.splice(i, 1);
      }
    }
    
    // Player vs Treats
    for (let i = game.treats.length - 1; i >= 0; i--) {
      const treat = game.treats[i];
      if (this.checkCollision(player.getBounds(), treat.getBounds()) ||
          this.checkCollision(puppy.getBounds(), treat.getBounds())) {
        game.state.bondTreats++;
        game.treats.splice(i, 1);
        
        // Trigger magnet mode at 5 treats
        if (game.state.bondTreats >= 5) {
          game.state.magnetActive = true;
          game.state.magnetTimer = 6000; // 6 seconds
          game.state.bondTreats = 0; // Reset counter
        }
      }
    }
  }
  
  checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
  }
  
  handlePlayerDeath(game) {
    // Gentle fade and restart
    game.state.running = false;
    
    // Simple restart after delay
    setTimeout(() => {
      game.reset();
    }, 1000);
  }
}
