import { createPaceTimer, VideoSectionRenderer } from "../factories/coreFactories.js?v=public-lessons";
import { createCharacterByKey } from "../factories/conditionalFactories.js?v=six-companions";
import { createProgressTrackerFactory } from "../factories/advancedFactories.js?v=module-order";
import { writtenLessons } from "./writtenLessons.js?v=expanded-reading";
import { exerciseLevels, lessonExercises } from "./lessonExercises.js";
import { courseCache } from "../services/courseCache.js";
import { initExerciseDrawer } from "./exerciseDrawer.js?v=smooth-exercise";

export function getExerciseQuestions(lessonId, level) {
    return courseCache.get(lessonId + ":" + level, () =>
        lessonExercises[lessonId][level].map(([question, answer, first, second, explanation], index) => {
            const options = [first, second];
            const answerIndex = (index + level + 1) % 3;
            options.splice(answerIndex, 0, answer);
            return { question, options, answerIndex, explanation };
        })
    );
}

function createQuestion(item, index) {
    const field = document.createElement("fieldset");
    const legend = document.createElement("legend");
    const choices = document.createElement("div");
    const feedback = document.createElement("p");
    field.className = "exercise-question";
    legend.textContent = (index + 1) + ". " + item.question;
    choices.className = "answer-list";
    feedback.className = "question-feedback";
    item.options.forEach((option, choice) => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "question-" + index;
        input.value = choice;
        label.append(input, option);
        choices.append(label);
    });
    field.append(legend, choices, feedback);
    return field;
}

function createReadingSection(topic) {
    const section = document.createElement("section");
    const heading = document.createElement("h3");
    const paragraph = document.createElement("p");
    heading.textContent = topic.heading;
    paragraph.textContent = topic.text;
    section.append(heading, paragraph);

    if (topic.example) {
        const example = document.createElement("div");
        const label = document.createElement("span");
        const pre = document.createElement("pre");
        const code = document.createElement("code");
        example.className = "code-example";
        label.textContent = topic.language ?? "JavaScript";
        pre.tabIndex = 0;
        code.textContent = topic.example;
        pre.append(code);
        example.append(label, pre);
        section.append(example);
    }
    return section;
}

