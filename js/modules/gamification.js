import { getThemeWidgetFactory, ToastNotificationFactory } from "../factories/coreFactories.js";
import { characterCreatorMap, createCharacterByKey } from "../factories/conditionalFactories.js";

// GAMIFICATION PLUGINS (STREAKS, XP HUD & GIZMO CHARACTER TROPHY SHELF)

export function renderGamificationHUD(learner) {
    const streakEl = document.getElementById("headerStreakCount");
    const pointsEl = document.getElementById("headerPointsCount");
    const avatarEl = document.getElementById("headerActiveAvatar");

    if (streakEl) streakEl.textContent = `${learner.streakCount}d`;
    if (pointsEl) pointsEl.textContent = `${learner.points} XP`;

    if (avatarEl) {
        const unlocked = learner.unlockedCharacters || ["starter_bot"];
        const latestKey = unlocked[unlocked.length - 1] || "starter_bot";
        const latestChar = createCharacterByKey(latestKey);
        avatarEl.textContent = latestChar.icon;
        avatarEl.title = `Active Companion: ${latestChar.name}`;
    }

    renderCharacterTrophyShelf(learner.unlockedCharacters || ["starter_bot"]);
}

export function renderCharacterTrophyShelf(unlockedKeys = ["starter_bot"]) {
    const shelf = document.getElementById("characterTrophyShelf");
    if (!shelf) return;

    const isDark = document.body.classList.contains("dark-mode");
    // Abstract Factory (creates light or dark themed widget families)
    const widgetFactory = getThemeWidgetFactory(isDark);

    shelf.innerHTML = "";

    Object.keys(characterCreatorMap).forEach((key) => {
        const char = createCharacterByKey(key);
        const isUnlocked = unlockedKeys.includes(key);

        if (isUnlocked) {
            char.unlock();
        }

        const card = widgetFactory.createRewardCard(char);
        if (!isUnlocked) {
            card.classList.add("locked-character");
            card.title = "Finish a lesson before the pace timer runs out to unlock!";
        }

        shelf.appendChild(card);
    });
}

// Daily Login Streak Plugin
export const StreakPlugin = {
    name: "StreakPlugin",
    async install(container) {
        const state = container.resolve("appState");
        const toastFactory = new ToastNotificationFactory();

        if (state.streakReward) {
            const host = document.getElementById("toastContainer");
            if (host) {
                const alert = toastFactory.createStreakAlert(state.learner.streakCount);
                host.appendChild(alert);
                setTimeout(() => alert.remove(), 4500);
            }
        }
    }
};

// Gizmo Character Awards Plugin
export const GizmoCharacterPlugin = {
    name: "GizmoCharacterPlugin",
    async install(container) {
        const state = container.resolve("appState");
        renderGamificationHUD(state.learner);

        // Re-render themed if Dark Mode is clicked/toggled
        const themeBtn = document.getElementById("themeToggle");
        if (themeBtn) {
            themeBtn.addEventListener("click", () => {
                setTimeout(() => {
                    renderCharacterTrophyShelf(state.learner.unlockedCharacters);
                }, 0);
            });
        }
    }
};