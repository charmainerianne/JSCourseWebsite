import { ToastNotificationFactory } from "./coreFactories.js?v=public-lessons";
import { createCharacterByKey, courseLessons } from "./conditionalFactories.js?v=module-order";

export function buildAllCourseLessons() {
    return courseLessons.map(lesson => ({ ...lesson }));
}

export function createConfiguredSupabaseFactory(config) {
    if (!window.supabase || !config.supabaseUrl || !config.supabaseAnonKey) return null;
    return window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
}

export function createProgressTrackerFactory(service, rewardEngine) {
    return {
        async finishLesson(learner, lesson, finishedEarly) {
            if (learner.isGuest) throw new Error("Log in or sign up to save progress.");
            const points = finishedEarly ? 100 : 50;
            const companion = finishedEarly ? createCharacterByKey(lesson.rewardCharacterKey) : null;
            const isNew = companion && !learner.unlockedCharacters?.includes(companion.id);
            const updatedProfile = await service.recordLessonCompletion({
                userId: learner.id,
                lessonId: lesson.id,
                earnedPoints: points,
                finishedEarly,
                newCharacterId: companion?.id
            });
            if (!updatedProfile) throw new Error("Progress was not saved");
            if (updatedProfile.earned_points > 0) {
                const engine = rewardEngine ?? getRewardEngineFactory();
                engine.announceCompletion(updatedProfile.earned_points, isNew ? companion : null);
            }
            return { updatedProfile };
        }
    };
}

// Singleton reward engine.
export const getRewardEngineFactory = (() => {
    let rewardEngine;
    return function getRewardEngine() {
        if (!rewardEngine) {
            const factory = new ToastNotificationFactory();
            rewardEngine = {
                announceCompletion(points, companion) {
                    const host = document.getElementById("toastContainer");
                    const toasts = [factory.createSuccess("Lesson complete. +" + points + " XP")];
                    if (companion) toasts.push(factory.createCharacterAward(companion));
                    host.append(...toasts);
                    setTimeout(() => toasts.forEach(toast => toast.remove()), 5000);
                }
            };
        }
        return rewardEngine;
    };
})();
