
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { validateRegister } from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const errors = validateRegister(form);

    if (Object.keys(errors).length) {
      setError(Object.values(errors).join(", "));
      return;
    }

    try {
      setLoading(true);

      await register({
        ...form,
        age: Number(form.age),
      });

      setSuccess("Registration successful! Please login.");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (err) {
      setError(
        !err.response
          ? "Unable to connect to server. Please try again."
          : err.response.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Create Account</h2>

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <input
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={update}
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={update}
        />

        <input
          name="age"
          type="number"
          placeholder="Age"
          value={form.age}
          onChange={update}
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={update}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Registering..." : "Register"}
        </button>

        <p>
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
