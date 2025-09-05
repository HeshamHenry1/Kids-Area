// Enhanced Navigation & Game Logic
let currentPage = 'home';
let gameScores = {
    memory: 0,
    math: 0,
    color: 0,
    pattern: 0,
    animal: 0,
    sound: 0
};
let totalScore = 0;
let gameData = {};
let gameTimers = {};

// *** دالة بسيطة لإخفاء أو إظهار الهيدر بالكامل ***
function toggleHeader(show) {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        navbar.style.display = show ? 'flex' : 'none';
    }
}

// Navigation
function showPage(pageName) {
    // إخفاء كل الصفحات
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // إظهار الصفحة المحددة
    document.getElementById(pageName + 'Page').classList.add('active');

    // تحديث حالة النشاط في التنقل
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    if (event && event.currentTarget) {
        const activeLink = document.querySelector(`.nav-link[onclick*="'${pageName}'"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    currentPage = pageName;

    // إيقاف أي ألعاب قيد التشغيل
    stopAllGames();

    // *** التحكم في الهيدر بناءً على الصفحة ***
    if (pageName === 'home') {
        toggleHeader(true); // إظهار الهيدر في الصفحة الرئيسية
    } else {
        toggleHeader(false); // إخفاء الهيدر بالكامل في صفحات الألعاب
    }

    // تهيئة محتوى الصفحة المحدد
    initializePage(pageName);
}

function initializePage(pageName) {
    // تحديث عرض النقاط لكل لعبة عند فتح صفحتها
    switch(pageName) {
        case 'memory':
            document.getElementById('memoryScore').textContent = gameScores.memory;
            break;
        case 'math':
            document.getElementById('mathScore').textContent = gameScores.math;
            break;
        case 'color':
            document.getElementById('colorScore').textContent = gameScores.color;
            break;
        case 'pattern':
            document.getElementById('patternScore').textContent = gameScores.pattern;
            break;
        case 'animal':
            document.getElementById('animalScore').textContent = gameScores.animal;
            break;
        case 'sound':
            document.getElementById('soundScore').textContent = gameScores.sound;
            break;
    }
}

function stopAllGames() {
    // مسح جميع المؤقتات
    Object.keys(gameTimers).forEach(timer => {
        clearInterval(gameTimers[timer]);
    });
    gameTimers = {};
}

function updateTotalScore() {
    totalScore = Object.values(gameScores).reduce((sum, score) => sum + score, 0);
    const navScore = document.getElementById('navScore');
    if (navScore) {
        navScore.textContent = `النقاط: ${totalScore}`;
    }
    // يمكنك إضافة تحديث النقاط داخل اللعبة هنا إذا أردت
}

function showGameMessage(gameType, message, isSuccess = true) {
    const messageEl = document.getElementById(gameType + 'Message');
    if (!messageEl) return;
    messageEl.textContent = message;
    messageEl.className = `game-message ${isSuccess ? 'success' : 'error'}`;
    setTimeout(() => {
        messageEl.textContent = '';
        messageEl.className = 'game-message';
    }, 3000);
}

// Memory Game
function startMemoryGame() {
    const symbols = ['🎈', '🌟', '🎨', '🦄', '🌈', '🎭', '🎪', '🎸'];
    const cards = [...symbols, ...symbols];
    cards.sort(() => Math.random() - 0.5);

    gameData.memoryCards = cards;
    gameData.flippedCards = [];
    gameData.matchedPairs = 0;
    gameData.memoryTries = 0;

    const gameArea = document.getElementById('memoryGameArea');
    gameArea.innerHTML = `<div class="memory-grid" id="memoryGrid"></div>`;

    const grid = document.getElementById('memoryGrid');
    cards.forEach((symbol, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.index = index;
        card.dataset.symbol = symbol;
        card.textContent = '❓';
        card.addEventListener('click', flipMemoryCard);
        grid.appendChild(card);
    });

    document.getElementById('memoryTries').textContent = gameData.memoryTries;
}

function flipMemoryCard(e) {
    const card = e.target;
    if (!card || !card.classList.contains('memory-card') || card.classList.contains('flipped') || gameData.flippedCards.length >= 2) {
        return;
    }

    card.classList.add('flipped');
    card.textContent = card.dataset.symbol;
    gameData.flippedCards.push({ card, index: card.dataset.index });

    if (gameData.flippedCards.length === 2) {
        gameData.memoryTries++;
        document.getElementById('memoryTries').textContent = gameData.memoryTries;
        setTimeout(checkMemoryMatch, 1000);
    }
}

function checkMemoryMatch() {
    const [card1, card2] = gameData.flippedCards;

    if (card1.card.dataset.symbol === card2.card.dataset.symbol) {
        gameScores.memory += 10;
        gameData.matchedPairs++;
        showGameMessage('memory', 'ممتاز! تطابق رائع! 🎉', true);
        
        if (gameData.matchedPairs === 8) {
            gameScores.memory += 50;
            showGameMessage('memory', 'مبروك! لقد فزت في لعبة الذاكرة! 🏆', true);
        }
    } else {
        card1.card.classList.remove('flipped');
        card2.card.classList.remove('flipped');
        card1.card.textContent = '❓';
        card2.card.textContent = '❓';
        showGameMessage('memory', 'حاول مرة أخرى! 💪', false);
    }

    gameData.flippedCards = [];
    document.getElementById('memoryScore').textContent = gameScores.memory;
    updateTotalScore();
}

// ... (باقي دوال الألعاب الأخرى تبقى كما هي) ...

// Math Game
function startMathGame() {
    gameScores.math = 0;
    gameData.mathTimer = 60;
    gameData.mathQuestions = 0;
    
    document.getElementById('mathScore').textContent = gameScores.math;
    document.getElementById('mathTimer').textContent = gameData.mathTimer;
    
    gameTimers.mathTimer = setInterval(() => {
        gameData.mathTimer--;
        document.getElementById('mathTimer').textContent = gameData.mathTimer;
        
        if (gameData.mathTimer <= 0) {
            clearInterval(gameTimers.mathTimer);
            showGameMessage('math', `انتهى الوقت! أجبت على ${gameData.mathQuestions} سؤال`, false);
            document.getElementById('mathGameArea').innerHTML = `<button onclick="startMathGame()" class="start-btn">ابدأ من جديد</button>`;
        }
    }, 1000);
    
    generateMathQuestion();
}

function generateMathQuestion() {
    if (gameData.mathTimer <= 0) return;
    
    const num1 = Math.floor(Math.random() * 20) + 1;
    const num2 = Math.floor(Math.random() * 20) + 1;
    const operations = ['+', '-', '×'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    let answer, question;
    
    switch(operation) {
        case '+':
            answer = num1 + num2;
            question = `${num1} + ${num2} = ؟`;
            break;
        case '-':
            answer = Math.abs(num1 - num2);
            question = `${Math.max(num1, num2)} - ${Math.min(num1, num2)} = ؟`;
            break;
        case '×':
            const smallNum1 = Math.floor(Math.random() * 10) + 1;
            const smallNum2 = Math.floor(Math.random() * 10) + 1;
            answer = smallNum1 * smallNum2;
            question = `${smallNum1} × ${smallNum2} = ؟`;
            break;
    }
    
    const wrongAnswers = [];
    while (wrongAnswers.length < 3) {
        const wrong = answer + Math.floor(Math.random() * 20) - 10;
        if (wrong !== answer && wrong > 0 && !wrongAnswers.includes(wrong)) {
            wrongAnswers.push(wrong);
        }
    }
    
    const options = [answer, ...wrongAnswers];
    options.sort(() => Math.random() - 0.5);
    
    gameData.correctMathAnswer = answer;
    
    const gameArea = document.getElementById('mathGameArea');
    gameArea.innerHTML = `
        <div class="math-question">${question}</div>
        <div class="math-options">
            ${options.map(option => `<button class="math-option" onclick="checkMathAnswer(${option})">${option}</button>`).join('')}
        </div>
    `;
}

function checkMathAnswer(selectedAnswer) {
    if (selectedAnswer === gameData.correctMathAnswer) {
        gameScores.math += 10;
        gameData.mathQuestions++;
        showGameMessage('math', 'إجابة صحيحة! استمر! 🌟', true);
        setTimeout(generateMathQuestion, 800);
    } else {
        showGameMessage('math', `خطأ! الإجابة الصحيحة هي ${gameData.correctMathAnswer}`, false);
        setTimeout(generateMathQuestion, 1500);
    }
    
    document.getElementById('mathScore').textContent = gameScores.math;
    updateTotalScore();
}

// Color Game
function startColorGame() {
    gameScores.color = 0;
    gameData.colorLevel = 1;
    
    document.getElementById('colorScore').textContent = gameScores.color;
    document.getElementById('colorLevel').textContent = gameData.colorLevel;
    
    generateColorQuestion();
}

function generateColorQuestion() {
    const colors = [
        { name: 'أحمر', value: '#d63384', emoji: '🔴' },
        { name: 'أزرق', value: '#0d6efd', emoji: '🔵' },
        { name: 'أخضر', value: '#198754', emoji: '🟢' },
        { name: 'أصفر', value: '#ffc107', emoji: '🟡' },
        { name: 'بنفسجي', value: '#6f42c1', emoji: '🟣' },
        { name: 'برتقالي', value: '#fd7e14', emoji: '🟠' },
        { name: 'وردي', value: '#e91e63', emoji: '🩷' },
        { name: 'بني', value: '#795548', emoji: '🤎' }
    ];
    
    const targetColor = colors[Math.floor(Math.random() * colors.length)];
    const otherColors = colors.filter(c => c !== targetColor);
    const shuffledOthers = otherColors.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [targetColor, ...shuffledOthers].sort(() => Math.random() - 0.5);
    
    gameData.correctColor = targetColor;
    
    const gameArea = document.getElementById('colorGameArea');
    gameArea.innerHTML = `
        <h3 style="color: var(--coffee); font-size: 2rem; margin: 20px 0;">اختر اللون: ${targetColor.name}</h3>
        <div class="color-display" style="background: ${targetColor.value};"></div>
        <div class="color-options">
            ${options.map(color => `
                <button style="background: ${color.value};" onclick="checkColorAnswer('${color.name}')">
                    ${color.emoji}
                </button>
            `).join('')}
        </div>
    `;
}

function checkColorAnswer(selectedColor) {
    if (selectedColor === gameData.correctColor.name) {
        gameScores.color += 10;
        gameData.colorLevel++;
        showGameMessage('color', 'ممتاز! لون صحيح! 🎨', true);
        setTimeout(generateColorQuestion, 1000);
    } else {
        showGameMessage('color', `خطأ! اللون الصحيح هو ${gameData.correctColor.name}`, false);
        setTimeout(generateColorQuestion, 2000);
    }
    
    document.getElementById('colorScore').textContent = gameScores.color;
    document.getElementById('colorLevel').textContent = gameData.colorLevel;
    updateTotalScore();
}

// Pattern Game
function startPatternGame() {
    gameScores.pattern = 0;
    gameData.patternLevel = 1;
    
    document.getElementById('patternScore').textContent = gameScores.pattern;
    document.getElementById('patternLevel').textContent = gameData.patternLevel;
    
    generatePatternQuestion();
}

function generatePatternQuestion() {
    const shapes = ['⭐', '🔵', '🔺', '⬜', '🔶', '💜', '🟢', '🟡'];
    const colors = ['#ffcdd2', '#f8bbd9', '#e1bee7', '#d1c4e9', '#c5cae9', '#bbdefb', '#b2dfdb', '#dcedc8'];
    
    const patternLength = Math.min(4 + Math.floor(gameData.patternLevel / 3), 6);
    const pattern = [];
    
    for (let i = 0; i < patternLength; i++) {
        pattern.push({ shape: shapes[i % 2], color: colors[i % 3] });
    }
    
    const nextItem = { shape: shapes[patternLength % 2], color: colors[patternLength % 3] };
    
    const wrongOptions = [];
    while (wrongOptions.length < 3) {
        const wrongItem = {
            shape: shapes[Math.floor(Math.random() * shapes.length)],
            color: colors[Math.floor(Math.random() * colors.length)]
        };
        if (!wrongOptions.some(item => item.shape === wrongItem.shape && item.color === wrongItem.color) &&
            !(wrongItem.shape === nextItem.shape && wrongItem.color === nextItem.color)) {
            wrongOptions.push(wrongItem);
        }
    }
    
    const options = [nextItem, ...wrongOptions].sort(() => Math.random() - 0.5);
    gameData.correctPattern = nextItem;
    gameData.patternOptions = options;
    
    const gameArea = document.getElementById('patternGameArea');
    gameArea.innerHTML = `
        <h3>أكمل النمط</h3>
        <div class="pattern-display">
            ${pattern.map(item => `<div style="background: ${item.color};">${item.shape}</div>`).join('')}
            <div class="pattern-placeholder">❓</div>
        </div>
        <div class="pattern-options">
            ${options.map((item, index) => `
                <div style="background: ${item.color};" onclick="checkPatternAnswer(${index})">
                    ${item.shape}
                </div>
            `).join('')}
        </div>
    `;
}

function checkPatternAnswer(selectedIndex) {
    const selectedItem = gameData.patternOptions[selectedIndex];
    const correctItem = gameData.correctPattern;
    
    if (selectedItem.shape === correctItem.shape && selectedItem.color === correctItem.color) {
        gameScores.pattern += 15;
        gameData.patternLevel++;
        showGameMessage('pattern', 'ممتاز! النمط صحيح! 🌟', true);
        setTimeout(generatePatternQuestion, 1200);
    } else {
        showGameMessage('pattern', 'خطأ! فكر في النمط مرة أخرى', false);
        setTimeout(generatePatternQuestion, 2000);
    }
    
    document.getElementById('patternScore').textContent = gameScores.pattern;
    document.getElementById('patternLevel').textContent = gameData.patternLevel;
    updateTotalScore();
}

// Animal Game
function startAnimalGame() {
    gameScores.animal = 0;
    gameData.animalLevel = 1;
    
    document.getElementById('animalScore').textContent = gameScores.animal;
    document.getElementById('animalLevel').textContent = gameData.animalLevel;
    
    generateAnimalQuestion();
}

function generateAnimalQuestion() {
    const animals = [
        { name: 'قطة', emoji: '🐱' }, { name: 'كلب', emoji: '🐶' },
        { name: 'بقرة', emoji: '🐄' }, { name: 'خروف', emoji: '🐑' },
        { name: 'حصان', emoji: '🐴' }, { name: 'ضفدع', emoji: '🐸' },
        { name: 'خنزير', emoji: '🐷' }, { name: 'فيل', emoji: '🐘' },
        { name: 'أسد', emoji: '🦁' }, { name: 'دجاجة', emoji: '🐔' },
        { name: 'بطة', emoji: '🦆' }, { name: 'نحلة', emoji: '🐝' }
    ];
    
    const targetAnimal = animals[Math.floor(Math.random() * animals.length)];
    const otherAnimals = animals.filter(a => a !== targetAnimal);
    const shuffledOthers = otherAnimals.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [targetAnimal, ...shuffledOthers].sort(() => Math.random() - 0.5);
    
    gameData.correctAnimal = targetAnimal;
    
    const gameArea = document.getElementById('animalGameArea');
    gameArea.innerHTML = `
        <h3>ما اسم هذا الحيوان؟</h3>
        <div class="animal-display">${targetAnimal.emoji}</div>
        <div class="animal-options">
            ${options.map(animal => `<button class="animal-btn" onclick="checkAnimalAnswer('${animal.name}')">${animal.name}</button>`).join('')}
        </div>
    `;
}

function checkAnimalAnswer(selectedAnimal) {
    if (selectedAnimal === gameData.correctAnimal.name) {
        gameScores.animal += 10;
        gameData.animalLevel++;
        showGameMessage('animal', `ممتاز! إنه ${gameData.correctAnimal.name}! 🎉`, true);
        setTimeout(generateAnimalQuestion, 1500);
    } else {
        showGameMessage('animal', `خطأ! هذا ${gameData.correctAnimal.name}`, false);
        setTimeout(generateAnimalQuestion, 2000);
    }
    
    document.getElementById('animalScore').textContent = gameScores.animal;
    document.getElementById('animalLevel').textContent = gameData.animalLevel;
    updateTotalScore();
}

// Sound Game
function startSoundGame() {
    gameScores.sound = 0;
    gameData.soundLevel = 1;
    
    document.getElementById('soundScore').textContent = gameScores.sound;
    document.getElementById('soundLevel').textContent = gameData.soundLevel;
    
    generateSoundQuestion();
}

function generateSoundQuestion() {
    const animals = [
        { name: 'قطة', emoji: '🐱', sound: 'مياو مياو' },
        { name: 'كلب', emoji: '🐶', sound: 'هاف هاف' },
        { name: 'بقرة', emoji: '🐄', sound: 'مووووو' },
        { name: 'خروف', emoji: '🐑', sound: 'مي مي مي' },
        { name: 'حصان', emoji: '🐴', sound: 'حي حي حي' },
        { name: 'ضفدع', emoji: '🐸', sound: 'نق نق نق' },
        { name: 'ديك', emoji: '🐓', sound: 'كو كي كو' },
        { name: 'أسد', emoji: '🦁', sound: 'زئييييير' },
        { name: 'بطة', emoji: '🦆', sound: 'كواك كواك' },
        { name: 'ذئب', emoji: '🐺', sound: 'عوووووو' }
    ];
    
    const targetAnimal = animals[Math.floor(Math.random() * animals.length)];
    const otherAnimals = animals.filter(a => a !== targetAnimal);
    const shuffledOthers = otherAnimals.sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [targetAnimal, ...shuffledOthers].sort(() => Math.random() - 0.5);
    
    gameData.correctSoundAnimal = targetAnimal;
    gameData.currentSound = targetAnimal.sound;
    
    const gameArea = document.getElementById('soundGameArea');
    gameArea.innerHTML = `
        <h3>اضغط لسماع الصوت</h3>
        <button class="sound-control" onclick="playAnimalSound()">🔊</button>
        <div id="soundDisplay"></div>
        <h4>أي حيوان يصدر هذا الصوت؟</h4>
        <div class="sound-options">
            ${options.map(animal => `<button class="animal-btn" onclick="checkSoundAnswer('${animal.name}')">${animal.emoji} ${animal.name}</button>`).join('')}
        </div>
    `;
}

function playAnimalSound() {
    const soundDisplay = document.getElementById('soundDisplay');
    soundDisplay.textContent = gameData.currentSound;
}

function checkSoundAnswer(selectedAnimal) {
    if (selectedAnimal === gameData.correctSoundAnimal.name) {
        gameScores.sound += 15;
        gameData.soundLevel++;
        showGameMessage('sound', `ممتاز! صوت ${gameData.correctSoundAnimal.name} صحيح! 🔊`, true);
        setTimeout(generateSoundQuestion, 1500);
    } else {
        showGameMessage('sound', `خطأ! هذا صوت ${gameData.correctSoundAnimal.name}`, false);
        setTimeout(generateSoundQuestion, 2000);
    }
    
    document.getElementById('soundScore').textContent = gameScores.sound;
    document.getElementById('soundLevel').textContent = gameData.soundLevel;
    updateTotalScore();
}


// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎮 موقع ألعاب الأطفال جاهز!');
    
    // Set initial active nav link
    const homeLink = document.querySelector('a[onclick*="home"]');
    if (homeLink) {
        homeLink.classList.add('active');
    }
    
    // Update scores on page load
    updateTotalScore();
});
