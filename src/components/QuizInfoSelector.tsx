import { TriviaCategory } from "../api/category";
import { TRIVIA_DIFFICULTIES } from "../constants";
import type { QuizInfo } from "../types";

export interface QuizSelectorProps {
  categories: TriviaCategory[];
  onSubmit: (data: QuizInfo) => void;
}

export const QuizInfoSelector = (props: QuizSelectorProps) => {
  const { categories, onSubmit } = props;

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
    //TODO 7. submit form data using your preferred library or implementation
  };

  return (
    <form onSubmit={handleSubmit}>
      <select id="categorySelect" name="category" defaultValue="">
        <option value="" disabled>
          Select a category
        </option>
        {categories.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>

      <select id="difficultySelect" name="difficulty" defaultValue="">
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
    </form>
  );
};
