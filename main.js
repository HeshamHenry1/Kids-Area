 // Game State Variables
let currentPage = 'home';
let gameScores = {
    memory: 0, math: 0, color: 0, pattern: 0,
    animal: 0, sound: 0, puzzle: 0, shape: 0,
    word: 0, drawing: 0
};
let gameLevels = {
    memory: 1, math: 1, color: 1, pattern: 1,
    animal: 1, sound: 1, puzzle: 1, shape: 1,
    word: 1
};
let totalScore = 0;
let gameData = {};
let gameTimers = {};
let lastScrollTop = 0;

// Auto-hide navbar on scroll
window.addEventListener('scroll', function() {
    const navbar = document.getElementById('navbar');
    const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (currentScrollTop > lastScrollTop && currentScrollTop > 100) {
        navbar.classList.add('hidden');
    } else {
        navbar.classList.remove('hidden');
    }

    lastScrollTop = currentScrollTop <= 0 ? 0 : currentScrollTop;
});

// Navigation Functions
function showPage(pageName) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    const pageElement = document.getElementById(pageName + 'Page');
    if (pageElement) {
        pageElement.classList.add('active');
    }
    currentPage = pageName;
    stopAllGames();
    initializePage(pageName);
    window.scrollTo({top: 0, behavior: 'smooth'});
}

function initializePage(pageName) {
    if (gameScores.hasOwnProperty(pageName)) {
        const scoreEl = document.getElementById(pageName + 'Score');
        if (scoreEl) scoreEl.textContent = gameScores[pageName];

        const levelEl = document.getElementById(pageName + 'Level');
        if (levelEl && gameLevels[pageName]) levelEl.textContent = gameLevels[pageName];
    }
}

function stopAllGames() {
    Object.keys(gameTimers).forEach(timer => clearInterval(gameTimers[timer]));
    gameTimers = {};
}

function updateTotalScore() {
    totalScore = Object.values(gameScores).reduce((sum, score) => sum + score, 0);
    const navScore = document.getElementById('navScore');
    if (navScore) navScore.textContent = `النقاط: ${totalScore}`;
}

function showGameMessage(gameType, message, isSuccess = true) {
    const messageEl = document.getElementById(gameType + 'Message');
    if (!messageEl) return;
    messageEl.textContent = message;
    messageEl.className = `game-message ${isSuccess ? 'success' : 'error'}`;
    setTimeout(() => {
        if (messageEl.textContent === message) {
            messageEl.textContent = '';
            messageEl.className = 'game-message';
        }
    }, 3000);
}

// ===================================
//  1. Memory Game (Progressive Difficulty)
// ===================================
function startMemoryGame() {
    gameLevels.memory = 1;
    gameScores.memory = 0;
    document.getElementById('memoryScore').textContent = 0;
    startMemoryLevel();
}

function startMemoryLevel() {
    const level = gameLevels.memory;
    const pairs = 4 + Math.floor((level - 1) / 2);
    const columns = level > 3 ? 5 : 4;

    const allSymbols = ['🎈', '🌟', '🎨', '🦄', '🌈', '🎭', '🎪', '🎸', '🚀', '💡', '💎', '👑'];
    const symbols = allSymbols.slice(0, pairs);
    const cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);

    gameData.memoryCards = cards;
    gameData.flippedCards = [];
    gameData.matchedPairs = 0;
    gameData.memoryTries = 0;
    gameData.totalPairs = pairs;

    const gameArea = document.getElementById('memoryGameArea');
    gameArea.innerHTML = `<div class="memory-grid" id="memoryGrid"></div>`;
    const grid = document.getElementById('memoryGrid');
    grid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;

    cards.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.index = index;
        card.dataset.symbol = symbol;
        card.textContent = '❓';
        card.addEventListener('click', flipMemoryCard);
        grid.appendChild(card);
    });

    document.getElementById('memoryTries').textContent = 0;
    showGameMessage('memory', `المستوى ${level}! اعثر على ${pairs} أزواج.`, true);
}

