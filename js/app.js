import { CourseState, authentication, database, session, courseEvents, logger } from "./services/courseServices.js?v=editable-profile";
import { initProfileEditor } from "./modules/profileEditor.js?v=avatar-camera";
import { initProfileUsername } from "./modules/profileUsername.js?v=username-setup-status";
import { canDownloadCertificate, initCertificate } from "./modules/certificate.js";
import { buildAllCourseLessons } from "./factories/advancedFactories.js?v=module-order";
import { renderGamificationHUD } from "./modules/game.js?v=six-companions";
import { renderSidebar } from "./modules/sidebar.js?v=public-lessons";
import { createLessonPlayerController } from "./modules/lessonPlayer.js?v=final-review";
import { initAuthModal, updateNavbarAuthState } from "./modules/authModal.js?v=email-login";
import { initThemeToggle } from "./modules/theme.js?v=public-lessons";
import { initQuiz } from "./modules/quiz.js?v=final-review";
import { initFeedbackForm } from "./modules/form.js?v=public-lessons";
import { ToastNotificationFactory } from "./factories/coreFactories.js?v=public-lessons";

function loadSupabase() {
    if (window.supabase) return Promise.resolve();

    return new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
        const timeout = setTimeout(() => {
            script.remove();
            reject(new Error("The account service took too long to load."));
        }, 10000);
        script.onload = () => {
            clearTimeout(timeout);
            resolve();
        };
        script.onerror = () => {
            clearTimeout(timeout);
            reject(new Error("The account service could not load."));
        };
        document.head.append(script);
    });
}

function initHomeExample() {
    const button = document.getElementById("runExample");
    const output = document.getElementById("exampleResult");
    button.hidden = false;
    button.onclick = async () => {
        const lines = ["Read", "Practice"];
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        button.disabled = true;
        output.replaceChildren();

        for (const [index, line] of lines.entries()) {
            if (index > 0 && !reduceMotion) {
                await new Promise(resolve => setTimeout(resolve, 400));
            }
            output.append(document.createTextNode(line + "\n"));
        }
        button.disabled = false;
    };
}

