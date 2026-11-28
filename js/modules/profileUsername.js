export function initProfileUsername(service) {
    const section = document.getElementById("profileUsername");
    const status = document.getElementById("profileUsernameStatus");
    const form = document.getElementById("profileUsernameForm");
    const input = document.getElementById("profileUsernameInput");
    const submit = form.querySelector('[type="submit"]');
    const retry = document.getElementById("retryUsername");
    let accountId;
    let version = 0;

    function showUsername(username) {
        form.hidden = Boolean(username);
        status.textContent = username ? "@" + username : "";
    }

    async function loadUsername() {
        if (!accountId) return;
        const request = ++version;
        status.textContent = "Loading your username…";
        form.hidden = true;
        retry.hidden = true;
        try {
            const username = await service.getUsername();
            if (request === version) showUsername(username);
        } catch (error) {
            if (request !== version) return;
            status.textContent = error.code === "PGRST202"
                ? "Username setup is unavailable. The Supabase username migration needs to be applied."
                : "Could not load your username.";
            retry.hidden = false;
        }
    }

    retry.onclick = loadUsername;
    form.onsubmit = async event => {
        event.preventDefault();
        if (!accountId || submit.disabled) return;
        const requested = input.value.trim().toLowerCase();
        const request = ++version;
        submit.disabled = true;
        status.textContent = "";
        try {
            const username = await service.claimUsername(requested);
            if (request === version) showUsername(username);
        } catch (error) {
            if (request !== version) return;
            status.textContent = error.code === "23505"
                ? "That username is taken. Try another one."
                : "Could not save your username. Please try again.";
        } finally {
            if (request === version) submit.disabled = false;
        }
    };

    return learner => {
        const nextAccount = learner.isGuest ? undefined : learner.id;
        section.hidden = !nextAccount;
        if (nextAccount === accountId) return;
        accountId = nextAccount;
        version++;
        input.value = "";
        submit.disabled = false;
        status.textContent = "";
        form.hidden = true;
        retry.hidden = true;
        if (accountId) void loadUsername();
    };
}
