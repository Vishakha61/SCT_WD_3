// Game state variables
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let gameMode = 'PvP'; // 'PvP' or 'PvC'
let scores = { 'X': 0, 'O': 0 };
let playerNames = { 'X': 'Player X', 'O': 'Player O' };
let gameHistory = { 'wins': 0, 'losses': 0, 'draws': 0 }; // New: Game history

// DOM Elements - Pages
const startPage = document.getElementById('start-page');
const gamePage = document.getElementById('game-page');

// DOM Elements - Start Page
const pvpModeBtn = document.getElementById('pvp-mode-btn');
const pvcModeBtn = document.getElementById('pvc-mode-btn');
const playerXNameInput = document.getElementById('player-x-name');
const playerONameInput = document.getElementById('player-o-name');
const playerOInputGroup = document.getElementById('player-o-input-group');
const startGameBtn = document.getElementById('start-game-btn');
const historyButton = document.getElementById('history-button'); // New: History button
const themeToggleButton = document.getElementById('theme-toggle-button'); // New: Theme toggle button

// DOM Elements - Game Page
const gameBoard = document.getElementById('game-board');
const statusDisplay = document.getElementById('status');
const resetButton = document.getElementById('reset-button');
const backToMenuButton = document.getElementById('back-to-menu-button');
const playerXDisplayName = document.getElementById('player-x-display-name');
const playerODisplayName = document.getElementById('player-o-display-name');
const scoreX = document.getElementById('score-x');
const scoreO = document.getElementById('score-o');

// DOM Elements - Result Modal
const resultModalOverlay = document.getElementById('result-modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalPlayAgainButton = document.getElementById('modal-play-again-button');
const modalBackToMenuButton = document.getElementById('modal-back-to-menu-button');
const modalButtonsContainer = document.querySelector('#result-modal-overlay .modal-buttons-container'); // Get the container

// DOM Elements - History Modal
const historyModalOverlay = document.getElementById('history-modal-overlay'); // New: History modal overlay
const historyWins = document.getElementById('history-wins'); // New: History wins display
const historyLosses = document.getElementById('history-losses'); // New: History losses display
const historyDraws = document.getElementById('history-draws'); // New: History draws display
const historyModalCloseButton = document.getElementById('history-modal-close-button'); // New: History modal close button


// Winning conditions (indices of cells)
const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// --- Utility Functions ---

/**
 * Saves the current game history to localStorage.
 */
function saveGameHistory() {
    try {
        localStorage.setItem('ticTacToeHistory', JSON.stringify(gameHistory));
    } catch (e) {
        console.error("Error saving game history to localStorage:", e);
    }
}

/**
 * Loads game history from localStorage.
 */
function loadGameHistory() {
    try {
        const storedHistory = localStorage.getItem('ticTacToeHistory');
        if (storedHistory) {
            gameHistory = JSON.parse(storedHistory);
        }
    } catch (e) {
        console.error("Error loading game history from localStorage:", e);
        // Reset to default if there's an error loading
        gameHistory = { 'wins': 0, 'losses': 0, 'draws': 0 };
    }
}

/**
 * Shows a specific page and hides others.
 * @param {HTMLElement} pageToShow - The page element to display.
 */
function showPage(pageToShow) {
    startPage.classList.add('hidden');
    gamePage.classList.add('hidden');
    pageToShow.classList.remove('hidden');
}

/**
 * Updates the text displaying the current game status or player's turn.
 */
function updateStatusDisplay() {
    if (!gameActive) return;
    const currentPlayerName = playerNames[currentPlayer];
    statusDisplay.textContent = `${currentPlayerName}'s Turn`;
}

/**
 * Displays a message in the result modal.
 * @param {string} title - The title for the modal.
 * @param {string} message - The message to display.
 */
function showResultModal(title, message) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    resultModalOverlay.classList.add('visible');

    // Dynamically adjust buttons based on modal content
    if (title === 'Error') {
        modalPlayAgainButton.classList.add('hidden');
        modalBackToMenuButton.classList.add('hidden');
        // Create a close button if it doesn't exist
        let closeButton = document.getElementById('modal-close-button');
        if (!closeButton) {
            closeButton = document.createElement('button');
            closeButton.id = 'modal-close-button';
            closeButton.classList.add('modal-button');
            closeButton.textContent = 'Close';
            closeButton.addEventListener('click', hideResultModal);
            modalButtonsContainer.appendChild(closeButton);
        } else {
            closeButton.classList.remove('hidden');
        }
    } else {
        modalPlayAgainButton.classList.remove('hidden');
        modalBackToMenuButton.classList.remove('hidden');
        // Hide the close button if it exists
        const closeButton = document.getElementById('modal-close-button');
        if (closeButton) {
            closeButton.classList.add('hidden');
        }
    }

    // Play a subtle sound for win/draw
    // The condition for playing 'win' sound is if the title includes 'Wins' or the message includes 'Win!'
    // The condition for playing 'draw' sound is if the title includes 'Draw'
    if (title.includes('Wins') || message.includes('Win!')) {
        playSound('win');
        triggerConfetti();
    } else if (title.includes('Draw')) {
        playSound('draw');
    }
}

