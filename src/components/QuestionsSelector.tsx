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

// [INTERVISTATORE] Questo componente viene rimontato a ogni nuovo quiz tramite `key`
// (vedi QuizHome.tsx): è il modo idiomatico per azzerare tutto lo stato interno
// (risposte selezionate, dati caricati) senza effetti di "reset".
export const QuestionsSelector = (props: QuizSelectorProps) => {
  const { quizInfo, onSubmit } = props;
  const [selectedAnswersDict, setSelectedAnswersDict] =
    useState<QuizResultDict>({});

  const [questionsInfo, questionsLoading, questionsError] = useQuestions(
    quizInfo.categoryId,
    quizInfo.difficulty
  );

  // TODO 5. Transform API data for display.
  // Memoize the transformed questions so random order stays stable during unrelated re-renders.
  //
  // [INTERVISTATORE] Punti chiave:
  //   - useMemo è NECESSARIO qui (non un'ottimizzazione): senza, ogni click su una risposta
  //     provoca un re-render e un nuovo mescolamento, e le risposte "saltano". Ottima domanda:
  //     "Cosa succede se togli useMemo?"
  //   - Decodificare TUTTO ciò che poi viene confrontato: domanda, risposte E risposta corretta.
  //   - Alternativa valida: trasformare i dati una volta sola nel fetcher, fuori dal render.
  const questionsInfoForQuiz: QuestionInfoQuiz[] = useMemo(() => {
    return (
      questionsInfo?.results.map((questionInfo) => {
        // Shuffle the correct answer together with the distractors so its position is not predictable.
        const allAnswers = randomizeArray([
          questionInfo.correct_answer,
          ...questionInfo.incorrect_answers,
        ]);

        return {
          // FIX (punteggio errato): la versione originale NON decodificava correctAnswer,
          // mentre decodificava le risposte mostrate. Con entità HTML (es. "&quot;Heat&quot;")
          // il confronto selectedAnswer === correctAnswer falliva e una risposta giusta
          // risultava sbagliata, sia nei colori sia nel punteggio.
          correctAnswer: decodeHtml(questionInfo.correct_answer),
          // The API returns HTML entities; decode visible text so users see readable questions and choices.
          question: decodeHtml(questionInfo.question),
          answers: allAnswers.map((answer) => decodeHtml(answer)),
        };
      }) ?? [] // Keep rendering safe before data arrives or when there are no results.
    );
  }, [questionsInfo]);
  // End TODO 5.

  const questionsCount = questionsInfoForQuiz.length;

  // [INTERVISTATORE] Questi due useMemo sono superflui: Object.keys su 5 elementi e un confronto
  // costano meno della memoizzazione stessa. Buona domanda per capire se il candidato
  // usa useMemo con criterio o "per abitudine".
  const selectedQuestions = useMemo(
    () => Object.keys(selectedAnswersDict).length,
    [selectedAnswersDict]
  );

  // FIX: in origine era `questionsCount === selectedQuestions`. Durante il caricamento
  // valgono entrambi 0, quindi il pulsante Submit compariva mentre le domande caricavano.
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
    // TODO 6. Handle answer selection.
    // Key answers by question text so selections remain associated with the right question.
    //
    // [INTERVISTATORE] Due cose da verificare:
    //   - aggiornamento immutabile (spread di un nuovo oggetto), mai `dict[q] = a` sullo stato;
    //   - forma funzionale `setState(prev => ...)`: corretta perché il nuovo stato dipende dal
    //     precedente. Domanda: "Quando è indispensabile la forma funzionale?"
    // Variante: cliccando di nuovo la stessa risposta la si potrebbe deselezionare (toggle);
    // il README dice che resta evidenziata, quindi non è richiesto.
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
