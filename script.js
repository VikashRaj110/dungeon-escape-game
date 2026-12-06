// ===========================
// DUNGEON ESCAPE - JAVASCRIPT
// ===========================

// ===========================
// GLOBAL GAME STATE
// ===========================

let currentLevel = 1;
let score = 0;
let energy = 0;
let maxEnergy = 0;
let lives = 3;
let playerX = 0;
let playerY = 0;
let hasKey = false;
let gameActive = false;

// Items held by player
let hasShield = false;
let torchSteps = 0; // Remaining steps with torch boost

// Game board arrays (11x11 grid)
let walls = []; // true if wall, false if floor
let items = []; // stores item type at each position
let monsters = []; // array of monster objects {x, y}
let visited = []; // tracks which cells have been visited

// Light radius per level
const LIGHT_RADIUS = [4, 4, 3, 3, 2];

// ===========================
// SOUND SYSTEM (Web Audio API)
// ===========================

let audioContext = null;
let isMuted = false;

// Initialize audio context after first user interaction
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
}

// Play a sound effect with given frequency, duration, and type
function playSound(frequency, duration, type = 'sine', volume = 0.3) {
    if (isMuted || !audioContext) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

// Sound effects
function soundStep() {
    playSound(150, 0.08, 'triangle', 0.15);
}

function soundBump() {
    playSound(100, 0.15, 'sawtooth', 0.2);
}

function soundPickup() {
    playSound(400, 0.1, 'sine', 0.25);
    setTimeout(() => playSound(500, 0.1, 'sine', 0.25), 100);
}

function soundKey() {
    playSound(400, 0.12, 'sine', 0.3);
    setTimeout(() => playSound(500, 0.12, 'sine', 0.3), 120);
    setTimeout(() => playSound(600, 0.12, 'sine', 0.3), 240);
}

function soundDamage() {
    playSound(120, 0.3, 'sawtooth', 0.4);
}

function soundWin() {
    playSound(400, 0.15, 'sine', 0.3);
    setTimeout(() => playSound(500, 0.15, 'sine', 0.3), 150);
    setTimeout(() => playSound(600, 0.15, 'sine', 0.3), 300);
    setTimeout(() => playSound(700, 0.2, 'sine', 0.3), 450);
}

function soundGameOver() {
    playSound(400, 0.15, 'sine', 0.3);
    setTimeout(() => playSound(350, 0.15, 'sine', 0.3), 150);
    setTimeout(() => playSound(300, 0.15, 'sine', 0.3), 300);
    setTimeout(() => playSound(250, 0.2, 'sine', 0.3), 450);
}

// Toggle mute
function toggleMute() {
    isMuted = !isMuted;
    document.getElementById('muteBtn').textContent = isMuted ? '🔇' : '🔊';
}

// ===========================
// SCREEN MANAGEMENT
// ===========================

// Show a specific screen by ID
function show(screenId) {
    // Hide all screens
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.remove('active'));
    
    // Show the requested screen
    document.getElementById(screenId).classList.add('active');
    
    // Update awards list if showing awards screen
    if (screenId === 'awards') {
        updateAwardsList();
    }
}

// ===========================
// LEVEL DEFINITIONS
// ===========================

// Fixed level maps (not random)
const LEVELS = [
    {
        level: 1,
        energy: 45,
        map: [
            "###########",
            "#P..#..O..#",
            "#.#.#.###.#",
            "#.#...#.K.#",
            "#.#####.###",
            "#O..#.X.#M#",
            "###.#.#.#H#",
            "#...#S#...#",
            "#.###.###.#",
            "#.O.T.#..E#",
            "###########"
        ]
    },
    {
        level: 2,
        energy: 60,
        map: [
            "###########",
            "#P.#.....K#",
            "#.##.###.##",
            "#..#...#..#",
            "##.###.##.#",
            "#..O#.M#.H#",
            "#.###.##.##",
            "#.X.#..#..#",
            "###.##.##.#",
            "#S..T...#E#",
            "###########"
        ]
    },
    {
        level: 3,
        energy: 55,
        map: [
            "###########",
            "#P..#...#K#",
            "###.#.#.#.#",
            "#...#M#..O#",
            "#.#####.###",
            "#.#X.O#..H#",
            "#O#.###.#.#",
            "#...#S.X#.#",
            "#.#.#.###.#",
            "#T.M..#..E#",
            "###########"
        ]
    },
    {
        level: 4,
        energy: 50,
        map: [
            "###########",
            "#P.#.....K#",
            "#.##.###.##",
            "#..X.#.#.M#",
            "#.####.##.#",
            "#O#OM#..#.#",
            "#.#.##.##.#",
            "#...#HX#..#",
            "#.#.#.##.##",
            "#.#S..TM.E#",
            "###########"
        ]
    },
    {
        level: 5,
        energy: 85,
        map: [
            "###########",
            "#P#..M..#K#",
            "#.#.###.#.#",
            "#.#O..#X..#",
            "#.###.#####",
            "#...#..S#M#",
            "###X###.#X#",
            "#..H#O..#.#",
            "#M###.###.#",
            "#....T.O.E#",
            "###########"
        ]
    }
];

