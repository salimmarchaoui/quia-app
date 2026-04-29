import { useParams, useNavigate } from "react-router-dom";
import { quizzes } from "../../utils/constants";
import { useState } from "react";

export default function TakeQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();

  const quiz = quizzes.find((q) => q.id === parseInt(id));

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);

  if (!quiz) return <h2>Not found</h2>;

  if (index >= quiz.questions.length) {
    return (
      <div className="container">
        <h2 className="score">Score: {score}</h2>

        <button className="btn" onClick={() => navigate("/quizzes")}>
          Back to Quizzes
        </button>
      </div>
    );
  }

  const q = quiz.questions[index];

  const handle = (opt) => {
    if (opt === q.answer) setScore(score + 1);
    setIndex(index + 1);
  };

  return (
    <div className="container">
      <span className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </span>

      <h3>{q.question}</h3>

      {q.options.map((opt, i) => (
        <div key={i} className="option" onClick={() => handle(opt)}>
          {opt}
        </div>
      ))}
    </div>
  );
}