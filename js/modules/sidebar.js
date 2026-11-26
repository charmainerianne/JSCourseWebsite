import { createSidebarBadge } from "../factories/conditionalFactories.js";

// LEFT SIDEBAR NAVIGATION & OVERALL COURSE PROGRESS

export function renderSidebar({ lessons, activeLessonId, completedLessonIds, onSelectLesson }) {
    const sidebarList = document.getElementById("sidebarLessonList");
    const progressBar = document.getElementById("sidebarProgressBar");
    const progressText = document.getElementById("sidebarProgressText");

    if (!sidebarList) return;

    sidebarList.innerHTML = "";

    lessons.forEach((lesson) => {
        const isCompleted = completedLessonIds.includes(lesson.id);
        const isActive = lesson.id === activeLessonId;

        // Factory Function with switch
        const badgeInfo = createSidebarBadge(lesson.difficulty);

        const itemBtn = document.createElement("button");
        itemBtn.type = "button";
        itemBtn.className = `sidebar-lesson-btn ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`;

        itemBtn.innerHTML = `
            <div class="sidebar-lesson-top">
                <span class="sidebar-lesson-num">${isCompleted ? "✓" : lesson.number}</span>
                <span class="sidebar-difficulty-pill" style="background-color: ${badgeInfo.bgColor}; color: ${badgeInfo.textColor};">
                    ${badgeInfo.label}
                </span>
            </div>
            <div class="sidebar-lesson-title">${lesson.title}</div>
            <div class="sidebar-lesson-meta">
                <span>⏱ ${lesson.getFormattedTargetTime()}</span>
                <span>${isCompleted ? "Completed" : "Speed Bonus Ready"}</span>
            </div>
        `;

        itemBtn.addEventListener("click", () => {
            onSelectLesson(lesson.id);
        });

        sidebarList.appendChild(itemBtn);
    });

    // Overall Progress Bar
    const total = lessons.length;
    const done = lessons.filter((l) => completedLessonIds.includes(l.id)).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    if (progressBar) progressBar.style.width = `${pct}%`;
    if (progressText) progressText.textContent = `${done} of ${total} lessons completed (${pct}%)`;
}