// ===========================
// GAME INITIALIZATION
// ===========================

// Start a new game from level 1
function startNewGame() {
    initAudio(); // Initialize audio on first interaction
    score = 0;
    currentLevel = 1;
    startLevel(1);
}

// Start a specific level
function startLevel(level) {
    currentLevel = level;
    gameActive = true;
    
    // Get level data
    const levelData = LEVELS[level - 1];
    maxEnergy = levelData.energy;
    energy = maxEnergy;
    lives = 3;
    hasKey = false;
    hasShield = false;
    torchSteps = 0;
    
    // Initialize arrays
    walls = [];
    items = [];
    monsters = [];
    visited = [];
    
    for (let y = 0; y < 11; y++) {
        walls[y] = [];
        items[y] = [];
        visited[y] = [];
        for (let x = 0; x < 11; x++) {
            walls[y][x] = false;
            items[y][x] = null;
            visited[y][x] = false;
        }
    }
    
    // Parse the map
    for (let y = 0; y < 11; y++) {
        for (let x = 0; x < 11; x++) {
            const char = levelData.map[y][x];
            
            if (char === '#') {
                walls[y][x] = true;
            } else if (char === 'P') {
                playerX = x;
                playerY = y;
            } else if (char === 'E') {
                items[y][x] = 'exit';
            } else if (char === 'K') {
                items[y][x] = 'key';
            } else if (char === 'O') {
                items[y][x] = 'orb';
            } else if (char === 'H') {
                items[y][x] = 'heart';
            } else if (char === 'S') {
                items[y][x] = 'shield';
            } else if (char === 'T') {
                items[y][x] = 'torch';
            } else if (char === 'X') {
                items[y][x] = 'trap';
            } else if (char === 'M') {
                monsters.push({x: x, y: y});
            }
        }
    }
    
    // Mark starting position as visited
    visited[playerY][playerX] = true;
    
    // Show game screen and draw
    show('game');
    updateDisplay();
    draw();
    showMessage('Use arrow keys or WASD to move');
}

// ===========================
// DISPLAY UPDATES
// ===========================

// Update the top bar and energy bar
function updateDisplay() {
    document.getElementById('levelDisplay').textContent = `Level ${currentLevel}`;
    document.getElementById('scoreDisplay').textContent = `Score: ${score}`;
    
    // Lives display
    let livesHTML = '';
    for (let i = 0; i < 3; i++) {
        livesHTML += i < lives ? '❤️' : '🖤';
    }
    document.getElementById('livesDisplay').innerHTML = livesHTML;
    
    // Items display
    let itemsHTML = '';
    if (hasKey) itemsHTML += '🗝️ ';
    if (hasShield) itemsHTML += '🛡️ ';
    if (torchSteps > 0) itemsHTML += `🔦(${torchSteps}) `;
    document.getElementById('itemsDisplay').innerHTML = itemsHTML;
    
    // Energy bar
    const energyBar = document.getElementById('energyBar');
    const energyPercent = (energy / maxEnergy) * 100;
    energyBar.style.width = energyPercent + '%';
    document.getElementById('energyText').textContent = `${energy} / ${maxEnergy}`;
    
    // Add low energy animation
    if (energy <= 10) {
        energyBar.classList.add('low');
    } else {
        energyBar.classList.remove('low');
    }
}

