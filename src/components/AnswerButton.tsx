import "./AnswerButton.css";

export interface AnswerButtonProps {
  name: string;
  isCorrect?: boolean;
  isSelected?: boolean;
  handleToggle?: () => void;
}

export const AnswerButton = (props: AnswerButtonProps) => {
  const { name, isSelected, isCorrect, handleToggle } = props;

  const isChecked = isCorrect === undefined ? Boolean(isSelected) : isCorrect;
  const isInvalid = Boolean(isSelected) && isCorrect === false;

  // TODO 3
  const className = ["answer-button", isChecked && "checked", isInvalid && "invalid"]
    .filter(Boolean)
    .join(" ");

  return (
    <input
      type="button"
      disabled={!handleToggle}
      className={className}
      onClick={handleToggle}
      value={name}
      aria-pressed={isSelected}
    />
  );
};
