import "./AnswerButton.css";

export interface AnswerButtonProps {
  name: string;
  /** Defined only in results mode: true for the correct answer, false for the others. */
  isCorrect?: boolean;
  isSelected?: boolean;
  /** Omitted in results mode: the button becomes disabled (read-only). */
  handleToggle?: () => void;
}

export const AnswerButton = (props: AnswerButtonProps) => {
  const { name, isSelected, isCorrect, handleToggle } = props;

  // FIX (colori dei risultati invertiti): la logica originale era
  //   isChecked = isSelected || isCorrect === true
  //   isInvalid = !isSelected && isCorrect === true
  // e marcava in ROSSO la risposta corretta non scelta e in VERDE la risposta sbagliata scelta,
  // l'opposto di quanto richiesto dal README.
  // Regola corretta:
  //   - durante il quiz (isCorrect undefined): verde = risposta selezionata;
  //   - nei risultati: verde = risposta corretta (sempre), rosso = risposta scelta ma sbagliata.
  //
  // [INTERVISTATORE] Nel progetto challenge queste due righe sono già scritte (corrette) e non
  // fanno parte del TODO. Domanda utile: "Leggi queste due righe: in quali casi il pulsante è rosso?"
  // Verifica che il candidato sappia leggere codice esistente prima di usarlo.
  const isChecked = isCorrect === undefined ? Boolean(isSelected) : isCorrect;
  const isInvalid = Boolean(isSelected) && isCorrect === false;

  // TODO 3. Apply classes for selected and correct answers.
  // Reuse the same button for quiz selection and results; results mode marks the correct choice
  // and leaves an incorrect selection distinguishable from it.
  //
  // [INTERVISTATORE] Accettabili: template string, array + filter(Boolean).join(" "),
  // o una libreria come clsx. Da evitare spazi doppi o "undefined" nella classe.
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
      // Accessibilità: comunica alle tecnologie assistive che il pulsante è "premuto".
      // [INTERVISTATORE] Spunto per chi dichiara esperienza WCAG (es. Nicola): un gruppo di risposte
      // a scelta singola sarebbe semanticamente un radio group (fieldset + input radio).
      aria-pressed={isSelected}
    />
  );
};
