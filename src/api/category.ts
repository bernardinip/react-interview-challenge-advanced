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

  // FIX: fetch non rifiuta la Promise sugli errori HTTP (4xx/5xx), solo su errori di rete.
  // Senza questo controllo un 500 finiva in .json() con un errore poco chiaro.
  // [INTERVISTATORE] Domanda classica: "Quando fetch va nel catch?"
  if (!response.ok) {
    throw new Error(`Error ${response.status} while loading categories`);
  }

  const data = await response.json();

  return data;
};
