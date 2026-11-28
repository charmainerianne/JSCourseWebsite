export class VideoSectionRenderer {
    constructor(title, youtubeId) {
        this.title = title;
        this.youtubeId = youtubeId;
    }

    render(container) {
        const wrapper = document.createElement("div");
        const video = document.createElement("iframe");
        wrapper.className = "video-wrapper";
        video.src = "https://www.youtube.com/embed/" + this.youtubeId + "?rel=0";
        video.title = this.title + " walkthrough";
        video.loading = "lazy";
        video.allowFullscreen = true;
        wrapper.append(video);
        container.replaceChildren(wrapper);
    }
}

export class LearnerModel {
    constructor({ id, email, fullName, points, streakCount, unlockedCharacters, isGuest, avatarPath, providerAvatar }) {
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.points = points;
        this.streakCount = streakCount;
        this.unlockedCharacters = unlockedCharacters;
        this.isGuest = isGuest;
        this.avatarPath = avatarPath;
        this.providerAvatar = providerAvatar;
    }

    static fromSupabaseProfile(authUser, profileRow) {
        const metadata = authUser.user_metadata ?? {};
        const google = authUser.identities?.find(identity => identity.provider === "google")?.identity_data;
        const providerAvatar = google?.avatar_url || google?.picture
            || (authUser.app_metadata?.provider === "google" ? metadata.avatar_url || metadata.picture : null);
        const names = [metadata.jsbasics_display_name, profileRow?.full_name, metadata.full_name, metadata.name, authUser.email?.split("@")[0]];
        const fullName = names.find(name => typeof name === "string" && name.trim())?.trim() || "Learner";
        return new LearnerModel({
            id: authUser.id,
            email: authUser.email,
            fullName,
            points: profileRow?.points ?? 0,
            streakCount: profileRow?.streak_count ?? 1,
            unlockedCharacters: profileRow?.unlocked_characters ?? [],
            avatarPath: metadata.jsbasics_avatar_path,
            providerAvatar,
            isGuest: false
        });
    }

    static createGuest() {
        return new LearnerModel({
            id: "guest",
            email: "",
            fullName: "Guest Learner",
            points: 0,
            streakCount: 0,
            unlockedCharacters: [],
            isGuest: true
        });
    }
}

// Factory, each call creates timer with deadline and interval.
export function createPaceTimer(seconds, onTick, onExpire) {
    let deadline = null;
    let interval;

    function stop() {
        clearInterval(interval);
        deadline = null;
    }

    return {
        start() {
            stop();
            deadline = Date.now() + seconds * 1000;
            onTick(seconds);
            interval = setInterval(() => {
                const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
                onTick(remaining);
                if (remaining === 0) {
                    stop();
                    onExpire();
                }
            }, 200);
        },
        stop,
        isFinishedEarly() {
            return deadline !== null && Date.now() < deadline;
        }
    };
}

export class ToastNotificationFactory {
    create(message, type) {
        const toast = document.createElement("div");
        toast.className = "toast-banner toast-" + type;
        toast.textContent = message;
        return toast;
    }

    createSuccess(message) {
        return this.create(message, "success");
    }

    createCharacterAward(character) {
        return this.create("Companion unlocked: " + character.name, "award");
    }

    createError(message) {
        return this.create(message, "error");
    }
}
