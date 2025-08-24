import { setupInput } from './input.js';
import { Player } from './entities/player.js';
import { Puppy } from './entities/puppy.js';
import { Coin } from './entities/coin.js';
import { Obstacle } from './entities/obstacle.js';
import { Physics } from './systems/physics.js';
import { Spawner } from './systems/spawn.js';
import { Powerups } from './systems/powerups.js';
import { MathChallenge } from './systems/mathChallenge.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    // Set canvas size
    this.canvas.width = 800;
    this.canvas.height = 600;
    
    // Game state
    this.state = { 
      running: true, 
      paused: false,
      t: 0, 
      last: 0, 
      score: 0,
      gameSpeed: 3.0,
      bondTreats: 0,
      magnetActive: false,
      magnetTimer: 0
    };
    
    // Game entities
    this.player = new Player();
    this.puppy = new Puppy(this.player);
    this.actors = [this.player, this.puppy];
    this.coins = [];
    this.obstacles = [];
    this.treats = [];
    
    // Game systems
    this.physics = new Physics();
    this.spawner = new Spawner();
    this.powerups = new Powerups();
    this.mathChallenge = new MathChallenge();
    
    // Audio
    this.bgMusic = document.getElementById('bg-music');
    this.audioUnlocked = false;
    
    // Setup input and UI
    setupInput(this);
    this.setupUI();
    this.setupLandingPage();
    
    // Make game instance globally available for math challenge
    window.gameInstance = this;
    
    // Start game loop
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  
  start() {
    this.state.running = true;
    this.state.paused = false;
    
    // Try to start audio on user interaction
    if (!this.audioUnlocked) {
      this.unlockAudio();
    }
  }
  
  setupLandingPage() {
    const startBtn = document.getElementById('start-game-btn');
    const landingPage = document.getElementById('landing-page');
    const gameContainer = document.getElementById('game-container');
    
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        // Hide landing page
        landingPage.classList.add('hidden');
        
        // Show game container
        gameContainer.classList.remove('hidden');
        
        // Start the game
        this.start();
        
        // Start audio
        this.unlockAudio();
      });
    }
  }
  
  pause() {
    this.state.paused = !this.state.paused;
    const pauseBtn = document.getElementById('pause');
    pauseBtn.textContent = this.state.paused ? '▶️' : '⏸️';
  }
  
  unlockAudio() {
    this.bgMusic.volume = 0.3;
    this.bgMusic.play().then(() => {
      this.audioUnlocked = true;
    }).catch(e => {
      console.log('Audio autoplay prevented:', e);
    });
  }
  
  setupUI() {
    // Pause button
    document.getElementById('pause').addEventListener('click', () => {
      this.pause();
    });
    
    // Settings
    const settingsBtn = document.getElementById('pause');
    const settings = document.getElementById('settings');
    const closeSettings = document.getElementById('close-settings');
    
    // Long press for settings (mobile-friendly)
    let pressTimer;
    settingsBtn.addEventListener('mousedown', () => {
      pressTimer = setTimeout(() => {
        settings.classList.remove('hidden');
      }, 1000);
    });
    
    settingsBtn.addEventListener('mouseup', () => {
      clearTimeout(pressTimer);
    });
    
    closeSettings.addEventListener('click', () => {
      settings.classList.add('hidden');
    });
    
    // Settings toggles
    document.getElementById('big-buttons').addEventListener('change', (e) => {
      const jumpBtn = document.getElementById('jump-btn');
      if (e.target.checked) {
        jumpBtn.classList.remove('hidden');
      } else {
        jumpBtn.classList.add('hidden');
      }
    });
    
    document.getElementById('mute-audio').addEventListener('change', (e) => {
      this.bgMusic.muted = e.target.checked;
    });
    
    document.getElementById('reduced-motion').addEventListener('change', (e) => {
      document.body.classList.toggle('reduced-motion', e.target.checked);
    });
  }
  
  update(dt) {
    if (!this.state.running || this.state.paused) return;
    
    this.state.t += dt;
    
    // Gradually increase game speed
    this.state.gameSpeed = Math.min(6.0, 3.0 + (this.state.t * 0.001));
    
    // Update all actors
    for (const actor of this.actors) {
      actor.update(dt, this);
    }
    
    // Update coins
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const coin = this.coins[i];
      coin.update(dt, this);
      
      // Remove coins that are off-screen
      if (coin.pos.x < -50) {
        this.coins.splice(i, 1);
      }
    }
    
    // Update obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.obstacles[i];
      obstacle.update(dt, this);
      
      // Remove obstacles that are off-screen
      if (obstacle.pos.x < -50) {
        this.obstacles.splice(i, 1);
      }
    }
    
    // Update treats
    for (let i = this.treats.length - 1; i >= 0; i--) {
      const treat = this.treats[i];
      treat.update(dt, this);
      
      // Remove treats that are off-screen
      if (treat.pos.x < -50) {
        this.treats.splice(i, 1);
      }
    }
    
    // Spawn new objects
    this.spawner.update(dt, this);
    
    // Handle physics and collisions
    this.physics.update(dt, this);
    
    // Handle powerups (magnet mode)
    this.powerups.update(dt, this);
    
    // Handle math challenges
    this.mathChallenge.update(dt, this);
    
    // Update UI
    this.updateUI();
  }
  
  updateUI() {
    document.getElementById('score').textContent = this.state.score;
    
    // Update bond meter
    const bondFill = document.getElementById('bond-fill');
    const bondCount = document.getElementById('bond-count');
    const progress = (this.state.bondTreats / 5) * 100;
    
    bondFill.style.width = `${progress}%`;
    bondCount.textContent = `${this.state.bondTreats}/5`;
    
    // Visual feedback for magnet mode
    if (this.state.magnetActive) {
      bondFill.style.background = '#FF6B6B';
      bondFill.style.boxShadow = '0 0 10px #FF6B6B';
    } else {
      bondFill.style.background = '#06D6A0';
      bondFill.style.boxShadow = 'none';
    }
    
    // Update math challenge timer
    const mathTimer = document.getElementById('math-timer');
    if (!this.mathChallenge.active) {
      const timeUntilChallenge = this.mathChallenge.challengeInterval - (this.state.t - this.mathChallenge.lastChallengeTime);
      const secondsLeft = Math.max(0, Math.ceil(timeUntilChallenge / 1000));
      
      mathTimer.textContent = `${secondsLeft}s`;
      
      // Add warning style when less than 10 seconds
      if (secondsLeft <= 10 && secondsLeft > 0) {
        mathTimer.classList.add('warning');
      } else {
        mathTimer.classList.remove('warning');
      }
      
      // Show "Ready!" when time is up
      if (secondsLeft === 0) {
        mathTimer.textContent = 'Ready!';
        mathTimer.classList.add('warning');
      }
    } else {
      mathTimer.textContent = 'Active';
      mathTimer.classList.remove('warning');
    }
  }
  
  draw() {
    const canvas = this.canvas;
    const ctx = this.ctx;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw parallax background
    this.drawBackground(ctx);
    
    // Draw all game objects
    for (const actor of this.actors) {
      actor.draw(ctx);
    }
    
    // Draw coins
    for (const coin of this.coins) {
      coin.draw(ctx);
    }
    
    // Draw obstacles
    for (const obstacle of this.obstacles) {
      obstacle.draw(ctx);
    }
    
    // Draw treats
    for (const treat of this.treats) {
      treat.draw(ctx);
    }
    
    // Draw magnet effect if active
    if (this.state.magnetActive) {
      this.drawMagnetEffect(ctx);
    }
  }
  
  drawBackground(ctx) {
    // Sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.7, '#98D8E8');
    gradient.addColorStop(1, '#90EE90');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Parallax clouds
    const cloudOffset = (this.state.t * 0.02) % (this.canvas.width + 200);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    
    for (let i = 0; i < 4; i++) {
      const x = (i * 250 - cloudOffset) % (this.canvas.width + 200) - 100;
      const y = 50 + i * 30;
      
      // Simple cloud shape
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, Math.PI * 2);
      ctx.arc(x + 25, y, 35, 0, Math.PI * 2);
      ctx.arc(x + 50, y, 30, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Ground
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(0, this.canvas.height - 100, this.canvas.width, 100);
    
    // Ground details
    ctx.fillStyle = '#7BC97B';
    ctx.fillRect(0, this.canvas.height - 90, this.canvas.width, 10);
  }
  
  drawMagnetEffect(ctx) {
    // Draw pulsing circle around puppy during magnet mode
    const puppy = this.puppy;
    const radius = 120 + Math.sin(this.state.t * 0.01) * 10;
    
    ctx.strokeStyle = 'rgba(255, 107, 107, 0.5)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 5]);
    ctx.beginPath();
    ctx.arc(puppy.pos.x, puppy.pos.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  
  loop(now) {
    const dt = Math.min(now - this.state.last, 16.67); // Cap at 60fps
    this.state.last = now;
    
    this.update(dt);
    this.draw();
    
    requestAnimationFrame(this.loop);
  }
  
  reset() {
    // Reset game state
    this.state.score = 0;
    this.state.bondTreats = 0;
    this.state.magnetActive = false;
    this.state.magnetTimer = 0;
    this.state.gameSpeed = 3.0;
    this.state.t = 0;
    
    // Reset player position
    this.player.pos = { x: 100, y: this.canvas.height - 150 };
    this.player.vel = { x: 0, y: 0 };
    this.player.grounded = false;
    
    // Clear all objects
    this.coins = [];
    this.obstacles = [];
    this.treats = [];
    
    // Restart
    this.state.running = true;
    this.state.paused = false;
  }
}
