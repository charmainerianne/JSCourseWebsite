// The first choice in each row is the correct answer. Attempts shuffle the choices.
export const reviewQuestions = {
    variables: [
        ["What does this code print?", 'const price = "8";\nlet total = Number(price);\ntotal += 2;\nconsole.log(total);', ["10", '"82"', "8"], "Number converts the string to a number before 2 is added."],
        ["Which comparison evaluates to true?", "", ['"4" === "4"', '4 === "4"', '4 !== 4'], "Strict equality compares both value and type. The first two strings have the same value and type."],
        ["What does this code print?", 'const score = { value: 2 };\nscore.value += 3;\nconsole.log(score.value);', ["5", "2", "A TypeError"], "const keeps the object binding fixed. Its properties can still change."],
        ["What does this code print?", 'let count;\nconsole.log(typeof count);', ['"undefined"', '"number"', '"null"'], "Without an initializer, count starts as undefined, and typeof returns a string."]
    ],
    conditionals: [
        ["Which message is printed?", 'const score = 90;\nif (score > 90) {\n    console.log("Excellent");\n} else if (score >= 60) {\n    console.log("Passed");\n} else {\n    console.log("Retry");\n}', ["Passed", "Excellent", "Retry"], "90 is not greater than 90, but it is greater than or equal to 60."],
        ["Which expression gives a discount only to active members who spend at least 50?", "", ["active && total >= 50", "active || total >= 50", "!active && total > 50"], "&& requires both checks to pass, and >= includes exactly 50."],
        ["What value is assigned to limit?", 'const savedLimit = 0;\nconst limit = savedLimit ?? 10;', ["0", "10", "undefined"], "The ?? operator uses its fallback only for null or undefined. Zero is retained."],
        ["Which message is printed?", 'const ready = false;\nconsole.log(ready ? "Start" : "Wait");', ["Wait", "Start", "false"], "A ternary returns the expression after the colon when the condition is false."]
    ],
    loops: [
        ["What does this loop print?", 'for (let i = 1; i < 4; i++) {\n    console.log(i);\n}', ["1, 2, 3", "1, 2, 3, 4", "0, 1, 2, 3"], "The loop starts at 1 and stops when i reaches 4 because i < 4 is false."],
        ["Which condition visits every item without reading past the end?", 'const items = ["Read", "Practice"];\nfor (let i = 0; /* condition */; i++) {\n    console.log(items[i]);\n}', ["i < items.length", "i <= items.length", "i < items.length - 1"], "The last valid index is items.length - 1, so the loop must stop before i equals items.length."],
        ["What is total after the loop?", 'let total = 0;\nfor (const n of [4, 0, 3]) {\n    if (n === 0) continue;\n    total += n;\n}', ["7", "4", "0"], "continue skips the zero and moves to the next item. The loop still adds 3."],
        ["How many values does this loop print?", 'let n = 3;\nwhile (n > 0) {\n    console.log(n);\n    n--;\n}', ["3", "2", "4"], "It prints 3, 2, and 1. When n reaches 0, the condition fails before another pass."]
    ],
    functions: [
        ["What does this code print?", 'function addBonus(score, bonus = 3) {\n    return score + bonus;\n}\nconsole.log(addBonus(7, 0));', ["7", "10", "0"], "Zero is a supplied argument. The default bonus applies only when the argument is omitted or undefined."],
        ["What is stored in selected?", 'function label() {\n    return "Ready";\n}\nconst selected = label;', ["A reference to the label function", 'The string "Ready"', "undefined"], "There are no parentheses after label, so the function is referenced without being called."],
        ["What does this code print?", 'function double(n) {\n    const result = n * 2;\n}\nconsole.log(double(4));', ["undefined", "8", "A ReferenceError"], "The calculation is local to the function. Without a return statement, the call evaluates to undefined."],
        ["What does the second call print?", 'function makeCounter() {\n    let count = 0;\n    return () => ++count;\n}\nconst next = makeCounter();\nconsole.log(next());\nconsole.log(next());', ["2", "1", "0"], "The returned function keeps access to the same count, so each call increments it again."]
    ],
    arrays: [
        ["What is stored in titles?", 'const tasks = [{ title: "Read", done: true },\n    { title: "Practice", done: false }];\nconst titles = tasks.filter(task => !task.done).map(task => task.title);', ['["Practice"]', '["Read"]', '["Read", "Practice"]'], "The filter keeps unfinished tasks. map then extracts each remaining title."],
        ["What does this code print?", 'const items = ["Read", "Practice", "Review"];\nconst [first, , last] = items;\nconsole.log(last);', ['"Review"', '"Practice"', "undefined"], "The empty slot skips the second item. last gets the third item, which is Review."],
        ["What does this code print?", 'const task = { title: "Read", done: false };\nconst updated = { ...task, done: true };\nconsole.log(task.done);', ["false", "true", "undefined"], "Spread copies the original properties into a new object. Overriding done changes only the new object."],
        ["What is the value of results?", 'const results = [1, 4, 6].map(n => n + 1).filter(n => n > 4);', ["[5, 7]", "[4, 6]", "[2, 5, 7]"], "map first creates [2, 5, 7]. filter keeps the values above 4."]
    ],
    dom: [
        ["Which line registers save to run when the button is clicked?", 'const button = document.querySelector("#save");\nfunction save() { /* save the task */ }', ['button.addEventListener("click", save);', 'button.addEventListener("click", save());', 'button.querySelector("click", save);'], "Pass the function as the listener. Calling save() runs it immediately."],
        ["Which line keeps the browser from submitting this form normally?", 'form.addEventListener("submit", event => {\n    // Add a line here.\n});', ["event.preventDefault();", "event.stopPropagation();", "form.remove();"], "preventDefault cancels the form's default submission. stopPropagation changes how the event moves through the page."],
        ["Which property displays a learner's input as plain text?", 'const message = document.querySelector("#message");\nconst input = "<strong>Hello</strong>";', ["message.textContent = input;", "message.innerHTML = input;", "message.value = input;"], "textContent inserts the characters as text, without interpreting them as HTML."],
        ["If a click starts on the icon inside a button, which property refers to the button while its listener runs?", 'button.addEventListener("click", event => {\n    // The click started on an icon inside button.\n});', ["event.currentTarget", "event.target", "event.type"], "currentTarget is the element whose listener is running. target is the element where the event began."]
    ]
};
