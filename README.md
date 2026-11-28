# JSBasics

JSBasics is a beginner JavaScript course built with HTML, CSS, and JavaScript modules. Each lesson combines written explanations, working code examples, a video, and an exercise. Guests can study and practice. Signing in saves progress and unlocks rewards.

## How to Run

Open a terminal in the project folder and start a static server with Python 3.

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Open [JSBasics on localhost](http://127.0.0.1:8000/).

## Course and features

1. Variables, Data Types & Operators
2. Conditionals & Logic
3. Loops & Iteration
4. Functions & Scope
5. Arrays & Objects
6. DOM & Event Handling

- Each module has five questions at each of three difficulty levels, for 90 lesson questions in total.
- The untimed Final Review draws 12 questions, two from each module, and shows scores and explanations by topic.
- Signed-in learners can earn XP, build streaks, unlock animated companions, and download a personalized certificate after completing all six modules.
- Accounts support email or Google sign-in. Learners can edit their profile and reset their password with an email code.

## Required JavaScript topics and implementation

| Required topic | Where it appears in JSBasics |
| --- | --- |
| Arrays | Module 05 covers indexing, `map()`, and `filter()`. |
| Objects | Module 05 covers properties, destructuring, and spread. |
| Functions | Module 04 covers parameters, return values, and closures. |
| Factory | In the app, `createCharacterByKey()` creates a companion by ID. [Companion factory](js/factories/conditionalFactories.js) |
| JavaScript basics (Variables) | Module 01 covers `let`, `const`, data types, and operators. |
| Singleton Pattern | In the app, `CourseState.getInstance()` returns the shared state. [Course services](js/services/courseServices.js) |

## Important Notes

- On Windows, you can use `py` in place of `python` if needed.
- The project runs without a build step.
