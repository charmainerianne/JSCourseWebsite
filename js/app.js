import {initThemeToggle} from "./modules/theme.js";
import {initTracker} from "./modules/tracker.js";
import {initQuiz} from "./modules/quiz.js";
import {initFeedbackForm} from "./modules/form.js";
import {initObjectivesDrawer} from "./modules/objectivesDrawer.js";

document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    initTracker();
    initQuiz();
    initFeedbackForm();
    initObjectivesDrawer();
});