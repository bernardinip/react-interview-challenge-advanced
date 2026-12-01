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
    // TODO 7. Validate and submit the selected quiz settings.
    // Prevent the browser's default form navigation; a reload would discard this SPA's in-memory state.
    // Do not start quiz loading while either selection is absent, or the request can use incomplete settings.
    //
    // [INTERVISTATORE] Il TODO dice "using your preferred library or implementation": tre risposte valide.
    //   a) form non controllato + FormData (scelta qui: le select sono già non controllate,
    //      nessuno stato aggiuntivo e nessun re-render a ogni cambio);
    //   b) select controllate con useState;
    //   c) libreria (react-hook-form, Formik): accettabile se motivata, eccessiva per due campi.
    // Errore da notare: dimenticare preventDefault (la pagina si ricarica e lo stato si perde).
    //
    // [INTERVISTATORE] Alternative valide:
    // 1) Lettura dei campi da `FormData`:
    // const formData = new FormData(event.currentTarget);
    // const categoryId = String(formData.get("category") ?? "");
    // const difficulty = String(formData.get("difficulty") ?? "");
    // if (!categoryId || !difficulty) {
    //   setValidationError("Please select both category and difficulty.");
    //   return;
    // }
    // onSubmit({ categoryId, difficulty });
    //
    // 2) Lettura dei controlli nominati:
    // const form = event.currentTarget;
    // const categoryId = (form.elements.namedItem("category") as HTMLSelectElement).value;
    // const difficulty = (form.elements.namedItem("difficulty") as HTMLSelectElement).value;
    // if (categoryId && difficulty) onSubmit({ categoryId, difficulty });
    //
    // 3) Select controllate:
    // const [categoryId, setCategoryId] = useState("");
    // const [difficulty, setDifficulty] = useState("");
    // onSubmit solo dopo `categoryId && difficulty`; ogni select usa
    // `value` e `onChange={(event) => setCategoryId(event.target.value)}`.
    //
    // `event.preventDefault()` deve essere eseguito in tutte le varianti.
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const category = String(formData.get("category") ?? "");
    const difficulty = String(formData.get("difficulty") ?? "");

    // FIX (validazione inefficace): in origine l'opzione "Select a category" aveva valore "-1"
    // e "Select difficulty" non aveva value (quindi valeva il suo testo). Entrambi sono stringhe
    // non vuote: il controllo `!category || !difficulty` passava e partiva una richiesta
    // con category=-1, che l'API rifiuta. Ora i placeholder hanno value="" e sono disabilitati.
    if (!category || !difficulty) {
      // FIX: messaggio inline invece di alert(), che blocca la pagina e non è accessibile.
      setValidationError("Please select both category and difficulty.");
      return;
    }

    setValidationError(undefined);
    onSubmit({ categoryId: category, difficulty });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* [INTERVISTATORE] Mancano le <label>: spunto di accessibilità per chi dichiara WCAG. */}
      <select
        id="categorySelect"
        name="category"
        aria-label="Category"
        // FIX: defaultValue era "Select", un valore che non corrisponde a nessuna option
        // (React mostrava comunque la prima, ma è un errore latente).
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
