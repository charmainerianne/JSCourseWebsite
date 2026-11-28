import { reviewQuestions } from "./reviewQuestions.js";

function shuffle(values) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

export function buildReview(lessons, previous = []) {
    const previousIds = new Set(previous.map(question => question.id));
    const questions = lessons.flatMap(lesson => {
        const pool = reviewQuestions[lesson.id].map(([prompt, code, options, explanation], index) => ({
            id: lesson.id + "-" + index,
            lessonId: lesson.id,
            prompt,
            code,
            options,
            correct: options[0],
            explanation
        }));
        const fresh = pool.filter(question => !previousIds.has(question.id));
        return shuffle(fresh)
            .concat(shuffle(pool.filter(question => previousIds.has(question.id))))
            .slice(0, 2);
    });
    return shuffle(questions).map(question => ({ ...question, options: shuffle(question.options) }));
}

export function scoreReview(lessons, questions, answers) {
    const topics = lessons.map(lesson => {
        const entries = questions
            .filter(question => question.lessonId === lesson.id)
            .map(question => {
                const answer = answers.get(question.id);
                return { ...question, answer, isCorrect: answer === question.correct };
            });
        return { lesson, entries, correct: entries.filter(entry => entry.isCorrect).length };
    });
    return { topics, correct: topics.reduce((total, topic) => total + topic.correct, 0) };
}

function textElement(tag, content, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = content;
    return node;
}

function codeExample(code) {
    const pre = document.createElement("pre");
    pre.className = "review-code";
    pre.tabIndex = 0;
    pre.append(textElement("code", code));
    return pre;
}

export function initQuiz({ lessons, onReviewLesson }) {
    const get = id => document.getElementById(id);
    const startScreen = get("reviewIntro");
    const form = get("reviewForm");
    const result = get("reviewResults");
    const questionContent = get("reviewQuestion");
    const progress = get("reviewProgress");
    const count = get("reviewCount");
    const back = get("reviewBack");
    const next = get("reviewNext");
    const message = get("reviewMessage");
    const score = get("reviewScore");
    const topics = get("reviewTopics");
    let questions = [];
    let index = 0;
    const answers = new Map();

    function renderQuestion() {
        const question = questions[index];
        const lesson = lessons.find(item => item.id === question.lessonId);
        const topic = textElement("p", lesson.title, "review-topic-label");
        const fieldset = document.createElement("fieldset");
        const legend = textElement("legend", question.prompt);
        legend.tabIndex = -1;
        fieldset.append(legend);
        if (question.code) fieldset.append(codeExample(question.code));
        const choices = document.createElement("div");
        choices.className = "answer-list";
        question.options.forEach(option => {
            const label = document.createElement("label");
            const input = document.createElement("input");
            input.type = "radio";
            input.name = "reviewOption";
            input.value = option;
            input.checked = answers.get(question.id) === option;
            input.onchange = () => {
                answers.set(question.id, option);
                message.textContent = "";
            };
            label.append(input, option);
            choices.append(label);
        });
        fieldset.append(choices);
        questionContent.replaceChildren(topic, fieldset);
        count.textContent = `Question ${index + 1} of ${questions.length}`;
        progress.max = questions.length;
        progress.value = index + 1;
        back.disabled = index === 0;
        next.textContent = index === questions.length - 1 ? "Submit review" : "Next";
        message.textContent = "";
        legend.focus();
    }

    function renderTopic(topic) {
        const card = document.createElement("section");
        card.className = "review-topic";
        const heading = textElement("h3", topic.lesson.title);
        const tally = textElement("p", `${topic.correct} of ${topic.entries.length} correct`, "review-tally");
        const review = textElement("a", "Review lesson", "review-lesson-link");
        review.href = "lessons.html#" + topic.lesson.id;
        review.setAttribute("aria-label", "Review " + topic.lesson.title);
        review.onclick = event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            onReviewLesson(topic.lesson.id);
        };
        const details = document.createElement("details");
        details.append(textElement("summary", "Review answers"));
        const list = document.createElement("ol");
        topic.entries.forEach(entry => {
            const item = document.createElement("li");
            item.append(textElement("p", entry.prompt));
            if (entry.code) item.append(codeExample(entry.code));
            item.append(
                textElement("p", (entry.isCorrect ? "Your answer (correct): " : "Your answer (incorrect): ") + entry.answer,
                    entry.isCorrect ? "review-correct" : "review-incorrect"),
                textElement("p", "Correct answer: " + entry.correct),
                textElement("p", entry.explanation)
            );
            list.append(item);
        });
        details.append(list);
        card.append(heading, tally, review, details);
        return card;
    }

    function showResults() {
        const report = scoreReview(lessons, questions, answers);
        form.hidden = true;
        result.hidden = false;
        score.textContent = `${report.correct} of ${questions.length} correct (${Math.round(report.correct * 100 / questions.length)}%)`;
        topics.replaceChildren(...report.topics.map(renderTopic));
        get("reviewResultsTitle").focus();
    }

    function start() {
        questions = buildReview(lessons, questions);
        answers.clear();
        index = 0;
        startScreen.hidden = true;
        result.hidden = true;
        form.hidden = false;
        renderQuestion();
    }

    get("startReview").onclick = start;
    get("retryReview").onclick = start;
    back.onclick = () => {
        if (index > 0) {
            index--;
            renderQuestion();
        }
    };
    form.onsubmit = event => {
        event.preventDefault();
        if (!answers.has(questions[index].id)) {
            message.textContent = "Choose an answer to continue.";
            return;
        }
        if (index === questions.length - 1) {
            showResults();
        } else {
            index++;
            renderQuestion();
        }
    };
}
