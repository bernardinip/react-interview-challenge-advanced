import { FormEventHandler, useMemo, useState } from "react";
import { useQuestions } from "../hooks/useQuestions";
import type {
  QuestionInfoQuiz,
  QuizInfo,
  QuizResultData,
  QuizResultDict,
} from "../types";
import { decodeHtml, randomizeArray } from "../utils";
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
    quizInfo.difficulty
  );

  // TODO 5
  const questionsInfoForQuiz: QuestionInfoQuiz[] = useMemo(() => {
    return (
      questionsInfo?.results.map((questionInfo) => {
        const allAnswers = randomizeArray([
          questionInfo.correct_answer,
          ...questionInfo.incorrect_answers,
        ]);

        return {
          correctAnswer: decodeHtml(questionInfo.correct_answer),
          question: decodeHtml(questionInfo.question),
          answers: allAnswers.map((answer) => decodeHtml(answer)),
        };
      }) ?? []
    );
  }, [questionsInfo]);

  const questionsCount = questionsInfoForQuiz.length;

  const selectedQuestions = useMemo(
    () => Object.keys(selectedAnswersDict).length,
    [selectedAnswersDict]
  );

  const isReady = useMemo(
    () => questionsCount > 0 && questionsCount === selectedQuestions,
    [questionsCount, selectedQuestions]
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
    // TODO 6
    setSelectedAnswersDict((prev) => ({
      ...prev,
      [questionInfo.question]: answer,
    }));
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
