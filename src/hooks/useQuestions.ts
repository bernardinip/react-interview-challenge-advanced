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
  // useFetch depends on the identity of `params`. If this object is created inline,
  // every render produces a different reference, so the effect runs after every render.
  //
  // This is a correctness issue, not a performance optimization or result caching:
  // when a request completes, setData triggers a render; that render changes `params`;
  // the effect starts another request and clears the current data. This creates an
  // asynchronous fetch/render loop: not an infinite synchronous React render, but a
  // repeated cycle after every request completes.
  //
  // `useMemo` is one way to provide stable request identity. It preserves the reference
  // while the query values are unchanged and only creates a new one when a refetch is
  // actually required. A custom fetch hook could alternatively depend on the primitive
  // values or a serialized key, but the inline object must not become an effect dependency.
  //
  // [INTERVISTATORE] È il TODO più rivelatore del livello. Nello starter i parametri sono
  // già passati come oggetto inline: funziona "a vista", ma provoca un loop di richieste
  // (nuovo oggetto a ogni render -> effetto -> setState -> render -> ...).
  // Un senior deve accorgersene da solo e spiegare l'identità referenziale.
  // Alternative accettabili: passare primitive come dipendenze, oppure una chiave stringa.
  // Follow-up: "Con TanStack Query come lo risolveresti?" (queryKey con i valori).
  //
  // [INTERVISTATORE] Alternative valide:
  // 1) Oggetto memoizzato:
  // const params = useMemo(
  //   () => ({ categoryId, difficulty, amount }),
  //   [categoryId, difficulty, amount]
  // );
  // return useFetch(getQuestionsRateLimited, params);
  //
  // 2) useFetch modificato per accettare primitive:
  // return useFetch(
  //   () => getQuestionsRateLimited({ categoryId, difficulty, amount }),
  //   [categoryId, difficulty, amount]
  // );
  //
  // 3) Chiave serializzata stabile, con ricostruzione dei parametri nel callback:
  // const queryKey = JSON.stringify({ categoryId, difficulty, amount });
  // return useFetch(queryKey, () => {
  //   const params: QuestionParams = JSON.parse(queryKey);
  //   return getQuestionsRateLimited(params);
  // });
  // Le opzioni 2 e 3 richiedono che useFetch supporti esplicitamente queste API.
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