/**
 * Hides the result modal.
 */
function hideResultModal() {
    resultModalOverlay.classList.remove('visible');
}

/**
 * Shows the history modal.
 */
function showHistoryModal() {
    updateGameHistory(); // Ensure history is up-to-date
    historyModalOverlay.classList.add('visible');
}

/**
 * Hides the history modal.
 */
function hideHistoryModal() {
    historyModalOverlay.classList.remove('visible');
}

/**
 * Updates the scoreboard display.
 */
function updateScoreboard() {
    scoreX.textContent = scores['X'];
    scoreO.textContent = scores['O'];
    playerXDisplayName.textContent = playerNames['X'];
    playerODisplayName.textContent = playerNames['O'];
}

/**
 * Updates the game history display.
 */
function updateGameHistory() {
    historyWins.textContent = gameHistory.wins;
    historyLosses.textContent = gameHistory.losses;
    historyDraws.textContent = gameHistory.draws;
}

/**
 * Plays a sound effect based on the event.
 * @param {string} eventType - 'click', 'win', or 'draw'.
 */
function playSound(eventType) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    let oscillator;
    let gainNode;

    switch (eventType) {
        case 'click':
            oscillator = audioContext.createOscillator();
            gainNode = audioContext.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4 note
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
            break;
        case 'win':
            oscillator = audioContext.createOscillator();
            gainNode = audioContext.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(880, audioContext.currentTime); // High note
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
            break;
        case 'draw':
            oscillator = audioContext.createOscillator();
            gainNode = audioContext.createGain();
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(220, audioContext.currentTime); // Low note
            gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
            break;
    }
}

/**
 * Triggers a confetti animation for a winning state.
 */
function triggerConfetti() {
    const colors = ['#f56565', '#48bb78', '#63b3ed', '#ecc94b', '#9f7aea'];
    const numConfetti = 50;

    for (let i = 0; i < numConfetti; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti-piece');
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.top = `${Math.random() * -50}px`; // Start above the screen
        confetti.style.animationDelay = `${Math.random() * 2}s`;
        confetti.style.animationDuration = `${3 + Math.random() * 2}s`;
        confetti.style.transform = `rotateZ(${Math.random() * 360}deg)`;
        document.body.appendChild(confetti);

        // Remove confetti after animation to prevent DOM clutter
        confetti.addEventListener('animationend', () => {
            confetti.remove();
        });
    }
}

// --- Game Logic Functions ---

/**
 * Handles a cell click event.
 * @param {Event} clickedCellEvent - The click event object.
 */
function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.dataset.cellIndex);

    // If the cell is already filled or game is not active, do nothing
    if (board[clickedCellIndex] !== '' || !gameActive) {
        return;
    }

    // Update the board and UI
    board[clickedCellIndex] = currentPlayer;
    clickedCell.textContent = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());

    playSound('click'); // Play click sound

    checkGameStatus();
}

/**
 * Checks if there's a winner or a draw.
 */
