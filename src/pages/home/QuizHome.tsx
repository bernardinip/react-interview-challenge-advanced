import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QuestionsSelector } from "../../components/QuestionsSelector";
import { QuizInfoSelector } from "../../components/QuizInfoSelector";
import { useCategories } from "../../hooks/useCategories";
import type { QuizInfo, QuizResultData } from "../../types";
import type { QuizResultsState } from "../results/QuizResults";
import "./QuizHome.css";

export const QuizHome = () => {
  const [quizInfo, setQuizInfo] = useState<QuizInfo>();
  // FIX (risposte che restavano): contatore che cambia a ogni "Create".
  // Usato come `key` di QuestionsSelector, ne forza il rimontaggio: si azzerano le risposte
  // selezionate e si ricaricano domande nuove, anche se categoria e difficoltà sono le stesse.
  // Prima, creando un secondo quiz, le risposte del primo restavano nello stato.
  const [quizId, setQuizId] = useState(0);

  const navigate = useNavigate();

  const [categories, categoriesLoading, categoriesError] = useCategories();

  const handleQuizInfoChange = (data: QuizInfo) => {
    setQuizInfo(data);
    setQuizId((id) => id + 1);
  };

  const handleQuizSubmit = (data: QuizResultData) => {
    // TODO 8. Pass quiz data to the results page.
    // Router state carries this one-time quiz result to the next page without global state or URL data.
    //
    // [INTERVISTATORE] Opzioni da discutere, nessuna "giusta" in assoluto:
    //   - state del router (scelta qui): semplice, ma si perde con refresh o link diretto;
    //   - query string / URL: condivisibile, ma dati lunghi e risposte visibili;
    //   - Context o store (Redux, Zustand): sopravvive alla navigazione, non al refresh;
    //   - sessionStorage: sopravvive al refresh della scheda.
    // Un senior dovrebbe citare almeno due alternative con i rispettivi limiti.
    const state: QuizResultsState = {
      questions: data.questionsInfo,
      results: data.results,
    };
    navigate("/results", { state });
  };

  return (
    <div className="page">
      <h1>QUIZ MAKER</h1>

      {categoriesLoading ? (
        <p>Loading...</p>
      ) : (
        <QuizInfoSelector
          categories={categories?.trivia_categories || []}
          onSubmit={handleQuizInfoChange}
        />
      )}
      {categoriesError && <strong role="alert">{categoriesError.message}</strong>}

      {quizInfo && (
        <QuestionsSelector
          key={quizId}
          quizInfo={quizInfo}
          onSubmit={handleQuizSubmit}
        />
      )}
    </div>
  );
};
