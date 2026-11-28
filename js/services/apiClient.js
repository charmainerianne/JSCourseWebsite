import { createConfiguredSupabaseFactory } from "../factories/advancedFactories.js?v=six-companions";

let client;

export const apiClient = {
    connect(config) {
        return client ??= createConfiguredSupabaseFactory(config);
    }
};
