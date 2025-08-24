import { Coin } from '../entities/coin.js';
import { Obstacle } from '../entities/obstacle.js';
import { Treat } from '../entities/treat.js';

export class Spawner {
  constructor() {
    this.lastObstacleSpawn = 0;
    this.lastCoinSpawn = 0;
    this.lastTreatSpawn = 0;
    
    // Spawn rates (easier gameplay)
    this.obstacleRate = 2000; // Every 2 seconds
    this.coinRate = 800;      // Every 0.8 seconds
    this.treatRate = 5000;    // Every 5 seconds
  }
  
  update(dt, game) {
    this.lastObstacleSpawn += dt;
    this.lastCoinSpawn += dt;
    this.lastTreatSpawn += dt;
    
    // Spawn obstacles
    if (this.lastObstacleSpawn > this.obstacleRate) {
      this.spawnObstacle(game);
      this.lastObstacleSpawn = 0;
      
      // Add some randomness
      this.obstacleRate = 1500 + Math.random() * 1000;
    }
    
    // Spawn coins
    if (this.lastCoinSpawn > this.coinRate) {
      this.spawnCoin(game);
      this.lastCoinSpawn = 0;
      
      // Add some randomness
      this.coinRate = 600 + Math.random() * 400;
    }
    
    // Spawn treats (less frequent)
    if (this.lastTreatSpawn > this.treatRate) {
      this.spawnTreat(game);
      this.lastTreatSpawn = 0;
      
      // Add some randomness
      this.treatRate = 4000 + Math.random() * 2000;
    }
  }
  
  spawnObstacle(game) {
    const x = game.canvas.width + 50;
    const y = game.canvas.height - 140; // On ground
    
    const obstacle = new Obstacle(x, y);
    game.obstacles.push(obstacle);
  }
  
  spawnCoin(game) {
    const x = game.canvas.width + 50;
    const y = 200 + Math.random() * 200; // Random height in air
    
    const coin = new Coin(x, y);
    game.coins.push(coin);
  }
  
  spawnTreat(game) {
    const x = game.canvas.width + 50;
    const y = 250 + Math.random() * 150; // Mid-air height
    
    const treat = new Treat(x, y);
    game.treats.push(treat);
  }
}
