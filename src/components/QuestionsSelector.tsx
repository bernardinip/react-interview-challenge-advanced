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
  //
  // [INTERVISTATORE] Alternative valide (mantenere stabile l'ordine casuale):
  // 1) Trasformazione memoizzata con `for...of`:
  // const questionsInfoForQuiz = useMemo(() => {
  //   const result: QuestionInfoQuiz[] = [];
  //   for (const item of questionsInfo?.results ?? []) {
  //     result.push({
  //       question: decodeHtml(item.question),
  //       correctAnswer: decodeHtml(item.correct_answer),
  //       answers: randomizeArray([item.correct_answer, ...item.incorrect_answers])
  //         .map(decodeHtml),
  //     });
  //   }
  //   return result;
  // }, [questionsInfo]);
  //
  // 2) `reduce` memoizzato:
  // const questionsInfoForQuiz = useMemo(
  //   () =>
  //     (questionsInfo?.results ?? []).reduce<QuestionInfoQuiz[]>((list, item) => {
  //       list.push({
  //         question: decodeHtml(item.question),
  //         correctAnswer: decodeHtml(item.correct_answer),
  //         answers: randomizeArray([item.correct_answer, ...item.incorrect_answers])
  //           .map(decodeHtml),
  //       });
  //       return list;
  //     }, []),
  //   [questionsInfo]
  // );
  //
  // 3) Trasformare il payload nel fetcher, così il render riceve già il formato UI.
  // In tal caso memoizzare qui non è necessario, ma i dati trasformati devono avere
  // un'identità stabile e l'ordine delle risposte non deve essere rimescolato a ogni render.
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
    //
    // [INTERVISTATORE] Alternative valide:
    // 1) Forma funzionale con `Object.assign`:
    // setSelectedAnswersDict((prev) =>
    //   Object.assign({}, prev, { [questionInfo.question]: answer })
    // );
    //
    // 2) Copia esplicita del precedente stato:
    // setSelectedAnswersDict((prev) => {
    //   const next = { ...prev };
    //   next[questionInfo.question] = answer;
    //   return next;
    // });
    //
    // 3) Calcolata direttamente dall'oggetto corrente:
    // setSelectedAnswersDict({
    //   ...selectedAnswersDict,
    //   [questionInfo.question]: answer,
    // });
    // Valida per interazioni singole, ma la forma funzionale è più robusta con
    // aggiornamenti ravvicinati o concorrenti.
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
