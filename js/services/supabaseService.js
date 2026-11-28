import { apiClient } from "./apiClient.js";
import { LearnerModel } from "../factories/coreFactories.js?v=editable-profile";
import { createStreakReward } from "../factories/conditionalFactories.js?v=public-lessons";

// SUPABASE AUTH, STREAK, GAME, & FEEDBACK SERVICE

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

const avatarBucket = "jsbasics-avatars";

function ownsAvatarPath(userId, path) {
    if (typeof path !== "string" || !path.startsWith(userId + "/")) return false;
    return /^[a-f0-9-]{36}\.jpg$/.test(path.slice(userId.length + 1));
}

export function createSupabaseService(config) {
    let client = null;

    return {
        connect() {
            client ??= apiClient.connect(config);
            return Boolean(client);
        },

        // EMAIL & PASSWORD SIGN UP
        async signUpWithEmail(email, password, fullName, username) {
            if (!client) return { success: false, error: "Supabase keys not configured yet." };

            const { data, error } = await client.auth.signUp({
                email,
                password,
                options: {
                    data: { full_name: fullName, username },
                    emailRedirectTo: config.redirectUrl
                }
            });

            if (error) {
                const message = error.code === "unexpected_failure" && /database error/i.test(error.message)
                    ? "Could not create the account. Try a different username."
                    : error.message;
                return { success: false, error: message };
            }
            return { success: true, needsConfirmation: !data.session };
        },

        async loadProfileAvatar(userId, path) {
            if (!ownsAvatarPath(userId, path)) return null;
            const { data, error } = await client.storage.from(avatarBucket).download(path);
            if (error) throw error;
            return data;
        },

        async updateLearnerProfile({ userId, fullName, image }) {
            const { data: identity, error: identityError } = await client.auth.getUser();
            if (identityError) throw identityError;
            if (identity?.user?.id !== userId) throw new Error("Log in again before editing your profile.");

            const changes = { jsbasics_display_name: fullName };
            const previousPath = identity.user.user_metadata?.jsbasics_avatar_path;
            const bucket = image ? client.storage.from(avatarBucket) : null;
            let newPath;
            if (bucket) {
                newPath = userId + "/" + crypto.randomUUID() + ".jpg";
                const { error } = await bucket.upload(newPath, image, { contentType: "image/jpeg" });
                if (error) throw error;
                changes.jsbasics_avatar_path = newPath;
            }

            try {
                const { error } = await client.auth.updateUser({ data: changes });
                if (error) throw error;
            } catch (error) {
                if (bucket) await bucket.remove([newPath]).catch(() => {});
                throw error;
            }

            if (bucket && ownsAvatarPath(userId, previousPath)) {
                await bucket.remove([previousPath]).catch(() => {});
            }
        },

        async getUsername() {
            const { data, error } = await client.rpc("jsbasics_my_username");
            if (error) throw error;
            return data;
        },

        async claimUsername(username) {
            const { data, error } = await client.rpc("jsbasics_claim_username", { requested: username });
            if (error) throw error;
            return data;
        },

        async signInWithEmail(email, password) {
            if (!client) return { success: false, error: "The account service is unavailable." };
            const { error } = await client.auth.signInWithPassword({ email, password });
            return error ? { success: false, error: error.message } : { success: true };
        },

        async sendRecoveryCode(email) {
            const { error } = await client.auth.resetPasswordForEmail(email);
            if (error?.code === "user_not_found") return { success: true };
            return error ? { success: false, error: error.message } : { success: true };
        },

        async verifyRecoveryCode(email, token) {
            const { data, error } = await client.auth.verifyOtp({ email, token, type: "recovery" });
            if (error || !data?.session?.user?.id) {
                return { success: false, error: "That code could not be verified. Check it or request a new code." };
            }
            return { success: true, userId: data.session.user.id };
        },

        async resetPassword(verifiedUserId, password) {
            const { data: identity, error: identityError } = await client.auth.getUser();
            if (!verifiedUserId || identityError || identity?.user?.id !== verifiedUserId) {
                return { success: false, error: "Your recovery session has expired. Request a new code." };
            }
            const { error } = await client.auth.updateUser({ password });
            if (error) return { success: false, error: error.message };
            return { success: true };
        },

        async closeRecoverySession(verifiedUserId) {
            const { data, error: sessionError } = await client.auth.getSession();
            if (sessionError) throw sessionError;
            if (data?.session?.user?.id !== verifiedUserId) return;
            const { error } = await client.auth.signOut({ scope: "local" });
            if (error) throw error;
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
            const { error } = await client.auth.signOut();
            if (error) throw error;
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
                const { data: sessionData, error: sessionError } = await client.auth.getSession();
                if (sessionError) throw sessionError;
                const authUser = sessionData?.session?.user;

                if (authUser) {
                    try {
                        let { data: profile, error: readError } = await client
                            .from("profiles")
                            .select("*")
                            .eq("id", authUser.id)
                            .maybeSingle();
                        if (readError) throw readError;

                        let streakReward = null;
                        if (!profile) {
                            streakReward = createStreakReward(1);
                            const { data, error } = await client
                                .from("profiles")
                                .upsert({
                                    id: authUser.id,
                                    email: authUser.email,
                                    full_name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "Learner",
                                    points: streakReward.bonusXP,
                                    streak_count: 1,
                                    last_login_date: today,
                                    unlocked_characters: []
                                }, { onConflict: "id", ignoreDuplicates: true })
                                .select()
                                .maybeSingle();
                            if (error) throw error;
                            if (!data) {
                                const existing = await client.from("profiles").select("*").eq("id", authUser.id).single();
                                if (existing.error) throw existing.error;
                                profile = existing.data;
                                streakReward = null;
                            } else {
                                profile = data;
                            }
                        } else if (profile.last_login_date !== today) {
                            const nextStreak = profile.last_login_date === yesterday ? (profile.streak_count || 0) + 1 : 1;
                            streakReward = createStreakReward(nextStreak);
                            const { data, error } = await client
                                .from("profiles")
                                .update({
                                    streak_count: nextStreak,
                                    last_login_date: today,
                                    points: (profile.points || 0) + streakReward.bonusXP
                                })
                                .eq("id", authUser.id)
                                .select()
                                .single();
                            if (error) throw error;
                            profile = data;
                        }

                        return { learner: LearnerModel.fromSupabaseProfile(authUser, profile), streakReward };
                    } catch (profileError) {
                        return { learner: LearnerModel.fromSupabaseProfile(authUser), profileError };
                    }
                }
            }

            return { learner: LearnerModel.createGuest(), streakReward: null };
        },

        // FETCH COMPLETED LESSON IDS
        async getCompletedLessonIds(userId) {
            if (!client || userId === "guest") {
                return [];
            }

            const { data, error } = await client
                .from("completed_lessons")
                .select("lesson_id")
                .eq("user_id", userId);

            if (error) throw error;
            return data.map((row) => row.lesson_id);
        },

        // Record completion and update rewards.
        async recordLessonCompletion({ userId, lessonId, earnedPoints, finishedEarly, newCharacterId }) {
            if (!client || userId === "guest") {
                throw new Error("Log in or sign up to save progress.");
            }

            const { data: profile, error: profileError } = await client
                .from("profiles")
                .select("points, unlocked_characters")
                .eq("id", userId)
                .single();
            if (profileError) throw profileError;

            const { error: insertError } = await client
                .from("completed_lessons")
                .insert({
                    user_id: userId,
                    lesson_id: lessonId,
                    earned_points: earnedPoints,
                    finished_early: finishedEarly
                });
            if (insertError) throw insertError;

            const unlocked = new Set(profile.unlocked_characters ?? []);
            if (newCharacterId) unlocked.add(newCharacterId);
            const { data: updatedProfile, error: updateError } = await client
                .from("profiles")
                .update({
                    points: (profile.points ?? 0) + earnedPoints,
                    unlocked_characters: [...unlocked]
                })
                .eq("id", userId)
                .select()
                .single();
            if (updateError) throw updateError;
            return { ...updatedProfile, earned_points: earnedPoints };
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
