/**
 * Parse the HTML string and return the text content.
 *
 * [INTERVISTATORE] L'API restituisce entità HTML (&quot; &#039; &amp;).
 * Usare una <textarea> evita di eseguire markup: il browser decodifica le entità
 * senza interpretare tag o script. Alternativa accettabile: DOMParser.
 * Segnale d'allarme: candidato che usa dangerouslySetInnerHTML per "risolvere"
 * la visualizzazione (rischio XSS su dati esterni).
 */
export const decodeHtml = (html: string) => {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
};

/**
 * Randomize the order of the array.
 *
 * [INTERVISTATORE] Questo approccio (chiave casuale + sort) è corretto e uniforme.
 * L'errore classico da notare è `array.sort(() => Math.random() - 0.5)`,
 * che produce una distribuzione sbilanciata. Il Fisher-Yates è l'alternativa "da manuale".
 * Non muta l'array originale: importante perché i dati arrivano dallo stato.
 */
export const randomizeArray = <T>(array: T[]): T[] => {
  return array
    .map((a) => ({ sort: Math.random(), value: a }))
    .sort((a, b) => a.sort - b.sort)
    .map((a) => a.value);
};

/**
 * FIX (throttle): Open Trivia DB accetta una richiesta ogni 5 secondi per IP.
 * La versione originale usava `lodash.throttle`, che durante la finestra di attesa
 * NON esegue la nuova chiamata ma restituisce il risultato dell'ultima eseguita:
 * cambiando categoria entro 5 secondi si ricevevano le domande della categoria precedente.
 *
 * Questo limitatore invece mette in coda le chiamate e le esegue tutte,
 * con i parametri giusti, distanziandole di almeno `intervalMs`.
 *
 * [INTERVISTATORE] Domanda da senior: "Che differenza c'è tra throttle e debounce,
 * e perché nessuno dei due è adatto a rispettare un rate limit lato server?"
 */
export const createRateLimiter = (intervalMs: number) => {
  let lastCallAt = Number.NEGATIVE_INFINITY;
  let queue: Promise<unknown> = Promise.resolve();

  return <T>(task: () => Promise<T>): Promise<T> => {
    const run = queue.then(async () => {
      const wait = lastCallAt + intervalMs - Date.now();
      if (wait > 0) {
        await new Promise((resolve) => setTimeout(resolve, wait));
      }
      lastCallAt = Date.now();
      return task();
    });

    // Un errore di una chiamata non deve bloccare quelle successive in coda.
    queue = run.catch(() => undefined);
    return run;
  };
};
