import { useMemo } from "react";
import {
  getQuestions,
  QuestionParams,
  QuestionsResponse,
} from "../api/questions";
import { OPEN_T_DB_RATE_LIMIT } from "../constants";
import { createRateLimiter } from "../utils";
import { FetchHookReturn, useFetch } from "./useFetch";

// FIX (throttle): sostituito lodash.throttle con un limitatore a coda.
// Con throttle, una seconda chiamata entro 5 secondi restituiva la Promise della chiamata
// precedente, cioè le domande della categoria/difficoltà vecchia. Vedi utils.ts.
const scheduleOpenTdbCall = createRateLimiter(OPEN_T_DB_RATE_LIMIT);

// Deduplica delle richieste identiche in corso.
// Motivo: in sviluppo React.StrictMode monta, smonta e rimonta il componente, quindi
// l'effetto parte due volte con gli stessi parametri. Senza deduplica la seconda chiamata
// aspetterebbe 5 secondi nel limitatore. Così entrambe condividono la stessa Promise.
const inFlight = new Map<string, Promise<QuestionsResponse>>();

const getQuestionsRateLimited = (
  params: QuestionParams
): Promise<QuestionsResponse> => {
  const key = JSON.stringify(params);
  const pending = inFlight.get(key);
  if (pending) return pending;

  const request = scheduleOpenTdbCall(() => getQuestions(params)).finally(() =>
    inFlight.delete(key)
  );
  inFlight.set(key, request);
  return request;
};

export const useQuestions = (
  categoryId: string,
  difficulty: string,
  amount = 5
): FetchHookReturn<QuestionsResponse> => {
  // TODO 2. Pass request parameters to the shared fetch hook.
  // useFetch's effect depends on params, so creating this object inline would give it a new identity
  // on every render and restart the request, clearing the current data and showing loading again.
  // Memoizing by the actual query values only refetches when category, difficulty, or amount changes.
  //
  // [INTERVISTATORE] È il TODO più rivelatore del livello. Nello starter i parametri sono
  // già passati come oggetto inline: funziona "a vista", ma provoca un loop di richieste
  // (nuovo oggetto a ogni render -> effetto -> setState -> render -> ...).
  // Un senior deve accorgersene da solo e spiegare l'identità referenziale.
  // Alternative accettabili: passare primitive come dipendenze, oppure una chiave stringa.
  // Follow-up: "Con TanStack Query come lo risolveresti?" (queryKey con i valori).
  const params: QuestionParams = useMemo(
    () => ({
      categoryId,
      difficulty,
      amount,
    }),
    [categoryId, difficulty, amount]
  );
  return useFetch<QuestionsResponse, QuestionParams>(
    getQuestionsRateLimited,
    params
  );
};
