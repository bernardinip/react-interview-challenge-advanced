import { useMemo } from "react";
import {
  getQuestions,
  QuestionParams,
  QuestionsResponse,
} from "../api/questions";
import { OPEN_T_DB_RATE_LIMIT } from "../constants";
import { createRateLimiter } from "../utils";
import { FetchHookReturn, useFetch } from "./useFetch";

const scheduleOpenTdbCall = createRateLimiter(OPEN_T_DB_RATE_LIMIT);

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
  // TODO 2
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
