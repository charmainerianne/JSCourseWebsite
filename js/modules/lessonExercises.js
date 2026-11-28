export const exerciseLevels = ["Beginner", "Intermediate", "Advanced"];

// Each row contains a question, the correct answer, two alternatives, and feedback.
export const lessonExercises = {
    variables: [
        [
            ["Which keyword declares a variable you plan to reassign?", "let", "const", "return", "let allows reassignment."],
            ['What type is "5"?', "string", "number", "boolean", "Quotes make it a string."],
            ["What is 4 + 3?", "7", "43", "1", "Both operands are numbers."],
            ["Which value is a boolean?", "false", '"false"', "0", "false is one of the two boolean values."],
            ["What does === compare?", "Value and type", "Type only", "Value after conversion", "Strict equality does not convert types."]
        ],
        [
            ["What does let points = 4; points += 3; leave in points?", "7", "4", "43", "The assignment adds 3 to the current number."],
            ['What does 5 === "5" return?', "false", "true", "undefined", "The operands have different types."],
            ['What does "2" + 3 return?', '"23"', "5", "NaN", "Adding to a string joins the values as text."],
            ["What does typeof true return?", '"boolean"', '"true"', '"number"', "typeof returns the type name as a string."],
            ["What is 11 % 4?", "3", "2", "7", "11 divided by 4 leaves a remainder of 3."]
        ],
        [
            ["What happens if you reassign const total = 5?", "A TypeError is thrown", "The value changes", "The assignment is ignored", "A const binding cannot be reassigned."],
            ["Can you change item.count after const item = { count: 1 }?", "Yes", "No", "Only if item uses let", "const holds the object reference steady. Its properties can still change."],
            ["What does Number('6') + 2 return?", "8", '"62"', '"8"', "Number converts the string before addition."],
            ["What is the result of 2 + 3 * 4?", "14", "20", "24", "Multiplication happens before addition."],
            ["What is the value of let score; before assignment?", "undefined", "null", "0", "An uninitialized let binding receives undefined."]
        ]
    ],
    conditionals: [
        [
            ["Which block runs when an if condition is false and there is no else if?", "else", "if", "Both blocks", "else handles the fallback."],
            ["What is 7 > 3?", "true", "false", "7", "The comparison is true."],
            ["Which operator means both conditions must be true?", "&&", "||", "!", "&& is logical AND."],
            ["Which operator reverses a boolean?", "!", "&&", "===", "! negates a value."],
            ["What does score >= 60 check?", "Score is 60 or higher", "Score is higher than 60", "Score is 60 or lower", ">= includes equality."]
        ],
        [
            ["What is true && false?", "false", "true", "undefined", "Both values must be true for AND."],
            ["What is false || true?", "true", "false", "null", "OR succeeds if either value is true."],
            ['What is age >= 18 ? "Adult" : "Minor" when age is 17?', '"Minor"', '"Adult"', "false", "A ternary selects the expression after the colon when the test is false."],
            ["If score is 95 and the first branch checks >= 60, will a later else if >= 90 run?", "No", "Yes", "Only with strict equality", "Only the first matching branch in the chain runs."],
            ["What does default handle in a switch?", "Cases with no match", "The first matching case", "Every matching case", "default is the fallback label."]
        ],
        [
            ['What is Boolean("")?', "false", "true", "undefined", "The empty string is falsy."],
            ['What is 0 || 10?', "10", "0", "true", "OR returns the right operand when the left one is falsy."],
            ["What is 0 ?? 10?", "0", "10", "false", "Nullish coalescing falls back only for null or undefined."],
            ["Why is break often used in a switch case?", "To prevent fall-through", "To restart the switch", "To force default to run", "break exits the switch."],
            ["What does !(true || false) evaluate to?", "false", "true", "undefined", "The OR expression is true, then ! reverses it."]
        ]
    ],
    loops: [
        [
            ["What does for...of visit in an array?", "Values", "Property names", "Only the first item", "for...of visits each value."],
            ["How many times does a for...of loop over [2, 4, 6] run?", "3", "2", "6", "There are three array entries."],
            ["When does a while loop stop?", "When its condition becomes false", "After exactly one pass", "When it reaches the last line", "The condition controls whether another pass happens."],
            ["What does i++ do?", "Adds 1 to i", "Doubles i", "Subtracts 1 from i", "++ increments the variable."],
            ["Where should a running total be initialized?", "Before the loop", "Inside every pass", "After the loop", "The total must survive from one pass to the next."]
        ],
        [
            ["What values does for (let i = 0; i < 3; i++) visit?", "0, 1, 2", "1, 2, 3", "0, 1, 2, 3", "The condition fails as soon as i reaches 3."],
            ["If total starts at 0, what is the sum of [3, 5, 7]?", "15", "12", "7", "Each item is added to the previous total."],
            ["What does continue do?", "Skips the rest of this iteration", "Exits the loop entirely", "Repeats the current iteration", "continue moves to the next iteration."],
            ["What does break do inside a loop?", "Exits the loop", "Skips just one instruction", "Resets the counter", "break stops the nearest loop."],
            ["How many times does for (let i = 2; i <= 6; i += 2) run?", "3", "2", "4", "It visits 2, 4, and 6."]
        ],
        [
            ["Two nested loops run 2 and 3 times respectively. How many inner passes execute?", "6", "5", "3", "The inner loop runs three times for each outer pass."],
            ["What index is the last valid one in an array of length 4?", "3", "4", "2", "Array indices start at zero."],
            ["What values are logged by for (let i = 3; i > 0; i--) console.log(i)?", "3, 2, 1", "3, 2, 1, 0", "2, 1, 0", "The condition stops the loop before zero prints."],
            ["How many times does a while loop run if its condition is false initially?", "0", "1", "It depends on the body", "while checks the condition before entering the body."],
            ["How many times does do...while run if its condition is always false?", "1", "0", "2", "do...while checks the condition after the first pass."]
        ]
    ],
    functions: [
        [
            ["What does return do?", "Sends a result back to the caller", "Prints to the console", "Declares a parameter", "The caller receives the return value."],
            ["What is a parameter?", "A name for an input in the function definition", "The returned result", "A function call", "Parameters represent inputs in a declaration."],
            ["How do you call a function named greet?", "greet()", "greet", "function greet", "Parentheses call the function."],
            ["Where can a variable declared with const inside a function be used?", "Within its local scope", "Anywhere on the page", "Only outside the function", "It stays local to its enclosing scope."],
            ["When is a default parameter used?", "When the argument is omitted or undefined", "On every call", "When the argument is zero", "Passing undefined has the same effect as omitting the argument."]
        ],
        [
            ["What is the result of (x => x * 2)(4)?", "8", "4", "6", "The arrow function doubles its input."],
            ["What does function add(a, b) { return a + b; } return for add(2, 5)?", "7", "25", "3", "The two arguments are numbers and are added."],
            ["What does a function with no return statement return?", "undefined", "null", "false", "A missing return value is undefined."],
            ["What does greet(name = 'friend') receive in name for greet('Sam')?", '"Sam"', '"friend"', "undefined", "A supplied argument takes precedence over the default."],
            ["What is stored by const run = greet;?", "A reference to the function", "The result of calling greet", "The text name of greet", "There are no call parentheses."]
        ],
        [
            ["What does (function () { return 6; })() produce?", "6", "A function object", "undefined", "The final parentheses invoke the function immediately."],
            ["What is a closure able to retain?", "Access to variables in its enclosing scope", "Only its return value", "All variables on the page", "A function keeps access to the environment where it was defined."],
            ["What does ((value = 5) => value)(0) return?", "0", "5", "undefined", "Zero is a supplied value, so the default is skipped."],
            ["What does () => ({ done: true }) return when called?", "An object", "A boolean", "undefined", "Parentheses make the braces an object expression."],
            ["What does function double(n) { return n * 2; } return for double(double(3))?", "12", "6", "9", "The inner call returns 6, then the outer call doubles it."]
        ]
    ],
    dom: [
        [
            ["What does the DOM represent?", "The page as a tree of nodes", "The browser history", "A list of network requests", "The DOM lets code read and change page nodes."],
            ["What does querySelector('#save') find?", "The first element with id save", "All buttons", "Every element with class save", "# denotes an ID selector."],
            ["Which method registers a click handler?", "addEventListener", "querySelector", "textContent", "addEventListener connects an event to a function."],
            ["Which property changes the text inside an element?", "textContent", "style", "tagName", "Assign textContent to replace its text."],
            ["What event name is used for a button click?", '"click"', '"clicked"', '"button"', "The standard event name is click."]
        ],
        [
            ["What does document.querySelector('.card') return when nothing matches?", "null", "An empty array", "undefined", "querySelector returns null if there is no match."],
            ["Which call creates a new paragraph node?", "document.createElement('p')", "document.querySelector('p')", "document.append('p')", "createElement builds a node without attaching it."],
            ["What does element.classList.toggle('active') do?", "Adds or removes the class", "Deletes the element", "Replaces every class", "toggle changes whether that class is present."],
            ["What does button.addEventListener('click', save) pass as its second argument?", "A function reference", "The result of calling save", "A CSS selector", "The browser calls save later when the click happens."],
            ["How do you add a new node inside a container?", "container.append(node)", "node.querySelector(container)", "container.textContent = node", "append inserts the node as a child."]
        ],
        [
            ["What does event.preventDefault() do on a form submit?", "Prevents the normal form submission", "Removes the listener", "Stops all future submit events", "It cancels the browser's default action for that event."],
            ["Which property points to the element where the event began?", "event.target", "event.currentTarget", "event.type", "target is the original event target."],
            ["Which property points to the element whose listener is currently running?", "event.currentTarget", "event.target", "event.detail", "currentTarget identifies the listener's own element."],
            ["How many matches can querySelectorAll return?", "Zero or more", "Exactly one", "At most one", "It returns a NodeList containing all matches."],
            ["What does textContent do with the string '<strong>Hi</strong>'?", "Displays it as text", "Creates a bold element", "Throws a syntax error", "The string is treated as text rather than HTML."]
        ]
    ],
    arrays: [
        [
            ["Which notation creates an array?", "[1, 2]", "{ one: 1 }", '"1, 2"', "Square brackets create an array literal."],
            ["Which index accesses the first array item?", "0", "1", "-1", "JavaScript array indexing starts at zero."],
            ["What does object.count read?", "The count property", "The number of properties", "The first item", "Dot notation reads a named property."],
            ["Which method adds an item to the end of an array?", "push", "pop", "shift", "push appends an item."],
            ["What is [4, 8, 12].length?", "3", "12", "2", "The array contains three items."]
        ],
        [
            ["What is [2, 3, 4].map(n => n * 2)?", "[4, 6, 8]", "[2, 3, 4]", "[2, 4, 6]", "map produces one transformed value per element."],
            ["What is [2, 3, 4].filter(n => n > 2)?", "[3, 4]", "[2]", "[2, 3, 4]", "Only values greater than 2 pass the test."],
            ["What does const { name } = { name: 'Mia' }; assign to name?", '"Mia"', '"name"', "undefined", "Object destructuring selects the matching property."],
            ["What does [{ done: true }, { done: false }].filter(t => t.done).length return?", "1", "0", "2", "Only the first item passes the filter."],
            ["What does [10, 20].map(n => n + 1)[0] return?", "11", "10", "21", "The first mapped value is 10 + 1."]
        ],
        [
            ["What is [1, 2, 3, 4].filter(n => n % 2 === 0).map(n => n * 3)?", "[6, 12]", "[3, 9]", "[2, 4]", "filter keeps 2 and 4, then map triples them."],
            ["What is [1, 2].concat([3])?", "[1, 2, 3]", "[1, 2, [3]]", "[3, 1, 2]", "concat joins the two arrays into a new array."],
            ["What does const [first, , third] = [7, 8, 9]; assign to third?", "9", "8", "undefined", "The empty slot skips the second entry."],
            ["What is the result of { ...{ done: false }, done: true }.done?", "true", "false", "undefined", "The later property overwrites the earlier one."],
            ["After const copy = [...original], what does copy === original return?", "false", "true", "It depends on the items", "The spread creates a separate array object."]
        ]
    ]
};
