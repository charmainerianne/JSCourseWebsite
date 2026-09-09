export function initThemeToggle() {
    const themeToggleBtn = document.getElementById("themeToggle");
    if (!themeToggleBtn) return;

    themeToggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        themeToggleBtn.textContent = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
    });
}