function checkGameStatus() {
    let roundWon = false;
    for (let i = 0; i < winningConditions.length; i++) {
        const winCondition = winningConditions[i];
        let a = board[winCondition[0]];
        let b = board[winCondition[1]];
        let c = board[winCondition[2]];

        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            break;
        }
    }

    // Log for debugging
    console.log("Board state:", board);
    console.log("Round Won:", roundWon);


    if (roundWon) {
        let modalMessageText;
        if (gameMode === 'PvC') {
            if (currentPlayer === 'O') {
                // Computer wins, player loses
                modalMessageText = 'You Lose!';
                gameHistory.losses++;
            } else {
                // Player wins against computer
                modalMessageText = 'You Win!';
                gameHistory.wins++;
            }
        } else {
            // PvP mode
            modalMessageText = `${playerNames[currentPlayer]} Wins!`;
        }
        showResultModal('Game Over!', modalMessageText);
        scores[currentPlayer]++;
        updateScoreboard();
        gameActive = false;
        saveGameHistory(); // Save history on win/loss/draw
        updateGameHistory();
        return;
    }

    // Check for draw
    let roundDraw = !board.includes('');
    console.log("Round Draw:", roundDraw); // Log for debugging
    if (roundDraw) {
        showResultModal('It\'s a Draw!', 'The game is a draw!');
        gameActive = false;
        gameHistory.draws++; // Update draw history
        saveGameHistory(); // Save history on win/loss/draw
        updateGameHistory();
        return;
    }

    // If no win or draw, switch player
    switchPlayer();
    updateStatusDisplay();

    // If it's Player vs Computer mode and it's O's turn (computer)
    if (gameMode === 'PvC' && currentPlayer === 'O' && gameActive) {
        setTimeout(computerMove, 700); // Delay computer move for better UX
    }
}

/**
 * Switches the current player.
 */
function switchPlayer() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
}

/**
 * Resets the game to its initial state.
 * If `keepScores` is false, scores are reset.
 * @param {boolean} keepScores - Whether to keep the current scores.
 */
function resetGame(keepScores = false) {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    hideResultModal(); // Hide modal on reset

    if (!keepScores) {
        scores = { 'X': 0, 'O': 0 };
    }
    updateScoreboard();
    updateStatusDisplay();

    // Clear all cells
    document.querySelectorAll('.cell').forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o');
    });

    // If Player vs Computer mode, and computer is O, and X starts, ensure computer doesn't move immediately
    if (gameMode === 'PvC' && currentPlayer === 'O') {
        // If the game mode is PvC and the computer is 'O', and 'X' starts,
        // we need to ensure the computer doesn't make a move immediately after reset
        // if 'X' is the first player. The `checkGameStatus` will handle the computer's turn
        // after 'X' makes the first move.
    }
}

/**
 * Computer AI logic (simple random move for now, can be improved).
 */
function computerMove() {
    const availableCells = [];
    for (let i = 0; i < board.length; i++) {
        if (board[i] === '') {
            availableCells.push(i);
        }
    }

    if (availableCells.length > 0) {
        // Simple AI: Randomly pick an available cell
        const randomIndex = Math.floor(Math.random() * availableCells.length);
        const cellIndex = availableCells[randomIndex];

        // Simulate a click on the chosen cell
        const cellElement = document.querySelector(`[data-cell-index="${cellIndex}"]`);
        if (cellElement) {
            // Directly update board and UI, then check status
            board[cellIndex] = currentPlayer;
            cellElement.textContent = currentPlayer;
            cellElement.classList.add(currentPlayer.toLowerCase());
            playSound('click');
            checkGameStatus();
        }
    }
}

// --- Initialization ---

/**
 * Generates the 3x3 game board cells.
 */
function generateBoard() {
    // Clear existing cells first to prevent duplicates on multiple calls
    gameBoard.innerHTML = '';
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.cellIndex = i;
        cell.addEventListener('click', handleCellClick);
        gameBoard.appendChild(cell);
    }
}

/**
 * Sets the game mode (Player vs Player or Player vs Computer).
 * @param {string} mode - 'PvP' or 'PvC'.
 */
