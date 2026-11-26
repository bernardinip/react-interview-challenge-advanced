import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { QuestionAnswersContainer } from "../../components/QuestionAnswersContainer";
import type { QuestionInfoQuiz, QuizResultDict } from "../../types";
import "./QuizResults.css";

export const QuizResults = () => {
  const navigate = useNavigate();

  const handleNewQuiz = () => {
    navigate("/");
  };

  // TODO 9. get data from previous page using your preferred method
  const questions: QuestionInfoQuiz[] = [];
  const results: QuizResultDict = {};

  const questionsDict = Object.fromEntries(
    questions.map((questionInfo) => [
      questionInfo.question,
      questionInfo.correctAnswer,
    ])
  );

  const correctQuestions = Object.entries(results).filter(
    ([question, answer]) => questionsDict[question] === answer
  ).length;

  const resultClassName = useMemo(() => {
    if (correctQuestions < 2) return "results bad";

    if (correctQuestions < 4) return "results ok";

    return "results good";
  }, [correctQuestions]);

  return (
    <div className="page">
      <h1>QUIZ RESULTS</h1>

      <div className="questions-container">
        {questions.map((questionInfo) => (
          <QuestionAnswersContainer
            key={questionInfo.question}
            question={questionInfo.question}
            correctAnswer={questionInfo.correctAnswer}
            answers={questionInfo.answers}
            selectedAnswer={results[questionInfo.question]}
            showResults
          />
        ))}
      </div>

      <div className={resultClassName}>
        You scored {correctQuestions} out of {questions.length}
      </div>

      <button className="reset-button" onClick={handleNewQuiz}>
        Create a new quiz
      </button>
    </div>
  );
};
