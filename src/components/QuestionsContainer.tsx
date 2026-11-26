import type { QuestionInfoQuiz, QuizResultDict } from "../types";
import { QuestionAnswersContainer } from "./QuestionAnswersContainer";

export interface QuestionsContainer {
  questionsLoading: boolean;
  questionsInfoForQuiz: QuestionInfoQuiz[];
  selectedAnswersDict: QuizResultDict;
  questionsError: Error | undefined;
  handleSelect: (answer: string, questionInfo: QuestionInfoQuiz) => void;
}

export const QuestionsContainer = (props: QuestionsContainer) => {
  const {
    questionsError,
    questionsInfoForQuiz,
    questionsLoading,
    selectedAnswersDict,
    handleSelect,
  } = props;

  if (questionsLoading) {
    return <p>Loading...</p>;
  }

  return (
    <>
      {questionsInfoForQuiz.map((questionInfo) => (
        <QuestionAnswersContainer
          // [INTERVISTATORE] Key sul testo della domanda: regge perché le 5 domande sono diverse,
          // ma un id stabile generato in fase di trasformazione (TODO 5) sarebbe più robusto.
          key={questionInfo.question}
          question={questionInfo.question}
          correctAnswer={questionInfo.correctAnswer}
          answers={questionInfo.answers}
          // FIX: il fallback era la stringa "invalid": se una risposta fosse stata
          // letteralmente "invalid" sarebbe risultata selezionata. Stringa vuota = nessuna scelta.
          selectedAnswer={selectedAnswersDict[questionInfo.question] ?? ""}
          handleSelect={(answer) => handleSelect(answer, questionInfo)}
        />
      ))}
      {questionsError && <strong role="alert">{questionsError.message}</strong>}
    </>
  );
};
