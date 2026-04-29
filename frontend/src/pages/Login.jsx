import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import useAuth from "../hooks/useAuth.js";

export default function Login() {
  const navigate = useNavigate();

  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await login({ email, password });
      navigate("/quizzes");
    } catch (err) {
      setError(err.message || "Erreur de connexion");
    }
  };

  return (
    <div className="center fade">
      <form className="card form" onSubmit={handleLogin}>
        <h2 className="title">Login 🔐</h2>

        {error && <div className="error-message">{error}</div>}

        <input
          type="email"
          placeholder="Email"
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="btn">Login</button>

        <p className="switch">
          Don’t have an account? <Link to="/signup">Signup</Link>
        </p>
      </form>
    </div>
  );
}