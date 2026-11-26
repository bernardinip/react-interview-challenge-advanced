/**
 * Parse the HTML string and return the text content
 */
export const decodeHtml = (html: string) => {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
};

/**
 * Randomize the order of the array
 */
export const randomizeArray = (array: string[]) => {
  return array
    .map((a) => ({ sort: Math.random(), value: a }))
    .sort((a, b) => a.sort - b.sort)
    .map((a) => a.value);
};

/**
 * Queue async calls so that consecutive executions are at least `intervalMs` apart.
 * Every call runs with its own arguments (unlike throttle, which may return a previous result).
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

    queue = run.catch(() => undefined);
    return run;
  };
};
