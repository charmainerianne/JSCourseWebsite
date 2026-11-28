function createCache() {
    const values = new Map();
    return {
        get(key, load) {
            if (!values.has(key)) values.set(key, load());
            return values.get(key);
        }
    };
}

export const courseCache = createCache();
