import {
    LessonCardFactory,
    VideoSectionRenderer,
    createPaceTimer
} from "../factories/coreFactories.js";
import { createCharacterByKey } from "../factories/conditionalFactories.js";
import {
    createProgressTrackerFactory,
    getRewardEngineFactory
} from "../factories/advancedFactories.js";

// MAIN LESSON STAGE (YOUTUBE TUTORIAL + SPEED-BONUS PACE TIMER)

let activeTimer = null;

function formatSeconds(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = String(totalSeconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
}

export function createLessonPlayerController({ supabaseService, getAppState, onLessonCompleted }) {
    const rewardEngine = getRewardEngineFactory(); // Factory with Singleton
    const progressTracker = createProgressTrackerFactory(supabaseService, rewardEngine); // DI Factory

    function renderLesson(lesson) {
        const tagEl = document.getElementById("activeLessonTag");
        const titleEl = document.getElementById("activeLessonTitle");
        const descEl = document.getElementById("activeLessonDesc");
        const videoHost = document.getElementById("lessonVideoContainer");
        const notesHost = document.getElementById("lessonNotesContainer");
        const timerDisplay = document.getElementById("paceTimerDisplay");
        const timerStatus = document.getElementById("paceTimerStatus");
        const rewardPreview = document.getElementById("lessonRewardPreview");
        const completeBtn = document.getElementById("completeLessonBtn");

        if (!lesson || !videoHost) return;

        // Header & Description
        if (tagEl) tagEl.textContent = `Module ${lesson.number}`;
        if (titleEl) titleEl.textContent = lesson.title;
        if (descEl) descEl.textContent = lesson.description;

        // Render YouTube Player via Pattern (Factory Method)
        const videoRenderer = new VideoSectionRenderer(lesson.title, lesson.youtubeId);
        videoRenderer.render(videoHost);

        // Render Lesson Summary Note via Pattern (Simple Factory)
        const noteCard = LessonCardFactory.create("note", lesson);
        if (notesHost) {
            notesHost.innerHTML = `
                <div class="lesson-note-box">
                    <strong>Lesson Focus:</strong> ${noteCard.summary}
                </div>
            `;
        }

        // Preview Gizmo Character Reward for Finishing Early
        const targetChar = createCharacterByKey(lesson.rewardCharacterKey);
        if (rewardPreview) {
            rewardPreview.innerHTML = `Finish before <strong>${lesson.getFormattedTargetTime()}</strong> to earn <strong>+100 XP (2x Speed Bonus)</strong> & unlock <strong>${targetChar.icon} ${targetChar.name}</strong>!`;
        }

        // Start Countdown Pace Timer via Pattern (Function Factory)
        if (activeTimer) activeTimer.stop();

        activeTimer = createPaceTimer(
            lesson.expectedSeconds,
            (remaining) => {
                if (timerDisplay) timerDisplay.textContent = formatSeconds(remaining);
                if (timerStatus && remaining > 0) {
                    timerStatus.textContent = "⚡ Speed Bonus Active (2x XP + Gizmo Companion)";
                    timerStatus.className = "pace-status bonus-active";
                }
            },
            () => {
                if (timerStatus) {
                    timerStatus.textContent = "⏱ Target time passed — Standard completion (+50 XP) still available";
                    timerStatus.className = "pace-status bonus-expired";
                }
            }
        );
        activeTimer.start();

        // Wire Complete Lesson Button
        const state = getAppState();
        const alreadyDone = state.completedLessonIds.includes(lesson.id);

        if (completeBtn) {
            // Clone node to clear previous lesson's click listener
            const freshBtn = completeBtn.cloneNode(true);
            completeBtn.parentNode.replaceChild(freshBtn, completeBtn);

            if (alreadyDone) {
                freshBtn.textContent = "✓ Lesson Completed";
                freshBtn.disabled = true;
                freshBtn.classList.add("btn-completed");
            } else {
                freshBtn.textContent = "Complete Lesson & Claim XP";
                freshBtn.disabled = false;
                freshBtn.classList.remove("btn-completed");

                freshBtn.addEventListener("click", async () => {
                    freshBtn.disabled = true;
                    freshBtn.textContent = "Saving Progress...";

                    const finishedEarly = activeTimer ? activeTimer.isFinishedEarly() : false;
                    if (activeTimer) activeTimer.stop();

                    const currentState = getAppState();
                    await progressTracker.finishLesson(currentState.learner, lesson, finishedEarly);

                    freshBtn.textContent = "✓ Lesson Completed";
                    freshBtn.classList.add("btn-completed");

                    if (onLessonCompleted) {
                        await onLessonCompleted(lesson.id);
                    }
                });
            }
        }
    }

    return { renderLesson };
}