import { API_CATEGORY_ENDPOINT } from "../constants";

export interface TriviaCategory {
  id: number;
  name: string;
}

export interface TriviaCategoryResponse {
  trivia_categories: TriviaCategory[];
}

export const getCategories = async (): Promise<TriviaCategoryResponse> => {
  const response = await fetch(API_CATEGORY_ENDPOINT);

  if (!response.ok) {
    throw new Error(`Error ${response.status} while loading categories`);
  }

  const data = await response.json();

  return data;
};