export function createLessonPlayerController({ supabaseService, getAppState, onLessonCompleted, onContinue }) {
    const progressTracker = createProgressTrackerFactory(supabaseService);
    const challenge = document.getElementById("lessonChallenge");
    const videoHost = document.getElementById("lessonVideoContainer");
    const drawer = document.getElementById("exerciseDrawer");
    const panel = initExerciseDrawer(drawer, document.getElementById("openExercise"));
    let timer;
    let activeLesson;
    let activeLearner;
    let renderedCompletion;

    function renderLesson(lesson, showVideo, isLast) {
        if (!showVideo) {
            videoHost.replaceChildren();
        } else if (activeLesson !== lesson.id || !videoHost.firstChild) {
            new VideoSectionRenderer(lesson.title, lesson.youtubeId).render(videoHost);
        }

        const { learner, completedLessonIds } = getAppState();
        const completed = !learner.isGuest && completedLessonIds.includes(lesson.id);
        if (activeLesson === lesson.id && activeLearner === learner.id && renderedCompletion === completed) return;
        timer?.stop();
        activeLesson = lesson.id;
        activeLearner = learner.id;
        renderedCompletion = completed;

        const reading = writtenLessons[lesson.id];
        document.getElementById("activeLessonTag").textContent = "Module " + lesson.number;
        document.getElementById("activeLessonTitle").textContent = lesson.title;
        document.getElementById("exerciseLessonName").textContent = lesson.title;
        document.getElementById("activeLessonDesc").textContent = lesson.description;
        document.getElementById("lessonCode").textContent = reading.code;
        document.getElementById("lessonNotesContainer").replaceChildren(...reading.sections.map(createReadingSection));
        panel.body.scrollTop = 0;
        renderExercise(lesson, learner, completed, isLast);
    }

    function renderExercise(lesson, learner, completed, isLast) {
        const seconds = writtenLessons[lesson.id].seconds * 5;
        challenge.innerHTML = `
            <form class="challenge-form">
                <p class="challenge-reward"></p>
                <ol class="exercise-levels"></ol>
                <div class="timed-actions">
                    <button class="btn btn-secondary start-timer" type="button">Start timed challenge</button>
                    <span class="challenge-clock" role="timer" hidden></span>
                </div>
                <p class="timer-notice" role="status"></p>
                <h3 class="exercise-heading" tabindex="-1"></h3>
                <div class="exercise-questions"></div>
                <p class="challenge-status" role="status"></p>
                <div class="challenge-actions">
                    <button class="btn btn-primary" type="submit">Check answers</button>
                    <button class="btn btn-primary next-level" type="button" hidden>Next level</button>
                    <button class="btn btn-secondary continue-lesson" type="button" hidden>Next lesson</button>
                </div>
            </form>
        `;
        const form = challenge.querySelector("form");
        const questionsHost = form.querySelector(".exercise-questions");
        const levelsHost = form.querySelector(".exercise-levels");
        const heading = form.querySelector(".exercise-heading");
        const status = form.querySelector(".challenge-status");
        const notice = form.querySelector(".timer-notice");
        const clock = form.querySelector(".challenge-clock");
        const submit = form.querySelector('[type="submit"]');
        const start = form.querySelector(".start-timer");
        const nextLevel = form.querySelector(".next-level");
        const next = form.querySelector(".continue-lesson");
        const reward = form.querySelector(".challenge-reward");
        let level = 0;
        let questions;
        let fields;
        let solved = false;
        let finishedEarly = false;
        let saved = completed;

        if (learner.isGuest) {
            reward.textContent = "Pass all three levels to finish the exercise. Log in to save progress and earn rewards.";
        } else if (completed) {
            reward.textContent = "Lesson complete. You can practice again.";
        } else {
            const companion = createCharacterByKey(lesson.rewardCharacterKey);
            reward.textContent = `Pass all three levels for 50 XP. Finish a timed attempt within ${Math.floor(seconds / 60)}m ${seconds % 60}s for 100 XP and ${companion.name}.`;
        }
        start.hidden = learner.isGuest || completed;
        next.textContent = isLast ? "Open Final Review" : "Next lesson";
        next.hidden = !completed;
        next.onclick = () => onContinue(lesson.id);

        function showLevel() {
            questions = getExerciseQuestions(lesson.id, level);
            fields = questions.map(createQuestion);
            questionsHost.replaceChildren(...fields);
            levelsHost.replaceChildren(...exerciseLevels.map((name, index) => {
                const item = document.createElement("li");
                item.textContent = index < level ? name + " passed" : name;
                if (index === level) item.setAttribute("aria-current", "step");
                return item;
            }));
            heading.textContent = exerciseLevels[level] + " exercise";
            status.textContent = "";
            submit.hidden = false;
            submit.disabled = false;
            nextLevel.hidden = true;
        }
        showLevel();

        const lessonTimer = createPaceTimer(seconds, remaining => {
            const minutes = Math.floor(remaining / 60);
            clock.textContent = minutes + ":" + String(remaining % 60).padStart(2, "0");
        }, () => {
            notice.textContent = "Time is up. You can still finish the exercise for 50 XP.";
        });
        timer = lessonTimer;

        start.onclick = () => {
            start.hidden = true;
            clock.hidden = false;
            notice.textContent = "Timed challenge started.";
            lessonTimer.start();
        };
        questionsHost.onchange = () => { start.disabled = true; };
        nextLevel.onclick = () => {
            level++;
            showLevel();
            heading.focus();
        };

        form.onsubmit = async event => {
            event.preventDefault();
            if (submit.disabled || submit.hidden) return;
            if (!solved) {
                const answers = fields.map(field => field.querySelector("input:checked"));
                if (answers.some(answer => !answer)) {
                    status.textContent = "Answer all five questions before checking.";
                    return;
                }
                start.hidden = true;
                let score = 0;
                fields.forEach((field, index) => {
                    const question = questions[index];
                    const correct = Number(answers[index].value) === question.answerIndex;
                    if (correct) score++;
                    field.querySelector(".question-feedback").textContent = correct
                        ? "Correct. " + question.explanation
                        : "Try again.";
                });
                if (score < questions.length) {
                    status.textContent = `${score} of ${questions.length} correct. Review the marked answers and try again.`;
                    return;
                }
                fields.forEach(field => { field.disabled = true; });
                levelsHost.children[level].textContent = exerciseLevels[level] + " passed";
                status.textContent = exerciseLevels[level] + " passed.";
                if (level < exerciseLevels.length - 1) {
                    submit.hidden = true;
                    nextLevel.hidden = false;
                    return;
                }
                solved = true;
                finishedEarly = lessonTimer.isFinishedEarly();
                lessonTimer.stop();
                clock.hidden = true;
                notice.textContent = "";
                status.textContent = "All three levels passed.";
            }
            submit.disabled = true;
            if (learner.isGuest || saved) {
                submit.hidden = true;
                next.hidden = false;
                return;
            }

            submit.textContent = "Saving progress…";
            try {
                const result = await progressTracker.finishLesson(learner, lesson, finishedEarly);
                saved = true;
                if (activeLesson === lesson.id && activeLearner === learner.id && form.isConnected) {
                    renderedCompletion = true;
                }
                onLessonCompleted(learner, lesson.id, result.updatedProfile);
                submit.textContent = "Progress saved";
                next.hidden = false;
            } catch {
                notice.textContent = "You passed all three levels. Progress could not be saved. Please retry.";
                submit.textContent = "Retry save";
                submit.disabled = false;
            }
        };
    }

    return { renderLesson, closeExercise: panel.close };
}
