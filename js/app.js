import { appConfig } from "./config/appConfig.js";
import { createSupabaseService } from "./services/supabaseService.js";
import {
    ServiceContainer,
    buildAllCourseLessons,
    createCourseAppFactory
} from "./factories/advancedFactories.js";
import {
    StreakPlugin,
    GizmoCharacterPlugin,
    renderGamificationHUD
} from "./modules/gamification.js";
import { renderSidebar } from "./modules/sidebar.js";
import { createLessonPlayerController } from "./modules/lessonPlayer.js";
import { initAuthModal, updateNavbarAuthState } from "./modules/authModal.js";
import { initThemeToggle } from "./modules/theme.js";
import { initQuiz } from "./modules/quiz.js";
import { initFeedbackForm } from "./modules/form.js";

// MAIN APPLICATION BOOTSTRAP (DI CONTAINER + PLUGIN ARCHITECTURE)

const ThemePlugin = {
    name: "ThemePlugin",
    install() {
        initThemeToggle();
    }
};

document.addEventListener("DOMContentLoaded", async () => {
    // Initialize Dependency Injection Container
    const container = new ServiceContainer();

    container
        .register("config", () => appConfig, { singleton: true })
        .register("supabaseService", (c) => createSupabaseService(c.resolve("config")), { singleton: true })
        .register("lessons", () => buildAllCourseLessons(), { singleton: true });

    const supabaseService = container.resolve("supabaseService");
    const lessons = container.resolve("lessons");

    // Load Learner Session, Daily Streak & Completed Lessons
    const { learner, streakReward } = await supabaseService.getActiveLearnerWithStreak();
    const completedLessonIds = await supabaseService.getCompletedLessonIds(learner.id);

    const appState = {
        learner,
        streakReward,
        completedLessonIds,
        activeLessonId: lessons[0]?.id || "variables"
    };

    container.register("appState", () => appState, { singleton: true });

    // Boot Application via Plugin Architecture Factory
    const app = createCourseAppFactory(container)
        .use(ThemePlugin)
        .use(StreakPlugin)
        .use(GizmoCharacterPlugin);

    await app.start();
    updateNavbarAuthState(appState.learner);

    // Refresh UI Helper (used after lesson completion or login/logout)
    async function refreshWorkspaceState() {
        const latest = await supabaseService.getActiveLearnerWithStreak();
        appState.learner = latest.learner;
        appState.completedLessonIds = await supabaseService.getCompletedLessonIds(latest.learner.id);

        renderGamificationHUD(appState.learner);
        updateNavbarAuthState(appState.learner);
        renderCurrentLessonAndSidebar();
    }

    // Initialize Lesson Player & Left Sidebar
    const lessonPlayer = createLessonPlayerController({
        supabaseService,
        getAppState: () => appState,
        onLessonCompleted: async () => {
            await refreshWorkspaceState();
        }
    });

    function renderCurrentLessonAndSidebar() {
        const activeLesson = lessons.find((l) => l.id === appState.activeLessonId) || lessons[0];

        renderSidebar({
            lessons,
            activeLessonId: activeLesson.id,
            completedLessonIds: appState.completedLessonIds,
            onSelectLesson: (selectedId) => {
                appState.activeLessonId = selectedId;
                renderCurrentLessonAndSidebar();
            }
        });

        lessonPlayer.renderLesson(activeLesson);
    }

    renderCurrentLessonAndSidebar();

    // Initialize Auth Modal, Quiz & Supabase Feedback Form
    initAuthModal({
        supabaseService,
        onAuthSuccess: refreshWorkspaceState
    });

    supabaseService.onAuthStateChange(async () => {
        await refreshWorkspaceState();
    });

    initQuiz();
    initFeedbackForm(supabaseService);
});