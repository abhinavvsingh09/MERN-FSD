
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createRequest } from "../api/requestApi";
import { validateRequest } from "../utils/validators";
import Message from "../components/Message";

export default function RequestNewPage() {
  const [form, setForm] = useState({
    loanType: "PERSONAL",
    amount: "",
    tenureMonths: "",
    purpose: ""
  });

  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();

    const error = validateRequest(form);

    if (error) {
      setMessage(error);
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const res = await createRequest({
        ...form,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths)
      });

      const request = res.data.data;

      navigate(`/requests/${request._id}`, {
        state: {
          message: "Draft saved. Submit it when you are ready."
        }
      });
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Request creation failed"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-card">
      <h1>Create Loan Request</h1>

      <Message message={message} />

      <form onSubmit={submit}>
        <label>Loan Type</label>

        <select
          name="loanType"
          value={form.loanType}
          onChange={change}
        >
          {["HOME", "PERSONAL", "EDUCATION", "VEHICLE"].map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <input
          name="amount"
          type="number"
          placeholder="Amount (₹)"
          min="10000"
          max="10000000"
          value={form.amount}
          onChange={change}
          required
        />

        <input
          name="tenureMonths"
          type="number"
          placeholder="Tenure in months"
          min="6"
          max="360"
          step="1"
          value={form.tenureMonths}
          onChange={change}
          required
        />

        <textarea
          name="purpose"
          placeholder="Purpose (10–200 characters)"
          minLength={10}
          maxLength={200}
          value={form.purpose}
          onChange={change}
          required
        />

        <button disabled={busy}>
          {busy ? "Saving..." : "Save Draft"}
        </button>
      </form>

      <Link to="/requests">Back to Requests</Link>
    </main>
  );
}
