import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllRequests, getMyRequests } from "../api/requestApi";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";
import Message from "../components/Message";

export default function RequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = user?.role === "ADMIN"
        ? await getAllRequests()
        : await getMyRequests();

      setRequests(res.data.requests || res.data.data?.requests || res.data.data || []);
      setMessage("");
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [user]);

  const filtered = filter === "ALL"
    ? requests
    : requests.filter((r) => r.status === filter);

  return (
    <main className="container">
      <h1>{user?.role === "ADMIN" ? "All Requests" : "My Requests"}</h1>
      <Link to="/dashboard">Dashboard</Link>
      {user?.role === "USER" && <Link to="/requests/new"> New Request</Link>}

      <div>
        <label>Filter: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="ALL">All</option>
          {["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"].map(s =>
            <option key={s} value={s}>{s}</option>
          )}
        </select>
        <button onClick={loadRequests}>Reload</button>
      </div>

      <Message message={message} />
      {loading ? <p>Loading...</p> : (
        filtered.length === 0 ? <p>No requests found.</p> : (
          <table>
            <thead>
              <tr>
                <th>Loan Type</th><th>Amount</th><th>Tenure</th>
                <th>Status</th><th>Created</th>
                {user?.role === "ADMIN" && <th>Requester</th>}
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r._id}>
                  <td>{r.loanType}</td>
                  <td>₹{r.amount}</td>
                  <td>{r.tenureMonths} months</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  {user?.role === "ADMIN" &&
                    <td>{r.user?.name} ({r.user?.email})</td>}
                  <td><Link to={`/requests/${r._id}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
    </main>
  );
}