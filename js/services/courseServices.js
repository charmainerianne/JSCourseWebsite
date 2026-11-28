import { appConfig } from "../config/appConfig.js?v=course-completion";
import { LearnerModel } from "../factories/coreFactories.js?v=public-lessons";
import { createSupabaseService } from "./supabaseService.js?v=editable-profile";

const stateKey = Symbol();

export class CourseState {
    static #instance;

    static getInstance() {
        return CourseState.#instance ??= new CourseState(stateKey);
    }

    constructor(key) {
        if (key !== stateKey) throw new TypeError("Use CourseState.getInstance()");
        this.learner = LearnerModel.createGuest();
        this.completedLessonIds = [];
        this.progressLoaded = false;
    }
}

export const logger = Object.freeze({
    warn(message, error) {
        console.warn(message, error);
    }
});

export const courseEvents = (() => {
    const events = new EventTarget();
    return {
        on(type, listener) {
            events.addEventListener(type, event => listener(event.detail));
        },
        emit(type, detail) {
            events.dispatchEvent(new CustomEvent(type, { detail }));
        }
    };
})();

export const database = createSupabaseService(appConfig);

export const session = {
    version: 0,
    beginRefresh() {
        return ++this.version;
    },
    isCurrent(version) {
        return this.version === version;
    }
};

export const authentication = {
    start() {
        if (!database.connect()) return false;
        database.onAuthStateChange(() => setTimeout(() => courseEvents.emit("sessionchange"), 0));
        return true;
    },
    loadLearner() {
        return database.getActiveLearnerWithStreak();
    }
};
