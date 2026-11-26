import { FormEventHandler, useMemo, useState } from "react";
import { useQuestions } from "../hooks/useQuestions";
import type {
  QuestionInfoQuiz,
  QuizInfo,
  QuizResultData,
  QuizResultDict,
} from "../types";
import { QuestionsContainer } from "./QuestionsContainer";
import "./QuestionsSelector.css";

export interface QuizSelectorProps {
  quizInfo: QuizInfo;
  onSubmit: (data: QuizResultData) => void;
}

export const QuestionsSelector = (props: QuizSelectorProps) => {
  const { quizInfo, onSubmit } = props;
  const [selectedAnswersDict, setSelectedAnswersDict] =
    useState<QuizResultDict>({});

  const [questionsInfo, questionsLoading, questionsError] = useQuestions(
    quizInfo.categoryId,
    quizInfo.difficulty,
  );

  // TODO 5. manipulate data from api and transform it for the component
  // user randomizeArray to randomizer anwswers and decodeHtml to parse questions text
  const questionsInfoForQuiz: QuestionInfoQuiz[] = [];
  // END TODO 5.
  const questionsCount = questionsInfoForQuiz.length;

  const selectedQuestions = useMemo(
    () => Object.keys(selectedAnswersDict).length,
    [selectedAnswersDict],
  );

  const isReady = useMemo(
    () => questionsCount > 0 && questionsCount === selectedQuestions,
    [questionsCount, selectedQuestions],
  );

  const handleSubmit: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault();

    if (!isReady) {
      alert("Please answer all questions before submitting.");
      return;
    }

    onSubmit({
      results: selectedAnswersDict,
      questionsInfo: questionsInfoForQuiz,
    });
  };

  const handleSelect = (answer: string, questionInfo: QuestionInfoQuiz) => {
    // TODO 6. handle anwser selecton
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="questions-container">
        <QuestionsContainer
          questionsLoading={questionsLoading}
          questionsInfoForQuiz={questionsInfoForQuiz}
          selectedAnswersDict={selectedAnswersDict}
          handleSelect={handleSelect}
          questionsError={questionsError}
        />
      </div>
      {isReady && !questionsError && (
        <button className="submit-button" type="submit">
          Submit
        </button>
      )}
    </form>
  );
};
