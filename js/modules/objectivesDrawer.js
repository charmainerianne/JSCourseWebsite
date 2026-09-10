const objectivesData = {
    variables: {
        tag: "Topic 01",
        title: "Variables, Data Types, and Operators",
        description: "Variables act as labeled containers for storing data values. Modern JavaScript uses let and const to manage variable scoping predictably, while a rich set of primitive types and operators handles data manipulation.",
        keyPoints: [
            "Use 'const' by default to prevent accidental reassignment; use 'let' only when you explicitly intend to rebind the variable value.",
            "Avoid 'var' due to its function-scoping and hoisting behaviors, which frequently introduce bugs and variable leakage.",
            "JavaScript features seven primitive types: String, Number, Boolean, Null, Undefined, BigInt, and Symbol. Primitive values are immutable.",
            "Strict equality (===) compares both value and type without type coercion, whereas loose equality (==) performs implicit type conversion before comparing.",
            "Arithmetic (+, -, *, /), Logical (&&, ||, ??), and Comparison (===, !==, >) operators form the foundation for all JavaScript expressions."
        ],
        detailedBreakdown: {
            title: "Core Mechanics",
            subsections: [
                {
                    heading: "Variable Declarations",
                    items: [
                        { label: "const", detail: "Block-scoped declaration for identifiers that cannot be reassigned. Note: Properties of a const object or array can still be mutated."},
                        { label: "let", detail: "Block-scoped declaration for variables whose values will change over time (e.g., loop counters, reassigned flags)."},
                        { label: "var", detail: "Legacy declaration mode. Subject to hoisting (initialized as undefined) and function-scoping, which bypasses standard block limits."}
                    ]
                },
                {
                heading: "Data Types",
                items: [
                    { label: "String", detail: "'Hello' or `Template string with ${expression}`" },
                    { label: "Number", detail: "42 or 3.14 (Double-precision 64-bit IEEE 754)" },
                    { label: "Boolean", detail: "true or false" },
                    { label: "Undefined", detail: "Unassigned variable state automatically set by the engine" },
                    { label: "Null", detail: "Intentional absence of any object value" },
                    { label: "BigInt", detail: "9007199254740991n (Handles integers beyond Number.MAX_SAFE_INTEGER)" },
                    { label: "Symbol", detail: "Symbol('id') (Guaranteed unique identifier)" }
                ]
                },
                {
                    heading: "Non-primitive types (Arrays, Objects, Functions) stored by reference rather than value.",
                    items: [
                        { label: "Equality", detail: "=== (Strict Equality) vs == (Loose Equality) vs !== (Strict Inequality)" },
                        { label: "Logical", detail: "&& (AND), || (OR), ?? (Nullish Coalescing - evaluates right side only if left is null or undefined)" },
                        { label: "Ternary", detail: "condition ? exprIfTrue : exprIfFalse" }
                    ]
                }
            ]
        },
        code: `// Variable declarations
        const courseName = "Javascript Basics";
        let enrolledStudents = 25;
    
        // Arithmetic & string interpolation
        enrolledStudents += 1;
        const message = \`Welcome to \${courseName}! Total: \${enrolledStudents}\`;

        // Strict comparison
        console.log(enrolledStudents === 26); // true`
        },

        conditionals: {
            tag: "Topic 02",
            title: "Conditional Statements & Logic",
            description: "Conditionals allow your code to evaluate expressions as true or false, executing different blocks depending on user inpute or state.",
            keyPoints: [
                "if/else if/else structure evaluate conditions sequentially.",
                "Ternary operator provides a concise inline if/else expression: condition ? a : b.",
                "Logical operators: AND (&&), OR (||), NOT (!).",
                "Switch statements match exact values against multiple cases."
            ],
            detailedBreakdown: {
                title: "Branching Constructs",
                subsections: [
                    {
                        heading: "Control Flow Statements",
                        items: [
                            { label: "if / if else", detail: "Executes the first block whose condition resolves to a truthy value." },
                            { label: "switch / case", detail: "Tests an expression agaisnt multiple case value using strict equality (===). "},
                            { label: "break / default", detail: "Prevents fall-trhough in switches and handles unmatched fallback cases." }
                        ]
                    },
                    {
                        heading: "Evaluation Logic",
                        items: [
                            { label: "Truth / False", detail: "Values coerced to false: 0, '', null, undefined, NaN, and false." },
                            { label: "Short-Circuiting", detail: "expr1 && expr2 (stops if first is false); expr1 || expr2 (stops if first is truthy)."}
                        ]
                    },
                    {
                        heading: "Conditional Expressions",
                        items: [
                            { label: "Ternary", detail: "Compact inline branching: const status = score >= 75 ? 'Pass' : 'Fail';" },
                            { label: "Nullish Coalescing", detail: "const port = process.env.PORT ?? 3000; avoids replacing false 0 or ''." }
                        ]
                    }
                ]
            },
            code: `const score = 85;
            
        if (score >= 90) {
            console.log("Grade: A")
        } else if (score >= 80) {
            console log.("Grade: B")
        } else {
            console.log("Review required");
        }
            
        // Ternary Operator
        const status = score >= 60 ? "Passed" : "Failed";`
        },
        loops: {
            tag: "Topic 03",
            title: "Loops & Iteration",
            description: "Loops execute a block of code repeatedly as long as a specified condition remains true, preventing manual code duplication.",
            keyPoints: [
                "Standard 'for' loop: Best when the number of iterations is known ahead of time.",
                "'while' loop: Runs as long as the condition evaluates to true.",
                "'for...of' loop: Iterates over iterable objects like Arrays and String.",
                "Prevent infinite loops by ensuring termination counters update properly."
            ],
            detailedBreakdown: {
                title: "Iteration Mechanism",
                subsections: [
                    {
                        heading: "Standard Loops",
                        items: [
                            { label: "for loop", detail: "Deterministic loop: for (let i = 0; i < count; i++) { ... }." },
                            { label: "while loop", detail: "Executes indeterminate cycles while the target condition stays true."},
                            { label: "do...while", detail: "Guarantees a minimum of one run prior to evalueting the conditional test." }
                        ]
                    },
                    {
                        heading: "Collection Traversals",
                        items: [
                            { label: "for...of", detail: "Iterates over values of iterable collections (Arrays, Strings, Maps)." },
                            { label: "for...in", detail: "Iterates across enumerable property keys of an object."}
                        ]
                    },
                    {
                        heading: "Loop Controls",
                        items: [
                            { label: "break", detail: "Exits the loop body instantly, transferring control outside the block." },
                            { label: "continue", detail: "Aborts current iteration and jumps directly tothe step counter." }
                        ]
                    }
                ]
            },
            code: `const modules = ["Variables", "Logic", "Loops", "Functions"];
            
        // Standard for loop
        for (let i = 0; i < modules.length; i++) {
            console.log(\`Module \${i + 1}: \${modules[i]}\`);
        }
            
        // Modern for...of loop
        for (const mod of modules) {
            console.log("Current item:", mod);
        }`
        },
        functions: {
            tag: "Topic 04",
            title: "Functions & Scope",
            description: "Functions encapsulate reusable logic. They accept input arguments, perform calculations, and return a resulting output.",
            keyPoints: [
                "Function Declarations vs. Arrow Functions (()=>{}) syntax.",
                "Parameters allow data input; the 'return' keyword sends results back.",
                "Block Scope: Variables declared with let/const exist only inside their enclosing curly braces {}.",
                "Closures allow inner functions to retain access to outer variables."
            ],
            detailedBreakdown: {
                title: "Syntax & Scoping",
                subsections: [
                    {
                        heading: "Declaration Styles",
                        items: [
                            { label: "Declaration", detail: "function add(a, b) { return a + b; } (Fully hoisted)." },
                            { label: "Expression", detail: "const add = function(a, b) { return a + b; };"},
                            { label: "Arrow Function", detail: "const add = (a, b) => a + b; (Lexical 'this' binding)." }
                        ]
                    },
                    {
                        heading: "Parameters & Returns",
                        items: [
                            { label: "Defaults", detail: "Assigns safe fallbacks: function greet(name = 'Student') { ... }." },
                            { label: "Rest Operator", detail: "Packs arguments into an array: function sum(...nums) { ... }"},
                            { label: "Return Rule", detail: "Functions without an explicit 'return' statement yield undefined." }
                        ]
                    },
                    {
                        heading: "Scope Hierarchy",
                        items: [
                            { label: "Block Scope", detail: "Variables declared with let/const live solely within { } boundaries." },
                            { label: "Closures", detail: "Inner functions preserve access to parent scopes over their full lifetime."}
                        ]
                    }
                ]
            },
            code: `// Arrow function with default parameter
        const calculateArea = (width, height = 10) => {
            return width * height;
        };
        
        const roomArea = calculateArea(5);
        console.log(\`Total Area: \${roomArea} sq ft\`); // 50 sq ft`
        },
        dom: {
            tag: "Topic 05",
            title: "DOM Manipulation & Event Handling",
            description: "The Document Object Model (DOM) is an object-based representation of your HTML that JavaScript can read, manipulate, and animate in real-time.",
            keyPoints: [
                "Selecting elements: querySelector(), querySelectorAll(), getElementId().",
                "Modifying properties: textContent, innerHTML, classList.add(), style.",
                "Event Listeners: addEventListener('click', callback) binds actions to user behavior.",
                "Preventing default actions with event.preventDefault()."
            ],
            detailedBreakdown: {
                title: "Web APIs & Events",
                subsections: [
                    {
                        heading: "Node Selection",
                        items: [
                            { label: "querySelector", detail: "Retrieves the first DOM node that matches any valid CSS selector." },
                            { label: "querySelectorAll", detail: "Returns a static NodeList containing all matching DOM elements."},
                            { label: "getElementId", detail: "Fast direct lookups for unique ID identifiers across the document." }
                        ]
                    },
                    {
                        heading: "Element Modification",
                        items: [
                            { label: "textContent", detail: "Sets or retrieves raw text safely without HTML parsing." },
                            { label: "classList", detail: "Manipulates classes: et.classList.toggle('active') without string regex."},
                            { label: "style Property", detail: "Direct inline CSS override: et.style.backgroundColor = '#237d32'."}
                        ]
                    },
                    {
                        heading: "Event Architecture",
                        items: [
                            { label: "addEventListener", detail: "Compact inline branching: const status = score >= 75 ? 'Pass' : 'Fail';" },
                            { label: "preventDefault", detail: "const port = process.env.PORT ?? 3000; avoids replacing false 0 or ''." },
                            { label: "Event Bubbling", detail: "Events bubble up from inner children to root ancestors through propagation."}
                        ]
                    }
                ]
            },
            code: `const button = document.querySelector("#submitBtn");
        const message = document.querySelector(".status-msg");
        
        button.addEventListener("click", (event) => {
            event.preventDefault();
            message.textContent = "data successfully saved to memory!";
            message.classList.toggle("highlight");

            console.log("Target Element:", event.target);
        });`
        },
        arrays: {
            tag: "Topic 06",
            title: "Arrays & Objects",
            description: "Arrays hold ordered lists of data and begins at 0, while objects organize data as key-value pairs representing complex real-world entities.",
            keyPoints: [
                "Array methods: push(), pop(), map(), filter(), forEach(), find().",
                "Object use key:value pairs acccessed with dot notation or bracket notation.",
                "Object destructuring extracts properties into standalone variables.",
                "Arrayscan can store collections of objects for data-driven UIs."
            ],
            detailedBreakdown: {
                title: "Data Structures",
                subsections: [
                    {
                        heading: "Array Methods",
                        items: [
                            { label: ".map()", detail: "Transforms every element into a new array by running a mapping function." },
                            { label: ".filter()", detail: "Returns a filtered array of items passing a boolean truth check."},
                            { label: ".reduce()", detail: "Reduces an array down to a single value (number, object, or grouped array)." },
                            { label: ".push() / .pop()", detail: "Appends or removes elements from the terminal end of an array."}
                        ]
                    },
                    {
                        heading: "Object Structures",
                        items: [
                            { label: "Key-Value Pairs", detail: "Stores properties as identifier keys mapped to primitive or object values." },
                            { label: "Property Access", detail: "Use dot notation for static keys, bracket notation for computed keys"}
                        ]
                    },
                    {
                        heading: "Modern Operations",
                        items: [
                            { label: "Destructuring", detail: "const { name, score } = student; extracts properties directly." },
                            { label: "Spread Operator", detail: "[...array1, ...array2] shallow-copies array items into a new list." }
                        ]
                    }
                ]
            },
            code: `// Array of student objects
        const students = [
            { id: 101, name: "Jennie", score: 92 },
            { id: 102, name: "Maria", score: 78 },
            { id: 103, name: "Riley", score: 88 }
        ];
        
        // Higher-order functional methods
        const honorRoll = students
            .filter(student => student.score >= 85);
            .map(student => student.name);

        console.log("Honor Roll Students:", honorRoll); // ["Jennie", "Riley"]`
    }
};

