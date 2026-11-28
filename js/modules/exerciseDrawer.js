export function initExerciseDrawer(drawer, trigger) {
    const body = drawer.querySelector(".exercise-drawer-body");
    let leaving;

    function closeImmediately() {
        if (drawer.open) drawer.close();
        leaving?.cancel();
        leaving = undefined;
        drawer.classList.remove("is-closing");
    }

    function close() {
        if (!drawer.open || leaving) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof drawer.animate !== "function") {
            closeImmediately();
            return;
        }

        const animation = drawer.animate([
            { transform: getComputedStyle(drawer).transform },
            { transform: "translateX(100%)" }
        ], { duration: 280, easing: "cubic-bezier(.4, 0, .8, .3)", fill: "forwards" });
        leaving = animation;
        drawer.classList.add("is-closing");
        void animation.finished.then(() => {
            if (leaving === animation) closeImmediately();
        }, () => {});
    }

    trigger.onclick = () => {
        if (!drawer.open) drawer.showModal();
    };
    drawer.querySelector("[data-close-exercise]").onclick = close;
    drawer.addEventListener("cancel", event => {
        event.preventDefault();
        close();
    });
    drawer.addEventListener("click", event => {
        if (event.target === drawer) close();
    });

    return { close: closeImmediately, body };
}