function setGameMode(mode) {
    gameMode = mode;
    // Remove 'active' from both buttons
    pvpModeBtn.classList.remove('active');
    pvcModeBtn.classList.remove('active');
    // Add 'active' to the clicked button
    if (mode === 'PvP') {
        pvpModeBtn.classList.add('active');
    } else {
        pvcModeBtn.classList.add('active');
    }


    // Show/hide Player O name input based on mode
    if (gameMode === 'PvC') {
        playerOInputGroup.classList.add('hidden');
        playerONameInput.value = 'Computer'; // Set computer name
    } else {
        playerOInputGroup.classList.remove('hidden');
        if (playerONameInput.value === 'Computer') {
            playerONameInput.value = 'Player O'; // Reset if it was 'Computer'
        }
    }
    // History should NOT be reset when changing game mode
    updateGameHistory(); // Just update display
}

/**
 * Starts the game, transitioning from the start page to the game page.
 */
function startGame() {
    // Trim whitespace from names
    playerNames['X'] = playerXNameInput.value.trim();
    playerNames['O'] = playerONameInput.value.trim();

    // Validate player names
    if (playerNames['X'] === '') {
        showResultModal('Error', 'Please enter a name for Player X.');
        return; // Stop the function if validation fails
    }
    if (gameMode === 'PvP' && playerNames['O'] === '') {
        showResultModal('Error', 'Please enter a name for Player O.');
        return; // Stop the function if validation fails
    }

    // Ensure player O name is "Computer" if PvC mode
    if (gameMode === 'PvC') {
        playerNames['O'] = 'Computer';
    }

    resetGame(false); // Reset game state and scores
    showPage(gamePage); // Show the game page
}

/**
 * Returns to the start page from the game page or modal.
 */
function backToMenu() {
    hideResultModal();
    hideHistoryModal(); // Ensure history modal is hidden
    showPage(startPage);
    resetGame(false); // Reset game and scores when going back to menu
    // History should NOT be reset when going back to menu
    updateGameHistory(); // Just update display
}

/**
 * Toggles between dark and light mode.
 */
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLightMode = document.body.classList.contains('light-mode');
    const themeIcon = document.querySelector('#theme-toggle-button i');
    if (isLightMode) {
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
    } else {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
    }
}

// --- Event Listeners ---

// Start Page buttons
pvpModeBtn.addEventListener('click', () => setGameMode('PvP'));
pvcModeBtn.addEventListener('click', () => setGameMode('PvC'));
startGameBtn.addEventListener('click', startGame);
historyButton.addEventListener('click', showHistoryModal); // New: History button click
themeToggleButton.addEventListener('click', toggleTheme); // New: Theme toggle button click

// Game Page buttons
resetButton.addEventListener('click', () => resetGame(true)); // Keep scores on game reset
backToMenuButton.addEventListener('click', backToMenu);

// Modal buttons
modalPlayAgainButton.addEventListener('click', () => resetGame(true)); // Keep scores on play again
modalBackToMenuButton.addEventListener('click', backToMenu);
historyModalCloseButton.addEventListener('click', hideHistoryModal); // New: History modal close button

// Initial setup
loadGameHistory(); // Load history on initial setup
generateBoard(); // Generate board cells once
setGameMode('PvP'); // Set default mode
showPage(startPage); // Start on the first page
updateScoreboard(); // Initialize scoreboard display
updateGameHistory(); // Initialize game history display

// Set initial theme icon based on current mode
const isLightModeInitially = document.body.classList.contains('light-mode');
const initialThemeIcon = document.querySelector('#theme-toggle-button i');
if (initialThemeIcon) {
    if (isLightModeInitially) {
        initialThemeIcon.classList.remove('fa-sun'); // Ensure sun is removed if light mode is default
        initialThemeIcon.classList.add('fa-moon');
    } else {
        initialThemeIcon.classList.remove('fa-moon'); // Ensure moon is removed if dark mode is default
        initialThemeIcon.classList.add('fa-sun');
    }
}