function flipMemoryCard(e) {
    const card = e.currentTarget;
    if (!card || card.classList.contains('flipped') || gameData.flippedCards.length >= 2) {
        return;
    }
    card.classList.add('flipped');
    card.textContent = card.dataset.symbol;
    gameData.flippedCards.push({ card });

    if (gameData.flippedCards.length === 2) {
        gameData.memoryTries++;
        document.getElementById('memoryTries').textContent = gameData.memoryTries;
        setTimeout(checkMemoryMatch, 800);
    }
}

function checkMemoryMatch() {
    const [card1, card2] = gameData.flippedCards;

    if (card1.card.dataset.symbol === card2.card.dataset.symbol) {
        gameScores.memory += 10;
        gameData.matchedPairs++;

        if (gameData.matchedPairs === gameData.totalPairs) {
            gameScores.memory += 50;
            gameLevels.memory++;
            showGameMessage('memory', `🎉 رائع! لقد أنهيت المستوى ${gameLevels.memory - 1}!`, true);
            setTimeout(startMemoryLevel, 2000);
        }
    } else {
        card1.card.classList.remove('flipped');
        card2.card.classList.remove('flipped');
        card1.card.textContent = '❓';
        card2.card.textContent = '❓';
    }
    gameData.flippedCards = [];
    document.getElementById('memoryScore').textContent = gameScores.memory;
    updateTotalScore();
}

     // ===================================
//  2. Math Game (Progressive Difficulty)
// ===================================
function startMathGame() {
    gameScores.math = 0;
    gameLevels.math = 1;
    gameData.mathTimer = 60;
    gameData.mathQuestions = 0;

    document.getElementById('mathScore').textContent = 0;
    document.getElementById('mathTimer').textContent = gameData.mathTimer;

    if (gameTimers.mathTimer) clearInterval(gameTimers.mathTimer);
    gameTimers.mathTimer = setInterval(() => {
        gameData.mathTimer--;
        document.getElementById('mathTimer').textContent = gameData.mathTimer;
        if (gameData.mathTimer <= 0) {
            clearInterval(gameTimers.mathTimer);
            showGameMessage('math', `انتهى الوقت! وصلت للمستوى ${gameLevels.math}`, false);
            document.getElementById('mathGameArea').innerHTML = `<button onclick="startMathGame()" class="start-btn">ابدأ من جديد</button>`;
        }
    }, 1000);

    generateMathQuestion();
}

function generateMathQuestion() {
    if (gameData.mathTimer <= 0) return;

    const level = gameLevels.math;
    const maxNum = 10 + level * 2;
    let num1 = Math.floor(Math.random() * maxNum) + 1;
    let num2 = Math.floor(Math.random() * maxNum) + 1;

    const operations = ['+'];
    if (level > 2) operations.push('-');
    if (level > 4) operations.push('×');
    if (level > 7) operations.push('÷');
    const operation = operations[Math.floor(Math.random() * operations.length)];

    let answer, question;

    switch(operation) {
        case '+': answer = num1 + num2; question = `${num1} + ${num2} = ؟`; break;
        case '-': answer = Math.max(num1, num2) - Math.min(num1, num2); question = `${Math.max(num1, num2)} - ${Math.min(num1, num2)} = ؟`; break;
        case '×': num1 = Math.floor(Math.random() * (10 + Math.floor(level/2))) + 1; num2 = Math.floor(Math.random() * 10) + 1; answer = num1 * num2; question = `${num1} × ${num2} = ؟`; break;
        case '÷': answer = Math.floor(Math.random() * 10) + 1; num2 = Math.floor(Math.random() * 5) + 2; num1 = answer * num2; question = `${num1} ÷ ${num2} = ؟`; break;
    }

    const options = [answer];
    while (options.length < 4) {
        const wrong = answer + Math.floor(Math.random() * 10) - 5;
        if (!options.includes(wrong) && wrong >= 0) options.push(wrong);
    }
    options.sort(() => Math.random() - 0.5);

    const gameArea = document.getElementById('mathGameArea');
    gameArea.innerHTML = `<div class="math-question">${question}</div><div class="math-options">${options.map(opt => `<button class="math-option" onclick="checkMathAnswer(${opt}, ${answer})">${opt}</button>`).join('')}</div>`;
}

