import { createCharacterByKey, characterCreatorMap } from "../factories/conditionalFactories.js?v=six-companions";

const standing = "M38 53 29 68l-8 7q-2 4 3 5 5 0 12-8l1 21-3 6q4 4 9 0l5-16 5 16q6 4 9 0l-3-7 1-20q7 8 12 8 5-1 3-5l-8-7-9-15Z";

const poses = {
    byte_fox: {
        body: "m35 52-8 11-10-6q-6-1-5 4l16 12 8-5 9 10-11 6 10 13q4 4 7 0l-6-11 12-4 11 13q5 2 6-2L63 74l-8-12 8-4 11 8q5 0 3-5L64 49l-13 7Z",
        detail: '<path class="terminal-speed" d="M72 15h17M77 27h17M73 39h15"/>'
    },
    syntax_owl: {
        body: standing,
        detail: '<path class="terminal-glasses" d="M27 31h16q3 0 3 3v9q0 3-3 3H27q-3 0-3-3v-9q0-3 3-3Zm26 0h16q3 0 3 3v9q0 3-3 3H53q-3 0-3-3v-9q0-3 3-3Zm-7 6h4"/>'
    },
    loop_dragon: {
        body: "M37 53 22 45l-7-8q-5-2-5 3l8 13 16 10 1 18-12 16q1 5 7 4l18-17 18 17q6 1 7-4L61 81l1-18 16-10 8-13q0-5-5-3l-7 8-15 8Z",
        detail: '<path class="terminal-star" d="M9 64q2 8 10 10-8 2-10 10-2-8-9-10 7-2 9-10Zm77-4q2 6 9 8-7 2-9 8-2-6-8-8 6-2 8-8Z"/>'
    },
    async_cat: {
        body: "M38 52 28 68l-10 2q-4 2-2 6h15l7-6-1 19-5 9q3 5 9 1l7-15 7 15q6 4 9-1l-5-9-1-19 9 4 10-12q1-4-3-5l-9 9-7-14Z",
        detail: '<path class="terminal-frame" d="m21 13 3-8 11 8m27 0 10-8 3 8"/>'
    },
    scope_sage: {
        body: "M38 53 30 66l-1 13q1 5 6 3l3-10-1 19-4 8q4 4 10 0l5-18 5 18q6 4 10 0l-4-8 1-21 12-11 4-14q-1-6-6-4l-5 12-7 5Z",
        detail: '<path class="terminal-glasses" d="M24 34h19v12H24Zm29 0h19v12H53Zm-10 4h10"/><path class="terminal-star" d="M10 26q2 5 7 7-5 1-7 7-2-6-7-7 5-2 7-7Z"/>'
    },
    array_spark: {
        body: "M37 53 23 60l-10-2q-6 2-2 6l13 4 11-4 3 14-10 10 8 9q5 3 7-2l-4-6 11-8 11 7 1 9q5 4 8-1l-1-13-11-9 3-13 14 2 12-8q2-5-4-5l-10 5-15-2Z",
        detail: '<path class="terminal-star" d="M86 14q2 5 7 7-5 1-7 7-2-6-7-7 5-2 7-7ZM11 76q2 5 7 7-5 1-7 7-2-6-7-7 5-2 7-7Z"/>'
    }
};

function createCompanionArt(character) {
    const figure = document.createElement("span");
    const pose = poses[character.id];
    figure.className = "companion-art " + character.id;
    figure.setAttribute("aria-hidden", "true");
    figure.innerHTML = `<svg viewBox="0 0 96 106" focusable="false">
        <g class="terminal-head">
            <rect class="terminal-screen" x="16" y="12" width="64" height="44" rx="4"/>
            <path class="terminal-code" d="M23 21h16m6 0h8m-30 6h28m6 0h15m-49 6h8m5 0h39m-52 6h25m5 0h13m-39 6h8m5 0h32m-49 5h19m6 0h11"/>
        </g>
        <path class="terminal-body" d="${pose.body}"/>
        ${pose.detail ?? ""}
    </svg>`;
    return figure;
}

export function renderGamificationHUD(learner, previousCharacters = learner.unlockedCharacters) {
    document.getElementById("headerStreakCount").textContent = learner.streakCount + "d";
    document.getElementById("headerPointsCount").textContent = learner.points + " XP";
    document.querySelectorAll("[data-member-stat]").forEach(stat => {
        stat.hidden = learner.isGuest;
    });
    const collection = document.getElementById("companionCollection");
    const shelf = document.getElementById("characterTrophyShelf");
    const avatar = document.getElementById("headerActiveAvatar");
    const avatarLink = document.getElementById("companionProfileLink");
    document.getElementById("companionSignInNotice").hidden = !learner.isGuest;
    collection.hidden = learner.isGuest;

    if (learner.isGuest) {
        avatarLink.hidden = true;
        avatar.replaceChildren();
        avatar.classList.remove("celebrate");
        shelf.replaceChildren();
        return;
    }

    const unlocked = (learner.unlockedCharacters ?? []).filter(key => Object.hasOwn(characterCreatorMap, key));
    const latest = createCharacterByKey(unlocked.at(-1));
    avatarLink.hidden = !latest;
    avatar.replaceChildren();
    avatar.classList.toggle("celebrate", Boolean(latest && !previousCharacters?.includes(latest.id)));
    if (latest) {
        avatar.append(createCompanionArt(latest));
        avatar.title = "Active companion: " + latest.name;
        avatar.setAttribute("role", "img");
        avatar.setAttribute("aria-label", avatar.title);
    }

    const cards = Object.keys(characterCreatorMap).map(key => {
        const character = createCharacterByKey(key);
        const card = document.createElement("div");
        const name = document.createElement("strong");
        const detail = document.createElement("small");
        const isUnlocked = unlocked.includes(key);
        card.className = isUnlocked ? "character-card" : "character-card locked-character";
        name.textContent = character.name;
        detail.textContent = isUnlocked ? character.rarity : "Locked";
        card.append(createCompanionArt(character), name, detail);
        return card;
    });
    shelf.replaceChildren(...cards);
}
