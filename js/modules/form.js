export function initFeedbackForm() {
    const feedbackForm = document.getElementById("feedbackForm");
    const userName = document.getElementById("userName");
    const userEmail = document.getElementById("userEmail");
    const userMessage = document.getElementById("userMessage");
    const formSuccessBadge = document.getElementById("formSuccessBadge");

    if (!feedbackForm) return;

    feedbackForm.addEventListener("submit", (e) => {
        e.preventDefault();

        let isValid = true;
        document.getElementById("nameError").textContent = "";
        document.getElementById("emailError").textContent = "";
        document.getElementById("messageError").textContent = "";
        formSuccessBadge.classList.add("hidden");

        if (userName.value.trim() === "") {
            document.getElementById("nameError").textContent = "Enter your name.";
            isValid = false;
        }

        const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
        if (!userEmail.value.match(emailPattern)) {
            document.getElementById("emailError").textContent = "Enter a valid email.";
            isValid = false;
        }

        if (userMessage.value.trim().length < 5) {
            document.getElementById("messageError").textContent = "Message must be at least 5 characters.";
            isValid = false;
        }

        if (isValid) {
            formSuccessBadge.classList.remove("hidden");
            feedbackForm.reset();
        }
    });
}