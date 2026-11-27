import throttle from "lodash.throttle";
import { getCategories, TriviaCategoryResponse } from "../api/category";
import { OPEN_T_DB_RATE_LIMIT } from "../constants";
import { FetchHookReturn, useFetch } from "./useFetch";

const getCategoriesThrottled = throttle(getCategories, OPEN_T_DB_RATE_LIMIT);

export const useCategories = (): FetchHookReturn<TriviaCategoryResponse> => {
  return useFetch<TriviaCategoryResponse>(getCategoriesThrottled);
};
