import { createConfiguredSupabaseFactory } from "../factories/advancedFactories.js";
import { LearnerModel } from "../factories/coreFactories.js";
import { createStreakReward } from "../factories/conditionalFactories.js";

// SUPABASE AUTH, STREAK, GAMIFICATION & FEEDBACK SERVICE

const GUEST_STORAGE_KEY = "jsbasics_guest_state";

function getTodayDateString() {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offsetMs).toISOString().split("T")[0];
}

function getYesterdayDateString() {
    const now = new Date();
    now.setDate(now.getDate() - 1);
    const offsetMs = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offsetMs).toISOString().split("T")[0];
}

export function createSupabaseService(config) {
    // Factory with Configuration
    const client = createConfiguredSupabaseFactory(config);

    function loadGuestState() {
        try {
            const raw = localStorage.getItem(GUEST_STORAGE_KEY);
            if (raw) return JSON.parse(raw);
        } catch (err) {
            console.warn("Could not read guest state:", err);
        }
        return {
            points: 0,
            streak_count: 1,
            last_login_date: getTodayDateString(),
            unlocked_characters: ["starter_bot"],
            completed_lessons: []
        };
    }

    function saveGuestState(state) {
        try {
            localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            console.warn("Could not save guest state:", err);
        }
    }

    return {
        client,

        // EMAIL & PASSWORD SIGN UP
        async signUpWithEmail(email, password, fullName) {
            if (!client) return { success: false, error: "Supabase keys not configured yet." };

            const { data, error } = await client.auth.signUp({
                email,
                password,
                options: {
                    data: { full_name: fullName }
                }
            });

            if (error) return { success: false, error: error.message };
            return { success: true, user: data.user };
        },

        // EMAIL & PASSWORD LOGIN
        async signInWithEmail(email, password) {
            if (!client) return { success: false, error: "Supabase keys not configured yet." };

            const { data, error } = await client.auth.signInWithPassword({
                email,
                password
            });

            if (error) return { success: false, error: error.message };
            return { success: true, user: data.user };
        },

        // GOOGLE OAUTH LOGIN / SIGN UP
        async signInWithGoogle() {
            if (!client) return { success: false, error: "Supabase keys not configured yet." };

            const { error } = await client.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: config.redirectUrl
                }
            });

            if (error) return { success: false, error: error.message };
            return { success: true };
        },

        // LOGOUT
        async signOut() {
            if (!client) return;
            await client.auth.signOut();
        },

        // AUTH STATE LISTENER
        onAuthStateChange(callback) {
            if (!client) return;
            client.auth.onAuthStateChange((_event, session) => {
                callback(session?.user || null);
            });
        },

        // LOAD LEARNER PROFILE & UPDATE DAILY LOGIN STREAK
        async getActiveLearnerWithStreak() {
            const today = getTodayDateString();
            const yesterday = getYesterdayDateString();

            // Check if Supabase is configured and a user is signed in
            if (client) {
                const { data: sessionData } = await client.auth.getSession();
                const authUser = sessionData?.session?.user;

                if (authUser) {
                    let { data: profile, error } = await client
                        .from("profiles")
                        .select("*")
                        .eq("id", authUser.id)
                        .single();

                    let streakReward = null;

                    // Create profile row on first ever login
                    if (error || !profile) {
                        streakReward = createStreakReward(1);
                        const newProfile = {
                            id: authUser.id,
                            email: authUser.email,
                            full_name: authUser.user_metadata?.full_name || authUser.email.split("@")[0],
                            points: streakReward.bonusXP,
                            streak_count: 1,
                            last_login_date: today,
                            unlocked_characters: ["starter_bot"]
                        };

                        const { data: inserted } = await client
                            .from("profiles")
                            .insert(newProfile)
                            .select()
                            .single();

                        profile = inserted || newProfile;
                    } else if (profile.last_login_date !== today) {
                        // Calculate day streak
                        const nextStreak = profile.last_login_date === yesterday
                            ? (profile.streak_count || 0) + 1
                            : 1;

                        streakReward = createStreakReward(nextStreak);
                        const updatedPoints = (profile.points || 0) + streakReward.bonusXP;

                        const { data: updated } = await client
                            .from("profiles")
                            .update({
                                streak_count: nextStreak,
                                last_login_date: today,
                                points: updatedPoints
                            })
                            .eq("id", authUser.id)
                            .select()
                            .single();

                        if (updated) profile = updated;
                    }

                    // Static Factory
                    const learner = LearnerModel.fromSupabaseProfile(authUser, profile);
                    return { learner, streakReward };
                }
            }

            // Guest Learner (stored locally in browser)
            const guestState = loadGuestState();
            let streakReward = null;

            if (guestState.last_login_date !== today) {
                guestState.streak_count = guestState.last_login_date === yesterday
                    ? (guestState.streak_count || 0) + 1
                    : 1;
                streakReward = createStreakReward(guestState.streak_count);
                guestState.points = (guestState.points || 0) + streakReward.bonusXP;
                guestState.last_login_date = today;
                saveGuestState(guestState);
            }

            const guestLearner = LearnerModel.createGuest();
            guestLearner.points = guestState.points;
            guestLearner.streakCount = guestState.streak_count;
            guestLearner.unlockedCharacters = guestState.unlocked_characters;

            return { learner: guestLearner, streakReward };
        },

        // FETCH COMPLETED LESSON IDS
        async getCompletedLessonIds(userId) {
            if (!client || userId === "guest") {
                return loadGuestState().completed_lessons || [];
            }

            const { data, error } = await client
                .from("completed_lessons")
                .select("lesson_id")
                .eq("user_id", userId);

            if (error || !data) return [];
            return data.map((row) => row.lesson_id);
        },

        // RECORD COMPLETED LESSON, XP POINTS & GIZMO CHARACTER UNLOCK
        async recordLessonCompletion({ userId, lessonId, earnedPoints, finishedEarly, newCharacterId }) {
            if (!client || userId === "guest") {
                const state = loadGuestState();
                if (!state.completed_lessons.includes(lessonId)) {
                    state.completed_lessons.push(lessonId);
                    state.points += earnedPoints;
                }
                if (newCharacterId && !state.unlocked_characters.includes(newCharacterId)) {
                    state.unlocked_characters.push(newCharacterId);
                }
                saveGuestState(state);
                return state;
            }

            // Insert lesson completion (ignore duplicate if already done)
            const { error: insertErr } = await client
                .from("completed_lessons")
                .insert({
                    user_id: userId,
                    lesson_id: lessonId,
                    earned_points: earnedPoints,
                    finished_early: finishedEarly
                });

            const { data: profile } = await client
                .from("profiles")
                .select("*")
                .eq("id", userId)
                .single();

            if (!profile) return null;

            const currentChars = Array.isArray(profile.unlocked_characters)
                ? [...profile.unlocked_characters]
                : ["starter_bot"];

            if (newCharacterId && !currentChars.includes(newCharacterId)) {
                currentChars.push(newCharacterId);
            }

            const addedPoints = insertErr ? 0 : earnedPoints;
            const { data: updatedProfile } = await client
                .from("profiles")
                .update({
                    points: (profile.points || 0) + addedPoints,
                    unlocked_characters: currentChars
                })
                .eq("id", userId)
                .select()
                .single();

            return updatedProfile;
        },

        // SUBMIT FEEDBACK FORM TO SUPABASE
        async submitFeedback(name, email, message) {
            if (!client) {
                return { success: false, error: "Supabase not configured yet." };
            }

            const { error } = await client
                .from("feedback")
                .insert({ name, email, message });

            if (error) {
                console.error("[Supabase] Feedback insert error:", error);
                return { success: false, error: error.message };
            }

            return { success: true };
        }
    };
}