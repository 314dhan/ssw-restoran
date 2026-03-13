let vocabularyData = null;
let currentFlashcards = [];
let currentFlashcardIndex = 0;
let quizQuestions = [];
let currentQuizIndex = 0;
let quizScore = 0;

// DOM Elements
const views = {
    home: document.getElementById('view-home'),
    flashcards: document.getElementById('view-flashcards'),
    quiz: document.getElementById('view-quiz')
};

const navButtons = {
    home: document.getElementById('nav-home'),
    flashcards: document.getElementById('nav-flashcards'),
    quiz: document.getElementById('nav-quiz')
};

// Initialize App
async function init() {
    try {
        const response = await fetch('ssw-kotoba.json');
        vocabularyData = await response.json();
        
        setupCategoryList();
        setupDropdowns();
        setupEventListeners();
    } catch (error) {
        console.error('Error loading vocabulary data:', error);
    }
}

// Navigation
function switchView(viewName) {
    Object.keys(views).forEach(key => {
        if (key === viewName) {
            views[key].classList.remove('hidden');
            navButtons[key].classList.add('active');
        } else {
            views[key].classList.add('hidden');
            navButtons[key].classList.remove('active');
        }
    });

    if (viewName === 'flashcards') {
        startFlashcards();
    }
}

// Home View Logic
function setupCategoryList() {
    const list = document.getElementById('category-list');
    list.innerHTML = '';
    
    vocabularyData.categories.forEach(cat => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <h3>${cat.name}</h3>
            <p>${cat.description}</p>
            <p><strong>${cat.vocabularies.length} words</strong></p>
        `;
        card.onclick = () => {
            document.getElementById('flashcard-category').value = cat.id;
            switchView('flashcards');
        };
        list.appendChild(card);
    });
}

function setupDropdowns() {
    const fcSelect = document.getElementById('flashcard-category');
    const quizSelect = document.getElementById('quiz-category');
    const quizCountInput = document.getElementById('quiz-question-count');
    const quizMaxHint = document.getElementById('quiz-max-hint');
    
    // Set initial max
    const totalVocab = vocabularyData.categories.reduce((acc, cat) => acc + cat.vocabularies.length, 0);
    quizCountInput.max = totalVocab;
    quizCountInput.value = Math.min(10, totalVocab);
    quizMaxHint.textContent = `(Max: ${totalVocab})`;

    vocabularyData.categories.forEach(cat => {
        const opt1 = document.createElement('option');
        opt1.value = cat.id;
        opt1.textContent = cat.name;
        fcSelect.appendChild(opt1);
        
        const opt2 = document.createElement('option');
        opt2.value = cat.id;
        opt2.textContent = cat.name;
        quizSelect.appendChild(opt2);
    });

    quizSelect.onchange = (e) => {
        const catId = e.target.value;
        let count = 0;
        if (catId === 'all') {
            count = totalVocab;
        } else {
            const selectedCat = vocabularyData.categories.find(c => c.id == catId);
            count = selectedCat ? selectedCat.vocabularies.length : 0;
        }
        quizCountInput.max = count;
        quizMaxHint.textContent = `(Max: ${count})`;
        if (parseInt(quizCountInput.value) > count) {
            quizCountInput.value = count;
        }
    };
}

// Search Logic
const searchBar = document.getElementById('search-bar');
const searchResults = document.getElementById('search-results');
const categoryGrid = document.getElementById('category-list');

searchBar.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase().trim();
    
    if (term.length < 2) {
        categoryGrid.classList.remove('hidden');
        searchResults.classList.add('hidden');
        return;
    }

    categoryGrid.classList.add('hidden');
    searchResults.classList.remove('hidden');
    
    const matches = [];
    vocabularyData.categories.forEach(cat => {
        cat.vocabularies.forEach(v => {
            if (v.japanese.includes(term) || 
                v.romaji.toLowerCase().includes(term) || 
                v.indonesian.toLowerCase().includes(term)) {
                matches.push({...v, categoryName: cat.name});
            }
        });
    });

    renderSearchResults(matches);
});

function renderSearchResults(matches) {
    searchResults.innerHTML = '';
    
    if (matches.length === 0) {
        searchResults.innerHTML = '<p style="text-align:center; padding: 2rem;">No results found.</p>';
        return;
    }

    const grid = document.createElement('div');
    grid.className = 'category-grid'; // Reuse the grid styling
    
    matches.forEach(m => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <span style="font-size: 0.8rem; color: #999;">${m.categoryName}</span>
            <h3 style="font-size: 1.5rem;">${m.japanese}</h3>
            <p><strong>${m.romaji}</strong></p>
            <p>${m.indonesian}</p>
        `;
        card.onclick = () => {
            // Find category and word index
            const cat = vocabularyData.categories.find(c => c.name === m.categoryName);
            const wordIdx = cat.vocabularies.findIndex(v => v.japanese === m.japanese);
            
            document.getElementById('flashcard-category').value = cat.id;
            startFlashcards();
            currentFlashcardIndex = wordIdx; // This is a bit tricky since startFlashcards shuffles
            // Let's adjust startFlashcards to take an optional parameter or not shuffle if we want to go to a specific card
            
            // For simplicity, let's just start the flashcards for that category
            switchView('flashcards');
        };
        grid.appendChild(card);
    });
    
    searchResults.appendChild(grid);
}

// Flashcard Logic
function startFlashcards() {
    const categoryId = document.getElementById('flashcard-category').value;
    if (categoryId === 'all') {
        currentFlashcards = vocabularyData.categories.flatMap(c => c.vocabularies);
    } else {
        currentFlashcards = vocabularyData.categories.find(c => c.id == categoryId).vocabularies;
    }
    
    // Shuffle flashcards
    currentFlashcards = [...currentFlashcards].sort(() => Math.random() - 0.5);
    currentFlashcardIndex = 0;
    updateFlashcard();
}

