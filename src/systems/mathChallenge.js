export class MathChallenge {
  constructor() {
    this.active = false;
    this.currentQuestion = 0;
    this.correctAnswers = 0;
    this.currentAnswer = 0;
    this.lastChallengeTime = 0;
    this.challengeInterval = 60000; // 60 seconds
    this.showingResult = false;
    this.answersDisabled = false;
    
    this.setupEventListeners();
  }
  
  update(dt, game) {
    // Check if it's time for a math challenge
    if (!this.active && game.state.t - this.lastChallengeTime > this.challengeInterval) {
      this.startChallenge(game);
    }
  }
  
  startChallenge(game) {
    this.active = true;
    this.currentQuestion = 1;
    this.correctAnswers = 0;
    
    // Pause the game
    game.state.paused = true;
    
    // Show the math overlay
    document.getElementById('math-challenge').classList.remove('hidden');
    
    // Generate first question
    this.generateQuestion();
  }
  
  generateQuestion() {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const operation = Math.random() < 0.5 ? '+' : '×';
    
    this.currentAnswer = operation === '+' ? num1 + num2 : num1 * num2;
    
    // Reset UI for new question
    this.answersDisabled = false;
    document.getElementById('math-feedback').textContent = '';
    document.getElementById('math-feedback').className = 'math-feedback';
    
    // Clear previous button states
    const buttons = document.querySelectorAll('.math-answer');
    buttons.forEach(btn => {
      btn.classList.remove('correct', 'incorrect');
    });
    
    // Update question display
    document.getElementById('math-question').textContent = `${num1} ${operation} ${num2} = ?`;
    document.getElementById('math-progress').textContent = this.currentQuestion;
    
    // Generate answer options
    const answers = [this.currentAnswer];
    while (answers.length < 4) {
      const wrong = this.currentAnswer + Math.floor(Math.random() * 10) - 5;
      if (wrong > 0 && !answers.includes(wrong)) {
        answers.push(wrong);
      }
    }
    
    // Shuffle answers
    answers.sort(() => Math.random() - 0.5);
    
    // Set button texts
    for (let i = 0; i < 4; i++) {
      document.getElementById(`answer-${i}`).textContent = answers[i];
    }
  }
  
  showResults(game) {
    this.showingResult = true;
    
    // Hide question elements
    document.getElementById('math-question').style.display = 'none';
    document.getElementById('math-progress').style.display = 'none';
    document.getElementById('math-feedback').style.display = 'none';
    document.querySelector('.math-answers').style.display = 'none';
    
    // Show results
    const resultDiv = document.getElementById('math-result');
    const resultTitle = document.getElementById('result-title');
    const resultMessage = document.getElementById('result-message');
    const continueBtn = document.getElementById('continue-btn');
    const retryBtn = document.getElementById('retry-btn');
    
    resultDiv.classList.remove('hidden');
    
    // Determine result message
    if (this.correctAnswers === 5) {
      resultTitle.textContent = '🏆 You are a Math Champion! 🏆';
      resultMessage.textContent = `Perfect score! You got all 5 questions correct!`;
      continueBtn.classList.remove('hidden');
      retryBtn.classList.add('hidden');
    } else if (this.correctAnswers >= 3) {
      resultTitle.textContent = '✅ Challenge Passed!';
      resultMessage.textContent = `Good job! You got ${this.correctAnswers} out of 5 correct!`;
      continueBtn.classList.remove('hidden');
      retryBtn.classList.add('hidden');
    } else {
      resultTitle.textContent = '❌ Challenge Failed';
      resultMessage.textContent = `You got ${this.correctAnswers} out of 5 correct. You need at least 3 to continue.`;
      continueBtn.classList.add('hidden');
      retryBtn.classList.remove('hidden');
    }
  }
  
  retryChallenge(game) {
    // Reset challenge state
    this.currentQuestion = 1;
    this.correctAnswers = 0;
    this.showingResult = false;
    
    // Show question elements again
    document.getElementById('math-question').style.display = 'block';
    document.getElementById('math-progress').style.display = 'block';
    document.getElementById('math-feedback').style.display = 'block';
    document.querySelector('.math-answers').style.display = 'grid';
    document.getElementById('math-result').classList.add('hidden');
    
    // Generate first question
    this.generateQuestion();
  }
  
  answerQuestion(selectedAnswer, game) {
    if (this.answersDisabled) return;
    
    this.answersDisabled = true;
    const feedback = document.getElementById('math-feedback');
    const buttons = document.querySelectorAll('.math-answer');
    
    // Show correct/incorrect feedback
    if (selectedAnswer === this.currentAnswer) {
      this.correctAnswers++;
      game.state.score += 50;
      feedback.textContent = '✅ Correct!';
      feedback.className = 'math-feedback correct';
      
      // Highlight correct button
      buttons.forEach(btn => {
        if (parseInt(btn.textContent) === this.currentAnswer) {
          btn.classList.add('correct');
        }
      });
    } else {
      feedback.textContent = '❌ Incorrect!';
      feedback.className = 'math-feedback incorrect';
      
      // Highlight correct and incorrect buttons
      buttons.forEach(btn => {
        const btnValue = parseInt(btn.textContent);
        if (btnValue === selectedAnswer) {
          btn.classList.add('incorrect');
        } else if (btnValue === this.currentAnswer) {
          btn.classList.add('correct');
        }
      });
    }
    
    this.currentQuestion++;
    
    if (this.currentQuestion > 5) {
      // Show results after delay
      setTimeout(() => {
        this.showResults(game);
      }, 1500);
    } else {
      // Generate next question after delay
      setTimeout(() => {
        this.generateQuestion();
      }, 1500);
    }
  }
  
  endChallenge(game) {
    this.active = false;
    this.lastChallengeTime = game.state.t;
    
    // Hide the math overlay
    document.getElementById('math-challenge').classList.add('hidden');
    
    // Resume the game
    game.state.paused = false;
    
    // Bonus rewards based on performance
    if (this.correctAnswers === 5) {
      game.state.score += 500; // Math Champion bonus!
      
      // Collect all coins on screen as bonus
      game.coins.forEach(coin => {
        game.state.score += 10;
      });
      game.coins = [];
      
      // Activate magnet mode as reward
      game.state.magnetActive = true;
      game.state.magnetTimer = 10000; // Extra long magnet mode
    } else if (this.correctAnswers >= 4) {
      game.state.score += 200; // Excellent performance bonus
      
      // Collect all coins on screen as bonus
      game.coins.forEach(coin => {
        game.state.score += 10;
      });
      game.coins = [];
      
      // Activate magnet mode as reward
      game.state.magnetActive = true;
      game.state.magnetTimer = 6000;
    } else if (this.correctAnswers >= 3) {
      game.state.score += 100; // Good performance bonus
    }
  }
  
  setupEventListeners() {
    // Add click listeners to answer buttons
    for (let i = 0; i < 4; i++) {
      const button = document.getElementById(`answer-${i}`);
      if (button) {
        button.addEventListener('click', (e) => {
          const selectedAnswer = parseInt(e.target.textContent);
          // Get game instance from window (we'll set this in game.js)
          if (window.gameInstance) {
            this.answerQuestion(selectedAnswer, window.gameInstance);
          }
        });
      }
    }
    
    // Continue button
    const continueBtn = document.getElementById('continue-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        if (window.gameInstance) {
          this.endChallenge(window.gameInstance);
        }
      });
    }
    
    // Retry button
    const retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        if (window.gameInstance) {
          this.retryChallenge(window.gameInstance);
        }
      });
    }
  }
}
