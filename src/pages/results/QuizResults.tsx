import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { QuestionAnswersContainer } from "../../components/QuestionAnswersContainer";
import type { QuestionInfoQuiz, QuizResultDict } from "../../types";
import "./QuizResults.css";

export interface QuizResultsState {
  questions: QuestionInfoQuiz[];
  results: QuizResultDict;
}

const isQuizResultsState = (state: unknown): state is QuizResultsState =>
  typeof state === "object" &&
  state !== null &&
  Array.isArray((state as QuizResultsState).questions) &&
  typeof (state as QuizResultsState).results === "object";

export const QuizResults = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNewQuiz = () => {
    navigate("/");
  };

  // TODO 9
  if (!isQuizResultsState(location.state)) {
    return <Navigate to="/" replace />;
  }

  const { questions, results } = location.state;

  const questionsDict = Object.fromEntries(
    questions.map((questionInfo) => [
      questionInfo.question,
      questionInfo.correctAnswer,
    ])
  );

  const correctQuestions = Object.entries(results).filter(
    ([question, answer]) => questionsDict[question] === answer
  ).length;

  const resultClassName =
    correctQuestions < 2
      ? "results bad"
      : correctQuestions < 4
        ? "results ok"
        : "results good";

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
            selectedAnswer={results[questionInfo.question] ?? ""}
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