// Show a message in the message line
function showMessage(text) {
    const messageEl = document.getElementById('message');
    messageEl.textContent = text;
    // Retrigger animation
    messageEl.style.animation = 'none';
    setTimeout(() => {
        messageEl.style.animation = '';
    }, 10);
}

// ===========================
// DRAWING THE BOARD
// ===========================

// Draw the entire board
function draw() {
    const board = document.getElementById('board');
    board.innerHTML = '';
    
    // Calculate current light radius
    let lightRadius = LIGHT_RADIUS[currentLevel - 1];
    if (torchSteps > 0) {
        lightRadius += 2;
    }
    
    // Draw each cell
    for (let y = 0; y < 11; y++) {
        for (let x = 0; x < 11; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            
            // Calculate distance from player
            const dist = Math.sqrt((x - playerX) ** 2 + (y - playerY) ** 2);
            const inLight = dist <= lightRadius;
            
            // Determine cell visibility
            if (inLight) {
                // Fully visible
                if (walls[y][x]) {
                    cell.classList.add('wall');
                } else {
                    cell.classList.add('floor');
                    visited[y][x] = true;
                    
                    // Draw player
                    if (x === playerX && y === playerY) {
                        cell.innerHTML = '<span class="wizard">🧙</span>';
                    }
                    // Draw monsters
                    else if (monsters.some(m => m.x === x && m.y === y)) {
                        cell.innerHTML = '<span class="monster">👹</span>';
                    }
                    // Draw items
                    else if (items[y][x]) {
                        const item = items[y][x];
                        if (item === 'exit') cell.innerHTML = '<span class="exit">🚪</span>';
                        else if (item === 'key') cell.innerHTML = '🗝️';
                        else if (item === 'orb') cell.innerHTML = '⚡';
                        else if (item === 'heart') cell.innerHTML = '❤️';
                        else if (item === 'shield') cell.innerHTML = '🛡️';
                        else if (item === 'torch') cell.innerHTML = '🔦';
                        else if (item === 'trap') cell.innerHTML = '🔥';
                    }
                }
            } else if (visited[y][x]) {
                // Dimly visible (visited but outside light)
                if (walls[y][x]) {
                    cell.classList.add('wall');
                    cell.classList.add('visited');
                } else {
                    cell.classList.add('floor');
                    cell.classList.add('visited');
                }
            } else {
                // Hidden in darkness
                cell.classList.add('hidden');
            }
            
            board.appendChild(cell);
        }
    }
}

// ===========================
// PLAYER MOVEMENT
// ===========================

// Move the player by dx, dy
function move(dx, dy) {
    if (!gameActive) return;
    
    const newX = playerX + dx;
    const newY = playerY + dy;
    
    // Check bounds
    if (newX < 0 || newX >= 11 || newY < 0 || newY >= 11) {
        return;
    }
    
    // Check wall collision
    if (walls[newY][newX]) {
        soundBump();
        showMessage('Ouch! That\'s a wall.');
        return;
    }
    
    // Valid move - consume energy
    energy--;
    if (torchSteps > 0) torchSteps--;
    
    // Move player
    playerX = newX;
    playerY = newY;
    soundStep();
    
    // Check for items and traps
    pickupItem();
    
    // Move monsters
    moveMonsters();
    
    // Check monster collision
    checkMonsterCollision();
    
    // Check energy
    if (energy <= 0) {
        lose('You ran out of energy!');
        return;
    }
    
    // Update and redraw
    updateDisplay();
    draw();
}

// ===========================
// ITEM PICKUP
// ===========================