export function startCourse() {
    const lessons = buildAllCourseLessons();
    const appState = CourseState.getInstance();
    const updateProfileUsername = initProfileUsername(database);
    const updateProfileEditor = initProfileEditor(database, refreshLearner);
    appState.activeLessonId = lessons[0].id;
    const menu = document.getElementById("courseMenu");
    const compactHeader = window.matchMedia("(max-width: 800px)");
    const lessonNav = document.getElementById("lessonNav");
    const panels = document.querySelectorAll("[data-panel]");
    const pageButtons = document.querySelectorAll("[data-page]");
    let page = "home";

    function selectLesson(id) {
        appState.activeLessonId = id;
        showPage("lesson");
    }

    function showPage(id) {
        player.closeExercise();
        page = id;
        if (compactHeader.matches) menu.open = false;
        lessonNav.open = false;

        for (const panel of panels) panel.hidden = panel.id !== id;
        for (const button of pageButtons) {
            if (button.dataset.page === id) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        }
        renderCourse();
        const panel = document.getElementById(id);
        panel.querySelector("h1").focus({ preventScroll: true });
        panel.scrollIntoView({ block: "start" });
    }

    function renderCourse() {
        const lesson = lessons.find(item => item.id === appState.activeLessonId);
        const activeLessonId = page === "lesson" ? lesson.id : null;
        const { learner, completedLessonIds, progressLoaded } = appState;
        const next = progressLoaded ? lessons.find(item => !completedLessonIds.includes(item.id)) : null;
        const start = document.getElementById("homeStart");
        const nextModule = document.getElementById("homeNextModule");
        const destination = next ?? lessons[0];
        start.textContent = progressLoaded ? (next ? "Continue learning" : "Review lessons") : "Start learning";
        start.dataset.lesson = destination.id;
        start.href = "lessons.html#" + destination.id;
        nextModule.hidden = !progressLoaded;
        nextModule.textContent = next ? "Up next: " + next.title : "You’ve completed all six modules.";
        document.getElementById("homeGuestNote").hidden = !learner.isGuest;
        const certificateAvailable = canDownloadCertificate(learner, lessons, completedLessonIds);
        document.getElementById("courseCertificate").hidden = !certificateAvailable;
        document.getElementById("homeCertificateLink").hidden = !certificateAvailable;

        renderSidebar({
            lessons,
            activeLessonId,
            completedLessonIds: appState.completedLessonIds,
            isGuest: appState.learner.isGuest,
            onSelectLesson: selectLesson
        });
        player.renderLesson(lesson, page === "lesson", lesson === lessons.at(-1));
    }

    function showNotice(message, error = false) {
        const factory = new ToastNotificationFactory();
        const toast = error ? factory.createError(message) : factory.createSuccess(message);
        document.getElementById("toastContainer").append(toast);
        setTimeout(() => toast.remove(), 5000);
    }

    function reportProgressError(source, error) {
        logger.warn("Could not load " + source + ":", error);
        const code = error?.code;
        const detail = code === "42501" ? "Supabase denied access." : "The request failed.";
        showNotice("Could not load " + source + ". " + detail + (code ? " (" + code + ")" : ""), true);
    }

    async function refreshLearner() {
        const version = session.beginRefresh();
        try {
            const { learner, streakReward, profileError } = await authentication.loadLearner();
            if (!session.isCurrent(version)) return;
            if (appState.learner.id !== learner.id) {
                appState.completedLessonIds = [];
                appState.progressLoaded = false;
            }
            appState.learner = learner;
            updateProfileUsername(learner);
            updateProfileEditor(learner);
            updateNavbarAuthState(learner);
            renderGamificationHUD(learner);
            renderCourse();
            if (profileError) reportProgressError("your learner profile", profileError);
            if (!learner.isGuest) {
                try {
                    const completed = await database.getCompletedLessonIds(learner.id);
                    if (!session.isCurrent(version)) return;
                    appState.completedLessonIds = [...new Set([...completed, ...appState.completedLessonIds])];
                    appState.progressLoaded = true;
                    renderCourse();
                } catch (error) {
                    if (session.isCurrent(version)) reportProgressError("your completed lessons", error);
                }
            }
            if (streakReward) showNotice(`Daily streak: +${streakReward.bonusXP} XP`);
        } catch (error) {
            if (session.isCurrent(version)) reportProgressError("your sign-in session", error);
        }
    }

    const player = createLessonPlayerController({
        supabaseService: database,
        getAppState: () => appState,
        onLessonCompleted(learner, id, profile) {
            courseEvents.emit("lessoncomplete", { learner, id, profile });
        },
        onContinue(id) {
            const nextLesson = lessons[lessons.findIndex(lesson => lesson.id === id) + 1];
            if (nextLesson) {
                selectLesson(nextLesson.id);
            } else {
                showPage("quiz");
            }
        }
    });

    courseEvents.on("lessoncomplete", ({ learner, id, profile }) => {
        if (appState.learner.id !== learner.id) return;
        const previousCharacters = appState.learner.unlockedCharacters;
        appState.learner.points = profile.points;
        appState.learner.unlockedCharacters = profile.unlocked_characters;
        if (!appState.completedLessonIds.includes(id)) appState.completedLessonIds.push(id);
        renderGamificationHUD(appState.learner, previousCharacters);
        renderCourse();
    });
    courseEvents.on("sessionchange", refreshLearner);

    function syncMenu() {
        menu.open = !compactHeader.matches;
    }

    syncMenu();
    compactHeader.addEventListener("change", syncMenu);
    pageButtons.forEach(button => {
        button.onclick = event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            showPage(button.dataset.page);
        };
    });
    document.querySelectorAll("[data-lesson]").forEach(link => {
        link.onclick = event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            selectLesson(link.dataset.lesson);
        };
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && lessonNav.open) {
            lessonNav.open = false;
            lessonNav.querySelector("summary").focus();
        }
    });
    document.addEventListener("click", event => {
        if (!lessonNav.contains(event.target)) lessonNav.open = false;
    });
    renderCourse();
    initHomeExample();
    initThemeToggle();
    initQuiz({ lessons, onReviewLesson: selectLesson });
    initFeedbackForm(database);
    initCertificate(() => appState, lessons);
    const accountReady = loadSupabase().then(() => authentication.start()).catch(error => {
        logger.warn("Could not initialize account features:", error);
        return false;
    });
    initAuthModal({ supabaseService: database, accountReady, onAuthSuccess: refreshLearner });
    if (new URLSearchParams(window.location.search).get("account") === "login") {
        document.getElementById("openAuthModalBtn").click();
    }
}
