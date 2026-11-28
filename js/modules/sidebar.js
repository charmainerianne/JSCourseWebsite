export function renderSidebar({ lessons, activeLessonId, completedLessonIds, isGuest, onSelectLesson }) {
    const sidebarList = document.getElementById("sidebarLessonList");
    const progressBar = document.getElementById("sidebarProgressBar");
    const progressText = document.getElementById("sidebarProgressText");

    const buttons = lessons.map(lesson => {
        const completed = completedLessonIds.includes(lesson.id);
        const button = document.createElement("button");
        const number = document.createElement("span");
        const title = document.createElement("span");
        button.type = "button";
        button.className = "sidebar-lesson-btn";
        if (lesson.id === activeLessonId) button.setAttribute("aria-current", "step");
        number.className = "sidebar-lesson-num";
        number.textContent = lesson.number;
        title.textContent = lesson.title;
        button.append(number, title);
        if (completed) {
            const badge = document.createElement("span");
            badge.className = "completed-mark";
            badge.textContent = "Done";
            button.append(badge);
        }
        button.onclick = () => onSelectLesson(lesson.id);
        return button;
    });

    const done = lessons.filter(lesson => completedLessonIds.includes(lesson.id)).length;
    sidebarList.replaceChildren(...buttons);
    progressBar.max = lessons.length;
    progressBar.value = done;
    progressBar.hidden = isGuest;
    progressText.textContent = isGuest
        ? "Log in or sign up to track progress."
        : `${done} of ${lessons.length} lessons completed`;
}
