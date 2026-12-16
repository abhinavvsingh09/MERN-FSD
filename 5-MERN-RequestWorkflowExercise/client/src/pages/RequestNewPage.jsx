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
    purpose: "",
  });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const error = validateRequest(form);
    if (error) return setMessage(error);

    setBusy(true);
    setMessage("");
    try {
      const res = await createRequest({
        ...form,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths),
      });
     const createdRequest =
  res.data?.data?.request ||
  res.data?.data ||
  res.data?.request ||
  res.data;

const requestId = createdRequest?._id;

if (requestId) {
  navigate(`/requests/${requestId}`);
} else {
  console.log("CREATE RESPONSE:", res.data);
  setMessage("Request created, but request ID was not returned. Check the requests list.");
}
    } catch (err) {
  console.error("CREATE REQUEST ERROR:", err.response?.data || err.message);
  setMessage(
    err.response?.data?.message ||
    err.message ||
    "Request creation failed"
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
        <select name="loanType" value={form.loanType} onChange={change}>
          {["HOME", "PERSONAL", "EDUCATION", "VEHICLE"].map(t =>
            <option key={t}>{t}</option>
          )}
        </select>
        <input name="amount" type="number" placeholder="Amount (₹)"
          value={form.amount} onChange={change} required />
        <input name="tenureMonths" type="number" placeholder="Tenure in months"
          value={form.tenureMonths} onChange={change} required />
        <textarea name="purpose" placeholder="Purpose (10–200 characters)"
          value={form.purpose} onChange={change} required />
        <button disabled={busy}>{busy ? "Creating..." : "Create Request"}</button>
      </form>
      <Link to="/requests">Back to Requests</Link>
    </main>
  );
}