export function initTracker() {
    const checkboxes = document.querySelectorAll(".topic-check");
    const progressBar = document.getElementById("progressBar");
    const progressText = document.getElementById("progressText");

    if (checkboxes.length === 0) return;

    function updateProgress() {
        const total = checkboxes.length;
        let completedCount = 0;

        checkboxes.forEach((box) => {
            if (box.checked) completedCount++;
        });

        const percentage = Math.round((completedCount / total) * 100);
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${completedCount} of ${total} topics completed (${percentage}%)`;
    }

    checkboxes.forEach((box) => {
        box.addEventListener("change", updateProgress);
    });
}