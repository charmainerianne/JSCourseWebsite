import { ToastNotificationFactory } from "../factories/coreFactories.js?v=public-lessons";

export function initAuthModal({ supabaseService, accountReady, onAuthSuccess }) {
    const get = id => document.getElementById(id);
    const openButton = get("openAuthModalBtn");
    const overlay = get("authModalOverlay");
    const form = get("supabaseAuthForm");
    const recoveryForm = get("passwordRecoveryForm");
    const title = get("authModalTitle");
    const username = get("authUsername");
    const email = get("authEmail");
    const password = get("authPassword");
    const submit = get("authSubmitBtn");
    const toggle = get("toggleAuthModeBtn");
    const google = get("googleSignInBtn");
    const error = get("authErrorMsg");
    const forgot = get("forgotPasswordBtn");
    const recoveryEmail = get("recoveryEmail");
    const recoveryCode = get("recoveryCode");
    const recoveryPassword = get("recoveryPassword");
    const recoverySubmit = get("recoverySubmitBtn");
    const recoveryHint = get("recoveryHint");
    const restart = get("restartRecoveryBtn");
    const toastFactory = new ToastNotificationFactory();
    let signup = false;
    let recovering = false;
    let stage = "email";
    let verifiedUserId;
    let busy = false;

    function showToast(message, failed = false) {
        const toast = failed ? toastFactory.createError(message) : toastFactory.createSuccess(message);
        get("toastContainer").append(toast);
        setTimeout(() => toast.remove(), 5000);
    }

    async function request(action) {
        busy = true;
        error.textContent = "";
        try {
            if (!await accountReady) {
                return { success: false, error: "Could not connect to the account service. Refresh and try again." };
            }
            return await action();
        } catch {
            return { success: false, error: "The account request failed. Check your connection and try again." };
        } finally {
            busy = false;
        }
    }

    function showAccountForm() {
        recovering = false;
        recoveryForm.hidden = true;
        form.hidden = false;
        google.hidden = false;
        get("authDivider").hidden = false;
        get("authModeSwitch").hidden = false;
        forgot.hidden = signup;
        get("authNameGroup").classList.toggle("hidden", !signup);
        get("authUsernameGroup").hidden = !signup;
        username.disabled = !signup;
        username.required = signup;
        email.autocomplete = signup ? "email" : "username";
        password.autocomplete = signup ? "new-password" : "current-password";
        password.minLength = signup ? 6 : 0;
        title.textContent = signup ? "Create an account" : "Welcome back";
        submit.textContent = signup ? "Sign up" : "Log in";
        get("authModePrompt").textContent = signup ? "Already have an account?" : "Don't have an account yet?";
        toggle.textContent = signup ? "Log in" : "Sign up";
    }

    function showRecoveryStage(nextStage) {
        stage = nextStage;
        const enteringEmail = stage === "email";
        const enteringCode = stage === "code";
        const choosingPassword = stage === "password";
        get("recoveryEmailGroup").hidden = !enteringEmail;
        get("recoveryCodeGroup").hidden = !enteringCode;
        get("recoveryPasswordGroup").hidden = !choosingPassword;
        recoveryEmail.disabled = !enteringEmail;
        recoveryEmail.required = enteringEmail;
        recoveryCode.disabled = !enteringCode;
        recoveryCode.required = enteringCode;
        recoveryPassword.disabled = !choosingPassword;
        recoveryPassword.required = choosingPassword;
        restart.hidden = !enteringCode;
        recoverySubmit.textContent = enteringEmail ? "Send code" : enteringCode ? "Verify code" : "Save new password";
        recoveryHint.textContent = enteringEmail
            ? "Use the email address connected to your account."
            : enteringCode
                ? "If an account matches, a code will arrive at " + recoveryEmail.value.trim() + "."
                : "Your email is verified. Choose a new password.";
        (enteringEmail ? recoveryEmail : enteringCode ? recoveryCode : recoveryPassword).focus();
    }

    // Close temp recovery so user can login with new pass.
    async function endRecovery() {
        if (verifiedUserId) {
            const result = await request(async () => {
                await supabaseService.closeRecoverySession(verifiedUserId);
                return { success: true };
            });
            if (!result.success) {
                error.textContent = result.error;
                return false;
            }
        }
        verifiedUserId = undefined;
        recoveryForm.reset();
        return true;
    }

    function hideModal() {
        overlay.classList.add("hidden");
        const target = openButton.classList.contains("hidden") ? get("headerUserBadge") : openButton;
        target.focus();
    }

    async function closeModal() {
        if (busy || (recovering && !await endRecovery())) return;
        form.reset();
        hideModal();
    }

    openButton.onclick = () => {
        error.textContent = "";
        showAccountForm();
        overlay.classList.remove("hidden");
        email.focus();
    };
    get("closeAuthModalBtn").onclick = closeModal;
    overlay.addEventListener("click", event => {
        if (event.target === overlay) void closeModal();
    });
    overlay.addEventListener("keydown", event => {
        if (event.key === "Escape") void closeModal();
        if (event.key !== "Tab") return;
        const controls = [...overlay.querySelectorAll("button, input")].filter(element =>
            !element.disabled && element.getClientRects().length
        );
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    toggle.onclick = () => {
        if (busy) return;
        signup = !signup;
        error.textContent = "";
        showAccountForm();
        (signup ? get("authFullName") : email).focus();
    };

    form.onsubmit = async event => {
        event.preventDefault();
        if (busy) return;
        const loginName = username.value.trim().toLowerCase();
        const address = email.value.trim();
        const secret = password.value;
        const fullName = get("authFullName").value.trim();
        submit.disabled = true;
        const result = await request(() => signup
            ? supabaseService.signUpWithEmail(address, secret, fullName || address.split("@")[0], loginName)
            : supabaseService.signInWithEmail(address, secret));
        submit.disabled = false;
        if (!result.success) {
            error.textContent = result.error;
            return;
        }

        form.reset();
        if (result.needsConfirmation) {
            signup = false;
            showAccountForm();
            email.value = address;
            email.focus();
            error.textContent = "This Supabase project still requires email confirmation before it can sign you in.";
            return;
        }
        if (signup) showToast("Account created. You’re signed in.");
        signup = false;
        hideModal();
        if (onAuthSuccess) await onAuthSuccess();
    };

    google.onclick = async () => {
        if (busy) return;
        google.disabled = true;
        const result = await request(() => supabaseService.signInWithGoogle());
        google.disabled = false;
        if (!result.success) error.textContent = result.error;
    };

    forgot.onclick = () => {
        if (busy) return;
        recovering = true;
        error.textContent = "";
        form.hidden = true;
        google.hidden = true;
        get("authDivider").hidden = true;
        get("authModeSwitch").hidden = true;
        forgot.hidden = true;
        recoveryForm.hidden = false;
        recoveryEmail.value = email.value;
        showRecoveryStage("email");
    };
    restart.onclick = () => {
        if (busy) return;
        error.textContent = "";
        recoveryCode.value = "";
        showRecoveryStage("email");
    };
    get("backToLoginBtn").onclick = async () => {
        if (busy || !await endRecovery()) return;
        error.textContent = "";
        signup = false;
        showAccountForm();
        email.focus();
    };
    recoveryForm.onsubmit = async event => {
        event.preventDefault();
        if (busy) return;
        recoverySubmit.disabled = true;
        const address = recoveryEmail.value.trim();
        const result = await request(() => {
            if (stage === "email") return supabaseService.sendRecoveryCode(address);
            if (stage === "code") return supabaseService.verifyRecoveryCode(address, recoveryCode.value.trim());
            return supabaseService.resetPassword(verifiedUserId, recoveryPassword.value);
        });
        recoverySubmit.disabled = false;
        if (!result.success) {
            error.textContent = result.error;
            return;
        }
        if (stage === "email") {
            showRecoveryStage("code");
        } else if (stage === "code") {
            verifiedUserId = result.userId;
            recoveryCode.value = "";
            showRecoveryStage("password");
        } else {
            if (!await endRecovery()) return;
            signup = false;
            showAccountForm();
            email.value = address;
            email.focus();
            showToast("Password updated. Log in with your email and new password.");
        }
    };

    get("logoutBtn").onclick = async () => {
        const result = await request(async () => {
            await supabaseService.signOut();
            return { success: true };
        });
        if (!result.success) {
            showToast(result.error, true);
            return;
        }
        showToast("Signed out.");
        if (onAuthSuccess) await onAuthSuccess();
    };
}

export function updateNavbarAuthState(learner) {
    const openAuthBtn = document.getElementById("openAuthModalBtn");
    const userBadge = document.getElementById("headerUserBadge");
    const userNameText = document.getElementById("headerUserName");
    const logoutBtn = document.getElementById("logoutBtn");

    if (!learner || learner.isGuest) {
        if (openAuthBtn) openAuthBtn.classList.remove("hidden");
        if (userBadge) userBadge.classList.add("hidden");
        if (logoutBtn) logoutBtn.classList.add("hidden");
        if (userNameText) userNameText.textContent = "Guest learner";
    } else {
        if (openAuthBtn) openAuthBtn.classList.add("hidden");
        if (userBadge) userBadge.classList.remove("hidden");
        if (logoutBtn) logoutBtn.classList.remove("hidden");
        if (userNameText) userNameText.textContent = learner.fullName;
    }
}