function updateFlashcard() {
    const card = currentFlashcards[currentFlashcardIndex];
    document.getElementById('flashcard').classList.remove('flipped');
    
    document.getElementById('fc-front-jp').textContent = card.japanese;
    document.getElementById('fc-front-rm').textContent = card.romaji;
    document.getElementById('fc-back-id').textContent = card.indonesian;
    document.getElementById('fc-example-jp').textContent = card.example;
    document.getElementById('fc-example-id').textContent = card.example_translation;
    
    document.getElementById('current-card-index').textContent = currentFlashcardIndex + 1;
    document.getElementById('total-cards').textContent = currentFlashcards.length;
}

// Quiz Logic
function startQuiz() {
    const categoryId = document.getElementById('quiz-category').value;
    const requestedCount = parseInt(document.getElementById('quiz-question-count').value) || 10;
    
    let pool = [];
    if (categoryId === 'all') {
        pool = vocabularyData.categories.flatMap(c => c.vocabularies);
    } else {
        pool = vocabularyData.categories.find(c => c.id == categoryId).vocabularies;
    }
    
    if (pool.length < 4) {
        alert("Not enough vocabulary in this category for a quiz.");
        return;
    }

    // Limit the count to the pool size
    const finalCount = Math.min(requestedCount, pool.length);
    quizQuestions = [...pool].sort(() => Math.random() - 0.5).slice(0, finalCount);
    currentQuizIndex = 0;
    quizScore = 0;
    
    document.getElementById('quiz-setup').classList.add('hidden');
    document.getElementById('quiz-results').classList.add('hidden');
    document.getElementById('quiz-game').classList.remove('hidden');
    
    showQuestion();
}

function showQuestion() {
    const question = quizQuestions[currentQuizIndex];
    const allVocab = vocabularyData.categories.flatMap(c => c.vocabularies);
    
    // Generate options
    let options = [question.indonesian];
    while (options.length < 4) {
        const randomVocab = allVocab[Math.floor(Math.random() * allVocab.length)].indonesian;
        if (!options.includes(randomVocab)) {
            options.push(randomVocab);
        }
    }
    options = options.sort(() => Math.random() - 0.5);
    
    document.getElementById('quiz-progress').textContent = `Question ${currentQuizIndex + 1}/${quizQuestions.length}`;
    document.getElementById('quiz-score').textContent = `Score: ${quizScore}`;
    document.getElementById('quiz-question-text').textContent = question.japanese;
    
    const optionsGrid = document.getElementById('quiz-options');
    optionsGrid.innerHTML = '';
    
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(opt, btn);
        optionsGrid.appendChild(btn);
    });
    
    document.getElementById('quiz-feedback').classList.add('hidden');
    document.getElementById('quiz-next-btn').classList.add('hidden');
}

function checkAnswer(selected, btn) {
    const question = quizQuestions[currentQuizIndex];
    const optionsGrid = document.getElementById('quiz-options');
    const btns = optionsGrid.querySelectorAll('.option-btn');
    
    btns.forEach(b => b.disabled = true);
    
    const feedback = document.getElementById('quiz-feedback');
    feedback.classList.remove('hidden');
    
    if (selected === question.indonesian) {
        btn.classList.add('correct');
        quizScore++;
        feedback.textContent = "Correct! " + question.romaji;
        feedback.style.color = "green";
    } else {
        btn.classList.add('wrong');
        btns.forEach(b => {
            if (b.textContent === question.indonesian) b.classList.add('correct');
        });
        feedback.textContent = `Wrong. Correct answer: ${question.indonesian}`;
        feedback.style.color = "red";
    }
    
    document.getElementById('quiz-next-btn').classList.remove('hidden');
}

// Event Listeners
function setupEventListeners() {
    navButtons.home.onclick = () => switchView('home');
    navButtons.flashcards.onclick = () => switchView('flashcards');
    navButtons.quiz.onclick = () => switchView('quiz');
    
    document.getElementById('flashcard').onclick = () => {
        document.getElementById('flashcard').classList.toggle('flipped');
    };
    
    document.getElementById('flip-btn').onclick = () => {
        document.getElementById('flashcard').classList.toggle('flipped');
    };
    
    document.getElementById('prev-btn').onclick = () => {
        if (currentFlashcardIndex > 0) {
            currentFlashcardIndex--;
            updateFlashcard();
        }
    };
    
    document.getElementById('next-btn').onclick = () => {
        if (currentFlashcardIndex < currentFlashcards.length - 1) {
            currentFlashcardIndex++;
            updateFlashcard();
        }
    };
    
    document.getElementById('flashcard-category').onchange = () => startFlashcards();
    
    document.getElementById('start-quiz-btn').onclick = startQuiz;
    
    document.getElementById('quiz-next-btn').onclick = () => {
        currentQuizIndex++;
        if (currentQuizIndex < quizQuestions.length) {
            showQuestion();
        } else {
            showResults();
        }
    };
    
    document.getElementById('restart-quiz-btn').onclick = () => {
        document.getElementById('quiz-results').classList.add('hidden');
        document.getElementById('quiz-setup').classList.remove('hidden');
    };
}

function showResults() {
    document.getElementById('quiz-game').classList.add('hidden');
    document.getElementById('quiz-results').classList.remove('hidden');
    document.getElementById('final-score-text').textContent = `You scored ${quizScore} out of ${quizQuestions.length}.`;
}

// Start the app
init();