function checkMathAnswer(selected, correct) {
    if (selected === correct) {
        gameScores.math += 10;
        gameData.mathQuestions++;
        if (gameData.mathQuestions % 5 === 0) {
            gameLevels.math++;
            showGameMessage('math', `رائع! لقد وصلت للمستوى ${gameLevels.math}!`, true);
        } else {
            showGameMessage('math', 'إجابة صحيحة! 🎯', true);
        }
        document.getElementById('mathScore').textContent = gameScores.math;
        updateTotalScore();
        setTimeout(generateMathQuestion, 1000);
    } else {
        gameData.mathTimer = Math.max(0, gameData.mathTimer - 3);
        document.getElementById('mathTimer').textContent = gameData.mathTimer;
        showGameMessage('math', 'إجابة خاطئة! حاول مرة أخرى! 🤔', false);
    }
}

       // ===================================
//  3. Color Game (Progressive Difficulty)
// ===================================
function startColorGame() {
    gameScores.color = 0;
    gameLevels.color = 1;
    document.getElementById('colorScore').textContent = 0;
    document.getElementById('colorLevel').textContent = 1;
    generateColorQuestion();
}

function generateColorQuestion() {
    const level = gameLevels.color;
    const colors = [
        {name: 'أحمر', color: '#ff0000'}, {name: 'أزرق', color: '#0000ff'}, {name: 'أخضر', color: '#00ff00'},
        {name: 'أصفر', color: '#ffff00'}, {name: 'بنفسجي', color: '#800080'}, {name: 'برتقالي', color: '#ffa500'},
        {name: 'وردي', color: '#ffc0cb'}, {name: 'بني', color: '#a52a2a'}, {name: 'أسود', color: '#000000'}
    ];

    const numOptions = Math.min(3 + Math.floor(level / 2), 6);
    const availableColors = colors.slice(0, Math.min(5 + level, colors.length));

    const targetColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    const wrongOptions = availableColors.filter(c => c.name !== targetColor.name).sort(() => 0.5 - Math.random()).slice(0, numOptions - 1);
    const allOptions = [targetColor, ...wrongOptions].sort(() => 0.5 - Math.random());

    const gameArea = document.getElementById('colorGameArea');
    gameArea.innerHTML = `
        <div style="font-size: 2rem; margin: 20px; color: ${targetColor.color}; text-shadow: 1px 1px 2px #fff;">اختر اسم هذا اللون</div>
        <div style="display: flex; gap: 15px; flex-wrap: wrap; justify-content: center;">
            ${allOptions.map(opt => `<button onclick="checkColorAnswer('${opt.name}', '${targetColor.name}')" class="math-option">${opt.name}</button>`).join('')}
        </div>`;
}

function checkColorAnswer(selected, correct) {
    if (selected === correct) {
        gameScores.color += 10;
        gameLevels.color++;
        showGameMessage('color', 'ممتاز! لون صحيح! 🌈', true);
        document.getElementById('colorScore').textContent = gameScores.color;
        document.getElementById('colorLevel').textContent = gameLevels.color;
        updateTotalScore();
        setTimeout(generateColorQuestion, 1500);
    } else {
        showGameMessage('color', 'حاول مرة أخرى! 🎨', false);
    }
}
       // ===================================
//  4. Pattern Game (Progressive Difficulty)
// ===================================
function startPatternGame() {
    gameScores.pattern = 0;
    gameLevels.pattern = 1;
    document.getElementById('patternScore').textContent = 0;
    document.getElementById('patternLevel').textContent = 1;
    generatePatternQuestion();
}

