// FEEDBACK & Q&A FORM (CONNECTED TO SUPABASE)

export function initFeedbackForm(supabaseService) {
    const feedbackForm = document.getElementById("feedbackForm");
    const userName = document.getElementById("userName");
    const userEmail = document.getElementById("userEmail");
    const userMessage = document.getElementById("userMessage");
    const formSuccessBadge = document.getElementById("formSuccessBadge");

    if (!feedbackForm) return;

    feedbackForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        let isValid = true;
        const nameError = document.getElementById("nameError");
        const emailError = document.getElementById("emailError");
        const messageError = document.getElementById("messageError");

        if (nameError) nameError.textContent = "";
        if (emailError) emailError.textContent = "";
        if (messageError) messageError.textContent = "";
        if (formSuccessBadge) formSuccessBadge.classList.add("hidden");

        const nameVal = userName.value.trim();
        const emailVal = userEmail.value.trim();
        const messageVal = userMessage.value.trim();

        if (nameVal === "") {
            if (nameError) nameError.textContent = "Enter your name.";
            isValid = false;
        }

        const emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
        if (!emailVal.match(emailPattern)) {
            if (emailError) emailError.textContent = "Enter a valid email.";
            isValid = false;
        }

        if (messageVal.length < 5) {
            if (messageError) messageError.textContent = "Message must be at least 5 characters.";
            isValid = false;
        }

        if (isValid) {
            const submitBtn = feedbackForm.querySelector("button[type='submit']");
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Sending...";
            }

            const result = await supabaseService.submitFeedback(nameVal, emailVal, messageVal);

            if (result.success) {
                if (formSuccessBadge) {
                    formSuccessBadge.textContent = "Feedback saved to Supabase successfully!";
                    formSuccessBadge.classList.remove("hidden");
                }
                feedbackForm.reset();
            } else if (nameError) {
                nameError.textContent = `Error: ${result.error || "Could not send feedback."}`;
            }

            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Send Feedback";
            }
        }
    });
}