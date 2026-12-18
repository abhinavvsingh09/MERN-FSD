
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import { validateLogin } from "../utils/validators";

export default function Login() {
  const { login, sessionMessage, setSessionMessage } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSessionMessage("");

    const errors = validateLogin(form);

    if (Object.keys(errors).length) {
      setError(Object.values(errors).join(", "));
      return;
    }

    try {
      setLoading(true);
      await login(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        !err.response
          ? "Unable to connect to server. Please check your internet connection."
          : err.response.data?.message || "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Login</h2>

        {sessionMessage && <p className="success">{sessionMessage}</p>}
        {error && <p className="error">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}