function generatePatternQuestion() {
    const level = gameLevels.pattern;
    const shapes = ['🔵', '🔴', '🟢', '🟡', '🟣', '🟠'];
    const patternTypes = [
        (i, p) => shapes[i % p], // ABAB
        (i, p) => shapes[Math.floor(i / 2) % p], // AABB
        (i, p) => shapes[i % (p+1) > p-1 ? 0 : i % (p+1)] // ABC ABC
    ];

    const patternLength = 3 + Math.floor(level / 2);
    const numPatternElements = 2 + Math.floor(level / 3);
    const patternFunc = patternTypes[Math.min(Math.floor((level-1)/4), patternTypes.length-1)];

    const pattern = [];
    for (let i = 0; i < patternLength; i++) {
        pattern.push(patternFunc(i, numPatternElements));
    }

    const nextShape = patternFunc(patternLength, numPatternElements);
    const numOptions = 3 + Math.floor(level / 4);
    const wrongOptions = shapes.filter(s => s !== nextShape).sort(() => 0.5 - Math.random()).slice(0, numOptions - 1);
    const allOptions = [nextShape, ...wrongOptions].sort(() => 0.5 - Math.random());

    const gameArea = document.getElementById('patternGameArea');
    gameArea.innerHTML = `
        <div style="font-size: 1.5rem; margin: 20px; color: var(--coffee);">أكمل النمط التالي:</div>
        <div style="font-size: 3rem; margin: 20px; padding: 20px; background: var(--cream); border-radius: 20px;">${pattern.join(' ')} ❓</div>
        <div style="display: flex; gap: 15px; justify-content: center;">
            ${allOptions.map(opt => `<button onclick="checkPatternAnswer('${opt}', '${nextShape}')" style="font-size: 3rem; padding: 15px;" class="shape-btn">${opt}</button>`).join('')}
        </div>`;
}

function checkPatternAnswer(selected, correct) {
    if (selected === correct) {
        gameScores.pattern += 15;
        gameLevels.pattern++;
        showGameMessage('pattern', 'رائع! نمط صحيح! 🎯', true);
        document.getElementById('patternScore').textContent = gameScores.pattern;
        document.getElementById('patternLevel').textContent = gameLevels.pattern;
        updateTotalScore();
        setTimeout(generatePatternQuestion, 1500);
    } else {
        showGameMessage('pattern', 'فكر مرة أخرى في النمط! 🤔', false);
    }
}



// ===================================
//  5. Animal Game (Progressive Difficulty)
// ===================================
function startAnimalGame() {
    gameScores.animal = 0;
    gameLevels.animal = 1;
    document.getElementById('animalScore').textContent = 0;
    document.getElementById('animalLevel').textContent = 1;
    generateAnimalQuestion();
}

function generateAnimalQuestion() {
    const level = gameLevels.animal;
    const animals = [
        { name: 'قطة', emoji: '🐱' }, { name: 'كلب', emoji: '🐶' }, { name: 'أرنب', emoji: '🐰' },
        { name: 'أسد', emoji: '🦁' }, { name: 'فيل', emoji: '🐘' }, { name: 'بقرة', emoji: '🐮' },
        { name: 'حصان', emoji: '🐴' }, { name: 'خروف', emoji: '🐑' }, { name: 'دجاجة', emoji: '🐔' }
    ];

    const numOptions = Math.min(3 + Math.floor(level / 2), 6);
    const availableAnimals = animals.slice(0, Math.min(4 + level, animals.length));

    const correctAnimal = availableAnimals[Math.floor(Math.random() * availableAnimals.length)];
    const wrongOptions = availableAnimals.filter(a => a.name !== correctAnimal.name).sort(() => 0.5 - Math.random()).slice(0, numOptions - 1);
    const allOptions = [correctAnimal, ...wrongOptions].sort(() => 0.5 - Math.random());

    const gameArea = document.getElementById('animalGameArea');
    gameArea.innerHTML = `
        <div class="animal-display">${correctAnimal.emoji}</div>
        <div class="animal-options" style="grid-template-columns: repeat(${Math.min(numOptions, 3)}, 1fr);">
            ${allOptions.map(opt => `<button class="animal-btn" onclick="checkAnimalAnswer('${opt.name}', '${correctAnimal.name}')">${opt.name}</button>`).join('')}
        </div>`;
}

