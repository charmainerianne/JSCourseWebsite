// Use the saved completion records to check the user finished all modules.
export function canDownloadCertificate(learner, lessons, completedLessonIds) {
    return !learner.isGuest && lessons.length > 0 && lessons.every(lesson => completedLessonIds.includes(lesson.id));
}

// Escape user's name before insert into svg.
function escapeXml(text) {
    return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function createCertificate(name) {
    const safeName = escapeXml(name);
    const size = Math.min(58, 1050 / Math.max(18, [...name].length));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 790" width="1120" height="790" role="img" aria-labelledby="title">
    <title id="title">JSBasics course completion certificate</title>
    <rect width="1120" height="790" fill="#f5f8ff"/>
    <rect x="34" y="34" width="1052" height="722" rx="18" fill="none" stroke="#174ea6" stroke-width="5"/>
    <rect x="51" y="51" width="1018" height="688" rx="12" fill="none" stroke="#e7be42" stroke-width="2"/>
    <g text-anchor="middle" font-family="sans-serif" fill="#10274e">
        <text x="560" y="151" font-size="34" font-weight="700">JSBasics</text>
        <text x="560" y="267" font-size="56" font-weight="700">Certificate of Completion</text>
        <text x="560" y="340" font-size="25">Presented to</text>
        <text x="560" y="427" font-size="${size}" font-weight="700">${safeName}</text>
        <path d="M300 466h520" stroke="#e7be42" stroke-width="3"/>
        <text x="560" y="535" font-size="26">for completing all six modules of</text>
        <text x="560" y="592" font-size="40" font-weight="700">JavaScript Fundamentals</text>
    </g>
</svg>`;
}

export function initCertificate(getState, lessons) {
    const button = document.getElementById("downloadCertificate");
    button.onclick = () => {
        const { learner, completedLessonIds } = getState();
        if (!canDownloadCertificate(learner, lessons, completedLessonIds)) return;
        const file = new Blob([createCertificate(learner.fullName)], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = "JSBasics-Certificate.svg";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
}
