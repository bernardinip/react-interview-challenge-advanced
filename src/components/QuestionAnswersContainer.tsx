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

  // TODO 4. Pass answer state and selection behavior to each answer button.
  // Deriving these props here keeps a button tied to its answer and lets the same component
  // render interactive quiz choices or mark answers in results mode.
  //
  // [INTERVISTATORE] Cosa guardare:
  //   - `key`: deve essere stabile e unica. La risposta va bene (le 4 opzioni sono diverse);
  //     l'indice no, perché le risposte sono mescolate. Chiedere sempre "perché questa key?".
  //   - isCorrect solo in modalità risultati: altrimenti si rivela la risposta durante il quiz
  //     (visibile anche dai React DevTools: domanda bonus sulla "sicurezza" lato client).
  //   - handleToggle assente nei risultati, così il pulsante è read-only.
  //
  // [INTERVISTATORE] Alternative valide per generare AnswerButton:
  // 1) JSX diretto con callback:
  // answers.map((answer) => (
  //   <AnswerButton
  //     key={answer}
  //     name={answer}
  //     isSelected={selectedAnswer === answer}
  //     isCorrect={showResults ? correctAnswer === answer : undefined}
  //     handleToggle={
  //       handleSelect && !showResults ? () => handleSelect(answer) : undefined
  //     }
  //   />
  // ))
  //
  // 2) Handler creato una volta per mappa e props derivate:
  // answers.map((answer) => {
  //   const selectAnswer = () => handleSelect?.(answer);
  //   return (
  //     <AnswerButton
  //       key={answer}
  //       name={answer}
  //       isSelected={selectedAnswer === answer}
  //       isCorrect={showResults ? correctAnswer === answer : undefined}
  //       handleToggle={!showResults && handleSelect ? selectAnswer : undefined}
  //     />
  //   );
  // })
  //
  // 3) Se AnswerButton espone `answer`, può derivare il closure internamente:
  // <AnswerButton
  //   answer={answer}
  //   selectedAnswer={selectedAnswer}
  //   correctAnswer={showResults ? correctAnswer : undefined}
  //   onSelect={showResults ? undefined : handleSelect}
  // />
  // L'opzione 3 richiede di cambiare coerentemente le props di AnswerButton.
  return (
    <div className="question">
      <h2>{question}</h2>
      <div className="answers-row">
        {answers.map((answer) => (
          <AnswerButton
            key={answer}
            name={answer}
            isSelected={selectedAnswer === answer}
            isCorrect={showResults ? correctAnswer === answer : undefined}
            // FIX: la versione originale passava sempre una arrow function
            //   handleToggle={() => handleSelect && handleSelect(answer)}
            // quindi `disabled={!handleToggle}` non scattava mai e nei risultati
            // i pulsanti restavano cliccabili, contrariamente al commento.
            handleToggle={
              handleSelect && !showResults
                ? () => handleSelect(answer)
                : undefined
            }
          />
        ))}
      </div>
    </div>
  );
};
