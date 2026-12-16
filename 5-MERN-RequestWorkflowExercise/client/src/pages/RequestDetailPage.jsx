import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  getRequestById, updateRequest, submitRequest,
  deleteRequest, cancelRequest, updateRequestStatus
} from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import Message from "../components/Message";

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [remarks, setRemarks] = useState("");

  const load = async () => {
    try {
      const res = await getRequestById(id);
      setRequest(res.data.request || res.data.data?.request || res.data.data);
      setMessage("");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not load request");
    }
  };

  useEffect(() => { load(); }, [id]);

  const action = async (fn) => {
    setBusy(true);
    setMessage("");
    try {
      await fn();
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Action failed");
      if (err.response?.status === 409) await load();
    } finally {
      setBusy(false);
    }
  };

  if (!request) return <main className="container">
    <Message message={message} />
    <p>Loading request...</p>
  </main>;

  const isOwner = user?._id === request.user?._id;
  const isAdmin = user?.role === "ADMIN";

  return (
    <main className="container">
      <h1>Request Details</h1>
      <Message message={message} />
      <p><b>Loan Type:</b> {request.loanType}</p>
      <p><b>Amount:</b> ₹{request.amount}</p>
      <p><b>Tenure:</b> {request.tenureMonths} months</p>
      <p><b>Purpose:</b> {request.purpose}</p>
      <p><b>Status:</b> <StatusBadge status={request.status} /></p>
      <p><b>Created:</b> {new Date(request.createdAt).toLocaleString()}</p>
      {request.user && <p><b>Applicant:</b> {request.user.name} ({request.user.email})</p>}
      {request.remarks && <p><b>Remarks:</b> {request.remarks}</p>}

      {isOwner && request.status === "DRAFT" && (
        <>
          <button disabled={busy} onClick={() => {
            const amount = prompt("Enter updated amount", request.amount);
            if (amount) action(() => updateRequest(id, { amount: Number(amount) }));
          }}>Edit Amount</button>
          <button disabled={busy} onClick={() => action(() => submitRequest(id))}>Submit</button>
          <button disabled={busy} onClick={() => {
            if (window.confirm("Delete this draft?"))
              action(async () => { await deleteRequest(id); navigate("/requests"); });
          }}>Delete Draft</button>
        </>
      )}

      {isOwner && request.status === "PENDING" && (
        <button disabled={busy} onClick={() => action(() => cancelRequest(id))}>
          Cancel Request
        </button>
      )}

      {isAdmin && request.status === "PENDING" && (
        <>
          <textarea value={remarks} onChange={e => setRemarks(e.target.value)}
            placeholder="Remarks" />
          <button disabled={busy} onClick={() =>
            action(() => updateRequestStatus(id, { status: "APPROVED", remarks }))
          }>Approve</button>
          <button disabled={busy} onClick={() =>
            action(() => updateRequestStatus(id, { status: "REJECTED", remarks }))
          }>Reject</button>
        </>
      )}

      <p><Link to="/requests">Back to Requests</Link></p>
    </main>
  );
}