function checkAnimalAnswer(selected, correct) {
    if (selected === correct) {
        gameScores.animal += 10;
        gameLevels.animal++;
        document.getElementById('animalScore').textContent = gameScores.animal;
        document.getElementById('animalLevel').textContent = gameLevels.animal;
        updateTotalScore();
        showGameMessage('animal', 'إجابة صحيحة! 🐾', true);
        setTimeout(generateAnimalQuestion, 1500);
    } else {
        showGameMessage('animal', 'حاول مرة أخرى! 🤔', false);
    }
}


// ===================================
//  6. Sound Game (Progressive Difficulty)
// ===================================
function startSoundGame() {
    gameScores.sound = 0;
    gameLevels.sound = 1;
    document.getElementById('soundScore').textContent = 0;
    document.getElementById('soundLevel').textContent = 1;
    generateSoundQuestion();
}

function generateSoundQuestion() {
    const level = gameLevels.sound;
    const sounds = [
        { name: 'قطة', sound: 'مواء', emoji: '🐱' }, { name: 'كلب', sound: 'نباح', emoji: '🐶' },
        { name: 'بقرة', sound: 'خوار', emoji: '🐮' }, { name: 'أسد', sound: 'زئير', emoji: '🦁' },
        { name: 'ديك', sound: 'صياح', emoji: '🐔' }, { name: 'خروف', sound: 'ثغاء', emoji: '🐑' }
    ];

    const numOptions = Math.min(3 + Math.floor(level / 2), 5);
    const availableSounds = sounds.slice(0, Math.min(3 + level, sounds.length));

    const correctSound = availableSounds[Math.floor(Math.random() * availableSounds.length)];
    const wrongOptions = availableSounds.filter(s => s.name !== correctSound.name).sort(() => 0.5 - Math.random()).slice(0, numOptions - 1);
    const allOptions = [correctSound, ...wrongOptions].sort(() => 0.5 - Math.random());

    const gameArea = document.getElementById('soundGameArea');
    gameArea.innerHTML = `
        <div class="sound-display" onclick="playSound('${correctSound.sound}')" style="cursor: pointer;">🔊</div>
        <p style="color: var(--text-light);">اضغط لسماع الصوت واختر الحيوان الصحيح</p>
        <div class="sound-options" style="grid-template-columns: repeat(${Math.min(numOptions, 3)}, 1fr);">
            ${allOptions.map(opt => `<button class="sound-btn" onclick="checkSoundAnswer('${opt.name}', '${correctSound.name}')">${opt.emoji} ${opt.name}</button>`).join('')}
        </div>`;
}

function playSound(soundText) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(soundText);
        utterance.lang = 'ar-SA';
        window.speechSynthesis.speak(utterance);
    } else {
        alert('متصفحك لا يدعم نطق الأصوات.');
    }
}

function checkSoundAnswer(selected, correct) {
    if (selected === correct) {
        gameScores.sound += 10;
        gameLevels.sound++;
        document.getElementById('soundScore').textContent = gameScores.sound;
        document.getElementById('soundLevel').textContent = gameLevels.sound;
        updateTotalScore();
        showGameMessage('sound', 'صحيح! هذا هو الصوت المناسب! 🔊', true);
        setTimeout(generateSoundQuestion, 1500);
    } else {
        showGameMessage('sound', 'إجابة خاطئة، حاول مجدداً!', false);
    }
}
// ===================================
//  7. Puzzle Game (Progressive Difficulty)
// ===================================
function startPuzzleGame() {
    gameScores.puzzle = 0;
    gameLevels.puzzle = 1;
    document.getElementById('puzzleScore').textContent = 0;
    startPuzzleLevel();
}

