// Keep IDs stable DON'T CHANGE anything because they are used in localstorage (completion & streaks).
const characters = {
    byte_fox: { name: "Luma", rarity: "Rare" },
    syntax_owl: { name: "Moxie", rarity: "Rare" },
    loop_dragon: { name: "Volt", rarity: "Epic" },
    scope_sage: { name: "Juno", rarity: "Rare" },
    async_cat: { name: "Wisp", rarity: "Legendary" },
    array_spark: { name: "Pixel", rarity: "Epic" }
};

export const characterCreatorMap = characters;

export function createCharacterByKey(key) {
    return Object.hasOwn(characters, key) ? { id: key, ...characters[key] } : null;
}

export function createStreakReward(days) {
    if (days >= 14) return { bonusXP: 100 };
    if (days >= 7) return { bonusXP: 50 };
    if (days >= 3) return { bonusXP: 25 };
    return { bonusXP: 10 };
}

export const courseLessons = [
    {
        "id": "variables",
        "number": "01",
        "title": "Variables, Data Types & Operators",
        "youtubeId": "W6NZfCO5SIk",
        "rewardCharacterKey": "byte_fox",
        "description": "Learn const, let, primitive types, and strict comparison operators."
    },
    {
        "id": "conditionals",
        "number": "02",
        "title": "Conditionals & Logic",
        "youtubeId": "IsG4Xd6LlsM",
        "rewardCharacterKey": "syntax_owl",
        "description": "Control execution flow using if/else, ternary expressions, and switch statements."
    },
    {
        "id": "loops",
        "number": "03",
        "title": "Loops & Iteration",
        "youtubeId": "s9wW2PpJsmQ",
        "rewardCharacterKey": "loop_dragon",
        "description": "Automate repetitive tasks cleanly with for, while, and for...of loops."
    },
    {
        "id": "functions",
        "number": "04",
        "title": "Functions & Scope",
        "youtubeId": "N8ap4k_1QEQ",
        "rewardCharacterKey": "scope_sage",
        "description": "Build reusable arrow functions, default parameters, and lexical closures."
    },
    {
        "id": "arrays",
        "number": "05",
        "title": "Arrays & Objects",
        "youtubeId": "R8rmfD9Y5-c",
        "rewardCharacterKey": "array_spark",
        "description": "Transform collections with map(), filter(), destructuring, and object literals."
    },
    {
        "id": "dom",
        "number": "06",
        "title": "DOM & Event Handling",
        "youtubeId": "5fb2aPlgoys",
        "rewardCharacterKey": "async_cat",
        "description": "Select DOM nodes, toggle classes, and respond to user events dynamically."
    }
];
