export const writtenLessons = {
    variables: {
        sections: [
            {
                heading: "Declare and update values",
                text: "A variable gives a value a name. Use const when the binding will stay the same, such as a bonus amount. Use let when it will be reassigned, such as a score that changes after an exercise. The first assignment is called initialization. If you write let score; without a value, score starts as undefined."
            },
            {
                heading: "Recognize common data types",
                text: "Numbers represent numeric values, strings represent text, and booleans are true or false. Undefined often means a value has not been assigned. Null is a value you can use to explicitly represent no result. The typeof operator gives you a type name as a string. For example, typeof 3 is the string 'number', and typeof '3' is 'string'."
            },
            {
                heading: "Do arithmetic and compare values",
                text: "Use +, -, *, and / for arithmetic. The % operator gives the remainder, so 11 % 4 is 3. Multiplication and division happen before addition and subtraction. Parentheses make your intended order explicit. Use === to check equal value and type, !== to check strict inequality, and operators such as >= to compare numbers."
            },
            {
                heading: "Watch for strings in calculations",
                text: "The + operator can add numbers or join strings. If an input gives you text, convert it with Number() before doing arithmetic. Number() returns NaN for text it cannot convert to a number.",
                example: 'const input = "6";\nconsole.log(input + 2);         // "62"\nconsole.log(Number(input) + 2); // 8'
            },
            {
                heading: "Follow the score example",
                text: "The example starts with a score of 5, adds the bonus of 2, and assigns the result back to score. The final comparison is false because bonus is a number and '2' is text. Remember that const prevents reassignment of a binding. An object stored in a const variable can still have its properties changed."
            }
        ],
        code: 'const bonus = 2;\nlet score = 5;\nscore = score + bonus;\n\nconsole.log(score);          // 7\nconsole.log(bonus === "2");   // false',
        seconds: 45
    },
    conditionals: {
        sections: [
            {
                heading: "Choose which block runs",
                text: "An if statement evaluates a condition and runs its block when that condition is truthy. Use else if to test another condition and else for the fallback. JavaScript goes through the conditions in order and runs only the first matching block. Put more specific tests first when conditions overlap."
            },
            {
                heading: "Combine or reverse conditions",
                text: "Use && when both checks must pass and || when either check is enough. The ! operator reverses a value's truthiness. In the example below, the discount applies to a member whose total is at least 50.",
                example: 'const isMember = true;\nconst total = 60;\nconst getsDiscount = isMember && total >= 50;\nconsole.log(getsDiscount); // true'
            },
            {
                heading: "Understand truthiness and defaults",
                text: "Values such as false, 0, an empty string, null, and undefined are falsy. That matters when you use || as a fallback. The expression 0 || 10 returns 10, even if zero is a valid value. Use ?? when the fallback should apply only to null or undefined. The expression 0 ?? 10 keeps zero."
            },
            {
                heading: "Use a ternary or switch when it fits",
                text: "A ternary selects one of two values. For example, score >= 60 ? 'Passed' : 'Try again' returns a message. A switch is useful when one expression has several exact matches, such as a menu command. Add break to stop a matched case from continuing into the next case. Use default when no case matches."
            },
            {
                heading: "Trace the grade checks",
                text: "With a score of 72, the first check fails and the second succeeds, so the code prints 'Passed'. A score of exactly 60 also passes because >= includes equality. If the check for 60 came first, a score of 95 would print 'Passed' before the more specific check could run."
            }
        ],
        code: 'const score = 72;\n\nif (score >= 90) {\n    console.log("Excellent");\n} else if (score >= 60) {\n    console.log("Passed");\n} else {\n    console.log("Try again");\n}',
        seconds: 45
    },
    loops: {
        sections: [
            {
                heading: "Pick a loop for the job",
                text: "Use for...of to visit each value in an array. Use a for loop when you need an index or a counter. Use while when you want to keep going until a condition changes. A do...while loop checks its condition after the body, so the body runs at least once."
            },
            {
                heading: "Read the parts of a for loop",
                text: "A for loop starts with an initializer, checks its condition before each pass, and runs the update after each pass. Arrays start at index 0, so the last valid index is length - 1. Use i < items.length to stop before you go past the last item.",
                example: 'const items = ["Read", "Practice"];\nfor (let i = 0; i < items.length; i++) {\n    console.log(i, items[i]);\n}\n// 0 "Read"\n// 1 "Practice"'
            },
            {
                heading: "Skip an item or exit early",
                text: "Continue skips the rest of the current pass and goes to the next one. Break exits the nearest loop entirely. For example, a search can skip blank items with continue and use break once it finds its first match. In nested loops, the inner loop runs again for each outer pass."
            },
            {
                heading: "Avoid loops that never stop",
                text: "In a while loop, make sure the body can change the condition. A counter that never increases can leave a loop running indefinitely. Check the starting value, condition, and update together. Logging the first few values can help you spot an off-by-one error."
            },
            {
                heading: "Trace a running total",
                text: "In the example, total starts outside the loop so each pass can reuse it. After adding 2 it is 2, then 6 after adding 4, and finally 12 after adding 6. If total were reset inside the loop, the previous values would not be carried forward."
            }
        ],
        code: 'const prices = [2, 4, 6];\nlet total = 0;\n\nfor (const price of prices) {\n    total += price;\n}\n\nconsole.log(total); // 12',
        seconds: 45
    },
    functions: {
        sections: [
            {
                heading: "Define a function and call it",
                text: "A function groups behavior so you can reuse it. Parameters are the named inputs in the definition. Arguments are the values passed when you call it. Writing greet refers to the function. Writing greet() runs it. This difference matters later when you pass a callback to a browser event."
            },
            {
                heading: "Return a result",
                text: "Return sends a value back to the caller and exits the function. Logging prints a value for you to inspect. A function without an explicit return gives the caller undefined. An arrow function with a single expression can return that expression without writing return.",
                example: 'const double = number => number * 2;\nconst result = double(4);\nconsole.log(result); // 8'
            },
            {
                heading: "Set defaults for optional arguments",
                text: "A default parameter is used when an argument is omitted or explicitly set to undefined. Passing zero still counts as supplying a value. In the tax example, calling priceWithTax(100) uses the default rate, while priceWithTax(100, 0) uses zero."
            },
            {
                heading: "Understand scope and closures",
                text: "Variables declared inside a function are local to that function. An inner function can also access variables in its enclosing scope. A closure keeps that access even after the outer function finishes. Here, each counter remembers its own count.",
                example: 'function makeCounter() {\n    let count = 0;\n    return () => ++count;\n}\n\nconst next = makeCounter();\nconsole.log(next()); // 1\nconsole.log(next()); // 2'
            },
            {
                heading: "Follow the tax calculation",
                text: "In the example, price is 100 and tax takes the default of 0.1. The local variable extra becomes 10. The return value is 110, which is saved in total. Code outside the function can use total, while extra stays local."
            }
        ],
        code: 'function priceWithTax(price, tax = 0.1) {\n    const extra = price * tax;\n    return price + extra;\n}\n\nconst total = priceWithTax(100);\nconsole.log(total); // 110',
        seconds: 55
    },
    arrays: {
        sections: [
            {
                heading: "Use arrays for ordered collections",
                text: "An array holds values in order. Read the first entry with items[0] and the last with items[items.length - 1]. Use push to add to the end and pop to remove the last entry. These methods change the original array, even when you stored the array reference in a const variable."
            },
            {
                heading: "Use objects for named properties",
                text: "An object groups related information such as a task's title and completion status. Dot notation works when you know the property name. Bracket notation works when the key comes from a variable. An array of objects gives you a list of structured items.",
                example: 'const task = { title: "Read", done: false };\nconst key = "title";\nconsole.log(task[key]); // "Read"\ntask.done = true;'
            },
            {
                heading: "Select with filter and transform with map",
                text: "Filter returns an array containing only the items that pass a check. Map returns a value for every item in the array you give it. To get only the names of finished tasks, filter for tasks whose done property is true, then map those tasks to their title."
            },
            {
                heading: "Destructure and copy",
                text: "Object destructuring pulls out named properties, while array destructuring uses positions. Spread creates a shallow copy of an array or object. You can change the new array itself without changing the original array, but objects nested inside both arrays still refer to the same objects.",
                example: 'const task = { title: "Read", done: false };\nconst { title } = task;\nconst updated = { ...task, done: true };\nconsole.log(title);        // "Read"\nconsole.log(updated.done); // true'
            },
            {
                heading: "Trace the completed task list",
                text: "The example starts with two task objects. Filter removes 'Practice' because its done property is false. Map reads the title of the one remaining task, leaving an array containing 'Read'. The original tasks array still has two entries."
            }
        ],
        code: 'const tasks = [\n    { title: "Read", done: true },\n    { title: "Practice", done: false }\n];\n\nconst titles = tasks\n    .filter(task => task.done)\n    .map(task => task.title);\n\nconsole.log(titles); // ["Read"]',
        seconds: 60
    },
    dom: {
        sections: [
            {
                heading: "Find elements in the DOM",
                text: "The DOM is the browser's tree of page nodes. QuerySelector finds the first match for a CSS selector, such as #save for an ID or .task for a class. It returns null when nothing matches. QuerySelectorAll gives you a collection of all matches. Check that your selector is correct and that your script runs after the HTML exists."
            },
            {
                heading: "Listen for user actions",
                text: "Use addEventListener to connect a function to an event such as click or submit. Pass the function so the browser can call it later. If you pass save() instead of save, the function runs immediately and its return value is passed to addEventListener."
            },
            {
                heading: "Read and handle an event",
                text: "The listener receives an event object. The target is where the event started, while currentTarget is the element whose listener is running. When handling a form yourself, preventDefault() stops the browser's usual submission so your code can respond on the current page.",
                example: 'const form = document.querySelector("#task-form");\nform.addEventListener("submit", event => {\n    event.preventDefault();\n    console.log(event.currentTarget.id); // "task-form"\n});'
            },
            {
                heading: "Create and update page content",
                text: "Use createElement to create a node and append to attach it to a parent. Set textContent when displaying plain text, especially text typed by a user. To change an element's appearance, use classList.toggle to add or remove a CSS class."
            },
            {
                heading: "Try the button and status example",
                text: "Start with the HTML below, then run the JavaScript example after these elements exist. It finds both elements, attaches a listener to the button, and updates the paragraph when the button is clicked. If you see an error about null, check that the IDs match and that the script runs after both elements are available.",
                example: '<button id="save" type="button">Save</button>\n<p id="status">Ready</p>',
                language: "HTML"
            }
        ],
        code: 'const button = document.querySelector("#save");\nconst status = document.querySelector("#status");\n\nbutton.addEventListener("click", () => {\n    status.textContent = "Saved";\n});',
        seconds: 55
    }
};