function startPuzzleLevel() {
    const level = gameLevels.puzzle;
    const size = level > 4 ? 4 : 3;
    const totalTiles = size * size;

    gameData.puzzleSize = size;
    gameData.puzzleMoves = 0;
    gameData.puzzleBoard = Array.from({length: totalTiles}, (_, i) => (i + 1) % totalTiles);

    for (let i = 0; i < totalTiles * 10; i++) {
        const emptyIndex = gameData.puzzleBoard.indexOf(0);
        const possibleMoves = getPossibleMoves(emptyIndex);
        const randomMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
        swapTiles(emptyIndex, randomMove);
    }

    document.getElementById('puzzleMoves').textContent = 0;
    showGameMessage('puzzle', `المستوى ${level}! رتب الأرقام.`, true);
    renderPuzzle();
}

function getPossibleMoves(emptyIndex) {
    const moves = [];
    const size = gameData.puzzleSize;
    const row = Math.floor(emptyIndex / size);
    const col = emptyIndex % size;

    if (row > 0) moves.push(emptyIndex - size);
    if (row < size - 1) moves.push(emptyIndex + size);
    if (col > 0) moves.push(emptyIndex - 1);
    if (col < size - 1) moves.push(emptyIndex + 1);

    return moves;
}

function swapTiles(index1, index2) {
    [gameData.puzzleBoard[index1], gameData.puzzleBoard[index2]] = [gameData.puzzleBoard[index2], gameData.puzzleBoard[index1]];
}

function renderPuzzle() {
    const size = gameData.puzzleSize;
    const gameArea = document.getElementById('puzzleGameArea');
    const pieceSize = size === 4 ? 70 : 90;
    gameArea.innerHTML = `
        <div class="puzzle-grid" style="grid-template-columns: repeat(${size}, ${pieceSize}px); grid-template-rows: repeat(${size}, ${pieceSize}px);">
            ${gameData.puzzleBoard.map((num, index) => `
                <div onclick="moveTile(${index})" class="puzzle-piece ${num === 0 ? 'empty' : ''}">
                    ${num === 0 ? '' : num}
                </div>
            `).join('')}
        </div>`;
}

function moveTile(clickedIndex) {
    const emptyIndex = gameData.puzzleBoard.indexOf(0);
    const possibleMoves = getPossibleMoves(emptyIndex);

    if (possibleMoves.includes(clickedIndex)) {
        swapTiles(emptyIndex, clickedIndex);
        gameData.puzzleMoves++;
        document.getElementById('puzzleMoves').textContent = gameData.puzzleMoves;
        renderPuzzle();

        if (isPuzzleSolved()) {
            gameScores.puzzle += Math.max(100 - gameData.puzzleMoves, 20) * gameData.puzzleSize;
            gameLevels.puzzle++;
            showGameMessage('puzzle', `🏆 مبروك! انتقل للمستوى التالي!`, true);
            document.getElementById('puzzleScore').textContent = gameScores.puzzle;
            updateTotalScore();
            setTimeout(startPuzzleLevel, 2000);
        }
    }
}

function isPuzzleSolved() {
    const size = gameData.puzzleSize;
    for (let i = 0; i < size * size - 1; i++) {
        if (gameData.puzzleBoard[i] !== i + 1) return false;
    }
    return true;
}


// ===================================
//  8. Shape Game (Progressive Difficulty)
// ===================================
function startShapeGame() {
    gameScores.shape = 0;
    gameLevels.shape = 1;
    document.getElementById('shapeScore').textContent = 0;
    document.getElementById('shapeLevel').textContent = 1;
    generateShapeQuestion();
}