// Handle picking up items at current position
function pickupItem() {
    const item = items[playerY][playerX];
    
    if (!item) return;
    
    if (item === 'exit') {
        // Check if player has the key
        if (hasKey) {
            win();
        } else {
            showMessage('The door is locked. Find the key!');
        }
    } else if (item === 'key') {
        hasKey = true;
        items[playerY][playerX] = null;
        soundKey();
        showMessage('You found the key! Now find the exit.');
    } else if (item === 'orb') {
        energy = Math.min(energy + 10, maxEnergy);
        items[playerY][playerX] = null;
        soundPickup();
        showMessage('Energy restored! +10 energy.');
    } else if (item === 'heart') {
        if (lives < 3) {
            lives++;
            items[playerY][playerX] = null;
            soundPickup();
            showMessage('Health restored! +1 life.');
        } else {
            showMessage('Your health is already full.');
        }
    } else if (item === 'shield') {
        hasShield = true;
        items[playerY][playerX] = null;
        soundPickup();
        showMessage('Shield acquired! Blocks next hit.');
    } else if (item === 'torch') {
        torchSteps = 12;
        items[playerY][playerX] = null;
        soundPickup();
        showMessage('Torch acquired! Light radius increased for 12 steps.');
    } else if (item === 'trap') {
        takeDamage('You stepped on a fire trap!');
        // Trap stays on the map
    }
}

// ===========================
// MONSTERS
// ===========================

// Move all monsters one random step
function moveMonsters() {
    for (let monster of monsters) {
        // Choose a random direction
        const directions = [
            {dx: 0, dy: -1},
            {dx: 0, dy: 1},
            {dx: -1, dy: 0},
            {dx: 1, dy: 0}
        ];
        
        // Shuffle directions
        for (let i = directions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [directions[i], directions[j]] = [directions[j], directions[i]];
        }
        
        // Try each direction until we find a valid move
        for (let dir of directions) {
            const newX = monster.x + dir.dx;
            const newY = monster.y + dir.dy;
            
            // Check if move is valid (in bounds, not a wall, not another monster)
            if (newX >= 0 && newX < 11 && newY >= 0 && newY < 11 &&
                !walls[newY][newX] &&
                !monsters.some(m => m !== monster && m.x === newX && m.y === newY)) {
                monster.x = newX;
                monster.y = newY;
                break;
            }
        }
    }
}

// Check if player collides with any monster
function checkMonsterCollision() {
    for (let i = monsters.length - 1; i >= 0; i--) {
        const monster = monsters[i];
        if (monster.x === playerX && monster.y === playerY) {
            takeDamage('A monster attacked you!');
            monsters.splice(i, 1); // Remove the monster
            break;
        }
    }
}

// ===========================
// DAMAGE SYSTEM
// ===========================

// Player takes damage
function takeDamage(message) {
    if (hasShield) {
        // Shield blocks the damage
        hasShield = false;
        soundPickup();
        showMessage(message + ' Shield absorbed the hit!');
    } else {
        lives--;
        soundDamage();
        showMessage(message + ' -1 life.');
        
        // Shake the board
        const board = document.getElementById('board');
        board.classList.remove('shake');
        setTimeout(() => board.classList.add('shake'), 10);
        
        if (lives <= 0) {
            lose('You ran out of lives!');
        }
    }
}

// ===========================
// WIN/LOSE CONDITIONS
// ===========================

// Player wins the level
function win() {
    gameActive = false;
    soundWin();
    
    // Calculate score
    const levelBonus = currentLevel * 100;
    const energyBonus = energy * 2;
    const livesBonus = lives * 50;
    score += levelBonus + energyBonus + livesBonus;
    
    // Calculate stars
    const energyPercent = (energy / maxEnergy) * 100;
    let stars = 1;
    if (energyPercent > 40) stars = 3;
    else if (energyPercent > 20) stars = 2;
    
    // Save badge
    saveBadge(currentLevel);
    
    // Show result screen
    showResult(true, stars);
}

// Player loses
function lose(reason) {
    gameActive = false;
    soundGameOver();
    
    // Show result screen
    document.getElementById('resultTitle').textContent = 'Game Over';
    document.getElementById('badgeDisplay').innerHTML = '💀';
    document.getElementById('starsDisplay').innerHTML = '';
    document.getElementById('resultScore').textContent = `Score: ${score}`;
    document.getElementById('resultMessage').textContent = reason;
    
    const buttonsDiv = document.getElementById('resultButtons');
    buttonsDiv.innerHTML = `
        <button class="btn-main" onclick="startLevel(${currentLevel})">Retry Level</button>
        <button class="btn-main" onclick="show('home')">Main Menu</button>
    `;
    
    show('result');
}

// ===========================
// RESULT SCREEN
// ===========================

