// Eco Quiz Game Module
document.addEventListener('DOMContentLoaded', () => {
    initQuiz();
});

let quizQuestions = [];
let currentQuizIdx = 0;
let quizScore = 0;

async function initQuiz() {
    const quizContainer = document.getElementById('quiz-container');
    if (!quizContainer) return;

    try {
        const response = await fetch('/api/quiz');
        quizQuestions = await response.json();
        renderQuestion();
    } catch (err) {
        console.error("Error loading quiz questions:", err);
    }
}

function renderQuestion() {
    const quizContainer = document.getElementById('quiz-container');
    if (!quizContainer) return;

    if (currentQuizIdx >= quizQuestions.length) {
        renderQuizResults();
        return;
    }

    const q = quizQuestions[currentQuizIdx];

    quizContainer.innerHTML = `
        <div class="glass-panel" style="padding: 2rem; max-width: 750px; margin: 0 auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                <span style="background: rgba(16,185,129,0.2); color: #34d399; padding: 4px 12px; border-radius: 20px; font-weight: bold; font-size: 0.85rem;">
                    Question ${currentQuizIdx + 1} of ${quizQuestions.length}
                </span>
                <span style="color: #94a3b8; font-size: 0.9rem;">Score: <strong style="color: white;">${quizScore}</strong></span>
            </div>

            <h3 style="font-family: var(--font-heading); font-size: 1.3rem; margin-bottom: 1.5rem; line-height: 1.5;">
                ${q.question}
            </h3>

            <div style="display: flex; flex-direction: column; gap: 0.8rem;" id="quiz-options">
                ${q.options.map((opt, idx) => `
                    <button class="btn btn-secondary quiz-opt-btn" onclick="selectQuizAnswer(${idx})" style="justify-content: flex-start; text-align: left; padding: 1rem; width: 100%;">
                        <strong style="margin-right: 8px; color: #34d399;">${String.fromCharCode(65 + idx)}.</strong> ${opt}
                    </button>
                `).join('')}
            </div>

            <div id="quiz-explanation" style="margin-top: 1.5rem; display: none;"></div>
        </div>
    `;
}

function selectQuizAnswer(selectedIndex) {
    const q = quizQuestions[currentQuizIdx];
    const explanationDiv = document.getElementById('quiz-explanation');
    const optionBtns = document.querySelectorAll('.quiz-opt-btn');

    optionBtns.forEach(btn => btn.disabled = true);

    const isCorrect = selectedIndex === q.correct_index;
    if (isCorrect) quizScore++;

    optionBtns[selectedIndex].style.background = isCorrect ? '#059669' : '#dc2626';
    optionBtns[selectedIndex].style.color = 'white';

    if (!isCorrect) {
        optionBtns[q.correct_index].style.background = '#059669';
        optionBtns[q.correct_index].style.color = 'white';
    }

    explanationDiv.style.display = 'block';
    explanationDiv.innerHTML = `
        <div style="background: ${isCorrect ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)'}; border: 1px solid ${isCorrect ? '#10b981' : '#ef4444'}; padding: 1rem; border-radius: 12px;">
            <h4 style="color: ${isCorrect ? '#34d399' : '#fca5a5'}; margin-bottom: 4px;">
                ${isCorrect ? '✨ Correct Answer!' : '❌ Incorrect'}
            </h4>
            <p style="font-size: 0.9rem; color: #cbd5e1; line-height: 1.5;">${q.explanation}</p>
            <button class="btn btn-primary" onclick="nextQuestion()" style="margin-top: 1rem;">
                Next Question ➔
            </button>
        </div>
    `;
}

function nextQuestion() {
    currentQuizIdx++;
    renderQuestion();
}

function renderQuizResults() {
    const quizContainer = document.getElementById('quiz-container');
    const pct = Math.round((quizScore / quizQuestions.length) * 100);

    quizContainer.innerHTML = `
        <div class="glass-panel" style="padding: 2.5rem; text-align: center; max-width: 600px; margin: 0 auto;">
            <div style="font-size: 4rem; margin-bottom: 1rem;">🏆</div>
            <h2 style="font-family: var(--font-heading); font-size: 2rem; margin-bottom: 0.5rem;">Quiz Completed!</h2>
            <p style="color: #94a3b8; margin-bottom: 1.5rem;">You scored <strong>${quizScore} / ${quizQuestions.length}</strong> (${pct}%)</p>

            <div style="background: rgba(16,185,129,0.15); border: 1px solid #10b981; border-radius: 12px; padding: 1.2rem; margin-bottom: 1.5rem;">
                <h4 style="color: #34d399; margin-bottom: 4px;">Grade: ${pct >= 80 ? '🌟 Waste Segregation Expert' : '🌱 Eco Apprentice'}</h4>
                <p style="font-size: 0.88rem; color: #cbd5e1;">Keep practicing waste segregation to protect our oceans and environment!</p>
            </div>

            <button class="btn btn-primary" onclick="restartQuiz()">Restart Quiz 🔄</button>
        </div>
    `;
}

function restartQuiz() {
    currentQuizIdx = 0;
    quizScore = 0;
    renderQuestion();
}
