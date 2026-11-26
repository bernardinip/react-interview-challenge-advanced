import throttle from "lodash.throttle";
import { getCategories, TriviaCategoryResponse } from "../api/category";
import { OPEN_T_DB_RATE_LIMIT } from "../constants";
import { FetchHookReturn, useFetch } from "./useFetch";

// [INTERVISTATORE] Qui throttle è innocuo: la chiamata non ha parametri, quindi restituire
// il risultato della chiamata precedente è corretto (anzi evita la doppia richiesta di StrictMode).
// Il problema emerge solo con le domande, che hanno parametri: vedi useQuestions.ts.
// Nota anche che `getCategoriesThrottled` è definita fuori dal componente: ha identità stabile,
// quindi non fa ripartire l'effetto di useFetch. Domanda utile: "E se fosse definita dentro l'hook?"
const getCategoriesThrottled = throttle(getCategories, OPEN_T_DB_RATE_LIMIT);

export const useCategories = (): FetchHookReturn<TriviaCategoryResponse> => {
  return useFetch<TriviaCategoryResponse>(getCategoriesThrottled);
};