export function initObjectivesDrawer() {
    const cards = document.querySelectorAll(".clickable-card");
    const drawer = document.getElementById("objectiveDrawer");
    const overlay = document.getElementById("drawerOverlay");
    const closeBtn = document.getElementById("closeDrawerBtn");

    const drawerTag = document.getElementById("drawerTag");
    const drawerTitle = document.getElementById("drawerTitle");
    const drawerDesc = document.getElementById("drawerDescription");
    const drawerList = document.getElementById("drawerKeyPoints");
    const drawerCode = document.getElementById("drawerCode");
    const drawerDetailed = document.getElementById("drawerDetailedBreakdown");

    if (!drawer || !overlay || !closeBtn) {
        console.error("Drawer failed to initialize! Missing required DOM elements:", {
            drawer: !!drawer,
            overlay: !!overlay,
            closeBtn: !!closeBtn
        });
        return;
    };

    function openDrawer(topicKey) {
        const data = objectivesData[topicKey];
        if (!data) return;

        drawerTag.textContent = data.tag;
        drawerTitle.textContent = data.title;
        drawerDesc.textContent = data.description;
        drawerCode.textContent = data.code;

        drawerList.innerHTML = "";
        data.keyPoints.forEach(point => {
            const li = document.createElement("li");
            li.textContent = point;
            drawerList.appendChild(li);
        });

        if (drawerDetailed && data.detailedBreakdown) {
            drawerDetailed.innerHTML = "";
            const sectionHeading = document.createElement("h3");
            sectionHeading.textContent = data.detailedBreakdown.title;
            drawerDetailed.appendChild(sectionHeading);

            data.detailedBreakdown.subsections.forEach(sub => {
                const subContainer = document.createElement("div");
                subContainer.className = "breakdown-subgroup";

                const subTitle = document.createElement("h4");
                subTitle.textContent = sub.heading;
                subContainer.appendChild(subTitle);

                const ul = document.createElement("ul");
                ul.className = "drawer-sublist";

                const listItems = sub.items || sub.item || [];
                listItems.forEach(item => {
                    const li = document.createElement("li");
                    li.innerHTML = `<strong>${item.label}:</strong> ${item.detail}`;
                    ul.appendChild(li);
                });

                subContainer.appendChild(ul);
                drawerDetailed.appendChild(subContainer);
            });
        }

        overlay.classList.remove("hidden");
        drawer.classList.add("open");
        document.body.style.overflow = "hidden";
    }

    function closeDrawer() {
        drawer.classList.remove("open");
        overlay.classList.add("hidden");
        document.body.style.overflow = "";
    }

    cards.forEach(card => {
        card.addEventListener("click", () => {
            const topic = card.getAttribute("data-topic");
            openDrawer(topic);
        });
    });

    closeBtn.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("open")) {
            closeDrawer();
        }
    });
}