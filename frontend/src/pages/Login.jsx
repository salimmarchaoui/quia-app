import { useState } from "react";
import API from "../api/axios";
import Input from "../components/Input";
import Button from "../components/Button";
import AuthLayout from "../layouts/AuthLayout";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

export default function Login() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        email: "",
        password: "",
    });
    const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateEmail(form.email)) {
      alert("Please enter a valid email address.");
      return;
    }
    try {
      const res = await API.post("/auth/login", form);
        localStorage.setItem("token", res.data.token);
        navigate("/dashboard");     
       
    } catch (err) {
      alert(err.response?.data?.msg || "Error");
    }
  };

  return (
    <AuthLayout>
      <h2>Login</h2>

      <form onSubmit={handleSubmit}>
        <Input
          placeholder="Email"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <Input
          type="password"
          placeholder="Password"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <Button text="Login" />
      </form>

      <p>
        Don't have account? <Link to="/signup">Signup</Link>
      </p>
    </AuthLayout>
  );
}