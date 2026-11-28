export function initThemeToggle() {
    const button = document.getElementById("themeToggle");
    button.onclick = () => {
        const dark = document.body.classList.toggle("dark-mode");
        button.setAttribute("aria-pressed", String(dark));
        button.textContent = dark ? "Light mode" : "Dark mode";
    };
}
