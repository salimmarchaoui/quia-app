import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import useAuth from "../hooks/useAuth.js";

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await signup({ name, email, password });
      navigate("/quizzes");
    } catch (err) {
      setError(err.message || "Erreur d'inscription");
    }
  };

  return (
    <div className="center fade">
      <form className="card form" onSubmit={handleSignup}>
        <h2 className="title">Signup 🚀</h2>

        {error && <div className="error-message">{error}</div>}

        <input
          type="text"
          placeholder="Name"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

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

        <button className="btn">Create Account</button>

        <p className="switch">
          Already have an account? <Link to="/">Login</Link>
        </p>
      </form>
    </div>
  );
}