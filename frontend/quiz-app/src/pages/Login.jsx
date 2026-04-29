import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate("/quizzes");
  };

  return (
    <div className="container">
      <h2>Login</h2>
      <button className="btn" onClick={handleLogin}>
        Login
      </button>
    </div>
  );
}