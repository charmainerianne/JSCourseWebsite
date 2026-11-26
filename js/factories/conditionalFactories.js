import { CharacterAward } from "./coreFactories.js";

// CONDITIONAL & LOOKUP FACTORY PATTERNS (#8 - #12)

// FACTORY FUNCTION WITH SWITCH
// Uses a switch statement to generate sidebar difficulty badges.
export function createSidebarBadge(difficulty) {
    switch (difficulty) {
        case "beginner":
            return { label: "Beginner", bgColor: "#e8f5e9", textColor: "#2e7d32" };
        case "intermediate":
            return { label: "Intermediate", bgColor: "#fff8e1", textColor: "#f57f17" };
        case "advanced":
            return { label: "Advanced", bgColor: "#fce4ec", textColor: "#c2185b" };
        default:
            return { label: "Core", bgColor: "#eceff1", textColor: "#455a64" };
    }
}

// FACTORY FUNCTION WITH IF / ELSE
// Uses if / else if / else branches to calculate daily login streak rewards.
export function createStreakReward(streakDays) {
    if (streakDays >= 14) {
        return {
            tier: "Legendary Scholar",
            bonusXP: 100,
            flame: "🔥🔥🔥",
            message: "14+ day streak! Maximum daily XP multiplier unlocked."
        };
    } else if (streakDays >= 7) {
        return {
            tier: "Weekly Warrior",
            bonusXP: 50,
            flame: "🔥🔥",
            message: "7-day streak! +50 bonus XP awarded today."
        };
    } else if (streakDays >= 3) {
        return {
            tier: "Consistent Coder",
            bonusXP: 25,
            flame: "🔥",
            message: "3-day streak! Keep momentum going."
        };
    } else {
        return {
            tier: "Fresh Starter",
            bonusXP: 10,
            flame: "✨",
            message: "Welcome back! Log in tomorrow to build your streak."
        };
    }
}

// FACTORY WITH OBJECT MAPPING
export const characterCreatorMap = {
    starter_bot: () => new CharacterAward("starter_bot", "BitBot", "Starter Guide", "🤖", "Starter"),
    byte_fox: () => new CharacterAward("byte_fox", "Byte the Fox", "Speed Runner", "🦊", "Rare"),
    syntax_owl: () => new CharacterAward("syntax_owl", "Syntax Owl", "Logic Master", "🦉", "Rare"),
    loop_dragon: () => new CharacterAward("loop_dragon", "Loop Dragon", "Iteration Beast", "🐉", "Epic"),
    async_cat: () => new CharacterAward("async_cat", "Async Neko", "DOM Ninja", "🐱‍👤", "Legendary")
};

export function createCharacterByKey(key) {
    const creator = characterCreatorMap[key] || characterCreatorMap.starter_bot;
    return creator();
}

// FACTORY WITH DICTIONARY / LOOKUP TABLE
export const youtubeLessonDictionary = new Map([
    [
        "variables",
        {
            id: "variables",
            number: "01",
            title: "Variables, Data Types & Operators",
            difficulty: "beginner",
            youtubeId: "W6NZfCO5SIk",
            expectedSeconds: 180,
            rewardCharacterKey: "byte_fox",
            description: "Learn const, let, primitive types, and strict comparison operators."
        }
    ],
    [
        "conditionals",
        {
            id: "conditionals",
            number: "02",
            title: "Conditionals & Logic",
            difficulty: "beginner",
            youtubeId: "IsG4Xd6LlsM",
            expectedSeconds: 150,
            rewardCharacterKey: "syntax_owl",
            description: "Control execution flow using if/else, ternary expressions, and switch statements."
        }
    ],
    [
        "loops",
        {
            id: "loops",
            number: "03",
            title: "Loops & Iteration",
            difficulty: "beginner",
            youtubeId: "s9wW2PpJsmQ",
            expectedSeconds: 180,
            rewardCharacterKey: "loop_dragon",
            description: "Automate repetitive tasks cleanly with for, while, and for...of loops."
        }
    ],
    [
        "functions",
        {
            id: "functions",
            number: "04",
            title: "Functions & Scope",
            difficulty: "intermediate",
            youtubeId: "N8ap4k_1QEQ",
            expectedSeconds: 200,
            rewardCharacterKey: "syntax_owl",
            description: "Build reusable arrow functions, default parameters, and lexical closures."
        }
    ],
    [
        "dom",
        {
            id: "dom",
            number: "05",
            title: "DOM & Event Handling",
            difficulty: "intermediate",
            youtubeId: "5fb2aPlgoys",
            expectedSeconds: 210,
            rewardCharacterKey: "async_cat",
            description: "Select DOM nodes, toggle classes, and respond to user events dynamically."
        }
    ],
    [
        "arrays",
        {
            id: "arrays",
            number: "06",
            title: "Arrays & Objects",
            difficulty: "advanced",
            youtubeId: "R8rmfD9Y5-c",
            expectedSeconds: 240,
            rewardCharacterKey: "loop_dragon",
            description: "Transform collections with map(), filter(), destructuring, and object literals."
        }
    ]
]);

export function createLessonFromDictionary(topicId) {
    const entry = youtubeLessonDictionary.get(topicId) || youtubeLessonDictionary.get("variables");
    return {
        ...entry,
        badge: createSidebarBadge(entry.difficulty),
        rewardCharacter: createCharacterByKey(entry.rewardCharacterKey)
    };
}

// FACTORY WITH REGISTRATION
// Allows dynamic registration of new lesson block types at runtime.
export class LessonBlockRegistry {
    constructor() {
        this.creators = new Map();
    }

    register(type, creatorFn) {
        this.creators.set(type, creatorFn);
        return this;
    }

    create(type, payload) {
        const creator = this.creators.get(type);
        if (!creator) {
            throw new Error(`No lesson block creator registered for type: "${type}"`);
        }
        return creator(payload);
    }
}

export const defaultBlockRegistry = new LessonBlockRegistry()
    .register("video", (data) => ({ kind: "video", url: `https://www.youtube.com/embed/${data.youtubeId}` }))
    .register("challenge", (data) => ({ kind: "challenge", prompt: data.prompt, bonusXP: 50 }));