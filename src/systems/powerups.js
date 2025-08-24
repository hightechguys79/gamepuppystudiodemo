export class Powerups {
  constructor() {
    // Magnet mode system
  }
  
  update(dt, game) {
    // Handle magnet mode timer
    if (game.state.magnetActive) {
      game.state.magnetTimer -= dt;
      
      if (game.state.magnetTimer <= 0) {
        game.state.magnetActive = false;
        game.state.magnetTimer = 0;
      }
    }
    
    // Distance scoring (every 100 units traveled = +10 points)
    const distanceScore = Math.floor(game.state.t / 1000) * 10;
    if (distanceScore > game.state.score) {
      game.state.score = Math.max(game.state.score, distanceScore);
    }
  }
}
