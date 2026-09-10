import {initThemeToggle} from "./modules/theme.js";
import {initTracker} from "./modules/tracker.js";
import {initQuiz} from "./modules/quiz.js";
import {initFeedbackForm} from "./modules/form.js";
import {initObjectivesDrawer} from "./modules/objectivesDrawer.js";

document.addEventListener("DOMContentLoaded", () => {
    try { initThemeToggle(); } catch (e) { console.error("Theme toggle error:", e); }
    try { initObjectivesDrawer(); } catch (e) { console.error("Drawer error:", e); }
    try { initQuiz(); } catch (e) { console.error("Quiz error:", e); }
    try { initTracker(); } catch (e) { console.error("Tracker error:", e); }
    try { initFeedbackForm(); } catch (e) { console.error("Feedback error:", e); }
});