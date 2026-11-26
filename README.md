# Quiz Maker App

## Instructions

Built using Vite + React

dev:

```
npm run dev
```

build:

```
npm run build
```

preview:

```
npm run preview
```

## Interview Info

**STEP #1 - Implement the ability to select a trivia category and difficulty level**

![results.png](docs/dropdown.png)

- The API used to get the list of categories can be found at: https://opentdb.com/api_category.php
- The 3 difficulty levels are: Easy, medium, hard.
- Note that styling is not that important for this project, and the layout of your application can be different as long as the application works properly. This is a React interview, not a CSS or HTML interview.

**STEP #2 - Display a 5-question quiz based on the selected category/difficulty**

![docs/form.png](docs/form.png)

![docs/questions.gif](docs/questions.gif)

- Use the [Open Trivia Database API](https://opentdb.com/) to get the data. For instance, this request will give you 5 questions for easy film trivia:
  https://opentdb.com/api.php?amount=5&category=11&difficulty=easy&type=multiple
- Answers should be displayed in **a random order**. Each possible answer should be a clickable button that gets highlighted and remains as such when clicked. When all questions are answered, a submit button should become visible.

> STEP #3 - Display the results of the quiz with the right/wrong answers
>
> **RESULTS**
>
> ![docs/results.png](docs/results.png)
>
> ![docs/newquiz.png](docs/newquiz.png)

- Once the user submits their quiz, navigate to a different component (using a React router) that highlights the user’s answers in green color when it is a correct answer, or red color when it is the wrong answer. The correct answer is always displayed in green.
- Display the final score at the bottom with the following color scale:
  - Red color if 0 or 1 correct answer, Yellow color if 2 or 3 correct answers, Green color if 4 or 5 correct answers
- Add a button at the bottom of the page that redirects to the new quiz creation screen.
