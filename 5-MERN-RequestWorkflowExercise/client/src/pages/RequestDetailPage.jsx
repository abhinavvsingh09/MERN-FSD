
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";

import {
  getRequestById,
  updateRequest,
  submitRequest,
  discardRequest,
  cancelRequest,
  reviewRequest
} from "../api/requestApi";

import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import Message from "../components/Message";
import ConfirmInline from "../components/ConfirmInline";
import Loading from "../components/Loading";

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [request, setRequest] = useState(null);
  const [message, setMessage] = useState(
    location.state?.message || ""
  );
  const [busy, setBusy] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [editing, setEditing] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  const [form, setForm] = useState({
    loanType: "",
    amount: "",
    tenureMonths: "",
    purpose: ""
  });

  const load = async () => {
    try {
      const res = await getRequestById(id);
      const data = res.data.data;

      setRequest(data);

      setForm({
        loanType: data.loanType,
        amount: data.amount,
        tenureMonths: data.tenureMonths,
        purpose: data.purpose
      });
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Could not load request"
      );
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const action = async (fn) => {
    setBusy(true);
    setMessage("");

    try {
      await fn();
      setConfirmation("");
      setEditing(false);
      await load();
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Action failed"
      );

      if (err.response?.status === 409) {
        await load();
      }
    } finally {
      setBusy(false);
    }
  };

  if (!request) {
    return (
      <main className="container">
        <Message message={message} />
        <Loading />
      </main>
    );
  }

  const isAdmin = user?.role === "ADMIN";
  const isOwner =
    user?._id === (request.user?._id || request.user);

  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const saveDraft = () => {
    action(() =>
      updateRequest(id, {
        ...form,
        amount: Number(form.amount),
        tenureMonths: Number(form.tenureMonths)
      })
    );
  };

  const confirmAction = () => {
    if (confirmation === "submit") {
      action(() => submitRequest(id));
    }

    if (confirmation === "discard") {
      action(async () => {
        await discardRequest(id);
        navigate("/requests");
      });
    }

    if (confirmation === "cancel") {
      action(() => cancelRequest(id));
    }

    if (confirmation === "approve") {
      action(() =>
        reviewRequest(id, {
          status: "APPROVED",
          remarks
        })
      );
    }

    if (confirmation === "reject") {
      if (!remarks.trim()) {
        setMessage("Remarks are required when rejecting a request");
        setConfirmation("");
        return;
      }

      action(() =>
        reviewRequest(id, {
          status: "REJECTED",
          remarks
        })
      );
    }
  };

  return (
    <main className="container">
      <h1>Request Details</h1>

      <Message message={message} />

      <p><b>Loan Type:</b> {request.loanType}</p>
      <p><b>Amount:</b> ₹{request.amount}</p>
      <p><b>Tenure:</b> {request.tenureMonths} months</p>
      <p><b>Purpose:</b> {request.purpose}</p>
      <p>
        <b>Status:</b> <StatusBadge status={request.status} />
      </p>

      <p>
        <b>Created:</b>{" "}
        {new Date(request.createdAt).toLocaleString()}
      </p>

      {request.submittedAt && (
        <p>
          <b>Submitted:</b>{" "}
          {new Date(request.submittedAt).toLocaleString()}
        </p>
      )}

      {request.user && (
        <p>
          <b>Applicant:</b> {request.user.name} ({request.user.email})
        </p>
      )}

      {request.reviewedBy && (
        <p>
          <b>Reviewed By:</b> {request.reviewedBy.name}
        </p>
      )}

      {request.reviewedAt && (
        <p>
          <b>Reviewed At:</b>{" "}
          {new Date(request.reviewedAt).toLocaleString()}
        </p>
      )}

      {request.remarks && (
        <p><b>Remarks:</b> {request.remarks}</p>
      )}

      {isOwner && request.status === "DRAFT" && (
        <section>
          <h2>Draft Actions</h2>

          {editing ? (
            <>
              <label>Loan Type</label>
              <select
                name="loanType"
                value={form.loanType}
                onChange={change}
              >
                {["HOME", "PERSONAL", "EDUCATION", "VEHICLE"].map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>

              <label>Amount</label>
              <input
                name="amount"
                type="number"
                min="10000"
                max="10000000"
                value={form.amount}
                onChange={change}
              />

              <label>Tenure (months)</label>
              <input
                name="tenureMonths"
                type="number"
                min="6"
                max="360"
                step="1"
                value={form.tenureMonths}
                onChange={change}
              />

              <label>Purpose</label>
              <textarea
                name="purpose"
                minLength={10}
                maxLength={200}
                value={form.purpose}
                onChange={change}
              />

              <button disabled={busy} onClick={saveDraft}>
                Save Changes
              </button>

              <button
                disabled={busy}
                onClick={() => setEditing(false)}
              >
                Stop Editing
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)}>
              Edit Draft
            </button>
          )}

          <button
            disabled={busy}
            onClick={() => setConfirmation("submit")}
          >
            Submit Request
          </button>

          <button
            disabled={busy}
            onClick={() => setConfirmation("discard")}
          >
            Discard Draft
          </button>
        </section>
      )}

      {isOwner && request.status === "PENDING" && (
        <section>
          <h2>Request Actions</h2>

          <button
            disabled={busy}
            onClick={() => setConfirmation("cancel")}
          >
            Cancel Request
          </button>
        </section>
      )}

      {isAdmin && request.status === "PENDING" && (
        <section>
          <h2>Review Request</h2>

          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Enter remarks (required for rejection)"
            maxLength={300}
          />

          <button
            disabled={busy}
            onClick={() => setConfirmation("approve")}
          >
            Approve
          </button>

          <button
            disabled={busy}
            onClick={() => setConfirmation("reject")}
          >
            Reject
          </button>
        </section>
      )}

      {confirmation && (
        <ConfirmInline
          message={
            confirmation === "submit"
              ? "After submitting, you cannot edit this request. Continue?"
              : confirmation === "discard"
              ? "Are you sure you want to discard this draft?"
              : confirmation === "cancel"
              ? "Are you sure you want to cancel this request?"
              : confirmation === "approve"
              ? "Are you sure you want to approve this request?"
              : "Are you sure you want to reject this request?"
          }
          onConfirm={confirmAction}
          onCancel={() => setConfirmation("")}
        />
      )}

      <p>
        <Link to="/requests">Back to Requests</Link>
      </p>
    </main>
  );
}