// Show result screen after win or loss
function showResult(isWin, stars) {
    if (isWin) {
        const badges = ['🥉', '🥈', '🥇', '💎', '👑'];
        const badgeNames = ['Torch Bearer', 'Shadow Walker', 'Dungeon Hunter', 'Maze Master', 'Dungeon King'];
        
        if (currentLevel === 5) {
            document.getElementById('resultTitle').textContent = 'You Escaped the Dungeon!';
            document.getElementById('resultMessage').textContent = 'Congratulations! You have conquered all 5 levels!';
        } else {
            document.getElementById('resultTitle').textContent = `Level ${currentLevel} Complete!`;
            document.getElementById('resultMessage').textContent = `Badge Earned: ${badgeNames[currentLevel - 1]}`;
        }
        
        document.getElementById('badgeDisplay').innerHTML = badges[currentLevel - 1];
        
        // Show stars
        let starsHTML = '';
        for (let i = 0; i < stars; i++) {
            starsHTML += '<span class="star">⭐</span>';
        }
        document.getElementById('starsDisplay').innerHTML = starsHTML;
        
        document.getElementById('resultScore').textContent = `Score: ${score}`;
        
        // Buttons
        const buttonsDiv = document.getElementById('resultButtons');
        if (currentLevel === 5) {
            buttonsDiv.innerHTML = `
                <button class="btn-main" onclick="startNewGame()">Play Again</button>
                <button class="btn-main" onclick="show('home')">Main Menu</button>
            `;
        } else {
            buttonsDiv.innerHTML = `
                <button class="btn-main" onclick="startLevel(${currentLevel + 1})">Next Level</button>
                <button class="btn-main" onclick="show('home')">Main Menu</button>
            `;
        }
    }
    
    show('result');
}

// ===========================
// AWARDS SYSTEM
// ===========================

// Save earned badge to localStorage
function saveBadge(level) {
    try {
        let awards = JSON.parse(localStorage.getItem('dungeonAwards') || '[]');
        if (!awards.includes(level)) {
            awards.push(level);
            localStorage.setItem('dungeonAwards', JSON.stringify(awards));
        }
    } catch (e) {
        console.warn('Could not save badge to localStorage:', e);
    }
}

// Get earned badges from localStorage
function getEarnedBadges() {
    try {
        return JSON.parse(localStorage.getItem('dungeonAwards') || '[]');
    } catch (e) {
        console.warn('Could not load badges from localStorage:', e);
        return [];
    }
}

// Update the awards list display
function updateAwardsList() {
    const badges = ['🥉', '🥈', '🥇', '💎', '👑'];
    const badgeNames = ['Torch Bearer', 'Shadow Walker', 'Dungeon Hunter', 'Maze Master', 'Dungeon King'];
    const badgeDescriptions = [
        'Complete Level 1',
        'Complete Level 2',
        'Complete Level 3',
        'Complete Level 4',
        'Complete Level 5'
    ];
    
    const earnedBadges = getEarnedBadges();
    const awardsList = document.getElementById('awardsList');
    awardsList.innerHTML = '';
    
    for (let i = 0; i < 5; i++) {
        const isEarned = earnedBadges.includes(i + 1);
        const item = document.createElement('div');
        item.className = 'award-item' + (isEarned ? '' : ' locked');
        
        item.innerHTML = `
            <div class="award-icon">${badges[i]}</div>
            <div class="award-info">
                <h3>${badgeNames[i]}</h3>
                <p>${badgeDescriptions[i]}</p>
            </div>
        `;
        
        awardsList.appendChild(item);
    }
}

// ===========================
// KEYBOARD CONTROLS
// ===========================

// Handle keyboard input
document.addEventListener('keydown', (e) => {
    if (!gameActive) return;
    
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
    
    // Movement
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        move(0, -1);
    } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        move(0, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        move(-1, 0);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        move(1, 0);
    }
});

// ===========================
// QUIT GAME
// ===========================

// Quit current game and return to home
function quitGame() {
    gameActive = false;
    show('home');
}

// ===========================
// INITIALIZATION
// ===========================

// Initialize the game when page loads
window.addEventListener('DOMContentLoaded', () => {
    show('home');
});
