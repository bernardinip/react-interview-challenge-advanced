import { API_ENDPOINT, OpenTDBErrorCodes } from "../constants";

export interface QuestionInfo {
  type: string;
  difficulty: string;
  category: string;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

export interface QuestionParams {
  categoryId: string;
  difficulty: string;
  amount?: number;
}

export interface QuestionsResponse {
  response_code: number;
  results: QuestionInfo[];
}

export const getQuestions = async (
  params: QuestionParams
): Promise<QuestionsResponse> => {
  const { categoryId, difficulty, amount = 5 } = params;

  const url = new URL(API_ENDPOINT);
  url.searchParams.set("amount", amount.toString());
  url.searchParams.set("category", categoryId);
  url.searchParams.set("difficulty", difficulty.toLowerCase());
  url.searchParams.set("type", "multiple");

  const request = new Request(url);
  const response = await fetch(request);
  const data = await response.json();

  const responseCode = data.response_code;
  if (typeof responseCode === "number" && responseCode !== 0) {
    const reason =
      OpenTDBErrorCodes[responseCode as keyof typeof OpenTDBErrorCodes] ||
      "unknown error";
    throw new Error(`Error [${responseCode}] in fetching data: ${reason}`);
  }

  if (!data.results) {
    throw new Error("No results found");
  }

  return data;
};
