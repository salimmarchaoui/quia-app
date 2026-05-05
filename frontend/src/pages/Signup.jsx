import { useState } from "react";
import API from "../api/axios";
import Input from "../components/Input";
import Button from "../components/Button";
import AuthLayout from "../layouts/AuthLayout";
import { Link } from "react-router-dom";

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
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
      await API.post("/auth/signup", form);
      alert("Account created ✅");
    } catch (err) {
      alert(err.response?.data?.msg || "Error");
    }
  };

  return (
    <AuthLayout>
      <h2>Signup</h2>

      <form onSubmit={handleSubmit}>
        <Input
          placeholder="Name"
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <Input
          placeholder="Email"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <Input
          type="password"
          placeholder="Password"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <Button text="Signup" />
      </form>

      <p>
        Already have account? <Link to="/">Login</Link>
      </p>
    </AuthLayout>
  );
}