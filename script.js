document.addEventListener('DOMContentLoaded', () => {
    // --- Music Player Logic ---
    const backgroundMusic = document.getElementById('backgroundMusic');
    const musicToggleButton = document.getElementById('musicToggleButton');
    const iconPlay = musicToggleButton.querySelector('.icon-play');
    const iconPause = musicToggleButton.querySelector('.icon-pause');

    // Autoplay policy fix: browsers often prevent autoplay until user interaction
    let musicPlayedOnce = false;
    function tryPlayMusic() {
        if (!musicPlayedOnce) {
            backgroundMusic.volume = 0.3; // Set a reasonable volume
            backgroundMusic.play().then(() => {
                musicPlayedOnce = true;
                iconPlay.classList.add('hidden');
                iconPause.classList.remove('hidden');
            }).catch(error => {
                console.log("Autoplay prevented:", error);
                // User will have to click to play
                iconPlay.classList.remove('hidden');
                iconPause.classList.add('hidden');
            });
        }
    }

    // Call tryPlayMusic on first user interaction or document load
    document.body.addEventListener('click', tryPlayMusic, { once: true });
    window.addEventListener('load', tryPlayMusic); // For browsers that allow it

    musicToggleButton.addEventListener('click', () => {
        if (backgroundMusic.paused) {
            backgroundMusic.play();
            iconPlay.classList.add('hidden');
            iconPause.classList.remove('hidden');
        } else {
            backgroundMusic.pause();
            iconPlay.classList.remove('hidden');
            iconPause.classList.add('hidden');
        }
    });

    // Initialize button state based on current music state (if autoplay happened)
    if (backgroundMusic.paused) {
        iconPlay.classList.remove('hidden');
        iconPause.classList.add('hidden');
    } else {
        iconPlay.classList.add('hidden');
        iconPause.classList.remove('hidden');
    }


    // --- Game Navigation Logic ---
    const gameSelectionSection = document.getElementById('gameSelection');
    const quickClickerGameSection = document.getElementById('quickClickerGame');
    const guessTheNumberGameSection = document.getElementById('guessTheNumberGame');

    const playButtons = document.querySelectorAll('.play-button');
    const backButtons = document.querySelectorAll('.back-to-selection');

    playButtons.forEach(button => {
        button.addEventListener('click', () => {
            const gameId = button.dataset.game;
            gameSelectionSection.classList.add('hidden');
            if (gameId === 'quickClicker') {
                quickClickerGameSection.classList.remove('hidden');
                // Optional: Start game automatically or prepare it
                // quickClicker_startGame();
            } else if (gameId === 'guessTheNumber') {
                guessTheNumberGameSection.classList.remove('hidden');
                guessTheNumber_initializeGame(); // Initialize guess the number game
            }
        });
    });

    backButtons.forEach(button => {
        button.addEventListener('click', () => {
            quickClickerGameSection.classList.add('hidden');
            guessTheNumberGameSection.classList.add('hidden');
            gameSelectionSection.classList.remove('hidden');
            // Reset games when going back
            quickClicker_resetGameToStart();
            guessTheNumber_initializeGame();
        });
    });

    // --- Quick Clicker Game Logic ---
    const quickClicker_clickButton = document.getElementById('quickClicker_clickButton');
    const quickClicker_startButton = document.getElementById('quickClicker_startButton');
    const quickClicker_resetButton = document.getElementById('quickClicker_resetButton');
    const quickClicker_scoreDisplay = document.getElementById('quickClicker_score');
    const quickClicker_timerDisplay = document.getElementById('quickClicker_timer');

    let quickClicker_score = 0;
    let quickClicker_timeLeft = 10;
    let quickClicker_timerInterval;

    function quickClicker_startGame() {
        quickClicker_score = 0;
        quickClicker_timeLeft = 10;
        quickClicker_scoreDisplay.textContent = `Score: ${quickClicker_score}`;
        quickClicker_timerDisplay.textContent = `Time Left: ${quickClicker_timeLeft}s`;
        quickClicker_clickButton.disabled = false;
        quickClicker_startButton.classList.add('hidden');
        quickClicker_resetButton.classList.add('hidden');

        // Ensure no previous listeners are active before adding new ones
        quickClicker_clickButton.removeEventListener('click', quickClicker_handleClick);
        quickClicker_clickButton.addEventListener('click', quickClicker_handleClick);

        quickClicker_timerInterval = setInterval(() => {
            quickClicker_timeLeft--;
            quickClicker_timerDisplay.textContent = `Time Left: ${quickClicker_timeLeft}s`;
            if (quickClicker_timeLeft <= 0) {
                quickClicker_endGame();
            }
        }, 1000);
    }

    function quickClicker_handleClick() {
        quickClicker_score++;
        quickClicker_scoreDisplay.textContent = `Score: ${quickClicker_score}`;
    }

    function quickClicker_endGame() {
        clearInterval(quickClicker_timerInterval);
        quickClicker_clickButton.disabled = true;
        quickClicker_clickButton.removeEventListener('click', quickClicker_handleClick);
        alert(`Time's up! Your final score: ${quickClicker_score} clicks!`);
        quickClicker_resetButton.classList.remove('hidden');
    }

    function quickClicker_resetGameToStart() {
        clearInterval(quickClicker_timerInterval);
        quickClicker_score = 0;
        quickClicker_timeLeft = 10;
        quickClicker_scoreDisplay.textContent = `Score: ${quickClicker_score}`;
        quickClicker_timerDisplay.textContent = `Time Left: ${quickClicker_timeLeft}s`;
        quickClicker_clickButton.disabled = true;
        quickClicker_startButton.classList.remove('hidden');
        quickClicker_resetButton.classList.add('hidden');
        quickClicker_clickButton.removeEventListener('click', quickClicker_handleClick); // Clean up listener
    }

    quickClicker_startButton.addEventListener('click', quickClicker_startGame);
    quickClicker_resetButton.addEventListener('click', quickClicker_startGame);


    // --- Guess The Number Game Logic ---
    const guessTheNumber_guessInput = document.getElementById('guessTheNumber_guessInput');
    const guessTheNumber_submitGuessBtn = document.getElementById('guessTheNumber_submitGuess');
    const guessTheNumber_resetGameBtn = document.getElementById('guessTheNumber_resetGame');
    const guessTheNumber_messageDisplay = document.getElementById('guessTheNumber_message');
    const guessTheNumber_attemptsDisplay = document.getElementById('guessTheNumber_attempts');

    let guessTheNumber_secretNumber;
    let guessTheNumber_attempts;

    function guessTheNumber_initializeGame() {
        guessTheNumber_secretNumber = Math.floor(Math.random() * 100) + 1; // Number between 1 and 100
        guessTheNumber_attempts = 0;
        guessTheNumber_messageDisplay.textContent = '';
        guessTheNumber_attemptsDisplay.textContent = `Attempts: ${guessTheNumber_attempts}`;
        guessTheNumber_guessInput.value = '';
        guessTheNumber_guessInput.disabled = false;
        guessTheNumber_submitGuessBtn.disabled = false;
        guessTheNumber_submitGuessBtn.removeEventListener('click', guessTheNumber_checkGuess); // Prevent multiple listeners
        guessTheNumber_submitGuessBtn.addEventListener('click', guessTheNumber_checkGuess);
    }

    function guessTheNumber_checkGuess() {
        const userGuess = parseInt(guessTheNumber_guessInput.value);

        if (isNaN(userGuess) || userGuess < 1 || userGuess > 100) {
            guessTheNumber_messageDisplay.textContent = 'Please enter a valid number between 1 and 100.';
            return;
        }

        guessTheNumber_attempts++;
        guessTheNumber_attemptsDisplay.textContent = `Attempts: ${guessTheNumber_attempts}`;

        if (userGuess === guessTheNumber_secretNumber) {
            guessTheNumber_messageDisplay.textContent = `🎉 Congratulations! You guessed the number ${guessTheNumber_secretNumber} in ${guessTheNumber_attempts} attempts!`;
            guessTheNumber_guessInput.disabled = true;
            guessTheNumber_submitGuessBtn.disabled = true;
        } else if (userGuess < guessTheNumber_secretNumber) {
            guessTheNumber_messageDisplay.textContent = 'Too low! Try again. ⬇️';
        } else {
            guessTheNumber_messageDisplay.textContent = 'Too high! Try again. ⬆️';
        }
    }

    guessTheNumber_resetGameBtn.addEventListener('click', guessTheNumber_initializeGame);

    // Initial setup for Quick Clicker when page loads (hidden initially)
    quickClicker_resetGameToStart();
});