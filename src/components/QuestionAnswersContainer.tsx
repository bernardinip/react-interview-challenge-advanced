import "./QuestionAnswersContainer.css";

import { AnswerButton } from "./AnswerButton";

export interface QuestionAnswersSelectorProps {
  question: string;
  correctAnswer: string;
  answers: string[];
  selectedAnswer: string;
  handleSelect?: (answer: string) => void;
  showResults?: boolean;
}

export const QuestionAnswersContainer = (
  props: QuestionAnswersSelectorProps
) => {
  const {
    question,
    selectedAnswer,
    correctAnswer,
    answers,
    showResults,
    handleSelect,
  } = props;

  // TODO 4 pass props to AnswerButton

  return (
    <div className="question">
      <h2>{question}</h2>
      <div className="answers-row">
        {answers.map((answer) => (
          <AnswerButton />
        ))}
      </div>
    </div>
  );
};
