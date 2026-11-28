import { initExerciseDrawer } from "./exerciseDrawer.js?v=smooth-exercise";

if (typeof HTMLDialogElement !== "undefined" && HTMLDialogElement.prototype.showModal) {
    document.querySelectorAll(".public-lesson-content .practice").forEach(section => {
        const lesson = section.closest("article");
        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "btn btn-primary exercise-trigger";
        trigger.textContent = "Take the lesson test";
        trigger.setAttribute("aria-haspopup", "dialog");

        const drawer = document.createElement("dialog");
        drawer.id = lesson.id + "-exercise";
        drawer.className = "exercise-drawer";
        trigger.setAttribute("aria-controls", drawer.id);
        const title = section.querySelector("h2");
        title.id = drawer.id + "-title";
        drawer.setAttribute("aria-labelledby", title.id);
        const header = document.createElement("header");
        header.className = "exercise-drawer-header";
        const close = document.createElement("button");
        close.type = "button";
        close.className = "drawer-close-btn";
        close.dataset.closeExercise = "";
        close.setAttribute("aria-label", "Close lesson test");
        close.autofocus = true;
        close.textContent = "×";
        header.append(title, close);

        section.className = "exercise-drawer-body";
        section.tabIndex = 0;
        section.before(drawer);
        drawer.append(header, section);
        const actions = document.createElement("div");
        actions.className = "exercise-trigger-row";
        actions.append(trigger);
        lesson.querySelector(".lesson-media").append(actions);
        initExerciseDrawer(drawer, trigger);
    });
}
