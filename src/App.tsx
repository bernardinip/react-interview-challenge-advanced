import { BrowserRouter, HashRouter, Route, Routes } from "react-router-dom";
import { QuizHome } from "./pages/home/QuizHome";
import { QuizResults } from "./pages/results/QuizResults";

function App() {
  const Router = window.location.protocol === "file:" ? HashRouter : BrowserRouter;

  return (
    <Router>
      <Routes>
        <Route path="/" element={<QuizHome />} />
        <Route path="results" element={<QuizResults />} />
      </Routes>
    </Router>
  );
}

export default App;
