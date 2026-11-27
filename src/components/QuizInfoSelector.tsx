import { useState } from "react";
import { TriviaCategory } from "../api/category";
import { TRIVIA_DIFFICULTIES } from "../constants";
import type { QuizInfo } from "../types";

export interface QuizSelectorProps {
  categories: TriviaCategory[];
  onSubmit: (data: QuizInfo) => void;
}

export const QuizInfoSelector = (props: QuizSelectorProps) => {
  const { categories, onSubmit } = props;
  const [validationError, setValidationError] = useState<string>();

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    // TODO 7
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const category = String(formData.get("category") ?? "");
    const difficulty = String(formData.get("difficulty") ?? "");

    if (!category || !difficulty) {
      setValidationError("Please select both category and difficulty.");
      return;
    }

    setValidationError(undefined);
    onSubmit({ categoryId: category, difficulty });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <select
        id="categorySelect"
        name="category"
        aria-label="Category"
        defaultValue=""
      >
        <option value="" disabled>
          Select a category
        </option>
        {categories.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>

      <select
        id="difficultySelect"
        name="difficulty"
        aria-label="Difficulty"
        defaultValue=""
      >
        <option value="" disabled>
          Select difficulty
        </option>
        {Object.entries(TRIVIA_DIFFICULTIES).map(([label, value]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      <button id="createBtn" type="submit">
        Create
      </button>

      {validationError && <p role="alert">{validationError}</p>}
    </form>
  );
};
