export function initQuiz() {
    const quizData = [
        {
            question: "Which keyword declares a block-scoped variable in JavaScript that cannot be reassigned?",
            options: ["var", "let", "const"],
            correct: 2
        },
        {
            question: "What is the output of typeof [1, 2, 3] in JavaScript?",
            options: ["string", "object", "array"],
            correct: 1
        },
        {
            question: "Which DOM method is used to attach a click event to a button?",
            options: ["addEventListener()", "attachClick()", "setEvent()"],
            correct: 0
        },
    ];

    const quizContent = document.getElementById("quizContent");
    const submitBtn = document.getElementById("submitQuizBtn");
    const quizResult = document.getElementById("quizResult");

    if (!quizContent || !submitBtn) return;

    quizData.forEach((item, qIndex) => {
        const qDiv = document.createElement("div");
        qDiv.className = "quiz-item";

        const title = document.createElement("p");
        title.style.fontWeight = "600";
        title.textContent = item.question;
        qDiv.appendChild(title);

        const optionsDiv = document.createElement("div");
        optionsDiv.className = "quiz-options";

        item.options.forEach((opt, optIndex) => {
            const label = document.createElement("label");
            label.innerHTML = `<input type="radio" name="question-${qIndex}" value="${optIndex}"> ${opt}`;
            optionsDiv.appendChild(label);
        });

        qDiv.appendChild(optionsDiv);
        quizContent.appendChild(qDiv);
    });

    submitBtn.addEventListener("click", () => {
        let score = 0;
        quizData.forEach((item, qIndex) => {
            const selectedOption = document.querySelector(`input[name="question-${qIndex}"]:checked`)
            if (selectedOption && parseInt(selectedOption.value) === item.correct) {
                score++;
            }
        });

        quizResult.classList.remove("hidden");
        quizResult.textContent = `You scored ${score} out of ${quizData.length}`;
    });
}