function generateShapeQuestion() {
    const level = gameLevels.shape;
    const shapes = [
        { name: 'دائرة', emoji: '🔵' }, { name: 'مثلث', emoji: '🔺' }, { name: 'مربع', emoji: '🟪' },
        { name: 'نجمة', emoji: '⭐' }, { name: 'قلب', emoji: '❤️' }, { name: 'معين', emoji: '♦️' },
        { name: 'سداسي', emoji: 'hexagon' }
    ];

    const numOptions = Math.min(3 + Math.floor(level / 2), 5);
    const availableShapes = shapes.slice(0, Math.min(3 + level, shapes.length));

    const correctShape = availableShapes[Math.floor(Math.random() * availableShapes.length)];
    const wrongOptions = availableShapes.filter(s => s.name !== correctShape.name).sort(() => 0.5 - Math.random()).slice(0, numOptions - 1);
    const allOptions = [correctShape, ...wrongOptions].sort(() => 0.5 - Math.random());

    let shapeDisplay;
    if (correctShape.name === 'سداسي') {
        shapeDisplay = `<svg viewbox="0 0 100 100" width="80" height="80"><polygon points="50 5, 95 25, 95 75, 50 95, 5 75, 5 25" fill="var(--soft-purple)"/></svg>`;
    } else {
        shapeDisplay = correctShape.emoji;
    }

    const gameArea = document.getElementById('shapeGameArea');
    gameArea.innerHTML = `
        <div class="shape-display">${shapeDisplay}</div>
        <div class="shape-options" style="grid-template-columns: repeat(${Math.min(numOptions, 3)}, 1fr);">
            ${allOptions.map(opt => `<button class="shape-btn" onclick="checkShapeAnswer('${opt.name}', '${correctShape.name}')" style="font-size: 1.2rem; font-weight: bold;">${opt.name}</button>`).join('')}
        </div>`;
}

function checkShapeAnswer(selected, correct) {
    if (selected === correct) {
        gameScores.shape += 10;
        gameLevels.shape++;
        document.getElementById('shapeScore').textContent = gameScores.shape;
        document.getElementById('shapeLevel').textContent = gameLevels.shape;
        updateTotalScore();
        showGameMessage('shape', 'أحسنت! شكل صحيح! 🔺', true);
        setTimeout(generateShapeQuestion, 1500);
    } else {
        showGameMessage('shape', 'هذا ليس الشكل الصحيح، حاول مرة أخرى!', false);
    }
}
        // Drawing Game Functions
        let drawingCanvas, drawingCtx;
        let isDrawing = false;
        let currentColor = '#000000';
        let currentBrushSize = 3;

        function initializeDrawing() {
            drawingCanvas = document.getElementById('drawingCanvas');
            drawingCtx = drawingCanvas.getContext('2d');
            
            // Mouse events
            drawingCanvas.addEventListener('mousedown', startDrawing);
            drawingCanvas.addEventListener('mousemove', draw);
            drawingCanvas.addEventListener('mouseup', stopDrawing);
            drawingCanvas.addEventListener('mouseout', stopDrawing);
            
            // Touch events
            drawingCanvas.addEventListener('touchstart', handleTouch);
            drawingCanvas.addEventListener('touchmove', handleTouch);
            drawingCanvas.addEventListener('touchend', stopDrawing);
        }








// ===================================
//  9. Word Game (Progressive Difficulty)
// ===================================
function startWordGame() {
    gameScores.word = 0;
    gameLevels.word = 1;
    document.getElementById('wordScore').textContent = 0;
    document.getElementById('wordLevel').textContent = 1;
    generateWordQuestion();
}

function generateWordQuestion() {
    const level = gameLevels.word;
    const wordLists = [
        ['قط', 'أب', 'أم'],
        ['تفاح', 'موز', 'بيت'],
        ['شمس', 'قمر', 'سماء'],
        ['سيارة', 'مدرسة', 'حديقة'],
        ['كمبيوتر', 'برمجة', 'مستقبل']
    ];
    const wordList = wordLists[Math.min(Math.floor((level - 1) / 2), wordLists.length - 1)];
    const correctWord = wordList[Math.floor(Math.random() * wordList.length)];

    gameData.currentWord = correctWord;
    gameData.guessedWord = Array(correctWord.length).fill('_');

    const alphabet = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
    const numLetters = 10 + Math.floor(level / 2);
    const letterOptions = [...new Set([...correctWord.split(''), ...alphabet.sort(() => 0.5 - Math.random()).slice(0, numLetters)])].sort(() => 0.5 - Math.random());

    const gameArea = document.getElementById('wordGameArea');
    gameArea.innerHTML = `
        <div class="word-display">${gameData.guessedWord.join(' ')}</div>
        <div class="letter-options">
            ${letterOptions.map(letter => `<button class="letter-btn" id="letter-${letter}" onclick="checkWordLetter('${letter}')">${letter}</button>`).join('')}
        </div>`;
}

