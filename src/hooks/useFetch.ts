import { useEffect, useState } from "react";

export type FetchHookReturn<TData, TError = Error> = [
  TData | undefined,
  boolean,
  TError | undefined
];

export function useFetch<TData, TParams = unknown, TError = Error>(
  callback: (params: TParams) => Promise<TData>,
  params: TParams
): FetchHookReturn<TData, TError>;

export function useFetch<TData, TError = Error>(
  callback: () => Promise<TData>
): FetchHookReturn<TData, TError>;

export function useFetch<TData, TParams = unknown, TError = Error>(
  callback: (params?: TParams) => Promise<TData>,
  params?: TParams
): FetchHookReturn<TData, TError> {
  const [data, setData] = useState<TData>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<TError>();

  // TODO 1. Implement data fetching and loading logic.
  // Keep request state together so every screen can handle loading, success, and failure consistently.
  //
  // [INTERVISTATORE] Cosa aspettarsi, in ordine di maturità:
  //   1. useEffect con dipendenze [callback, params] e i tre stati data / loading / error.
  //   2. Reset di data ed error a ogni nuova richiesta (altrimenti si vedono dati vecchi).
  //   3. Cleanup dell'effetto: un flag `ignore` o un AbortController per scartare
  //      le risposte arrivate dopo che i parametri sono cambiati (race condition).
  //   4. Bonus: accorgersi che in StrictMode (dev) l'effetto parte due volte.
  // Errori tipici: async direttamente come callback di useEffect; dipendenze mancanti;
  // nessun cleanup. Domanda di follow-up: "Cosa succede se la seconda richiesta
  // risponde prima della prima?"
  //
  // [INTERVISTATORE] Alternativa completa con `.then()` invece di async/await:
  // useEffect(() => {
  //   let ignore = false;
  //
  //   setData(undefined);
  //   setError(undefined);
  //   setLoading(true);
  //
  //   callback(params)
  //     .then((result) => {
  //       if (!ignore) setData(result);
  //     })
  //     .catch((err) => {
  //       const normalized = err instanceof Error ? err : new Error(String(err));
  //       if (!ignore) setError(normalized as TError);
  //     })
  //     .finally(() => {
  //       if (!ignore) setLoading(false);
  //     });
  //
  //   return () => {
  //     ignore = true;
  //   };
  // }, [callback, params]);
  useEffect(() => {
    // FIX (race condition): la versione originale non aveva cleanup.
    // Se i parametri cambiavano mentre una richiesta era in corso, la risposta più lenta
    // poteva sovrascrivere quella più recente, o aggiornare lo stato di un componente smontato.
    // Si usa un flag invece di AbortController perché la richiesta delle domande è condivisa
    // (vedi useQuestions): annullarla romperebbe l'altro chiamante.
    let ignore = false;

    const fetchData = async () => {
      setData(undefined);
      setError(undefined);
      setLoading(true);

      try {
        const result = await callback(params);
        if (!ignore) setData(result);
      } catch (err) {
        // Normalizziamo: un `throw "stringa"` non ha .message e romperebbe la UI.
        const normalized = err instanceof Error ? err : new Error(String(err));
        if (!ignore) setError(normalized as TError);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchData();

    return () => {
      ignore = true;
    };
  }, [callback, params]);
  // End TODO 1.

  return [data, loading, error];
}
