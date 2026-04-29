import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="navbar">
      <h2>QuizApp</h2>

      <div className="nav-links">
        <Link to="/">Login</Link>
        <Link to="/signup">Signup</Link>
        <Link to="/quizzes">Quizzes</Link>
      </div>
    </nav>
  );
}