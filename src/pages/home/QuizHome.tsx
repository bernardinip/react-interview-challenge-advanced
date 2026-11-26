import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QuestionsSelector } from "../../components/QuestionsSelector";
import { QuizInfoSelector } from "../../components/QuizInfoSelector";
import { useCategories } from "../../hooks/useCategories";
import type { QuizInfo, QuizResultData } from "../../types";
import "./QuizHome.css";

export const QuizHome = () => {
  const [quizInfo, setQuizInfo] = useState<QuizInfo>();
  const [quizId, setQuizId] = useState(0);

  const navigate = useNavigate();

  const [categories, categoriesLoading, categoriesError] = useCategories();

  const handleQuizInfoChange = (data: QuizInfo) => {
    setQuizInfo(data);
    setQuizId((id) => id + 1);
  };

  const handleQuizSubmit = (data: QuizResultData) => {
    console.debug({ data });

    // TODO 8. pass data to results page using your preferred method
    navigate("/results");
  };

  return (
    <div className="page">
      <h1>QUIZ MAKER</h1>

      {categoriesLoading ? (
        <p>Loading...</p>
      ) : (
        <QuizInfoSelector
          categories={categories?.trivia_categories || []}
          onSubmit={handleQuizInfoChange}
        />
      )}
      <strong>{categoriesError?.message ?? ""}</strong>

      {quizInfo && (
        <QuestionsSelector
          key={quizId}
          quizInfo={quizInfo}
          onSubmit={handleQuizSubmit}
        />
      )}
    </div>
  );
};
