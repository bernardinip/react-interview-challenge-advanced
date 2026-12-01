import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { QuestionAnswersContainer } from "../../components/QuestionAnswersContainer";
import type { QuestionInfoQuiz, QuizResultDict } from "../../types";
import "./QuizResults.css";

export interface QuizResultsState {
  questions: QuestionInfoQuiz[];
  results: QuizResultDict;
}

// FIX (tipizzazione): location.state è `any` (o `unknown`). Una type guard evita di fidarsi
// ciecamente di dati che possono mancare o arrivare in forma diversa.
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

  // TODO 9. Read quiz data passed from the previous page.
  //
  // [INTERVISTATORE] Prova pratica: chiedere al candidato di ricaricare la pagina /results.
  // Lo state del router si perde: come gestisce il caso? (redirect, messaggio, persistenza).
  // FIX: in origine si mostrava "You scored 0 out of 0" su sfondo rosso. Ora si torna alla home.
  //
  // [INTERVISTATORE] Alternative valide:
  // 1) Lettura diretta dopo una type guard:
  // if (!isQuizResultsState(location.state)) {
  //   return <Navigate to="/" replace />;
  // }
  // const { questions, results } = location.state;
  //
  // 2) Ripristino da `sessionStorage`, se il mittente lo ha salvato:
  // const rawState = sessionStorage.getItem("quiz-results");
  // const storedState: unknown = rawState ? JSON.parse(rawState) : undefined;
  // const state = isQuizResultsState(location.state)
  //   ? location.state
  //   : storedState;
  // if (!isQuizResultsState(state)) return <Navigate to="/" replace />;
  // const { questions, results } = state;
  //
  // 3) Lettura da Context/Redux/Zustand:
  // const state = useQuizResults();
  // if (!isQuizResultsState(state)) return <Navigate to="/" replace />;
  // const { questions, results } = state;
  // Le alternative 2 e 3 richiedono la corrispondente scrittura alla partenza.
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

  // FIX: era un useMemo dopo il quale ora c'è un return anticipato (il redirect sopra):
  // un hook dopo un return condizionale viola le Rules of Hooks. Il calcolo è banale,
  // quindi basta una funzione pura senza memoizzazione.
  // [INTERVISTATORE] Domanda: "Perché non posso mettere un hook dopo un if con return?"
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