function checkWordLetter(letter) {
    const button = document.getElementById(`letter-${letter}`);
    if (button) {
        button.classList.add('used');
        button.disabled = true;
    }

    let correctGuess = false;
    for (let i = 0; i < gameData.currentWord.length; i++) {
        if (gameData.currentWord[i] === letter) {
            gameData.guessedWord[i] = letter;
            correctGuess = true;
        }
    }

    document.querySelector('#wordGameArea .word-display').textContent = gameData.guessedWord.join(' ');

    if (correctGuess) {
        gameScores.word += 5;
        showGameMessage('word', 'حرف صحيح!', true);
    } else {
        showGameMessage('word', 'حرف خاطئ!', false);
    }

    if (!gameData.guessedWord.includes('_')) {
        gameScores.word += 20;
        gameLevels.word++;
        document.getElementById('wordScore').textContent = gameScores.word;
        document.getElementById('wordLevel').textContent = gameLevels.word;
        updateTotalScore();
        showGameMessage('word', `أحسنت! لقد كونت الكلمة: ${gameData.currentWord}`, true);
        setTimeout(generateWordQuestion, 2000);
    } else {
        document.getElementById('wordScore').textContent = gameScores.word;
        updateTotalScore();
    }
}

        function handleTouch(e) {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = drawingCanvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            
            if (e.type === 'touchstart') {
                startDrawing({offsetX: x, offsetY: y});
            } else if (e.type === 'touchmove') {
                draw({offsetX: x, offsetY: y});
            }
        }

        function startDrawing(e) {
            isDrawing = true;
            drawingCtx.beginPath();
            drawingCtx.moveTo(e.offsetX, e.offsetY);
        }

        function draw(e) {
            if (!isDrawing) return;
            
            drawingCtx.lineWidth = currentBrushSize;
            drawingCtx.lineCap = 'round';
            drawingCtx.strokeStyle = currentColor;
            
            drawingCtx.lineTo(e.offsetX, e.offsetY);
            drawingCtx.stroke();
            drawingCtx.beginPath();
            drawingCtx.moveTo(e.offsetX, e.offsetY);
        }

        function stopDrawing() {
            if (isDrawing) {
                isDrawing = false;
                gameScores.drawing += 1;
                document.getElementById('drawingScore').textContent = gameScores.drawing;
                updateTotalScore();
                
                const drawingCount = parseInt(document.getElementById('drawingCount').textContent) + 1;
                document.getElementById('drawingCount').textContent = drawingCount;
                
                if (drawingCount % 10 === 0) {
                    showGameMessage('drawing', `رائع! لقد رسمت ${drawingCount} رسمة! 🎨`, true);
                }
            }
        }

        function setDrawColor(color) {
            currentColor = color;
            document.querySelectorAll('.color-picker').forEach(picker => {
                picker.style.border = '3px solid var(--medium-brown)';
            });
            event.target.style.border = '4px solid var(--coffee)';
        }

        function setBrushSize(size) {
            currentBrushSize = size;
            document.querySelectorAll('.brush-size').forEach(btn => {
                btn.classList.remove('active');
                btn.style.background = 'var(--cream)';
                btn.style.color = 'var(--text-dark)';
            });
            event.target.classList.add('active');
            event.target.style.background = 'var(--medium-brown)';
            event.target.style.color = 'white';
        }

        function clearCanvas() {
            drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
            showGameMessage('drawing', 'تم مسح اللوحة! ابدأ رسمة جديدة! ✨', true);
        }

        // Initialize drawing when page loads
        window.addEventListener('load', function() {
            // Small delay to ensure canvas is rendered
            setTimeout(initializeDrawing, 100);
        });

        // Initialize the app
        updateTotalScore();