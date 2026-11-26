import { ToastNotificationFactory } from "./coreFactories.js";
import { createCharacterByKey, youtubeLessonDictionary } from "./conditionalFactories.js";

// ADVANCED ARCHITECTURAL FACTORY PATTERNS (#13 - #20)

// FACTORY WITH DEPENDENCY INJECTION
// Receives external services (supabaseService, rewardEngine) as injected parameters.
export function createProgressTrackerFactory(supabaseService, rewardEngine) {
    return {
        async finishLesson(learner, lesson, finishedEarly) {
            const calculator = createScoreCalculatorFactory(finishedEarly);
            const xpEarned = calculator.calculate(50);

            const unlockedChar = finishedEarly
                ? createCharacterByKey(lesson.rewardCharacterKey).unlock()
                : null;

            const updatedProfile = await supabaseService.recordLessonCompletion({
                userId: learner.id,
                lessonId: lesson.id,
                earnedPoints: xpEarned,
                finishedEarly,
                newCharacterId: unlockedChar ? unlockedChar.id : null
            });

            rewardEngine.announceCompletion(xpEarned, unlockedChar);
            return { xpEarned, unlockedChar, updatedProfile };
        }
    };
}

// FACTORY WITH CONFIGURATION
// Configures and returns a Supabase client wrapper from an external config object.
export function createConfiguredSupabaseFactory(config) {
    if (!config || !config.supabaseUrl || !config.supabaseAnonKey) {
        console.warn("[ConfigFactory] Missing Supabase credentials in config.");
        return null;
    }

    if (typeof window !== "undefined" && window.supabase) {
        return window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
            auth: {
                redirectTo: config.redirectUrl || window.location.origin
            }
        });
    }

    return null;
}

// FACTORY WITH PROTOTYPE
// Clones a shared base lesson prototype via Object.create() to save memory.
const baseLessonPrototype = {
    getEmbedUrl() {
        return `https://www.youtube.com/embed/${this.youtubeId}?rel=0`;
    },
    getFormattedTargetTime() {
        const mins = Math.floor(this.expectedSeconds / 60);
        const secs = String(this.expectedSeconds % 60).padStart(2, "0");
        return `${mins}:${secs}`;
    }
};

export function createLessonFromPrototype(overrides) {
    const lessonObj = Object.create(baseLessonPrototype);
    return Object.assign(lessonObj, overrides);
}

// FACTORY WITH BUILDER PATTERN
// Step-by-step fluent builder for assembling complex lesson modules.
export class LessonBuilder {
    constructor() {
        this.lesson = {
            id: "",
            number: "00",
            title: "Untitled Lesson",
            difficulty: "beginner",
            youtubeId: "",
            expectedSeconds: 180,
            rewardCharacterKey: "starter_bot",
            description: ""
        };
    }

    setId(id, number) {
        this.lesson.id = id;
        this.lesson.number = number;
        return this;
    }

    setTitle(title, description) {
        this.lesson.title = title;
        this.lesson.description = description;
        return this;
    }

    setVideo(youtubeId, expectedSeconds) {
        this.lesson.youtubeId = youtubeId;
        this.lesson.expectedSeconds = expectedSeconds;
        return this;
    }

    setGamification(difficulty, rewardCharacterKey) {
        this.lesson.difficulty = difficulty;
        this.lesson.rewardCharacterKey = rewardCharacterKey;
        return this;
    }

    build() {
        return createLessonFromPrototype(this.lesson);
    }
}

export function buildAllCourseLessons() {
    const lessons = [];
    youtubeLessonDictionary.forEach((item) => {
        const built = new LessonBuilder()
            .setId(item.id, item.number)
            .setTitle(item.title, item.description)
            .setVideo(item.youtubeId, item.expectedSeconds)
            .setGamification(item.difficulty, item.rewardCharacterKey)
            .build();
        lessons.push(built);
    });
    return lessons;
}

// FACTORY WITH SINGLETON
// Factory function backed by a closure that always returns the exact same reward engine.
const createRewardSingleton = (() => {
    let instance = null;

    return function getRewardEngineFactory() {
        if (!instance) {
            const toastFactory = new ToastNotificationFactory();
            instance = {
                createdAt: Date.now(),
                announceCompletion(xp, unlockedChar) {
                    const host = document.getElementById("toastContainer");
                    if (!host) return;

                    const xpToast = toastFactory.createSuccess(`Lesson Completed! +${xp} XP`);
                    host.appendChild(xpToast);
                    setTimeout(() => xpToast.remove(), 4000);

                    if (unlockedChar) {
                        const charToast = toastFactory.createCharacterAward(unlockedChar);
                        host.appendChild(charToast);
                        setTimeout(() => charToast.remove(), 5500);
                    }
                }
            };
        }
        return instance;
    };
})();

export const getRewardEngineFactory = createRewardSingleton;

// FACTORY WITH STRATEGY PATTERN
// Selects between SpeedBonusStrategy (2x XP) and StandardScoreStrategy (1x XP).
const SpeedBonusStrategy = {
    name: "SpeedBonusStrategy",
    calculate(basePoints) {
        return basePoints * 2; // Double XP when finished before timer expires
    }
};

const StandardScoreStrategy = {
    name: "StandardScoreStrategy",
    calculate(basePoints) {
        return basePoints;
    }
};

export function createScoreCalculatorFactory(finishedEarly) {
    return finishedEarly ? SpeedBonusStrategy : StandardScoreStrategy;
}

// FACTORY WITH DEPENDENCY INJECTION CONTAINER
// Central IoC container that registers and resolves shared factories/services.
export class ServiceContainer {
    constructor() {
        this.registrations = new Map();
        this.singletons = new Map();
    }

    register(name, factoryFn, { singleton = false } = {}) {
        this.registrations.set(name, { factoryFn, singleton });
        return this;
    }

    resolve(name) {
        const entry = this.registrations.get(name);
        if (!entry) {
            throw new Error(`[DI Container] Service "${name}" is not registered.`);
        }

        if (entry.singleton) {
            if (!this.singletons.has(name)) {
                this.singletons.set(name, entry.factoryFn(this));
            }
            return this.singletons.get(name);
        }

        return entry.factoryFn(this);
    }
}

// FACTORY WITH PLUGIN ARCHITECTURE
// Extensible application factory supporting .use(plugin) lifecycle hooks.
export function createCourseAppFactory(container) {
    const plugins = [];

    return {
        container,
        use(plugin) {
            if (plugin && typeof plugin.install === "function") {
                plugins.push(plugin);
            }
            return this;
        },
        async start() {
            for (const plugin of plugins) {
                await plugin.install(container);
            }
            return this;
        }
    };
}