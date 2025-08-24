export function setupInput(game) {
  const jump = () => game.player.queueJump();
  
  // Keyboard input
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      e.preventDefault();
      jump();
      
      // Unlock audio on first interaction
      if (!game.audioUnlocked) {
        game.unlockAudio();
      }
    }
    
    if (e.code === 'Escape') {
      game.pause();
    }
  });
  
  // Touch/mouse input
  addEventListener('pointerdown', (e) => {
    // Don't jump if clicking UI elements
    if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') {
      return;
    }
    
    jump();
    
    // Unlock audio on first interaction
    if (!game.audioUnlocked) {
      game.unlockAudio();
    }
  });
  
  // Jump button
  const jumpBtn = document.getElementById('jump-btn');
  jumpBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    jump();
  });
  
  // Prevent context menu on long press
  addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });
  
  // Handle window focus/blur for pause
  addEventListener('blur', () => {
    if (game.state.running && !game.state.paused) {
      game.pause();
    }
  });
}
