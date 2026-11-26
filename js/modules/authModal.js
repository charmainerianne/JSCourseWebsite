import { ToastNotificationFactory } from "../factories/coreFactories.js";

// SUPABASE AUTH MODAL (EMAIL/PASSWORD + GOOGLE OAUTH)

export function initAuthModal({ supabaseService, onAuthSuccess }) {
    const openAuthBtn = document.getElementById("openAuthModalBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const modalOverlay = document.getElementById("authModalOverlay");
    const closeModalBtn = document.getElementById("closeAuthModalBtn");

    const authForm = document.getElementById("supabaseAuthForm");
    const authModalTitle = document.getElementById("authModalTitle");
    const authNameGroup = document.getElementById("authNameGroup");
    const authFullNameInput = document.getElementById("authFullName");
    const authEmailInput = document.getElementById("authEmail");
    const authPasswordInput = document.getElementById("authPassword");
    const authSubmitBtn = document.getElementById("authSubmitBtn");
    const toggleAuthModeBtn = document.getElementById("toggleAuthModeBtn");
    const authModePrompt = document.getElementById("authModePrompt");
    const googleSignInBtn = document.getElementById("googleSignInBtn");
    const authErrorMsg = document.getElementById("authErrorMsg");

    const toastFactory = new ToastNotificationFactory();
    let isSignUpMode = false;

    function showToast(toastEl) {
        const host = document.getElementById("toastContainer");
        if (!host) return;
        host.appendChild(toastEl);
        setTimeout(() => toastEl.remove(), 4000);
    }

    function openModal() {
        if (!modalOverlay) return;
        if (authErrorMsg) authErrorMsg.textContent = "";
        modalOverlay.classList.remove("hidden");
    }

    function closeModal() {
        if (!modalOverlay) return;
        modalOverlay.classList.add("hidden");
    }

    function updateFormModeUI() {
        if (authErrorMsg) authErrorMsg.textContent = "";
        if (isSignUpMode) {
            if (authModalTitle) authModalTitle.textContent = "Create Learner Account";
            if (authNameGroup) authNameGroup.classList.remove("hidden");
            if (authSubmitBtn) authSubmitBtn.textContent = "Sign Up";
            if (authModePrompt) authModePrompt.textContent = "Already have an account?";
            if (toggleAuthModeBtn) toggleAuthModeBtn.textContent = "Log In";
        } else {
            if (authModalTitle) authModalTitle.textContent = "Welcome Back";
            if (authNameGroup) authNameGroup.classList.add("hidden");
            if (authSubmitBtn) authSubmitBtn.textContent = "Log In";
            if (authModePrompt) authModePrompt.textContent = "Don't have an account yet?";
            if (toggleAuthModeBtn) toggleAuthModeBtn.textContent = "Sign Up";
        }
    }

    if (openAuthBtn) openAuthBtn.addEventListener("click", openModal);
    if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
    if (modalOverlay) {
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) closeModal();
        });
    }

    if (toggleAuthModeBtn) {
        toggleAuthModeBtn.addEventListener("click", () => {
            isSignUpMode = !isSignUpMode;
            updateFormModeUI();
        });
    }

    if (authForm) {
        authForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (authErrorMsg) authErrorMsg.textContent = "";

            const email = authEmailInput.value.trim();
            const password = authPasswordInput.value;
            const fullName = authFullNameInput ? authFullNameInput.value.trim() : "";

            if (authSubmitBtn) {
                authSubmitBtn.disabled = true;
                authSubmitBtn.textContent = isSignUpMode ? "Creating Account..." : "Logging In...";
            }

            const result = isSignUpMode
                ? await supabaseService.signUpWithEmail(email, password, fullName || email.split("@")[0])
                : await supabaseService.signInWithEmail(email, password);

            if (authSubmitBtn) {
                authSubmitBtn.disabled = false;
                authSubmitBtn.textContent = isSignUpMode ? "Sign Up" : "Log In";
            }

            if (!result.success) {
                if (authErrorMsg) authErrorMsg.textContent = result.error;
                return;
            }

            authForm.reset();
            closeModal();
            showToast(toastFactory.createSuccess(isSignUpMode ? "Account created! Welcome!" : "Logged in successfully!"));
            if (onAuthSuccess) await onAuthSuccess();
        });
    }

    if (googleSignInBtn) {
        googleSignInBtn.addEventListener("click", async () => {
            if (authErrorMsg) authErrorMsg.textContent = "";
            const result = await supabaseService.signInWithGoogle();
            if (!result.success && authErrorMsg) {
                authErrorMsg.textContent = result.error;
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
            await supabaseService.signOut();
            showToast(toastFactory.createSuccess("Signed out. Switched to Guest mode."));
            if (onAuthSuccess) await onAuthSuccess();
        });
    }
}

export function updateNavbarAuthState(learner) {
    const openAuthBtn = document.getElementById("openAuthModalBtn");
    const userBadge = document.getElementById("headerUserBadge");
    const userNameText = document.getElementById("headerUserName");

    if (!learner || learner.isGuest) {
        if (openAuthBtn) openAuthBtn.classList.remove("hidden");
        if (userBadge) userBadge.classList.add("hidden");
    } else {
        if (openAuthBtn) openAuthBtn.classList.add("hidden");
        if (userBadge) userBadge.classList.remove("hidden");
        if (userNameText) userNameText.textContent = learner.fullName;
    }
}