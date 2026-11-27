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
          key={questionInfo.question}
          question={questionInfo.question}
          correctAnswer={questionInfo.correctAnswer}
          answers={questionInfo.answers}
          selectedAnswer={selectedAnswersDict[questionInfo.question] ?? ""}
          handleSelect={(answer) => handleSelect(answer, questionInfo)}
        />
      ))}
      {questionsError && <strong role="alert">{questionsError.message}</strong>}
    </>
  );
};
