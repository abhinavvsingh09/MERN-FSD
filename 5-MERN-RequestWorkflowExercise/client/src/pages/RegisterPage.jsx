
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import Message from "../components/Message";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const change = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      await registerUser({
        ...form,
        age: Number(form.age)
      });

      await refreshUser();
      navigate("/dashboard");
    } catch (err) {
      setMessage(err.response?.data?.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-card">
      <h1>Create Account</h1>
      <Message message={message} />

      <form onSubmit={submit}>
        <input
          name="name"
          placeholder="Full name"
          value={form.name}
          onChange={change}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={change}
          required
        />

        <input
          name="age"
          type="number"
          placeholder="Age"
          min="18"
          value={form.age}
          onChange={change}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password (minimum 8 characters)"
          minLength={8}
          value={form.password}
          onChange={change}
          required
        />

        <button disabled={busy}>
          {busy ? "Registering..." : "Register"}
        </button>
      </form>

      <p>
        Already registered? <Link to="/login">Login</Link>
      </p>
    </main>
  );
}
