import { quizzes } from "../../utils/constants";
import { Link, useNavigate } from "react-router-dom";

export default function QuizList() {
  const navigate = useNavigate();

  return (
    <div className="container">
      <span className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </span>

      <h2>Quizzes</h2>

      {quizzes.map((q) => (
        <div key={q.id} className="card">
          <h3>{q.title}</h3>

          <Link to={`/quiz/${q.id}`}>
            <button className="btn">Play</button>
          </Link>
        </div>
      ))}
    </div>
  );
}