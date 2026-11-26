import { OPEN_T_DB_RATE_LIMIT } from "../constants";
import {
  getQuestions,
  QuestionParams,
  QuestionsResponse,
} from "../api/questions";
import { createRateLimiter } from "../utils";
import { FetchHookReturn, useFetch } from "./useFetch";

const scheduleOpenTdbCall = createRateLimiter(OPEN_T_DB_RATE_LIMIT);

// Identical requests already in flight share the same Promise.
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
  // TODO 2. pass paramers to the hook

  return useFetch<QuestionsResponse, QuestionParams>(getQuestionsRateLimited, {
    categoryId,
    difficulty,
    amount,
  });
};
