// CORE FACTORY PATTERNS

// SIMPLE FACTORY
export class LessonCardFactory {
    static create(type, data) {
        switch (type) {
            case "video":
                return {
                    type: "video",
                    title: data.title,
                    embedUrl: `https://www.youtube.com/embed/${data.youtubeId}`,
                    expectedSeconds: data.expectedSeconds || 180
                };
            case "code":
                return {
                    type: "code",
                    title: data.title,
                    snippet: data.code || "// No snippet provided"
                };
            case "note":
            default:
                return {
                    type: "note",
                    title: data.title,
                    summary: data.description || ""
                };
        }
    }
}

// FACTORY METHOD
export class BaseSectionRenderer {
    constructor(title) {
        this.title = title;
    }

    createElement() {
        throw new Error("Subclasses must implement createElement()");
    }

    render(container) {
        const element = this.createElement();
        if (container) {
            container.innerHTML = "";
            container.appendChild(element);
        }
        return element;
    }
}

export class VideoSectionRenderer extends BaseSectionRenderer {
    constructor(title, youtubeId) {
        super(title);
        this.youtubeId = youtubeId;
    }

    createElement() {
        const wrapper = document.createElement("div");
        wrapper.className = "video-wrapper";
        wrapper.innerHTML = `
            <iframe 
                src="https://www.youtube.com/embed/${this.youtubeId}?rel=0" 
                title="${this.title}"
                frameborder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowfullscreen>
            </iframe>
        `;
        return wrapper;
    }
}

export class QuizSectionRenderer extends BaseSectionRenderer {
    constructor(title, questionCount) {
        super(title);
        this.questionCount = questionCount;
    }

    createElement() {
        const box = document.createElement("div");
        box.className = "quiz-banner";
        box.innerHTML = `<strong>${this.title}</strong> — ${this.questionCount} quick questions ready.`;
        return box;
    }
}

// ABSTRACT FACTORY
class LightWidgetFactory {
    createBadge(text) {
        const span = document.createElement("span");
        span.className = "badge";
        span.style.backgroundColor = "#e8f5e9";
        span.style.color = "#1b5e20";
        span.textContent = text;
        return span;
    }

    createRewardCard(character) {
        const div = document.createElement("div");
        div.className = "character-card";
        div.style.backgroundColor = "#ffffff";
        div.innerHTML = `<span class="char-emoji">${character.icon}</span><strong>${character.name}</strong><small>${character.rarity}</small>`;
        return div;
    }
}

class DarkWidgetFactory {
    createBadge(text) {
        const span = document.createElement("span");
        span.className = "badge";
        span.style.backgroundColor = "#2e4a31";
        span.style.color = "#a5d6a7";
        span.textContent = text;
        return span;
    }

    createRewardCard(character) {
        const div = document.createElement("div");
        div.className = "character-card";
        div.style.backgroundColor = "#1a271c";
        div.innerHTML = `<span class="char-emoji">${character.icon}</span><strong>${character.name}</strong><small>${character.rarity}</small>`;
        return div;
    }
}

export function getThemeWidgetFactory(isDarkMode) {
    return isDarkMode ? new DarkWidgetFactory() : new LightWidgetFactory();
}

// STATIC FACTORY
export class LearnerModel {
    constructor({ id, email, fullName, points, streakCount, unlockedCharacters, isGuest }) {
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.points = points;
        this.streakCount = streakCount;
        this.unlockedCharacters = unlockedCharacters;
        this.isGuest = isGuest;
    }

    static fromSupabaseProfile(authUser, profileRow) {
        return new LearnerModel({
            id: authUser.id,
            email: authUser.email,
            fullName: profileRow?.full_name || authUser.user_metadata?.full_name || authUser.email.split("@")[0],
            points: profileRow?.points ?? 0,
            streakCount: profileRow?.streak_count ?? 1,
            unlockedCharacters: profileRow?.unlocked_characters ?? ["starter_bot"],
            isGuest: false
        });
    }

    static createGuest() {
        return new LearnerModel({
            id: "guest",
            email: "",
            fullName: "Guest Learner",
            points: 0,
            streakCount: 1,
            unlockedCharacters: ["starter_bot"],
            isGuest: true
        });
    }
}

// FUNCTION FACTORY
export function createPaceTimer(expectedSeconds, onTick, onExpire) {
    let remaining = expectedSeconds;
    let elapsed = 0;
    let intervalId = null;

    return {
        start() {
            this.stop();
            remaining = expectedSeconds;
            elapsed = 0;
            if (onTick) onTick(remaining, elapsed);

            intervalId = setInterval(() => {
                elapsed += 1;
                remaining = Math.max(0, expectedSeconds - elapsed);
                if (onTick) onTick(remaining, elapsed);
                if (remaining === 0 && onExpire) {
                    onExpire();
                }
            }, 1000);
        },
        stop() {
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
        },
        isFinishedEarly() {
            return elapsed > 0 && elapsed <= expectedSeconds;
        },
        getElapsedSeconds() {
            return elapsed;
        }
    };
}

// CLASS-BASED FACTORY
export class ToastNotificationFactory {
    constructor(containerId = "toastContainer") {
        this.containerId = containerId;
    }

    _buildToast(message, type) {
        const toast = document.createElement("div");
        toast.className = `toast-banner toast-${type}`;
        toast.textContent = message;
        return toast;
    }

    createSuccess(msg) {
        return this._buildToast(`✅ ${msg}`, "success");
    }

    createStreakAlert(days) {
        return this._buildToast(`🔥 ${days}-Day Learning Streak Active!`, "streak");
    }

    createCharacterAward(character) {
        return this._buildToast(`🎉 Speed Bonus! Unlocked Gizmo Companion: ${character.icon} ${character.name}!`, "award");
    }

    createError(msg) {
        return this._buildToast(`⚠️ ${msg}`, "error");
    }
}

// CONSTRUCTOR FACTORY
export function CharacterAward(id, name, role, icon, rarity = "Common") {
    this.id = id;
    this.name = name;
    this.role = role;
    this.icon = icon;
    this.rarity = rarity;
    this.unlocked = false;

    this.unlock = function () {
        this.unlocked = true;
        return this;
    };

    this.getSummary = function () {
        return `${this.icon} ${this.name} (${this.rarity}) — ${this.role}`;
    };
}